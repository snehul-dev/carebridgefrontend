import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  HeartPulse,
  Stethoscope,
  User,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import { selectAuth } from '../../store/authSlice'
import {
  fetchPatientMedicalRecords,
  selectMedicalRecords,
} from '../../store/medicalRecordsSlice'
import { formatDate, shortId } from '../../utils/format'
import { cn } from '../../utils/cn'

function DetailRow({ label, value }) {
  if (!value) return null
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm leading-6 text-slate-700">{value}</p>
    </div>
  )
}

function MedicalHistoryCard({ record, expanded, onToggle }) {
  const followUp = record.followUpDate
    ? formatDate(record.followUpDate)
    : null
  const visitDate = formatDate(record.createdAt, { weekday: 'short' })

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onToggle()
        }
      }}
      className={cn(
        'group cursor-pointer overflow-hidden rounded-2xl border bg-white',
        'shadow-[0_2px_12px_rgba(15,23,42,0.05)] transition-all duration-200',
        'hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-[0_8px_25px_rgba(15,23,42,0.09)]',
        expanded
          ? 'border-rose-200 ring-1 ring-rose-100'
          : 'border-slate-200/80',
      )}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
        <div
          className={cn(
            'grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors',
            expanded
              ? 'bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-sm shadow-rose-200'
              : 'bg-gradient-to-br from-rose-50 to-orange-50 text-rose-600',
          )}
        >
          <Stethoscope className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate text-sm font-bold text-slate-900">
              {record.doctorName || 'Doctor not listed'}
            </p>
            {record.doctorSpecialization && (
              <Badge tone="rose" className="px-2 py-0.5 text-[10px]">
                {record.doctorSpecialization}
              </Badge>
            )}
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CalendarCheck className="h-3.5 w-3.5 text-slate-400" />
              {visitDate}
            </span>
            <span className="text-slate-300">·</span>
            <span className="truncate font-medium text-slate-600">
              {record.diagnosis}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {followUp && !expanded && (
            <Badge tone="amber" className="hidden sm:inline-flex">
              Follow-up {followUp}
            </Badge>
          )}
          <span
            className={cn(
              'grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-all duration-200',
              'group-hover:bg-slate-100 group-hover:text-slate-600',
              expanded && 'rotate-180 bg-rose-50 text-rose-500',
            )}
          >
            <ChevronDown className="h-4 w-4" />
          </span>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 bg-gradient-to-b from-rose-50/40 to-white px-4 pb-4 pt-3.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-bold text-slate-900">
              {record.diagnosis}
            </p>
            {followUp && (
              <Badge tone="amber" className="ring-1">
                Follow-up {followUp}
              </Badge>
            )}
            <Badge tone="neutral" className="ml-auto font-mono text-[10px]">
              {shortId(record.id)}
            </Badge>
          </div>

          <div className="mt-3 space-y-3">
            <DetailRow label="Symptoms" value={record.symptoms} />
            <DetailRow label="Clinical notes" value={record.clinicalNotes} />
            <DetailRow label="Treatment plan" value={record.treatmentPlan} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-rose-100/80 pt-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-rose-400" />
              {record.doctorName || 'Doctor not listed'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck className="h-3.5 w-3.5 text-rose-400" />
              {formatDate(record.createdAt, { weekday: 'short' })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClipboardList className="h-3.5 w-3.5 text-rose-400" />
              Record {shortId(record.id)}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function PatientMedicalHistoryPage() {
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const { items, itemsStatus, itemsError } = useSelector(selectMedicalRecords)
  const patientId = user?.userId
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    if (patientId && itemsStatus === 'idle') {
      dispatch(fetchPatientMedicalRecords(patientId))
    }
  }, [dispatch, patientId, itemsStatus])

  const sorted = useMemo(
    () =>
      [...items].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      ),
    [items],
  )

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(sorted)

  const loading = itemsStatus === 'loading' && items.length === 0

  return (
    <div>
      <PageHeader
        title="Medical history"
        description="Diagnoses and care notes recorded during your consultations."
        actions={
          <Button
            variant="outline"
            onClick={() => patientId && dispatch(fetchPatientMedicalRecords(patientId))}
          >
            Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={itemsError} className="mt-4" />

      {loading ? (
        <LoadingState label="Loading medical history..." className="mt-4" />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={HeartPulse}
          title="No medical history yet"
          description="Records created by doctors during your consultations will appear here."
          className="mt-4"
        />
      ) : (
        <div className="mt-4 space-y-2.5">
          {pagedItems.map((record) => (
            <MedicalHistoryCard
              key={record.id}
              record={record}
              expanded={expandedId === record.id}
              onToggle={() =>
                setExpandedId((current) =>
                  current === record.id ? null : record.id,
                )
              }
            />
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && items.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <HeartPulse className="h-4 w-4 text-rose-500" />
            {rangeStart}–{rangeEnd} of {sorted.length} record
            {sorted.length === 1 ? '' : 's'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => patientId && dispatch(fetchPatientMedicalRecords(patientId))}
          >
            Refresh
          </Button>
        </div>
      )}
    </div>
  )
}

export default PatientMedicalHistoryPage
