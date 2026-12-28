import Icon from '../../components/ui/Icon.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import PencilRing from '../../components/wardrobe/PencilRing.jsx'
import { LONG_UNWORN } from '../../domain/catalog.js'
import { PLACES } from '../../domain/outfit/buildLook.js'
import { getDaysSinceWorn } from '../../domain/outfit/scoreLook.js'
import styles from './Dock.module.css'
import { getOutfitPiece, getPlaceLabel } from './places.js'

// The places in the look. Choosing one shows the pieces that can go there.
function Dock({ outfit, place, pins, context, onChoose }) {
  return (
    <div className={styles.dock} role="group" aria-label="Places in this look">
      {PLACES.map((item) => {
        const piece = getOutfitPiece(outfit, item)
        const days = piece ? getDaysSinceWorn(piece, context) : 0
        const isLongUnworn = days >= LONG_UNWORN && days !== Infinity
        const isPinned = pins.includes(item)

        let label = `${getPlaceLabel(item, piece)}: ${piece?.name ?? 'none'}`
        if (isLongUnworn) label += `, not worn for ${days} days`
        if (isPinned) label += ', kept'

        return (
          <button
            key={item}
            type="button"
            className={styles.place}
            aria-pressed={item === place}
            aria-label={label}
            title={piece?.name ?? getPlaceLabel(item)}
            onClick={() => onChoose(item)}
          >
            {piece ? (
              <span className={styles.picture}>
                <GarmentImage piece={piece} isDecorative />
              </span>
            ) : (
              <Icon name={item} />
            )}
            {item === place && <PencilRing className={styles.ring} />}
            {isLongUnworn && <span className={styles.unworn}>{days}d</span>}
            {isPinned && (
              <span className={styles.pin}>
                <Icon name="pin" />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default Dock
