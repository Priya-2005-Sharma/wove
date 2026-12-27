import styles from './SkipLink.module.css'

// Appears on the first press of Tab, to jump past the navigation.
function SkipLink() {
  return (
    <a className={styles.skip} href="#main">
      Skip to content
    </a>
  )
}

export default SkipLink
