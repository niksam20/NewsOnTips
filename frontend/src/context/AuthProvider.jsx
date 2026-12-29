import { useCallback, useState } from 'react'
import PropTypes from 'prop-types'
import { setToken } from '../api/client'
import { AuthContext } from './AuthContext'

const STORAGE_KEY = 'newsontips.session'

function loadSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!session?.token || !session.user) return null
    setToken(session.token)
    return session
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)
  const [notice, setNotice] = useState('')

  const signIn = useCallback((newSession) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSession))
    setToken(newSession.token)
    setSession(newSession)
    setNotice('')
  }, [])

  // The optional message is shown on the login page.
  const signOut = useCallback((message = '') => {
    localStorage.removeItem(STORAGE_KEY)
    setToken(null)
    setSession(null)
    setNotice(message)
  }, [])

  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, notice, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

AuthProvider.propTypes = { children: PropTypes.node }
