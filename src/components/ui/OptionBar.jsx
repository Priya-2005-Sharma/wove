import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import styles from './OptionBar.module.css'

/*
  A row of icons to choose one from. Only the chosen one shows its name, which
  saves room; the others have a tooltip, and screen readers hear every name.
  Options without an icon always show their name.
  options: [{ id, label, icon? }]
*/
function OptionBar({ name, value, options, onChange }) {
  const barRef = useRef(null)

  // On a phone the bar can be wider than the screen: centre the chosen option.
  useEffect(() => {
    const bar = barRef.current
    const chosen = bar.querySelector('[aria-pressed=true]')
    if (!chosen) return
    bar.scrollLeft =
      chosen.offsetLeft - (bar.clientWidth - chosen.offsetWidth) / 2
  }, [value])

  return (
    <div ref={barRef} className={styles.bar} role="group" aria-label={name}>
      {options.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={styles.option}
          aria-pressed={id === value}
          aria-label={label}
          title={icon && label}
          onClick={() => onChange(id)}
        >
          {icon && <Icon name={icon} />}
          {(!icon || id === value) && label}
        </button>
      ))}
    </div>
  )
}

export default OptionBar
