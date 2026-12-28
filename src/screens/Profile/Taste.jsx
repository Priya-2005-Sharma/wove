import { GARMENT_COLORS } from '../../components/wardrobe/garmentColors.js'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PencilRing from '../../components/wardrobe/PencilRing.jsx'
import { COLORS, STYLES } from '../../domain/catalog.js'
import { getTaste } from '../../domain/wardrobe/colorTaste.js'
import styles from './Taste.module.css'

// The eight colours of the design.
const SHOWN_COLORS = [
  'burgundy',
  'white',
  'cream',
  'camel',
  'navy',
  'denim',
  'olive',
  'black',
]

// The words under a colour, and the ones read out with its name.
const TASTES = {
  fine: { label: '', spoken: 'fine' },
  more: { label: 'More', spoken: 'more of it' },
  never: { label: 'Never', spoken: 'never' },
}

// The style and colours that every suggestion follows.
function Taste({ preferences, examples, actions }) {
  return (
    <>
      <section>
        <h2>Style</h2>
        <div className={styles.styles} role="group" aria-label="Style">
          {Object.entries(STYLES).map(([id, { label }]) => {
            const isChosen = id === preferences.style
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isChosen}
                onClick={() => actions.chooseStyle(id)}
              >
                {/* Your own clothes, as this style would combine them */}
                {examples[id] && (
                  <span className={styles.figure} aria-hidden="true">
                    <OutfitFigure look={examples[id]} isDecorative />
                  </span>
                )}
                {label}
                {isChosen && <PencilRing />}
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <h2>Colours</h2>
        <p className="visually-hidden" id="colors-hint">
          Press once for more of a colour, twice for never.
        </p>
        <div
          className={styles.colors}
          role="group"
          aria-label="Colours"
          aria-describedby="colors-hint"
        >
          {SHOWN_COLORS.map((color) => {
            const taste = getTaste(preferences, color)
            return (
              <button
                key={color}
                type="button"
                className={styles[taste]}
                aria-label={`${COLORS[color].label}: ${TASTES[taste].spoken}`}
                onClick={() => actions.changeColor(color)}
              >
                <span
                  className={styles.dot}
                  style={{ '--dot': GARMENT_COLORS[color] }}
                />
                {COLORS[color].label}
                <span className={styles.taste}>{TASTES[taste].label}</span>
              </button>
            )
          })}
        </div>
      </section>
    </>
  )
}

export default Taste
