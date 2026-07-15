import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gs_token')
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

async function requestJson(method, url, payload, config) {
  const response = await api.request({
    method,
    url,
    data: payload,
    ...config,
  })
  return response.data
}

export async function fetchJson(url, config) {
  return requestJson('get', url, undefined, config)
}

export async function postJson(url, payload, config) {
  return requestJson('post', url, payload, config)
}

export async function putJson(url, payload, config) {
  return requestJson('put', url, payload, config)
}

export async function patchJson(url, payload, config) {
  return requestJson('patch', url, payload, config)
}

export async function deleteJson(url, config) {
  return requestJson('delete', url, undefined, config)
}

export default api
