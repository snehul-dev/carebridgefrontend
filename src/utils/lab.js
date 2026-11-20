import { shortId } from './format'

const STATUS_TONES = {
  pending: 'amber',
  accepted: 'emerald',
  rejected: 'rose',
  samplecollected: 'sky',
  inprogress: 'violet',
  completed: 'blue',
  cancelled: 'neutral',
}

const STATUS_LABELS = {
  awaitinglabselection: 'Needs lab selection',
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  samplecollected: 'Sample collected',
  inprogress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const IN_PROGRESS_STATUSES = new Set([
  'accepted',
  'samplecollected',
  'inprogress',
])

const STATUS_ALIASES = {
  pendingacceptance: 'pending',
  awaitinglabselection: 'awaitinglabselection',
}

export function normalizeLabStatus(status) {
  const normalized = String(status ?? '')
    .toLowerCase()
    .replace(/[\s_-]+/g, '')

  return STATUS_ALIASES[normalized] ?? normalized
}

export function getOrderStatus(order) {
  return order?.labOrderStatus ?? order?.status
}

export function getOrderNotes(order) {
  return order?.clinicalNotes ?? order?.notes ?? null
}

export function getLabStatusMeta(status) {
  const normalized = normalizeLabStatus(status)
  const label =
    STATUS_LABELS[normalized] ?? String(status ?? 'Pending')

  return {
    label,
    tone: STATUS_TONES[normalized] ?? 'neutral',
  }
}

export function isPendingLabStatus(status) {
  return normalizeLabStatus(status) === 'pending'
}

export function isCompletedLabStatus(status) {
  return normalizeLabStatus(status) === 'completed'
}

export function isRejectedLabStatus(status) {
  const normalized = normalizeLabStatus(status)
  return normalized === 'rejected' || normalized === 'cancelled'
}

export function isInProgressLabStatus(status) {
  return IN_PROGRESS_STATUSES.has(normalizeLabStatus(status))
}

export function getPatientName(order) {
  return (
    order?.patientName ||
    [order?.patientFirstName, order?.patientLastName]
      .filter(Boolean)
      .join(' ') ||
    [order?.user?.firstName, order?.user?.lastName].filter(Boolean).join(' ') ||
    order?.patient?.name ||
    order?.username ||
    order?.patientEmail ||
    (order?.patientId ? `Patient ${shortId(order.patientId)}` : 'Unknown patient')
  )
}

export function getDoctorName(order) {
  return (
    order?.doctorName ||
    [order?.doctorFirstName, order?.doctorLastName]
      .filter(Boolean)
      .join(' ') ||
    order?.doctor?.name ||
    (order?.doctorId ? `Doctor ${shortId(order.doctorId)}` : null)
  )
}

export function getTestNames(order) {
  if (Array.isArray(order?.testNames) && order.testNames.length > 0) {
    return order.testNames
  }
  if (Array.isArray(order?.tests) && order.tests.length > 0) {
    return order.tests.map((test) =>
      typeof test === 'string' ? test : test?.testName || test?.name,
    )
  }
  if (Array.isArray(order?.items) && order.items.length > 0) {
    return order.items
      .map((item) => item?.testName || item?.name)
      .filter(Boolean)
  }
  if (order?.testName) return [order.testName]
  if (order?.test) return [order.test]
  return []
}

export function getOrderDate(order) {
  return (
    order?.orderedAt ??
    order?.requestedDate ??
    order?.createdAt ??
    order?.orderDate ??
    null
  )
}

export function getPatientDateOfBirth(order) {
  return (
    order?.patientDateOfBirth ??
    order?.patientDob ??
    order?.dateOfBirth ??
    null
  )
}

export function getPatientAge(order) {
  const dob = getPatientDateOfBirth(order)
  if (!dob) return null

  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return null

  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1
  }

  return age >= 0 ? age : null
}

export function sortOrdersByDate(orders, direction = 'desc') {
  return [...orders].sort((a, b) => {
    const aTime = new Date(getOrderDate(a) ?? 0).getTime()
    const bTime = new Date(getOrderDate(b) ?? 0).getTime()
    return direction === 'asc' ? aTime - bTime : bTime - aTime
  })
}
