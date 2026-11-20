import { Award } from 'lucide-react'
import Avatar from '../ui/Avatar'
import EmptyState from '../ui/EmptyState'

function pickNumber(row, keys) {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== undefined && value !== null && value !== '') {
      const parsed = Number(value)
      if (!Number.isNaN(parsed)) return parsed
    }
  }
  return 0
}

function resolveName(row) {
  const full =
    row?.fullName ??
    row?.FullName ??
    row?.doctorName ??
    row?.DoctorName ??
    row?.name ??
    row?.Name

  if (full) return String(full)

  const first = row?.firstName ?? row?.FirstName ?? ''
  const last = row?.lastName ?? row?.LastName ?? ''
  return `${first} ${last}`.trim() || 'Unknown doctor'
}

function normalizeDoctors(rows) {
  return (Array.isArray(rows) ? rows : [])
    .map((row) => ({
      id: row?.id ?? row?.doctorId ?? row?.userId,
      name: resolveName(row),
      specialty:
        row?.specialty ??
        row?.Specialty ??
        row?.specialization ??
        row?.Specialization ??
        'General medicine',
      appointments: pickNumber(row, [
        'appointmentCount',
        'totalAppointments',
        'appointments',
        'count',
        'AppointmentCount',
        'TotalAppointments',
      ]),
      photoUrl: row?.photoUrl ?? row?.avatarUrl ?? row?.profileImageUrl,
      firstName: row?.firstName ?? row?.FirstName,
      lastName: row?.lastName ?? row?.LastName,
    }))
    .sort((a, b) => b.appointments - a.appointments)
}

function PopularDoctorsList({ doctors }) {
  const rows = normalizeDoctors(doctors)

  if (!rows.length) {
    return (
      <EmptyState
        icon={Award}
        title="No appointment data yet"
        description="Doctors will be ranked here by appointment volume."
        className="mt-4 border-0 bg-slate-50/60 py-10"
      />
    )
  }

  const max = Math.max(...rows.map((row) => row.appointments), 1)
  const [firstName, ...rest] = rows[0].name.split(' ')
  const lastName = rest.join(' ')

  return (
    <ol className="mt-4 space-y-3">
      {rows.map((doctor, index) => {
        const width = Math.max(
          6,
          Math.round((doctor.appointments / max) * 100),
        )
        const isTop = index === 0

        return (
          <li
            key={doctor.id ?? `${doctor.name}-${index}`}
            className="rounded-xl border border-slate-100 bg-slate-50/60 p-3"
          >
            <div className="flex items-center gap-3">
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                  isTop
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-slate-200 text-slate-600'
                }`}
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <Avatar
                firstName={firstName}
                lastName={lastName}
                src={doctor.photoUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900">
                  {doctor.name}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {doctor.specialty}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-slate-900">
                  {doctor.appointments}
                </p>
                <p className="text-[11px] text-slate-500">appointments</p>
              </div>
            </div>
            <div
              className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
              role="presentation"
            >
              <div
                className={`h-full rounded-full ${
                  isTop ? 'bg-amber-400' : 'bg-blue-500'
                }`}
                style={{ width: `${width}%` }}
              />
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default PopularDoctorsList
