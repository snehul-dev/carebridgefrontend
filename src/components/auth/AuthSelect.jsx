import { useId } from 'react'
import { ChevronDown } from 'lucide-react'

function AuthSelect({ label, id, error, children, className = '', ...props }) {
  const generatedId = useId()
  const selectId = id || generatedId

  return (
    <div className={className}>
      <label
        htmlFor={selectId}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${selectId}-error` : undefined}
          className={`h-12 w-full appearance-none rounded-xl border bg-white px-4 pr-10 text-sm text-slate-900 shadow-sm outline-none transition focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 ${
            error
              ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
              : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
          }`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p
          id={`${selectId}-error`}
          className="mt-1.5 text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default AuthSelect
