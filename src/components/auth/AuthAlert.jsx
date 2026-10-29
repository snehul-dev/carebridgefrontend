import { CircleAlert, CircleCheck } from 'lucide-react'

function AuthAlert({ variant = 'error', message, details = [] }) {
  if (!message) {
    return null
  }

  const isSuccess = variant === 'success'
  const Icon = isSuccess ? CircleCheck : CircleAlert

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`flex gap-3 rounded-xl border p-3.5 text-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      <Icon
        className={`mt-0.5 h-5 w-5 shrink-0 ${
          isSuccess ? 'text-emerald-600' : 'text-red-600'
        }`}
        aria-hidden="true"
      />
      <div>
        <p className="font-medium">{message}</p>
        {details.length > 0 && (
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default AuthAlert
