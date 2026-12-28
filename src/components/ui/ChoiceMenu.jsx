import { useEffect, useRef, useState } from 'react'
import styles from './ChoiceMenu.module.css'
import Icon from './Icon.jsx'

/*
  A button that opens a short list to choose one thing from. On phones the list
  slides up from the bottom. Keys: arrows move, Enter chooses, Escape closes.
  options: [{ id, label }]
  align: the side of the button that the list lines up with, 'start' or 'end'
*/
function ChoiceMenu({
  name,
  value,
  options,
  hint,
  align = 'end',
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const buttonRef = useRef(null)
  const listRef = useRef(null)
  const chosen = options.find((option) => option.id === value)

  // Opening moves focus to the current choice, so the arrow keys work at once.
  useEffect(() => {
    if (isOpen) listRef.current.querySelector('[aria-checked=true]')?.focus()
  }, [isOpen])

  function close() {
    setIsOpen(false)
    buttonRef.current.focus()
  }

  function choose(id) {
    close()
    if (id !== value) onChange(id)
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'Tab') {
      setIsOpen(false)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const items = [...listRef.current.querySelectorAll('button')]
      const step = event.key === 'ArrowDown' ? 1 : -1
      const position = items.indexOf(document.activeElement) + step
      items[(position + items.length) % items.length].focus()
    }
  }

  return (
    <div className={styles.menu}>
      <button
        type="button"
        ref={buttonRef}
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`${name}: ${chosen.label}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {chosen.label}
      </button>
      {isOpen && (
        <>
          {/* Covers the page, so a click anywhere else closes the list */}
          <div className={styles.veil} onClick={close} />
          <div
            className={`${styles.sheet} ${styles[align]}`}
            onKeyDown={handleKeyDown}
          >
            {hint && <p className={styles.hint}>{hint}</p>}
            <div role="menu" aria-label={name} ref={listRef}>
              {options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={option.id === value}
                  tabIndex={-1}
                  className={styles.option}
                  onClick={() => choose(option.id)}
                >
                  {option.label}
                  {option.id === value && <Icon name="check" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default ChoiceMenu
