import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  ClipboardList,
  Stethoscope,
  Users,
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
  confirmAppointment,
  fetchDoctorAppointments,
  rejectAppointment,
  selectAppointments,
} from '../../store/appointmentsSlice'
import { selectProfile } from '../../store/profileSlice'
import {
  formatDate,
  formatTimeRange,
  isUpcomingAppointment,
  sortAppointmentsByDate,
  toIsoDate,
} from '../../utils/format'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function DoctorDashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const profile = useSelector(selectProfile)
  const {
    doctorAppointments,
    doctorStatus,
    doctorError,
    pendingActionId,
    actionError,
  } = useSelector(selectAppointments)

  useEffect(() => {
    dispatch(fetchDoctorAppointments())
  }, [dispatch])

  const today = toIsoDate()
  const todayAppointments = sortAppointmentsByDate(
    doctorAppointments.filter(
      (item) =>
        String(item.appointmentDate).slice(0, 10) === today &&
        (item.status === 'Pending' || item.status === 'Confirmed'),
    ),
    'asc',
  )
  const pendingAppointments = sortAppointmentsByDate(
    doctorAppointments.filter((item) => item.status === 'Pending'),
    'asc',
  )
  const upcoming = doctorAppointments.filter(isUpcomingAppointment)
  const completedCount = doctorAppointments.filter(
    (item) => item.status === 'Completed',
  ).length
  const recent = sortAppointmentsByDate(doctorAppointments, 'desc').slice(0, 4)

  const firstName =
    profile.data?.firstName || user?.email?.split('@')[0] || 'Doctor'
  const loading =
    doctorStatus === 'loading' && doctorAppointments.length === 0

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

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-blue-800 p-6 text-white shadow-lg shadow-slate-900/15 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
              Doctor workspace
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {getGreeting()}, Dr. {firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              {pendingAppointments.length > 0
                ? `You have ${pendingAppointments.length} appointment request${
                    pendingAppointments.length === 1 ? '' : 's'
                  } waiting for review.`
                : 'Your request queue is clear. Review today’s schedule and upcoming visits below.'}
            </p>
          </div>
          <Link
            to="/doctor/appointments"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-blue-50"
          >
            <ClipboardList className="h-4 w-4" />
            Manage appointments
          </Link>
        </div>
      </section>

      <InlineAlert variant="error" message={doctorError} />
      <InlineAlert variant="error" message={actionError} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Clock}
          label="Pending"
          value={pendingAppointments.length}
          hint="Awaiting your review"
          tone="amber"
        />
        <StatCard
          icon={CalendarCheck}
          label="Today"
          value={todayAppointments.length}
          hint="Scheduled for today"
          tone="blue"
        />
        <StatCard
          icon={Users}
          label="Upcoming"
          value={upcoming.length}
          hint="Pending or confirmed"
          tone="violet"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={completedCount}
          hint="Finished visits"
          tone="emerald"
        />
      </section>

      {loading ? (
        <LoadingState label="Loading your appointments..." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Pending requests
                </h2>
                <p className="text-xs text-slate-500">
                  Confirm or reject new appointment requests
                </p>
              </div>
              <Link
                to="/doctor/appointments"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {pendingAppointments.length === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="No pending requests"
                  description="New patient requests will appear here for confirmation."
                />
              ) : (
                pendingAppointments.slice(0, 3).map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    perspective="doctor"
                    busy={pendingActionId === appointment.id}
                    onConfirm={handleConfirm}
                    onReject={handleReject}
                  />
                ))
              )}
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Today’s schedule
                  </h2>
                  <p className="text-xs text-slate-500">
                    {formatDate(today, { weekday: 'long' })}
                  </p>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <CalendarDays className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {todayAppointments.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    No appointments scheduled for today.
                  </p>
                ) : (
                  todayAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <p className="text-xs font-bold text-slate-900">
                        {formatTimeRange(
                          appointment.startTime,
                          appointment.endTime,
                        )}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {appointment.patientName ||
                          `Patient #${String(appointment.patientId).slice(0, 8).toUpperCase()}`}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="bg-gradient-to-br from-blue-600 to-sky-500 p-5 text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
                <Stethoscope className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-sm font-bold">Practice reminder</h3>
              <p className="mt-1 text-xs leading-5 text-blue-50">
                Confirm pending requests promptly so patients can plan their
                visit with confidence.
              </p>
            </Card>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => dispatch(fetchDoctorAppointments())}
            >
              Refresh appointments
            </Button>
          </div>
        </div>
      )}

      {!loading && recent.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent appointments
              </h2>
              <p className="text-xs text-slate-500">
                Latest activity across your schedule
              </p>
            </div>
            <Link
              to="/doctor/appointments"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              See all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {recent.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                perspective="doctor"
                compact
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

export default DoctorDashboard
