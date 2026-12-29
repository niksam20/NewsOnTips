import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import NewsPage from './pages/NewsPage'

// Remember the page a visitor wanted, and return there after login.
function ToLogin() {
  const { pathname } = useLocation()
  return <Navigate to="/login" replace state={{ from: pathname }} />
}

function AfterLogin() {
  const { state } = useLocation()
  return <Navigate to={state?.from || '/news/general'} replace />
}

export default function App() {
  const { user } = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        {user ? (
          <Route element={<Layout />}>
            <Route path="/news/:category" element={<NewsPage />} />
            <Route path="*" element={<AfterLogin />} />
          </Route>
        ) : (
          <>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<ToLogin />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  )
}
