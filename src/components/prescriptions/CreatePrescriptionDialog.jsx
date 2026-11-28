import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Loader2, Pill, Plus, Trash2, X } from 'lucide-react'
import {
  createPrescription,
} from '../../store/prescriptionsSlice'
import {
  fetchMyConsultations,
  selectConsultations,
} from '../../store/consultationsSlice'
import { CONSULTATION_STATUS } from '../../constants/consultation'
import { formatDate, shortId } from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'

const DOSAGE_FORM_OPTIONS = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Suspension',
  'Injection',
  'Cream',
  'Ointment',
  'Drops',
  'Inhaler',
  'Spray',
]

const EMPTY_ITEM = {
  medicineName: '',
  genericName: '',
  dosageForm: 'Tablet',
  dosage: '',
  frequency: '',
  duration: '',
  quantity: '',
  instructions: '',
}

function CreatePrescriptionDialog({
  consultationId: fixedConsultationId = null,
  onClose,
  onCreated,
}) {
  const dispatch = useDispatch()
  const { items: consultations, itemsStatus: consultationsStatus } =
    useSelector(selectConsultations)

  const [consultationId, setConsultationId] = useState(fixedConsultationId || '')
  const [diagnosis, setDiagnosis] = useState('')
  const [treatmentPlan, setTreatmentPlan] = useState('')
  const [clinicalNotes, setClinicalNotes] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([{ ...EMPTY_ITEM }])
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  const needsConsultationPicker = !fixedConsultationId
  const completedConsultations = useMemo(
    () =>
      consultations.filter(
        (item) => item.status === CONSULTATION_STATUS.COMPLETED,
      ),
    [consultations],
  )

  useEffect(() => {
    if (needsConsultationPicker && consultationsStatus === 'idle') {
      dispatch(fetchMyConsultations())
    }
  }, [dispatch, needsConsultationPicker, consultationsStatus])

  const updateItem = (index, key, value) => {
    setItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    )
    setFieldErrors({})
    setSubmitError(null)
  }

  const addItem = () => {
    setItems((previous) => [...previous, { ...EMPTY_ITEM }])
  }

  const removeItem = (index) => {
    setItems((previous) =>
      previous.length === 1
        ? previous
        : previous.filter((_, itemIndex) => itemIndex !== index),
    )
  }

  const validate = () => {
    const errors = {}

    if (!consultationId) {
      errors.consultationId = 'Select the consultation for this prescription.'
    }

    if (!diagnosis.trim()) {
      errors.diagnosis = 'Diagnosis is required.'
    }

    if (diagnosis.trim().length > 2000) {
      errors.diagnosis = 'Diagnosis must be 2000 characters or fewer.'
    }

    if (treatmentPlan.trim().length > 3000) {
      errors.treatmentPlan = 'Treatment plan must be 3000 characters or fewer.'
    }

    if (clinicalNotes.trim().length > 5000) {
      errors.clinicalNotes = 'Clinical notes must be 5000 characters or fewer.'
    }

    if (items.length === 0) {
      errors.items = 'Add at least one medicine.'
    }

    items.forEach((item, index) => {
      if (!item.medicineName.trim()) {
        errors[`item-${index}-medicineName`] = 'Medicine name is required.'
      }
      if (!item.frequency.trim()) {
        errors[`item-${index}-frequency`] = 'Frequency is required.'
      }
      if (!item.duration.trim()) {
        errors[`item-${index}-duration`] = 'Duration is required.'
      }
    })

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      const result = await dispatch(
        createPrescription({
          consultationId,
          diagnosis: diagnosis.trim(),
          treatmentPlan: treatmentPlan.trim() || null,
          clinicalNotes: clinicalNotes.trim() || null,
          notes: notes.trim() || null,
          items: items.map((item) => ({
            medicineName: item.medicineName.trim(),
            genericName: item.genericName.trim() || null,
            dosageForm: item.dosageForm || null,
            dosage: item.dosage.trim() || null,
            frequency: item.frequency.trim(),
            duration: item.duration.trim(),
            quantity: item.quantity ? Number(item.quantity) : null,
            instructions: item.instructions.trim() || null,
          })),
        }),
      ).unwrap()

      onCreated?.(result)
      onClose()
    } catch (error) {
      setSubmitError(
        error?.message || 'Unable to save this prescription. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const consultationsLoading =
    needsConsultationPicker && consultationsStatus === 'loading'
  const consultationsFailed =
    needsConsultationPicker && consultationsStatus === 'failed'

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center">
      <button
        type="button"
        aria-label="Close prescription dialog"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Write prescription
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add medicines for this consultation. The PDF is generated
              automatically after saving.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {needsConsultationPicker && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Consultation
              </span>
              {consultationsLoading ? (
                <div className="flex h-11 items-center gap-2 rounded-xl bg-slate-50 px-3 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  Loading consultations...
                </div>
              ) : (
                <select
                  value={consultationId}
                  onChange={(event) => {
                    setConsultationId(event.target.value)
                    setFieldErrors({})
                    setSubmitError(null)
                  }}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select a completed consultation</option>
                  {completedConsultations.map((item) => (
                    <option key={item.id} value={item.id}>
                      Visit {shortId(item.id)}
                      {item.appointmentDate
                        ? ` · ${formatDate(item.appointmentDate)}`
                        : ''}
                    </option>
                  ))}
                </select>
              )}
              {consultationsFailed && (
                <p className="mt-1.5 text-xs text-rose-600">
                  Could not load consultations. Close and try again.
                </p>
              )}
              {!consultationsLoading &&
                !consultationsFailed &&
                completedConsultations.length === 0 && (
                  <p className="mt-1.5 text-xs text-slate-500">
                    No completed consultations yet. Complete a consultation
                    first.
                  </p>
                )}
              {fieldErrors.consultationId && (
                <p className="mt-1.5 text-xs text-rose-600">
                  {fieldErrors.consultationId}
                </p>
              )}
            </label>
          )}

          {fixedConsultationId && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-800 ring-1 ring-inset ring-blue-100">
              <Pill className="h-4 w-4" />
              Visit {shortId(fixedConsultationId)}
            </div>
          )}

          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-600">
              Clinical details
            </p>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Diagnosis *
              </span>
              <textarea
                rows={2}
                value={diagnosis}
                onChange={(event) => {
                  setDiagnosis(event.target.value)
                  setFieldErrors((previous) => ({
                    ...previous,
                    diagnosis: undefined,
                  }))
                  setSubmitError(null)
                }}
                placeholder="e.g. Acute bacterial pharyngitis"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              {fieldErrors.diagnosis && (
                <span className="mt-1 block text-xs text-rose-600">
                  {fieldErrors.diagnosis}
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Treatment plan
              </span>
              <textarea
                rows={3}
                value={treatmentPlan}
                onChange={(event) => {
                  setTreatmentPlan(event.target.value)
                  setFieldErrors((previous) => ({
                    ...previous,
                    treatmentPlan: undefined,
                  }))
                  setSubmitError(null)
                }}
                placeholder="e.g. Antibiotic course for 5 days, rest, and follow-up in one week"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              {fieldErrors.treatmentPlan && (
                <span className="mt-1 block text-xs text-rose-600">
                  {fieldErrors.treatmentPlan}
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Clinical notes
              </span>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(event) => {
                  setClinicalNotes(event.target.value)
                  setFieldErrors((previous) => ({
                    ...previous,
                    clinicalNotes: undefined,
                  }))
                  setSubmitError(null)
                }}
                placeholder="e.g. Patient reports sore throat and mild fever for 3 days"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              {fieldErrors.clinicalNotes && (
                <span className="mt-1 block text-xs text-rose-600">
                  {fieldErrors.clinicalNotes}
                </span>
              )}
            </label>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-slate-600">Medicines</p>
              <Button variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-4 w-4" /> Add medicine
              </Button>
            </div>

            {fieldErrors.items && (
              <p className="mb-2 text-xs text-rose-600">{fieldErrors.items}</p>
            )}

            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-700">
                      Medicine {index + 1}
                    </p>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove medicine ${index + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Medicine name *
                      </span>
                      <input
                        type="text"
                        value={item.medicineName}
                        onChange={(event) =>
                          updateItem(index, 'medicineName', event.target.value)
                        }
                        placeholder="e.g. Amoxicillin"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                      {fieldErrors[`item-${index}-medicineName`] && (
                        <span className="mt-1 block text-[11px] text-rose-600">
                          {fieldErrors[`item-${index}-medicineName`]}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Generic name
                      </span>
                      <input
                        type="text"
                        value={item.genericName}
                        onChange={(event) =>
                          updateItem(index, 'genericName', event.target.value)
                        }
                        placeholder="e.g. Amoxicillin"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Dosage form
                      </span>
                      <select
                        value={item.dosageForm}
                        onChange={(event) =>
                          updateItem(index, 'dosageForm', event.target.value)
                        }
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      >
                        {DOSAGE_FORM_OPTIONS.map((form) => (
                          <option key={form} value={form}>
                            {form}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Dosage
                      </span>
                      <input
                        type="text"
                        value={item.dosage}
                        onChange={(event) =>
                          updateItem(index, 'dosage', event.target.value)
                        }
                        placeholder="e.g. 500mg"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Quantity
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(event) =>
                          updateItem(index, 'quantity', event.target.value)
                        }
                        placeholder="e.g. 10"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Frequency *
                      </span>
                      <input
                        type="text"
                        value={item.frequency}
                        onChange={(event) =>
                          updateItem(index, 'frequency', event.target.value)
                        }
                        placeholder="e.g. Twice daily"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                      {fieldErrors[`item-${index}-frequency`] && (
                        <span className="mt-1 block text-[11px] text-rose-600">
                          {fieldErrors[`item-${index}-frequency`]}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Duration *
                      </span>
                      <input
                        type="text"
                        value={item.duration}
                        onChange={(event) =>
                          updateItem(index, 'duration', event.target.value)
                        }
                        placeholder="e.g. 5 days"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                      {fieldErrors[`item-${index}-duration`] && (
                        <span className="mt-1 block text-[11px] text-rose-600">
                          {fieldErrors[`item-${index}-duration`]}
                        </span>
                      )}
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Instructions
                      </span>
                      <textarea
                        rows={2}
                        value={item.instructions}
                        onChange={(event) =>
                          updateItem(index, 'instructions', event.target.value)
                        }
                        placeholder="e.g. Take after food"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Notes
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value)
                setSubmitError(null)
              }}
              placeholder="Additional advice or follow-up notes..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <InlineAlert variant="error" message={submitError} />
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            loading={submitting}
          >
            {submitting ? 'Saving...' : 'Save & generate PDF'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default CreatePrescriptionDialog
