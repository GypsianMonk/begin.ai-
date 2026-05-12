import { useState, useRef, useCallback } from 'react'

export function useSpeech() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const recRef = useRef(null)
  const synth = useRef(window.speechSynthesis)

  /* ── Voice Input (browser STT — works offline in Chrome/Edge) ── */
  const startListening = useCallback((onResult, onError) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { onError?.('Speech recognition not supported. Use Chrome or Edge.'); return }

    const rec = new SR()
    rec.lang = 'en-US'
    rec.interimResults = false
    rec.maxAlternatives = 1
    recRef.current = rec

    rec.onstart  = () => setIsListening(true)
    rec.onend    = () => setIsListening(false)
    rec.onerror  = e => { setIsListening(false); onError?.(e.error) }
    rec.onresult = e => onResult(e.results[0][0].transcript)
    rec.start()
  }, [])

  const stopListening = useCallback(() => {
    recRef.current?.stop()
    setIsListening(false)
  }, [])

  /* ── Voice Output (browser TTS — 100% offline) ── */
  const speak = useCallback((text) => {
    if (!text) return
    synth.current.cancel()

    const utter = new SpeechSynthesisUtterance(text)

    // Load voices (may be async on some browsers)
    const setVoice = () => {
      const voices = synth.current.getVoices()
      const pick = voices.find(v =>
        v.name.includes('Samantha') ||
        v.name.includes('Karen')    ||
        v.name.includes('Zira')     ||
        v.name.includes('Google UK English Female') ||
        (v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
      ) || voices.find(v => v.lang.startsWith('en'))
      if (pick) utter.voice = pick
    }

    if (synth.current.getVoices().length) {
      setVoice()
    } else {
      synth.current.onvoiceschanged = setVoice
    }

    utter.rate   = 0.93
    utter.pitch  = 1.05
    utter.volume = 1.0

    utter.onstart = () => setIsSpeaking(true)
    utter.onend   = () => setIsSpeaking(false)
    utter.onerror = () => setIsSpeaking(false)

    synth.current.speak(utter)
  }, [])

  const stopSpeaking = useCallback(() => {
    synth.current.cancel()
    setIsSpeaking(false)
  }, [])

  return { isListening, isSpeaking, startListening, stopListening, speak, stopSpeaking }
}
