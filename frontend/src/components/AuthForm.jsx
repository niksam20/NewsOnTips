import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../api/client'
import { CATEGORIES, capitalize } from '../constants/categories'
import { validate } from '../utils/validate'

// Shared by the login and register pages, which differ in text, fields and API call.
export default function AuthForm({ title, button, busyButton, fields, submit, other }) {
  const { signIn, notice } = useAuth()
  const { state } = useLocation()
  const formRef = useRef(null)
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.name === 'email' ? state?.email || '' : '']))
  )
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = `${title} - NewsOnTips`
  }, [title])

  const focus = (name) => formRef.current.elements[name].focus()

  const handleChange = (field, value) => {
    setValues({ ...values, [field.name]: value })
    // Once a field shows an error, clear it as soon as the value is fixed.
    if (errors[field.name]) setErrors({ ...errors, [field.name]: validate(field, value) })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    const found = Object.fromEntries(fields.map((f) => [f.name, validate(f, values[f.name])]))
    setErrors(found)
    const firstInvalid = fields.find((f) => found[f.name])
    if (firstInvalid) return focus(firstInvalid.name)

    setBusy(true)
    try {
      signIn(await submit(values))
    } catch (err) {
      setBusy(false)
      const field = err.response?.data?.field
      if (field in values) {
        setErrors({ [field]: errorMessage(err) })
        focus(field)
      } else {
        setFormError(errorMessage(err))
      }
    }
  }

  return (
    <div className="auth">
      <aside className="auth-intro">
        <span className="brand">NewsOnTips</span>
        <ul>
          {CATEGORIES.map((category) => <li key={category}>{capitalize(category)}</li>)}
        </ul>
        <p>Today&apos;s top headlines from many publishers, sorted into seven sections.</p>
      </aside>

      <main className="auth-main">
        <div className="auth-form">
          <h1 className="mb-4">{title}</h1>
          {notice && !formError && <div className="alert alert-info" role="status">{notice}</div>}
          {formError && <div className="alert alert-danger" role="alert">{formError}</div>}

          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            {fields.map((field) => {
              const { name, label, type, hint, autoComplete } = field
              const error = errors[name]
              const isPassword = type === 'password'
              return (
                <div className="mb-3" key={name}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label htmlFor={name}>{label}</label>
                    {isPassword && (
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0"
                        aria-controls={name}
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? 'Hide password' : 'Show password'}
                      </button>
                    )}
                  </div>
                  <input
                    id={name}
                    name={name}
                    type={isPassword && showPassword ? 'text' : type}
                    className={`form-control ${error ? 'is-invalid' : ''}`}
                    autoComplete={autoComplete}
                    value={values[name]}
                    onChange={(event) => handleChange(field, event.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error || hint ? `${name}-help` : undefined}
                  />
                  {(error || hint) && (
                    <div id={`${name}-help`} className={error ? 'invalid-feedback' : 'form-text'}>
                      {error || hint}
                    </div>
                  )}
                </div>
              )
            })}
            <button type="submit" className="btn btn-ink w-100 mt-2" disabled={busy}>
              {busy ? busyButton : button}
            </button>
          </form>

          <p className="mt-4">
            {other.question}{' '}
            {/* Carry over the typed email and the page the visitor wanted. */}
            <Link to={other.to} state={{ ...state, email: values.email }}>{other.link}</Link>
          </p>
        </div>
      </main>
    </div>
  )
}

AuthForm.propTypes = {
  title: PropTypes.string.isRequired,
  button: PropTypes.string.isRequired,
  busyButton: PropTypes.string.isRequired,
  fields: PropTypes.arrayOf(PropTypes.object).isRequired,
  submit: PropTypes.func.isRequired,
  other: PropTypes.shape({
    question: PropTypes.string,
    link: PropTypes.string,
    to: PropTypes.string,
  }).isRequired,
}
