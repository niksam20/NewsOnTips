import AuthForm from '../components/AuthForm'
import { register } from '../api/client'

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'At least 8 characters',
    rule: 'newPassword',
  },
]

export default function RegisterPage() {
  return (
    <AuthForm
      title="Create your account"
      button="Create account"
      busyButton="Creating account…"
      fields={FIELDS}
      submit={register}
      other={{ question: 'Already have an account?', link: 'Log in', to: '/login' }}
    />
  )
}
