import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseMedical,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Stethoscope,
  Video,
} from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import { ROLES } from '../../constants/auth'
import { selectAuth } from '../../store/authSlice'
import {
  fetchAvailability,
  bookAppointment,
  selectAppointments,
} from '../../store/appointmentsSlice'
import {
  clearSelectedDoctor,
  fetchDoctorById,
  selectDoctors,
} from '../../store/doctorsSlice'
import {
  APPOINTMENT_TYPE_OPTIONS,
  formatCurrency,
  formatDate,
  formatTimeRange,
  getFullName,
  toApiTime,
  toIsoDate,
} from '../../utils/format'
import { cn } from '../../utils/cn'

function DetailRow({ icon: Icon, label, value }) {
  if (!value) return null

  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-blue-600 shadow-sm">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-semibold text-slate-700">{value}</p>
      </div>
    </div>
  )
}

function DoctorDetailsPage() {
  const { doctorId } = useParams()
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const {
    selected: doctor,
    selectedStatus,
    selectedError,
  } = useSelector(selectDoctors)
  const {
    slots,
    slotsKey,
    slotsStatus,
    slotsError,
    pendingActionId,
  } = useSelector(selectAppointments)

  const [date, setDate] = useState(toIsoDate())
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [appointmentType, setAppointmentType] = useState(1)
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')
  const [submitError, setSubmitError] = useState(null)
  const [success, setSuccess] = useState(null)

  const isPatient = user?.role === ROLES.PATIENT
  const doctorUserId = doctor?.userId

  useEffect(() => {
    if (doctorId) {
      dispatch(fetchDoctorById(doctorId))
    }

    return () => {
      dispatch(clearSelectedDoctor())
    }
  }, [dispatch, doctorId])

  useEffect(() => {
    if (doctorUserId) {
      dispatch(fetchAvailability({ doctorId: doctorUserId, date }))
    }
  }, [date, dispatch, doctorUserId])

  const handleDateChange = (event) => {
    setDate(event.target.value)
    setSelectedSlot(null)
    setSubmitError(null)
    setSuccess(null)
  }

  const handleBook = async (event) => {
    event.preventDefault()
    setSubmitError(null)
    setSuccess(null)

    if (!selectedSlot) {
      setSubmitError('Please select an available time slot.')
      return
    }

    try {
      await dispatch(
        bookAppointment({
          doctorId: doctorUserId,
          appointmentDate: date,
          startTime: toApiTime(selectedSlot.startTime),
          appointmentType: Number(appointmentType),
          reason: reason.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      ).unwrap()

      setSelectedSlot(null)
      setReason('')
      setNotes('')
      setSuccess(
        'Appointment requested. Track its status from your appointments page.',
      )
      dispatch(fetchAvailability({ doctorId: doctorUserId, date }))
    } catch (error) {
      setSubmitError(
        error?.message || 'Unable to book this appointment. Please try again.',
      )
    }
  }

  if (selectedStatus === 'loading') {
    return <LoadingState label="Loading doctor profile..." />
  }

  if (selectedStatus === 'failed' || (!doctor && selectedStatus === 'succeeded')) {
    return (
      <div>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to search
        </Link>
        <InlineAlert
          variant="error"
          message={selectedError || 'Doctor profile not found.'}
          className="mt-4"
        />
      </div>
    )
  }

  if (!doctor) {
    return <LoadingState label="Loading doctor profile..." />
  }

  const name = getFullName(doctor.firstName, doctor.lastName)
  const location = [doctor.city, doctor.district].filter(Boolean).join(', ')
  const slotsMatch = slotsKey === `${doctorUserId}:${date}`
  const visibleSlots = slotsMatch ? slots : []
  const showSlotsLoading =
    slotsStatus === 'loading' || (doctorUserId && !slotsMatch)
  const booking = pendingActionId === 'book'

  return (
    <div>
      <Link
        to="/doctors"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to search
      </Link>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />
            <div className="px-5 pb-5 sm:px-6">
              <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-end gap-4">
                  <Avatar
                    firstName={doctor.firstName}
                    lastName={doctor.lastName}
                    src={doctor.profileImageUrl}
                    size="xl"
                    rounded="2xl"
                    className="ring-4"
                  />
                  <div className="pb-1 mb-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                        Dr. {name}
                      </h1>
                      {doctor.isVerified && (
                        <Badge tone="emerald">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-blue-600">
                      {doctor.specializationName || 'General medicine'}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {location || 'Location not listed'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-1">
                  <Badge tone="blue">
                    <BriefcaseMedical className="h-3.5 w-3.5" />
                    {doctor.experienceYears ?? 0} years
                  </Badge>
                  <Badge tone="emerald">
                    {formatCurrency(doctor.consultationFee)}
                  </Badge>
                </div>
              </div>

              {doctor.bio && (
                <p className="mt-5 text-sm leading-6 text-slate-600">
                  {doctor.bio}
                </p>
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Professional details
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <DetailRow
                icon={Stethoscope}
                label="Specialization"
                value={doctor.specializationName}
              />
              <DetailRow
                icon={BadgeCheck}
                label="Qualification"
                value={doctor.qualification}
              />
              <DetailRow
                icon={BriefcaseMedical}
                label="Experience"
                value={`${doctor.experienceYears ?? 0} years`}
              />
              <DetailRow
                icon={Clock}
                label="Consultation fee"
                value={formatCurrency(doctor.consultationFee)}
              />
              <DetailRow
                icon={MapPin}
                label="Hospital / clinic"
                value={doctor.hospitalOrClinicName}
              />
              <DetailRow
                icon={MapPin}
                label="Address"
                value={doctor.address}
              />
              <DetailRow
                icon={MapPin}
                label="City / district"
                value={location}
              />
            </div>
          </Card>
        </div>

        <Card className="h-fit p-5 sm:p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Book an appointment
              </h2>
              <p className="text-xs text-slate-500">
                Choose a date and available slot
              </p>
            </div>
          </div>

          {!isPatient && (
            <InlineAlert
              variant="info"
              message="Only patient accounts can book appointments."
              className="mt-4"
            />
          )}

          <form onSubmit={handleBook} className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Appointment date
              </span>
              <input
                type="date"
                value={date}
                min={toIsoDate()}
                onChange={handleDateChange}
                disabled={!isPatient}
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </label>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Available slots
                </span>
                <span className="text-[11px] text-slate-400">
                  {date === toIsoDate() ? 'Today' : formatDate(date)}
                </span>
              </div>

              {showSlotsLoading && (
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                  Checking availability...
                </div>
              )}

              {!showSlotsLoading && slotsStatus === 'failed' && (
                <InlineAlert variant="error" message={slotsError} />
              )}

              {!showSlotsLoading &&
                slotsStatus === 'succeeded' &&
                visibleSlots.length === 0 && (
                  <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                    No available slots for this date. Try another day.
                  </p>
                )}

              {!showSlotsLoading && visibleSlots.length > 0 && (
                <div className="grid max-h-44 grid-cols-2 gap-2 overflow-y-auto pr-1">
                  {visibleSlots.map((slot) => {
                    const selected = selectedSlot?.startTime === slot.startTime

                    return (
                      <button
                        key={`${slot.appointmentDate}-${slot.startTime}`}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        disabled={!isPatient}
                        className={cn(
                          'rounded-xl border px-2 py-2 text-xs font-semibold transition',
                          selected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50',
                          !isPatient && 'cursor-not-allowed opacity-60',
                        )}
                      >
                        {formatTimeRange(slot.startTime, slot.endTime)}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Consultation type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {APPOINTMENT_TYPE_OPTIONS.map((option) => {
                  const Icon = option.value === 2 ? Video : Stethoscope
                  const selected = appointmentType === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setAppointmentType(option.value)}
                      disabled={!isPatient}
                      className={cn(
                        'rounded-xl border p-3 text-left transition',
                        selected
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-blue-200',
                        !isPatient && 'cursor-not-allowed opacity-60',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4',
                          selected ? 'text-blue-600' : 'text-slate-400',
                        )}
                      />
                      <p className="mt-1.5 text-xs font-bold text-slate-800">
                        {option.label}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {option.description}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Reason for visit
              </span>
              <textarea
                rows={2}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={500}
                disabled={!isPatient}
                placeholder="Briefly describe your concern"
                className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Notes <span className="font-normal text-slate-400">(optional)</span>
              </span>
              <textarea
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={1000}
                disabled={!isPatient}
                placeholder="Anything the doctor should know"
                className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </label>

            <InlineAlert variant="error" message={submitError} />
            <InlineAlert variant="success" message={success} />

            {success && (
              <Link
                to="/patient/appointments"
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
              >
                <CheckCircle2 className="h-4 w-4" />
                View my appointments
              </Link>
            )}

            <Button
              type="submit"
              loading={booking}
              disabled={!isPatient || !selectedSlot}
              className="w-full"
            >
              {selectedSlot ? 'Request appointment' : 'Select a time slot'}
            </Button>

            <p className="text-center text-[11px] text-slate-400">
              Appointments start as pending until the doctor confirms.
            </p>
          </form>
        </Card>
      </div>

    </div>
  )
}

export default DoctorDetailsPage
