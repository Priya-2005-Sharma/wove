import { getLookPieces } from '../../domain/outfit/look.js'
import styles from './LookThumb.module.css'
import OutfitFigure from './OutfitFigure.jsx'

// A small numbered look to choose from. The chosen one is circled in red.
function LookThumb({ look, extras, number, isSelected = false, onSelect }) {
  const names = getLookPieces(look).map((piece) => piece.name)

  return (
    <button
      type="button"
      className={styles.thumb}
      aria-pressed={isSelected}
      aria-label={`Look ${number}: ${names.join(', ')}`}
      onClick={() => onSelect(look.id)}
    >
      <OutfitFigure look={look} extras={extras} isDecorative />
      <span className={styles.number}>{String(number).padStart(2, '0')}</span>
      {isSelected && (
        <svg
          className={styles.ring}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            pathLength="1"
            d="M22 9C46 1 80 3 92 22C103 44 98 80 76 92C52 102 16 98 6 76C-3 52 4 20 30 8C42 3 56 3 66 7"
          />
        </svg>
      )}
    </button>
  )
}

export default LookThumb
