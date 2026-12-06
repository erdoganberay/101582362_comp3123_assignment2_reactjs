import api from './client'

export const login = (credentials) =>
  api.post('/api/v1/user/login', credentials).then((res) => res.data.data)

export const signup = (data) =>
  api.post('/api/v1/user/signup', data).then((res) => res.data.data.user)
