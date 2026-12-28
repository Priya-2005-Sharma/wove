import { useRef, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Dialog from '../../components/ui/Dialog.jsx'
import Icon from '../../components/ui/Icon.jsx'
import GarmentImage from '../../components/wardrobe/GarmentImage.jsx'
import styles from './Closing.module.css'
import { RAIL } from './demo.js'
import StartLink from './StartLink.jsx'

const PROMISES = [
  { icon: 'lock', text: 'Private by default' },
  { icon: 'photo', text: 'Your photos stay with you' },
  { icon: 'trash', text: 'Delete means delete' },
]
const KEPT = [
  { icon: 'camera', text: 'Photos of your clothes' },
  { icon: 'heart', text: 'Looks you save, plan and wear' },
]

// The last invitation, and the footer.
function Closing({ pieces }) {
  const [isOpen, setIsOpen] = useState(false)
  const dialogRef = useRef(null)

  return (
    <>
      <section className={styles.closing}>
        <h2>Your clothes are already good</h2>
        <div>
          <StartLink className={styles.start} />
          <List items={PROMISES} />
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

      {isOpen && (
        <Dialog
          ref={dialogRef}
          title="What Wove keeps"
          onClose={() => setIsOpen(false)}
        >
          <List items={[...KEPT, ...PROMISES.slice(1)]} />
          <p className={styles.quiet}>Prototype: nothing leaves this page.</p>
          <Button
            variant="primary"
            className={styles.good}
            data-first
            onClick={() => dialogRef.current.close()}
          >
            Good
          </Button>
        </Dialog>
      )}
    </>
  )
}

function List({ items }) {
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

export default Closing
