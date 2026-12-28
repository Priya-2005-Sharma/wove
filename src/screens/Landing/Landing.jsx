import { usePageTitle } from '../../hooks/usePageTitle.js'
import Builder from './Builder.jsx'
import Closing from './Closing.jsx'
import Finds from './Finds.jsx'
import Hero from './Hero.jsx'
import HowItWorks from './HowItWorks.jsx'
import styles from './Landing.module.css'
import Trip from './Trip.jsx'
import { useLanding } from './useLanding.js'
import Week from './Week.jsx'

// The first page a visitor sees, with an example wardrobe to play with.
function Landing() {
  usePageTitle('')
  return <LandingContent {...useLanding()} />
}

export function LandingContent({
  demo,
  hasFailed,
  state,
  builderRef,
  actions,
}) {
  const shared = { demo, state, actions }

  return (
    <div className={styles.landing}>
      <Hero {...shared} />
      {hasFailed && (
        <p className={styles.failed} role="alert">
          The example clothes could not load. Please reload the page.
        </p>
      )}
      {demo && (
        <>
          <Builder {...shared} headingRef={builderRef} />
          <HowItWorks demo={demo} />
          <Week {...shared} />
          <Finds {...shared} />
          <Trip trips={demo.trips} />
          <Closing pieces={demo.pieces} />
        </>
      )}
    </div>
  )
}

export default Landing
