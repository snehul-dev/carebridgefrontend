import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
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

window.addEventListener(SESSION_EXPIRED_EVENT, () => {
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
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
