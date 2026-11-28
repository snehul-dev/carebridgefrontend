import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { ClipboardList, ChevronDown, ChevronUp, Clock, Stethoscope, Video } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  fetchMyConsultations,
  selectConsultations,
} from '../../store/consultationsSlice'
import {
  fetchMyAppointments,
  selectAppointments,
} from '../../store/appointmentsSlice'
import {
  CONSULTATION_STATUS,
  CONSULTATION_TYPE,
  getConsultationStatusMeta,
} from '../../constants/consultation'
import { formatTimeRange, getDateParts } from '../../utils/format'
import { cn } from '../../utils/cn'

const TABS = [
  { id: 'all', label: 'All' },
  { id: String(CONSULTATION_STATUS.SCHEDULED), label: 'Scheduled' },
  { id: String(CONSULTATION_STATUS.IN_PROGRESS), label: 'In progress' },
  { id: String(CONSULTATION_STATUS.COMPLETED), label: 'Completed' },
  { id: String(CONSULTATION_STATUS.CANCELLED), label: 'Cancelled' },
]

function PatientConsultationsPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, itemsStatus, itemsError } = useSelector(selectConsultations)
  const { patientAppointments, patientStatus, patientError } = useSelector(
    selectAppointments,
  )
  const [tab, setTab] = useState('all')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    if (itemsStatus === 'idle') {
      dispatch(fetchMyConsultations())
    }
    if (patientStatus === 'idle') {
      dispatch(fetchMyAppointments())
    }
  }, [dispatch, itemsStatus, patientStatus])

  const appointmentById = useMemo(() => {
    const map = new Map()
    patientAppointments.forEach((item) => map.set(item.id, item))
    return map
  }, [patientAppointments])

  const filtered = useMemo(() => {
    if (tab === 'all') return items
    return items.filter((item) => String(item.status) === tab)
  }, [items, tab])

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { resetKey: tab })

  const loading =
    (itemsStatus === 'loading' && items.length === 0) ||
    (patientStatus === 'loading' && patientAppointments.length === 0)

  const refresh = () => {
    dispatch(fetchMyConsultations())
    dispatch(fetchMyAppointments())
  }

  return (
    <div>
      <PageHeader
        title="My consultations"
        description="Your in-person and video consultations with doctors."
        actions={
          <Button variant="outline" onClick={refresh}>
            Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={itemsError} className="mt-4" />
      <InlineAlert variant="error" message={patientError} className="mt-3" />

      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs font-bold transition',
              tab === item.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading consultations..." className="mt-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={tab === 'all' ? 'No consultations yet' : 'No consultations here'}
          description="Consultations created from your confirmed appointments will appear here."
          className="mt-4"
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {pagedItems.map((consultation) => {
            const statusMeta = getConsultationStatusMeta(consultation.status)
            const isVideo =
              consultation.consultationType === CONSULTATION_TYPE.VIDEO
            const isCompleted =
              consultation.status === CONSULTATION_STATUS.COMPLETED
            const canOpen =
              isVideo && Boolean(consultation.meetingLink) && !isCompleted
            const canViewOffline = !isVideo && !isCompleted
            const appointment = appointmentById.get(consultation.appointmentId)
            const dateParts = getDateParts(
              appointment?.appointmentDate ?? consultation.createdAt,
            )
            const expanded = expandedId === consultation.id
            const showSummaryOnly = !expanded
            const doctorName = appointment?.doctorName || 'Doctor'
            const doctorParts = doctorName.split(' ')
            const doctorFirstName = doctorParts[0] || 'Dr.'
            const doctorLastName = doctorParts.slice(1).join(' ')

            return (
              <div
                key={consultation.id}
                onClick={() =>
                  setExpandedId((current) =>
                    current === consultation.id ? null : consultation.id,
                  )
                }
                className={cn(
                  'group cursor-pointer rounded-2xl border border-slate-200/70 bg-white p-5',
                  'shadow-[0_2px_12px_rgba(15,23,42,0.05)]',
                  'transition-all duration-200',
                  'hover:-translate-y-0.5 hover:border-blue-200',
                  'hover:shadow-[0_8px_25px_rgba(15,23,42,0.09)]',
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="grid w-16 shrink-0 place-items-center rounded-2xl border border-blue-100 bg-blue-50/80 py-3 text-blue-700">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      {dateParts.month}
                    </span>
                    <span className="text-2xl font-extrabold leading-7">
                      {dateParts.day}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold text-blue-500">
                      {dateParts.weekday}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Avatar
                        firstName={doctorFirstName}
                        lastName={doctorLastName}
                        src={appointment?.doctorProfileImageUrl || undefined}
                        size="sm"
                        className="ring-0"
                      />
                      <p className="text-[15px] font-bold tracking-tight text-slate-900">
                        Dr. {appointment?.doctorName || 'Doctor'}
                      </p>

                      {!showSummaryOnly && (
                        <Badge
                          tone="neutral"
                          className={cn(
                            'rounded-full px-3 py-1 text-[11px] font-semibold ring-1',
                            statusMeta.className,
                          )}
                        >
                          {statusMeta.label}
                        </Badge>
                      )}

                      <Badge tone={isVideo ? 'blue' : 'violet'}>
                        {isVideo ? (
                          <Video className="h-3 w-3" />
                        ) : (
                          <Stethoscope className="h-3 w-3" />
                        )}
                        {isVideo ? 'Online' : 'Offline'}
                      </Badge>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setExpandedId((current) =>
                            current === consultation.id
                              ? null
                              : consultation.id,
                          )
                        }}
                        className="ml-auto rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        aria-label={
                          expanded ? 'Collapse details' : 'Expand details'
                        }
                      >
                        {expanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {!showSummaryOnly && appointment?.specializationName && (
                      <p className="mt-1 text-xs font-semibold text-blue-600">
                        {appointment.specializationName}
                      </p>
                    )}

                    <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                      <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                      {formatTimeRange(
                        appointment?.startTime,
                        appointment?.endTime,
                      )}
                    </p>

                    {showSummaryOnly && (
                      <div className="mt-2 flex items-center gap-2">
                        <Badge
                          tone="neutral"
                          className={cn(
                            'rounded-full px-3 py-1 text-[11px] font-semibold ring-1',
                            statusMeta.className,
                          )}
                        >
                          {statusMeta.label}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          Tap for details
                        </span>
                      </div>
                    )}

                    {!showSummaryOnly && !appointment && (
                      <p className="mt-2 text-xs text-slate-400">
                        Appointment details unavailable
                      </p>
                    )}
                  </div>
                </div>

                {!showSummaryOnly && (canOpen || canViewOffline) && (
                  <div
                    onClick={(event) => event.stopPropagation()}
                    className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-4"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/consultation/${consultation.id}`)
                      }
                      className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                      {canOpen ? 'Open video room' : 'Open consultation'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && items.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ClipboardList className="h-4 w-4 text-blue-600" />
            {rangeStart}–{rangeEnd} of {filtered.length} consultation
            {filtered.length === 1 ? '' : 's'}
          </p>
          <Button variant="outline" size="sm" onClick={refresh}>
            Refresh
          </Button>
        </div>
      )}
    </div>
  )
}

export default PatientConsultationsPage
