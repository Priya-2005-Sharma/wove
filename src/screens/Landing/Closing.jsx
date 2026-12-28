import { useState } from 'react'
import KeepsDialog from '../../components/layout/KeepsDialog.jsx'
import IconList from '../../components/ui/IconList.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import styles from './Closing.module.css'
import { RAIL } from './demo.js'
import StartLink from './StartLink.jsx'

const PROMISES = [
  { icon: 'lock', text: 'Private by default' },
  { icon: 'photo', text: 'Your photos stay with you' },
  { icon: 'trash', text: 'Delete means delete' },
]

// The last invitation, and the footer.
function Closing({ pieces }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <section className={styles.closing}>
        <h2>Your clothes are already good</h2>
        <div>
          <StartLink className={styles.start} />
          <div className={styles.promises}>
            <IconList items={PROMISES} />
          </div>
        </div>
        <div className={styles.row} aria-hidden="true">
          {RAIL.map((name) => (
            <span key={name}>
              <GarmentImage piece={pieces[name]} isDecorative />
            </span>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <span>Wove is a design prototype, not a live service</span>
        <button type="button" onClick={() => setIsOpen(true)}>
          What Wove keeps
        </button>
      </footer>

      {isOpen && <KeepsDialog onClose={() => setIsOpen(false)} />}
    </>
  )
}

export default Closing
