import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  getMyProfileRequest,
  updateMyProfileRequest,
  uploadProfilePictureRequest,
} from '../api/usersApi'
import { extractApiError } from '../utils/apiError'
import { unwrapApiResponse } from '../utils/apiResponse'

const ALLOWED_PICTURE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_PICTURE_BYTES = 5 * 1024 * 1024

const initialState = {
  data: null,
  status: 'idle',
  error: null,
  saveStatus: 'idle',
  saveError: null,
  pictureStatus: 'idle',
  pictureError: null,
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

export const updateMyProfile = createAsyncThunk(
  'profile/updateMine',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await updateMyProfileRequest(payload)
      unwrapApiResponse(response)
      const fresh = await getMyProfileRequest()
      return unwrapApiResponse(fresh)
    } catch (error) {
      return rejectWithValue(extractApiError(error))
    }
  },
)

export const updateProfilePicture = createAsyncThunk(
  'profile/updatePicture',
  async (file, { rejectWithValue }) => {
    if (!file) {
      return rejectWithValue({ message: 'No image selected.' })
    }

    if (!ALLOWED_PICTURE_TYPES.includes(file.type)) {
      return rejectWithValue({
        message: 'Only JPEG, PNG and WEBP images are allowed.',
      })
    }

    if (file.size > MAX_PICTURE_BYTES) {
      return rejectWithValue({
        message: 'Profile picture must be 5 MB or smaller.',
      })
    }

    try {
      const response = await uploadProfilePictureRequest(file)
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
    clearProfile() {
      return initialState
    },
    clearProfileSaveError(state) {
      state.saveStatus = 'idle'
      state.saveError = null
    },
    clearProfilePictureError(state) {
      state.pictureStatus = 'idle'
      state.pictureError = null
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
      .addCase(updateMyProfile.pending, (state) => {
        state.saveStatus = 'loading'
        state.saveError = null
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded'
        if (action.payload) {
          state.data = action.payload
        }
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.saveStatus = 'failed'
        state.saveError =
          action.payload?.message || 'Unable to update your profile.'
      })
      .addCase(updateProfilePicture.pending, (state) => {
        state.pictureStatus = 'loading'
        state.pictureError = null
      })
      .addCase(updateProfilePicture.fulfilled, (state, action) => {
        state.pictureStatus = 'succeeded'
        if (action.payload && state.data) {
          state.data = {
            ...state.data,
            profileImageUrl: action.payload,
          }
        }
      })
      .addCase(updateProfilePicture.rejected, (state, action) => {
        state.pictureStatus = 'failed'
        state.pictureError =
          action.payload?.message || 'Unable to update your profile picture.'
      })
  },
})

export const {
  clearProfile,
  clearProfileSaveError,
  clearProfilePictureError,
} = profileSlice.actions

export const selectProfile = (state) => state.profile

export default profileSlice.reducer
