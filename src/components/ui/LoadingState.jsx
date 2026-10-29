import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

function LoadingState({ label = 'Loading...', className }) {
  return (
    <div
      className={cn(
        'flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/60 p-8 text-slate-500',
        className,
      )}
      role="status"
    >
      <Loader2 className="h-6 w-6 animate-spin text-blue-600" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}

export default LoadingState
