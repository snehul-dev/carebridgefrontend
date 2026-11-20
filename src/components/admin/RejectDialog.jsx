import { useState } from 'react'
import { Ban, X } from 'lucide-react'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'

function RejectDialog({ title, description, onCancel, onSubmit }) {
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmed = reason.trim()

    if (trimmed.length < 5) {
      setError('Rejection reason must be at least 5 characters.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      await onSubmit(trimmed)
    } catch (submitError) {
      setError(
        submitError?.message || 'Unable to reject this application.',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-3 sm:items-center">
      <button
        type="button"
        aria-label="Close reject dialog"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={submitting ? undefined : onCancel}
      />
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Rejection reason{' '}
              <span className="text-rose-500">*</span>
            </span>
            <textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                setError(null)
              }}
              rows={4}
              minLength={5}
              maxLength={500}
              placeholder="Explain why this application is being rejected (min 5 characters)."
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            <span className="mt-1 block text-right text-[11px] text-slate-400">
              {reason.trim().length}/500
            </span>
          </label>

          <InlineAlert variant="error" message={error} />
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={submitting}
            type="button"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            loading={submitting}
          >
            {!submitting && <Ban className="h-4 w-4" />}
            {submitting ? 'Rejecting...' : 'Reject application'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default RejectDialog
