export function filenameFromDisposition(header, fallback) {
  if (!header) return fallback

  const starMatch = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (starMatch?.[1]) {
    try {
      return decodeURIComponent(starMatch[1])
    } catch {
      return fallback
    }
  }

  const plainMatch = /filename="?([^";]+)"?/i.exec(header)
  return plainMatch?.[1] || fallback
}

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
