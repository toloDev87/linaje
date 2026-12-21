import { useMemo } from 'react'
import { t } from '../i18n/index.js'
import { fullNameLabel } from '../utils/personName.js'
import { formatPlace } from '../utils/place.js'
import './FamilyBook.css'

// Libro de fichas: todas las personas del árbol, una por página, listo para imprimir.
const yearOf = (value) => String(value ?? '').slice(0, 4)

function lifeLine(person) {
  const born = yearOf(person.birthDate || person.birthYear)
  const died = yearOf(person.deathDate || person.deathYear)
  if (born && died) return `${born}–${died}`
  if (born) return born
  if (died) return `† ${died}`
  return ''
}

export default function FamilyBook({ persons = [] }) {
  const people = useMemo(
    () => persons.filter((person) => !person.ghost).sort((a, b) => fullNameLabel(a).localeCompare(fullNameLabel(b))),
    [persons],
  )

  return (
    <div className="fb-book">
      {people.map((person) => (
        <article key={person.id} className="fb-page">
          <h2 className="fb-name">{fullNameLabel(person)}</h2>
          {lifeLine(person) && <p className="fb-life">{lifeLine(person)}</p>}
          <dl className="fb-fields">
            {person.birthPlace && (
              <>
                <dt>{t('Lieu de naissance')}</dt>
                <dd>{formatPlace(person.birthPlace)}</dd>
              </>
            )}
            {person.deathPlace && (
              <>
                <dt>{t('Lieu de décès')}</dt>
                <dd>{formatPlace(person.deathPlace)}</dd>
              </>
            )}
            {person.profession && (
              <>
                <dt>{t('Métier')}</dt>
                <dd>{person.profession}</dd>
              </>
            )}
            {person.notes && (
              <>
                <dt>{t('Notes')}</dt>
                <dd>{person.notes}</dd>
              </>
            )}
          </dl>
        </article>
      ))}
    </div>
  )
}
