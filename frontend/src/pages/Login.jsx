import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { login } from '../api/auth'
import { getErrorMessage, getFieldErrors } from '../api/client'
import { useAuth } from '../context/AuthContext'
import TextField from '../components/TextField'
import { validateLogin } from '../utils/validation'

export default function Login() {
  const { saveSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [form, setForm] = useState({ identifier: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  // Set by the Axios 401 interceptor, or by the signup page
  const notice = searchParams.get('expired')
    ? 'Your session has expired. Please log in again.'
    : location.state?.message

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const found = validateLogin(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // One input for both: "@" means email, otherwise username
    const id = form.identifier.trim()
    const credentials = id.includes('@')
      ? { email: id, password: form.password }
      : { username: id, password: form.password }

    setLoading(true)
    try {
      const { token, user } = await login(credentials)
      saveSession(token, user)
      navigate('/employees', { replace: true })
    } catch (err) {
      setServerError(getErrorMessage(err)) // 401 invalid credentials, 429 rate limit, network
      const fields = getFieldErrors(err)
      setErrors({ identifier: fields.email || fields.username, password: fields.password })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-sm-10 col-md-6 col-lg-4">
        <h1 className="h3 mb-3">Log in</h1>

        {notice && <div className="alert alert-info">{notice}</div>}
        {serverError && <div className="alert alert-danger" role="alert">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <TextField label="Username or email" name="identifier" value={form.identifier}
            onChange={handleChange} error={errors.identifier} autoComplete="username" />
          <TextField label="Password" name="password" type="password" value={form.password}
            onChange={handleChange} error={errors.password} autoComplete="current-password" />

          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-3 text-center">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  )
}
