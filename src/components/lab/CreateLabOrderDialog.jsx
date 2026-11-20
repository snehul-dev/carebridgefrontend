import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { FlaskConical, Plus, Trash2, X } from 'lucide-react'
import { createLabOrder } from '../../store/labSlice'
import { shortId } from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'

const EMPTY_ITEM = {
  testName: '',
  testCode: '',
  instructions: '',
}

function CreateLabOrderDialog({ consultationId, onClose, onCreated }) {
  const dispatch = useDispatch()
  const [clinicalNotes, setClinicalNotes] = useState('')
  const [items, setItems] = useState([{ ...EMPTY_ITEM }])
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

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
      errors.consultationId = 'A consultation is required.'
    }

    if (items.length === 0) {
      errors.items = 'Add at least one lab test.'
    }

    items.forEach((item, index) => {
      if (!item.testName.trim()) {
        errors[`item-${index}-testName`] = 'Test name is required.'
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
        createLabOrder({
          consultationId,
          clinicalNotes: clinicalNotes.trim() || null,
          items: items.map((item) => ({
            testName: item.testName.trim(),
            testCode: item.testCode.trim() || null,
            instructions: item.instructions.trim() || null,
          })),
        }),
      ).unwrap()

      onCreated?.(result)
      onClose()
    } catch (error) {
      setSubmitError(
        error?.message || 'Unable to create this lab request. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center">
      <button
        type="button"
        aria-label="Close lab request dialog"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Order lab tests
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              The request is sent to the patient's account. They will choose a
              lab and forward it.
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
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-800 ring-1 ring-inset ring-blue-100">
            <FlaskConical className="h-4 w-4" />
            Visit {shortId(consultationId)}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-slate-600">
                Lab tests
              </p>
              <Button variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-4 w-4" /> Add test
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
                      Test {index + 1}
                    </p>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove test ${index + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Test name *
                      </span>
                      <input
                        type="text"
                        value={item.testName}
                        onChange={(event) =>
                          updateItem(index, 'testName', event.target.value)
                        }
                        placeholder="e.g. Complete Blood Count"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                      {fieldErrors[`item-${index}-testName`] && (
                        <span className="mt-1 block text-[11px] text-rose-600">
                          {fieldErrors[`item-${index}-testName`]}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-600">
                        Test code
                      </span>
                      <input
                        type="text"
                        value={item.testCode}
                        onChange={(event) =>
                          updateItem(index, 'testCode', event.target.value)
                        }
                        placeholder="e.g. CBC-001"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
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
                        placeholder="e.g. Fasting sample required"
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
              Clinical notes
            </span>
            <textarea
              rows={3}
              value={clinicalNotes}
              onChange={(event) => {
                setClinicalNotes(event.target.value)
                setSubmitError(null)
              }}
              placeholder="Reason for the tests, symptoms, diagnosis context..."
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
            {submitting ? 'Sending...' : 'Send to patient'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default CreateLabOrderDialog
