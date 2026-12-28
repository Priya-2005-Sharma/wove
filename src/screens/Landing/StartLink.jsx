import { Link } from 'react-router'
import styles from './Landing.module.css'

// The main button of the page, with a small bar for each of the five items.
function StartLink({ className = '' }) {
  return (
    <Link to="/signup" className={`${styles.start} ${className}`}>
      Start with five items
      <span className={styles.bars} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </Link>
  )
}

export default StartLink
