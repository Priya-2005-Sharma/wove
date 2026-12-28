import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import OptionBar from '../../components/ui/OptionBar.jsx'
import Toast from '../../components/ui/Toast.jsx'
import NoLooks from '../../components/wardrobe/NoLooks.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import styles from './Calendar.module.css'
import PackView from './PackView.jsx'
import { useCalendar } from './useCalendar.js'
import WeekView from './WeekView.jsx'
import WornView from './WornView.jsx'

const views = [
  { id: 'week', label: 'Week' },
  { id: 'worn', label: 'Worn' },
  { id: 'pack', label: 'Pack' },
]

// The coming week, what was worn before, and packing for a trip. The view lives
// in the address, as in /calendar?view=pack.
function Calendar() {
  usePageTitle('Calendar')
  const [searchParams, setSearchParams] = useSearchParams()
  const { calendar, hasFailed, toast, closeToast, changePlans, toggleWorn } =
    useCalendar()
  const viewsRef = useRef(null)

  const asked = searchParams.get('view')
  const view = views.some(({ id }) => id === asked) ? asked : 'week'
  const canPlan = calendar?.missing.length === 0

  function openView(id) {
    // Changing the view is not a step for the back button.
    setSearchParams({ view: id }, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <ScreenHeader title="Calendar">
        <div ref={viewsRef}>
          <OptionBar
            name="View"
            value={view}
            options={views}
            onChange={openView}
          />
        </div>
      </ScreenHeader>

      {hasFailed && (
        <p role="alert">Your calendar could not load. Please reload the page.</p>
      )}
      {!calendar && !hasFailed && (
        <p className={styles.quiet} role="status">
          Opening your week…
        </p>
      )}
      {calendar && view === 'worn' && <WornView calendar={calendar} />}
      {calendar && view !== 'worn' && !canPlan && (
        <NoLooks missing={calendar.missing} />
      )}
      {canPlan && view === 'week' && (
        <WeekView
          calendar={calendar}
          onChangePlans={changePlans}
          onToggleWorn={toggleWorn}
        />
      )}
      {canPlan && view === 'pack' && (
        <PackView
          calendar={calendar}
          onPlan={(plans, text) => {
            openView('week')
            // The pressed button goes away, so focus moves to "Week".
            viewsRef.current.querySelector('button').focus()
            changePlans(plans, text)
          }}
        />
      )}
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}

export default Calendar
