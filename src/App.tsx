import { LogOut, Settings2, TriangleAlert, Wifi, WifiOff, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Dialog } from './components/Dialog'
import { Button } from './components/ui/button'
import { configured, emulated, identity } from './firebase/client'
import { createRoom, joinRoom, leaveRoom, playerName, read, roomCode, serverClock } from './firebase/rooms'
import { reopen, startGame } from './firebase/game'
import { readLocal, usePersonal, writeLocal } from './hooks/usePersonal'
import { useRoom, type Session } from './hooks/useRoom'
import { Lobby } from './views/Lobby'
import { Brand, Menu } from './views/Menu'
import { Play } from './views/Play'
import { Preferences, Rules } from './views/Preferences'
import { Results } from './views/Results'
import type { Player } from './game/types'

const hashCode = () => roomCode(new URLSearchParams(location.hash.slice(1)).get('raum') ?? '')
const readableError = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  if (/network|unavailable|disconnect/i.test(message)) return 'Die Verbindung ist unterbrochen. Prüfe dein Netzwerk und versuche es erneut.'
  if (/permission.denied/i.test(message)) return 'Diese Aktion wurde abgelehnt. Möglicherweise hat sich der Raumstatus geändert.'
  if (/operation.not.allowed/i.test(message)) return 'Aktiviere die anonyme Anmeldung in Firebase.'
  if (/auth\//i.test(message)) return 'Die anonyme Anmeldung ist fehlgeschlagen. Prüfe die Firebase-Konfiguration.'
  return message
}
export function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [invite, setInvite] = useState(hashCode)
  const [name, setName] = useState(() => readLocal('name', ''))
  const [restoring, setRestoring] = useState(() => Boolean(configured && readLocal('room', '') && (!hashCode() || hashCode() === readLocal('room', ''))))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [modal, setModal] = useState<'preferences' | 'rules' | ''>('')
  const lock = useRef(false)
  const offset = useRef(0)
  const personal = usePersonal()
  const now = useCallback(() => Date.now() + offset.current, [])
  const fail = useCallback((message: string) => setError(message), [])
  const clearRoom = useCallback(() => {
    setSession(null); setInvite(''); writeLocal('room', '')
    history.replaceState(null, '', location.pathname + location.search)
  }, [])
  const lost = useCallback(() => {
    clearRoom(); fail('Der Raum ist für dich nicht mehr verfügbar.')
  }, [clearRoom, fail])
  const { room, connected, host, next } = useRoom(session, now, lost, fail)
  useEffect(() => {
    const change = () => setInvite(hashCode())
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (!configured) return
    const off = serverClock(value => { offset.current = value })
    const previous = readLocal('room', '')
    if (!previous || (hashCode() && hashCode() !== previous)) return off
    let live = true
    void identity().then(async uid => {
      const player = await read<Player>(previous, 'players/' + uid)
      if (live && player) setSession({ code: previous, uid })
    }).catch(error => { if (live) fail(readableError(error)) }).finally(() => { if (live) setRestoring(false) })
    return () => { live = false; off() }
  }, [fail])
  const run = async (task: () => Promise<unknown>) => {
    if (lock.current) return false
    lock.current = true; setBusy(true); setError('')
    let timeout: ReturnType<typeof setTimeout> | undefined
    try {
      timeout = setTimeout(() => fail('Die Verbindung dauert länger als erwartet.'), 9500)
      await task()
      setError('')
      return true
    } catch (error) { fail(readableError(error)); return false }
    finally { clearTimeout(timeout); lock.current = false; setBusy(false) }
  }
  const enter = (mode: 'create' | 'join', input: string, key: string) => void run(async () => {
    const clean = playerName(input)
    if (!clean) throw new Error('Gib deinen Spielernamen ein.')
    const joined = mode === 'create' ? await createRoom(clean, now) : await joinRoom(key, clean)
    setName(clean); writeLocal('name', clean); writeLocal('room', joined.code); setSession(joined)
  })
  const leave = () => {
    if (!session || !confirm('Möchtest du den Raum verlassen?')) return
    if (!connected) { clearRoom(); return }
    void run(async () => { await leaveRoom(session.code, session.uid, room.control); clearRoom() })
  }
  return <div className="app-shell">
    {emulated && <div className="emulator-strip">Lokaler Firebase-Emulator</div>}
    {error && <div role="alert" className="toast"><TriangleAlert size={21} /><span>{error}</span><button aria-label="Meldung schließen" onClick={() => setError('')}><X size={20} /></button></div>}
    {restoring ? <main className="screen loading"><Brand /><p>Verbindung zum Raum wird wiederhergestellt …</p></main> : session ? <>
      <header className="topbar room-top"><Brand /><nav aria-label="Spielnavigation">
        <span className="connection" title={connected ? 'Verbunden' : 'Verbindung wird aufgebaut'} aria-label={connected ? 'Verbunden' : 'Verbindung wird aufgebaut'}>{connected ? <Wifi size={20} /> : <WifiOff size={20} />}</span>
        <Button size="icon" variant="neutral" aria-label="Einstellungen" onClick={() => setModal('preferences')}><Settings2 /></Button>
        <Button variant="neutral" className="leave" aria-label="Raum verlassen" onClick={leave}><LogOut /><span>Verlassen</span></Button>
      </nav></header>
      {!room.control || !room.settings ? <main className="screen loading"><p>Raum wird geladen …</p></main> :
        room.game?.phase === 'finished' ? <Results room={room} game={room.game} host={host} busy={busy}
          replay={() => void run(() => startGame(session.code, room, now, true))}
          lobby={() => void run(() => reopen(session.code))} /> :
        room.game ? <Play code={session.code} uid={session.uid} room={room} game={room.game} host={host} connected={connected} now={now} next={next} run={run} fail={fail} play={personal.play} /> :
        <Lobby code={session.code} uid={session.uid} room={room} host={host} busy={busy || !connected} run={run} fail={fail}
          start={() => void run(() => startGame(session.code, room, now))} />}
    </> : <Menu key={invite} name={name} invite={invite} busy={busy} submit={enter} help={() => setModal('rules')} preferences={() => setModal('preferences')} configured={configured} />}
    {modal === 'rules' && <Dialog title="Spielregeln" close={() => setModal('')}><Rules /></Dialog>}
    {modal === 'preferences' && <Dialog title="Einstellungen" close={() => setModal('')}><Preferences settings={personal.settings} update={personal.update} play={() => personal.play('correct')} fail={fail} /></Dialog>}
  </div>
}
