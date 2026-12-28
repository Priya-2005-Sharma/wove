import { Link } from 'react-router'
import IconButton from '../ui/IconButton.jsx'
import { describeLastWorn } from './describeLastWorn.js'
import GarmentImage from './GarmentImage.jsx'
import styles from './PieceRow.module.css'

// One piece in a list: opens its details, and can be swapped if onSwap is given.
function PieceRow({ piece, daysSinceWorn, onSwap }) {
  return (
    <li className={styles.row}>
      <Link to={`/wardrobe/${piece.id}`} className={styles.piece}>
        <span className={styles.picture}>
          <GarmentImage piece={piece} isDecorative />
        </span>
        <span>
          {piece.name}
          <span className={styles.worn}>
            {/* The design only says "4 days ago", which is unclear when heard */}
            {daysSinceWorn !== undefined && (
              <span className="visually-hidden">Worn </span>
            )}
            {describeLastWorn(daysSinceWorn)}
          </span>
        </span>
      </Link>
      {onSwap && (
        <IconButton icon="swap" label={`Swap ${piece.name}`} onClick={onSwap} />
      )}
    </li>
  )
}

export default PieceRow
