import { useEffect, useState } from 'react'
import api, { getErrorMessage } from './api/client'

export default function App() {
  const [health, setHealth] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/health')
      .then((res) => setHealth(res.data))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  return (
    <div className="container py-5">
      <h1 className="h3">Frontend → Backend check</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {health && <pre className="bg-light p-3">{JSON.stringify(health, null, 2)}</pre>}
    </div>
  )
}
