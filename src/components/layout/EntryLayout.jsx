import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useFocusHeading } from '../../hooks/useFocusHeading.js'
import ButtonLink from '../ui/ButtonLink.jsx'
import Logo from './Logo.jsx'
import SkipLink from './SkipLink.jsx'
import styles from './EntryLayout.module.css'

// The frame around the screens people see before they are inside the app.
function EntryLayout() {
  useFocusHeading()

  const { pathname } = useLocation()
  const onLanding = pathname === '/'
  const showLogIn = onLanding || pathname === '/signup'

  return (
    <>
      <SkipLink />
      <header className={onLanding ? styles.overlay : styles.header}>
        <Logo to="/" />
        <div className={styles.actions}>
          {showLogIn && (
            <Link to="/login" className={styles.logIn}>
              Log in
            </Link>
          )}
          {onLanding && <ButtonLink to="/signup">Sign up</ButtonLink>}
        </div>
      </header>
      <main
        className={onLanding ? styles.wide : styles.main}
        id="main"
        tabIndex={-1}
      >
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}

export default EntryLayout
