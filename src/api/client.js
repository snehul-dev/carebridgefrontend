import axios from 'axios'
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  updateSessionTokens,
} from '../utils/authStorage'

const baseURL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

const REFRESH_PATH = '/api/users/Auth/refresh'
const AUTH_PATH_PREFIX = '/api/users/Auth/'
const SESSION_EXPIRED_EVENT = 'carebridge:session-expired'

export const apiClient = axios.create({
  baseURL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

const refreshClient = axios.create({
  baseURL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken()

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

let refreshPromise = null

async function performRefresh() {
  const refreshToken = getRefreshToken()

  if (!refreshToken) {
    throw new Error('No refresh token available.')
  }

  const { data: body } = await refreshClient.post(REFRESH_PATH, {
    refreshToken,
  })

  const isSuccess = body?.isSuccess ?? body?.IsSuccess
  const data = body?.data ?? body?.Data ?? body

  if (isSuccess === false) {
    throw new Error(body?.message ?? body?.Message ?? 'Session refresh failed.')
  }

  const accessToken =
    typeof data === 'string'
      ? data
      : data?.accessToken ?? data?.AccessToken ?? data?.access_token
  const nextRefreshToken =
    data?.refreshToken ?? data?.RefreshToken ?? data?.refresh_token

  if (!accessToken) {
    throw new Error('Refresh response did not include an access token.')
  }

  updateSessionTokens({ accessToken, refreshToken: nextRefreshToken })

  return accessToken
}

function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

function isAuthRequest(config) {
  return (
    typeof config?.url === 'string' &&
    config.url.includes(AUTH_PATH_PREFIX)
  )
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error

    if (
      !config ||
      response?.status !== 401 ||
      config._retry ||
      isAuthRequest(config)
    ) {
      return Promise.reject(error)
    }

    config._retry = true

    try {
      const accessToken = await refreshSession()
      config.headers = config.headers ?? {}
      config.headers.Authorization = `Bearer ${accessToken}`

      return apiClient(config)
    } catch {
      clearSession()
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
      return Promise.reject(error)
    }
  },
)

export { SESSION_EXPIRED_EVENT }
