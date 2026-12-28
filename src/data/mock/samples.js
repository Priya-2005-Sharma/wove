/*
  MOCK DATA: clothes to try Add clothes with when there is no photo to hand.
  They have the same fields as the form, see createPiece in domain/wardrobe.
  The first matches a shirt in the sample wardrobe on purpose, to show what
  happens when someone adds a piece twice.
*/
export const mockSamples = [
  {
    label: 'A white shirt',
    category: 'top',
    subcategory: 'shirt',
    color: 'white',
  },
  {
    label: 'A green jumpsuit',
    category: 'dress',
    subcategory: 'jumpsuit',
    color: 'green',
  },
  {
    label: 'A rust cardigan',
    category: 'layer',
    subcategory: 'cardigan',
    color: 'rust',
  },
].map((sample) => ({
  ...sample,
  pattern: 'solid',
  warmth: null,
  name: '',
  photo: null,
}))
