import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  completeConsultationRequest,
  createConsultationRequest,
  getConsultationByIdRequest,
  getMyConsultationsRequest,
  startConsultationRequest,
} from '../api/consultationsApi'
import { CONSULTATION_STATUS, CONSULTATION_TYPE } from '../constants/consultation'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  items: [],
  itemsStatus: 'idle',
  itemsError: null,
  selected: null,
  selectedStatus: 'idle',
  selectedError: null,
  pendingActionId: null,
  actionError: null,
}

function upsertItem(list, consultation) {
  if (!consultation?.id) return list

  const index = list.findIndex((item) => item.id === consultation.id)

  if (index === -1) return [consultation, ...list]

  const next = [...list]
  next[index] = consultation
  return next
}

export const fetchMyConsultations = createAsyncThunk(
  'consultations/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyConsultationsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchConsultationById = createAsyncThunk(
  'consultations/fetchById',
  async (consultationId, { rejectWithValue }) => {
    try {
      const response = await getConsultationByIdRequest(consultationId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const startConsultationForAppointment = createAsyncThunk(
  'consultations/startForAppointment',
  async ({ appointmentId, appointmentType }, { rejectWithValue }) => {
    try {
      const list = unwrapListResponse(await getMyConsultationsRequest())
      let consultation = list.find(
        (item) => item.appointmentId === appointmentId,
      )

      if (!consultation?.id) {
        const isVideoAppointment =
          appointmentType === 'Video' ||
          appointmentType === 2 ||
          appointmentType === '2'

        consultation = unwrapApiResponse(
          await createConsultationRequest({
            appointmentId,
            consultationType: isVideoAppointment
              ? CONSULTATION_TYPE.VIDEO
              : CONSULTATION_TYPE.IN_PERSON,
          }),
        )
      }

      if (consultation?.status === CONSULTATION_STATUS.SCHEDULED) {
        consultation = unwrapApiResponse(
          await startConsultationRequest(consultation.id),
        )
      }

      return consultation
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const completeConsultation = createAsyncThunk(
  'consultations/complete',
  async (consultationId, { rejectWithValue }) => {
    try {
      const response = await completeConsultationRequest(consultationId)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const consultationsSlice = createSlice({
  name: 'consultations',
  initialState,
  reducers: {
    clearConsultationActionError(state) {
      state.actionError = null
    },
    clearSelectedConsultation(state) {
      state.selected = null
      state.selectedStatus = 'idle'
      state.selectedError = null
    },
    resetConsultations() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyConsultations.pending, (state) => {
        state.itemsStatus = 'loading'
        state.itemsError = null
      })
      .addCase(fetchMyConsultations.fulfilled, (state, action) => {
        state.itemsStatus = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchMyConsultations.rejected, (state, action) => {
        state.itemsStatus = 'failed'
        state.itemsError =
          action.payload?.message || 'Unable to load consultations.'
      })
      .addCase(fetchConsultationById.pending, (state) => {
        state.selectedStatus = 'loading'
        state.selectedError = null
      })
      .addCase(fetchConsultationById.fulfilled, (state, action) => {
        state.selectedStatus = 'succeeded'
        state.selected = action.payload
        state.items = upsertItem(state.items, action.payload)
      })
      .addCase(fetchConsultationById.rejected, (state, action) => {
        state.selectedStatus = 'failed'
        state.selectedError =
          action.payload?.message || 'Unable to load this consultation.'
      })
      .addCase(startConsultationForAppointment.pending, (state, action) => {
        state.pendingActionId = action.meta.arg?.appointmentId
        state.actionError = null
      })
      .addCase(startConsultationForAppointment.fulfilled, (state, action) => {
        state.pendingActionId = null
        state.selected = action.payload
        state.selectedStatus = 'succeeded'
        state.items = upsertItem(state.items, action.payload)
      })
      .addCase(startConsultationForAppointment.rejected, (state, action) => {
        state.pendingActionId = null
        state.actionError =
          action.payload?.message || 'Unable to start the consultation.'
      })
      .addCase(completeConsultation.pending, (state, action) => {
        state.pendingActionId = action.meta.arg
        state.actionError = null
      })
      .addCase(completeConsultation.fulfilled, (state, action) => {
        state.pendingActionId = null
        if (action.payload?.id) {
          state.selected = action.payload
          state.items = upsertItem(state.items, action.payload)
        }
      })
      .addCase(completeConsultation.rejected, (state, action) => {
        state.pendingActionId = null
        state.actionError =
          action.payload?.message || 'Unable to complete the consultation.'
      })
  },
})

export const {
  clearConsultationActionError,
  clearSelectedConsultation,
  resetConsultations,
} = consultationsSlice.actions

export const selectConsultations = (state) => state.consultations

export default consultationsSlice.reducer
