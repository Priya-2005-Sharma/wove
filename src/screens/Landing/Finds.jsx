import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import { getLooks, LOOK_NAMES, toLook, WEDNESDAY } from './demo.js'
import styles from './Finds.module.css'

// What Wove notices: a piece left unworn, and one that would add many looks.
function Finds({ demo, state, actions }) {
  const { pieces } = demo
  const { week, hasBlazer } = state
  const wednesday = week[WEDNESDAY]
  const planned = LOOK_NAMES[wednesday].toLowerCase()
  const skirtLooks = getLooks(false).filter((look) => look.includes('skirt'))
  const blazerLooks = getLooks(true).filter((look) => look.endsWith('blazer'))

  return (
    <section className={styles.finds} aria-label="What Wove notices">
      <div className={styles.skirt}>
        <div className={styles.hanging}>
          <GarmentImage piece={pieces.skirt} isDecorative />
          <p className={styles.tag}>
            <b>41</b>
            days unworn
          </p>
        </div>
        <div>
          <h2>The skirt you forgot</h2>
          <p role="status">
            {wednesday.includes('skirt')
              ? `Back on Wednesday as ${planned}. Or pick another way to wear it.`
              : 'Four ways to wear it. Pick one for Wednesday.'}
          </p>
          <LookButtons
            label="Looks that use the skirt"
            looks={skirtLooks}
            pieces={pieces}
            chosen={wednesday}
            describe={(name) => `Wear ${name} on Wednesday`}
            onPress={(look) => actions.planDay(WEDNESDAY, look)}
          />
        </div>
      </div>

      <div className={styles.blazer}>
        <div className={hasBlazer ? styles.found : styles.missing}>
          <GarmentImage piece={pieces.blazer} isDecorative />
        </div>
        <div>
          <h2>The one piece missing</h2>
          <p>
            A navy blazer turns <b>{getLooks(false).length}</b> looks into{' '}
            <b>{getLooks(true).length}</b>.
          </p>
          {hasBlazer && (
            <LookButtons
              label="The four new looks"
              looks={blazerLooks}
              pieces={pieces}
              describe={(name) => `Open ${name} in the builder`}
              onPress={(look) => {
                actions.wear(look)
                actions.openBuilder()
              }}
            />
          )}
          <button
            type="button"
            className={styles.tryIt}
            aria-pressed={hasBlazer}
            onClick={actions.toggleBlazer}
          >
            {hasBlazer ? 'Take it out' : 'Try it in the wardrobe'}
          </button>
        </div>
      </div>
    </section>
  )
}

// chosen: the look that is pressed in. Leave it out when they only open.
function LookButtons({ label, looks, pieces, chosen, describe, onPress }) {
  return (
    <div className={styles.looks} role="group" aria-label={label}>
      {looks.map((look) => (
        <button
          key={look}
          type="button"
          aria-pressed={chosen && look === chosen}
          aria-label={describe(LOOK_NAMES[look])}
          onClick={() => onPress(look)}
        >
          <OutfitFigure look={toLook(look, pieces)} isDecorative />
        </button>
      ))}
    </div>
  )
}

export default Finds
