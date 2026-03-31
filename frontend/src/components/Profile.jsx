import React, { useState } from 'react'
import { useStore } from '../store/store'
import api from '../services/api'

function Profile() {
  const { user, setUser, logout } = useStore()
  const [formData, setFormData] = useState({
    email: user?.email || '',
    current_password: '',
    new_password: ''
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    
    try {
      const response = await api.put('/users/me', formData)
      setUser(response.data)
      setMessage('Профиль успешно обновлен!')
      setFormData({ ...formData, current_password: '', new_password: '' })
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка обновления профиля')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!confirm('Вы уверены, что хотите удалить аккаунт? Это действие нельзя отменить.')) {
      return
    }
    
    try {
      await api.delete('/users/me')
      logout()
    } catch (err) {
      setError('Ошибка удаления аккаунта')
    }
  }

  return (
    <div className="card">
      <h2>Настройки профиля</h2>
      
      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label>Имя пользователя</label>
          <input
            type="text"
            value={user?.username || ''}
            disabled
            style={{ background: '#f5f5f5' }}
          />
          <small>Имя пользователя нельзя изменить</small>
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <label>Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="Введите новый email"
            required
          />
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <label>Текущий пароль (требуется для смены пароля)</label>
          <input
            type="password"
            value={formData.current_password}
            onChange={(e) => setFormData({ ...formData, current_password: e.target.value })}
            placeholder="Введите текущий пароль"
          />
        </div>
        
        <div style={{ marginBottom: '20px' }}>
          <label>Новый пароль (оставьте пустым, чтобы не менять)</label>
          <input
            type="password"
            value={formData.new_password}
            onChange={(e) => setFormData({ ...formData, new_password: e.target.value })}
            placeholder="Введите новый пароль"
          />
        </div>
        
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Обновление...' : 'Обновить профиль'}
        </button>
      </form>
      
      <hr style={{ margin: '30px 0' }} />
      
      <div>
        <h3 style={{ color: '#e53e3e' }}>Внимание!</h3>
        <p style={{ color: '#718096', marginBottom: '15px' }}>
          После удаления аккаунта все данные будут потеряны без возможности восстановления.
        </p>
        <button onClick={handleDeleteAccount} className="btn btn-danger">
          Удалить аккаунт
        </button>
      </div>
    </div>
  )
}

export default Profile