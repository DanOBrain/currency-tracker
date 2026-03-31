import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/store'
import Layout from './components/Layout'
import Login from './components/Login'
import Register from './components/Register'
import CurrencyList from './components/CurrencyList'
import FavoritesList from './components/FavoritesList'
import Profile from './components/Profile'
import PrivateRoute from './components/PrivateRoute'

function App() {
  const { token } = useStore()

  return (
    <Router>
      <Routes>
        <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!token ? <Register /> : <Navigate to="/" />} />
        <Route path="/" element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }>
          <Route index element={<CurrencyList />} />
          <Route path="favorites" element={<FavoritesList />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App