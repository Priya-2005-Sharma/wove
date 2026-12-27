import styles from './ButtonLink.module.css'

// A button that does something on this screen. To open another screen, use
// ButtonLink, which looks the same.
function Button({ variant = 'secondary', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
