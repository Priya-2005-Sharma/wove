import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import LogIn from '../LogIn/LogIn.jsx'
import SignUp from '../SignUp/SignUp.jsx'
import { checkEmail, checkPassword } from './checkAccount.js'

function render(Screen) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  )
}

describe('checking what is typed', () => {
  it('asks for an email that looks like one', () => {
    expect(checkEmail('')).toBe('Your email goes here.')
    for (const email of ['name', 'name@mail', '@mail.com', 'a b@mail.com']) {
      expect(checkEmail(email)).toContain('missing something')
    }
    expect(checkEmail('name@mail.com')).toBe('')
  })

  it('asks for a password of at least 8 characters', () => {
    expect(checkPassword('1234567')).toBe('At least 8 characters.')
    expect(checkPassword('12345678')).toBe('')
  })
})

describe('Sign up and Log in', () => {
  it('has its own words on each screen', () => {
    const signUp = render(SignUp)
    expect(signUp).toContain('Create your account')
    expect(signUp).toContain('href="/login"')
    expect(signUp).toContain('What Wove keeps')

    const logIn = render(LogIn)
    expect(logIn).toContain('Welcome back')
    expect(logIn).toContain('href="/signup"')
    expect(logIn).toContain('Forgot password?')
  })

  it('says that it is a prototype, and keeps real passwords away', () => {
    for (const Screen of [SignUp, LogIn]) {
      const html = render(Screen)
      expect(html).toContain('Please don’t use a real password.')
      expect(html).toContain('type="password"')
      expect(html.match(/autoComplete="off"/gi)).toHaveLength(2)
      // Without names, the browser has nothing to put in a web address.
      expect(html).not.toMatch(/<input[^>]* name=/)
    }
  })

  it('shows no errors before anything is typed', () => {
    const html = render(SignUp)
    expect(html).not.toContain('goes here')
    expect(html).not.toContain('At least')
  })
})
