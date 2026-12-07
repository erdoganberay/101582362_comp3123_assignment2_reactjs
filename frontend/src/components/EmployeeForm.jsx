// Shared form for Add and Edit. Sends multipart/form-data (FormData)
// so the profile picture can be uploaded together with the fields.
import { useState } from 'react'
import { getErrorMessage, getFieldErrors } from '../api/client'
import TextField from './TextField'
import Avatar from './Avatar'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 5 * 1024 * 1024 

export default function EmployeeForm({ initial, currentPicture, onSubmit, submitLabel }) {
  const [form, setForm] = useState(initial)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Check type and size on the client, then show a preview
  const handleFile = (e) => {
    const chosen = e.target.files[0]
    setFile(null)
    setPreview(null)
    setErrors({ ...errors, profile_picture: '' })
    if (!chosen) return

    if (!ALLOWED_TYPES.includes(chosen.type)) {
      setErrors({ ...errors, profile_picture: 'Only JPG, PNG or WEBP images are allowed' })
      e.target.value = ''
      return
    }
    if (chosen.size > MAX_SIZE) {
      setErrors({ ...errors, profile_picture: 'Image must be  5 MB or smaller' })
      e.target.value = ''
      return
    }

    setFile(chosen)
    setPreview(URL.createObjectURL(chosen))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    setErrors({})

    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => data.append(key, value))
    if (file) data.append('profile_picture', file)

    setSaving(true)
    try {
      await onSubmit(data)
    } catch (err) {
      setServerError(getErrorMessage(err))
      setErrors(getFieldErrors(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto" style={{ maxWidth: 600 }}>
      {serverError && <div className="alert alert-danger">{serverError}</div>}

      <div className="row">
        <div className="col-md-6">
          <TextField label="First name" name="first_name" value={form.first_name}
            onChange={handleChange} error={errors.first_name} required />
        </div>
        <div className="col-md-6">
          <TextField label="Last name" name="last_name" value={form.last_name}
            onChange={handleChange} error={errors.last_name} required />
        </div>
      </div>

      <TextField label="Email" name="email" type="email" value={form.email}
        onChange={handleChange} error={errors.email} required />

      <div className="row">
        <div className="col-md-6">
          <TextField label="Position" name="position" value={form.position}
            onChange={handleChange} error={errors.position} required />
        </div>
        <div className="col-md-6">
          <TextField label="Department" name="department" value={form.department}
            onChange={handleChange} error={errors.department} required />
        </div>
      </div>

      <div className="row">
        <div className="col-md-6">
          <TextField label="Salary" name="salary" type="number" min="0.01" step="0.01"
            value={form.salary} onChange={handleChange} error={errors.salary} required />
        </div>
        <div className="col-md-6">
          <TextField label="Date of joining" name="date_of_joining" type="date"
            value={form.date_of_joining} onChange={handleChange} error={errors.date_of_joining} required />
        </div>
      </div>

      <div className="mb-3">
        <label htmlFor="profile_picture" className="form-label">Profile picture (JPG, PNG or WEBP, max 5 MB)</label>
        <div className="d-flex align-items-center gap-3">
          {preview ? (
            <img src={preview} alt="Preview" width={96} height={96} className="rounded-circle object-fit-cover" />
          ) : (
            <Avatar filename={currentPicture} alt="Current picture" size={96} />
          )}
          <input id="profile_picture" type="file" accept="image/jpeg,image/png,image/webp"
            className={`form-control ${errors.profile_picture ? 'is-invalid' : ''}`} onChange={handleFile} />
        </div>
        {errors.profile_picture && <div className="text-danger small mt-1">{errors.profile_picture}</div>}
      </div>

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}
