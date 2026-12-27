import Icon from './Icon.jsx'
import styles from './IconButton.module.css'

// A button with only an icon. The label is read out, and shown as a tooltip.
function IconButton({ icon, label, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`${styles.button} ${className}`}
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon name={icon} />
    </button>
  )
}

export default IconButton
