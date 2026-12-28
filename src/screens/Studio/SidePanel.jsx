import { useRef } from 'react'
import { Link } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import ButtonLink from '../../components/ui/ButtonLink.jsx'
import Icon from '../../components/ui/Icon.jsx'
import IconButton from '../../components/ui/IconButton.jsx'
import IconLink from '../../components/ui/IconLink.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import PencilRing from '../../components/wardrobe/PencilRing.jsx'
import PlanForDay from '../../components/wardrobe/PlanForDay.jsx'
import ReasonChips from '../../components/wardrobe/ReasonChips.jsx'
import {
  EXTRA_PLACES,
  getOptions,
  suggestChange,
} from '../../domain/outfit/buildLook.js'
import { getOutfitPiece, getPlaceLabel } from './places.js'
import styles from './SidePanel.module.css'

// What can go in the chosen place, why the look works, and saving it.
function SidePanel({ studio, outfit, place, pins, actions }) {
  const { pieces, context, savedLooks, lookCount } = studio
  const { look } = outfit
  const optionsRef = useRef(null)
  const piece = getOutfitPiece(outfit, place)
  const isPinned = pins.includes(place)
  const isSaved = savedLooks.some((saved) => saved.lookId === look.id)
  const change = suggestChange(look, pins, pieces, context)

  let options
  if (EXTRA_PLACES.includes(place)) {
    // A bag or accessory does not change the score, so none is marked as good.
    const extras = pieces.filter(
      (item) => item.category === place && item.availability === 'available',
    )
    options = [...extras, null].map((extra) => ({
      piece: extra,
      choose: () => actions.setExtra(place, extra),
    }))
  } else {
    options = getOptions(look, place, pieces, context).map((option) => ({
      ...option,
      choose: () => actions.setLook(option.look),
    }))
  }

  return (
    <aside className={styles.panel} aria-label="Pieces and reasons">
      <div className={styles.heading}>
        <h2>{getPlaceLabel(place, piece)}</h2>
        {piece && (
          <IconLink
            to={`/wardrobe/${piece.id}`}
            icon="info"
            label={`Details of ${piece.name}`}
          />
        )}
        <IconButton
          icon="pin"
          label={isPinned ? 'Let it change' : 'Keep this one'}
          className={isPinned ? styles.pinned : ''}
          onClick={actions.togglePin}
        />
      </div>

      <div
        ref={optionsRef}
        className={styles.options}
        role="group"
        aria-label="Swap for"
        tabIndex={-1}
      >
        {options.map((option) => (
          <Option
            key={option.piece?.id ?? 'none'}
            {...option}
            isChosen={option.piece?.id === piece?.id}
          />
        ))}
        <Link
          to="/wardrobe/add"
          className={styles.add}
          aria-label="Add clothes"
        >
          <Icon name="plus" />
        </Link>
      </div>

      {/* The key starts it afresh for each look, with every reason closed */}
      <ReasonChips
        key={look.id}
        reasons={look.reasons}
        occasion={context.occasion}
        weather={context.weather}
      />

      {change && (
        <button
          type="button"
          className={styles.change}
          onClick={() => {
            actions.setPlace(change.place)
            actions.setLook(change.look)
            // This button goes away, so keyboard focus moves to the pieces.
            optionsRef.current.focus()
          }}
        >
          <Icon name="swap" />
          {change.piece
            ? `Try the ${change.piece.name.toLowerCase()}`
            : 'Leave the layer off'}
        </button>
      )}

      <div className={styles.actions}>
        <Button
          variant="primary"
          className={`${styles.save} ${isSaved ? styles.saved : ''}`}
          title={isSaved ? 'Saved' : 'Save this look'}
          aria-pressed={isSaved}
          onClick={actions.toggleSaved}
        >
          <Icon name="heart" />
          {isSaved ? 'Saved' : 'Save'}
        </Button>
        <PlanForDay
          lookId={look.id}
          occasion={context.occasion.id}
          onToast={actions.showToast}
        />
        <ButtonLink
          to="/studio/looks"
          aria-label={`See all ${lookCount} looks`}
          title={`See all ${lookCount} looks`}
        >
          <Icon name="all" />
          {lookCount}
        </ButtonLink>
      </div>
    </aside>
  )
}

function Option({ piece, isGood, isChosen, choose }) {
  const name = piece?.name ?? 'None'
  return (
    <button
      type="button"
      className={styles.option}
      aria-pressed={isChosen}
      aria-label={isGood ? `${name}, works with everything here` : name}
      title={name}
      onClick={choose}
    >
      {piece ? (
        <span className={styles.picture}>
          <GarmentImage piece={piece} isDecorative />
        </span>
      ) : (
        'None'
      )}
      {isChosen && <PencilRing className={styles.ring} />}
      {isGood && (
        <span className={styles.good}>
          <Icon name="check" />
        </span>
      )}
    </button>
  )
}

export default SidePanel
