export const CONSULTATION_TYPE = {
  VIDEO: 1,
  IN_PERSON: 2,
}

export const CONSULTATION_STATUS = {
  SCHEDULED: 1,
  IN_PROGRESS: 2,
  COMPLETED: 3,
  CANCELLED: 4,
}

export const CONSULTATION_STATUS_META = {
  [CONSULTATION_STATUS.SCHEDULED]: {
    label: 'Scheduled',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  [CONSULTATION_STATUS.IN_PROGRESS]: {
    label: 'In progress',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  [CONSULTATION_STATUS.COMPLETED]: {
    label: 'Completed',
    className: 'bg-blue-50 text-blue-700 ring-blue-200',
  },
  [CONSULTATION_STATUS.CANCELLED]: {
    label: 'Cancelled',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
}

export function getConsultationStatusMeta(status) {
  return (
    CONSULTATION_STATUS_META[status] ?? {
      label: status ? String(status) : 'Unknown',
      className: 'bg-slate-100 text-slate-600 ring-slate-200',
    }
  )
}
