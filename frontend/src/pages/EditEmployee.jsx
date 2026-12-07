import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getEmployee, updateEmployee } from '../api/employees'
import { getErrorMessage } from '../api/client'
import EmployeeForm from '../components/EmployeeForm'
import { toInputDate } from '../utils/format'

export default function EditEmployee() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getEmployee(id)
      .then(setEmployee)
      .catch((err) => setError(getErrorMessage(err)))
  }, [id])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!employee) return <p>Loading...</p>

  // Pre-fill the form with the current data
  const initial = {
    first_name: employee.first_name,
    last_name: employee.last_name,
    email: employee.email,
    position: employee.position,
    department: employee.department,
    salary: employee.salary,
    date_of_joining: toInputDate(employee.date_of_joining),
  }

  const handleSubmit = async (data) => {
    await updateEmployee(id, data)
    navigate('/employees', { state: { message: 'Employee updated.' } })
  }

  return (
    <>
      <h1 className="h3 mb-3 text-center">Edit employee</h1>
      <EmployeeForm initial={initial} currentPicture={employee.profile_picture}
        onSubmit={handleSubmit} submitLabel="Save changes" />
    </>
  )
}
