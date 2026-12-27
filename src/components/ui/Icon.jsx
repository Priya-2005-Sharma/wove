// Line icons from the Variant B design, drawn on a 24 by 24 grid.
const shapes = {
  home: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </>
  ),
  wardrobe: (
    <>
      <path d="M12 8V6.5a2 2 0 1 1 2 2" />
      <path d="M12 8L3 15.5a1 1 0 0 0 .6 1.8h16.8a1 1 0 0 0 .6-1.8L12 8z" />
    </>
  ),
  studio: (
    <path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-.6 1.6-2 2.5-4 2.5S8.6 5.6 8 4z" />
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M4.5 20c.6-4 3.8-6 7.5-6s6.9 2 7.5 6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
}

// Hidden from screen readers: the text beside or inside the link names it.
function Icon({ name }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  )
}

export default Icon
