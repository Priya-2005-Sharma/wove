import { useEffect, useRef, useState } from 'react'
import { createSearchParams, Link } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import IconButton from '../../components/ui/IconButton.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import { getLookPieces } from '../../domain/outfit/look.js'
import styles from './Looks.module.css'

const STEP = 12 // fills whole rows of 4, 3 and 2

const emptyTexts = {
  saved: 'Nothing here yet. Press the heart on any look.',
  forgotten: 'Nothing forgotten. You wear it all.',
}

// The looks of one filter. Pressing a look opens it in Look Studio.
function LookGrid({ filter, looks, isOccasion, savedLooks, onToggleSaved }) {
  const [limit, setLimit] = useState(STEP)
  const listRef = useRef(null)
  const shown = looks.slice(0, limit)

  // "Show more" can disappear, so keyboard focus moves to the first new look.
  useEffect(() => {
    if (limit === STEP) return
    listRef.current.children[limit - STEP]?.querySelector('a').focus()
  }, [limit])

  return (
    <>
      <p className={styles.count} role="status">
        {looks.length === 1 ? '1 outfit' : `${looks.length} outfits`}
      </p>

      <Lightbox className={styles.panel}>
        {looks.length === 0 && (
          <p className={styles.empty}>
            {emptyTexts[filter] ?? 'Nothing in your wardrobe suits this yet.'}
          </p>
        )}
        <ul ref={listRef} className={styles.grid}>
          {shown.map((look) => (
            <LookCard
              key={look.id}
              look={look}
              occasion={isOccasion ? filter : null}
              isSaved={savedLooks.some(({ lookId }) => lookId === look.id)}
              onToggleSaved={() => onToggleSaved(look.id)}
            />
          ))}
        </ul>
      </Lightbox>

      {looks.length > limit && (
        <div className={styles.more}>
          <Button onClick={() => setLimit(limit + STEP)}>Show more</Button>
        </div>
      )}
      <div className={styles.notes}>
        {looks.length > 0 && filter !== 'saved' && (
          <p>
            Each outfit is shown once, with its best layer and shoes. Open one
            to try others.
          </p>
        )}
        <PlaceholderNote pieces={shown.flatMap(getLookPieces)} />
      </div>
    </>
  )
}

function LookCard({ look, occasion, isSaved, onToggleSaved }) {
  const names = getLookPieces(look)
    .map((piece) => piece.name)
    .join(', ')
  const search = createSearchParams({
    look: look.id,
    ...(occasion && { occasion }),
  })

  return (
    <li className={styles.card}>
      <Link
        to={`/studio?${search}`}
        className={styles.look}
        aria-label={`Open in Look Studio: ${names}`}
      >
        <OutfitFigure look={look} extras={look.extras} isDecorative />
      </Link>
      <IconButton
        icon="heart"
        label={`Save: ${names}`}
        title={isSaved ? 'Saved' : 'Save this look'}
        className={styles.heart}
        aria-pressed={isSaved}
        onClick={onToggleSaved}
      />
    </li>
  )
}

export default LookGrid
