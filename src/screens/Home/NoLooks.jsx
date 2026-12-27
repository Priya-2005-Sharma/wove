import ButtonLink from '../../components/ui/ButtonLink.jsx'
import Icon from '../../components/ui/Icon.jsx'
import styles from './NoLooks.module.css'

const names = { top: 'a top', bottom: 'a bottom', shoes: 'shoes' }
const listFormat = new Intl.ListFormat('en-GB')

// Shown when there is nothing to suggest, with the way out.
// missing: categories with no available piece, such as ['shoes']
function NoLooks({ missing }) {
  const needs = listFormat.format(missing.map((category) => names[category]))

  return (
    <div className={styles.empty}>
      <h2>{needs ? `You need ${needs}` : 'No looks left for today'}</h2>
      <p>
        {needs
          ? 'Clothes in the laundry do not count until they are back.'
          : 'You have turned down every look your clothes can make.'}
      </p>
      <ButtonLink to="/wardrobe/add" variant="primary">
        <Icon name="plus" />
        Add clothes
      </ButtonLink>
    </div>
  )
}

export default NoLooks
