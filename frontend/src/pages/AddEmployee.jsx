import { useNavigate } from 'react-router-dom'
import { createEmployee } from '../api/employees'
import EmployeeForm from '../components/EmployeeForm'

const EMPTY = {
  first_name: '', last_name: '', email: '', position: '',
  department: '', salary: '', date_of_joining: '',
}

export default function AddEmployee() {
  const navigate = useNavigate()

  const handleSubmit = async (data) => {
    await createEmployee(data)
    navigate('/employees', { state: { message: 'Employee added.' } })
  }

  return (
    <>
      <h1 className="h3 mb-3 text-center">Add employee</h1>
      <EmployeeForm initial={EMPTY} onSubmit={handleSubmit} submitLabel="Add employee" />
    </>
  )
}
