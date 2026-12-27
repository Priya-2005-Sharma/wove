import { Link } from 'react-router'
import styles from './ButtonLink.module.css'

// A link that looks like a button. Use it when pressing it opens another screen.
function ButtonLink({
  to,
  variant = 'secondary',
  className = '',
  children,
  ...props
}) {
  return (
    <Link
      to={to}
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  )
}

export default ButtonLink
