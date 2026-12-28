import Icon from './Icon.jsx'
import styles from './IconList.module.css'

// A short list with an icon before each line. items: [{ icon, text }]
function IconList({ items }) {
  return (
    <ul className={styles.list}>
      {items.map(({ icon, text }) => (
        <li key={text}>
          <Icon name={icon} />
          {text}
        </li>
      ))}
    </ul>
  )
}

export default IconList
