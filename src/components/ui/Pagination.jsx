import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../utils/cn'

function getPageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const items = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(totalPages - 1, page + 1)

  if (start > 2) items.push('gap-start')
  for (let i = start; i <= end; i += 1) items.push(i)
  if (end < totalPages - 1) items.push('gap-end')

  items.push(totalPages)
  return items
}

function Pagination({ page, totalPages, onPageChange, disabled = false }) {
  if (totalPages <= 1) return null

  const items = getPageItems(page, totalPages)

  const baseClass = cn(
    'grid h-9 min-w-9 place-items-center rounded-xl px-2 text-xs font-bold transition disabled:opacity-40',
  )

  return (
    <nav
      aria-label="Pagination"
      className="mt-5 flex flex-wrap items-center justify-center gap-1.5"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page <= 1}
        aria-label="Previous page"
        className={cn(
          baseClass,
          'text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {items.map((item) =>
        typeof item === 'string' ? (
          <span
            key={item}
            className="grid h-9 min-w-9 place-items-center px-1 text-xs font-semibold text-slate-400"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            disabled={disabled}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              baseClass,
              item === page
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || page >= totalPages}
        aria-label="Next page"
        className={cn(
          baseClass,
          'text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}

export default Pagination
