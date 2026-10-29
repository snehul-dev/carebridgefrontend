import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  getDoctorByIdRequest,
  searchDoctorsRequest,
} from '../api/doctorsApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse, unwrapListResponse } from '../utils/apiResponse'

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  filters: {
    specialization: '',
    city: '',
    district: '',
  },
  selected: null,
  selectedStatus: 'idle',
  selectedError: null,
}

export const searchDoctors = createAsyncThunk(
  'doctors/search',
  async (filters, { rejectWithValue }) => {
    try {
      const params = {}

      if (filters?.specialization) {
        params.specialization = filters.specialization
      }
      if (filters?.city?.trim()) {
        params.city = filters.city.trim()
      }
      if (filters?.district?.trim()) {
        params.district = filters.district.trim()
      }

      const response = await searchDoctorsRequest(params)
      return unwrapListResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const fetchDoctorById = createAsyncThunk(
  'doctors/fetchById',
  async (doctorProfileId, { rejectWithValue }) => {
    try {
      const response = await getDoctorByIdRequest(doctorProfileId)
      const doctor = unwrapApiResponse(response)

      if (!doctor) {
        return rejectWithValue({
          message: 'Doctor profile not found.',
          errors: [],
        })
      }

      return doctor
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const doctorsSlice = createSlice({
  name: 'doctors',
  initialState,
  reducers: {
    setDoctorFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearDoctorFilters(state) {
      state.filters = initialState.filters
    },
    clearDoctorsError(state) {
      state.error = null
    },
    clearSelectedDoctor(state) {
      state.selected = null
      state.selectedStatus = 'idle'
      state.selectedError = null
    },
    resetDoctors() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchDoctors.pending, (state) => {
        state.status = 'loading'
        state.error = null
        state.items = []
      })
      .addCase(searchDoctors.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(searchDoctors.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload?.message || 'Unable to load doctors.'
      })
      .addCase(fetchDoctorById.pending, (state) => {
        state.selectedStatus = 'loading'
        state.selectedError = null
      })
      .addCase(fetchDoctorById.fulfilled, (state, action) => {
        state.selectedStatus = 'succeeded'
        state.selected = action.payload
      })
      .addCase(fetchDoctorById.rejected, (state, action) => {
        state.selectedStatus = 'failed'
        state.selectedError =
          action.payload?.message || 'Unable to load this doctor.'
      })
  },
})

export const {
  clearDoctorFilters,
  clearDoctorsError,
  clearSelectedDoctor,
  resetDoctors,
  setDoctorFilters,
} = doctorsSlice.actions

export const selectDoctors = (state) => state.doctors

export default doctorsSlice.reducer
