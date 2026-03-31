import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../store/store'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const { login, loading, error, clearError } = useStore()
  const navigate = useNavigate()
  const location = useLocation()

  // Проверяем, есть ли сообщение об успешной регистрации
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message)
      // Очищаем состояние, чтобы сообщение не появлялось при обновлении
      window.history.replaceState({}, document.title)
    }
  }, [location])

  // Очищаем ошибку при размонтировании компонента
  useEffect(() => {
    return () => {
      clearError()
    }
  }, [clearError])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!username || !password) {
      // Показываем ошибку через store
      useStore.setState({ error: '❌ Пожалуйста, заполните все поля' })
      return
    }
    
    const success = await login(username, password)
    if (success) {
      navigate('/')
    }
  }

  const handleInputChange = (field, value) => {
    if (field === 'username') setUsername(value)
    if (field === 'password') setPassword(value)
    clearError()
  }

  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '100px' }}>
      <div className="card">
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Вход в систему</h2>
        
        {successMessage && (
          <div className="success" style={{ marginBottom: '20px' }}>
            {successMessage}
          </div>
        )}
        
        {error && (
          <div className="error" style={{ 
            marginBottom: '20px',
            padding: '12px',
            backgroundColor: '#fed7d7',
            borderLeft: '4px solid #e53e3e',
            borderRadius: '4px'
          }}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label>Имя пользователя</label>
            <input
              type="text"
              value={username}
              onChange={(e) => handleInputChange('username', e.target.value)}
              placeholder="Введите имя пользователя"
              required
              autoComplete="username"
              style={{
                borderColor: error && error.includes('имя') ? '#e53e3e' : '#ddd'
              }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              placeholder="Введите пароль"
              required
              autoComplete="current-password"
              style={{
                borderColor: error && error.includes('пароль') ? '#e53e3e' : '#ddd'
              }}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }} 
            disabled={loading}
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '15px' }}>
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  )
}

export default Login