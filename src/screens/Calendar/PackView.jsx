import { useMemo, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import OptionBar from '../../components/ui/OptionBar.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import { packTrip } from '../../domain/calendar/packTrip.js'
import { changeDay, getWeekDates } from '../../domain/calendar/planWeek.js'
import styles from './PackView.module.css'

const TRIP_OCCASION = 'casual'

// Works out the smallest bag for a trip, with another outfit for every day.
function PackView({ calendar, onPlan }) {
  const { pieces, occasions, weatherOptions, plans, context } = calendar
  const [nights, setNights] = useState(4)
  const [weather, setWeather] = useState(context.weather.id)

  // Trying many bags takes some work, so useMemo only repeats it when needed.
  const trip = useMemo(
    () =>
      packTrip(nights, pieces, {
        ...context,
        occasion: occasions.find(({ id }) => id === TRIP_OCCASION),
        weather: weatherOptions.find(({ id }) => id === weather),
      }),
    [nights, weather, pieces, occasions, weatherOptions, context],
  )
  const looksText = trip.looks.length === 1 ? 'look' : 'looks'

  function planTrip() {
    const dates = getWeekDates(context.today)
    const planned = trip.looks.reduce(
      (current, look, index) =>
        changeDay(current, dates[index], {
          lookId: look.id,
          occasion: TRIP_OCCASION,
        }),
      plans,
    )
    onPlan(planned, 'Your trip is in the calendar')
  }

  return (
    <div className={styles.pack}>
      <div className={styles.trip}>
        <p className={styles.counts} role="status">
          <span>
            <b>{trip.pieces.length}</b> pieces
          </span>{' '}
          <span>
            <b>{trip.looks.length}</b> {looksText}
          </span>
        </p>
        <label className={styles.nights}>
          {nights === 1 ? '1 night' : `${nights} nights`}
          <input
            type="range"
            min="1"
            max="6"
            value={nights}
            onChange={(event) => setNights(Number(event.target.value))}
          />
        </label>
        <OptionBar
          name="Weather there"
          value={weather}
          options={weatherOptions.map(({ id, label }) => ({
            id,
            label,
            icon: id,
          }))}
          onChange={setWeather}
        />
        {trip.looks.length <= nights && (
          <p className={styles.quiet}>
            That is every outfit you have for this trip. Wear one twice.
          </p>
        )}
        <Button variant="primary" onClick={planTrip}>
          Plan from today
        </Button>
      </div>

      <Lightbox>
        <ul className={styles.pieces} aria-label="What to pack">
          {trip.pieces.map((piece) => (
            <li key={piece.id}>
              <GarmentImage piece={piece} />
            </li>
          ))}
        </ul>
      </Lightbox>
    </div>
  )
}

export default PackView
