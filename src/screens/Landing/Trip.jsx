import { useState } from 'react'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import { describeTrip } from './demo.js'
import shared from './Landing.module.css'
import styles from './Trip.module.css'

const LABELS = { 2: 'A weekend', 4: 'Four nights', 6: 'A week' }

// A suitcase, packed for a few lengths of trip.
function Trip({ trips }) {
  const [nights, setNights] = useState(4)
  const trip = trips.find((option) => option.nights === nights)

  return (
    <section className={shared.section}>
      <header className={shared.header}>
        <h2 role="status">{describeTrip(trip)}</h2>
        <div className={styles.lengths} role="group" aria-label="How long">
          {trips.map((option) => (
            <button
              key={option.nights}
              type="button"
              aria-pressed={option.nights === nights}
              onClick={() => setNights(option.nights)}
            >
              {LABELS[option.nights]}
            </button>
          ))}
        </div>
      </header>
      <div className={styles.suitcase}>
        <ul aria-label="What goes in">
          {trip.pieces.map((piece) => (
            <li key={piece.id}>
              <GarmentImage piece={piece} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Trip
