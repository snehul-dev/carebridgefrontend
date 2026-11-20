import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  acceptLabOrderRequest,
  createLabOrderRequest,
  getDoctorLabResultsRequest,
  getLabLabOrdersRequest,
  getLabOrderByIdRequest,
  getLabResultsByOrderRequest,
  getLabResultsHistoryRequest,
  getMyLabOrdersRequest,
  getMyLabResultsRequest,
  getPatientLabOrdersRequest,
  markLabOrderInProgressRequest,
  markSampleCollectedRequest,
  rejectLabOrderRequest,
  requestLabForOrderRequest,
  searchLabsRequest,
  submitLabResultsRequest,
  uploadLabReportRequest,
} from '../api/labApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  myOrders: [],
  myOrdersStatus: 'idle',
  myOrdersError: null,
  patientOrders: [],
  patientOrdersStatus: 'idle',
  patientOrdersError: null,
  labOrders: [],
  labOrdersStatus: 'idle',
  labOrdersError: null,
  selectedOrder: null,
  selectedStatus: 'idle',
  selectedError: null,
  results: [],
  resultsStatus: 'idle',
  resultsError: null,
  labs: [],
  labsStatus: 'idle',
  labsError: null,
  labResultsHistory: [],
  labResultsHistoryStatus: 'idle',
  labResultsHistoryError: null,
  uploadStatus: 'idle',
  uploadError: null,
  pendingActionId: null,
  actionError: null,
}

function replaceOrder(list, order) {
  if (!order?.id) return list

  const index = list.findIndex((item) => item.id === order.id)

  if (index === -1) return list

  const next = [...list]
  next[index] = order
  return next
}

function applyOrderUpdate(state, order) {
  state.myOrders = replaceOrder(state.myOrders, order)
  state.patientOrders = replaceOrder(state.patientOrders, order)
  state.labOrders = replaceOrder(state.labOrders, order)

  if (state.selectedOrder?.id === order?.id) {
    state.selectedOrder = order
  }
}

