import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

function Setup() {
  return (
    <PlaceholderScreen
      name="Setup"
      title="Where do you go?"
      links={[{ to: '/home', label: 'Continue to Home' }]}
    />
  )
}

export default Setup
