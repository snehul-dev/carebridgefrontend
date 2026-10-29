const ACCESS_TOKEN_KEY = 'carebridge.accessToken'
const REFRESH_TOKEN_KEY = 'carebridge.refreshToken'
const USER_KEY = 'carebridge.user'
const REMEMBER_KEY = 'carebridge.remember'

const storageFor = (remember) =>
  remember ? window.localStorage : window.sessionStorage

export function persistSession({ accessToken, refreshToken, user }, remember) {
  clearSession()

  const storage = storageFor(remember)

  if (accessToken) {
    storage.setItem(ACCESS_TOKEN_KEY, accessToken)
  }
  if (refreshToken) {
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  }
  if (user) {
    storage.setItem(USER_KEY, JSON.stringify(user))
  }

  window.localStorage.setItem(REMEMBER_KEY, remember ? 'true' : 'false')
}

export function loadSession() {
  const remember = window.localStorage.getItem(REMEMBER_KEY) === 'true'
  const storage = storageFor(remember)
  const accessToken = storage.getItem(ACCESS_TOKEN_KEY)

  if (!accessToken) {
    return null
  }

  let user

  try {
    user = JSON.parse(storage.getItem(USER_KEY) || 'null')
  } catch {
    user = null
  }

  return {
    accessToken,
    refreshToken: storage.getItem(REFRESH_TOKEN_KEY),
    user,
  }
}

export function clearSession() {
  ;[window.localStorage, window.sessionStorage].forEach((storage) => {
    storage.removeItem(ACCESS_TOKEN_KEY)
    storage.removeItem(REFRESH_TOKEN_KEY)
    storage.removeItem(USER_KEY)
  })

  window.localStorage.removeItem(REMEMBER_KEY)
}

export function getAccessToken() {
  return (
    window.sessionStorage.getItem(ACCESS_TOKEN_KEY) ||
    window.localStorage.getItem(ACCESS_TOKEN_KEY)
  )
}

export function getRefreshToken() {
  return (
    window.sessionStorage.getItem(REFRESH_TOKEN_KEY) ||
    window.localStorage.getItem(REFRESH_TOKEN_KEY)
  )
}

export function updateSessionTokens({ accessToken, refreshToken }) {
  const storage = window.sessionStorage.getItem(ACCESS_TOKEN_KEY)
    ? window.sessionStorage
    : window.localStorage

  if (accessToken) {
    storage.setItem(ACCESS_TOKEN_KEY, accessToken)
  }
  if (refreshToken) {
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  }
}
