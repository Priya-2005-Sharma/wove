import { Link } from 'react-router'
import styles from './Logo.module.css'

function Logo({ to, className = '' }) {
  return (
    <Link
      to={to}
      className={`${styles.logo} ${className}`}
      aria-label="Wove, home"
    >
      <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="M3 7 L8 21 L14 11 L20 21 L25 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={styles.name}>Wove</span>
    </Link>
  )
}

export default Logo
