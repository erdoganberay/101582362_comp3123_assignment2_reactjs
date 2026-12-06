import api from './client'

const BASE = '/api/v1/emp/employees'

export const listEmployees = () =>
  api.get(BASE).then((res) => res.data.data.employees)

export const searchEmployees = (params) =>
  api.get(`${BASE}/search`, { params }).then((res) => res.data.data.employees)

export const getEmployee = (id) =>
  api.get(`${BASE}/${id}`).then((res) => res.data.data.employee)

export const createEmployee = (formData) =>
  api.post(BASE, formData).then((res) => res.data.data.employee)

export const updateEmployee = (id, formData) =>
  api.put(`${BASE}/${id}`, formData).then((res) => res.data.data.employee)

export const deleteEmployee = (id) =>
  api.delete(BASE, { params: { eid: id } })

export const pictureUrl = (filename) =>
  filename ? `${import.meta.env.VITE_API_URL}/uploads/${filename}` : null
