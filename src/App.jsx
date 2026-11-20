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
import DoctorLabOrdersPage from './pages/doctor/DoctorLabOrdersPage'
import DoctorLabResultsPage from './pages/doctor/DoctorLabResultsPage'
import DoctorPrescriptionsPage from './pages/doctor/DoctorPrescriptionsPage'
import DoctorSchedulePage from './pages/doctor/DoctorSchedulePage'
import DoctorSettingsPage from './pages/doctor/DoctorSettingsPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminDoctorsPage from './pages/admin/AdminDoctorsPage'
import AdminLabsPage from './pages/admin/AdminLabsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import LabDashboard from './pages/lab/LabDashboard'
import LabReportsHistoryPage from './pages/lab/LabReportsHistoryPage'
import LabSettingsPage from './pages/lab/LabSettingsPage'
import LabTestRequestsPage from './pages/lab/LabTestRequestsPage'
import LabUploadReportPage from './pages/lab/LabUploadReportPage'
import PatientAppointmentsPage from './pages/patient/PatientAppointmentsPage'
import PatientConsultationsPage from './pages/patient/PatientConsultationsPage'
import PatientLabReportsPage from './pages/patient/PatientLabReportsPage'
import PatientLabRequestsPage from './pages/patient/PatientLabRequestsPage'
import PatientMedicalHistoryPage from './pages/patient/PatientMedicalHistoryPage'
import PatientPrescriptionsPage from './pages/patient/PatientPrescriptionsPage'
import PatientDashboard from './pages/patient/PatientDashboard'
import ProfilePage from './pages/profile/ProfilePage'
import ConsultationRoomPage from './pages/consultation/ConsultationRoomPage'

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
          <Route
            path="/patient/consultations"
            element={<PatientConsultationsPage />}
          />
          <Route
            path="/patient/prescriptions"
            element={<PatientPrescriptionsPage />}
          />
          <Route
            path="/patient/lab-requests"
            element={<PatientLabRequestsPage />}
          />
          <Route
            path="/patient/lab-reports"
            element={<PatientLabReportsPage />}
          />
          <Route
            path="/patient/medical-history"
            element={<PatientMedicalHistoryPage />}
          />
          <Route path="/patient/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.DOCTOR]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route
            path="/doctor/appointments"
            element={<DoctorAppointmentsPage />}
          />
          <Route path="/doctor/schedule" element={<DoctorSchedulePage />} />
          <Route
            path="/doctor/prescriptions"
            element={<DoctorPrescriptionsPage />}
          />
          <Route
            path="/doctor/lab-orders"
            element={<DoctorLabOrdersPage />}
          />
          <Route
            path="/doctor/lab-results"
            element={<DoctorLabResultsPage />}
          />
          <Route path="/doctor/profile" element={<ProfilePage />} />
          <Route path="/doctor/settings" element={<DoctorSettingsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.LAB]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/lab/dashboard" element={<LabDashboard />} />
          <Route
            path="/lab/test-requests"
            element={<LabTestRequestsPage />}
          />
          <Route path="/lab/reports" element={<LabReportsHistoryPage />} />
          <Route
            path="/lab/reports/upload"
            element={<LabUploadReportPage />}
          />
          <Route path="/lab/profile" element={<ProfilePage />} />
          <Route path="/lab/settings" element={<LabSettingsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<AdminDoctorsPage />} />
          <Route path="/admin/labs" element={<AdminLabsPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route
        element={
          <ProtectedRoute allowedRoles={[ROLES.DOCTOR, ROLES.PATIENT]} />
        }
      >
        <Route
          path="/consultation/:consultationId"
          element={<ConsultationRoomPage />}
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
