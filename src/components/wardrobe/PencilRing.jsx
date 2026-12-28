import styles from './PencilRing.module.css'

// The hand-drawn circle around whatever is chosen. It stretches to fit its box.
function PencilRing({ className = '' }) {
  return (
    <svg
      className={`${styles.ring} ${className}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        pathLength="1"
        d="M20 22C38 4 74 2 90 24c14 22 6 58-20 68C44 101 12 92 5 64 0 42 12 20 40 9c12-5 26-5 38-1"
      />
    </svg>
  )
}

export default PencilRing
