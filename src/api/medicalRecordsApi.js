import { apiClient } from './client'

export const MEDICAL_RECORD_ENDPOINTS = {
  create: '/api/care/MedicalRecords',
  byId: (recordId) => `/api/care/MedicalRecords/${recordId}`,
  byPatient: (patientId) => `/api/care/MedicalRecords/Patient/${patientId}`,
}

export async function createMedicalRecordRequest(payload) {
  const { data } = await apiClient.post(
    MEDICAL_RECORD_ENDPOINTS.create,
    payload,
  )
  return data
}

export async function getPatientMedicalRecordsRequest(patientId) {
  const { data } = await apiClient.get(
    MEDICAL_RECORD_ENDPOINTS.byPatient(patientId),
  )
  return data
}

export async function getMedicalRecordByIdRequest(recordId) {
  const { data } = await apiClient.get(MEDICAL_RECORD_ENDPOINTS.byId(recordId))
  return data
}
