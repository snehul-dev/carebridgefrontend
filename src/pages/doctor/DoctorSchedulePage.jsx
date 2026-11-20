import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { CalendarOff, Clock, Plus, Save, Trash2, X } from 'lucide-react'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import {
  clearLeaveActionError,
  clearSaveStatus,
  createLeave,
  deleteLeave,
  fetchMyLeaves,
  fetchWeeklySchedule,
  saveWeeklySchedule,
  selectSchedule,
} from '../../store/scheduleSlice'
import {
  addDays,
  formatDate,
  formatWeekday,
  toApiTime,
  toIsoDate,
  toIsoDateInTimeZone,
} from '../../utils/format'

const AVAILABILITY_WINDOW_DAYS = 7

let slotSeq = 0
function nextSlotKey() {
  slotSeq += 1
  return `new-${slotSeq}`
}

function toTimeInput(value) {
  const match = /^(\d{2}:\d{2})/.exec(String(value ?? ''))
  return match ? match[1] : ''
}

function buildDraftSlots(schedule) {
  return schedule.map((entry) => ({
    key: entry.id,
    id: entry.id,
    availableDate: String(entry.availableDate),
    startTime: toTimeInput(entry.startTime),
    endTime: toTimeInput(entry.endTime),
  }))
}

function buildWindowDates(count) {
  const today = new Date(`${toIsoDateInTimeZone()}T00:00:00`)
  return Array.from({ length: count }, (_, index) =>
    toIsoDate(addDays(today, index)),
  )
}

function computeDiff(serverSlots, draftSlots) {
  const draftIds = new Set(draftSlots.filter((slot) => slot.id).map((slot) => slot.id))
  const serverById = new Map(serverSlots.map((slot) => [slot.id, slot]))

  const removals = serverSlots
    .filter((slot) => !draftIds.has(slot.id))
    .map((slot) => slot.id)

  const updates = draftSlots
    .filter((slot) => slot.id && serverById.has(slot.id))
    .filter((slot) => {
      const original = serverById.get(slot.id)
      return (
        toApiTime(slot.startTime) !== toApiTime(toTimeInput(original.startTime)) ||
        toApiTime(slot.endTime) !== toApiTime(toTimeInput(original.endTime))
      )
    })
    .map(({ id, availableDate, startTime, endTime }) => ({
      id,
      availableDate,
      startTime,
      endTime,
    }))

  const additions = draftSlots
    .filter((slot) => !slot.id)
    .map(({ availableDate, startTime, endTime }) => ({
      availableDate,
      startTime,
      endTime,
    }))

  return { removals, updates, additions }
}

