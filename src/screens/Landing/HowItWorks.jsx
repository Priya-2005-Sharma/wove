import { useState } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import { toLook, WEATHER } from './demo.js'
import styles from './HowItWorks.module.css'
import shared from './Landing.module.css'

// Two small demonstrations: from photo to clothes, and clothes for the weather.
function HowItWorks({ demo }) {
  const [split, setSplit] = useState(50)
  const [weather, setWeather] = useState('cool')
  const { shirt } = demo.pieces
  const { temperature, text, look } = WEATHER[weather]

  return (
    <section className={`${shared.band} ${styles.how}`}>
      <header className={shared.header}>
        <h2>One photo each, then get dressed</h2>
      </header>
      <div className={styles.pair}>
        <figure>
          {/* The same shirt twice. The slider moves the line between them. */}
          <div className={styles.photo} style={{ '--split': `${split}%` }}>
            <div className={styles.before}>
              <GarmentImage piece={shirt} isDecorative />
            </div>
            <div className={styles.after}>
              <GarmentImage piece={shirt} isDecorative />
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={split}
              aria-label="Slide between your photo and the cut out shirt"
              onChange={(event) => setSplit(event.target.value)}
            />
            <span className={styles.line} aria-hidden="true">
              <Icon name="swap" />
            </span>
          </div>
          <figcaption>
            <b>Digitise</b>
            Drag to lift the shirt off the bed
          </figcaption>
        </figure>

        <figure>
          <div className={`${styles.sky} ${styles[weather]}`}>
            <b className={styles.degrees} aria-hidden="true">
              {temperature}°
            </b>
            <div className={styles.dressed}>
              <OutfitFigure look={toLook(look, demo.pieces)} isDecorative />
            </div>
            <div className={styles.weather} role="group" aria-label="Weather">
              {Object.entries(WEATHER).map(([id, { label }]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === weather}
                  aria-label={label}
                  title={label}
                  onClick={() => setWeather(id)}
                >
                  <Icon name={id} />
                </button>
              ))}
            </div>
          </div>
          <figcaption role="status">
            <b>Get dressed</b>
            {text}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

export default HowItWorks
