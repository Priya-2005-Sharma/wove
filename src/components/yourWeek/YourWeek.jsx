import { useEffect, useRef } from 'react'
import { createSearchParams, Link } from 'react-router'
import { formatDate } from '../../domain/calendar/describeDay.js'
import { addDays } from '../../domain/dates.js'
import { getLookPieces } from '../../domain/outfit/look.js'
import Button from '../ui/Button.jsx'
import GarmentImage from '../wardrobe/GarmentImage.jsx'
import OutfitFigure from '../wardrobe/OutfitFigure.jsx'
import PencilRing from '../wardrobe/PencilRing.jsx'
import styles from './YourWeek.module.css'

/*
  What was worn in the last seven days, and one piece that is forgotten.
  place: 'sidebar', or 'home' for screens too small for that. The CSS shows only
  one of the two.
*/
function YourWeek({ week, place, onPlan }) {
  const { today, days, forgotten } = week
  const headingRef = useRef(null)
  const hasPlanned = useRef(false)
  const count = days.filter(({ look }) => look).length

  // Once planned, the piece and its button go away: keep the keyboard close by.
  useEffect(() => {
    if (!forgotten && hasPlanned.current) headingRef.current.focus()
    hasPlanned.current = false
  }, [forgotten])

  function planForgotten() {
    const { piece, date, lookId } = forgotten
    hasPlanned.current = true
    onPlan(date, lookId, `${piece.name} is on for ${describeDate(date, today)}`)
  }

  return (
    <section className={`${styles.week} ${styles[place]}`} aria-label="Your week">
      <h2 ref={headingRef} className={styles.heading} tabIndex={-1}>
        Your week{' '}
        <span className={styles.count}>
          <b>{count}</b> of 7
        </span>
      </h2>
      <ul className={styles.days}>
        {days.map((day) => (
          <li key={day.date}>
            <Day {...day} isToday={day.date === today} />
          </li>
        ))}
      </ul>

      {forgotten && (
        <div className={styles.forgotten}>
          <span className={styles.piece}>
            <GarmentImage piece={forgotten.piece} isDecorative />
          </span>
          <p>
            {forgotten.piece.name}
            <span className={styles.quiet}>
              Not worn for {forgotten.days} days
            </span>
          </p>
          <Button className={styles.wear} onClick={planForgotten}>
            Wear it {forgotten.date === addDays(today, 1) ? '' : 'on '}
            {describeDate(forgotten.date, today)}
          </Button>
        </div>
      )}
    </section>
  )
}

function describeDate(date, today) {
  return date === addDays(today, 1)
    ? 'tomorrow'
    : formatDate(date, { weekday: 'long' })
}

// Opens the look of that day on Home. A past day without one opens nothing.
function Day({ date, look, isToday }) {
  const name = isToday ? 'Today' : formatDate(date, { weekday: 'long' })
  const letter = (
    <span className={styles.letter} aria-hidden="true">
      {formatDate(date, { weekday: 'narrow' })}
    </span>
  )

  if (!look && !isToday) {
    return (
      <div className={styles.day}>
        <span className={styles.frame} />
        {letter}
        <span className="visually-hidden">{name}: nothing worn</span>
      </div>
    )
  }

  const names = look && getLookPieces(look).map((piece) => piece.name)
  return (
    <Link
      to={look ? `/home?${createSearchParams({ look: look.id })}` : '/home'}
      className={`${styles.day} ${isToday ? styles.today : ''}`}
      aria-label={`${name}: ${names?.join(', ') ?? 'nothing chosen yet'}`}
    >
      <span
        className={`${styles.frame} ${look ? styles.filled : ''}`}
        data-today-frame={isToday || undefined}
      >
        {look && <OutfitFigure look={look} isDecorative />}
      </span>
      {look && isToday && <PencilRing className={styles.ring} />}
      {letter}
    </Link>
  )
}

export default YourWeek
