import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { SESSION_EXPIRED_EVENT } from './api/client'
import { resetAppointments } from './store/appointmentsSlice'
import { logout } from './store/authSlice'
import { resetDoctors } from './store/doctorsSlice'
import { clearProfile } from './store/profileSlice'
import { store } from './store/store'

window.addEventListener(SESSION_EXPIRED_EVENT, () => {
  store.dispatch(logout())
  store.dispatch(clearProfile())
  store.dispatch(resetAppointments())
  store.dispatch(resetDoctors())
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
