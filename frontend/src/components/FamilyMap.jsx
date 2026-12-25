import { useMemo } from 'react'
import { t } from '../i18n/index.js'
import { familyPlaces, projectPlaces } from '../utils/familyMap.js'
import './FamilyMap.css'

const countLabel = (n) => (n === 1 ? t('{n} personne', { n }) : t('{n} personnes', { n }))

// Mapa de la familia: un punto por lugar de nacimiento con coordenadas, y cuánta gente nació allí.
export default function FamilyMap({ persons = [] }) {
  const places = useMemo(() => familyPlaces(persons), [persons])
  const points = useMemo(() => projectPlaces(places), [places])

  if (places.length === 0) {
    return (
      <p className="pz-sub">
        {t('Aucun lieu de naissance avec coordonnées pour l’instant.')}
      </p>
    )
  }

  return (
    <div className="fm-map">
      <svg viewBox="0 0 420 280" role="img" aria-label={t('Carte des lieux de naissance de la famille')}>
        {points.map((point) => (
          <g key={`${point.lat},${point.lng}`}>
            <circle cx={point.x} cy={point.y} r={Math.min(14, 4 + point.people.length)} className="fm-dot" />
            <title>{point.place || t('Lieu sans nom')} · {countLabel(point.people.length)}</title>
          </g>
        ))}
      </svg>
      <ul className="fm-list">
        {places.map((place) => (
          <li key={`${place.lat},${place.lng}`}>
            <span className="fm-place">{place.place || t('Lieu sans nom')}</span>
            <span className="fm-count">{countLabel(place.people.length)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
