import { describe, expect, it } from 'vitest'
import { nameKinship } from './index.js'
import { path, namesBySex } from './test-helpers.js'

const es = namesBySex('es')

describe('nombres de parentesco en español', () => {
  it('concuerda con el sexo cuando se conoce', () => {
    expect(es(['up'])).toEqual(['Padre', 'Madre', 'Progenitor'])
    expect(es(['up', 'up'])).toEqual(['Abuelo', 'Abuela', 'Abuelo/a'])
    expect(es(['down'])).toEqual(['Hijo', 'Hija', 'Hijo/a'])
    expect(es(['sibling'])).toEqual(['Hermano', 'Hermana', 'Hermano/a'])
    expect(es(['up', 'sibling'])).toEqual(['Tío', 'Tía', 'Tío/a'])
    expect(es(['sibling', 'down'])).toEqual(['Sobrino', 'Sobrina', 'Sobrino/a'])
    expect(es(['spouse'])).toEqual(['Cónyuge', 'Cónyuge', 'Cónyuge'])
  })

  it('distingue medio hermanos, hermanastros y afinidad', () => {
    expect(es(['up', 'down'])).toEqual(['Medio hermano', 'Media hermana', 'Medio hermano/a'])
    expect(es(['up', 'spouse', 'down'])).toEqual(['Hermanastro', 'Hermanastra', 'Hermanastro/a'])
    expect(es(['spouse', 'up'])).toEqual(['Suegro', 'Suegra', 'Suegro/a'])
    expect(es(['up', 'spouse'])).toEqual(['Padrastro', 'Madrastra', 'Padrastro/madrastra'])
    expect(es(['spouse', 'down'])).toEqual(['Hijastro', 'Hijastra', 'Hijastro/a'])
    expect(es(['down', 'spouse'])).toEqual(['Yerno', 'Nuera', 'Yerno/nuera'])
    expect(es(['spouse', 'sibling'])).toEqual(['Cuñado', 'Cuñada', 'Cuñado/a'])
  })

  it('compone la línea directa y los grados de primos', () => {
    expect(es(['up', 'up', 'up'])).toEqual(['Bisabuelo', 'Bisabuela', 'Bisabuelo/a'])
    expect(es(['up', 'up', 'up', 'up'])).toEqual(['Tatarabuelo', 'Tatarabuela', 'Tatarabuelo/a'])
    expect(es(['down', 'down'])).toEqual(['Nieto', 'Nieta', 'Nieto/a'])
    expect(es(['up', 'sibling', 'down'])).toEqual(['Primo hermano', 'Prima hermana', 'Primo/a hermano/a'])
    expect(es(['up', 'up', 'sibling', 'down', 'down'])).toEqual(['Primo segundo', 'Prima segunda', 'Primo/a segundo/a'])
    expect(es(['up', 'up', 'sibling'])).toEqual(['Tío abuelo', 'Tía abuela', 'Tío/a abuelo/a'])
  })

  it('distingue al primo de un progenitor del hijo de un primo', () => {
    expect(es(['up', 'up', 'sibling', 'down'])).toEqual(['Tío segundo', 'Tía segunda', 'Tío/a segundo/a'])
    expect(es(['up', 'sibling', 'down', 'down'])).toEqual(['Sobrino segundo', 'Sobrina segunda', 'Sobrino/a segundo/a'])
    expect(es(['up', 'up', 'up', 'sibling'])).toEqual(['Tío bisabuelo', 'Tía bisabuela', 'Tío/a bisabuelo/a'])
    expect(es(['sibling', 'down', 'down', 'down'])).toEqual(['Sobrino bisnieto', 'Sobrina bisnieta', 'Sobrino/a bisnieto/a'])
    expect(es(['up', 'up', 'up', 'up', 'up'])[0]).toBe('Antepasado de 5.ª generación')
  })

  it('un idioma desconocido cae al inglés', () => {
    expect(nameKinship(path(['up'], 'female'), 'xx')).toBe('Mother')
  })
})
