import { useLayoutEffect, useRef } from 'react'
import styles from './Drawer.module.css'
import IconButton from './IconButton.jsx'

/*
  A panel that slides in over the screen: from the right, or from the bottom on
  phones. It uses the browser's own <dialog>, which keeps the keyboard inside,
  closes on Escape, and gives focus back to what was pressed before.

  ref:     needed. Call ref.current.close() to close it from outside
  title:   small text beside the close button
  onClose: runs after any way of closing. It should take the drawer off the page
*/
function Drawer({ ref, label, title, onClose, children }) {
  // The browser can send its message about closing twice. Acting on both would
  // go back two pages.
  const hasClosed = useRef(false)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    hasClosed.current = false
    // For when the drawer leaves the page while open, as with the back button.
    return () => dialog.close()
  }, [ref])

  function handleClose({ currentTarget: dialog }) {
    // The message arrives late: by then the drawer may be open again or gone.
    if (dialog.open || !dialog.isConnected || hasClosed.current) return
    hasClosed.current = true
    onClose()
  }

  // The content covers the whole dialog, so a click on the dialog itself can
  // only have landed on the dark area around it.
  function handleClick(event) {
    if (event.target === event.currentTarget) event.currentTarget.close()
  }

  return (
    <dialog
      ref={ref}
      className={styles.drawer}
      aria-label={label}
      onClose={handleClose}
      onClick={handleClick}
    >
      <div className={styles.content}>
        <div className={styles.top}>
          <span className={styles.title}>{title}</span>
          <IconButton
            icon="close"
            label="Close"
            onClick={() => ref.current.close()}
          />
        </div>
        {children}
      </div>
    </dialog>
  )
}

export default Drawer
