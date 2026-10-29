import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  loginRequest,
  registerDoctorRequest,
  registerLabRequest,
  registerPatientRequest,
} from '../api/authApi'
import { extractApiError } from '../utils/apiError'
import { clearSession, loadSession, persistSession } from '../utils/authStorage'

const session = loadSession()

const initialState = {
  user: session?.user ?? null,
  accessToken: session?.accessToken ?? null,
  refreshToken: session?.refreshToken ?? null,
  status: session?.accessToken ? 'authenticated' : 'unauthenticated',
  loading: false,
  error: null,
  errors: [],
  registrationMessage: null,
}

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password, role, remember }, { rejectWithValue }) => {
    try {
      const response = await loginRequest({
        email: email.trim(),
        password,
        role,
      })

      const isSuccess = response?.isSuccess ?? response?.IsSuccess
      const data = response?.data ?? response?.Data

      if (!isSuccess || !data) {
        return rejectWithValue({
          message: response?.message ?? response?.Message ?? 'Login failed.',
          errors: response?.errors ?? response?.Errors ?? [],
        })
      }

      const accessToken = data.accessToken ?? data.AccessToken
      const refreshToken = data.refreshToken ?? data.RefreshToken
      const userId = data.userId ?? data.UserId
      const userEmail = data.email ?? data.Email
      const userRole = data.role ?? data.Role

      if (!accessToken) {
        return rejectWithValue({
          message: 'Login response did not include an access token.',
          errors: [],
        })
      }

      const user = {
        userId,
        email: userEmail,
        role: userRole,
      }

      persistSession({ accessToken, refreshToken, user }, Boolean(remember))

      return { user, accessToken, refreshToken }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

function createRegisterThunk(type, request) {
  return createAsyncThunk(type, async (payload, { rejectWithValue }) => {
    try {
      const response = await request(payload)
      const isSuccess = response?.isSuccess ?? response?.IsSuccess

      if (!isSuccess) {
        return rejectWithValue({
          message:
            response?.message ?? response?.Message ?? 'Registration failed.',
          errors: response?.errors ?? response?.Errors ?? [],
        })
      }

      return {
        message:
          response?.message ??
          response?.Message ??
          'Registration submitted successfully.',
      }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  })
}

export const registerPatient = createRegisterThunk(
  'auth/registerPatient',
  registerPatientRequest,
)

export const registerDoctor = createRegisterThunk(
  'auth/registerDoctor',
  registerDoctorRequest,
)

export const registerLab = createRegisterThunk(
  'auth/registerLab',
  registerLabRequest,
)

const registerThunks = [registerPatient, registerDoctor, registerLab]

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null
      state.errors = []
    },
    clearRegistrationMessage(state) {
      state.registrationMessage = null
    },
    logout(state) {
      clearSession()
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.status = 'unauthenticated'
      state.loading = false
      state.error = null
      state.errors = []
      state.registrationMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
        state.errors = []
        state.registrationMessage = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.status = 'authenticated'
        state.user = action.payload.user
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.error = null
        state.errors = []
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.status = 'unauthenticated'
        state.error = action.payload?.message || 'Login failed.'
        state.errors = action.payload?.errors || []
      })

    registerThunks.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true
          state.error = null
          state.errors = []
          state.registrationMessage = null
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false
          state.registrationMessage = action.payload.message
          state.error = null
          state.errors = []
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loading = false
          state.error = action.payload?.message || 'Registration failed.'
          state.errors = action.payload?.errors || []
        })
    })
  },
})

export const { clearAuthError, clearRegistrationMessage, logout } =
  authSlice.actions

export const selectAuth = (state) => state.auth

export default authSlice.reducer
