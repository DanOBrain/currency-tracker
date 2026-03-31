import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/store'

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  })
  const [validationErrors, setValidationErrors] = useState({})
  const { register, loading, error, clearError } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    return () => {
      clearError()
    }
  }, [clearError])

  const validateForm = () => {
    const errors = {}
    
    if (!formData.username.trim()) {
      errors.username = 'Имя пользователя обязательно'
    } else if (formData.username.length < 3) {
      errors.username = 'Имя пользователя должно содержать минимум 3 символа'
    } else if (formData.username.length > 50) {
      errors.username = 'Имя пользователя не должно превышать 50 символов'
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email обязателен'
    } else {
      const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        errors.email = 'Введите корректный email адрес (например, name@domain.ru)'
      }
    }
    
    if (!formData.password) {
      errors.password = 'Пароль обязателен'
    } else if (formData.password.length < 6) {
      errors.password = 'Пароль должен содержать минимум 6 символов'
    }
    
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    
    if (!validateForm()) {
      return
    }
    
    const success = await register(formData)
    if (success) {
      navigate('/login', { state: { message: 'Регистрация успешна! Теперь вы можете войти в систему.' } })
    }
  }

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value })
    setValidationErrors({ ...validationErrors, [field]: '' })
    clearError()
  }

  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '100px' }}>
      <div className="card">
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Регистрация</h2>
        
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
            <label>Имя пользователя *</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => handleInputChange('username', e.target.value)}
              placeholder="Введите имя пользователя (минимум 3 символа)"
              required
              style={{
                borderColor: validationErrors.username ? '#e53e3e' : '#ddd'
              }}
            />
            {validationErrors.username && (
              <small style={{ color: '#e53e3e', display: 'block', marginTop: '5px' }}>
                {validationErrors.username}
              </small>
            )}
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <label>Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="example@mail.ru"
              required
              style={{
                borderColor: validationErrors.email ? '#e53e3e' : '#ddd'
              }}
            />
            {validationErrors.email && (
              <small style={{ color: '#e53e3e', display: 'block', marginTop: '5px' }}>
                {validationErrors.email}
              </small>
            )}
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label>Пароль *</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              placeholder="Минимум 6 символов"
              required
              style={{
                borderColor: validationErrors.password ? '#e53e3e' : '#ddd'
              }}
            />
            {validationErrors.password && (
              <small style={{ color: '#e53e3e', display: 'block', marginTop: '5px' }}>
                {validationErrors.password}
              </small>
            )}
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }} 
            disabled={loading}
          >
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '15px' }}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  )
}

export default Register