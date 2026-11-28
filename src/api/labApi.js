import { apiClient } from './client'
import { filenameFromDisposition } from '../utils/download'
import { normalizeBlobError } from '../utils/apiError'

export const LAB_ENDPOINTS = {
  // CareService - Lab Orders
  orders: '/api/care/lab-orders',
  myOrders: '/api/care/lab-orders/my',
  patientMyOrders: '/api/care/lab-orders/patient/my',
  labMyOrders: '/api/care/lab-orders/lab/my',

  orderById: (orderId) =>
    `/api/care/lab-orders/${orderId}`,

  requestLab: (orderId) =>
    `/api/care/lab-orders/${orderId}/lab-request`,

  acceptOrder: (orderId) =>
    `/api/care/lab-orders/${orderId}/accept`,

  rejectOrder: (orderId) =>
    `/api/care/lab-orders/${orderId}/reject`,

  sampleCollected: (orderId) =>
    `/api/care/lab-orders/${orderId}/sample-collected`,

  inProgress: (orderId) =>
    `/api/care/lab-orders/${orderId}/in-progress`,

  submitResults: (orderId) =>
    `/api/care/lab-orders/${orderId}/results`,

  // CareService - Lab Results
  myResults: '/api/care/lab-results/my',

  resultsByOrder: (labOrderId) =>
    `/api/care/lab-results/order/${labOrderId}`,

  doctorMyResults: '/api/care/lab-results/doctor/my',

  labResultsHistory: '/api/care/lab-results/lab/my',

  reportUpload: (id) =>
    `/api/care/lab-results/${id}/upload`,

  resultDownload: (resultId) =>
    `/api/care/lab-results/${resultId}/download`,

  // UserService - Labs
  labs: '/api/users/Labs',

  labById: (labId) =>
    `/api/users/Labs/${labId}`,

  labVerification: (labId) =>
    `/api/users/Labs/${labId}/verification`,
}

export async function createLabOrderRequest(payload) {
  const { data } = await apiClient.post(LAB_ENDPOINTS.orders, payload)
  return data
}

export async function getMyLabOrdersRequest() {
  const { data } = await apiClient.get(LAB_ENDPOINTS.myOrders)
  return data
}

export async function getPatientLabOrdersRequest() {
  const { data } = await apiClient.get(LAB_ENDPOINTS.patientMyOrders)
  return data
}

export async function getLabLabOrdersRequest() {
  const { data } = await apiClient.get(LAB_ENDPOINTS.labMyOrders)
  return data
}

export async function getLabOrderByIdRequest(orderId) {
  const { data } = await apiClient.get(LAB_ENDPOINTS.orderById(orderId))
  return data
}

export async function requestLabForOrderRequest(orderId, payload) {
  const { data } = await apiClient.post(
    LAB_ENDPOINTS.requestLab(orderId),
    payload,
  )
  return data
}

export async function acceptLabOrderRequest(orderId) {
  const { data } = await apiClient.patch(LAB_ENDPOINTS.acceptOrder(orderId))
  return data
}

export async function rejectLabOrderRequest(orderId) {
  const { data } = await apiClient.patch(LAB_ENDPOINTS.rejectOrder(orderId))
  return data
}

export async function markSampleCollectedRequest(orderId) {
  const { data } = await apiClient.patch(
    LAB_ENDPOINTS.sampleCollected(orderId),
  )
  return data
}

export async function markLabOrderInProgressRequest(orderId) {
  const { data } = await apiClient.patch(LAB_ENDPOINTS.inProgress(orderId))
  return data
}

export async function submitLabResultsRequest(orderId, payload) {
  const { data } = await apiClient.post(
    LAB_ENDPOINTS.submitResults(orderId),
    payload,
  )
  return data
}

export async function getMyLabResultsRequest() {
  const { data } = await apiClient.get(LAB_ENDPOINTS.myResults)
  return data
}

export async function getLabResultsByOrderRequest(labOrderId) {
  const { data } = await apiClient.get(LAB_ENDPOINTS.resultsByOrder(labOrderId))
  return data
}

export async function getDoctorLabResultsRequest() {
  const { data } = await apiClient.get(LAB_ENDPOINTS.doctorMyResults)
  return data
}

export async function getLabResultsHistoryRequest(params = {}) {
  const { data } = await apiClient.get(LAB_ENDPOINTS.labResultsHistory, {
    params: {
      username: params.username?.trim() || undefined,
      testName: params.testName?.trim() || undefined,
    },
  })
  return data
}

export async function uploadLabReportRequest(id, file) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post(LAB_ENDPOINTS.reportUpload(id), formData, {
    headers: { 'Content-Type': null },
    timeout: 60000,
  })
  return data
}

export async function downloadLabResultPdfRequest(resultId) {
  try {
    const response = await apiClient.get(
      LAB_ENDPOINTS.resultDownload(resultId),
      { responseType: 'blob' },
    )

    return {
      blob: response.data,
      filename: filenameFromDisposition(
        response.headers?.['content-disposition'],
        `lab-result-${resultId}.pdf`,
      ),
    }
  } catch (error) {
    throw await normalizeBlobError(error)
  }
}

export async function searchLabsRequest() {
  const { data } = await apiClient.get(LAB_ENDPOINTS.labs)
  return data
}

export async function getLabByIdRequest(labId) {
  const { data } = await apiClient.get(LAB_ENDPOINTS.labById(labId))
  return data
}

export async function getLabVerificationRequest(labId) {
  const { data } = await apiClient.get(LAB_ENDPOINTS.labVerification(labId))
  return data
}
