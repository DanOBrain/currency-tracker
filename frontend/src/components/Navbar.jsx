import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/store'

function Navbar() {
  const { user, logout } = useStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Курсы валют
        </Link>
        <div className="navbar-links">
          <Link to="/">Курсы валют</Link>
          <Link to="/favorites">Избранное</Link>
          <Link to="/profile">Профиль</Link>
          {user && <span style={{ color: '#667eea' }}>{user.username}</span>}
          <button onClick={handleLogout} className="btn btn-outline">
            Выйти
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar