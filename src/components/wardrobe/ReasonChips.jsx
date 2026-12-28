import { useState } from 'react'
import Icon from '../ui/Icon.jsx'
import styles from './ReasonChips.module.css'

// rule (see scoreLook.js) -> the icon and short label on its chip
const chips = {
  season: { icon: 'calendar', label: 'Season' },
  colors: { icon: 'palette', label: 'Colour' },
  style: { icon: 'studio', label: 'Style' },
  taste: { icon: 'heart', label: 'Taste' },
  wornLately: { icon: 'clock', label: 'Worn lately' },
  rested: { icon: 'clock', label: 'Rested' },
  likes: { icon: 'heart', label: 'Liked' },
}

/*
  Why a look was suggested. Each chip has a tick or an exclamation mark, and
  pressing it shows the full reason underneath.
*/
function ReasonChips({ reasons, occasion, weather }) {
  const [openRule, setOpenRule] = useState(null)
  const open = reasons.find((reason) => reason.rule === openRule)

  function getChip(rule) {
    if (rule === 'occasion') {
      return { icon: 'occasion', label: occasion.label.replace('The o', 'O') }
    }
    if (rule === 'warmth') {
      return { icon: weather.id, label: `${weather.temperature}°` }
    }
    return chips[rule]
  }

  return (
    <div>
      <div className={styles.chips} role="group" aria-label="Why this look">
        {reasons.map(({ rule, ok, text }) => {
          const { icon, label } = getChip(rule)
          return (
            <button
              key={rule}
              type="button"
              className={`${styles.chip} ${ok ? '' : styles.problem}`}
              aria-expanded={rule === openRule}
              aria-label={`${label}, ${ok ? 'good' : 'not ideal'}: ${text}`}
              onClick={() => setOpenRule(rule === openRule ? null : rule)}
            >
              <Icon name={icon} />
              <span className={styles.badge}>
                <Icon name={ok ? 'check' : 'alert'} />
              </span>
              {label}
            </button>
          )
        })}
      </div>
      {open && <p className={styles.reason}>{open.text}</p>}
    </div>
  )
}

export default ReasonChips
