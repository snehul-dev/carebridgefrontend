import { HeartPulse } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

function Brand({ className, compact = false, dark = false, textClassName }) {
  return (
    <Link
      to="/"
      className={cn('flex items-center gap-3', className)}
      aria-label="CareBridge home"
    >
      <div
        className={cn(
          'grid shrink-0 place-items-center rounded-2xl',
          compact ? 'h-9 w-9' : 'h-11 w-11',
          dark ? 'bg-white/15 text-white' : 'bg-blue-600 text-white',
        )}
      >
        <HeartPulse className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
      </div>
      <div className={textClassName}>
        <p
          className={cn(
            'font-extrabold tracking-tight',
            compact ? 'text-base' : 'text-lg',
            dark ? 'text-white' : 'text-slate-900',
          )}
        >
          Care<span className={dark ? 'text-sky-200' : 'text-blue-600'}>Bridge</span>
        </p>
        {!compact && (
          <p
            className={cn(
              'text-[11px] font-medium',
              dark ? 'text-blue-100' : 'text-slate-500',
            )}
          >
            Healthcare Appointments
          </p>
        )}
      </div>
    </Link>
  )
}

export default Brand
