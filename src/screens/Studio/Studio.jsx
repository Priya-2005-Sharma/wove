import Toast from '../../components/ui/Toast.jsx'
import NoLooks from '../../components/wardrobe/NoLooks.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import Canvas from './Canvas.jsx'
import Dock from './Dock.jsx'
import SidePanel from './SidePanel.jsx'
import styles from './Studio.module.css'
import { useStudio } from './useStudio.js'

// Build a look: pick a place in the dock, then a piece for it in the panel.
function Studio() {
  usePageTitle('Look Studio')
  const { studio, hasFailed, outfit, toast, closeToast, ...rest } = useStudio()
  const { place, pins, canUndo, canRedo, actions } = rest

  // Ctrl+Z and Ctrl+Y, or Cmd+Z and Shift+Cmd+Z on a Mac
  function handleKeyDown(event) {
    if (!event.ctrlKey && !event.metaKey) return
    const key = event.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    event.preventDefault()
    if (key === 'z' && !event.shiftKey) actions.undo()
    else actions.redo()
  }

  return (
    <>
      {/* The design has no visible heading, so the outfit gets the space */}
      <h1 className={styles.hidden} tabIndex={-1}>
        Look Studio
      </h1>

      {hasFailed && (
        <p role="alert">Look Studio could not load. Please reload the page.</p>
      )}
      {!studio && !hasFailed && (
        <p className={styles.loading} role="status">
          Laying out your clothes…
        </p>
      )}
      {studio && !outfit && <NoLooks missing={studio.missing} />}
      {studio && outfit && (
        <div className={styles.studio} onKeyDown={handleKeyDown}>
          <Dock
            outfit={outfit}
            place={place}
            pins={pins}
            context={studio.context}
            onChoose={actions.setPlace}
          />
          <Canvas
            outfit={outfit}
            place={place}
            canUndo={canUndo}
            canRedo={canRedo}
            actions={actions}
          />
          <SidePanel
            studio={studio}
            outfit={outfit}
            place={place}
            pins={pins}
            actions={actions}
          />
          <PlaceholderNote pieces={studio.pieces} />
        </div>
      )}
      <Toast toast={toast} onClose={closeToast} />
    </>
  )
}

export default Studio
