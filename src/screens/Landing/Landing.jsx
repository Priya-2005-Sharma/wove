import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

function Landing() {
  return (
    <PlaceholderScreen
      title="Smarter outfits from the clothes you already own."
      links={[{ to: '/signup', label: 'Start with five items' }]}
    />
  )
}

export default Landing
