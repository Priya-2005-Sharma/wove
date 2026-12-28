import { getLookPieces } from '../../domain/outfit/look.js'
import styles from './LookThumb.module.css'
import OutfitFigure from './OutfitFigure.jsx'
import PencilRing from './PencilRing.jsx'

// A small look to choose from. The chosen one is circled.
// number: only read out, to tell the looks apart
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
      {isSelected && <PencilRing />}
    </button>
  )
}

export default LookThumb
