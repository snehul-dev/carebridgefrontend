import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { Toaster, toast } from 'sonner'
import './index.css'
import App from './App.jsx'
import { SESSION_EXPIRED_EVENT } from './api/client'
import { resetAdmin } from './store/adminSlice'
import { resetAppointments } from './store/appointmentsSlice'
import { logout } from './store/authSlice'
import { resetConsultations } from './store/consultationsSlice'
import { resetDoctors } from './store/doctorsSlice'
import { resetLab } from './store/labSlice'
import { resetMedicalRecords } from './store/medicalRecordsSlice'
import { resetPrescriptions } from './store/prescriptionsSlice'
import { clearProfile } from './store/profileSlice'
import { resetSchedule } from './store/scheduleSlice'
import { store } from './store/store'

let lastSessionExpiredToast = 0

window.addEventListener(SESSION_EXPIRED_EVENT, () => {
  if (Date.now() - lastSessionExpiredToast > 1000) {
    lastSessionExpiredToast = Date.now()
    toast.error('Your session has expired. Please sign in again.')
  }
  store.dispatch(logout())
  store.dispatch(clearProfile())
  store.dispatch(resetAppointments())
  store.dispatch(resetDoctors())
  store.dispatch(resetConsultations())
  store.dispatch(resetLab())
  store.dispatch(resetAdmin())
  store.dispatch(resetPrescriptions())
  store.dispatch(resetMedicalRecords())
  store.dispatch(resetSchedule())
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-center"
          richColors
          closeButton
          toastOptions={{ duration: 4000 }}
        />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
