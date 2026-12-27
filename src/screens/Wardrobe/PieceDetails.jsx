import { useEffect, useRef, useState } from 'react'
import { createSearchParams, Link } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import ButtonLink from '../../components/ui/ButtonLink.jsx'
import Drawer from '../../components/ui/Drawer.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { GARMENT_COLORS } from '../../components/wardrobe/garmentColors.js'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import { getLookPieces } from '../../domain/outfit/look.js'
import { describePiece, describeWear } from '../../domain/wardrobe/describePiece.js'
import { getLooksWithPiece } from '../../services/wardrobeService.js'
import styles from './PieceDetails.module.css'

/*
  One piece, in a drawer over the wardrobe.
  piece:   undefined when the address has an id that is not in the wardrobe
  actions: each answers true if it worked
*/
function PieceDetails({ piece, wear, actions, onClose }) {
  const drawer = useRef(null)
  const [hasFailed, setHasFailed] = useState(false)

  if (!piece) {
    return (
      <Drawer ref={drawer} label="Piece not found" onClose={onClose}>
        <h2>This piece isn’t in your wardrobe</h2>
        <p className={styles.quiet}>It may have been deleted.</p>
      </Drawer>
    )
  }

  // Closes the drawer once the change is made, so its effect is visible.
  async function changeAndClose(change) {
    setHasFailed(false)
    if (!(await change())) {
      setHasFailed(true)
      return
    }
    drawer.current?.close()
    // The piece may have left the grid, so start again from the title.
    document.querySelector('#main h1')?.focus({ preventScroll: true })
  }

  const moveTo = (availability) =>
    changeAndClose(() => actions.setAvailability(piece, availability))

  const { availability } = piece
  const details = describePiece(piece)

  return (
    <Drawer
      ref={drawer}
      label={piece.name}
      title={describeWear(wear.timesWorn[piece.id], wear.daysSinceWorn[piece.id])}
      onClose={onClose}
    >
      <Lightbox className={styles.picture}>
        <GarmentImage piece={piece} />
      </Lightbox>
      <PlaceholderNote pieces={[piece]} />

      <NameField
        name={piece.name}
        onRename={async (name) => {
          setHasFailed(!(await actions.rename(piece, name)))
        }}
      />

      {availability === 'available' && (
        <>
          <ButtonLink
            to={`/studio?${createSearchParams({ piece: piece.id })}`}
            variant="primary"
            className={styles.build}
          >
            Build around it
          </ButtonLink>
          <GoesWellIn pieceId={piece.id} />
        </>
      )}
      {availability === 'laundry' && (
        <p className={styles.quiet}>
          In the laundry, so it isn’t in any looks until it is clean again.
        </p>
      )}
      {availability === 'archived' && (
        <p className={styles.quiet}>
          Archived, so it isn’t in any looks until you put it back.
        </p>
      )}

      <details className={styles.details}>
        <summary>
          <span
            className={styles.dot}
            style={{ background: GARMENT_COLORS[piece.primaryColor] }}
          />
          {details.warmth}, {details.formality.toLowerCase()}
        </summary>
        <dl>
          <div>
            <dt>Colour</dt>
            <dd>{details.color}</dd>
          </div>
          <div>
            <dt>Kind</dt>
            <dd>{details.kind}</dd>
          </div>
          <div>
            <dt>Warmth</dt>
            <dd>{details.warmth}</dd>
          </div>
          <div>
            <dt>Dressy</dt>
            <dd>{details.formality}</dd>
          </div>
        </dl>
      </details>

      <div className={styles.actions}>
        {availability === 'available' && (
          <Button onClick={() => moveTo('laundry')}>
            <Icon name="laundry" />
            Put in the laundry
          </Button>
        )}
        {availability === 'laundry' && (
          <Button onClick={() => moveTo('available')}>
            <Icon name="laundry" />
            Clean again
          </Button>
        )}
        {availability === 'archived' ? (
          <Button onClick={() => moveTo('available')}>Put it back</Button>
        ) : (
          <Button onClick={() => moveTo('archived')}>Archive</Button>
        )}
        <Button
          className={styles.delete}
          onClick={() => changeAndClose(() => actions.remove(piece))}
        >
          Delete
        </Button>
      </div>
      {hasFailed && (
        <p className={styles.error} role="alert">
          That did not work. Please try again.
        </p>
      )}
    </Drawer>
  )
}

// The name, which can be changed in place. It is saved on Enter or on leaving
// the field. An empty name goes back to the old one.
function NameField({ name, onRename }) {
  const [text, setText] = useState(name)

  function save() {
    const newName = text.trim()
    setText(newName || name)
    if (newName && newName !== name) onRename(newName)
  }

  return (
    <input
      className={styles.name}
      aria-label="Name"
      autoComplete="off"
      maxLength={60}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => event.key === 'Enter' && save()}
    />
  )
}

function GoesWellIn({ pieceId }) {
  // null while loading
  const [looks, setLooks] = useState(null)

  useEffect(() => {
    let isIgnored = false
    // The rest of the drawer works without these, so a failure shows no looks.
    getLooksWithPiece(pieceId)
      .catch(() => [])
      .then((found) => !isIgnored && setLooks(found))
    return () => {
      isIgnored = true
    }
  }, [pieceId])

  if (looks?.length === 0) {
    return <p className={styles.quiet}>No looks with this piece right now.</p>
  }
  return (
    <section className={styles.looks}>
      <h2>Goes well in</h2>
      <ul>
        {looks?.map((look) => (
          <li key={look.id}>
            <Link
              to={`/studio?${createSearchParams({ look: look.id })}`}
              aria-label={`Open in Look Studio: ${getLookPieces(look)
                .map((piece) => piece.name)
                .join(', ')}`}
            >
              <OutfitFigure look={look} extras={look.extras} isDecorative />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PieceDetails
