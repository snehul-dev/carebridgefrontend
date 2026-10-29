import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '../../utils/cn'

const VARIANTS = {
  error: {
    icon: AlertCircle,
    className: 'border-rose-200 bg-rose-50 text-rose-700',
    iconClass: 'text-rose-500',
  },
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    iconClass: 'text-emerald-500',
  },
  info: {
    icon: Info,
    className: 'border-blue-200 bg-blue-50 text-blue-700',
    iconClass: 'text-blue-500',
  },
}

function InlineAlert({ variant = 'info', message, details, className }) {
  if (!message && !details?.length) return null

  const config = VARIANTS[variant] ?? VARIANTS.info
  const Icon = config.icon

  return (
    <div
      className={cn(
        'flex gap-3 rounded-xl border p-3 text-sm',
        config.className,
        className,
      )}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <Icon
        className={cn('mt-0.5 h-4 w-4 shrink-0', config.iconClass)}
        aria-hidden="true"
      />
      <div>
        {message && <p className="font-semibold">{message}</p>}
        {details?.length > 0 && (
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs">
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default InlineAlert
