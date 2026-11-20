export const APPOINTMENT_STATUS_META = {
  Pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  Confirmed: {
    label: 'Confirmed',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  Cancelled: {
    label: 'Cancelled',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
  Completed: {
    label: 'Completed',
    className: 'bg-blue-50 text-blue-700 ring-blue-200',
  },
  Rescheduled: {
    label: 'Rescheduled',
    className: 'bg-violet-50 text-violet-700 ring-violet-200',
  },
  Rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
  },
}

export const APPOINTMENT_TYPE_OPTIONS = [
  { value: 1, label: 'In-person', description: 'Visit the clinic' },
  { value: 2, label: 'Video', description: 'Consult online' },
]

export function getAppointmentStatusMeta(status) {
  return (
    APPOINTMENT_STATUS_META[status] ?? {
      label: status || 'Unknown',
      className: 'bg-slate-100 text-slate-600 ring-slate-200',
    }
  )
}

function parseDateOnly(value) {
  if (!value) return null
  if (value instanceof Date) return value

  const text = String(value)

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return new Date(`${text}T00:00:00`)
  }

  return new Date(text)
}

export function formatDate(value, options = {}) {
  const date = parseDateOnly(value)

  if (!date || Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  })
}

export function formatWeekday(value) {
  const date = parseDateOnly(value)

  if (!date || Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('en-US', { weekday: 'long' })
}

export function getDateParts(value) {
  const date = parseDateOnly(value)

  if (!date || Number.isNaN(date.getTime())) {
    return { month: '—', day: '—', weekday: '' }
  }

  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    day: date.toLocaleDateString('en-US', { day: '2-digit' }),
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
  }
}

export function formatTime(value) {
  if (!value) return '—'

  const [hours, minutes] = String(value).split(':')
  const hour = Number(hours)
  const minute = Number(minutes)

  if (Number.isNaN(hour) || Number.isNaN(minute)) return String(value)

  return new Date(2000, 0, 1, hour, minute).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatTimeRange(start, end) {
  if (!start && !end) return '—'
  if (!end) return formatTime(start)
  return `${formatTime(start)} – ${formatTime(end)}`
}

export function formatCurrency(value) {
  const amount = Number(value)

  if (!Number.isFinite(amount)) return '—'

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount)
}

export function toIsoDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const CLINIC_TIME_ZONE = 'Asia/Kolkata'

export function toIsoDateInTimeZone(timeZone = CLINIC_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const part = (type) => parts.find((item) => item.type === type)?.value
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function toApiTime(value) {
  if (!value) return value

  const [hours = '00', minutes = '00', seconds = '00'] = String(value).split(':')
  return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:${seconds.padStart(2, '0')}`
}

export function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function getInitials(firstName, lastName) {
  const initials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`
  return initials.toUpperCase() || 'CB'
}

export function getFullName(firstName, lastName) {
  const name = [firstName, lastName].filter(Boolean).join(' ').trim()
  return name || 'CareBridge user'
}

export function shortId(id) {
  if (!id) return '—'
  return `#${String(id).slice(0, 8).toUpperCase()}`
}

export function getAppointmentDateTime(appointment) {
  const date = parseDateOnly(appointment?.appointmentDate)
  if (!date) return null

  const [hours, minutes] = String(appointment?.startTime ?? '00:00').split(':')
  date.setHours(Number(hours) || 0, Number(minutes) || 0, 0, 0)
  return date
}

export function isUpcomingAppointment(appointment) {
  const status = appointment?.status
  if (status !== 'Pending' && status !== 'Confirmed') return false

  const dateTime = getAppointmentDateTime(appointment)
  if (!dateTime) return false

  const now = new Date()
  now.setSeconds(0, 0)
  return dateTime >= now
}

export function isPastAppointment(appointment) {
  const dateTime = getAppointmentDateTime(appointment)
  if (!dateTime) return false
  return dateTime < new Date()
}

export function sortAppointmentsByDate(appointments, direction = 'asc') {
  return [...appointments].sort((a, b) => {
    const aTime = getAppointmentDateTime(a)?.getTime() ?? 0
    const bTime = getAppointmentDateTime(b)?.getTime() ?? 0
    return direction === 'asc' ? aTime - bTime : bTime - aTime
  })
}

export function getSpecializationName(specializationId) {
  return specializationId ? 'Specialist' : 'General medicine'
}
