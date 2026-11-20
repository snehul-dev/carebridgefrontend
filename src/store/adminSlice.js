import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  activateUserRequest,
  approveDoctorRequest,
  approveLabRequest,
  deactivateUserRequest,
  getAdminDashboardRequest,
  getAdminUsersRequest,
  getAppointmentStatsRequest,
  getAppointmentTrendsRequest,
  getConsultationStatsRequest,
  getEntityCountsRequest,
  getLabOrderStatsRequest,
  getPendingDoctorsRequest,
  getPendingLabsRequest,
  getPopularDoctorsRequest,
  rejectDoctorRequest,
  rejectLabRequest,
} from '../api/adminApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  dashboard: null,
  dashboardStatus: 'idle',
  dashboardError: null,
  consultationStats: null,
  consultationStatsStatus: 'idle',
  consultationStatsError: null,
  labOrderStats: null,
  labOrderStatsStatus: 'idle',
  labOrderStatsError: null,
  entityCounts: null,
  entityCountsStatus: 'idle',
  entityCountsError: null,
  appointmentStats: null,
  appointmentStatsStatus: 'idle',
  appointmentStatsError: null,
  appointmentTrends: [],
  appointmentTrendsStatus: 'idle',
  appointmentTrendsError: null,
  popularDoctors: [],
  popularDoctorsStatus: 'idle',
  popularDoctorsError: null,
  pendingDoctors: [],
  pendingDoctorsStatus: 'idle',
  pendingDoctorsError: null,
  pendingLabs: [],
  pendingLabsStatus: 'idle',
  pendingLabsError: null,
  users: [],
  usersStatus: 'idle',
  usersError: null,
  pendingActionId: null,
  actionError: null,
}

function replaceById(list, item, idKey = 'id') {
  if (!item) return list

  const id = item[idKey] ?? item.doctorId ?? item.labId
  if (!id) return list

  const index = list.findIndex((entry) => {
    const entryId = entry[idKey] ?? entry.doctorId ?? entry.labId
    return entryId === id
  })

  if (index === -1) return list

  const next = [...list]
  next[index] = item
  return next
}

function removeFromList(list, id) {
  return list.filter((entry) => {
    const entryId = entry.id ?? entry.doctorId ?? entry.labId
    return entryId !== id
  })
}

