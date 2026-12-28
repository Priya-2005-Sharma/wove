import { useRef, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Dialog from '../../components/ui/Dialog.jsx'
import Icon from '../../components/ui/Icon.jsx'
import ExportDialog from './ExportDialog.jsx'
import styles from './Profile.module.css'

const FACTS = [
  {
    icon: 'lock',
    title: 'Private by default',
    text: 'Only you see your wardrobe',
  },
  {
    icon: 'photo',
    title: 'Your photos stay with you',
    text: 'They are opened in this browser tab, and never sent or saved',
  },
  {
    icon: 'trash',
    title: 'Delete means delete',
    text: 'The photo, the piece and every saved look that used it',
  },
  {
    icon: 'info',
    title: 'Prototype',
    text: 'Nothing leaves this page, and it resets when you reload',
  },
]

// What happens to the person's data, and the buttons to take or delete it.
function Privacy({ pieceCount, actions }) {
  const [dialog, setDialog] = useState(null)
  const headingRef = useRef(null)
  const close = () => setDialog(null)

  return (
    <section>
      <h2 ref={headingRef} tabIndex={-1}>
        Privacy
      </h2>
      <div>
        {FACTS.map(({ icon, title, text }) => (
          <details key={title} className={styles.fact}>
            <summary>
              <Icon name={icon} />
              {title}
            </summary>
            <p>{text}</p>
          </details>
        ))}
      </div>
      <div className={styles.actions}>
        <Button onClick={() => setDialog('export')}>
          <Icon name="export" />
          Export
        </Button>
        {pieceCount > 0 ? (
          <Button className={styles.delete} onClick={() => setDialog('delete')}>
            <Icon name="trash" />
            Delete all {pieceCount}
          </Button>
        ) : (
          <Button
            onClick={() => {
              headingRef.current.focus()
              actions.restoreSamples()
            }}
          >
            Use the samples
          </Button>
        )}
      </div>

      {dialog === 'export' && <ExportDialog onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog
          pieceCount={pieceCount}
          onClose={close}
          onDelete={() => {
            headingRef.current.focus()
            actions.deleteAll()
          }}
        />
      )}
    </section>
  )
}

function DeleteDialog({ pieceCount, onClose, onDelete }) {
  const ref = useRef(null)
  return (
    <Dialog
      ref={ref}
      title={
        pieceCount === 1 ? 'Delete your piece?' : `Delete all ${pieceCount} pieces?`
      }
      onClose={onClose}
    >
      <p>Their photos, your looks, your plans and what you wore go too. No undo.</p>
      <div className={styles.actions}>
        <Button data-first onClick={() => ref.current.close()}>
          Keep them
        </Button>
        <Button
          className={styles.delete}
          onClick={() => {
            // Closed first, because closing moves focus to the old button.
            ref.current.close()
            onDelete()
          }}
        >
          Delete everything
        </Button>
      </div>
    </Dialog>
  )
}

export default Privacy
