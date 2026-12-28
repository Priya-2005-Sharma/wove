import { createSearchParams } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import ChoiceMenu from '../../components/ui/ChoiceMenu.jsx'
import Icon from '../../components/ui/Icon.jsx'
import IconButton from '../../components/ui/IconButton.jsx'
import IconLink from '../../components/ui/IconLink.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PencilRing from '../../components/wardrobe/PencilRing.jsx'
import {
  formatDate,
  getDayName,
} from '../../domain/calendar/describeDay.js'
import { suggestLooks } from '../../domain/calendar/planWeek.js'
import { getLookPieces } from '../../domain/outfit/look.js'
import styles from './DayPanel.module.css'

// The chosen day: its occasion, what to do with its look, and looks to choose.
function DayPanel({
  day,
  calendar,
  isFirst,
  isLast,
  isWeekFull,
  onPlan,
  onMove,
  onClear,
  onFill,
  onToggleWorn,
  onDragLook,
  onDragEnd,
}) {
  const { date, look, occasion, isBlocked } = day
  const { today } = calendar.context
  const isToday = date === today
  const isWorn = calendar.wearHistory.some(
    (entry) => entry.wornOn === today && entry.lookId === look?.id,
  )
  const title = `${getDayName(date, today)} ${formatDate(date, {
    day: 'numeric',
    month: 'long',
  })}`

  return (
    <section className={styles.panel} aria-label={title}>
      <div className={styles.details}>
        <h2>{title}</h2>
        <ChoiceMenu
          name="Occasion"
          value={occasion}
          options={calendar.occasions}
          align="start"
          onChange={(id) => onPlan({ occasion: id })}
        />
        {isBlocked && (
          <p className={styles.blocked}>
            A piece of the planned look is not available, for example because it
            is in the laundry.
          </p>
        )}
        {look && (
          <div className={styles.tools}>
            {/* aria-disabled and not disabled, which would lose focus */}
            <IconButton
              icon="previous"
              label="Move a day earlier"
              aria-disabled={isFirst}
              onClick={() => onMove(-1)}
            />
            <IconButton
              icon="next"
              label="Move a day later"
              aria-disabled={isLast}
              onClick={() => onMove(1)}
            />
            <IconButton
              icon="close"
              label="Clear this day"
              onClick={onClear}
            />
            <IconLink
              to={`/studio?${createSearchParams({ look: look.id, occasion })}`}
              icon="studio"
              label="Open in Look Studio"
            />
          </div>
        )}
        {look && isToday && (
          <Button
            variant={isWorn ? 'secondary' : 'primary'}
            aria-pressed={isWorn}
            onClick={onToggleWorn}
          >
            {isWorn && <Icon name="check" />}
            {isWorn ? 'Worn today' : 'Wear this'}
          </Button>
        )}
        {!isWeekFull && <Button onClick={onFill}>Fill the gaps</Button>}
      </div>

      <div
        className={styles.looks}
        role="group"
        aria-label="Looks to choose from"
      >
        {suggestLooks(date, calendar).map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.look}
            aria-pressed={item.id === look?.id}
            aria-label={getLookPieces(item)
              .map((piece) => piece.name)
              .join(', ')}
            onClick={() => onPlan({ lookId: item.id })}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData('text/plain', item.id)
              onDragLook(item.id)
            }}
            onDragEnd={onDragEnd}
          >
            <OutfitFigure look={item} extras={item.extras} isDecorative />
            {item.id === look?.id && <PencilRing className={styles.ring} />}
          </button>
        ))}
      </div>
    </section>
  )
}

export default DayPanel
