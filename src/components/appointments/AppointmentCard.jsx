
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  Stethoscope,
  User,
  Video,
} from 'lucide-react'
import Avatar from '../ui/Avatar'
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
  onStartConsultation,
  onJoinConsultation,
  onCompleteConsultation,
  onWritePrescription,
  onOrderLabTests,
  onAddMedicalHistory,
  consultationBusy = false,
  consultationLabel,
  consultationDisabled = false,
  compact = false,
  expandable = false,
  expanded = true,
  onToggleExpand,
}) {
  const statusMeta = getAppointmentStatusMeta(appointment?.status)
  const dateParts = getDateParts(appointment?.appointmentDate)

  const typeValue = appointment?.appointmentType
  const isVideoAppointment =
    typeValue === 'Video' || typeValue === 2 || typeValue === '2'

  const counterparty =
    perspective === 'doctor'
      ? appointment?.patientName ||
        `Patient ${shortId(appointment?.patientId)}`
      : appointment?.doctorName || 'Doctor'

  const doctorFirstName =
    appointment?.doctorName?.split?.(' ')?.[0] || 'Dr.'
  const doctorLastName =
    appointment?.doctorName?.split?.(' ').slice(1).join(' ') || ''
  const showDoctorAvatar = perspective === 'patient'

  const hasActions =
    onCancel ||
    onReschedule ||
    onConfirm ||
    onReject ||
    onStartConsultation ||
    onJoinConsultation ||
    onCompleteConsultation ||
    onWritePrescription ||
    onOrderLabTests ||
    onAddMedicalHistory

  const showSummaryOnly = expandable && !expanded

  const handleRootClick = (event) => {
    if (!expandable || !onToggleExpand) return
    if (event.target.closest('button')) return
    onToggleExpand(appointment)
  }

  return (
    <div
      onClick={handleRootClick}
      className={cn(
        'group rounded-2xl border border-slate-200/70 bg-white p-5',
        'shadow-[0_2px_12px_rgba(15,23,42,0.05)]',
        'transition-all duration-200',
        'hover:-translate-y-0.5 hover:border-blue-200',
        'hover:shadow-[0_8px_25px_rgba(15,23,42,0.09)]',
        compact && 'p-3',
        expandable && 'cursor-pointer',
      )}
    >
      <div className="flex items-start gap-4">

        {/* Date */}
        <div className="grid w-16 shrink-0 place-items-center rounded-2xl border border-blue-100 bg-blue-50/80 py-3 text-blue-700">
          <span className="text-[11px] font-bold uppercase tracking-wider">
            {dateParts.month}
          </span>

          <span className="text-2xl font-extrabold leading-7">
            {dateParts.day}
          </span>

          <span className="mt-0.5 text-[11px] font-semibold text-blue-500">
            {dateParts.weekday}
          </span>
        </div>
      

        {/* Appointment Details */}
        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">
            {showDoctorAvatar && (
              <Avatar
                firstName={doctorFirstName}
                lastName={doctorLastName}
                src={appointment?.doctorProfileImageUrl || undefined}
                size="sm"
                className="ring-0"
              />
            )}
            <p className="text-[15px] font-bold tracking-tight text-slate-900">
              {perspective === 'doctor' ? counterparty : `Dr. ${counterparty}`}
            </p>

            {!showSummaryOnly && (
              <Badge
                tone="neutral"
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-semibold ring-1',
                  statusMeta.className,
                )}
              >
                {statusMeta.label}
              </Badge>
            )}

            {appointment?.appointmentType && (
              <Badge
                tone={isVideoAppointment ? 'blue' : 'violet'}
                className="rounded-full px-3 py-1 text-[11px] font-semibold ring-1"
              >
                {isVideoAppointment ? (
                  <Video className="h-3 w-3" />
                ) : (
                  <Stethoscope className="h-3 w-3" />
                )}
                {isVideoAppointment ? 'Online' : 'Offline'}
              </Badge>
            )}

            {appointment?.patientAge != null && (
              <Badge
                tone="neutral"
                className="rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-slate-200 bg-slate-50 text-slate-600"
              >
                <User className="mr-1 h-3 w-3" />
                {perspective === 'doctor'
                  ? `${appointment.patientAge} yrs`
                  : `Your age: ${appointment.patientAge}`}
              </Badge>
            )}

            {expandable && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onToggleExpand?.(appointment)
                }}
                className="ml-auto rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label={expanded ? 'Collapse details' : 'Expand details'}
              >
                {expanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          {!showSummaryOnly && perspective === 'patient' && appointment?.specializationName && (
            <p className="mt-1 text-xs font-semibold text-blue-600">
              {appointment.specializationName}
            </p>
          )}

          {/* Time */}
          <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-600">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" />
            {formatTimeRange(
              appointment?.startTime,
              appointment?.endTime,
            )}
          </p>

          {/* Date */}
          {!showSummaryOnly && (
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <CalendarClock className="h-4 w-4 shrink-0 text-slate-400" />
              {formatDate(appointment?.appointmentDate, {
                weekday: 'short',
              })}
            </p>
          )}

          {showSummaryOnly && (
            <div className="mt-2 flex items-center gap-2">
              <Badge
                tone="neutral"
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-semibold ring-1',
                  statusMeta.className,
                )}
              >
                {statusMeta.label}
              </Badge>
              <span className="text-xs text-slate-400">Tap for details</span>
            </div>
          )}

        </div>
      </div>

      {/* Actions */}
      {!showSummaryOnly && hasActions && (
        <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">

          {onReschedule && (
            <button
              type="button"
              onClick={() => onReschedule(appointment)}
              disabled={busy}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
            >
              Reschedule
            </button>
          )}

          {onCancel && (
            <button
              type="button"
              onClick={() => onCancel(appointment)}
              disabled={busy}
              className="rounded-xl border border-rose-100 bg-rose-50/50 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
            >
              Cancel
            </button>
          )}

          {onReject && (
            <button
              type="button"
              onClick={() => onReject(appointment)}
              disabled={busy}
              className="rounded-xl border border-rose-100 bg-rose-50/50 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
            >
              Reject
            </button>
          )}

          {onConfirm && (
            <button
              type="button"
              onClick={() => onConfirm(appointment)}
              disabled={busy}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
            >
              Confirm
            </button>
          )}

          {onCompleteConsultation && (
            <button
              type="button"
              onClick={() => onCompleteConsultation(appointment)}
              disabled={busy || consultationBusy}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {consultationBusy ? 'Completing...' : 'Complete consultation'}
            </button>
          )}

          {(onStartConsultation || onJoinConsultation) && (
            <button
              type="button"
              onClick={() =>
                (onStartConsultation ?? onJoinConsultation)(appointment)
              }
              disabled={
                busy || consultationBusy || consultationDisabled
              }
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              {consultationLabel ||
                (onStartConsultation
                  ? 'Start consultation'
                  : 'Join consultation')}
            </button>
          )}

          {onWritePrescription && (
            <button
              type="button"
              onClick={() => onWritePrescription(appointment)}
              disabled={busy}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
            >
              Write prescription
            </button>
          )}

{onOrderLabTests && (
            <button
              type="button"
              onClick={() => onOrderLabTests(appointment)}
              disabled={busy || consultationBusy}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
            >
              Order lab tests
            </button>
          )}

          {onAddMedicalHistory && (
            <button
              type="button"
              onClick={() => onAddMedicalHistory(appointment)}
              disabled={busy || consultationBusy}
              className="rounded-xl border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50"
            >
              Add medical history
            </button>
          )}

        </div>
      )}
    </div>
  )
}

export default AppointmentCard
