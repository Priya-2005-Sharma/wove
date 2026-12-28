import ButtonLink from '../../components/ui/ButtonLink.jsx'
import Icon from '../../components/ui/Icon.jsx'
import styles from './Wardrobe.module.css'

// Shown instead of the pieces, and instead of Insights, before any are added.
function EmptyWardrobe() {
  return (
    <div className={styles.empty}>
      <h2>Your wardrobe is empty</h2>
      <p className={styles.quiet}>
        Start with a top, a bottom and shoes to get your first look.
      </p>
      <ButtonLink to="/wardrobe/add" variant="primary">
        <Icon name="plus" />
        Add clothes
      </ButtonLink>
    </div>
  )
}

export default EmptyWardrobe
