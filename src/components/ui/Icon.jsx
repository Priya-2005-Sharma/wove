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
  all: (
    <path d="M5 5h5.5v5.5H5zM13.5 5H19v5.5h-5.5zM5 13.5h5.5V19H5zM13.5 13.5H19V19h-5.5z" />
  ),
  top: (
    <path d="M8.5 5L4 8l2 4 2-1v8h8v-8l2 1 2-4-4.5-3c-.8 1.3-2 2-3.5 2s-2.7-.7-3.5-2z" />
  ),
  bottom: <path d="M8 4h8l1.5 16h-4L12 10l-1.5 10h-4z" />,
  dress: <path d="M9 4c.5 2.5 5.5 2.5 6 0l1 5-1.5 3L18 20H6l3.5-8L8 9z" />,
  layer: <path d="M9 4L5 7l-1 9h3v4h10v-4h3l-1-9-4-3-3 5zM12 9v11" />,
  shoes: (
    <path d="M4 9v7h16c0-3-2.5-3.5-5-4.5-2-.8-3-2.5-3-2.5-2 1.5-6 1.5-8 0z" />
  ),
  bag: <path d="M5 9h14l1 11H4zM9 9V7.5a3 3 0 0 1 6 0V9" />,
  accessory: <path d="M5 16c0-10 14-10 14 0M3 16c5-1.5 13-1.5 18 1M12 8.5V7" />,
  archived: <path d="M4 6h16v4H4zM5.5 10v9h13v-9M10 13.5h4" />,
  chart: <path d="M5 19V13M10 19V9M15 19V5M20 19v-8" />,
  laundry: (
    <path d="M3.5 7l2 12h13l2-12M4 10c2-2 4 2 6.5 0s4 2 9.5 0" />
  ),
  undo: <path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9" />,
  redo: <path d="M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h5" />,
  tidy: <path d="M12 4v16M5 8h14M7.5 16h9" />,
  shuffle: (
    <path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 4l3 3-3 3M18 14l3 3-3 3" />
  ),
  pin: <path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 11v5M12 8v.01" />
    </>
  ),
  photo: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="1.5" />
      <path d="M4 16l4.5-4.5 4 4 2.5-2.5 5 4" />
      <circle cx="15.5" cy="9" r="1.2" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13.5" r="3" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  trash: <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />,
  export: <path d="M12 4v10M8 8l4-4 4 4M5 13v6h14v-6" />,
  silhouette: (
    <path
      d="M8 4L4 8l2 3 2-1v3l-1 7h4l1-5 1 5h4l-1-7v-3l2 1 2-3-4-4c-1 1.5-2.3 2-4 2s-3-.5-4-2z"
      fill="currentColor"
    />
  ),
  layers: <path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4" />,
  previous: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  swap: <path d="M5 9H18M15 5L19 9M19 15H6M9 19L5 15" />,
  heart: (
    <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <path d="M12 5v8M12 18v.01" />,
  occasion: (
    <>
      <rect x="4" y="8" width="16" height="11" rx="1.5" />
      <path d="M9 8V5.5h6V8M4 13h16" />
    </>
  ),
  palette: (
    <>
      <circle cx="9" cy="9.5" r="5" />
      <circle cx="15" cy="9.5" r="5" />
      <circle cx="12" cy="14.5" r="5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  cold: <path d="M12 4v16M5 8l14 8M19 8L5 16" />,
  cool: (
    <path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h7" />
  ),
  rain: (
    <path d="M7 14a4 4 0 1 1 1-7.8A5 5 0 0 1 17.5 8 3 3 0 0 1 17 14zM8 17l-1 3M12.5 17l-1 3M17 17l-1 3" />
  ),
  hot: <path d="M10 13.5V6a2 2 0 1 1 4 0v7.5a4 4 0 1 1-4 0zM12 10v7" />,
}

// Warm weather uses the same sun as Home.
shapes.warm = shapes.home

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
