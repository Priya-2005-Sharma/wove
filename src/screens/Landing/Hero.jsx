import Icon from '../../components/ui/Icon.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import {
  getLooks,
  LOOK_NAMES,
  PIECE_NAMES,
  pressRail,
  RAIL,
  toLook,
} from './demo.js'
import styles from './Hero.module.css'
import StartLink from './StartLink.jsx'

// A room with a clothes rail. Pressing a piece puts it on or takes it off.
function Hero({ demo, state, actions }) {
  const { look } = state

  return (
    <section className={styles.hero} aria-label="Wove">
      <div className={styles.copy}>
        <h1 tabIndex={-1}>Smarter outfits from the clothes you already own.</h1>
        <p>Photograph five things you wear. Wove puts them together.</p>
        <div className={styles.links}>
          <StartLink />
          <button
            type="button"
            className={styles.tryIt}
            onClick={actions.openBuilder}
          >
            Try it with these
          </button>
        </div>
      </div>

      <div className={styles.room}>
        <span className={styles.light} aria-hidden="true" />
        <span className={styles.floor} aria-hidden="true" />
        {demo && (
          <>
            <Rail
              className={styles.rail}
              label="The rail. Choose a piece to put it on or take it off"
              pieces={demo.pieces}
              look={look}
              onWear={actions.wear}
            />
            <div className={styles.outfit}>
              <OutfitFigure look={toLook(look, demo.pieces)} isDecorative />
            </div>
            <LookSwitcher state={state} onMove={actions.moveBy} />
          </>
        )}
      </div>

      {/* Smaller screens have no room for the rail */}
      {demo && (
        <Rail
          className={styles.tiles}
          label="Your five pieces. Choose one to put it on or take it off"
          pieces={demo.pieces}
          look={look}
          onWear={actions.wear}
        />
      )}
    </section>
  )
}

function Rail({ className, label, pieces, look, onWear }) {
  const worn = look.split('.')
  return (
    <div className={className} role="group" aria-label={label}>
      {RAIL.map((name) => (
        <button
          key={name}
          type="button"
          className={styles[name]}
          aria-pressed={worn.includes(name)}
          aria-label={PIECE_NAMES[name]}
          onClick={() => onWear(pressRail(look, name))}
        >
          <svg
            className={styles.hanger}
            viewBox="0 0 100 60"
            aria-hidden="true"
          >
            <path d="M42 8a8 8 0 1 1 10 8q-2 2-2 8L10 50H90L50 24" />
          </svg>
          <GarmentImage piece={pieces[name]} isDecorative />
        </button>
      ))}
    </div>
  )
}

function LookSwitcher({ state, onMove }) {
  const looks = getLooks(state.hasBlazer)
  return (
    <div className={styles.switcher}>
      <button
        type="button"
        aria-label="Previous look"
        onClick={() => onMove(-1)}
      >
        <Icon name="previous" />
      </button>
      <p role="status">
        <b>{LOOK_NAMES[state.look]}</b>
        Look {looks.indexOf(state.look) + 1} of {looks.length}
      </p>
      <button type="button" aria-label="Next look" onClick={() => onMove(1)}>
        <Icon name="next" />
      </button>
    </div>
  )
}

export default Hero
