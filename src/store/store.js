import { configureStore } from '@reduxjs/toolkit'
import adminReducer from './adminSlice'
import appointmentsReducer from './appointmentsSlice'
import authReducer from './authSlice'
import consultationsReducer from './consultationsSlice'
import doctorsReducer from './doctorsSlice'
import labReducer from './labSlice'
import medicalRecordsReducer from './medicalRecordsSlice'
import prescriptionsReducer from './prescriptionsSlice'
import profileReducer from './profileSlice'
import scheduleReducer from './scheduleSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    doctors: doctorsReducer,
    appointments: appointmentsReducer,
    consultations: consultationsReducer,
    lab: labReducer,
    admin: adminReducer,
    schedule: scheduleReducer,
    prescriptions: prescriptionsReducer,
    medicalRecords: medicalRecordsReducer,
  },
})
