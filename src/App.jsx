import { useContext, useEffect, useState, lazy, Suspense } from 'react'
import './App.css'
import { Route, Routes, useNavigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './config/firebase'
import { AppContext } from './context/AppContext'

// Lazy-loaded routes for better performance
const Login = lazy(() => import('./pages/login/login'))
const Chat = lazy(() => import('./pages/chat/chat'))
const ProfileUpdate = lazy(() => import('./pages/profileUpdate/profileupdate'))

function App() {
  const navigate = useNavigate()
  const { loadUserData } = useContext(AppContext)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsAuthenticated(true)
        await loadUserData(user.uid)
      } else {
        setIsAuthenticated(false)
        navigate('/')
      }
    })

    return () => unsubscribe() // Cleanup
  }, [])

  return (
    <>
      <ToastContainer />
      <Suspense fallback={<div className="text-center mt-10">Loading...</div>}>
        <Routes>
          <Route path='/' element={<Login />} />
          <Route
            path='/chat'
            element={isAuthenticated ? <Chat /> : <Login />}
          />
          <Route
            path='/profile'
            element={isAuthenticated ? <ProfileUpdate /> : <Login />}
          />
        </Routes>
      </Suspense>
    </>
  )
}

export default App
