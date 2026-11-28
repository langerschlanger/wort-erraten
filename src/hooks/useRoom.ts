import { useEffect, useRef, useState } from 'react'
import { listen, presence, read, takeLease } from '../firebase/rooms'
import { advance } from '../firebase/game'
import type { Action, Room, Word } from '../game/types'

export interface Session { code: string; uid: string }
const blank: Room = { control: null, settings: null, game: null, players: {}, online: {}, teams: {}, assignments: {}, bans: {} }

export function useRoom(session: Session | null, now: () => number, lost: () => void, fail: (message: string) => void) {
  const [snapshot, setSnapshot] = useState<{ code: string; room: Room }>({ code: '', room: blank })
  const [connected, setConnected] = useState(false)
  const code = session?.code
  const uid = session?.uid
  const room = snapshot.code === code ? snapshot.room : blank
  const host = !!uid && room.control?.host === uid
  const latest = useRef(room)
  latest.current = room
  useEffect(() => {
    setConnected(false)
    if (!code || !uid) return
    let present = false
    const channels = Object.keys(blank).map(key => listen(code, key, value => {
      if (key === 'players') {
        if (value && uid in (value as object)) present = true
        else if (present) lost()
      }
      setSnapshot(previous => ({ code, room: { ...(previous.code === code ? previous.room : blank),
        [key]: value ?? blank[key as keyof Room] } }))
    }, () => { if (key === 'players' || key === 'bans') lost() }))
    channels.push(presence(code, uid, setConnected))
    return () => channels.forEach(stop => stop())
  }, [code, uid, lost])
  useEffect(() => {
    if (!code || !uid || !connected) return
    let renewing = false
    const renew = async () => {
      const control = latest.current.control
      if (renewing || !control || (control.host === uid ? control.until - now() > 14500 : control.until > now())) return
      renewing = true
      try { await takeLease(code, uid, now) } catch { /* Another client may already hold the lease. */ }
      finally { renewing = false }
    }
    const timer = setInterval(() => void renew(), 1300)
    return () => clearInterval(timer)
  }, [code, uid, connected, now])

  const action = useRef<(manual?: boolean) => Promise<void>>(async () => undefined)
  useEffect(() => {
    if (!code || !host || !connected) return
    let requests: Record<string, Action> = {}
    let busy = false
    let active = true
    let pool: Word[] = []
    let poolOf = ''
    let last = ''
    let lastError = ''
    const tick = async (manual = false) => {
      const game = latest.current.game
      if (!active || busy || !game || game.phase === 'finished') return
      let signature = game.id + ':' + game.rev
      if (!manual) {
        if (game.phase === 'active' && now() < game.end) {
          signature += ':' + Object.values(requests).filter(request => request.card === game.card).map(request => request.id).join(',')
          if (signature.endsWith(':')) return
        } else if (game.phase !== 'active' && (now() < game.at ||
          (game.phase === 'turn-end' && !latest.current.settings?.autoNext))) return
        if (signature === last) return
      }
      busy = true
      try {
        if (poolOf !== game.id) {
          const stored = await read<Word[]>(code, 'deck')
          pool = Object.values(stored ?? {})
          poolOf = game.id
        }
        if (active) await advance(code, latest.current, requests, pool, now, manual)
        last = signature
        lastError = ''
      } catch (error) {
        if (active && String(error) !== lastError) {
          lastError = String(error)
          fail('Die Spielsteuerung konnte nicht synchronisiert werden. Verbindung wird erneut geprüft.')
        }
      } finally { busy = false }
    }
    action.current = tick
    const off = listen<Record<string, Action>>(code, 'actions', value => { requests = value ?? {}; void tick() })
    const timer = setInterval(() => void tick(), 200)
    return () => { active = false; off(); clearInterval(timer); action.current = async () => undefined }
  }, [code, host, connected, now, fail])
  return { room, connected, host, next: () => action.current(true) }
}
