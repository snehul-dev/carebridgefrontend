import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { HeartPulse, X } from 'lucide-react'
import {
  clearCreateMedicalRecordError,
  createMedicalRecord,
} from '../../store/medicalRecordsSlice'
import { shortId } from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'

const INPUT_CLASS =
  'h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100'
const TEXTAREA_CLASS =
  'w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100'
const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-slate-600'

function CreateMedicalRecordDialog({ consultationId, patientLabel, onClose, onCreated }) {
  const dispatch = useDispatch()
  const [diagnosis, setDiagnosis] = useState('')
  const [symptoms, setSymptoms] = useState('')
  const [clinicalNotes, setClinicalNotes] = useState('')
  const [treatmentPlan, setTreatmentPlan] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  const handleSubmit = async () => {
    const errors = {}
    if (!consultationId) {
      errors.consultationId = 'A consultation is required.'
    }
    if (!diagnosis.trim()) {
      errors.diagnosis = 'Diagnosis is required.'
    }
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setSubmitError(null)
    dispatch(clearCreateMedicalRecordError())

    try {
      const result = await dispatch(
        createMedicalRecord({
          consultationId,
          diagnosis: diagnosis.trim(),
          symptoms: symptoms.trim() || null,
          clinicalNotes: clinicalNotes.trim() || null,
          treatmentPlan: treatmentPlan.trim() || null,
          followUpDate: followUpDate || null,
        }),
      ).unwrap()

      onCreated?.(result)
      onClose()
    } catch (error) {
      setSubmitError(
        error?.message || 'Unable to save medical history. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center">
      <button
        type="button"
        aria-label="Close medical history dialog"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Add medical history
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Recorded for this visit and shown in the patient&apos;s medical
              history.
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

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-800 ring-1 ring-inset ring-rose-100">
            <HeartPulse className="h-4 w-4" />
            Visit {shortId(consultationId)}
            {patientLabel && <span className="text-rose-600">· {patientLabel}</span>}
          </div>

          <label className="block">
            <span className={LABEL_CLASS}>Diagnosis *</span>
            <input
              type="text"
              value={diagnosis}
              onChange={(event) => {
                setDiagnosis(event.target.value)
                setFieldErrors({})
                setSubmitError(null)
              }}
              className={INPUT_CLASS}
              placeholder="e.g. Acute viral pharyngitis"
            />
            {fieldErrors.diagnosis && (
              <span className="mt-1 block text-[11px] text-rose-600">
                {fieldErrors.diagnosis}
              </span>
            )}
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Symptoms</span>
            <textarea
              rows={2}
              value={symptoms}
              onChange={(event) => {
                setSymptoms(event.target.value)
                setSubmitError(null)
              }}
              className={TEXTAREA_CLASS}
              placeholder="Presenting symptoms reported by the patient..."
            />
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Clinical notes</span>
            <textarea
              rows={3}
              value={clinicalNotes}
              onChange={(event) => {
                setClinicalNotes(event.target.value)
                setSubmitError(null)
              }}
              className={TEXTAREA_CLASS}
              placeholder="Observations, exam findings, context..."
            />
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Treatment plan</span>
            <textarea
              rows={2}
              value={treatmentPlan}
              onChange={(event) => {
                setTreatmentPlan(event.target.value)
                setSubmitError(null)
              }}
              className={TEXTAREA_CLASS}
              placeholder="Recommended care, advice, next steps..."
            />
          </label>

          <label className="block">
            <span className={LABEL_CLASS}>Follow-up date</span>
            <input
              type="date"
              value={followUpDate}
              onChange={(event) => {
                setFollowUpDate(event.target.value)
                setSubmitError(null)
              }}
              className={INPUT_CLASS}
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
            {submitting ? 'Saving...' : 'Save medical history'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default CreateMedicalRecordDialog
