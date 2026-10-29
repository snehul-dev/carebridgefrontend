import { apiClient } from './client'

export const APPOINTMENT_ENDPOINTS = {
  availability: (doctorUserId) =>
    `/api/appointments/doctors/${doctorUserId}/availability`,
  book: '/api/appointments',
  my: '/api/appointments/my',
  doctorMy: '/api/appointments/doctor/my',
  cancel: (appointmentId) => `/api/appointments/${appointmentId}/cancel`,
  reschedule: (appointmentId) =>
    `/api/appointments/${appointmentId}/reschedule`,
  confirm: (appointmentId) => `/api/appointments/${appointmentId}/confirm`,
  reject: (appointmentId) => `/api/appointments/${appointmentId}/reject`,
}

export async function getAvailabilityRequest(doctorUserId, date) {
  const { data } = await apiClient.get(
    APPOINTMENT_ENDPOINTS.availability(doctorUserId),
    { params: { date } },
  )
  return data
}

export async function bookAppointmentRequest(payload) {
  const { data } = await apiClient.post(APPOINTMENT_ENDPOINTS.book, payload)
  return data
}

export async function getMyAppointmentsRequest() {
  const { data } = await apiClient.get(APPOINTMENT_ENDPOINTS.my)
  return data
}

export async function getDoctorAppointmentsRequest() {
  const { data } = await apiClient.get(APPOINTMENT_ENDPOINTS.doctorMy)
  return data
}

export async function cancelAppointmentRequest(appointmentId) {
  const { data } = await apiClient.post(
    APPOINTMENT_ENDPOINTS.cancel(appointmentId),
  )
  return data
}

export async function rescheduleAppointmentRequest(appointmentId, payload) {
  const { data } = await apiClient.patch(
    APPOINTMENT_ENDPOINTS.reschedule(appointmentId),
    payload,
  )
  return data
}

export async function confirmAppointmentRequest(appointmentId) {
  const { data } = await apiClient.post(
    APPOINTMENT_ENDPOINTS.confirm(appointmentId),
  )
  return data
}

export async function rejectAppointmentRequest(appointmentId) {
  const { data } = await apiClient.post(
    APPOINTMENT_ENDPOINTS.reject(appointmentId),
  )
  return data
}
