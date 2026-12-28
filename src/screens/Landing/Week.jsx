import Icon from '../../components/ui/Icon.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import { DAYS, describeShort, toLook } from './demo.js'
import shared from './Landing.module.css'
import styles from './Week.module.css'

// The example week. The builder can plan a day here too.
function Week({ demo, state, actions }) {
  return (
    <section className={shared.section}>
      <header className={shared.header}>
        <h2>Monday to Friday, decided</h2>
        <p>Swap any day. Looks you plan above land here.</p>
      </header>
      <ol className={styles.week}>
        {DAYS.map(({ name, temperature, plan, icon }, day) => {
          const look = state.week[day]
          return (
            <li key={name}>
              <h3>{name}</h3>
              <p className={styles.plan}>
                <Icon name={icon} />
                <span>{temperature}°</span>
                <span>{plan}</span>
              </p>
              <OutfitFigure look={toLook(look, demo.pieces)} isDecorative />
              <div className={styles.foot}>
                <span role="status">{describeShort(look)}</span>
                <button
                  type="button"
                  aria-label={`Swap ${name}`}
                  onClick={() => actions.swapDay(day)}
                >
                  <Icon name="swap" />
                </button>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default Week
