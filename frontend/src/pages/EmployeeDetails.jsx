import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getEmployee } from '../api/employees'
import { getErrorMessage } from '../api/client'
import Avatar from '../components/Avatar'
import { formatDate, formatSalary } from '../utils/format'

export default function EmployeeDetails() {
  const { id } = useParams()
  const [employee, setEmployee] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getEmployee(id)
      .then(setEmployee)
      .catch((err) => setError(getErrorMessage(err)))
  }, [id])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!employee) return <p>Loading...</p>

  return (
    <div className="card mx-auto" style={{ maxWidth: 500 }}>
      <div className="card-body">
        <Avatar filename={employee.profile_picture} alt={employee.first_name} size={96} />
        <h1 className="h4 mt-3">{employee.first_name} {employee.last_name}</h1>
        <p><strong>Email:</strong> {employee.email}</p>
        <p><strong>Position:</strong> {employee.position}</p>
        <p><strong>Department:</strong> {employee.department}</p>
        <p><strong>Salary:</strong> {formatSalary(employee.salary)}</p>
        <p><strong>Date of joining:</strong> {formatDate(employee.date_of_joining)}</p>
        <Link className="btn btn-outline-secondary" to="/employees">Back</Link>
      </div>
    </div>
  )
}
