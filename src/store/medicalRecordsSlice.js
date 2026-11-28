import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createMedicalRecordRequest,
  getPatientMedicalRecordsRequest,
} from '../api/medicalRecordsApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  items: [],
  itemsStatus: 'idle',
  itemsError: null,
  createActionStatus: 'idle',
  createActionError: null,
}

export const fetchPatientMedicalRecords = createAsyncThunk(
  'medicalRecords/fetchForPatient',
  async (patientId, { rejectWithValue }) => {
    try {
      const response = await getPatientMedicalRecordsRequest(patientId)
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const createMedicalRecord = createAsyncThunk(
  'medicalRecords/create',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await createMedicalRecordRequest(payload)
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const medicalRecordsSlice = createSlice({
  name: 'medicalRecords',
  initialState,
  reducers: {
    resetMedicalRecords() {
      return initialState
    },
    clearCreateMedicalRecordError(state) {
      state.createActionStatus = 'idle'
      state.createActionError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPatientMedicalRecords.pending, (state) => {
        state.itemsStatus = 'loading'
        state.itemsError = null
      })
      .addCase(fetchPatientMedicalRecords.fulfilled, (state, action) => {
        state.itemsStatus = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchPatientMedicalRecords.rejected, (state, action) => {
        state.itemsStatus = 'failed'
        state.itemsError =
          action.payload?.message || 'Unable to load medical history.'
      })
      .addCase(createMedicalRecord.pending, (state) => {
        state.createActionStatus = 'loading'
        state.createActionError = null
      })
      .addCase(createMedicalRecord.fulfilled, (state, action) => {
        state.createActionStatus = 'succeeded'
        const record = action.payload
        if (record?.id) {
          const index = state.items.findIndex((item) => item.id === record.id)
          if (index === -1) {
            state.items = [record, ...state.items]
          } else {
            state.items[index] = record
          }
        }
      })
      .addCase(createMedicalRecord.rejected, (state, action) => {
        state.createActionStatus = 'failed'
        state.createActionError =
          action.payload?.message || 'Unable to save medical history.'
      })
  },
})

export const { resetMedicalRecords, clearCreateMedicalRecordError } =
  medicalRecordsSlice.actions

export const selectMedicalRecords = (state) => state.medicalRecords

export default medicalRecordsSlice.reducer
