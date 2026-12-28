/*
  MOCK DATA: what the sample person has saved, planned, worn and said.
  Dates are counted from today, so the sample never looks out of date.
*/
import { addDays, subtractDays } from '../../domain/dates.js'

export function createMockActivity(today) {
  const daysAgo = (days) => subtractDays(today, days)

  return {
    savedLooks: [
      { lookId: 'top:p2|bottom:p4|layer:p7|shoes:p9', savedOn: daysAgo(6) },
      { lookId: 'top:p1|bottom:p6|layer:-|shoes:p10', savedOn: daysAgo(4) },
    ],
    plans: [
      {
        date: addDays(today, 1),
        lookId: 'top:p1|bottom:p5|layer:-|shoes:p9',
        occasion: null,
      },
      {
        date: addDays(today, 3),
        lookId: 'top:p2|bottom:p4|layer:p7|shoes:p9',
        occasion: 'date',
      },
    ],
    wearHistory: [
      {
        id: 'w1',
        lookId: 'top:p2|bottom:p5|layer:-|shoes:p9',
        pieceIds: ['p2', 'p5', 'p9'],
        occasion: 'date',
        wornOn: daysAgo(41),
      },
      {
        id: 'w2',
        lookId: 'top:p2|bottom:p4|layer:p8|shoes:p9',
        pieceIds: ['p2', 'p4', 'p8', 'p9'],
        occasion: 'interview',
        wornOn: daysAgo(23),
      },
      {
        id: 'w3',
        lookId: 'top:p2|bottom:p4|layer:p7|shoes:p9',
        pieceIds: ['p2', 'p4', 'p7', 'p9'],
        occasion: 'office',
        wornOn: daysAgo(6),
      },
      {
        id: 'w4',
        lookId: 'top:p1|bottom:p6|layer:-|shoes:p10',
        pieceIds: ['p1', 'p6', 'p10'],
        occasion: 'college',
        wornOn: daysAgo(4),
      },
      {
        id: 'w5',
        lookId: 'top:p1|bottom:p4|layer:-|shoes:p9',
        pieceIds: ['p1', 'p4', 'p9'],
        occasion: 'office',
        wornOn: daysAgo(3),
      },
      {
        id: 'w6',
        lookId: 'top:p3|bottom:p6|layer:-|shoes:p10',
        pieceIds: ['p3', 'p6', 'p10'],
        occasion: 'weekend',
        wornOn: daysAgo(1),
      },
    ],
    feedback: [
      {
        id: 'f1',
        lookId: 'top:p1|bottom:p6|layer:-|shoes:p10',
        pieceIds: ['p1', 'p6', 'p10'],
        reaction: 'liked',
        reason: null,
        occasion: 'college',
        weather: 'cool',
        givenOn: daysAgo(4),
      },
      {
        id: 'f2',
        lookId: 'top:p2|bottom:p4|layer:p8|shoes:p9',
        pieceIds: ['p2', 'p4', 'p8', 'p9'],
        reaction: 'rejected',
        reason: 'tooDressy',
        occasion: 'office',
        weather: 'cool',
        givenOn: daysAgo(10),
      },
    ],
  }
}
