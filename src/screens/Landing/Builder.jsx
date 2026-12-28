import Icon from '../../components/ui/Icon.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import styles from './Builder.module.css'
import {
  change,
  DAYS,
  describe,
  getLooks,
  getNames,
  getOptions,
  LOOK_NAMES,
  PIECE_NAMES,
  toLook,
} from './demo.js'
import shared from './Landing.module.css'

const SLOT_LABELS = { top: 'Top', bottom: 'Bottom', layer: 'Layer' }

// Build a look from the example pieces, save it, compare it or plan it.
function Builder({ demo, state, actions, headingRef }) {
  const { look, kept, saved, week, hasBlazer } = state
  const { pieces } = demo
  const looks = getLooks(hasBlazer)
  const isSaved = saved.includes(look)

  return (
    <section className={shared.section}>
      <header className={shared.header}>
        <h2 ref={headingRef} tabIndex={-1}>
          {hasBlazer ? 'Six pieces, twelve looks' : 'Five pieces, eight looks'}
        </h2>
        <p>
          Two tops, two bottoms,{' '}
          {hasBlazer ? 'a trench, a blazer or neither' : 'a trench on or off'}.
          The loafers go with everything.
        </p>
      </header>

      <div className={styles.builder}>
        <div className={kept ? styles.comparing : styles.stage}>
          {kept && <Stage title="Kept" look={kept} pieces={pieces} />}
          <Stage title={kept ? 'Against' : 'Now'} look={look} pieces={pieces} />
        </div>

        <div className={styles.controls}>
          {Object.entries(getOptions(hasBlazer)).map(([slot, names]) => (
            <div
              key={slot}
              className={styles.slot}
              role="group"
              aria-label={SLOT_LABELS[slot]}
            >
              <h3>{SLOT_LABELS[slot]}</h3>
              <div>
                {names.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={look.split('.').includes(name)}
                    aria-label={PIECE_NAMES[name] ?? 'No coat'}
                    onClick={() => actions.wear(change(look, slot, name))}
                  >
                    {name === '-' ? (
                      'None'
                    ) : (
                      <GarmentImage piece={pieces[name]} isDecorative />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className={styles.actions}>
            <button
              type="button"
              className={shared.outline}
              aria-pressed={isSaved}
              onClick={actions.toggleSaved}
            >
              <Icon name="heart" />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              className={shared.outline}
              aria-pressed={Boolean(kept)}
              onClick={actions.toggleCompare}
            >
              <Icon name="swap" />
              {kept ? 'Stop comparing' : 'Compare'}
            </button>
          </div>

          <div
            className={styles.days}
            role="group"
            aria-label="Wear this look on"
          >
            <h3>Wear it on</h3>
            <div>
              {DAYS.map(({ name }, day) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={week[day] === look}
                  aria-label={name}
                  onClick={() =>
                    actions.planDay(
                      day,
                      look,
                      `${LOOK_NAMES[look]} is on for ${name}`,
                    )
                  }
                >
                  {name.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
          <p className={styles.message} role="status">
            {describe(state)}
          </p>
        </div>
      </div>

      <div
        className={hasBlazer ? styles.twelve : styles.eight}
        role="group"
        aria-label="Every look"
      >
        {looks.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === look}
            aria-label={describeCard(option, saved.includes(option))}
            onClick={() => actions.wear(option)}
          >
            <OutfitFigure look={toLook(option, pieces)} isDecorative />
            <span className={styles.name}>
              {LOOK_NAMES[option]}
              {saved.includes(option) && <Icon name="heart" />}
            </span>
          </button>
        ))}
      </div>
      <PlaceholderNote pieces={Object.values(pieces)} />
    </section>
  )
}

function describeCard(look, isSaved) {
  const names = getNames(look).map((name) => PIECE_NAMES[name])
  return `${LOOK_NAMES[look]}: ${names.join(', ')}${isSaved ? ', saved' : ''}`
}

function Stage({ title, look, pieces }) {
  return (
    <figure>
      <figcaption>
        {title} <b>{LOOK_NAMES[look]}</b>
      </figcaption>
      <div className={styles.figure}>
        <OutfitFigure look={toLook(look, pieces)} isDecorative />
      </div>
    </figure>
  )
}

export default Builder
