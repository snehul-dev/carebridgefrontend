import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { CalendarDays, Plus, SearchX } from 'lucide-react'
import AppointmentCard from '../../components/appointments/AppointmentCard'
import RescheduleDialog from '../../components/appointments/RescheduleDialog'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import {
  cancelAppointment,
  fetchMyAppointments,
  selectAppointments,
} from '../../store/appointmentsSlice'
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
  const {
    patientAppointments,
    patientStatus,
    patientError,
    pendingActionId,
    actionError,
  } = useSelector(selectAppointments)
  const [tab, setTab] = useState('all')
  const [rescheduleTarget, setRescheduleTarget] = useState(null)

  useEffect(() => {
    dispatch(fetchMyAppointments())
  }, [dispatch])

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

  const handleCancel = async (appointment) => {
    if (!window.confirm('Cancel this appointment?')) return

    try {
      await dispatch(cancelAppointment(appointment.id)).unwrap()
    } catch {
      return null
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
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {filtered.map((appointment) => {
            const canModify =
              appointment.status === 'Pending' ||
              appointment.status === 'Confirmed'

            return (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                perspective="patient"
                busy={pendingActionId === appointment.id}
                onCancel={canModify ? handleCancel : undefined}
                onReschedule={canModify ? setRescheduleTarget : undefined}
              />
            )
          })}
        </div>
      )}

      {!loading && patientAppointments.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CalendarDays className="h-4 w-4 text-blue-600" />
            {patientAppointments.length} total appointment
            {patientAppointments.length === 1 ? '' : 's'}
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
