import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getMyProfileRequest } from '../api/usersApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse } from '../utils/apiResponse'

const initialState = {
  data: null,
  status: 'idle',
  error: null,
}

export const fetchMyProfile = createAsyncThunk(
  'profile/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyProfileRequest()
      return unwrapApiResponse(response)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfile(state) {
      state.data = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.data = action.payload
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.status = 'failed'
        state.error =
          action.payload?.message || 'Unable to load your profile.'
      })
  },
})

export const { clearProfile } = profileSlice.actions

export const selectProfile = (state) => state.profile

export default profileSlice.reducer
