import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

// Insights is a second view of the wardrobe, so the design keeps that heading.
function Insights() {
  return (
    <PlaceholderScreen
      name="Insights"
      title="Wardrobe"
      links={[{ to: '/wardrobe', label: 'Pieces' }]}
    />
  )
}

export default Insights
