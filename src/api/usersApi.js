import { apiClient } from './client'

export const USER_ENDPOINTS = {
  me: '/api/users/Users/me',
}

export async function getMyProfileRequest() {
  const { data } = await apiClient.get(USER_ENDPOINTS.me)
  return data
}

export async function updateMyProfileRequest(payload) {
  const { data } = await apiClient.put(USER_ENDPOINTS.me, payload)
  return data
}

export async function uploadProfilePictureRequest(file) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post(
    `${USER_ENDPOINTS.me}/profile-picture`,
    formData,
    {
      headers: { 'Content-Type': null },
      timeout: 60000,
    },
  )
  return data
}
