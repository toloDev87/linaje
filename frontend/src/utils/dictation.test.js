import { describe, expect, it } from 'vitest'
import { dictationAvailable, startDictation } from './dictation.js'

describe('dictado por voz', () => {
  it('sin la API del navegador no está disponible y no empieza', () => {
    expect(dictationAvailable()).toBe(false)
    expect(startDictation({ onText: () => {} })).toBeNull()
  })

  it('con la API empieza y entrega el texto reconocido', () => {
    let instance = null
    class FakeRecognition {
      constructor() { instance = this }
      start() { this.started = true }
      stop() { this.stopped = true }
    }
    globalThis.window = { SpeechRecognition: FakeRecognition }
    try {
      expect(dictationAvailable()).toBe(true)
      let received = ''
      const session = startDictation({ onText: (text) => { received = text } })
      expect(session).not.toBeNull()
      expect(instance.started).toBe(true)
      instance.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'bonjour' }], { isFinal: true })] })
      expect(received).toBe('bonjour')
      session.stop()
      expect(instance.stopped).toBe(true)
    } finally {
      delete globalThis.window
    }
  })

  it('avisa del final aunque lo corte el navegador, y se puede abandonar', () => {
    let instance = null
    class FakeRecognition {
      constructor() { instance = this }
      start() {}
      abort() { this.onend() }
    }
    globalThis.window = { SpeechRecognition: FakeRecognition }
    try {
      let ends = 0
      const session = startDictation({ onEnd: () => { ends += 1 } })
      instance.onend()
      expect(ends).toBe(1)
      session.abort()
      expect(ends).toBe(2)
    } finally {
      delete globalThis.window
    }
  })
})
