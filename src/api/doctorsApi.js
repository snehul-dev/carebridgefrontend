import { apiClient } from './client'

export const DOCTOR_ENDPOINTS = {
  search: '/api/Doctors',
  byId: (doctorProfileId) => `/api/Doctors/${doctorProfileId}`,
}

export async function searchDoctorsRequest(params) {
  const { data } = await apiClient.get(DOCTOR_ENDPOINTS.search, { params })
  return data
}

export async function getDoctorByIdRequest(doctorProfileId) {
  const { data } = await apiClient.get(DOCTOR_ENDPOINTS.byId(doctorProfileId))
  return data
}
