import { useId, useLayoutEffect } from 'react'
import styles from './Dialog.module.css'

/*
  A small window in the middle of the screen. It uses the browser's own
  <dialog>, which keeps the keyboard inside, closes on Escape, and gives focus
  back to what was pressed before.

  ref:     needed. Call ref.current.close() to close it
  onClose: runs after any way of closing. It should take the dialog off the page
  A button marked with data-first gets focus when it opens.
*/
function Dialog({ ref, title, onClose, children }) {
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('[data-first]')?.focus()
    // For when it leaves the page while open, as with the back button.
    return () => dialog.close()
  }, [ref])

  function handleClose({ currentTarget: dialog }) {
    // The message arrives late: by then the dialog may be open again.
    if (!dialog.open) onClose()
  }

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={(event) => {
        // The content covers it all, so this was a click beside the dialog.
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className={styles.content}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}

export default Dialog
