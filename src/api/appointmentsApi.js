import { apiClient } from './client'

export const APPOINTMENT_ENDPOINTS = {
  // Appointment management
  availability: (doctorUserId) =>
    `/api/appointments/doctors/${doctorUserId}/availability`,
  book: '/api/appointments',
  my: '/api/appointments/my',
  doctorMy: '/api/appointments/doctor/my',
  doctorToday: '/api/appointments/doctor/today',
  cancel: (appointmentId) =>
    `/api/appointments/${appointmentId}/cancel`,
  reschedule: (appointmentId) =>
    `/api/appointments/${appointmentId}/reschedule`,
  confirm: (appointmentId) =>
    `/api/appointments/${appointmentId}/confirm`,
  reject: (appointmentId) =>
    `/api/appointments/${appointmentId}/reject`,

  // Doctor availability management
  doctorSchedule: '/api/appointments/Doctors/availability/week',
  availabilityById: (availabilityId) =>
    `/api/appointments/Doctors/availability/${availabilityId}`,

  // Doctor leave management
  doctorLeave: '/api/appointments/doctors/unavailable',
  doctorLeaveById: (leaveId) =>
    `/api/appointments/doctors/unavailable/${leaveId}`,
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

export async function getDoctorTodayAppointmentsRequest() {
  const { data } = await apiClient.get(APPOINTMENT_ENDPOINTS.doctorToday)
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

export async function getWeeklyScheduleRequest() {
  const { data } = await apiClient.get(APPOINTMENT_ENDPOINTS.doctorSchedule)
  return data
}

export async function addAvailabilityRequest(slots) {
  const { data } = await apiClient.post(
    APPOINTMENT_ENDPOINTS.doctorSchedule,
    slots,
  )
  return data
}

export async function updateAvailabilityRequest(availabilityId, slot) {
  const { data } = await apiClient.put(
    APPOINTMENT_ENDPOINTS.availabilityById(availabilityId),
    slot,
  )
  return data
}

export async function deleteAvailabilityRequest(availabilityId) {
  const { data } = await apiClient.delete(
    APPOINTMENT_ENDPOINTS.availabilityById(availabilityId),
  )
  return data
}

export async function getMyLeavesRequest() {
  const { data } = await apiClient.get(APPOINTMENT_ENDPOINTS.doctorLeave)
  return data
}

export async function createLeaveRequest(payload) {
  const { data } = await apiClient.post(
    APPOINTMENT_ENDPOINTS.doctorLeave,
    payload,
  )
  return data
}

export async function deleteLeaveRequest(leaveId) {
  const { data } = await apiClient.delete(
    APPOINTMENT_ENDPOINTS.doctorLeaveById(leaveId),
  )
  return data
}
