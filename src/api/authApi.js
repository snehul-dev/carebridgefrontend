import { apiClient } from './client'

export const AUTH_ENDPOINTS = {
  login: '/api/Auth/Login',
  registerPatient: '/api/Auth/Register/Patient',
  registerDoctor: '/api/Auth/Register/Doctor',
  registerLab: '/api/Auth/Register/Lab',
  refresh: '/api/Auth/refresh',
  logout: '/api/Auth/logout',
}

export async function loginRequest(payload) {
  const { data } = await apiClient.post(AUTH_ENDPOINTS.login, payload)
  return data
}

export async function registerPatientRequest(payload) {
  const { data } = await apiClient.post(AUTH_ENDPOINTS.registerPatient, payload)
  return data
}

export async function registerDoctorRequest(payload) {
  const { data } = await apiClient.post(AUTH_ENDPOINTS.registerDoctor, payload)
  return data
}

export async function registerLabRequest(payload) {
  const { data } = await apiClient.post(AUTH_ENDPOINTS.registerLab, payload)
  return data
}
