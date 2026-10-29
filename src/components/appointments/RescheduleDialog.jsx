import { useEffect, useState } from 'react'
import { CalendarDays, Loader2, X } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { getAvailabilityRequest } from '../../api/appointmentsApi'
import { rescheduleAppointment } from '../../store/appointmentsSlice'
import { extractApiError } from '../../utils/apiError'
import { unwrapListResponse } from '../../utils/apiResponse'
import {
  formatTimeRange,
  toApiTime,
  toIsoDate,
} from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'

function RescheduleDialog({ appointment, onClose }) {
  const dispatch = useDispatch()
  const [date, setDate] = useState(
    appointment?.appointmentDate || toIsoDate(),
  )
  const [slots, setSlots] = useState([])
  const [slotsStatus, setSlotsStatus] = useState('loading')
  const [slotsError, setSlotsError] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    let active = true

    getAvailabilityRequest(appointment.doctorId, date)
      .then((response) => {
        if (active) {
          setSlots(unwrapListResponse(response))
          setSlotsStatus('succeeded')
        }
      })
      .catch((error) => {
        if (active) {
          setSlotsError(extractApiError(error).message)
          setSlotsStatus('failed')
        }
      })

    return () => {
      active = false
    }
  }, [appointment.doctorId, date])

  const handleDateChange = (event) => {
    setDate(event.target.value)
    setSelectedSlot(null)
    setSubmitError(null)
    setSlots([])
    setSlotsError(null)
    setSlotsStatus('loading')
  }

  const handleSubmit = async () => {
    if (!selectedSlot) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      await dispatch(
        rescheduleAppointment({
          appointmentId: appointment.id,
          appointmentDate: date,
          startTime: toApiTime(selectedSlot.startTime),
        }),
      ).unwrap()
      onClose()
    } catch (error) {
      setSubmitError(
        error?.message || 'Unable to reschedule this appointment.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center">
      <button
        type="button"
        aria-label="Close reschedule dialog"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Reschedule appointment
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a new date and available time slot.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              New date
            </span>
            <input
              type="date"
              value={date}
              min={toIsoDate()}
              onChange={handleDateChange}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <CalendarDays className="h-3.5 w-3.5" />
              Available slots
            </p>

            {slotsStatus === 'loading' && (
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                Loading slots...
              </div>
            )}

            {slotsStatus === 'failed' && (
              <InlineAlert variant="error" message={slotsError} />
            )}

            {slotsStatus === 'succeeded' && slots.length === 0 && (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                No available slots for this date.
              </p>
            )}

            {slotsStatus === 'succeeded' && slots.length > 0 && (
              <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                {slots.map((slot) => {
                  const value = slot.startTime
                  const selected = selectedSlot?.startTime === value

                  return (
                    <button
                      key={`${slot.appointmentDate}-${value}`}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      {formatTimeRange(slot.startTime, slot.endTime)}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <InlineAlert variant="error" message={submitError} />
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Keep current
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedSlot || submitting}
          >
            {submitting ? 'Rescheduling...' : 'Confirm reschedule'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default RescheduleDialog
