import axios from 'axios'
import { useStore } from '../store/store'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
})

api.interceptors.request.use((config) => {
  const token = useStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout')
    }
    
    if (error.response?.status === 401) {
      // Только если не на странице логина
      if (!window.location.pathname.includes('/login')) {
        useStore.getState().logout()
        window.location.href = '/login'
      }
    }
    
    // Форматируем ошибку для отображения
    if (error.response?.data?.detail) {
      error.message = error.response.data.detail
    }
    
    return Promise.reject(error)
  }
)

export default api