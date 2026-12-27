import { Link } from 'react-router'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import ScreenHeader from './ScreenHeader.jsx'
import styles from './PlaceholderScreen.module.css'

/*
  TEMPORARY: stands in for screens that are not built yet.
  Delete this file once no screen uses it.
  name: browser tab text. title: heading, if it differs from the name.
  hideTitle: keeps the heading for screen readers only.
*/
function PlaceholderScreen({
  name,
  title = name,
  hideTitle = false,
  links = [],
  children,
}) {
  usePageTitle(name)

  return (
    <>
      {hideTitle ? (
        <h1 className={styles.hiddenTitle} tabIndex={-1}>
          {title}
        </h1>
      ) : (
        <ScreenHeader title={title} />
      )}
      <div className={styles.body}>
        <p>Placeholder: this screen is not built yet.</p>
        {children}
        {links.length > 0 && (
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

export default PlaceholderScreen
