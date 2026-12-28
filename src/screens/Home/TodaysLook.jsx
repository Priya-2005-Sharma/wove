import { useRef, useState } from 'react'
import { createSearchParams, Link } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import IconButton from '../../components/ui/IconButton.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import LookThumb from '../../components/wardrobe/LookThumb.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PlanForDay from '../../components/wardrobe/PlanForDay.jsx'
import PieceRow from '../../components/wardrobe/PieceRow.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import ReasonChips from '../../components/wardrobe/ReasonChips.jsx'
import { REJECTION_REASONS } from '../../domain/catalog.js'
import { getLookPieces } from '../../domain/outfit/look.js'
import AfterWearing from './AfterWearing.jsx'
import { flyToWeek } from './flyToWeek.js'
import styles from './TodaysLook.module.css'

const FULL_LIST = 6

// The chosen look in large, what it is made of, and the others to pick from.
// tomorrow, onPlanDay: for the idea that follows once the look is worn
function TodaysLook({ home, actions, tomorrow, onPlanDay }) {
  const [isRejecting, setIsRejecting] = useState(false)
  const rejectButton = useRef(null)
  const figureRef = useRef(null)
  const { look, looks, choices, savedLooks, wornToday, daysSinceWorn } = home

  const isSaved = savedLooks.some((saved) => saved.lookId === look.id)
  const isWorn = wornToday?.lookId === look.id
  const pieces = getLookPieces(look)
  const extras = Object.values(look.extras).filter(Boolean)
  const studioSearch = createSearchParams({
    look: look.id,
    occasion: choices.occasion,
    weather: choices.weather,
  })

  function reject(reason) {
    setIsRejecting(false)
    // The pressed button is about to disappear, so keep the keyboard close by.
    rejectButton.current.focus()
    actions.reject(reason)
  }

  function toggleWorn() {
    if (!isWorn) flyToWeek(figureRef.current)
    actions.toggleWorn()
  }

  return (
    <>
      <div className={styles.main}>
        <Lightbox variant="stage" className={styles.stage}>
          <OutfitFigure ref={figureRef} look={look} extras={look.extras} />
          <IconButton
            icon="previous"
            label="Previous look"
            className={`${styles.arrow} ${styles.previous}`}
            onClick={() => actions.moveBy(-1)}
          />
          <IconButton
            icon="next"
            label="Next look"
            className={`${styles.arrow} ${styles.next}`}
            onClick={() => actions.moveBy(1)}
          />
        </Lightbox>

        <section className={styles.side} aria-label="This look">
          <ul className={styles.pieces}>
            {/* Keyed by category, so a swap updates the row and keeps focus */}
            {pieces.map((piece) => (
              <PieceRow
                key={piece.category}
                piece={piece}
                daysSinceWorn={daysSinceWorn[piece.id]}
                onSwap={() => actions.swap(piece.category)}
              />
            ))}
            {extras.map((piece) => (
              <PieceRow
                key={piece.category}
                piece={piece}
                daysSinceWorn={daysSinceWorn[piece.id]}
              />
            ))}
          </ul>

          {isWorn ? (
            <div className={styles.after}>
              <AfterWearing
                comfort={wornToday.comfort}
                tomorrow={tomorrow}
                onRate={actions.rate}
                onPlan={onPlanDay}
              />
            </div>
          ) : (
            /* The key starts it afresh for each look, with every reason closed */
            <ReasonChips
              key={look.id}
              reasons={look.reasons}
              occasion={home.occasions.find(
                ({ id }) => id === choices.occasion,
              )}
              weather={home.weatherOptions.find(
                ({ id }) => id === choices.weather,
              )}
            />
          )}

          <div className={styles.actions}>
            <div className={styles.buttons}>
              <Button
                variant={isWorn ? 'secondary' : 'primary'}
                className={`${styles.wear} ${isWorn ? styles.worn : ''}`}
                aria-pressed={isWorn}
                onClick={toggleWorn}
              >
                {isWorn && <Icon name="check" />}
                {isWorn ? 'Worn today' : 'Wear this'}
              </Button>
              <Button
                className={isSaved ? styles.saved : ''}
                aria-label="Save this look"
                title={isSaved ? 'Saved' : 'Save'}
                aria-pressed={isSaved}
                onClick={actions.toggleSaved}
              >
                <Icon name="heart" />
              </Button>
              <PlanForDay
                lookId={look.id}
                occasion={choices.occasion}
                onToast={actions.showToast}
              />
              <Button
                ref={rejectButton}
                aria-label="Not this"
                title="Not this"
                aria-expanded={isRejecting}
                onClick={() => setIsRejecting(!isRejecting)}
              >
                <Icon name="close" />
              </Button>
            </div>
            {isRejecting && (
              <div className={styles.whyNot} role="group" aria-label="Why not?">
                {Object.entries(REJECTION_REASONS).map(([reason, label]) => (
                  <Button key={reason} onClick={() => reject(reason)}>
                    {label}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {!isWorn && (
            <Link to={`/studio?${studioSearch}`} className={styles.studio}>
              <Icon name="studio" />
              Open in Look Studio
            </Link>
          )}
        </section>
      </div>

      <div className={styles.strip} role="group" aria-label="Looks for today">
        {looks.map((item, index) => (
          <LookThumb
            key={item.id}
            look={item}
            extras={item.extras}
            number={index + 1}
            isSelected={item.id === look.id}
            onSelect={() => actions.showLook(item)}
          />
        ))}
        {looks.length < FULL_LIST && (
          <Link to="/wardrobe/add" className={styles.more}>
            <Icon name="plus" />
            More clothes, more looks
          </Link>
        )}
      </div>
      <div className={styles.note}>
        <PlaceholderNote pieces={[...pieces, ...extras]} />
      </div>
    </>
  )
}

export default TodaysLook
