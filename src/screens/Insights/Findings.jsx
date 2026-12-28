import { createSearchParams, Link } from 'react-router'
import ButtonLink from '../../components/ui/ButtonLink.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { GARMENT_COLORS } from '../../components/wardrobe/garmentColors.js'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import { COLORS } from '../../domain/catalog.js'
import { getLookPieces } from '../../domain/outfit/look.js'
import styles from './Findings.module.css'

const MOST_SHOWN = 18 // three rows

function getStudioLink(look) {
  return `/studio?${createSearchParams({ look: look.id })}`
}

// The three facts under the chart. Each is left out when there is nothing to say.
function Findings({ insights: { pairings, untouched, addition } }) {
  return (
    <div className={styles.findings}>
      {pairings.length > 0 && <Pairings pairings={pairings} />}
      {untouched && <Untouched {...untouched} />}
      {addition && <Addition {...addition} />}
    </div>
  )
}

// Worn pairings are faded, so the ones still to try stand out.
function Pairings({ pairings }) {
  const unworn = pairings.filter(({ isWorn }) => !isWorn).length
  return (
    <section className={styles.pairings}>
      <h2>
        <span className={styles.number}>{unworn}</span> of {pairings.length}{' '}
        {pairings.length === 1 ? 'pairing' : 'pairings'} unworn
      </h2>
      <ul>
        {pairings.slice(0, MOST_SHOWN).map(({ look, isWorn }) => (
          <li key={look.id}>
            <Link
              to={getStudioLink(look)}
              className={isWorn ? styles.worn : ''}
              aria-label={`Open in Look Studio: ${getLookPieces(look)
                .map((piece) => piece.name)
                .join(', ')}, ${isWorn ? 'worn' : 'not worn yet'}`}
            >
              <OutfitFigure look={look} isDecorative />
            </Link>
          </li>
        ))}
      </ul>
      {pairings.length > MOST_SHOWN && (
        <ButtonLink to="/studio/looks">See every look</ButtonLink>
      )}
    </section>
  )
}

// days: null for a piece that was never worn
function Untouched({ piece, days, look }) {
  return (
    <section>
      <h2>
        {days === null ? (
          'Not worn yet'
        ) : (
          <>
            <span className={styles.number}>{days}</span> days untouched
          </>
        )}
      </h2>
      <Link
        to={getStudioLink(look)}
        className={styles.wearIt}
        aria-label={`Build a look with ${piece.name}`}
      >
        <span className={styles.cell}>
          <GarmentImage piece={piece} isDecorative />
        </span>
        <Icon name="next" />
        <span className={styles.cell}>
          <OutfitFigure look={look} isDecorative />
        </span>
      </Link>
      <p className={styles.quiet}>Wear it like this</p>
    </section>
  )
}

function Addition({ category, name, color, lookCount }) {
  return (
    <section>
      <h2>If you ever add one thing</h2>
      <div className={styles.addition}>
        <span className={styles.idea}>
          <Icon name={category} />
          <span
            className={styles.dot}
            style={{ background: GARMENT_COLORS[color] }}
          />
        </span>
        <p>
          {COLORS[color].label} {name}
          <br />
          <span className={styles.gain}>+{lookCount}</span>{' '}
          {lookCount === 1 ? 'look' : 'looks'}
        </p>
      </div>
      <p className={styles.quiet}>Counted from what you own</p>
    </section>
  )
}

export default Findings
