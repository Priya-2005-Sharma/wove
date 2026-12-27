import PlaceholderScreen from '../../components/layout/PlaceholderScreen.jsx'

// The design uses today's date as Home's heading, such as "Sunday 27 December".
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

function Home() {
  return <PlaceholderScreen name="Home" title={dateFormat.format(new Date())} />
}

export default Home
