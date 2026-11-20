import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, Plus, SearchX } from 'lucide-react'
import AppointmentCard from '../../components/appointments/AppointmentCard'
import RescheduleDialog from '../../components/appointments/RescheduleDialog'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  cancelAppointment,
  fetchMyAppointments,
  selectAppointments,
} from '../../store/appointmentsSlice'
import {
  fetchMyConsultations,
  selectConsultations,
} from '../../store/consultationsSlice'
import { CONSULTATION_STATUS } from '../../constants/consultation'
import {
  isPastAppointment,
  isUpcomingAppointment,
  sortAppointmentsByDate,
} from '../../utils/format'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'cancelled', label: 'Cancelled' },
]

function PatientAppointmentsPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const {
    patientAppointments,
    patientStatus,
    patientError,
    pendingActionId,
    actionError,
  } = useSelector(selectAppointments)
  const consultations = useSelector(selectConsultations)
  const [tab, setTab] = useState('all')
  const [rescheduleTarget, setRescheduleTarget] = useState(null)
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    dispatch(fetchMyAppointments())
    if (consultations.itemsStatus === 'idle') {
      dispatch(fetchMyConsultations())
    }
  }, [dispatch, consultations.itemsStatus])

  const filtered = useMemo(() => {
    if (tab === 'upcoming') {
      return sortAppointmentsByDate(
        patientAppointments.filter(isUpcomingAppointment),
        'asc',
      )
    }

    if (tab === 'past') {
      return sortAppointmentsByDate(
        patientAppointments.filter(
          (item) =>
            item.status === 'Completed' ||
            (isPastAppointment(item) &&
              item.status !== 'Cancelled' &&
              item.status !== 'Rejected'),
        ),
        'desc',
      )
    }

    if (tab === 'cancelled') {
      return sortAppointmentsByDate(
        patientAppointments.filter(
          (item) =>
            item.status === 'Cancelled' || item.status === 'Rejected',
        ),
        'desc',
      )
    }

    return sortAppointmentsByDate(patientAppointments, 'desc')
  }, [patientAppointments, tab])

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { resetKey: tab })

  const handleCancel = async (appointment) => {
    if (!window.confirm('Cancel this appointment?')) return

    try {
      await dispatch(cancelAppointment(appointment.id)).unwrap()
    } catch {
      return null
    }
  }

  const findConsultation = (appointmentId) =>
    consultations.items.find((item) => item.appointmentId === appointmentId)

  const handleJoinConsultation = (appointment) => {
    const consultation = findConsultation(appointment.id)
    if (consultation?.id) {
      navigate(`/consultation/${consultation.id}`)
    }
  }

  const loading =
    patientStatus === 'loading' && patientAppointments.length === 0

  return (
    <div>
      <PageHeader
        title="My appointments"
        description="Track, reschedule, or cancel your care visits."
        actions={
          <Link
            to="/doctors"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Book new
          </Link>
        }
      />

      <InlineAlert variant="error" message={patientError} className="mt-4" />
      <InlineAlert variant="error" message={actionError} className="mt-3" />

      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              tab === item.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading appointments..." className="mt-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={
            tab === 'all'
              ? 'No appointments yet'
              : `No ${tab} appointments`
          }
          description={
            tab === 'all'
              ? 'Find a verified doctor and request your first appointment.'
              : 'Appointments in this category will appear here.'
          }
          action={
            <Link
              to="/doctors"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <SearchX className="h-4 w-4" />
              Find a doctor
            </Link>
          }
          className="mt-4"
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {pagedItems.map((appointment) => {
            const canModify =
              appointment.status === 'Pending' ||
              appointment.status === 'Confirmed'
            const canJoin =
              appointment.status === 'Confirmed' &&
              findConsultation(appointment.id)?.status !==
                CONSULTATION_STATUS.COMPLETED
            const consultation = findConsultation(appointment.id)
            const hasRoom = Boolean(consultation?.meetingLink)
            const isVideoAppointment =
              appointment.appointmentType === 'Video' ||
              appointment.appointmentType === 2 ||
              appointment.appointmentType === '2'

            return (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                perspective="patient"
                busy={pendingActionId === appointment.id}
                onCancel={canModify ? handleCancel : undefined}
                onReschedule={canModify ? setRescheduleTarget : undefined}
                onJoinConsultation={canJoin ? handleJoinConsultation : undefined}
                consultationDisabled={canJoin && !consultation}
                expandable
                expanded={expandedId === appointment.id}
                onToggleExpand={(item) =>
                  setExpandedId((current) =>
                    current === item.id ? null : item.id,
                  )
                }
                consultationLabel={
                  canJoin
                    ? !isVideoAppointment
                      ? 'View consultation'
                      : consultation
                        ? hasRoom
                          ? 'Join consultation'
                          : 'Go to waiting room'
                        : 'Waiting for doctor'
                    : undefined
                }
              />
            )
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && patientAppointments.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CalendarDays className="h-4 w-4 text-blue-600" />
            {rangeStart}–{rangeEnd} of {filtered.length} appointment
            {filtered.length === 1 ? '' : 's'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchMyAppointments())}
          >
            Refresh
          </Button>
        </div>
      )}

      {rescheduleTarget && (
        <RescheduleDialog
          key={rescheduleTarget.id}
          appointment={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
        />
      )}
    </div>
  )
}

export default PatientAppointmentsPage
