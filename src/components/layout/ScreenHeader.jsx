import styles from './ScreenHeader.module.css'

// The title row at the top of a screen. Later, children will hold its controls.
function ScreenHeader({ title, children }) {
  return (
    <header className={styles.header}>
      {/* tabIndex -1 lets useFocusHeading move focus here; Tab skips it */}
      <h1 tabIndex={-1}>{title}</h1>
      {children}
    </header>
  )
}

export default ScreenHeader
