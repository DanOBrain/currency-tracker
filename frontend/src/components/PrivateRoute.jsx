import React from 'react'
import { Navigate } from 'react-router-dom'
import { useStore } from '../store/store'

function PrivateRoute({ children }) {
  const { token } = useStore()
  
  if (!token) {
    return <Navigate to="/login" />
  }
  
  return children
}

export default PrivateRoute