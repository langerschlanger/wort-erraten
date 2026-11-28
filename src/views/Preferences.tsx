import { Expand, Monitor, Volume2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import type { Personal } from '../hooks/usePersonal'

export function Preferences({ settings, update, play, fail }: { settings: Personal; update: (value: Personal) => void; play: () => void; fail: (text: string) => void }) {
  return <div className="dialog-body preferences">
    <label className="check-row"><input type="checkbox" checked={settings.sound} onChange={event => update({ ...settings, sound: event.target.checked })} /> Soundeffekte</label>
    <label className="volume-row"><Volume2 size={20} /> Lautstärke <input type="range" min="0" max="100" value={settings.volume} onChange={event => update({ ...settings, volume: +event.target.value })} /> <output>{settings.volume} %</output></label>
    <label className="check-row"><input type="checkbox" checked={settings.vibration} onChange={event => update({ ...settings, vibration: event.target.checked })} /> Vibration auf unterstützten Geräten</label>
    <div className="actions">
      <Button variant="neutral" onClick={play}><Volume2 /> Sound testen</Button>
      <Button variant="neutral" disabled={!document.fullscreenEnabled} onClick={() => {
        const task = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
        void task.catch(() => fail('Vollbild konnte nicht aktiviert werden.'))
      }}><Expand /> Vollbild wechseln</Button>
    </div>
  </div>
}
export function Rules() {
  return <div className="dialog-body rules-copy">
    <p><strong>Teams bilden.</strong> Jedes Team braucht mindestens zwei verbundene Spieler. Sobald alle bereit sind, startet der Host die Partie.</p>
    <p><strong>Tabu.</strong> Ein Spieler erklärt den gesuchten Begriff, ohne ihn oder die verbotenen Wörter zu sagen. Sein Team rät. Für mündliche Antworten bestätigt der Erklärer den Treffer.</p>
    <p><strong>Zeichnen.</strong> Ein Spieler zeichnet den Begriff ohne Buchstaben oder Ziffern. Sein Team tippt die Lösung oder ruft sie, je nach Einstellung. Die anderen Teams schauen zu.</p>
    <p><strong>Runden und Punkte.</strong> Jedes Team ist pro Runde einmal dran. Jeder Treffer zählt einen Punkt. Der Timer läuft bei einem neuen Begriff weiter. Am Ende gewinnt das Team mit den meisten Punkten. Gleichstände zählen gemeinsam.</p>
    <p className="muted"><Monitor size={18} /> Für mündliches Spielen braucht ihr einen gemeinsamen Raum oder einen externen Sprachchat.</p>
  </div>
}
