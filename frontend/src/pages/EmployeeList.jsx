import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { deleteEmployee, listEmployees, searchEmployees } from '../api/employees'
import { getErrorMessage } from '../api/client'
import Avatar from '../components/Avatar'

export default function EmployeeList() {
  const location = useLocation()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState(location.state?.message || '')
  const [search, setSearch] = useState({ department: '', position: '' })

  // No params: full list. With params: backend search API.
  const load = async (params = {}) => {
    setLoading(true)
    setError('')
    try {
      const hasSearch = Object.keys(params).length > 0
      setEmployees(hasSearch ? await searchEmployees(params) : await listEmployees())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = {}
    if (search.department.trim()) params.department = search.department.trim()
    if (search.position.trim()) params.position = search.position.trim()
    load(params)
  }

  const clearSearch = () => {
    setSearch({ department: '', position: '' })
    load()
  }

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete ${emp.first_name} ${emp.last_name}?`)) return
    try {
      await deleteEmployee(emp._id)
      setEmployees(employees.filter((e) => e._id !== emp._id))
      setMessage('Employee deleted.')
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Employees</h1>
        <Link className="btn btn-primary" to="/employees/add">Add employee</Link>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="row g-2 align-items-end mb-3" onSubmit={handleSearch}>
        <div className="col-md-4">
          <label htmlFor="department" className="form-label">Department</label>
          <input id="department" className="form-control" value={search.department}
            onChange={(e) => setSearch({ ...search, department: e.target.value })} />
        </div>
        <div className="col-md-4">
          <label htmlFor="position" className="form-label">Position</label>
          <input id="position" className="form-control" value={search.position}
            onChange={(e) => setSearch({ ...search, position: e.target.value })} />
        </div>
        <div className="col-md-4 d-flex gap-2">
          <button type="submit" className="btn btn-secondary">Search</button>
          <button type="button" className="btn btn-outline-secondary" onClick={clearSearch}>Clear</button>
        </div>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : employees.length === 0 ? (
        <p className="text-secondary">No employees found.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Position</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td><Avatar filename={emp.profile_picture} alt={emp.first_name} /></td>
                  <td>{emp.first_name} {emp.last_name}</td>
                  <td>{emp.position}</td>
                  <td>{emp.department}</td>
                  <td className="text-nowrap">
                    <Link className="btn btn-sm btn-outline-secondary me-1" to={`/employees/${emp._id}`}>View</Link>
                    <Link className="btn btn-sm btn-outline-primary me-1" to={`/employees/${emp._id}/edit`}>Edit</Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(emp)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
