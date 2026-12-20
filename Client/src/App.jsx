import React, { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import axios from 'axios'
import ProtectedRoute from './Components/ProtectedRoute'
import ErrorBoundary from './Components/ErrorBoundary'
import Navbar from './Components/Navbar'
import Builder from './pages/Builder'
import Billing from './pages/Billing'
import { Toaster } from "react-hot-toast"
import { supabase } from './utils/supabase'

export const ServerUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:8000"
export const CLIENT_URL = import.meta.env.VITE_CLIENT_URL || "http://localhost:5173"

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const loadProfile = async (session) => {
      if (!session?.access_token) {
        delete axios.defaults.headers.common.Authorization
        if (active) { setUser(null); setLoading(false) }
        return
      }
      axios.defaults.headers.common.Authorization = `Bearer ${session.access_token}`
      try {
        const res = await axios.get(ServerUrl + "/api/user/current-user")
        if (active) setUser(res.data)
      } catch (error) {
        console.error("Profile loading failed:", error)
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    supabase.auth.getSession().then(({ data }) => loadProfile(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadProfile(session)
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  return (
    <ErrorBoundary>
      <Toaster position='top-right'/>
      <Routes>
        <Route path='/login' element={user ? <Navigate to="/" replace/> : <Login/>} />
        <Route path='/*' element={<ProtectedRoute user={user} loading={loading}>
          <Navbar setUser={setUser} user={user}/>
          <Routes>
            <Route path='/' element={<Home user={user}/>} />
            <Route path='/builder' element={<Builder user={user} setUser={setUser}/>}/>
            <Route path='/billing' element={<Billing user={user} setUser={setUser}/>}/>
            <Route path='*' element={<Navigate to="/" replace/>}/>
          </Routes>
        </ProtectedRoute>} />
      </Routes>
    </ErrorBoundary>
  )
}
export default App