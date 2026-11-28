import { apiClient } from './client'
import { filenameFromDisposition } from '../utils/download'
import { normalizeBlobError } from '../utils/apiError'

export const PRESCRIPTION_ENDPOINTS = {
  create: '/api/care/Prescriptions',

  byId: (prescriptionId) =>
    `/api/care/Prescriptions/${prescriptionId}`,

  my: '/api/care/Prescriptions/my',

  doctorMy: '/api/care/Prescriptions/doctor/my',

  byConsultation: (consultationId) =>
    `/api/care/Prescriptions/consultation/${consultationId}`,

  pdf: (prescriptionId) =>
    `/api/care/Prescriptions/${prescriptionId}/pdf`,

  generatePdf: (prescriptionId) =>
    `/api/care/Prescriptions/${prescriptionId}/pdf`,
}

export async function createPrescriptionRequest(payload) {
  const { data } = await apiClient.post(PRESCRIPTION_ENDPOINTS.create, payload)
  return data
}

export async function getMyPrescriptionsRequest() {
  const { data } = await apiClient.get(PRESCRIPTION_ENDPOINTS.my)
  return data
}

export async function getDoctorPrescriptionsRequest() {
  const { data } = await apiClient.get(PRESCRIPTION_ENDPOINTS.doctorMy)
  return data
}

export async function getPrescriptionByIdRequest(prescriptionId) {
  const { data } = await apiClient.get(
    PRESCRIPTION_ENDPOINTS.byId(prescriptionId),
  )
  return data
}

export async function getPrescriptionByConsultationRequest(consultationId) {
  const { data } = await apiClient.get(
    PRESCRIPTION_ENDPOINTS.byConsultation(consultationId),
  )
  return data
}

export async function generatePrescriptionPdfRequest(prescriptionId) {
  const { data } = await apiClient.post(
    PRESCRIPTION_ENDPOINTS.generatePdf(prescriptionId),
  )
  return data
}

export async function downloadPrescriptionPdfRequest(prescriptionId) {
  try {
    const response = await apiClient.get(
      PRESCRIPTION_ENDPOINTS.pdf(prescriptionId),
      { responseType: 'blob' },
    )

    return {
      blob: response.data,
      filename: filenameFromDisposition(
        response.headers?.['content-disposition'],
        `prescription-${prescriptionId}.pdf`,
      ),
    }
  } catch (error) {
    throw await normalizeBlobError(error)
  }
}
