import { Link, useSearchParams } from 'react-router'
import ButtonLink from '../../components/ui/ButtonLink.jsx'
import Icon from '../../components/ui/Icon.jsx'
import OptionBar from '../../components/ui/OptionBar.jsx'
import GarmentTile from '../../components/wardrobe/GarmentTile.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import {
  ALL,
  ARCHIVED,
  filterPieces,
  sortPieces,
} from '../../domain/wardrobe/arrangePieces.js'
import styles from './Wardrobe.module.css'

const filters = [
  { id: ALL, label: 'All', icon: 'all' },
  { id: 'top', label: 'Tops', icon: 'top' },
  { id: 'bottom', label: 'Bottoms', icon: 'bottom' },
  { id: 'dress', label: 'Dresses', icon: 'dress' },
  { id: 'layer', label: 'Layers', icon: 'layer' },
  { id: 'shoes', label: 'Shoes', icon: 'shoes' },
  { id: 'bag', label: 'Bags', icon: 'bag' },
  { id: 'accessory', label: 'Accessories', icon: 'accessory' },
]
const archivedFilter = { id: ARCHIVED, label: 'Archived', icon: 'archived' }

const orders = [
  { id: 'added', label: 'As added', icon: 'wardrobe' },
  { id: 'color', label: 'Colour', icon: 'palette' },
  { id: 'unworn', label: 'Longest unworn', icon: 'clock' },
  { id: 'worn', label: 'Most worn', icon: 'chart' },
]

// The first option is the default, also when the address has an unknown value.
function readChoice(options, id) {
  return options.some((option) => option.id === id) ? id : options[0].id
}

/*
  Every piece, with filters and sorting. The choices live in the address, as in
  /wardrobe?show=shoes&order=color, so that going back from a piece returns to
  the same view.
*/
function PieceBrowser({ pieces, wear }) {
  const [searchParams, setSearchParams] = useSearchParams()

  const hasArchived = pieces.some((piece) => piece.availability === ARCHIVED)
  const showOptions = hasArchived ? [...filters, archivedFilter] : filters
  const show = readChoice(showOptions, searchParams.get('show'))
  const order = readChoice(orders, searchParams.get('order'))

  function choose(name, id) {
    setSearchParams(
      (current) => {
        current.set(name, id)
        return current
      },
      // Changing a filter is not a step for the back button.
      { replace: true, preventScrollReset: true },
    )
  }

  if (pieces.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>Your wardrobe is empty</h2>
        <p className={styles.quiet}>
          Start with a top, a bottom and shoes to get your first look.
        </p>
        <ButtonLink to="/wardrobe/add" variant="primary">
          <Icon name="plus" />
          Add clothes
        </ButtonLink>
      </div>
    )
  }

  const shown = sortPieces(filterPieces(pieces, show), order, wear)

  return (
    <>
      <div className={styles.options}>
        <OptionBar
          name="Show"
          value={show}
          options={showOptions}
          onChange={(id) => choose('show', id)}
        />
        <OptionBar
          name="Order"
          value={order}
          options={orders}
          onChange={(id) => choose('order', id)}
        />
      </div>

      {/* Tells screen readers how many pieces a filter leaves */}
      <p className={styles.count} role="status">
        {shown.length === 1 ? '1 piece' : `${shown.length} pieces`}
      </p>

      <Lightbox className={styles.panel}>
        {shown.length === 0 && <p>None of these yet</p>}
        <ul className={styles.grid}>
          {shown.map((piece) => (
            <li key={piece.id}>
              <GarmentTile
                piece={piece}
                number={pieces.indexOf(piece) + 1}
                daysSinceWorn={wear.daysSinceWorn[piece.id]}
              />
            </li>
          ))}
          {show !== ARCHIVED && (
            <li>
              <Link
                to="/wardrobe/add"
                className={styles.add}
                aria-label="Add clothes"
              >
                <Icon name="plus" />
              </Link>
            </li>
          )}
        </ul>
      </Lightbox>
      <div className={styles.note}>
        <PlaceholderNote pieces={shown} />
      </div>
    </>
  )
}

export default PieceBrowser
