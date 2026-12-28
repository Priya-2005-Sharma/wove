import { useRef } from 'react'
import Button from '../ui/Button.jsx'
import Dialog from '../ui/Dialog.jsx'
import IconList from '../ui/IconList.jsx'
import styles from './KeepsDialog.module.css'

const KEPT = [
  { icon: 'camera', text: 'Photos of your clothes' },
  { icon: 'heart', text: 'Looks you save, plan and wear' },
  { icon: 'photo', text: 'Your photos stay with you' },
  { icon: 'trash', text: 'Delete means delete' },
]

// "What Wove keeps", opened from the landing page and from Sign up.
function KeepsDialog({ onClose }) {
  const dialogRef = useRef(null)

  return (
    <Dialog ref={dialogRef} title="What Wove keeps" onClose={onClose}>
      <IconList items={KEPT} />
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
  )
}

export default KeepsDialog
