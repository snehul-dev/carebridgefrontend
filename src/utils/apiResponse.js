export function unwrapApiResponse(response) {
  const isSuccess = response?.isSuccess ?? response?.IsSuccess
  const message = response?.message ?? response?.Message ?? ''

  if (isSuccess === false) {
    const error = new Error(message || 'The request could not be completed.')
    error.errors = response?.errors ?? response?.Errors ?? []
    throw error
  }

  return response?.data ?? response?.Data ?? null
}

export function unwrapListResponse(response) {
  const data = unwrapApiResponse(response)
  return Array.isArray(data) ? data : []
}
