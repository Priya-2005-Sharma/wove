import Icon from '../../components/ui/Icon.jsx'
import styles from './ChipGroup.module.css'

/*
  A few boxes to choose one from. With icons, only the chosen one shows its
  name; the others have a tooltip, and screen readers hear every name.
  options: [{ id, label, icon? }]
*/
function ChipGroup({ ref, name, value, options, describedBy, onChange }) {
  return (
    <div
      ref={ref}
      className={styles.chips}
      role="group"
      aria-label={name}
      aria-describedby={describedBy}
    >
      {options.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={styles.chip}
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

export default ChipGroup
