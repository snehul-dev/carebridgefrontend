import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Stethoscope,
  UserRound,
  UsersRound,
  XCircle,
} from 'lucide-react'
import Card from '../../components/ui/Card'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import MonthlyAppointmentsChart from '../../components/admin/MonthlyAppointmentsChart'
import PopularDoctorsList from '../../components/admin/PopularDoctorsList'
import {
  fetchAppointmentStats,
  fetchAppointmentTrends,
  fetchEntityCounts,
  fetchPopularDoctors,
  selectAdmin,
} from '../../store/adminSlice'

function pickNumber(source, keys, fallback = 0) {
  if (!source) return fallback
  for (const key of keys) {
    const value = source[key]
    if (value !== undefined && value !== null && value !== '') {
      const parsed = Number(value)
      if (!Number.isNaN(parsed)) return parsed
    }
  }
  return fallback
}

function AdminDashboard() {
  const dispatch = useDispatch()
  const admin = useSelector(selectAdmin)

  useEffect(() => {
    if (admin.entityCountsStatus === 'idle') {
      dispatch(fetchEntityCounts())
    }
    if (admin.appointmentStatsStatus === 'idle') {
      dispatch(fetchAppointmentStats())
    }
    if (admin.appointmentTrendsStatus === 'idle') {
      dispatch(fetchAppointmentTrends())
    }
    if (admin.popularDoctorsStatus === 'idle') {
      dispatch(fetchPopularDoctors({ limit: 5 }))
    }
  }, [
    dispatch,
    admin.entityCountsStatus,
    admin.appointmentStatsStatus,
    admin.appointmentTrendsStatus,
    admin.popularDoctorsStatus,
  ])

  const counts = admin.entityCounts
  const stats = admin.appointmentStats

  const patients = pickNumber(
    counts,
    ['totalPatients', 'patients', 'patientCount', 'TotalPatients', 'Patients'],
  )
  const doctors = pickNumber(
    counts,
    ['totalDoctors', 'doctors', 'doctorCount', 'TotalDoctors', 'Doctors'],
  )
  const labs = pickNumber(
    counts,
    ['totalLabs', 'labs', 'labCount', 'TotalLabs', 'Labs'],
  )

  const totalAppointments = pickNumber(
    stats,
    [
      'totalAppointments',
      'appointments',
      'total',
      'TotalAppointments',
      'Appointments',
    ],
  )
  const cancelledAppointments = pickNumber(stats, [
    'cancelledAppointments',
    'canceledAppointments',
    'cancelled',
    'canceled',
    'CancelledAppointments',
  ])
  const rescheduledAppointments = pickNumber(stats, [
    'rescheduledAppointments',
    'rescheduled',
    'RescheduledAppointments',
  ])
  const completedAppointments = pickNumber(stats, [
    'completedAppointments',
    'completed',
    'CompletedAppointments',
  ])
  const ongoingAppointments = pickNumber(stats, [
    'ongoingAppointments',
    'inProgressAppointments',
    'ongoing',
    'inProgress',
    'OngoingAppointments',
  ])

  const errors = [
    admin.entityCountsError,
    admin.appointmentStatsError,
    admin.appointmentTrendsError,
    admin.popularDoctorsError,
  ].filter(Boolean)

  const loading =
    (admin.entityCountsStatus === 'loading' && !counts) ||
    (admin.entityCountsStatus === 'idle' && !counts)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Admin dashboard"
        description="Platform-wide patient, doctor, lab and appointment overview."
      />

      <InlineAlert
        variant="error"
        message={errors.length ? errors[0] : ''}
        details={errors.length > 1 ? errors.slice(1) : undefined}
      />

      {loading ? (
        <LoadingState label="Loading dashboard..." />
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={UsersRound}
              label="Total patients"
              value={patients}
              hint="Registered on the platform"
              tone="blue"
            />
            <StatCard
              icon={Stethoscope}
              label="Total doctors"
              value={doctors}
              hint="Registered on the platform"
              tone="emerald"
            />
            <StatCard
              icon={FlaskConical}
              label="Total labs"
              value={labs}
              hint="Registered on the platform"
              tone="violet"
            />
          </section>

          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={CalendarCheck}
              label="Appointments"
              value={totalAppointments}
              hint={`Ongoing: ${ongoingAppointments}`}
              tone="sky"
            />
            <StatCard
              icon={CheckCircle2}
              label="Completed"
              value={completedAppointments}
              hint="All time"
              tone="emerald"
            />
            <StatCard
              icon={XCircle}
              label="Cancelled"
              value={cancelledAppointments}
              hint="All time"
              tone="rose"
            />
            <StatCard
              icon={CalendarClock}
              label="Rescheduled"
              value={rescheduledAppointments}
              hint="All time"
              tone="amber"
            />
          </section>

          <section className="grid gap-5 lg:grid-cols-3">
            <Card className="p-5 sm:p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <CalendarCheck className="h-4 w-4 text-blue-600" />
                  Monthly appointment trends
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    Completed
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full bg-blue-500"
                      aria-hidden="true"
                    />
                    Ongoing
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full bg-rose-500"
                      aria-hidden="true"
                    />
                    Cancelled
                  </span>
                </div>
              </div>
              <MonthlyAppointmentsChart data={admin.appointmentTrends} />
            </Card>

            <Card className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <UserRound className="h-4 w-4 text-amber-500" />
                Most popular doctors
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Ranked by appointment volume.
              </p>
              <PopularDoctorsList doctors={admin.popularDoctors} />
            </Card>
          </section>

          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Link to="/admin/doctors" className="group">
              <Card className="h-full p-5 transition group-hover:border-blue-300 group-hover:shadow-md">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Stethoscope className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  Doctor verification
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Review pending doctor applications — view details,
                  approve or reject.
                </p>
              </Card>
            </Link>

            <Link to="/admin/labs" className="group">
              <Card className="h-full p-5 transition group-hover:border-violet-300 group-hover:shadow-md">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600">
                    <FlaskConical className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  Lab verification
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Review pending lab applications — view details,
                  approve or reject.
                </p>
              </Card>
            </Link>

            <Link to="/admin/users" className="group">
              <Card className="h-full p-5 transition group-hover:border-emerald-300 group-hover:shadow-md">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                    <UsersRound className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  Users
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  View every registered user and activate or
                  deactivate accounts.
                </p>
              </Card>
            </Link>
          </section>
        </>
      )}
    </div>
  )
}

export default AdminDashboard
