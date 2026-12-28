/*
  MOCK DATA: what Setup shows someone who has no clothes in Wove yet.
  The ids belong to pieces.js. Shoes are included, because no look is complete
  without them.
*/
export const mockStarterIds = ['p2', 'p4', 'p7', 'p1', 'p5', 'p9']

const shirtAndTrousers = 'top:p2|bottom:p4|layer:-|shoes:p9'
const shirtTrousersTrench = 'top:p2|bottom:p4|layer:p7|shoes:p9'
const knitAndTrousers = 'top:p1|bottom:p4|layer:-|shoes:p9'

// An example look for each occasion and style, by id
export const mockExampleLooks = {
  occasions: {
    office: shirtTrousersTrench,
    college: knitAndTrousers,
    interview: shirtAndTrousers,
    casual: 'top:p1|bottom:p5|layer:p7|shoes:p9',
    date: 'top:p2|bottom:p5|layer:-|shoes:p9',
    celebration: 'top:p2|bottom:p5|layer:p7|shoes:p9',
    weekend: 'top:p1|bottom:p4|layer:p7|shoes:p9',
  },
  styles: {
    relaxed: knitAndTrousers,
    tailored: shirtTrousersTrench,
    minimal: shirtAndTrousers,
  },
}
