import { Link } from 'react-router'
import Icon from './Icon.jsx'
import styles from './IconButton.module.css'

// A link that looks like an IconButton. The label is read out, and shown as a
// tooltip.
function IconLink({ to, icon, label }) {
  return (
    <Link to={to} className={styles.button} aria-label={label} title={label}>
      <Icon name={icon} />
    </Link>
  )
}

export default IconLink
