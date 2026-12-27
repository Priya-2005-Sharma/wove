import ButtonLink from '../../components/ui/ButtonLink.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import styles from './NotFound.module.css'

function NotFound() {
  usePageTitle('Page not found')

  return (
    <section className={styles.notFound}>
      <p className={styles.code}>404</p>
      <h1 tabIndex={-1}>This page isn’t in your wardrobe</h1>
      <p>Check the address, or go back to your outfits.</p>
      <ButtonLink to="/home" variant="primary">
        Go to Home
      </ButtonLink>
    </section>
  )
}

export default NotFound
