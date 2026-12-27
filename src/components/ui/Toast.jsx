import { useEffect, useState } from 'react'
import styles from './Toast.module.css'

const SECONDS = 7

/*
  A short message at the bottom of the screen that leaves by itself, but waits
  while the mouse or keyboard is on it. The outer box is always on the page,
  because screen readers only announce changes inside a box they already know.
  toast: null, or { text, onUndo }
*/
function Toast({ toast, onClose }) {
  const [isHeld, setIsHeld] = useState(false)

  useEffect(() => {
    if (!toast || isHeld) return
    const timer = setTimeout(onClose, SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [toast, isHeld, onClose])

  function undo() {
    setIsHeld(false)
    onClose()
    toast.onUndo()
  }

  return (
    <div className={styles.place} role="status">
      {toast && (
        <div
          className={styles.toast}
          onPointerEnter={() => setIsHeld(true)}
          onPointerLeave={() => setIsHeld(false)}
          onFocus={() => setIsHeld(true)}
          onBlur={() => setIsHeld(false)}
        >
          <span>{toast.text}</span>
          {toast.onUndo && (
            <button type="button" className={styles.undo} onClick={undo}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Toast
