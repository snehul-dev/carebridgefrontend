import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

function toMessage(value) {
  if (!value) return null
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.filter(Boolean).join(' ')
  return value?.message || null
}

const recentToasts = new Map()

function shouldToast(key) {
  const now = Date.now()
  const lastShown = recentToasts.get(key) ?? 0

  if (now - lastShown < 1000) return false

  if (recentToasts.size > 100) {
    for (const [entry, shownAt] of recentToasts) {
      if (now - shownAt >= 1000) recentToasts.delete(entry)
    }
  }

  recentToasts.set(key, now)
  return true
}

export function useToastMessage(message, variant = 'error') {
  const lastMessage = useRef(null)

  useEffect(() => {
    const nextMessage = toMessage(message)

    if (
      nextMessage &&
      nextMessage !== lastMessage.current &&
      shouldToast(`${variant}:${nextMessage}`)
    ) {
      if (variant === 'success') {
        toast.success(nextMessage)
      } else if (variant === 'info') {
        toast.info(nextMessage)
      } else {
        toast.error(nextMessage)
      }
    }

    lastMessage.current = nextMessage
  }, [message, variant])
}

export default function useErrorToast(error) {
  useToastMessage(error, 'error')
}
