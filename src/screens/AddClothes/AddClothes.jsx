import { useEffect, useRef } from 'react'
import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import { createPiece } from '../../domain/wardrobe/createPiece.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import styles from './AddClothes.module.css'
import PhotoPicker from './PhotoPicker.jsx'
import PieceForm from './PieceForm.jsx'
import { useAddClothes } from './useAddClothes.js'

function AddClothes() {
  usePageTitle('Add clothes')
  const form = useAddClothes()
  return (
    <>
      <ScreenHeader title="Add clothes" />
      <AddClothesContent {...form} />
    </>
  )
}

// Everything under the title, for any step. See useAddClothes.
export function AddClothesContent({
  step,
  draft,
  problem,
  preview,
  samples,
  waiting,
  hasFailed,
  actions,
}) {
  // The pressed button disappears with its step, so focus moves to the new
  // title. The first step shown is left to the screen's own title.
  const headingRef = useRef(null)
  const shownStep = useRef(step)
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'nearest' })
  }, [step, draft.photo])

  const heading = { ref: headingRef, tabIndex: -1 }
  // Without a photo, the drawing follows the answers.
  const piece = draft.category && draft.color ? createPiece(draft) : null

  return (
    <div className={styles.screen}>
      <div>
        <Lightbox className={styles.panel}>
          {step === 'pick' || step === 'problem' ? (
            <PhotoPicker onChoose={actions.openPhotos} />
          ) : (
            <Picture photo={draft.photo} piece={piece} />
          )}
        </Lightbox>
        {piece && (
          <div className={styles.note}>
            <PlaceholderNote pieces={[piece]} />
          </div>
        )}
      </div>

      <div className={styles.side}>
        {waiting > 0 && (
          <p className={styles.quiet} role="status">
            {waiting} more
          </p>
        )}

        {step === 'pick' && (
          <>
            {samples.length > 0 && (
              <>
                <h2 {...heading}>No photo to hand?</h2>
                <Samples samples={samples} onPick={actions.pickSample} />
              </>
            )}
            <p className={styles.private}>
              <Icon name="lock" />
              Photos stay in this browser tab, and are gone when it reloads
            </p>
          </>
        )}

        {step === 'opening' && (
          <>
            <h2 {...heading}>Opening your photo</h2>
            <Actions>
              <Button onClick={actions.startAgain}>Cancel</Button>
            </Actions>
          </>
        )}

        {step === 'problem' && (
          <>
            <h2 {...heading}>{problem.title}</h2>
            <p>{problem.text}</p>
            <Actions>
              <Button variant="primary" onClick={actions.goOn}>
                {waiting > 0 ? 'Go to the next photo' : 'Try another photo'}
              </Button>
            </Actions>
          </>
        )}

        {step === 'check' && (
          <PieceForm
            // A new photo starts with a fresh form.
            key={draft.photo}
            headingRef={headingRef}
            draft={draft}
            preview={preview}
            hasFailed={hasFailed}
            actions={actions}
          />
        )}

        {step === 'duplicate' && preview?.duplicate && (
          <>
            <h2 {...heading}>Haven’t you got one?</h2>
            <div className={styles.pair}>
              <span>
                <GarmentImage piece={preview.duplicate} />
              </span>
              <span>
                <GarmentImage piece={{ ...piece, name: 'The new one' }} />
              </span>
            </div>
            <p className={styles.quiet}>{preview.duplicate.name}</p>
            {hasFailed && (
              <p className={styles.error} role="alert">
                That did not work. Please try again.
              </p>
            )}
            <Actions>
              <Button variant="primary" onClick={() => actions.add(true)}>
                It’s a different one
              </Button>
              <Button onClick={actions.goBack}>Go back</Button>
              <Button onClick={actions.skip}>Don’t add it</Button>
            </Actions>
          </>
        )}
      </div>
    </div>
  )
}

function Actions({ children }) {
  return <div className={styles.actions}>{children}</div>
}

// The photo as it is, or else the drawing.
function Picture({ photo, piece }) {
  if (photo) return <img className={styles.photo} src={photo} alt="Your photo" />
  return (
    <div className={styles.drawing}>
      {piece && <GarmentImage piece={piece} isDecorative />}
    </div>
  )
}

function Samples({ samples, onPick }) {
  return (
    <div className={styles.samples}>
      {samples.map((sample) => (
        <button
          key={sample.label}
          type="button"
          aria-label={sample.label}
          title={sample.label}
          onClick={() => onPick(sample)}
        >
          <GarmentImage piece={createPiece(sample)} isDecorative />
        </button>
      ))}
    </div>
  )
}

export default AddClothes
