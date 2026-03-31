import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

export const useStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      currencies: [],
      favorites: [],
      loading: false,
      error: null,

      setToken: (token) => set({ token }),
      
      setUser: (user) => set({ user }),
      
      setError: (error) => set({ error }),
      
      clearError: () => set({ error: null }),
      
      login: async (username, password) => {
        set({ loading: true, error: null })
        try {
          const formData = new FormData()
          formData.append('username', username)
          formData.append('password', password)
          const response = await api.post('/auth/login', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
          const { access_token } = response.data
          set({ token: access_token, loading: false, error: null })
          await get().fetchUser()
          await get().fetchFavorites()
          return true
        } catch (error) {
          let errorMessage = 'Ошибка при входе в систему'
          
          // Обработка различных типов ошибок
          if (error.response) {
            const status = error.response.status
            const detail = error.response.data?.detail
            
            if (status === 401) {
              errorMessage = 'Неверное имя пользователя или пароль'
            } else if (status === 400) {
              errorMessage = detail || 'Неверный запрос. Проверьте введенные данные'
            } else if (status === 404) {
              errorMessage = 'Пользователь не найден'
            } else if (status === 500) {
              errorMessage = 'Ошибка сервера. Пожалуйста, попробуйте позже'
            } else if (detail) {
              errorMessage = `${detail}`
            }
          } else if (error.request) {
            errorMessage = 'Нет соединения с сервером. Проверьте, запущен ли бэкенд'
          } else {
            errorMessage = `${error.message || 'Неизвестная ошибка'}`
          }
          
          set({ error: errorMessage, loading: false })
          return false
        }
      },
      
      register: async (userData) => {
        set({ loading: true, error: null })
        try {
          await api.post('/auth/register', userData)
          set({ loading: false, error: null })
          return true
        } catch (error) {
          let errorMessage = 'Ошибка при регистрации'
          
          if (error.response) {
            const status = error.response.status
            const detail = error.response.data?.detail
            
            if (status === 400) {
              if (detail && detail.includes('username')) {
                errorMessage = 'Имя пользователя уже занято'
              } else if (detail && detail.includes('email')) {
                errorMessage = 'Этот email уже зарегистрирован'
              } else {
                errorMessage = detail || 'Неверные данные для регистрации'
              }
            } else if (status === 422) {
              errorMessage = 'Проверьте правильность заполнения всех полей'
            } else if (detail) {
              errorMessage = `${detail}`
            }
          } else if (error.request) {
            errorMessage = 'Нет соединения с сервером. Проверьте, запущен ли бэкенд'
          } else {
            errorMessage = `${error.message || 'Неизвестная ошибка'}`
          }
          
          set({ error: errorMessage, loading: false })
          return false
        }
      },
      
      logout: () => {
        set({ token: null, user: null, currencies: [], favorites: [], error: null })
      },
      
      fetchUser: async () => {
        try {
          const response = await api.get('/auth/me')
          set({ user: response.data })
        } catch (error) {
          console.error('Failed to fetch user:', error)
        }
      },
      
      fetchCurrencies: async (search = '') => {
        set({ loading: true })
        try {
          const response = await api.get('/currencies/', {
            params: { limit: 100, search: search || undefined }
          })
          set({ currencies: response.data, loading: false, error: null })
        } catch (error) {
          console.error('Failed to fetch currencies:', error)
          set({ error: 'Не удалось загрузить курсы валют', loading: false })
        }
      },
      
      fetchFavorites: async () => {
        try {
          const response = await api.get('/favorites/')
          set({ favorites: response.data })
        } catch (error) {
          console.error('Failed to fetch favorites:', error)
        }
      },
      
      addFavorite: async (currencyCode) => {
        try {
          await api.post('/favorites/', { currency_code: currencyCode })
          await get().fetchFavorites()
        } catch (error) {
          console.error('Failed to add favorite:', error)
        }
      },
      
      removeFavorite: async (currencyCode) => {
        try {
          await api.delete(`/favorites/${currencyCode}`)
          await get().fetchFavorites()
        } catch (error) {
          console.error('Failed to remove favorite:', error)
        }
      },
      
      isFavorite: (currencyCode) => {
        return get().favorites.some(f => f.currency_code === currencyCode)
      }
    }),
    {
      name: 'currency-tracker-storage',
      partialize: (state) => ({ token: state.token, user: state.user })
    }
  )
)