export const fetchMyLabOrders = createAsyncThunk(
  'lab/fetchMyOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyLabOrdersRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchPatientLabOrders = createAsyncThunk(
  'lab/fetchPatientOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getPatientLabOrdersRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchLabLabOrders = createAsyncThunk(
  'lab/fetchLabOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getLabLabOrdersRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchLabOrderById = createAsyncThunk(
  'lab/fetchOrderById',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await getLabOrderByIdRequest(orderId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const createLabOrder = createAsyncThunk(
  'lab/createOrder',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await createLabOrderRequest(payload)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const requestLabForOrder = createAsyncThunk(
  'lab/requestLab',
  async ({ orderId, labId }, { rejectWithValue }) => {
    try {
      const response = await requestLabForOrderRequest(orderId, { labId })
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const acceptLabOrder = createAsyncThunk(
  'lab/acceptOrder',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await acceptLabOrderRequest(orderId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const rejectLabOrder = createAsyncThunk(
  'lab/rejectOrder',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await rejectLabOrderRequest(orderId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const markSampleCollected = createAsyncThunk(
  'lab/markSampleCollected',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await markSampleCollectedRequest(orderId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const markLabOrderInProgress = createAsyncThunk(
  'lab/markInProgress',
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await markLabOrderInProgressRequest(orderId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const submitLabResults = createAsyncThunk(
  'lab/submitResults',
  async ({ orderId, results }, { rejectWithValue }) => {
    try {
      const response = await submitLabResultsRequest(orderId, { results })
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchMyLabResults = createAsyncThunk(
  'lab/fetchMyResults',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyLabResultsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchLabResultsByOrder = createAsyncThunk(
  'lab/fetchResultsByOrder',
  async (labOrderId, { rejectWithValue }) => {
    try {
      const response = await getLabResultsByOrderRequest(labOrderId)
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchDoctorLabResults = createAsyncThunk(
  'lab/fetchDoctorResults',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getDoctorLabResultsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchLabs = createAsyncThunk(
  'lab/fetchCatalog',
  async (_, { rejectWithValue }) => {
    try {
      const response = await searchLabsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchLabResultsHistory = createAsyncThunk(
  'lab/fetchResultsHistory',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getLabResultsHistoryRequest(params)
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const uploadLabReport = createAsyncThunk(
  'lab/uploadReport',
  async ({ id, file }, { rejectWithValue }) => {
    try {
      const response = await uploadLabReportRequest(id, file)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const labSlice = createSlice({
  name: 'lab',
  initialState,
  reducers: {
    clearLabActionError(state) {
      state.actionError = null
    },
    clearUploadError(state) {
      state.uploadError = null
      state.uploadStatus = 'idle'
    },
    clearSelectedOrder(state) {
      state.selectedOrder = null
      state.selectedStatus = 'idle'
      state.selectedError = null
    },
    resetLab() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    const listThunks = [
      { thunk: fetchMyLabOrders, listKey: 'myOrders', statusKey: 'myOrdersStatus', errorKey: 'myOrdersError' },
      { thunk: fetchPatientLabOrders, listKey: 'patientOrders', statusKey: 'patientOrdersStatus', errorKey: 'patientOrdersError' },
      { thunk: fetchLabLabOrders, listKey: 'labOrders', statusKey: 'labOrdersStatus', errorKey: 'labOrdersError' },
      { thunk: fetchMyLabResults, listKey: 'results', statusKey: 'resultsStatus', errorKey: 'resultsError' },
      { thunk: fetchDoctorLabResults, listKey: 'results', statusKey: 'resultsStatus', errorKey: 'resultsError' },
      { thunk: fetchLabs, listKey: 'labs', statusKey: 'labsStatus', errorKey: 'labsError' },
    ]

    listThunks.forEach(({ thunk, listKey, statusKey, errorKey }) => {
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
          state[errorKey] =
            action.payload?.message || 'Unable to load lab data.'
        })
    })

    builder
      .addCase(fetchLabResultsHistory.pending, (state) => {
        state.labResultsHistoryStatus = 'loading'
        state.labResultsHistoryError = null
      })
      .addCase(fetchLabResultsHistory.fulfilled, (state, action) => {
        state.labResultsHistoryStatus = 'succeeded'
        state.labResultsHistory = action.payload
      })
      .addCase(fetchLabResultsHistory.rejected, (state, action) => {
        state.labResultsHistoryStatus = 'failed'
        state.labResultsHistoryError =
          action.payload?.message || 'Unable to load report history.'
      })
      .addCase(uploadLabReport.pending, (state) => {
        state.uploadStatus = 'loading'
        state.uploadError = null
      })
      .addCase(uploadLabReport.fulfilled, (state) => {
        state.uploadStatus = 'succeeded'
        state.uploadError = null
      })
      .addCase(uploadLabReport.rejected, (state, action) => {
        state.uploadStatus = 'failed'
        state.uploadError = action.payload?.message || 'Unable to upload this report.'
      })
      .addCase(fetchLabResultsByOrder.pending, (state) => {
        state.resultsStatus = 'loading'
        state.resultsError = null
      })
      .addCase(fetchLabResultsByOrder.fulfilled, (state, action) => {
        state.resultsStatus = 'succeeded'
        state.results = action.payload
      })
      .addCase(fetchLabResultsByOrder.rejected, (state, action) => {
        state.resultsStatus = 'failed'
        state.resultsError =
          action.payload?.message || 'Unable to load lab results.'
      })
      .addCase(fetchLabOrderById.pending, (state) => {
        state.selectedStatus = 'loading'
        state.selectedError = null
      })
      .addCase(fetchLabOrderById.fulfilled, (state, action) => {
        state.selectedStatus = 'succeeded'
        state.selectedOrder = action.payload
      })
      .addCase(fetchLabOrderById.rejected, (state, action) => {
        state.selectedStatus = 'failed'
        state.selectedError =
          action.payload?.message || 'Unable to load this lab order.'
      })
      .addCase(createLabOrder.pending, (state) => {
        state.pendingActionId = 'create'
        state.actionError = null
      })
      .addCase(createLabOrder.fulfilled, (state, action) => {
        state.pendingActionId = null
        if (action.payload?.id) {
          state.myOrders = [
            action.payload,
            ...state.myOrders.filter((item) => item.id !== action.payload.id),
          ]
        }
      })
      .addCase(createLabOrder.rejected, (state, action) => {
        state.pendingActionId = null
        state.actionError =
          action.payload?.message || 'Unable to create this lab order.'
      })

    const actionThunks = [
      { thunk: acceptLabOrder, fallback: 'Unable to accept this lab order.' },
      { thunk: rejectLabOrder, fallback: 'Unable to reject this lab order.' },
      {
        thunk: markSampleCollected,
        fallback: 'Unable to mark the sample as collected.',
      },
      {
        thunk: markLabOrderInProgress,
        fallback: 'Unable to update this lab order.',
      },
      {
        thunk: requestLabForOrder,
        fallback: 'Unable to request this lab.',
      },
    ]

    actionThunks.forEach(({ thunk, fallback }) => {
      builder
        .addCase(thunk.pending, (state, action) => {
          state.pendingActionId = action.meta.arg?.orderId ?? action.meta.arg
          state.actionError = null
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.pendingActionId = null
          applyOrderUpdate(state, action.payload)
        })
        .addCase(thunk.rejected, (state, action) => {
          state.pendingActionId = null
          state.actionError = action.payload?.message || fallback
        })
    })

    builder
      .addCase(submitLabResults.pending, (state, action) => {
        state.pendingActionId = action.meta.arg?.orderId
        state.actionError = null
      })
      .addCase(submitLabResults.fulfilled, (state, action) => {
        state.pendingActionId = null

        const orderId = action.meta.arg?.orderId
        const markCompleted = (list) =>
          list.map((item) =>
            item.id === orderId
              ? { ...item, labOrderStatus: 'Completed' }
              : item,
          )

        state.myOrders = markCompleted(state.myOrders)
        state.patientOrders = markCompleted(state.patientOrders)
        state.labOrders = markCompleted(state.labOrders)

        if (state.selectedOrder?.id === orderId) {
          state.selectedOrder = {
            ...state.selectedOrder,
            labOrderStatus: 'Completed',
          }
        }
      })
      .addCase(submitLabResults.rejected, (state, action) => {
        state.pendingActionId = null
        state.actionError =
          action.payload?.message || 'Unable to submit these results.'
      })
  },
})

export const {
  clearLabActionError,
  clearSelectedOrder,
  clearUploadError,
  resetLab,
} = labSlice.actions

export const selectLab = (state) => state.lab

export default labSlice.reducer
