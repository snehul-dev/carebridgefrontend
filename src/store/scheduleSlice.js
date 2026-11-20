import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  addAvailabilityRequest,
  createLeaveRequest,
  deleteAvailabilityRequest,
  deleteLeaveRequest,
  getMyLeavesRequest,
  getWeeklyScheduleRequest,
  updateAvailabilityRequest,
} from '../api/appointmentsApi'
import { extractApiError } from '../utils/apiError'
import { toApiTime } from '../utils/format'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  schedule: [],
  scheduleStatus: 'idle',
  scheduleError: null,
  saveStatus: 'idle',
  saveError: null,
  leaves: [],
  leavesStatus: 'idle',
  leavesError: null,
  pendingLeaveId: null,
  leaveActionError: null,
  leaveActionMessage: null,
}

export const fetchWeeklySchedule = createAsyncThunk(
  'schedule/fetchWeekly',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getWeeklyScheduleRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const saveWeeklySchedule = createAsyncThunk(
  'schedule/saveWeekly',
  async ({ removals = [], updates = [], additions = [] }, { dispatch, rejectWithValue }) => {
    try {
      for (const availabilityId of removals) {
        await deleteAvailabilityRequest(availabilityId)
      }

      for (const slot of updates) {
        await updateAvailabilityRequest(slot.id, {
          availableDate: slot.availableDate,
          startTime: toApiTime(slot.startTime),
          endTime: toApiTime(slot.endTime),
        })
      }

      if (additions.length > 0) {
        await addAvailabilityRequest(
          additions.map((slot) => ({
            availableDate: slot.availableDate,
            startTime: toApiTime(slot.startTime),
            endTime: toApiTime(slot.endTime),
          })),
        )
      }

      await dispatch(fetchWeeklySchedule())
      return true
    } catch (error) {
      dispatch(fetchWeeklySchedule())
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchMyLeaves = createAsyncThunk(
  'schedule/fetchLeaves',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyLeavesRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const createLeave = createAsyncThunk(
  'schedule/createLeave',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const response = await createLeaveRequest(payload)
      const leave = unwrapApiResponse(response)
      if (!leave?.id) {
        await dispatch(fetchMyLeaves())
      }
      return {
        leave,
        message: response?.message || 'Leave request submitted.',
      }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const deleteLeave = createAsyncThunk(
  'schedule/deleteLeave',
  async (leaveId, { rejectWithValue }) => {
    try {
      const response = await deleteLeaveRequest(leaveId)
      return {
        leaveId,
        message: response?.message || 'Leave request cancelled.',
      }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState,
  reducers: {
    clearSaveStatus(state) {
      state.saveStatus = 'idle'
      state.saveError = null
    },
    clearLeaveActionError(state) {
      state.leaveActionError = null
      state.leaveActionMessage = null
    },
    resetSchedule() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWeeklySchedule.pending, (state) => {
        state.scheduleStatus = 'loading'
        state.scheduleError = null
        if (state.saveStatus === 'succeeded') {
          state.saveStatus = 'idle'
        }
      })
      .addCase(fetchWeeklySchedule.fulfilled, (state, action) => {
        state.scheduleStatus = 'succeeded'
        state.schedule = action.payload
      })
      .addCase(fetchWeeklySchedule.rejected, (state, action) => {
        state.scheduleStatus = 'failed'
        state.scheduleError =
          action.payload?.message || 'Unable to load your weekly schedule.'
      })
      .addCase(saveWeeklySchedule.pending, (state) => {
        state.saveStatus = 'loading'
        state.saveError = null
      })
      .addCase(saveWeeklySchedule.fulfilled, (state) => {
        state.saveStatus = 'succeeded'
      })
      .addCase(saveWeeklySchedule.rejected, (state, action) => {
        state.saveStatus = 'failed'
        state.saveError =
          action.payload?.message || 'Unable to save your weekly schedule.'
      })
      .addCase(fetchMyLeaves.pending, (state) => {
        state.leavesStatus = 'loading'
        state.leavesError = null
      })
      .addCase(fetchMyLeaves.fulfilled, (state, action) => {
        state.leavesStatus = 'succeeded'
        state.leaves = action.payload
      })
      .addCase(fetchMyLeaves.rejected, (state, action) => {
        state.leavesStatus = 'failed'
        state.leavesError =
          action.payload?.message || 'Unable to load your leave requests.'
      })
      .addCase(createLeave.pending, (state) => {
        state.pendingLeaveId = 'create'
        state.leaveActionError = null
        state.leaveActionMessage = null
      })
      .addCase(createLeave.fulfilled, (state, action) => {
        state.pendingLeaveId = null
        state.leaveActionMessage = action.payload?.message || null
        const leave = action.payload?.leave
        if (leave?.id) {
          state.leaves = [
            leave,
            ...state.leaves.filter((item) => item.id !== leave.id),
          ]
        }
      })
      .addCase(createLeave.rejected, (state, action) => {
        state.pendingLeaveId = null
        state.leaveActionError =
          action.payload?.message || 'Unable to request leave.'
      })
      .addCase(deleteLeave.pending, (state, action) => {
        state.pendingLeaveId = action.meta.arg
        state.leaveActionError = null
        state.leaveActionMessage = null
      })
      .addCase(deleteLeave.fulfilled, (state, action) => {
        state.pendingLeaveId = null
        state.leaveActionMessage = action.payload?.message || null
        state.leaves = state.leaves.filter(
          (item) => item.id !== action.payload.leaveId,
        )
      })
      .addCase(deleteLeave.rejected, (state, action) => {
        state.pendingLeaveId = null
        state.leaveActionError =
          action.payload?.message || 'Unable to cancel this leave.'
      })
  },
})

export const { clearSaveStatus, clearLeaveActionError, resetSchedule } =
  scheduleSlice.actions

export const selectSchedule = (state) => state.schedule

export default scheduleSlice.reducer
