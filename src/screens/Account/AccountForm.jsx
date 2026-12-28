import { useRef, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import styles from './AccountForm.module.css'
import {
  checkEmail,
  checkPassword,
  MIN_PASSWORD_LENGTH,
} from './checkAccount.js'

/*
  Email and password. autoComplete is off, so that browsers do not offer
  someone's real password to a form that has no accounts behind it.
*/
function AccountForm({ submitLabel, onDone }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isShown, setIsShown] = useState(false)
  // Which answers may show an error: not while someone is still typing.
  const [checked, setChecked] = useState({ email: false, password: false })
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const emailError = checkEmail(email)
  const passwordError = checkPassword(password)
  const filled = Math.min(1, password.length / MIN_PASSWORD_LENGTH)

  function submit(event) {
    event.preventDefault()
    if (!emailError && !passwordError) return onDone()
    // Goes to the first answer that needs another look.
    setChecked({ email: true, password: true })
    const field = emailError ? emailRef : passwordRef
    field.current.focus()
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <label htmlFor="email">Email</label>
      <input
        ref={emailRef}
        id="email"
        type="email"
        autoComplete="off"
        value={email}
        aria-invalid={checked.email && Boolean(emailError)}
        aria-describedby="email-error"
        onChange={(event) => setEmail(event.target.value)}
        onBlur={() => email && setChecked({ ...checked, email: true })}
      />
      <p id="email-error" className={styles.error}>
        {checked.email && emailError}
      </p>

      <label htmlFor="password">Password</label>
      <div className={styles.password}>
        <input
          ref={passwordRef}
          id="password"
          type={isShown ? 'text' : 'password'}
          autoComplete="off"
          value={password}
          aria-invalid={checked.password && Boolean(passwordError)}
          aria-describedby="password-error"
          onChange={(event) => setPassword(event.target.value)}
          onBlur={() => password && setChecked({ ...checked, password: true })}
        />
        <button
          type="button"
          aria-label={isShown ? 'Hide password' : 'Show password'}
          onClick={() => setIsShown(!isShown)}
        >
          {isShown ? 'Hide' : 'Show'}
        </button>
      </div>
      {/* A row of stitches that is sewn while typing, full at 8 characters */}
      <div
        className={filled === 1 ? styles.sewn : styles.stitches}
        style={{ '--filled': filled }}
        aria-hidden="true"
      />
      <p id="password-error" className={styles.error}>
        {checked.password && passwordError}
      </p>

      <Button type="submit" variant="primary">
        {submitLabel}
      </Button>
    </form>
  )
}

export default AccountForm
