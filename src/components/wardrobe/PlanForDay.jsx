import { useRef, useState } from 'react'
import {
  formatDate,
  getDayInSentence,
} from '../../domain/calendar/describeDay.js'
import { changeDay, readWeek } from '../../domain/calendar/planWeek.js'
import * as service from '../../services/wardrobeService.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import styles from './PlanForDay.module.css'

const FAILED = { text: 'That did not work. Please try again.' }

/*
  A button that puts a look in the calendar. Pressing it shows the coming seven
  days. Place it in a row with "flex-wrap: wrap": the days go below that row.
  onToast: shows a message, { text, onUndo }
*/
function PlanForDay({ lookId, occasion, onToast }) {
  // null while closed, then { week, today }
  const [open, setOpen] = useState(null)
  const buttonRef = useRef(null)

  async function toggle() {
    if (open) {
      setOpen(null)
      return
    }
    try {
      const [plans, pieces, occasions, context] = await Promise.all([
        service.getPlans(),
        service.getPieces(),
        service.getOccasions(),
        service.getLookContext(),
      ])
      const week = readWeek({ plans, pieces, occasions, context })
      setOpen({ week, today: context.today })
    } catch {
      onToast(FAILED)
    }
  }

  async function plan(date) {
    const { today } = open
    setOpen(null)
    buttonRef.current.focus()
    try {
      // Asked again, because Undo can have changed them since the days opened.
      const plans = await service.getPlans()
      await service.savePlans(changeDay(plans, date, { lookId, occasion }))
      onToast({
        text: `Planned for ${getDayInSentence(date, today)}`,
        onUndo: () => service.savePlans(plans).catch(() => onToast(FAILED)),
      })
    } catch {
      onToast(FAILED)
    }
  }

  return (
    <>
      <Button
        ref={buttonRef}
        className={styles.button}
        aria-label="Plan for a day"
        title="Plan for a day"
        aria-expanded={Boolean(open)}
        onClick={toggle}
      >
        <Icon name="calendar" />
      </Button>
      {open && (
        <div className={styles.days} role="group" aria-label="Choose a day">
          {open.week.map(({ date, look }) => (
            <button
              key={date}
              type="button"
              className={look ? styles.taken : ''}
              aria-label={`Plan for ${getDayInSentence(date, open.today)}${
                look ? ', replacing what is there' : ''
              }`}
              onClick={() => plan(date)}
            >
              {formatDate(date, { weekday: 'short' })}
              <span>{formatDate(date, { day: 'numeric' })}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

export default PlanForDay
