import { usesPlaceholder } from './pieceImage.js'
import styles from './PlaceholderNote.module.css'

// Says that the clothes are drawings. It disappears once they all have photos.
function PlaceholderNote({ pieces }) {
  if (!pieces.some(usesPlaceholder)) return null
  return (
    <p className={styles.note}>Placeholder drawings, not photos of the clothes</p>
  )
}

export default PlaceholderNote
