import { createSearchParams, Link } from 'react-router'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import { describePastDay } from '../../domain/calendar/describeDay.js'
import { findLook, getLookPieces } from '../../domain/outfit/look.js'
import styles from './Calendar.module.css'

// What was worn, newest first. A look with a deleted piece cannot be drawn any
// more, so it is left out.
function WornView({ calendar }) {
  const { wearHistory, pieces, occasions, context } = calendar
  const entries = wearHistory
    .toSorted((a, b) => b.wornOn.localeCompare(a.wornOn))
    .map((entry) => ({ ...entry, look: findLook(entry.lookId, pieces) }))
    .filter(({ look }) => look)

  if (entries.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Nothing worn yet</h2>
        <p className={styles.quiet}>
          Press “Wear this” on a look and it will show up here.
        </p>
      </div>
    )
  }

  return (
    <Lightbox className={styles.calendar}>
      <ul className={`${styles.week} ${styles.worn}`}>
        {entries.map(({ id, look, pieceIds, occasion, wornOn }) => {
          const day = describePastDay(wornOn, context.today)
          const names = getLookPieces(look).map((piece) => piece.name)
          const { label } = occasions.find((item) => item.id === occasion)
          const findExtra = (category) =>
            pieces.find(
              (piece) =>
                piece.category === category && pieceIds.includes(piece.id),
            )
          return (
            <li key={id}>
              <Link
                to={`/studio?${createSearchParams({ look: look.id, occasion })}`}
                className={styles.day}
                aria-label={`${day}, ${label}: ${names.join(', ')}. Open in Look Studio`}
              >
                <span className={styles.figure}>
                  <OutfitFigure
                    look={look}
                    extras={{
                      bag: findExtra('bag'),
                      accessory: findExtra('accessory'),
                    }}
                    isDecorative
                  />
                </span>
                {day}
                <span className={styles.number}>{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Lightbox>
  )
}

export default WornView
