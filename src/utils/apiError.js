const STATUS_MESSAGES = {
  400: 'The request was invalid. Please review your input and try again.',
  401: 'Your session is no longer valid. Please log in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  409: 'This action conflicts with the current state. Please refresh the page and try again.',
  422: 'Please review the highlighted fields and try again.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Something went wrong on the server. Please try again later.',
  502: 'The service is temporarily unavailable. Please try again later.',
  503: 'The service is temporarily unavailable. Please try again later.',
  504: 'The request timed out. Please try again later.',
}

function normalizeErrors(errors) {
  if (!errors) return []
  if (Array.isArray(errors)) return errors.filter(Boolean)
  if (typeof errors === 'object') {
    return Object.entries(errors).flatMap(([field, messages]) => {
      const list = Array.isArray(messages) ? messages : [messages]
      return list.map((message) =>
        field ? `${field}: ${message}` : String(message),
      )
    })
  }
  return []
}

function isReadableBody(data) {
  if (!data || typeof data !== 'object') return false
  if (typeof Blob !== 'undefined' && data instanceof Blob) return false
  return true
}

export function extractApiError(error) {
  const responseData = error?.response?.data
  const status = error?.response?.status
  const response = isReadableBody(responseData) ? responseData : null

  if (
    !response &&
    !error?.response &&
    error?.message &&
    error?.code !== 'ERR_NETWORK' &&
    error?.code !== 'ECONNABORTED'
  ) {
    return {
      message: error.message,
      errors: normalizeErrors(error.errors),
    }
  }

  const errors = normalizeErrors(response?.errors ?? response?.Errors)
  const responseMessage =
    response?.message ??
    response?.Message ??
    response?.title ??
    response?.detail

  if (errors.length) {
    return {
      message: responseMessage || 'Please review the form and try again.',
      errors,
    }
  }

  if (responseMessage) {
    return {
      message: responseMessage,
      errors: [],
    }
  }

  if (error?.code === 'ERR_NETWORK') {
    return {
      message:
        'Unable to reach the CareBridge API. Confirm the UserService is running and VITE_API_PROXY_TARGET is correct.',
      errors: [],
    }
  }

  if (error?.code === 'ECONNABORTED') {
    return {
      message: 'The request timed out. Please try again.',
      errors: [],
    }
  }

  if (error?.response) {
    return {
      message:
        STATUS_MESSAGES[status] || 'Something went wrong. Please try again.',
      errors: [],
    }
  }

  return {
    message: error?.message || 'Something went wrong. Please try again.',
    errors: [],
  }
}

export async function normalizeBlobError(error) {
  const data = error?.response?.data

  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try {
      const text = await data.text()
      if (text) {
        const body = JSON.parse(text)
        const message =
          body?.message ?? body?.Message ?? body?.title ?? body?.detail

        if (message) {
          const normalized = new Error(message)
          normalized.errors = normalizeErrors(body?.errors ?? body?.Errors)
          return normalized
        }
      }
    } catch {
      // Non-JSON error body — fall through to the original error.
    }
  }

  return error
}
