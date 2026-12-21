import iconUrl from '../assets/linaje-icon.svg?url'

/**
 * Symbole de Linaje : l'arbre, affiché pendant le démarrage.
 * state : 'rest', 'loading', 'merging'. Styles dans styles/pz.css.
 */
export default function PzMark({ state = 'rest', className = '' }) {
  return (
    <img
      src={iconUrl}
      alt=""
      aria-hidden="true"
      className={`pz-mark is-${state}${className ? ` ${className}` : ''}`}
    />
  )
}
