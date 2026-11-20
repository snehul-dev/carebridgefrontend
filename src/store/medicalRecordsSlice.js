import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getPatientMedicalRecordsRequest } from '../api/medicalRecordsApi'
import { extractApiError } from '../utils/apiError'
import { unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  items: [],
  itemsStatus: 'idle',
  itemsError: null,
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

const medicalRecordsSlice = createSlice({
  name: 'medicalRecords',
  initialState,
  reducers: {
    resetMedicalRecords() {
      return initialState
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
  },
})

export const { resetMedicalRecords } = medicalRecordsSlice.actions

export const selectMedicalRecords = (state) => state.medicalRecords

export default medicalRecordsSlice.reducer
