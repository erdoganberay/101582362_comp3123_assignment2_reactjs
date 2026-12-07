import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '../api/auth'
import { getErrorMessage, getFieldErrors } from '../api/client'
import TextField from '../components/TextField'
import { validateSignup } from '../utils/validation'

export default function Signup() {
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const found = validateSignup(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setLoading(true)
    try {
      await signup({ ...form, username: form.username.trim(), email: form.email.trim() })
      navigate('/login', { state: { message: 'Account created. You can log in now.' } })
    } catch (err) {
      setServerError(getErrorMessage(err)) // 409 already exists, 400 validation, 429
      setErrors(getFieldErrors(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-sm-10 col-md-6 col-lg-4">
        <h1 className="h3 mb-3">Create an account</h1>

        {serverError && <div className="alert alert-danger" role="alert">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <TextField label="Username" name="username" value={form.username}
            onChange={handleChange} error={errors.username} autoComplete="username" />
          <TextField label="Email" name="email" type="email" value={form.email}
            onChange={handleChange} error={errors.email} autoComplete="email" />
          <TextField label="Password" name="password" type="password" value={form.password}
            onChange={handleChange} error={errors.password} autoComplete="new-password" />
          <p className="form-text mt-n2 mb-3">
            8-72 characters with an uppercase letter, a lowercase letter and a number.
          </p>

          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="mt-3 text-center">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}
