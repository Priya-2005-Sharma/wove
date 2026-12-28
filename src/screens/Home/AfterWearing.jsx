import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import Button from '../../components/ui/Button.jsx'
import ButtonLink from '../../components/ui/ButtonLink.jsx'
import Icon from '../../components/ui/Icon.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import { COMFORT } from '../../domain/catalog.js'
import { getLookPieces } from '../../domain/outfit/look.js'
import styles from './AfterWearing.module.css'

const icons = { cold: 'cold', right: 'check', warm: 'home' }

/*
  Shown once a look is worn: first how it felt, then an idea for tomorrow.
  comfort: the answer, or null while there is none
  tomorrow: see suggestTomorrow
*/
function AfterWearing({ comfort, tomorrow, onRate, onPlan }) {
  const headingRef = useRef(null)
  const anotherRef = useRef(null)
  const hasRated = useRef(false)

  // The pressed answer goes away, so the keyboard moves to what replaces it.
  useEffect(() => {
    if (comfort && hasRated.current) headingRef.current?.focus()
    hasRated.current = false
  }, [comfort])

  if (!comfort) {
    return (
      <section className={styles.after}>
        <h2 id="feel">How did it feel?</h2>
        <div className={styles.answers} role="group" aria-labelledby="feel">
          {Object.entries(COMFORT).map(([id, { label }]) => (
            <Button
              key={id}
              onClick={() => {
                hasRated.current = true
                onRate(id)
              }}
            >
              <Icon name={icons[id]} />
              {label}
            </Button>
          ))}
        </div>
      </section>
    )
  }
  if (!tomorrow) return null

  const { date, isPlanned, look, nextLookId } = tomorrow
  const names = getLookPieces(look).map((piece) => piece.name)
  const plan = (lookId) => onPlan(date, lookId, 'Tomorrow is ready')

  return (
    <section className={styles.after}>
      <h2 ref={headingRef} tabIndex={-1}>
        {isPlanned ? 'Tomorrow is ready' : 'Tomorrow, maybe this'}
      </h2>
      <div className={styles.tomorrow}>
        <Link
          to="/calendar"
          className={styles.look}
          aria-label={`Tomorrow: ${names.join(', ')}. Open the calendar`}
        >
          <OutfitFigure look={look} extras={look.extras} isDecorative />
        </Link>
        <div className={styles.buttons}>
          {isPlanned ? (
            <ButtonLink to="/calendar">
              <Icon name="calendar" />
              Calendar
            </ButtonLink>
          ) : (
            <Button
              variant="primary"
              onClick={() => {
                // This button goes away.
                anotherRef.current?.focus()
                plan(look.id)
              }}
            >
              Lay it out
            </Button>
          )}
          {nextLookId && (
            <Button ref={anotherRef} onClick={() => plan(nextLookId)}>
              Another
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

export default AfterWearing
