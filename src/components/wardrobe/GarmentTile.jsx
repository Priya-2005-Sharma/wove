import { Link, useLocation } from 'react-router'
import Icon from '../ui/Icon.jsx'
import GarmentImage from './GarmentImage.jsx'
import styles from './GarmentTile.module.css'

const LONG_UNWORN = 14 // days

// One piece in the wardrobe grid. Opens its details over the grid, so it keeps
// the grid's filters and scroll position.
// number: its place in the wardrobe, which stays the same however it is sorted.
function GarmentTile({ piece, number, daysSinceWorn }) {
  const { search } = useLocation()
  const isInLaundry = piece.availability === 'laundry'
  const isLongUnworn = !isInLaundry && daysSinceWorn >= LONG_UNWORN

  let label = piece.name
  if (isInLaundry) label += ', in the laundry'
  if (isLongUnworn) label += `, not worn for ${daysSinceWorn} days`

  return (
    <Link
      to={{ pathname: `/wardrobe/${piece.id}`, search }}
      state={{ isFromGrid: true }}
      preventScrollReset
      className={`${styles.tile} ${isInLaundry ? styles.inLaundry : ''}`}
      aria-label={label}
    >
      <span className={styles.picture}>
        <GarmentImage piece={piece} isDecorative />
      </span>
      <span className={styles.number}>{String(number).padStart(2, '0')}</span>
      <span className={styles.name}>{piece.name}</span>
      {isLongUnworn && <span className={styles.unworn}>{daysSinceWorn}d</span>}
      {isInLaundry && (
        <span className={styles.laundry} title="In the laundry">
          <Icon name="laundry" />
        </span>
      )}
    </Link>
  )
}

export default GarmentTile
