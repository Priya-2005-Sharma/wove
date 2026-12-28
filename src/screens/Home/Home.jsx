import { useLocation, useOutletContext, useSearchParams } from 'react-router'
import ScreenHeader from '../../components/layout/ScreenHeader.jsx'
import ChoiceMenu from '../../components/ui/ChoiceMenu.jsx'
import Toast from '../../components/ui/Toast.jsx'
import NoLooks from '../../components/wardrobe/NoLooks.jsx'
import YourWeek from '../../components/yourWeek/YourWeek.jsx'
import { STYLES } from '../../domain/catalog.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import styles from './Home.module.css'
import TodaysLook from './TodaysLook.jsx'
import { useHome } from './useHome.js'

// The design uses today's date as Home's heading, such as "Sunday 27 December".
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const styleOptions = Object.entries(STYLES).map(([id, { label }]) => ({
  id,
  label,
}))

/*
  An address such as /home?look=... opens that look, which "Your week" uses. The
  key starts Home afresh each time, also when the same day is pressed twice.
*/
function Home() {
  const [searchParams] = useSearchParams()
  const { key } = useLocation()
  const lookId = searchParams.get('look')
  return <HomeScreen key={lookId ? key : 'home'} lookId={lookId} />
}

function HomeScreen({ lookId }) {
  usePageTitle('Home')
  const { home, hasFailed, toast, closeToast, actions } = useHome(lookId)
  const { week, planDay } = useOutletContext()

  return (
    <div className={styles.home}>
      <ScreenHeader title={dateFormat.format(new Date())}>
        {home && (
          <div className={styles.choices}>
            <ChoiceMenu
              name="Weather"
              value={home.choices.weather}
              options={home.weatherOptions.map((option) => ({
                id: option.id,
                label: `${option.label}, ${option.temperature}°`,
              }))}
              hint="Sample forecast. Change it to see the look react."
              onChange={(weather) => actions.choose({ weather })}
            />
            <ChoiceMenu
              name="Occasion"
              value={home.choices.occasion}
              options={home.occasions}
              onChange={(occasion) => actions.choose({ occasion })}
            />
            <ChoiceMenu
              name="Style"
              value={home.choices.style}
              options={styleOptions}
              onChange={(style) => actions.choose({ style })}
            />
          </div>
        )}
      </ScreenHeader>

      {hasFailed && (
        <p role="alert">Home could not load. Please reload the page.</p>
      )}
      {!home && !hasFailed && (
        <p className={styles.loading} role="status">
          Finding looks…
        </p>
      )}
      {home?.look && (
        <TodaysLook
          home={home}
          actions={actions}
          tomorrow={week?.tomorrow}
          onPlanDay={planDay}
        />
      )}
      {home?.look && week && (
        <YourWeek week={week} place="home" onPlan={planDay} />
      )}
      {home && !home.look && <NoLooks missing={home.missing} />}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  )
}

export default Home
