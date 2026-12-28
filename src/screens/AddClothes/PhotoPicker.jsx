import { useRef, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import styles from './PhotoPicker.module.css'

// The dashed box: choose photos, take one, or drop some on it.
function PhotoPicker({ onChoose }) {
  const [isOver, setIsOver] = useState(false)

  function drop(event) {
    event.preventDefault()
    setIsOver(false)
    onChoose([...event.dataTransfer.files])
  }

  return (
    <div
      className={`${styles.drop} ${isOver ? styles.over : ''}`}
      onDragOver={(event) => {
        // Without this, the browser would open the photo instead.
        event.preventDefault()
        setIsOver(true)
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={drop}
    >
      <span className={styles.picture}>
        <Icon name="photo" />
      </span>
      <div className={styles.buttons}>
        <FileButton variant="primary" onChoose={onChoose} multiple>
          Choose photos
        </FileButton>
        {/* Phones open the camera. Computers show their files instead. */}
        <FileButton onChoose={onChoose} capture="environment">
          <Icon name="camera" />
          Camera
        </FileButton>
      </div>
      <p>One or several, on a plain surface</p>
    </div>
  )
}

// A normal button that opens the hidden file field beside it.
function FileButton({ variant, onChoose, children, ...inputProps }) {
  const inputRef = useRef(null)

  function choose(event) {
    const files = [...event.target.files]
    // Emptied, so that the same photo can be chosen again.
    event.target.value = ''
    onChoose(files)
  }

  return (
    <>
      <Button variant={variant} onClick={() => inputRef.current.click()}>
        {children}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={choose}
        {...inputProps}
      />
    </>
  )
}

export default PhotoPicker