function DoctorSchedulePage() {
  const dispatch = useDispatch()
  const {
    schedule,
    scheduleStatus,
    scheduleError,
    saveStatus,
    saveError,
    leaves,
    leavesStatus,
    leavesError,
    pendingLeaveId,
    leaveActionError,
    leaveActionMessage,
  } = useSelector(selectSchedule)

  const [windowDates] = useState(() => buildWindowDates(AVAILABILITY_WINDOW_DAYS))
  const [draft, setDraft] = useState(() => buildDraftSlots(schedule))
  const [hoursError, setHoursError] = useState(null)
  const [leaveForm, setLeaveForm] = useState({
    startDate: '',
    endDate: '',
    reason: '',
  })
  const [leaveFormError, setLeaveFormError] = useState(null)

  useEffect(() => {
    if (scheduleStatus === 'idle') {
      dispatch(fetchWeeklySchedule())
    }
    if (leavesStatus === 'idle') {
      dispatch(fetchMyLeaves())
    }
  }, [dispatch, scheduleStatus, leavesStatus])

  const [prevSchedule, setPrevSchedule] = useState(schedule)
  if (schedule !== prevSchedule) {
    setPrevSchedule(schedule)
    setDraft(buildDraftSlots(schedule))
  }

  const rowDates = useMemo(() => {
    const dates = new Set(windowDates)
    draft.forEach((slot) => dates.add(slot.availableDate))
    return [...dates].sort()
  }, [windowDates, draft])

  const diff = useMemo(
    () => computeDiff(schedule, draft),
    [schedule, draft],
  )
  const dirty =
    diff.removals.length > 0 ||
    diff.updates.length > 0 ||
    diff.additions.length > 0

  const updateSlot = (key, patch) => {
    setDraft((current) =>
      current.map((slot) => (slot.key === key ? { ...slot, ...patch } : slot)),
    )
    setHoursError(null)
    dispatch(clearSaveStatus())
  }

  const addSlot = (availableDate) => {
    setDraft((current) => [
      ...current,
      {
        key: nextSlotKey(),
        availableDate,
        startTime: '09:00',
        endTime: '17:00',
      },
    ])
    setHoursError(null)
    dispatch(clearSaveStatus())
  }

  const removeSlot = (key) => {
    setDraft((current) => current.filter((slot) => slot.key !== key))
    setHoursError(null)
    dispatch(clearSaveStatus())
  }

  const handleSave = async () => {
    for (const slot of draft) {
      const dayLabel = `${formatWeekday(slot.availableDate)}, ${formatDate(slot.availableDate)}`

      if (!slot.startTime || !slot.endTime) {
        setHoursError(`${dayLabel}: choose both a start and an end time.`)
        return
      }

      if (slot.endTime <= slot.startTime) {
        setHoursError(`${dayLabel}: the end time must be after the start time.`)
        return
      }
    }

    const byDate = {}
    for (const slot of draft) {
      byDate[slot.availableDate] = [...(byDate[slot.availableDate] ?? []), slot]
    }

    for (const [availableDate, slots] of Object.entries(byDate)) {
      const sorted = [...slots].sort((a, b) =>
        a.startTime.localeCompare(b.startTime),
      )

      for (let index = 1; index < sorted.length; index += 1) {
        if (sorted[index].startTime < sorted[index - 1].endTime) {
          const dayLabel = `${formatWeekday(availableDate)}, ${formatDate(availableDate)}`
          setHoursError(`${dayLabel}: two time slots overlap.`)
          return
        }
      }
    }

    setHoursError(null)

    try {
      await dispatch(saveWeeklySchedule(diff)).unwrap()
    } catch {
      return null
    }
  }

  const handleRequestLeave = async (event) => {
    event.preventDefault()

    if (!leaveForm.startDate || !leaveForm.endDate) {
      setLeaveFormError('Choose both a start and an end date.')
      return
    }

    if (leaveForm.endDate < leaveForm.startDate) {
      setLeaveFormError('The end date cannot be before the start date.')
      return
    }

    setLeaveFormError(null)

    try {
      await dispatch(
        createLeave({
          startDate: leaveForm.startDate,
          endDate: leaveForm.endDate,
          reason: leaveForm.reason.trim() || null,
        }),
      ).unwrap()
      setLeaveForm({ startDate: '', endDate: '', reason: '' })
    } catch {
      return null
    }
  }

  const handleCancelLeave = async (leaveId) => {
    if (!window.confirm('Cancel this leave request?')) return

    try {
      await dispatch(deleteLeave(leaveId)).unwrap()
    } catch {
      return null
    }
  }

  const today = toIsoDateInTimeZone()
  const scheduleLoading =
    scheduleStatus === 'loading' && schedule.length === 0
  const leavesLoading = leavesStatus === 'loading' && leaves.length === 0

  return (
    <div>
      <PageHeader
        title="Schedule"
        description="Set your working hours for the next 7 days and plan time away."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              dispatch(fetchWeeklySchedule())
              dispatch(fetchMyLeaves())
            }}
          >
            Refresh
          </Button>
        }
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Next 7 days
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Add time slots per day. Days without hours are days off.
              </p>
            </div>
            <Button
              size="sm"
              onClick={handleSave}
              loading={saveStatus === 'loading'}
              disabled={scheduleLoading || !dirty}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save
            </Button>
          </div>

          <InlineAlert
            variant="error"
            message={scheduleError || saveError || hoursError}
            className="mt-4"
          />
          <InlineAlert
            variant="success"
            message={
              saveStatus === 'succeeded' && !dirty
                ? 'Schedule saved.'
                : null
            }
            className="mt-4"
          />

          {scheduleLoading ? (
            <LoadingState label="Loading your schedule..." className="mt-4" />
          ) : (
            <div className="mt-4 space-y-2">
              {rowDates.map((date) => {
                const slots = draft.filter(
                  (slot) => slot.availableDate === date,
                )

                return (
                  <div
                    key={date}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {formatWeekday(date)}
                        </p>
                        <p className="text-xs font-semibold text-slate-500">
                          {formatDate(date)}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addSlot(date)}
                        aria-label={`Add time slot on ${formatDate(date)}`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add slot
                      </Button>
                    </div>

                    {slots.length === 0 ? (
                      <p className="mt-2 text-xs font-semibold text-slate-400">
                        Day off
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {slots.map((slot) => (
                          <div
                            key={slot.key}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="time"
                              value={slot.startTime}
                              onChange={(event) =>
                                updateSlot(slot.key, {
                                  startTime: event.target.value,
                                })
                              }
                              className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                              aria-label={`Start time on ${formatDate(date)}`}
                            />
                            <span className="text-xs font-semibold text-slate-400">
                              to
                            </span>
                            <input
                              type="time"
                              value={slot.endTime}
                              onChange={(event) =>
                                updateSlot(slot.key, {
                                  endTime: event.target.value,
                                })
                              }
                              className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                              aria-label={`End time on ${formatDate(date)}`}
                            />
                            <button
                              type="button"
                              onClick={() => removeSlot(slot.key)}
                              className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:border-rose-200 hover:text-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
                              aria-label={`Remove slot on ${formatDate(date)}`}
                              title="Remove slot"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Time off
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Leave blocks new bookings for the selected dates.
            </p>
          </div>

          <form onSubmit={handleRequestLeave} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  From
                </span>
                <input
                  type="date"
                  value={leaveForm.startDate}
                  min={today}
                  onChange={(event) => {
                    setLeaveForm((current) => ({
                      ...current,
                      startDate: event.target.value,
                    }))
                    setLeaveFormError(null)
                    dispatch(clearLeaveActionError())
                  }}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  To
                </span>
                <input
                  type="date"
                  value={leaveForm.endDate}
                  min={leaveForm.startDate || today}
                  onChange={(event) => {
                    setLeaveForm((current) => ({
                      ...current,
                      endDate: event.target.value,
                    }))
                    setLeaveFormError(null)
                    dispatch(clearLeaveActionError())
                  }}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Reason
              </span>
              <textarea
                value={leaveForm.reason}
                rows={2}
                placeholder="Optional"
                onChange={(event) => {
                  setLeaveForm((current) => ({
                    ...current,
                    reason: event.target.value,
                  }))
                  setLeaveFormError(null)
                  dispatch(clearLeaveActionError())
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </label>

            <InlineAlert
              variant="error"
              message={leaveFormError || leaveActionError}
            />

            <Button
              type="submit"
              className="w-full"
              loading={pendingLeaveId === 'create'}
            >
              Request leave
            </Button>
          </form>

          <div className="mt-5 border-t border-slate-200 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Your leave
            </h3>

            <InlineAlert
              variant="error"
              message={leavesError}
              className="mt-3"
            />
            <InlineAlert
              variant="success"
              message={leaveActionMessage}
              className="mt-3"
            />

            {leavesLoading ? (
              <LoadingState label="Loading leave requests..." className="mt-3" />
            ) : leaves.length === 0 ? (
              <EmptyState
                icon={CalendarOff}
                title="No leave scheduled"
                description="Your upcoming time off will appear here."
                className="mt-3"
              />
            ) : (
              <ul className="mt-3 space-y-2">
                {leaves.map((leave) => (
                  <li
                    key={leave.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800">
                        {formatDate(leave.startDate)} –{' '}
                        {formatDate(leave.endDate)}
                      </p>
                      {leave.reason && (
                        <p className="truncate text-xs text-slate-500">
                          {leave.reason}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancelLeave(leave.id)}
                      loading={pendingLeaveId === leave.id}
                      aria-label="Cancel leave"
                      title="Cancel leave"
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" aria-hidden="true" />
                      Cancel
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Clock className="h-4 w-4" aria-hidden="true" />
        Your hours apply to the next 7 days. Days without hours are days off.
      </p>
    </div>
  )
}

export default DoctorSchedulePage
