import styles from './Lightbox.module.css'

/*
  The framed light panel that clothes are shown on.
    panel  as tall as what is inside it, for grids and lists
    stage  a fixed height, with an OutfitFigure centred in it. The figure comes
           first; buttons after it can be placed on top
*/
function Lightbox({ variant = 'panel', className = '', children }) {
  return (
    <div className={`${styles.lightbox} ${styles[variant]} ${className}`}>
      {children}
    </div>
  )
}

export default Lightbox
