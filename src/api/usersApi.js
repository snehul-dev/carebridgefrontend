import { apiClient } from './client'

export const USER_ENDPOINTS = {
  me: '/api/Users/me',
}

export async function getMyProfileRequest() {
  const { data } = await apiClient.get(USER_ENDPOINTS.me)
  return data
}
