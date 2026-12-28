import { Link } from 'react-router'
import ButtonLink from '../../components/ui/ButtonLink.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import styles from './WearChart.module.css'

function describeTimes(times) {
  if (times === 0) return 'not worn yet'
  return times === 1 ? 'worn 1 time' : `worn ${times} times`
}

/*
  One bar for each piece, most worn first. Pressing one opens its details.
  wears: [{ piece, times, isRare }]
*/
function WearChart({ wears, hasWears }) {
  if (!hasWears) {
    return (
      <Lightbox className={`${styles.chart} ${styles.empty}`}>
        <h2>Nothing worn yet</h2>
        <p>Press “Wear this” on a look, and your counts start here.</p>
        <ButtonLink to="/home">Go to Home</ButtonLink>
      </Lightbox>
    )
  }

  // The list starts with the most worn piece, so its bar is the tallest.
  const most = wears[0].times
  return (
    <Lightbox className={styles.chart}>
      <p className={styles.caption} id="times-worn">
        Times worn
      </p>
      <ul className={styles.bars} aria-labelledby="times-worn">
        {wears.map(({ piece, times, isRare }) => (
          <li key={piece.id}>
            <Link
              to={`/wardrobe/insights?piece=${piece.id}`}
              state={{ isFromChart: true }}
              preventScrollReset
              className={styles.piece}
              aria-label={`${piece.name}, ${describeTimes(times)}`}
            >
              <span>{times}</span>
              <span className={styles.picture}>
                <GarmentImage piece={piece} isDecorative />
              </span>
              <span
                className={`${styles.bar} ${isRare ? styles.rare : ''}`}
                style={{ '--share': times / most }}
              />
            </Link>
          </li>
        ))}
      </ul>
    </Lightbox>
  )
}

export default WearChart
