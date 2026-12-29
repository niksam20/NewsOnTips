import AuthForm from '../components/AuthForm'
import { login } from '../api/client'

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
]

export default function LoginPage() {
  return (
    <AuthForm
      title="Log in"
      button="Log in"
      busyButton="Logging in…"
      fields={FIELDS}
      submit={login}
      other={{ question: 'New here?', link: 'Create an account', to: '/register' }}
    />
  )
}
