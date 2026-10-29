import { configureStore } from '@reduxjs/toolkit'
import appointmentsReducer from './appointmentsSlice'
import authReducer from './authSlice'
import doctorsReducer from './doctorsSlice'
import profileReducer from './profileSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    doctors: doctorsReducer,
    appointments: appointmentsReducer,
  },
})
