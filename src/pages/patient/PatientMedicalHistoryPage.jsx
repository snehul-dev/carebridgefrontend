import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CalendarCheck,
  ClipboardList,
  HeartPulse,
  Stethoscope,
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

function PatientMedicalHistoryPage() {
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const { items, itemsStatus, itemsError } = useSelector(selectMedicalRecords)
  const patientId = user?.userId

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
        <div className="mt-4 space-y-3">
          {pagedItems.map((record) => {
            const followUp = record.followUpDate
              ? formatDate(record.followUpDate)
              : null

            return (
              <div
                key={record.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600">
                    <Stethoscope className="h-6 w-6" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-bold text-slate-900">
                        {record.diagnosis}
                      </p>
                      {followUp && (
                        <Badge tone="amber" className="ring-1">
                          Follow-up {followUp}
                        </Badge>
                      )}
                    </div>

                    <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-700">
                      <Stethoscope className="h-4 w-4 shrink-0 text-rose-500" />
                      {record.doctorName || 'Doctor not listed'}
                      {record.doctorSpecialization && (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-100">
                          {record.doctorSpecialization}
                        </span>
                      )}
                    </p>

                    {record.symptoms && (
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        <span className="font-semibold text-slate-700">
                          Symptoms:
                        </span>{' '}
                        {record.symptoms}
                      </p>
                    )}

                    {record.clinicalNotes && (
                      <p className="mt-1.5 text-sm leading-6 text-slate-600">
                        <span className="font-semibold text-slate-700">
                          Clinical notes:
                        </span>{' '}
                        {record.clinicalNotes}
                      </p>
                    )}

                    {record.treatmentPlan && (
                      <p className="mt-1.5 text-sm leading-6 text-slate-600">
                        <span className="font-semibold text-slate-700">
                          Treatment plan:
                        </span>{' '}
                        {record.treatmentPlan}
                      </p>
                    )}

                    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <CalendarCheck className="h-4 w-4" />
                        {formatDate(record.createdAt, { weekday: 'short' })}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <ClipboardList className="h-4 w-4" />
                        Record {shortId(record.id)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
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
