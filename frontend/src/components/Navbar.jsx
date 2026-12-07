import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="navbar navbar-dark bg-dark">
      <div className="container flex-wrap gap-2">
        <Link className="navbar-brand" to={isLoggedIn ? '/employees' : '/login'}>
          Employee Manager
        </Link>

        <div className="d-flex flex-wrap align-items-center gap-2">
          {isLoggedIn ? (
            <>
              <NavLink className="nav-link text-light" to="/employees" end>Employees</NavLink>
              <span className="text-secondary small">Signed in as {user?.username}</span>
              <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink className="nav-link text-light" to="/login">Login</NavLink>
              <NavLink className="btn btn-light btn-sm" to="/signup">Sign up</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
