import { useSearchParams } from 'react-router'
import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import OptionBar from '../../components/ui/OptionBar.jsx'
import Toast from '../../components/ui/Toast.jsx'
import NoLooks from '../../components/wardrobe/NoLooks.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import LookGrid from './LookGrid.jsx'
import styles from './Looks.module.css'
import { useLooks } from './useLooks.js'

const lists = [
  { id: 'all', label: 'All' },
  { id: 'saved', label: 'Saved' },
  { id: 'forgotten', label: 'Forgotten' },
]

/*
  Every look the wardrobe can make. The filter lives in the address, as in
  /studio/looks?show=saved, so that going back from a look returns to it.
*/
function Looks() {
  usePageTitle('Every look')
  const [searchParams, setSearchParams] = useSearchParams()
  const show = searchParams.get('show') ?? 'all'
  const { overview, list, hasFailed, toast, closeToast, toggleSaved } =
    useLooks(show)
  const isLoading = !overview || !list

  const count = overview?.lookCount
  const title =
    count > 0 ? `${count} ${count === 1 ? 'look' : 'looks'}` : 'Every look'

  const filters = [
    ...lists,
    ...(overview?.occasions ?? []).map(({ id, label }) => ({ id, label })),
  ]
  // An address with an unknown filter shows everything.
  const filter = filters.some(({ id }) => id === show) ? show : 'all'

  return (
    <>
      <ScreenHeader title={title} />

      {hasFailed && (
        <p role="alert">Your looks could not load. Please reload the page.</p>
      )}
      {isLoading && !hasFailed && (
        <p className={styles.quiet} role="status">
          Finding looks…
        </p>
      )}
      {!isLoading && count === 0 && <NoLooks missing={overview.missing} />}
      {!isLoading && count > 0 && (
        <>
          <div className={styles.filters}>
            <OptionBar
              name="Show"
              value={filter}
              options={filters}
              onChange={(id) =>
                // Changing a filter is not a step for the back button.
                setSearchParams(
                  { show: id },
                  { replace: true, preventScrollReset: true },
                )
              }
            />
          </div>
          {/* The key makes each filter start again from its first looks */}
          <LookGrid
            key={list.filter}
            filter={list.filter}
            looks={list.looks}
            isOccasion={overview.occasions.some(({ id }) => id === list.filter)}
            savedLooks={overview.savedLooks}
            onToggleSaved={toggleSaved}
          />
        </>
      )}
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}

export default Looks
