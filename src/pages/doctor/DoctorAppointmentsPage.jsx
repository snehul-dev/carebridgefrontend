import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { CalendarDays, ClipboardList } from 'lucide-react'
import AppointmentCard from '../../components/appointments/AppointmentCard'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import {
  confirmAppointment,
  fetchDoctorAppointments,
  rejectAppointment,
  selectAppointments,
} from '../../store/appointmentsSlice'
import { sortAppointmentsByDate } from '../../utils/format'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled / rejected' },
]

function DoctorAppointmentsPage() {
  const dispatch = useDispatch()
  const {
    doctorAppointments,
    doctorStatus,
    doctorError,
    pendingActionId,
    actionError,
  } = useSelector(selectAppointments)
  const [tab, setTab] = useState('all')

  useEffect(() => {
    dispatch(fetchDoctorAppointments())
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
          icon={ClipboardList}
          title={tab === 'all' ? 'No appointments' : `No ${tab} appointments`}
          description="Appointments in this category will appear here."
          className="mt-4"
        />
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {filtered.map((appointment) => {
            const canReview = appointment.status === 'Pending'

            return (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                perspective="doctor"
                busy={pendingActionId === appointment.id}
                onConfirm={canReview ? handleConfirm : undefined}
                onReject={canReview ? handleReject : undefined}
              />
            )
          })}
        </div>
      )}

      {!loading && doctorAppointments.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CalendarDays className="h-4 w-4 text-blue-600" />
            {doctorAppointments.length} total appointment
            {doctorAppointments.length === 1 ? '' : 's'}
          </p>
          <p className="text-xs text-slate-400">
            {doctorAppointments.filter((item) => item.status === 'Pending').length}{' '}
            pending review
          </p>
        </div>
      )}
    </div>
  )
}

export default DoctorAppointmentsPage
