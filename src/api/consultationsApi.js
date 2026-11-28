import { apiClient } from './client'

export const CONSULTATION_ENDPOINTS = {
  create: '/api/care/Consultation',
  byId: (consultationId) => `/api/care/Consultation/${consultationId}`,
  start: (consultationId) => `/api/care/Consultation/${consultationId}/start`,
  complete: (consultationId) => `/api/care/Consultation/${consultationId}/complete`,
  my: '/api/care/Consultation/my',
  patient: (patientId) => `/api/care/Consultation/patient/${patientId}`,
}

export async function createConsultationRequest(payload) {
  const { data } = await apiClient.post(CONSULTATION_ENDPOINTS.create, payload)
  return data
}

export async function getConsultationByIdRequest(consultationId) {
  const { data } = await apiClient.get(
    CONSULTATION_ENDPOINTS.byId(consultationId),
  )
  return data
}

export async function startConsultationRequest(consultationId) {
  const { data } = await apiClient.patch(
    CONSULTATION_ENDPOINTS.start(consultationId),
  )
  return data
}

export async function completeConsultationRequest(consultationId) {
  const { data } = await apiClient.patch(
    CONSULTATION_ENDPOINTS.complete(consultationId),
  )
  return data
}

export async function getMyConsultationsRequest() {
  const { data } = await apiClient.get(CONSULTATION_ENDPOINTS.my)
  return data
}

export async function getPatientConsultationsRequest(patientId) {
  const { data } = await apiClient.get(CONSULTATION_ENDPOINTS.patient(patientId))
  return data
}
