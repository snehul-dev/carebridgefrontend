import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  bookAppointmentRequest,
  cancelAppointmentRequest,
  confirmAppointmentRequest,
  getAvailabilityRequest,
  getDoctorAppointmentsRequest,
  getDoctorTodayAppointmentsRequest,
  getMyAppointmentsRequest,
  rejectAppointmentRequest,
  rescheduleAppointmentRequest,
} from '../api/appointmentsApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  patientAppointments: [],
  patientStatus: 'idle',
  patientError: null,
  doctorAppointments: [],
  doctorStatus: 'idle',
  doctorError: null,
  todayAppointments: [],
  todayStatus: 'idle',
  todayError: null,
  slots: [],
  slotsKey: null,
  slotsStatus: 'idle',
  slotsError: null,
  pendingActionId: null,
  actionError: null,
  lastBooked: null,
}

function replaceAppointment(list, appointment) {
  if (!appointment?.id) return list

  const index = list.findIndex((item) => item.id === appointment.id)

  if (index === -1) return list

  const next = [...list]
  next[index] = appointment
  return next
}

function applyAppointmentUpdate(state, appointment) {
  state.patientAppointments = replaceAppointment(
    state.patientAppointments,
    appointment,
  )
  state.doctorAppointments = replaceAppointment(
    state.doctorAppointments,
    appointment,
  )
  state.todayAppointments = replaceAppointment(
    state.todayAppointments,
    appointment,
  )
}

export const fetchMyAppointments = createAsyncThunk(
  'appointments/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyAppointmentsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchDoctorAppointments = createAsyncThunk(
  'appointments/fetchDoctorAppointments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getDoctorAppointmentsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchDoctorTodayAppointments = createAsyncThunk(
  'appointments/fetchDoctorTodayAppointments',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getDoctorTodayAppointmentsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchAvailability = createAsyncThunk(
  'appointments/fetchAvailability',
  async ({ doctorId, date }, { rejectWithValue }) => {
    try {
      const response = await getAvailabilityRequest(doctorId, date)
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const bookAppointment = createAsyncThunk(
  'appointments/book',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await bookAppointmentRequest(payload)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const cancelAppointment = createAsyncThunk(
  'appointments/cancel',
  async (appointmentId, { rejectWithValue }) => {
    try {
      const response = await cancelAppointmentRequest(appointmentId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const rescheduleAppointment = createAsyncThunk(
  'appointments/reschedule',
  async ({ appointmentId, appointmentDate, startTime }, { rejectWithValue }) => {
    try {
      const response = await rescheduleAppointmentRequest(appointmentId, {
        appointmentDate,
        startTime,
      })
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const confirmAppointment = createAsyncThunk(
  'appointments/confirm',
  async (appointmentId, { rejectWithValue }) => {
    try {
      const response = await confirmAppointmentRequest(appointmentId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const rejectAppointment = createAsyncThunk(
  'appointments/reject',
  async (appointmentId, { rejectWithValue }) => {
    try {
      const response = await rejectAppointmentRequest(appointmentId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const appointmentsSlice = createSlice({
  name: 'appointments',
  initialState,
  reducers: {
    clearAppointmentsError(state) {
      state.actionError = null
    },
    clearLastBooked(state) {
      state.lastBooked = null
    },
    clearSlots(state) {
      state.slots = []
      state.slotsKey = null
      state.slotsStatus = 'idle'
      state.slotsError = null
    },
    resetAppointments() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyAppointments.pending, (state) => {
        state.patientStatus = 'loading'
        state.patientError = null
      })
      .addCase(fetchMyAppointments.fulfilled, (state, action) => {
        state.patientStatus = 'succeeded'
        state.patientAppointments = action.payload
      })
      .addCase(fetchMyAppointments.rejected, (state, action) => {
        state.patientStatus = 'failed'
        state.patientError =
          action.payload?.message || 'Unable to load your appointments.'
      })
      .addCase(fetchDoctorAppointments.pending, (state) => {
        state.doctorStatus = 'loading'
        state.doctorError = null
      })
      .addCase(fetchDoctorAppointments.fulfilled, (state, action) => {
        state.doctorStatus = 'succeeded'
        state.doctorAppointments = action.payload
      })
      .addCase(fetchDoctorAppointments.rejected, (state, action) => {
        state.doctorStatus = 'failed'
        state.doctorError =
          action.payload?.message || 'Unable to load appointments.'
      })
      .addCase(fetchDoctorTodayAppointments.pending, (state) => {
        state.todayStatus = 'loading'
        state.todayError = null
      })
      .addCase(fetchDoctorTodayAppointments.fulfilled, (state, action) => {
        state.todayStatus = 'succeeded'
        state.todayAppointments = action.payload
      })
      .addCase(fetchDoctorTodayAppointments.rejected, (state, action) => {
        state.todayStatus = 'failed'
        state.todayError =
          action.payload?.message || "Unable to load today's appointments."
      })
      .addCase(fetchAvailability.pending, (state, action) => {
        state.slotsStatus = 'loading'
        state.slotsError = null
        state.slots = []
        state.slotsKey = `${action.meta.arg.doctorId}:${action.meta.arg.date}`
      })
      .addCase(fetchAvailability.fulfilled, (state, action) => {
        state.slotsStatus = 'succeeded'
        state.slots = action.payload
      })
      .addCase(fetchAvailability.rejected, (state, action) => {
        state.slotsStatus = 'failed'
        state.slotsError =
          action.payload?.message || 'Unable to load available slots.'
      })
      .addCase(bookAppointment.pending, (state) => {
        state.pendingActionId = 'book'
        state.actionError = null
        state.lastBooked = null
      })
      .addCase(bookAppointment.fulfilled, (state, action) => {
        state.pendingActionId = null
        state.lastBooked = action.payload
        if (action.payload) {
          state.patientAppointments = [
            action.payload,
            ...state.patientAppointments.filter(
              (item) => item.id !== action.payload.id,
            ),
          ]
        }
      })
      .addCase(bookAppointment.rejected, (state, action) => {
        state.pendingActionId = null
        state.actionError =
          action.payload?.message || 'Unable to book this appointment.'
      })

    const actionThunks = [
      cancelAppointment,
      rescheduleAppointment,
      confirmAppointment,
      rejectAppointment,
    ]

    actionThunks.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.pendingActionId = action.meta.arg?.appointmentId
            ?? action.meta.arg
          state.actionError = null
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.pendingActionId = null
          applyAppointmentUpdate(state, action.payload)
        })
        .addCase(thunk.rejected, (state, action) => {
          state.pendingActionId = null
          state.actionError =
            action.payload?.message || 'Unable to update this appointment.'
        })
    })
  },
})

export const {
  clearAppointmentsError,
  clearLastBooked,
  clearSlots,
  resetAppointments,
} = appointmentsSlice.actions

export const selectAppointments = (state) => state.appointments

export default appointmentsSlice.reducer
