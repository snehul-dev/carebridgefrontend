export function extractApiError(error) {
  const response = error?.response?.data

  if (!response && error?.errors?.length) {
    return {
      message: error.message || 'Something went wrong. Please try again.',
      errors: error.errors,
    }
  }

  const errors = response?.errors ?? response?.Errors
  const responseMessage = response?.message ?? response?.Message

  if (errors?.length) {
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

  return {
    message: error?.message || 'Something went wrong. Please try again.',
    errors: [],
  }
}
