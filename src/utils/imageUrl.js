const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ''
).replace(/\/+$/, '')

export const getImageUrl = (path) => {
  if (!path) return null

  if (/^(https?:\/\/|blob:|data:)/i.test(path)) {
    return path
  }

  return `${API_BASE_URL}/${path.replace(/^\/+/, '')}`
}