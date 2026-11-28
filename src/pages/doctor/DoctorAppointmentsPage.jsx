import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, ClipboardList } from 'lucide-react'
import AppointmentCard from '../../components/appointments/AppointmentCard'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  confirmAppointment,
  fetchDoctorAppointments,
  rejectAppointment,
  selectAppointments,
} from '../../store/appointmentsSlice'
import {
  completeConsultation,
  fetchMyConsultations,
  selectConsultations,
  startConsultationForAppointment,
} from '../../store/consultationsSlice'
import {
  CONSULTATION_STATUS,
  CONSULTATION_TYPE,
} from '../../constants/consultation'
import CreatePrescriptionDialog from '../../components/prescriptions/CreatePrescriptionDialog'
import CreateLabOrderDialog from '../../components/lab/CreateLabOrderDialog'
import CreateMedicalRecordDialog from '../../components/medical/CreateMedicalRecordDialog'
import { shortId, sortAppointmentsByDate } from '../../utils/format'
import { cn } from '../../utils/cn'

function isOfflineAppointmentType(appointmentType) {
  return (
    appointmentType === 'InPerson' ||
    appointmentType === 1 ||
    appointmentType === '1'
  )
}

function isVideoAppointmentType(appointmentType) {
  return (
    appointmentType === 'Video' || appointmentType === 2 || appointmentType === '2'
  )
}

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled / rejected' },
]

function DoctorAppointmentsPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const {
    doctorAppointments,
    doctorStatus,
    doctorError,
    pendingActionId,
    actionError,
  } = useSelector(selectAppointments)
  const consultations = useSelector(selectConsultations)
  const [tab, setTab] = useState('all')
  const [prescriptionConsultationId, setPrescriptionConsultationId] =
    useState(null)
  const [labOrderConsultationId, setLabOrderConsultationId] = useState(null)
  const [medicalRecordTarget, setMedicalRecordTarget] = useState(null)

  useEffect(() => {
    dispatch(fetchDoctorAppointments())
    dispatch(fetchMyConsultations())
  }, [dispatch])

  const filtered = useMemo(() => {
    if (tab === 'pending') {
      return sortAppointmentsByDate(
        doctorAppointments.filter((item) => item.status === 'Pending'),
        'asc',
      )
    }

    if (tab === 'confirmed') {
      return sortAppointmentsByDate(
        doctorAppointments.filter((item) => item.status === 'Confirmed'),
        'asc',
      )
    }

    if (tab === 'completed') {
      return sortAppointmentsByDate(
        doctorAppointments.filter((item) => item.status === 'Completed'),
        'desc',
      )
    }

    if (tab === 'cancelled') {
      return sortAppointmentsByDate(
        doctorAppointments.filter(
          (item) =>
            item.status === 'Cancelled' || item.status === 'Rejected',
        ),
        'desc',
      )
    }

    return sortAppointmentsByDate(doctorAppointments, 'desc')
  }, [doctorAppointments, tab])

  const {
    page,
    setPage,
    totalPages,
    total,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { resetKey: tab })

  const handleConfirm = async (appointment) => {
    try {
      await dispatch(confirmAppointment(appointment.id)).unwrap()
    } catch {
      return null
    }
  }

  const handleReject = async (appointment) => {
    if (!window.confirm('Reject this appointment request?')) return

    try {
      await dispatch(rejectAppointment(appointment.id)).unwrap()
    } catch {
      return null
    }
  }

  const findConsultation = (appointmentId) =>
    consultations.items.find((item) => item.appointmentId === appointmentId)

  const resolveIsOffline = (appointment, consultationOverride) => {
    if (isOfflineAppointmentType(appointment.appointmentType)) return true
    if (isVideoAppointmentType(appointment.appointmentType)) return false

    const consultation =
      consultationOverride ?? findConsultation(appointment.id)
    if (consultation) {
      return Number(consultation.consultationType) !== CONSULTATION_TYPE.VIDEO
    }

    return true
  }

  const handleStartConsultation = async (appointment) => {
    try {
      const consultation = await dispatch(
        startConsultationForAppointment({
          appointmentId: appointment.id,
          appointmentType: appointment.appointmentType,
        }),
      ).unwrap()

      const isOffline = resolveIsOffline(appointment, consultation)

      if (consultation?.id && !isOffline) {
        navigate(`/consultation/${consultation.id}`)
      }
    } catch {
      return null
    }
  }

  const handleCompleteConsultation = async (appointment) => {
    const consultation = findConsultation(appointment.id)
    if (!consultation?.id) return

    try {
      await dispatch(completeConsultation(consultation.id)).unwrap()
    } catch {
      return null
    }
  }

  const loading =
    doctorStatus === 'loading' && doctorAppointments.length === 0

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Review requests, confirm visits, and manage your schedule."
        actions={
          <Button
            variant="outline"
            onClick={() => dispatch(fetchDoctorAppointments())}
          >
            Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={doctorError} className="mt-4" />
      <InlineAlert variant="error" message={actionError} className="mt-3" />
      <InlineAlert
        variant="error"
        message={consultations.actionError}
        className="mt-3"
      />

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
        <LoadingState label="Loading appointments..." className="mt-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={tab === 'all' ? 'No appointments' : `No ${tab} appointments`}
          description="Appointments in this category will appear here."
          className="mt-4"
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {pagedItems.map((appointment) => {
            const canReview = appointment.status === 'Pending'
            const canStart = appointment.status === 'Confirmed'
            const consultation = findConsultation(appointment.id)
            const isOffline = resolveIsOffline(appointment)
            const hasRoom = Boolean(consultation?.meetingLink)
            const isVideoAppointment = isVideoAppointmentType(
              appointment.appointmentType,
            )
            const consultationPending =
              consultations.pendingActionId === appointment.id

            const consultationCompleted =
              consultation?.status === CONSULTATION_STATUS.COMPLETED
            const consultationDocumentable =
              consultation?.status === CONSULTATION_STATUS.IN_PROGRESS ||
              consultationCompleted
            const offlineCanStart =
              isOffline &&
              canStart &&
              (!consultation || consultation.status === CONSULTATION_STATUS.SCHEDULED)
            const offlineCanComplete =
              isOffline &&
              canStart &&
              consultation?.status === CONSULTATION_STATUS.IN_PROGRESS

            return (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                perspective="doctor"
                busy={pendingActionId === appointment.id}
                onConfirm={canReview ? handleConfirm : undefined}
                onReject={canReview ? handleReject : undefined}
                onStartConsultation={
                  isOffline
                    ? offlineCanStart
                      ? handleStartConsultation
                      : undefined
                    : canStart && !consultationCompleted
                      ? handleStartConsultation
                      : undefined
                }
                onCompleteConsultation={
                  offlineCanComplete
                    ? handleCompleteConsultation
                    : undefined
                }
                onWritePrescription={
                  consultationCompleted
                    ? () =>
                        setPrescriptionConsultationId(consultation?.id ?? null)
                    : undefined
                }
                onOrderLabTests={
                  consultationCompleted
                    ? () => setLabOrderConsultationId(consultation?.id ?? null)
                    : undefined
                }
                onAddMedicalHistory={
                  consultationDocumentable && consultation?.id
                    ? () =>
                        setMedicalRecordTarget({
                          consultationId: consultation.id,
                          patientLabel:
                            appointment.patientName ||
                            `Patient ${shortId(appointment.patientId)}`,
                        })
                    : undefined
                }
                consultationBusy={consultationPending}
                consultationLabel={
                  isOffline
                    ? offlineCanStart
                      ? 'Start consultation'
                      : undefined
                    : canStart && !consultationCompleted
                      ? isVideoAppointment && hasRoom
                        ? 'Open room'
                        : 'Start consultation'
                      : undefined
                }
              />
            )
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && doctorAppointments.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CalendarDays className="h-4 w-4 text-blue-600" />
            {rangeStart}–{rangeEnd} of {total}
          </p>
          <p className="text-xs text-slate-400">
            {doctorAppointments.filter((item) => item.status === 'Pending').length}{' '}
            pending review
          </p>
        </div>
      )}

      {prescriptionConsultationId && (
        <CreatePrescriptionDialog
          consultationId={prescriptionConsultationId}
          onClose={() => setPrescriptionConsultationId(null)}
          onCreated={() => setPrescriptionConsultationId(null)}
        />
      )}

      {labOrderConsultationId && (
        <CreateLabOrderDialog
          consultationId={labOrderConsultationId}
          onClose={() => setLabOrderConsultationId(null)}
          onCreated={() => setLabOrderConsultationId(null)}
        />
      )}

      {medicalRecordTarget?.consultationId && (
        <CreateMedicalRecordDialog
          consultationId={medicalRecordTarget.consultationId}
          patientLabel={medicalRecordTarget.patientLabel}
          onClose={() => setMedicalRecordTarget(null)}
          onCreated={() => setMedicalRecordTarget(null)}
        />
      )}
    </div>
  )
}

export default DoctorAppointmentsPage
