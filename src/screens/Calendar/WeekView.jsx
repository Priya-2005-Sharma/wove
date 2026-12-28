import { useRef, useState } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import Lightbox from '../../components/wardrobe/Lightbox.jsx'
import OutfitFigure from '../../components/wardrobe/OutfitFigure.jsx'
import PencilRing from '../../components/wardrobe/PencilRing.jsx'
import PlaceholderNote from '../../components/wardrobe/PlaceholderNote.jsx'
import {
  formatDate,
  getDayInSentence,
  getDayName,
} from '../../domain/calendar/describeDay.js'
import {
  changeDay,
  fillWeek,
  findRepeat,
  readWeek,
  swapDays,
} from '../../domain/calendar/planWeek.js'
import { getLookPieces } from '../../domain/outfit/look.js'
import styles from './Calendar.module.css'
import DayPanel from './DayPanel.jsx'

/*
  Seven days side by side, with the chosen day's details below. With a mouse, a
  look can also be dragged from one day to another, or from the suggestions.
  Every drag can be done with buttons too.
*/
function WeekView({ calendar, onChangePlans, onToggleWorn }) {
  const { plans, context } = calendar
  const { today } = context
  const [chosenDate, setChosenDate] = useState(today)
  // During a drag: { date } or { lookId }
  const [dragged, setDragged] = useState(null)
  const [overDate, setOverDate] = useState(null)
  const daysRef = useRef(null)

  const week = readWeek(calendar)
  // The chosen day can be over when the app stays open past midnight.
  const day = week.find(({ date }) => date === chosenDate) ?? week[0]
  const repeat = findRepeat(week)

  // For actions whose own button goes away.
  function focusChosenDay() {
    daysRef.current.querySelector('[aria-pressed=true]').focus()
  }

  // step: 1 for a day later, -1 for a day earlier
  function moveLook(step) {
    const index = week.indexOf(day) + step
    if (!week[index]) return
    onChangePlans(swapDays(plans, day.date, week[index].date))
    setChosenDate(week[index].date)
    // On a phone the days scroll sideways, so keep the moved look in view.
    const list = daysRef.current
    list.scrollTo({ left: list.children[index].offsetLeft - list.offsetLeft })
  }

  function endDrag() {
    setDragged(null)
    setOverDate(null)
  }

  function drop(date) {
    if (dragged.lookId) {
      onChangePlans(changeDay(plans, date, { lookId: dragged.lookId }))
    } else if (dragged.date !== date) {
      onChangePlans(swapDays(plans, dragged.date, date))
    }
    setChosenDate(date)
    endDrag()
  }

  return (
    <>
      <Lightbox className={styles.calendar}>
        <ul ref={daysRef} className={styles.week}>
          {week.map((item) => (
            <Day
              key={item.date}
              day={item}
              today={today}
              isChosen={item === day}
              isOver={item.date === overDate}
              onChoose={() => setChosenDate(item.date)}
              dragEvents={{
                draggable: Boolean(item.look),
                onDragStart: (event) => {
                  // Firefox only starts a drag that carries some text.
                  event.dataTransfer.setData('text/plain', item.date)
                  setDragged({ date: item.date })
                },
                onDragEnd: endDrag,
                onDragOver: (event) => {
                  if (!dragged) return
                  // The browser refuses a drop unless this is called.
                  event.preventDefault()
                  setOverDate(item.date)
                },
                onDrop: (event) => {
                  if (!dragged) return
                  event.preventDefault()
                  drop(item.date)
                },
              }}
            />
          ))}
        </ul>
      </Lightbox>

      <DayPanel
        day={day}
        calendar={calendar}
        isFirst={day === week[0]}
        isLast={day === week.at(-1)}
        isWeekFull={week.every(({ look }) => look)}
        onPlan={(changes) =>
          onChangePlans(changeDay(plans, day.date, changes))
        }
        onMove={moveLook}
        onClear={() => {
          onChangePlans(
            changeDay(plans, day.date, { lookId: null }),
            `${getDayName(day.date, today)} is free again`,
          )
          focusChosenDay()
        }}
        onFill={() => {
          onChangePlans(fillWeek(calendar), 'Week filled')
          focusChosenDay()
        }}
        onToggleWorn={() => onToggleWorn(day)}
        onDragLook={(lookId) => setDragged({ lookId })}
        onDragEnd={endDrag}
      />

      <div className={styles.notes}>
        {repeat && (
          <p>
            {`${repeat.piece.name}: planned ${
              repeat.dates.length === 2 ? 'twice' : `${repeat.dates.length} times`
            }. Wash it after ${getDayInSentence(
              repeat.dates[0],
              today,
            )}.`}
          </p>
        )}
        <PlaceholderNote
          pieces={week.flatMap(({ look }) => (look ? getLookPieces(look) : []))}
        />
      </div>
    </>
  )
}

function Day({ day, today, isChosen, isOver, onChoose, dragEvents }) {
  const { date, look, isBlocked } = day
  const name = getDayName(date, today)
  const number = formatDate(date, { day: 'numeric' })

  let plan = isBlocked ? 'a piece is not available' : 'nothing planned yet'
  if (look) {
    plan = getLookPieces(look)
      .map((piece) => piece.name)
      .join(', ')
  }

  return (
    <li className={isOver ? styles.over : ''} {...dragEvents}>
      <button
        type="button"
        className={styles.day}
        aria-pressed={isChosen}
        aria-label={`${name} ${number}: ${plan}`}
        onClick={onChoose}
      >
        <span className={styles.figure}>
          {look ? (
            <OutfitFigure look={look} extras={look.extras} isDecorative />
          ) : (
            <span className={styles.free}>
              <Icon name={isBlocked ? 'laundry' : 'plus'} />
            </span>
          )}
        </span>
        {name}
        <span className={styles.number}>{number}</span>
        {isChosen && <PencilRing className={styles.ring} />}
      </button>
    </li>
  )
}

export default WeekView
