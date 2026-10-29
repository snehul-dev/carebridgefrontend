import { Route, Routes } from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout'
import GuestRoute from './components/guards/GuestRoute'
import ProtectedRoute from './components/guards/ProtectedRoute'
import RoleRedirect from './components/guards/RoleRedirect'
import { ROLES } from './constants/auth'
import LandingPage from './pages/LandingPage'
import NotFoundPage from './pages/NotFoundPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DoctorDetailsPage from './pages/doctors/DoctorDetailsPage'
import DoctorSearchPage from './pages/doctors/DoctorSearchPage'
import DoctorAppointmentsPage from './pages/doctor/DoctorAppointmentsPage'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import LabDashboard from './pages/lab/LabDashboard'
import PatientAppointmentsPage from './pages/patient/PatientAppointmentsPage'
import PatientDashboard from './pages/patient/PatientDashboard'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<RoleRedirect />} />
        <Route element={<DashboardLayout />}>
          <Route path="/doctors" element={<DoctorSearchPage />} />
          <Route path="/doctors/:doctorId" element={<DoctorDetailsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route
            path="/patient/appointments"
            element={<PatientAppointmentsPage />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.DOCTOR]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route
            path="/doctor/appointments"
            element={<DoctorAppointmentsPage />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.LAB]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/lab/dashboard" element={<LabDashboard />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
