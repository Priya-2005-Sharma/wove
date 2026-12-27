import { NavLink } from 'react-router'
import Icon from '../ui/Icon.jsx'
import { navItems } from './navItems.js'
import styles from './MainNav.module.css'

/*
  NavLink adds aria-current="page" to the link for the current screen, and the
  CSS uses that to highlight it. Addresses that start the same way count too:
  /wardrobe/insights highlights Wardrobe.
*/
function MainNav() {
  return (
    <nav className={styles.nav} aria-label="Main">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={`${styles.link} ${item.raised ? styles.raised : ''}`}
        >
          <span className={styles.icon}>
            <Icon name={item.icon} />
          </span>
          <span className={styles.label}>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default MainNav
