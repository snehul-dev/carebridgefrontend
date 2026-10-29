import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  HeartPulse,
  Plus,
  Search,
  Stethoscope,
  XCircle,
} from 'lucide-react'
import AppointmentCard from '../../components/appointments/AppointmentCard'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import StatCard from '../../components/ui/StatCard'
import { selectAuth } from '../../store/authSlice'
import {
  cancelAppointment,
  fetchMyAppointments,
  selectAppointments,
} from '../../store/appointmentsSlice'
import { selectProfile } from '../../store/profileSlice'
import {
  formatDate,
  formatTimeRange,
  isUpcomingAppointment,
  sortAppointmentsByDate,
} from '../../utils/format'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function PatientDashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const profile = useSelector(selectProfile)
  const {
    patientAppointments,
    patientStatus,
    patientError,
    pendingActionId,
    actionError,
  } = useSelector(selectAppointments)

  useEffect(() => {
    dispatch(fetchMyAppointments())
  }, [dispatch])

  const upcoming = sortAppointmentsByDate(
    patientAppointments.filter(isUpcomingAppointment),
    'asc',
  )
  const nextAppointment = upcoming[0]
  const pendingCount = patientAppointments.filter(
    (item) => item.status === 'Pending',
  ).length
  const completedCount = patientAppointments.filter(
    (item) => item.status === 'Completed',
  ).length
  const cancelledCount = patientAppointments.filter(
    (item) => item.status === 'Cancelled' || item.status === 'Rejected',
  ).length

  const firstName = profile.data?.firstName || user?.email?.split('@')[0]
  const loading =
    patientStatus === 'loading' && patientAppointments.length === 0

  const handleCancel = async (appointment) => {
    if (!window.confirm('Cancel this appointment?')) return

    try {
      await dispatch(cancelAppointment(appointment.id)).unwrap()
    } catch {
      return null
    }
  }

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-600 to-sky-500 p-6 text-white shadow-lg shadow-blue-600/15 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-100">
              Patient overview
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {getGreeting()}, {firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-50">
              {nextAppointment
                ? `Your next appointment is on ${formatDate(
                    nextAppointment.appointmentDate,
                    { weekday: 'long' },
                  )} at ${formatTimeRange(
                    nextAppointment.startTime,
                    nextAppointment.endTime,
                  )}.`
                : 'You have no upcoming appointments. Find a verified doctor and book your next visit.'}
            </p>
          </div>
          <Link
            to="/doctors"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            <Plus className="h-4 w-4" />
            Book appointment
          </Link>
        </div>
      </section>

      <InlineAlert variant="error" message={patientError} />
      <InlineAlert variant="error" message={actionError} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          label="Upcoming"
          value={upcoming.length}
          hint="Pending or confirmed"
          tone="blue"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={pendingCount}
          hint="Awaiting doctor review"
          tone="amber"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={completedCount}
          hint="Finished visits"
          tone="emerald"
        />
        <StatCard
          icon={XCircle}
          label="Cancelled"
          value={cancelledCount}
          hint="Cancelled or rejected"
          tone="rose"
        />
      </section>

      {loading ? (
        <LoadingState label="Loading your appointments..." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Upcoming appointments
                </h2>
                <p className="text-xs text-slate-500">
                  Your next scheduled visits
                </p>
              </div>
              <Link
                to="/patient/appointments"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {upcoming.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No upcoming appointments"
                  description="Search for a doctor and request your first appointment."
                  action={
                    <Link
                      to="/doctors"
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <Search className="h-4 w-4" />
                      Find a doctor
                    </Link>
                  }
                />
              ) : (
                upcoming.slice(0, 4).map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    perspective="patient"
                    busy={pendingActionId === appointment.id}
                    onCancel={handleCancel}
                  />
                ))
              )}
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <h2 className="text-base font-bold text-slate-900">
                Quick actions
              </h2>
              <div className="mt-3 space-y-2">
                <Link
                  to="/doctors"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                    <Search className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-semibold text-slate-700">
                    Find a doctor
                  </span>
                </Link>
                <Link
                  to="/patient/appointments"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-600">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-semibold text-slate-700">
                    Manage appointments
                  </span>
                </Link>
              </div>
            </Card>

            {nextAppointment && (
              <Card className="p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
                  Next visit
                </p>
                <p className="mt-2 text-lg font-extrabold text-slate-900">
                  {formatDate(nextAppointment.appointmentDate, {
                    weekday: 'long',
                  })}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {formatTimeRange(
                    nextAppointment.startTime,
                    nextAppointment.endTime,
                  )}
                </p>
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Appointment {nextAppointment.status.toLowerCase()}
                </div>
              </Card>
            )}

            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10">
                <HeartPulse className="h-5 w-5 text-sky-300" />
              </span>
              <h3 className="mt-3 text-sm font-bold">Care tip</h3>
              <p className="mt-1 text-xs leading-5 text-slate-300">
                Bring a list of your current medications and any recent test
                results to get the most from your consultation.
              </p>
            </Card>

            <Link
              to="/doctors"
              className="flex items-center justify-between rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
            >
              <span className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                Browse specialists
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => dispatch(fetchMyAppointments())}
            >
              Refresh appointments
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PatientDashboard
