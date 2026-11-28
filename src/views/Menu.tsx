import { BookOpen, CircleHelp, KeyRound, MessageCircle, Pencil, Plus, Settings2, Sparkles, TriangleAlert, UsersRound, Zap } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { roomCode } from '../firebase/rooms'

export function Brand() {
  return <div className="brand"><span className="brand-icon"><Zap size={25} fill="currentColor" /></span><span>wort<span className="brand-tail">wechsel</span><b>.</b></span></div>
}
export function Menu({ name, invite, busy, submit, help, preferences, configured }: {
  name: string; invite: string; busy: boolean; submit: (mode: 'create' | 'join', name: string, code: string) => void;
  help: () => void; preferences: () => void; configured: boolean;
}) {
  const [mode, setMode] = useState<'create' | 'join'>(invite ? 'join' : 'create')
  const [value, setValue] = useState(name)
  const [code, setCode] = useState(invite)
  return <>
    <header className="topbar"><Brand /><nav aria-label="Hauptmenü">
      <Button className="rules-trigger" variant="neutral" aria-label="Spielregeln" onClick={help}><CircleHelp /> <span>Spielregeln</span></Button>
      <Button variant="neutral" size="icon" aria-label="Einstellungen" onClick={preferences}><Settings2 /></Button>
    </nav></header>
    <main className="menu">
      <section className="hero">
        <div className="hero-caption"><span /> DAS TEAM-PARTYSPIEL</div>
        <h1>Wort<span>wechsel</span><b>.</b></h1>
        <p>Erklären, zeichnen, raten. Welches Team holt die meisten Punkte?</p>
        <div className="hero-art" aria-hidden="true">
          <div className="art-card art-back"><Pencil /><span /><span /></div>
          <div className="art-card art-front"><MessageCircle /><span>?</span></div>
          <Sparkles className="art-spark" /><Zap className="art-zap" />
        </div>
        <div className="modes"><span><MessageCircle /> Tabu</span><span><Pencil /> Zeichnen</span><span><UsersRound /> Im Team</span></div>
      </section>
      <section className="menu-panel" aria-label="Raum erstellen oder beitreten">
        <div className="entry-tabs" aria-label="Raumaktion">
          <button type="button" aria-pressed={mode === 'create'} onClick={() => setMode('create')}><Plus size={18} /> Erstellen</button>
          <button type="button" aria-pressed={mode === 'join'} onClick={() => setMode('join')}><KeyRound size={18} /> Beitreten</button>
        </div>
        <form onSubmit={event => { event.preventDefault(); submit(mode, value, code) }}>
          <div className="form-heading"><h2>{mode === 'create' ? 'Neuer Raum' : 'Raum beitreten'}</h2>
            <p>{mode === 'create' ? 'Erstelle eine Lobby und lade deine Leute ein.' : 'Gib den Code aus deiner Einladung ein.'}</p></div>
          <label htmlFor="name">Dein Spielername</label>
          <Input id="name" autoComplete="nickname" value={value} onChange={event => setValue(event.target.value)} maxLength={24} required placeholder="z. B. Alex" />
          {mode === 'join' && <><label htmlFor="code">Raumcode</label><Input id="code" value={code} onChange={event => setCode(roomCode(event.target.value))} autoComplete="off" autoCapitalize="characters" className="code-input" minLength={6} maxLength={6} required placeholder="ABC234" /></>}
          <Button className="primary-action" type="submit" disabled={busy || !configured}>{busy ? 'Verbindung läuft …' : mode === 'create' ? 'Spiel erstellen' : 'Spiel beitreten'}</Button>
        </form>
        {!configured && <div className="setup-note"><TriangleAlert size={18} /><span>Online-Spiel benötigt eine Firebase-Konfiguration.</span></div>}
        <button className="menu-help" onClick={help}><BookOpen size={17} /> Wie wird gespielt?</button>
      </section>
    </main>
    <footer className="home-footer"><span>WORTWECHSEL</span><span>4+ Spieler · 2–6 Teams</span></footer>
  </>
}