export const fetchAdminDashboard = createAsyncThunk(
  'admin/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getAdminDashboardRequest()
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchConsultationStats = createAsyncThunk(
  'admin/fetchConsultationStats',
  async (params, { rejectWithValue }) => {
    try {
      const response = await getConsultationStatsRequest(params)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchLabOrderStats = createAsyncThunk(
  'admin/fetchLabOrderStats',
  async (params, { rejectWithValue }) => {
    try {
      const response = await getLabOrderStatsRequest(params)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchEntityCounts = createAsyncThunk(
  'admin/fetchEntityCounts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getEntityCountsRequest()
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchAppointmentStats = createAsyncThunk(
  'admin/fetchAppointmentStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getAppointmentStatsRequest()
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchAppointmentTrends = createAsyncThunk(
  'admin/fetchAppointmentTrends',
  async (params, { rejectWithValue }) => {
    try {
      const response = await getAppointmentTrendsRequest(params)
      const data = unwrapApiResponse(response)
      if (Array.isArray(data)) return data
      return data?.months ?? data?.trends ?? data?.items ?? []
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchPopularDoctors = createAsyncThunk(
  'admin/fetchPopularDoctors',
  async (params, { rejectWithValue }) => {
    try {
      const response = await getPopularDoctorsRequest(params)
      const data = unwrapApiResponse(response)
      if (Array.isArray(data)) return data
      return data?.doctors ?? data?.items ?? []
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchPendingDoctors = createAsyncThunk(
  'admin/fetchPendingDoctors',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getPendingDoctorsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchPendingLabs = createAsyncThunk(
  'admin/fetchPendingLabs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getPendingLabsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchAdminUsers = createAsyncThunk(
  'admin/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getAdminUsersRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const approveDoctor = createAsyncThunk(
  'admin/approveDoctor',
  async (doctorId, { rejectWithValue }) => {
    try {
      const response = await approveDoctorRequest(doctorId)
      return { doctorId, response: unwrapApiResponse(response) }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const rejectDoctor = createAsyncThunk(
  'admin/rejectDoctor',
  async ({ doctorId, reason }, { rejectWithValue }) => {
    try {
      const response = await rejectDoctorRequest(doctorId, { reason })
      return { doctorId, response: unwrapApiResponse(response) }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const approveLab = createAsyncThunk(
  'admin/approveLab',
  async (labId, { rejectWithValue }) => {
    try {
      const response = await approveLabRequest(labId)
      return { labId, response: unwrapApiResponse(response) }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const rejectLab = createAsyncThunk(
  'admin/rejectLab',
  async ({ labId, reason }, { rejectWithValue }) => {
    try {
      const response = await rejectLabRequest(labId, { reason })
      return { labId, response: unwrapApiResponse(response) }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const activateUser = createAsyncThunk(
  'admin/activateUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await activateUserRequest(userId)
      return { userId, response: unwrapApiResponse(response) }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const deactivateUser = createAsyncThunk(
  'admin/deactivateUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await deactivateUserRequest(userId)
      return { userId, response: unwrapApiResponse(response) }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminActionError(state) {
      state.actionError = null
    },
    resetAdmin() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboard.pending, (state) => {
        state.dashboardStatus = 'loading'
        state.dashboardError = null
      })
      .addCase(fetchAdminDashboard.fulfilled, (state, action) => {
        state.dashboardStatus = 'succeeded'
        state.dashboard = action.payload
      })
      .addCase(fetchAdminDashboard.rejected, (state, action) => {
        state.dashboardStatus = 'failed'
        state.dashboardError =
          action.payload?.message || 'Unable to load the admin dashboard.'
      })
      .addCase(fetchConsultationStats.pending, (state) => {
        state.consultationStatsStatus = 'loading'
        state.consultationStatsError = null
      })
      .addCase(fetchConsultationStats.fulfilled, (state, action) => {
        state.consultationStatsStatus = 'succeeded'
        state.consultationStats = action.payload
      })
      .addCase(fetchConsultationStats.rejected, (state, action) => {
        state.consultationStatsStatus = 'failed'
        state.consultationStatsError =
          action.payload?.message || 'Unable to load consultation statistics.'
      })
      .addCase(fetchLabOrderStats.pending, (state) => {
        state.labOrderStatsStatus = 'loading'
        state.labOrderStatsError = null
      })
      .addCase(fetchLabOrderStats.fulfilled, (state, action) => {
        state.labOrderStatsStatus = 'succeeded'
        state.labOrderStats = action.payload
      })
      .addCase(fetchLabOrderStats.rejected, (state, action) => {
        state.labOrderStatsStatus = 'failed'
        state.labOrderStatsError =
          action.payload?.message || 'Unable to load lab order statistics.'
      })
      .addCase(fetchEntityCounts.pending, (state) => {
        state.entityCountsStatus = 'loading'
        state.entityCountsError = null
      })
      .addCase(fetchEntityCounts.fulfilled, (state, action) => {
        state.entityCountsStatus = 'succeeded'
        state.entityCounts = action.payload
      })
      .addCase(fetchEntityCounts.rejected, (state, action) => {
        state.entityCountsStatus = 'failed'
        state.entityCountsError =
          action.payload?.message || 'Unable to load platform counts.'
      })
      .addCase(fetchAppointmentStats.pending, (state) => {
        state.appointmentStatsStatus = 'loading'
        state.appointmentStatsError = null
      })
      .addCase(fetchAppointmentStats.fulfilled, (state, action) => {
        state.appointmentStatsStatus = 'succeeded'
        state.appointmentStats = action.payload
      })
      .addCase(fetchAppointmentStats.rejected, (state, action) => {
        state.appointmentStatsStatus = 'failed'
        state.appointmentStatsError =
          action.payload?.message || 'Unable to load appointment statistics.'
      })
      .addCase(fetchAppointmentTrends.pending, (state) => {
        state.appointmentTrendsStatus = 'loading'
        state.appointmentTrendsError = null
      })
      .addCase(fetchAppointmentTrends.fulfilled, (state, action) => {
        state.appointmentTrendsStatus = 'succeeded'
        state.appointmentTrends = action.payload
      })
      .addCase(fetchAppointmentTrends.rejected, (state, action) => {
        state.appointmentTrendsStatus = 'failed'
        state.appointmentTrendsError =
          action.payload?.message || 'Unable to load appointment trends.'
      })
      .addCase(fetchPopularDoctors.pending, (state) => {
        state.popularDoctorsStatus = 'loading'
        state.popularDoctorsError = null
      })
      .addCase(fetchPopularDoctors.fulfilled, (state, action) => {
        state.popularDoctorsStatus = 'succeeded'
        state.popularDoctors = action.payload
      })
      .addCase(fetchPopularDoctors.rejected, (state, action) => {
        state.popularDoctorsStatus = 'failed'
        state.popularDoctorsError =
          action.payload?.message || 'Unable to load popular doctors.'
      })

    const listThunks = [
      {
        thunk: fetchPendingDoctors,
        listKey: 'pendingDoctors',
        statusKey: 'pendingDoctorsStatus',
        errorKey: 'pendingDoctorsError',
        fallback: 'Unable to load pending doctors.',
      },
      {
        thunk: fetchPendingLabs,
        listKey: 'pendingLabs',
        statusKey: 'pendingLabsStatus',
        errorKey: 'pendingLabsError',
        fallback: 'Unable to load pending labs.',
      },
      {
        thunk: fetchAdminUsers,
        listKey: 'users',
        statusKey: 'usersStatus',
        errorKey: 'usersError',
        fallback: 'Unable to load users.',
      },
    ]

    listThunks.forEach(({ thunk, listKey, statusKey, errorKey, fallback }) => {
      builder
        .addCase(thunk.pending, (state) => {
          state[statusKey] = 'loading'
          state[errorKey] = null
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state[statusKey] = 'succeeded'
          state[listKey] = action.payload
        })
        .addCase(thunk.rejected, (state, action) => {
          state[statusKey] = 'failed'
          state[errorKey] = action.payload?.message || fallback
        })
    })

    const verificationThunks = [
      {
        thunk: approveDoctor,
        listKey: 'pendingDoctors',
        idKey: 'doctorId',
        fallback: 'Unable to approve this doctor.',
      },
      {
        thunk: rejectDoctor,
        listKey: 'pendingDoctors',
        idKey: 'doctorId',
        fallback: 'Unable to reject this doctor.',
      },
      {
        thunk: approveLab,
        listKey: 'pendingLabs',
        idKey: 'labId',
        fallback: 'Unable to approve this lab.',
      },
      {
        thunk: rejectLab,
        listKey: 'pendingLabs',
        idKey: 'labId',
        fallback: 'Unable to reject this lab.',
      },
    ]

    verificationThunks.forEach(({ thunk, listKey, idKey, fallback }) => {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.pendingActionId =
            action.meta.arg?.[idKey] ?? action.meta.arg
          state.actionError = null
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.pendingActionId = null
          const id = action.payload?.[idKey]
          if (id) {
            state[listKey] = removeFromList(state[listKey], id)
          }
        })
        .addCase(thunk.rejected, (state, action) => {
          state.pendingActionId = null
          state.actionError = action.payload?.message || fallback
        })
    })

    const userStatusThunks = [
      { thunk: activateUser, fallback: 'Unable to activate this user.' },
      { thunk: deactivateUser, fallback: 'Unable to deactivate this user.' },
    ]

    userStatusThunks.forEach(({ thunk, fallback }) => {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.pendingActionId = action.meta.arg
          state.actionError = null
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.pendingActionId = null
          const userId = action.payload?.userId
          if (userId) {
            const user = state.users.find((entry) => entry.id === userId)
            if (user) {
              const toggled = { ...user, isActive: !user.isActive }
              state.users = replaceById(state.users, toggled)
            }
          }
        })
        .addCase(thunk.rejected, (state, action) => {
          state.pendingActionId = null
          state.actionError = action.payload?.message || fallback
        })
    })
  },
})

export const { clearAdminActionError, resetAdmin } = adminSlice.actions

export const selectAdmin = (state) => state.admin

export default adminSlice.reducer
