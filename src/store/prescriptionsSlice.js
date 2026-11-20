import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createPrescriptionRequest,
  generatePrescriptionPdfRequest,
  getDoctorPrescriptionsRequest,
  getMyPrescriptionsRequest,
} from '../api/prescriptionsApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  items: [],
  itemsStatus: 'idle',
  itemsError: null,
}

export const fetchMyPrescriptions = createAsyncThunk(
  'prescriptions/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyPrescriptionsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchDoctorPrescriptions = createAsyncThunk(
  'prescriptions/fetchDoctor',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getDoctorPrescriptionsRequest()
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const createPrescription = createAsyncThunk(
  'prescriptions/create',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await createPrescriptionRequest(payload)
      const prescription = unwrapApiResponse(response)
      const prescriptionId = prescription?.id ?? prescription?.Id

      let pdfGenerated = false
      let pdfError = null

      if (prescriptionId) {
        try {
          await generatePrescriptionPdfRequest(prescriptionId)
          pdfGenerated = true
        } catch (error) {
          pdfError =
            extractApiError(error).message ||
            'The prescription was saved, but the PDF could not be generated.'
        }
      }

      return { prescription, pdfGenerated, pdfError }
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

function upsertPrescription(state, prescription) {
  if (!prescription?.id) return

  const normalized = {
    ...prescription,
    id: prescription.id ?? prescription.Id,
    pdfGeneratedAt:
      prescription.pdfGeneratedAt ?? prescription.PdfGeneratedAt ?? null,
  }

  const index = state.items.findIndex((item) => item.id === normalized.id)

  if (index === -1) {
    state.items = [normalized, ...state.items]
  } else {
    state.items[index] = normalized
  }
}

const prescriptionsSlice = createSlice({
  name: 'prescriptions',
  initialState,
  reducers: {
    resetPrescriptions() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyPrescriptions.pending, (state) => {
        state.itemsStatus = 'loading'
        state.itemsError = null
      })
      .addCase(fetchMyPrescriptions.fulfilled, (state, action) => {
        state.itemsStatus = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchMyPrescriptions.rejected, (state, action) => {
        state.itemsStatus = 'failed'
        state.itemsError =
          action.payload?.message || 'Unable to load prescriptions.'
      })
      .addCase(fetchDoctorPrescriptions.pending, (state) => {
        state.itemsStatus = 'loading'
        state.itemsError = null
      })
      .addCase(fetchDoctorPrescriptions.fulfilled, (state, action) => {
        state.itemsStatus = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchDoctorPrescriptions.rejected, (state, action) => {
        state.itemsStatus = 'failed'
        state.itemsError =
          action.payload?.message || 'Unable to load prescriptions.'
      })
      .addCase(createPrescription.fulfilled, (state, action) => {
        const { prescription, pdfGenerated } = action.payload ?? {}
        if (pdfGenerated && prescription) {
          upsertPrescription(state, {
            ...prescription,
            pdfGeneratedAt:
              prescription.pdfGeneratedAt ??
              prescription.PdfGeneratedAt ??
              new Date().toISOString(),
          })
        } else if (prescription) {
          upsertPrescription(state, prescription)
        }
      })
  },
})

export const { resetPrescriptions } = prescriptionsSlice.actions

export const selectPrescriptions = (state) => state.prescriptions

export default prescriptionsSlice.reducer
