import { FIGURE_RATIO, layoutLook } from '../../domain/outfit/layoutLook.js'
import GarmentImage from './GarmentImage.jsx'
import styles from './OutfitFigure.module.css'

/*
  A whole look, laid out flat. It has no size of its own: it is as wide as the
  box it is in, and everything inside scales with it.

  extras: the bag and accessory that come beside a recommended look.
*/
function OutfitFigure({ ref, look, extras, isDecorative = false }) {
  return (
    <div
      ref={ref}
      className={styles.figure}
      style={{ aspectRatio: `1 / ${FIGURE_RATIO}` }}
    >
      {layoutLook(look, extras).map((place) => (
        <div
          key={place.piece.id}
          className={styles.piece}
          style={{
            left: `${place.left}%`,
            top: `${place.top}%`,
            width: `${place.width}%`,
            height: `${place.height}%`,
            zIndex: place.order,
          }}
        >
          <GarmentImage piece={place.piece} isDecorative={isDecorative} />
        </div>
      ))}
    </div>
  )
}

export default OutfitFigure
