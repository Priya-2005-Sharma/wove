import { useEffect, useRef, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Dialog from '../../components/ui/Dialog.jsx'
import * as service from '../../services/wardrobeService.js'
import styles from './Profile.module.css'

// All the data as text (JSON), to copy.
function ExportDialog({ onClose }) {
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')
  const dialogRef = useRef(null)
  const textRef = useRef(null)

  useEffect(() => {
    service.getEverything().then(
      (everything) => setText(JSON.stringify(everything, null, 2)),
      () => setMessage('That did not work. Please try again.'),
    )
  }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Copied')
    } catch {
      // Some browsers do not allow it, so the person can finish by hand.
      textRef.current.focus()
      textRef.current.select()
      setMessage('Selected. Press Ctrl or ⌘ and C')
    }
  }

  return (
    <Dialog ref={dialogRef} title="Everything Wove holds" onClose={onClose}>
      <textarea
        ref={textRef}
        className={styles.export}
        aria-label="Your wardrobe as text"
        readOnly
        value={text}
      />
      <div className={styles.actions}>
        <Button variant="primary" data-first onClick={copy}>
          Copy it all
        </Button>
        <Button onClick={() => dialogRef.current.close()}>Close</Button>
      </div>
      <p className={styles.quiet} role="status">
        {message}
      </p>
    </Dialog>
  )
}

export default ExportDialog
