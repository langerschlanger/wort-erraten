import { Check, Copy, Crown, Dices, Link2, ListPlus, QrCode, Scale, Settings2, UserMinus, UsersRound, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { assign, changeSettings, changeTeam, distribute, invitation, kick, ready, saveWords } from '../firebase/rooms'
import type { Room, Team } from '../game/types'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'
import { Dialog } from '../components/Dialog'
import { teamColor } from '../lib/teamColor'
import { RoomSettings, WordEditor } from './RoomSettings'

export type Perform = (task: () => Promise<unknown>) => Promise<boolean>
const modeText = { tabu: 'Tabu', draw: 'Zeichnen', mixed: 'Gemischt' }
function TeamHeading({ team, edit, save }: { team: Team; edit: boolean; save: (team: Team) => void }) {
  return <div className="team-heading" style={teamColor(team.color)}>
    {edit ? <><Input key={team.name} aria-label={'Name von ' + team.name} defaultValue={team.name} maxLength={24}
      onBlur={event => { const name = event.target.value.trim(); if (name && name !== team.name) save({ ...team, name }); else event.target.value = team.name }}
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} />
      <input type="color" aria-label={'Farbe von ' + team.name} value={team.color} onChange={event => save({ ...team, color: event.target.value })} />
    </> : <h2>{team.name}</h2>}
  </div>
}
export function Lobby({ code, uid, room, host, busy, run, start, fail }: {
  code: string; uid: string; room: Room; host: boolean; busy: boolean; run: Perform; start: () => void; fail: (error: string) => void;
}) {
  const [page, setPage] = useState<'qr' | 'settings' | 'words' | ''>('')
  const [image, setImage] = useState('')
  const [copied, setCopied] = useState(false)
  const link = invitation(code)
  useEffect(() => { void import('qrcode').then(module => module.default.toDataURL(link, { width: 280, margin: 2 })).then(setImage).catch(() => fail('Der QR-Code konnte nicht erzeugt werden.')) }, [link, fail])
  useEffect(() => { if (!copied) return; const timer = setTimeout(() => setCopied(false), 2000); return () => clearTimeout(timer) }, [copied])
  const copyLink = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard fehlt.')
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      const input = document.createElement('textarea')
      input.value = link
      input.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none'
      const container = document.querySelector('dialog[open]') ?? document.body
      const focused = document.activeElement
      container.append(input)
      input.select()
      try { if (document.execCommand('copy')) { setCopied(true); return } }
      catch { /* The readable link remains available in the dialog. */ }
      finally { input.remove(); if (focused instanceof HTMLElement) focused.focus() }
      setPage('qr')
    }
  }
  const members = Object.entries(room.players).sort(([, a], [, b]) => a.joined - b.joined)
  const teams = Object.entries(room.teams).sort(([a], [b]) => a.localeCompare(b))
  const live = members.filter(([id]) => room.online[id])
  const settings = room.settings
  const canStart = teams.length > 1 && teams.every(([key]) => live.filter(([id]) => room.assignments[id] === key).length >= 2) &&
    live.every(([id, player]) => player.ready && Boolean(room.assignments[id]))
  const playerRow = ([id, player]: typeof members[number]) => <li key={id}>
    <div className="player-name"><span title={room.online[id] ? 'Online' : 'Offline'} aria-label={room.online[id] ? 'Online' : 'Offline'} className={'status-dot' + (room.online[id] ? ' online' : '')} />
      <span>{player.name}{id === uid && <small> (du)</small>}</span>{id === room.control?.host && <span title="Host" className="host-icon"><Crown size={16} /></span>}</div>
    <div className="player-controls">
      {player.ready && <span title="Bereit" className="ready-icon"><Check size={17} /></span>}
      {(host || id === uid) && <select aria-label={'Team für ' + player.name} value={room.assignments[id] ?? ''} disabled={busy} onChange={event => { const key = event.target.value; if (key) void run(() => assign(code, id, key)) }}>
        <option value="" disabled>Team wählen</option>{teams.map(([key, team]) => <option key={key} value={key}>{team.name}</option>)}
      </select>}
      {host && id !== uid && <Button size="icon-sm" variant="neutral" aria-label={player.name + ' entfernen'} onClick={() => {
        if (confirm(player.name + ' aus dem Raum entfernen?')) void run(() => kick(code, id))
      }}><UserMinus /></Button>}
    </div>
  </li>
  return <main className="screen lobby">
    <div className="room-banner">
      <div><span className="eyebrow"><UsersRound size={17} /> {live.length} online</span><h1>Die Lobby<span>.</span></h1></div>
      <div className="invite-box"><div><span>Raumcode</span><strong data-testid="room-code">{code}</strong></div>
        <Button variant="neutral" onClick={copyLink}>{copied ? <Check /> : <Copy />} {copied ? 'Kopiert' : 'Einladung kopieren'}</Button>
        <Button variant="neutral" size="icon" aria-label="QR-Code und Einladungslink" onClick={() => setPage('qr')}><QrCode /></Button></div>
    </div>
    {settings && <div className="lobby-options">
      <div className="badges"><Badge>{modeText[settings.mode]}</Badge><Badge>{settings.rounds} Runden</Badge><Badge>{settings.seconds} Sek. pro Zug</Badge></div>
      {host && <div className="actions"><Button variant="neutral" onClick={() => setPage('settings')}><Settings2 /> Spielregeln einstellen</Button><Button variant="neutral" onClick={() => setPage('words')}><ListPlus /> Eigene Wörter</Button></div>}
    </div>}
    {host && <div className="team-actions"><h2>Teams</h2><div className="actions">
      <Button variant="neutral" disabled={busy} onClick={() => void run(() => distribute(code, room, true))}><Dices /> Auslosen</Button>
      <Button variant="neutral" disabled={busy} onClick={() => void run(() => distribute(code, room, false))}><Scale /> Ausgleichen</Button>
    </div></div>}
    <div className="team-grid">{teams.map(([key, team]) => <section key={key} className="team-card">
      <TeamHeading team={team} edit={host} save={value => void run(() => changeTeam(code, key, value))} />
      <ul>{members.filter(([id]) => room.assignments[id] === key).map(playerRow)}{!members.some(([id]) => room.assignments[id] === key) && <li className="muted">Team ist frei.</li>}</ul>
    </section>)}</div>
    {members.some(([id]) => !room.teams[room.assignments[id]]) && <section className="team-card waiting"><div className="team-heading"><h2>Ohne Team</h2></div>
      <ul>{members.filter(([id]) => !room.teams[room.assignments[id]]).map(playerRow)}</ul>
    </section>}
    <div className="lobby-bottom">
      <p>{canStart ? host ? 'Alle Teams sind startklar.' : 'Alle sind bereit. Der Host kann starten.' : 'Mindestens zwei Spieler je Team. Alle verbundenen Spieler müssen bereit sein.'}</p>
      <div className="actions">
        <Button variant={room.players[uid]?.ready ? 'default' : 'neutral'} disabled={busy || !room.assignments[uid]} onClick={() => void run(() => ready(code, uid, !room.players[uid]?.ready))}><Check /> {room.players[uid]?.ready ? 'Bereit · zurücknehmen' : 'Ich bin bereit'}</Button>
        {host && <Button disabled={busy || !canStart} onClick={start}><Zap /> Spiel starten</Button>}
      </div>
    </div>
    {page === 'qr' && <Dialog title="Einladung teilen" close={() => setPage('')}><div className="dialog-body qr-body">
      {image && <img src={image} alt={'QR-Code für Raum ' + code} width={280} height={280} />}
      <label><Link2 size={16} /> Einladungslink<Input readOnly value={link} onFocus={event => event.target.select()} /></label>
      <Button onClick={copyLink}><Copy /> {copied ? 'Kopiert' : 'Link kopieren'}</Button>
    </div></Dialog>}
    {host && page === 'settings' && settings && <Dialog title="Spielregeln einstellen" close={() => setPage('')}><RoomSettings value={settings} save={value => { void run(() => changeSettings(code, room, value)).then(ok => { if (ok) setPage('') }) }} /></Dialog>}
    {host && page === 'words' && <Dialog title="Eigene Wörter" close={() => setPage('')}><WordEditor code={code} fail={fail} save={words => { void run(() => saveWords(code, words)).then(ok => { if (ok) setPage('') }) }} /></Dialog>}
  </main>
}
