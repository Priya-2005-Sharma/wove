import { useState } from 'react'
import styles from './GarmentImage.module.css'
import { getPhoto, usesPlaceholder } from './pieceImage.js'
import PlaceholderGarment from './PlaceholderGarment.jsx'

/*
  One piece of clothing: its photo, a placeholder drawing if it has no photo,
  or "No photo" if the photo cannot be loaded. It fills whatever box it is in.

  isDecorative: use it when the piece's name is already written beside it, so
  that screen readers do not say the name twice.
*/
function GarmentImage({ piece, isDecorative = false }) {
  // Remembers which photo failed, so a new photo gets its own chance to load.
  const [failedPhoto, setFailedPhoto] = useState(null)
  const photo = getPhoto(piece)

  let picture = <span className={styles.missing}>No photo</span>
  let description = `${piece.name} (no photo)`

  if (photo && photo !== failedPhoto) {
    picture = (
      <img
        className={piece.processedImage ? styles.cutout : styles.print}
        src={photo}
        alt=""
        onError={() => setFailedPhoto(photo)}
      />
    )
    description = piece.name
  } else if (usesPlaceholder(piece)) {
    picture = <PlaceholderGarment piece={piece} />
    description = `${piece.name} (placeholder drawing)`
  }

  if (isDecorative) {
    return (
      <span className={styles.garment} aria-hidden="true">
        {picture}
      </span>
    )
  }
  return (
    <span className={styles.garment} role="img" aria-label={description}>
      {picture}
    </span>
  )
}

export default GarmentImage
