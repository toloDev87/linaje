// Dictado por voz: usa la API de reconocimiento del navegador (Chrome, Edge, Safari) cuando existe.
// No manda nada a ningún servidor propio: el navegador hace la transcripción.

export function dictationAvailable() {
  if (typeof window === 'undefined') return false
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
}

/**
 * Empieza a dictar y llama a onText con el texto reconocido.
 * onEnd se llama siempre al terminar, también cuando el navegador corta solo tras un silencio o un error.
 * Devuelve { stop, abort } o null si el navegador no lo admite.
 */
export function startDictation({ lang = 'fr-FR', onText, onError, onEnd } = {}) {
  if (!dictationAvailable()) return null
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const recognition = new Recognition()
  recognition.lang = lang
  recognition.continuous = true
  recognition.interimResults = false
  recognition.onresult = (event) => {
    let text = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) text += event.results[i][0].transcript
    }
    if (text) onText?.(text.trim())
  }
  recognition.onerror = (event) => onError?.(event.error)
  recognition.onend = () => onEnd?.()
  try {
    recognition.start()
  } catch {
    return null
  }
  return { stop: () => recognition.stop(), abort: () => recognition.abort() }
}
