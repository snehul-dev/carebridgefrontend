import { apiClient } from './client'

export const ADMIN_ENDPOINTS = {
  pendingDoctors: '/api/Admin/doctors/pending',
  doctorById: (doctorId) => `/api/Admin/doctors/${doctorId}`,
  approveDoctor: (doctorId) => `/api/Admin/doctors/${doctorId}/approve`,
  rejectDoctor: (doctorId) => `/api/Admin/doctors/${doctorId}/reject`,
  pendingLabs: '/api/Admin/labs/pending',
  labById: (labId) => `/api/Admin/labs/${labId}`,
  approveLab: (labId) => `/api/Admin/labs/${labId}/approve`,
  rejectLab: (labId) => `/api/Admin/labs/${labId}/reject`,
  users: '/api/Admin/users',
  activateUser: (userId) => `/api/Admin/users/${userId}/activate`,
  deactivateUser: (userId) => `/api/Admin/users/${userId}/deactivate`,
  dashboard: '/api/admin/dashboard',
  consultations: '/api/admin/consultations',
  labOrderStats: '/api/admin/lab-orders',
  entityCounts: '/api/admin/stats/counts',
  appointmentStats: '/api/admin/appointments/stats',
  appointmentTrends: '/api/admin/appointments/trends',
  popularDoctors: '/api/admin/doctors/popular',
}

export async function getPendingDoctorsRequest() {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.pendingDoctors)
  return data
}

export async function getAdminDoctorByIdRequest(doctorId) {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.doctorById(doctorId))
  return data
}

export async function approveDoctorRequest(doctorId) {
  const { data } = await apiClient.patch(ADMIN_ENDPOINTS.approveDoctor(doctorId))
  return data
}

export async function rejectDoctorRequest(doctorId, payload) {
  const { data } = await apiClient.patch(
    ADMIN_ENDPOINTS.rejectDoctor(doctorId),
    payload,
  )
  return data
}

export async function getPendingLabsRequest() {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.pendingLabs)
  return data
}

export async function getAdminLabByIdRequest(labId) {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.labById(labId))
  return data
}

export async function approveLabRequest(labId) {
  const { data } = await apiClient.patch(ADMIN_ENDPOINTS.approveLab(labId))
  return data
}

export async function rejectLabRequest(labId, payload) {
  const { data } = await apiClient.patch(
    ADMIN_ENDPOINTS.rejectLab(labId),
    payload,
  )
  return data
}

export async function getAdminUsersRequest() {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.users)
  return data
}

export async function activateUserRequest(userId) {
  const { data } = await apiClient.patch(ADMIN_ENDPOINTS.activateUser(userId))
  return data
}

export async function deactivateUserRequest(userId) {
  const { data } = await apiClient.patch(ADMIN_ENDPOINTS.deactivateUser(userId))
  return data
}

export async function getAdminDashboardRequest() {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.dashboard)
  return data
}

export async function getConsultationStatsRequest(params) {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.consultations, {
    params,
  })
  return data
}

export async function getLabOrderStatsRequest(params) {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.labOrderStats, {
    params,
  })
  return data
}

export async function getEntityCountsRequest() {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.entityCounts)
  return data
}

export async function getAppointmentStatsRequest() {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.appointmentStats)
  return data
}

export async function getAppointmentTrendsRequest(params) {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.appointmentTrends, {
    params,
  })
  return data
}

export async function getPopularDoctorsRequest(params) {
  const { data } = await apiClient.get(ADMIN_ENDPOINTS.popularDoctors, {
    params,
  })
  return data
}
