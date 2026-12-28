import { useEffect } from 'react'
import {
  Outlet,
  ScrollRestoration,
  useLocation,
  useMatch,
  useNavigate,
} from 'react-router'
import { useFocusHeading } from '../../hooks/useFocusHeading.js'
import ButtonLink from '../ui/ButtonLink.jsx'
import Icon from '../ui/Icon.jsx'
import Toast from '../ui/Toast.jsx'
import { useYourWeek } from '../yourWeek/useYourWeek.js'
import YourWeek from '../yourWeek/YourWeek.jsx'
import Logo from './Logo.jsx'
import MainNav from './MainNav.jsx'
import SkipLink from './SkipLink.jsx'
import styles from './AppShell.module.css'

// The frame around every screen inside the app.
function AppShell() {
  useFocusHeading()
  const { week, toast, closeToast, plan, say } = useYourWeek()

  // Setup is outside this frame, so it sends its message along with the address.
  // Removing it again stops a reload from repeating it.
  const { pathname, search, state } = useLocation()
  const navigate = useNavigate()
  const message = state?.message
  useEffect(() => {
    if (!message) return
    say(message)
    navigate({ pathname, search }, { replace: true })
  }, [message, say, navigate, pathname, search])

  // On phones the design hides "Add clothes" in Look Studio to free up space.
  const inStudio = useMatch('/studio')

  return (
    <div className={styles.shell}>
      <SkipLink />
      <aside className={styles.sidebar}>
        <Logo to="/home" className={styles.logo} />
        <MainNav />
        {week && <YourWeek week={week} place="sidebar" onPlan={plan} />}
        <ButtonLink
          to="/wardrobe/add"
          className={`${styles.add} ${inStudio ? styles.addInStudio : ''}`}
        >
          <Icon name="plus" />
          <span className={styles.addLabel}>Add clothes</span>
        </ButtonLink>
      </aside>
      <main className={styles.main} id="main" tabIndex={-1}>
        {/* The current screen appears here. Home also shows the week, and Add
            clothes leaves a message for the next screen. */}
        <Outlet context={{ week, planDay: plan, say }} />
      </main>
      <Toast toast={toast} onClose={closeToast} />
      <ScrollRestoration />
    </div>
  )
}

export default AppShell
