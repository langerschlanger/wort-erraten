import { Download, ListPlus, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { parseWords, toJson, toText } from '../data/custom'
import { categories } from '../data/categories'
import { read } from '../firebase/rooms'
import { normalize } from '../game/engine'
import type { Settings, Word } from '../game/types'

export function RoomSettings({ value, save }: { value: Settings; save: (value: Settings) => void }) {
  const [draft, set] = useState(value)
  const number = (key: 'teams' | 'rounds' | 'seconds' | 'skipLimit' | 'pointLimit', label: string, min: number, max: number, disabled = false) =>
    <label>{label}<Input type="number" value={draft[key]} min={min} max={max} required={!disabled} disabled={disabled} onChange={event => set({ ...draft, [key]: +event.target.value })} /></label>
  return <form className="dialog-body" onSubmit={event => { event.preventDefault(); save(draft) }}>
    <div className="settings-grid">
      {number('teams', 'Teams', 2, 6)}{number('rounds', 'Runden', 1, 15)}{number('seconds', 'Sekunden pro Zug', 10, 180)}
      <label>Spielmodus<select value={draft.mode} onChange={event => set({ ...draft, mode: event.target.value as Settings['mode'] })}><option value="mixed">Gemischt</option><option value="tabu">Tabu</option><option value="draw">Zeichnen</option></select></label>
      <label>Schwierigkeit<select value={draft.difficulty} onChange={event => set({ ...draft, difficulty: event.target.value as Settings['difficulty'] })}><option>leicht</option><option>mittel</option><option>schwer</option><option>alle</option></select></label>
      <label>Antworten<select value={draft.guessing} onChange={event => set({ ...draft, guessing: event.target.value as Settings['guessing'] })}><option value="written">Schriftlich</option><option value="spoken">Mündlich</option></select></label>
      <label>Wortlisten<select value={draft.wordSource} onChange={event => set({ ...draft, wordSource: event.target.value as Settings['wordSource'] })}><option value="standard">Standard</option><option value="combined">Standard und eigene Wörter</option><option value="custom">Nur eigene Wörter</option></select></label>
      {number('pointLimit', 'Punktelimit (0 = aus)', 0, 300)}
      {number('skipLimit', 'Max. Überspringen', 0, 20, !draft.skip)}
    </div>
    <fieldset className="categories"><legend>Kategorien (leer = alle)</legend>
      {categories.map(category => <label key={category} className="check-row"><input type="checkbox" checked={draft.categories?.includes(category) ?? false} onChange={event => set({ ...draft, categories: event.target.checked ? [...(draft.categories ?? []), category] : draft.categories?.filter(value => value !== category) })} />{category}</label>)}
    </fieldset>
    <label className="check-row"><input type="checkbox" checked={draft.skip} onChange={event => set({ ...draft, skip: event.target.checked })} /> Überspringen erlauben</label>
    <label className="check-row"><input type="checkbox" checked={draft.autoNext} onChange={event => set({ ...draft, autoNext: event.target.checked })} /> Nächsten Spielzug automatisch starten</label>
    <Button type="submit" className="dialog-save">Regeln speichern</Button>
  </form>
}
export function WordEditor({ code, save, fail }: { code: string; save: (words: Word[]) => void; fail: (error: string) => void }) {
  const [draft, set] = useState('')
  const [metadata, setMetadata] = useState<Word[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    void read<Word[]>(code, 'custom').then(words => {
      if (!active) return
      const list = Object.values(words ?? {})
      setMetadata(list); set(toText(list)); setLoaded(true)
    }).catch(() => fail('Die Wortliste konnte nicht geladen werden.'))
    return () => { active = false }
  }, [code, fail])
  const parsed = () => parseWords(draft).map(word => {
    const previous = metadata.find(item => normalize(item.term) === normalize(word.term))
    return previous ? { ...previous, ...word, aliases: previous.aliases ?? [], synonyms: previous.synonyms ?? [], draw: previous.draw, tabu: previous.tabu } : word
  })
  const attempt = (action: () => void) => { try { setError(''); action() } catch (e) { setError(e instanceof Error ? e.message : 'Ungültige Wörterliste.') } }
  return <div className="dialog-body">
    <label>Pro Zeile ein Begriff. Verbotene Wörter durch einen senkrechten Strich trennen.
      <textarea disabled={!loaded} rows={9} value={draft} maxLength={50000} onChange={event => set(event.target.value)} placeholder="Wolke | Himmel | Regen | weiß" /></label>
    {error && <p className="inline-error" role="alert">{error}</p>}
    <div className="actions">
      <label className="file-action"><Upload size={17} /> JSON importieren<input aria-label="JSON importieren" type="file" accept=".json,application/json" disabled={!loaded} onChange={async event => {
        const file = event.target.files?.[0]; event.target.value = ''
        if (!file) return
        if (file.size > 100000) { setError('Die Datei darf höchstens 100 KB groß sein.'); return }
        try { const words = parseWords(await file.text(), true); setMetadata(words); set(toText(words)); setError('') } catch (e) { setError(e instanceof SyntaxError ? 'Die Datei enthält kein gültiges JSON.' : String(e)) }
      }} /></label>
      <Button variant="neutral" disabled={!loaded} onClick={() => attempt(() => {
        const url = URL.createObjectURL(new Blob([toJson(parsed())], { type: 'application/json' }))
        const link = document.createElement('a'); link.href = url; link.download = 'wortwechsel-woerter.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
      })}><Download /> JSON exportieren</Button>
      <Button disabled={!loaded} onClick={() => attempt(() => save(parsed()))}><ListPlus /> Liste speichern</Button>
    </div>
  </div>
}
