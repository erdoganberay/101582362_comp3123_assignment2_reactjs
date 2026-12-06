import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('/user/login')
    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.replace('/login?expired=1')
    }
    return Promise.reject(error)
  }
)

export function getErrorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Please try again later.'
  return error.response.data?.message || 'Something went wrong'
}

// Turns the backend's [{ field, message }] list into { field: message }
export function getFieldErrors(error) {
  const list = error.response?.data?.errors || []
  return Object.fromEntries(list.map((e) => [e.field, e.message]))
}

export default api
