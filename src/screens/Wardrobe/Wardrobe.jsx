import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

function Wardrobe() {
  return (
    <PlaceholderScreen
      name="Wardrobe"
      links={[
        { to: '/wardrobe/insights', label: 'Insights' },
        { to: '/wardrobe/sample-piece', label: 'Piece details' },
      ]}
    />
  )
}

export default Wardrobe
