import { CalendarClock, Clock, Stethoscope } from 'lucide-react'
import Badge from '../ui/Badge'
import {
  formatDate,
  formatTimeRange,
  getAppointmentStatusMeta,
  getDateParts,
  shortId,
} from '../../utils/format'
import { cn } from '../../utils/cn'

function AppointmentCard({
  appointment,
  perspective = 'patient',
  busy = false,
  onCancel,
  onReschedule,
  onConfirm,
  onReject,
  compact = false,
}) {
  const statusMeta = getAppointmentStatusMeta(appointment?.status)
  const dateParts = getDateParts(appointment?.appointmentDate)
  const counterparty =
    perspective === 'doctor'
      ? `Patient ${shortId(appointment?.patientId)}`
      : `Doctor ${shortId(appointment?.doctorId)}`

  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm',
        compact && 'p-3',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="grid w-14 shrink-0 place-items-center rounded-xl bg-blue-50 py-2 text-blue-700">
          <span className="text-[10px] font-bold uppercase tracking-wide">
            {dateParts.month}
          </span>
          <span className="text-xl font-extrabold leading-6">
            {dateParts.day}
          </span>
          <span className="text-[10px] font-semibold text-blue-500">
            {dateParts.weekday}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-slate-900">{counterparty}</p>
            <Badge
              tone="neutral"
              className={cn('ring-1', statusMeta.className)}
            >
              {statusMeta.label}
            </Badge>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatTimeRange(appointment?.startTime, appointment?.endTime)}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
            {formatDate(appointment?.appointmentDate, {
              weekday: 'short',
            })}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <Stethoscope className="h-3.5 w-3.5" />
            Appointment {shortId(appointment?.id)}
          </p>
        </div>
      </div>

      {(onCancel || onReschedule || onConfirm || onReject) && (
        <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
          {onReschedule && (
            <button
              type="button"
              onClick={() => onReschedule(appointment)}
              disabled={busy}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
            >
              Reschedule
            </button>
          )}
          {onCancel && (
            <button
              type="button"
              onClick={() => onCancel(appointment)}
              disabled={busy}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          {onReject && (
            <button
              type="button"
              onClick={() => onReject(appointment)}
              disabled={busy}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
            >
              Reject
            </button>
          )}
          {onConfirm && (
            <button
              type="button"
              onClick={() => onConfirm(appointment)}
              disabled={busy}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              Confirm
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default AppointmentCard
