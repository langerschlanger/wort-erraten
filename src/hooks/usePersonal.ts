import { useEffect, useRef, useState } from 'react'
export function readLocal<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem('wortwechsel-' + key); return value ? JSON.parse(value) : fallback }
  catch { return fallback }
}
export function writeLocal<T>(key: string, value: T) {
  try { localStorage.setItem('wortwechsel-' + key, JSON.stringify(value)) } catch { /* Optional persistence. */ }
}
export type Personal = { sound: boolean; vibration: boolean; volume: number }
export function usePersonal() {
  const [settings, apply] = useState<Personal>(() => readLocal('personal', { sound: true, vibration: false, volume: 42 }))
  const audio = useRef<AudioContext | null>(null)
  const unlock = () => {
    if (!window.AudioContext) return
    audio.current ??= new AudioContext()
    if (audio.current.state === 'suspended') void audio.current.resume().catch(() => undefined)
  }
  useEffect(() => {
    const tryUnlock = () => unlock()
    window.addEventListener('pointerdown', tryUnlock, { once: true })
    window.addEventListener('keydown', tryUnlock, { once: true })
    return () => { window.removeEventListener('pointerdown', tryUnlock); window.removeEventListener('keydown', tryUnlock); void audio.current?.close().catch(() => undefined) }
  }, [])
  const play = (event: 'correct' | 'tick' | 'end' | 'team') => {
    if (settings.vibration && navigator.vibrate && (event === 'correct' || event === 'end')) navigator.vibrate(event === 'correct' ? 35 : [70, 35, 70])
    if (!settings.sound || !settings.volume) return
    const context = audio.current
    if (!context || context.state !== 'running') return
    const notes = { correct: [523, 659, 784], tick: [430], end: [392, 262], team: [392, 523] }[event]
    for (const [i, frequency] of notes.entries()) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const starts = context.currentTime + i * .105
      oscillator.frequency.value = frequency
      oscillator.type = 'triangle'
      gain.gain.setValueAtTime(.001, starts)
      gain.gain.exponentialRampToValueAtTime(.12 * (settings.volume / 100) + .001, starts + .02)
      gain.gain.exponentialRampToValueAtTime(.001, starts + .16)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(starts)
      oscillator.stop(starts + .17)
    }
  }
  return { settings, update: (value: Personal) => { apply(value); writeLocal('personal', value) }, play }
}
