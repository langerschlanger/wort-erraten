import { get, onDisconnect, onValue, ref, runTransaction, serverTimestamp, set, update } from 'firebase/database'
import { db, identity } from './client'
import { defaults, shuffled, teamDefault, teamKey } from '../game/engine'
import type { Action, Control, Game, Player, Room, Settings, Team, Word } from '../game/types'

export const path = (code: string, key: string) => ref(db(), 'rooms/' + code + '/' + key)
export const id = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte, i) =>
  ([4, 6, 8, 10].includes(i) ? '-' : '') + byte.toString(16).padStart(2, '0')).join('')
export const read = async <T,>(code: string, key: string): Promise<T | null> => (await get(path(code, key))).val()
export function listen<T>(code: string, key: string, apply: (value: T | null) => void, fail?: (error: Error) => void) {
  return onValue(path(code, key), snap => apply(snap.val()), fail)
}
export function patch(code: string, changes: Record<string, unknown>) {
  return update(ref(db(), 'rooms/' + code), changes)
}
export const remove = (code: string, key: string) => set(path(code, key), null)
export const playerName = (name: string) => name.trim().replace(/\s+/g, ' ').slice(0, 24)
export const roomCode = (code: string) => code.trim().toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6)
export const invitation = (code: string) => new URL('#raum=' + code, location.href).href

export async function createRoom(name: string, now: () => number) {
  const uid = await identity()
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), byte => chars[byte % chars.length]).join('')
    try {
      await set(path(code, 'control'), { host: uid, until: now() + 22000, open: true, created: serverTimestamp() })
    } catch (error) {
      if (!String(error).toLowerCase().includes('permission_denied')) throw error
      continue
    }
    await set(path(code, 'players/' + uid), { name, ready: false, joined: serverTimestamp() })
    await patch(code, { settings: defaults, 'teams/t0': teamDefault(0), 'teams/t1': teamDefault(1) })
    await set(path(code, 'assignments/' + uid), 't0')
    return { code, uid }
  }
  throw new Error('Ein Raum konnte nicht angelegt werden. Prüfe die Firebase-Regeln und versuche es erneut.')
}
export async function joinRoom(code: string, name: string) {
  if (code.length !== 6) throw new Error('Gib einen sechsstelligen Raumcode ein.')
  const uid = await identity()
  try {
    const player = await read<Player>(code, 'players/' + uid).catch(() => null)
    if (!player) await set(path(code, 'players/' + uid), { name, ready: false, joined: serverTimestamp() })
  } catch {
    throw new Error('Beitritt fehlgeschlagen. Der Code ist ungültig oder der Raum ist geschlossen.')
  }
  return { code, uid }
}
export function presence(code: string, uid: string, connected: (value: boolean) => void) {
  const target = path(code, 'online/' + uid + '/' + id())
  let live = true
  const disconnect = onDisconnect(target)
  const unsubscribe = onValue(ref(db(), '.info/connected'), async snapshot => {
    if (!live) return
    if (!snapshot.val()) { connected(false); return }
    try {
      await disconnect.remove()
      if (!live) return
      await set(target, { since: serverTimestamp() })
      if (live) connected(true)
      else await set(target, null)
    } catch {
      if (live) connected(false)
    }
  })
  return () => {
    live = false
    unsubscribe()
    void set(target, null).catch(() => undefined)
  }
}
export function serverClock(callback: (offset: number) => void) {
  return onValue(ref(db(), '.info/serverTimeOffset'), snap => callback(Number(snap.val()) || 0))
}
export async function takeLease(code: string, uid: string, now: () => number) {
  return runTransaction(path(code, 'control'), (control: Control | null) => {
    if (!control || (control.host !== uid && control.until > now())) return
    return { ...control, host: uid, until: now() + 22000 }
  }, { applyLocally: false })
}
export async function leaveRoom(code: string, uid: string, control: Control | null) {
  if (control?.open) await remove(code, 'assignments/' + uid)
  if (control?.host === uid) await update(path(code, 'control'), { until: serverTimestamp() })
  await remove(code, 'players/' + uid)
}
export async function kick(code: string, uid: string) {
  await patch(code, { ['assignments/' + uid]: null, ['players/' + uid]: null, ['bans/' + uid]: true })
}
export function assign(code: string, uid: string, team: string) {
  return set(path(code, 'assignments/' + uid), team)
}
export function ready(code: string, uid: string, value: boolean) {
  return set(path(code, 'players/' + uid + '/ready'), value)
}
export function changeTeam(code: string, key: string, team: Team) {
  return set(path(code, 'teams/' + key), team)
}
export function changeSettings(code: string, room: Room, settings: Settings) {
  const changes: Record<string, unknown> = { settings: { ...settings, categories: settings.categories?.length ? settings.categories : null } }
  for (let i = 0; i < 6; i++) {
    const key = teamKey(i)
    if (i < settings.teams && !room.teams[key]) changes['teams/' + key] = teamDefault(i)
    if (i >= settings.teams && room.teams[key]) changes['teams/' + key] = null
  }
  for (const [uid, key] of Object.entries(room.assignments)) {
    if (Number(key.slice(1)) >= settings.teams) changes['assignments/' + uid] = null
  }
  return patch(code, changes)
}
export function distribute(code: string, room: Room, randomized: boolean) {
  let players = Object.keys(room.players)
  const teams = Object.keys(room.teams).sort()
  if (randomized) players = shuffled(players)
  const counts: Record<string, number> = Object.fromEntries(teams.map(key => [key, 0]))
  const changes: Record<string, string> = {}
  const waiting: string[] = []
  for (const uid of players) {
    const team = room.assignments[uid]
    if (!randomized && team in counts) counts[team]++
    else waiting.push(uid)
  }
  if (!randomized) {
    while (teams.length && Math.max(...Object.values(counts)) - Math.min(...Object.values(counts)) > 1) {
      const high = [...teams].sort((a, b) => counts[b] - counts[a])[0]
      const uid = [...players].reverse().find(player => room.assignments[player] === high && !waiting.includes(player))
      if (!uid) break
      counts[high]--
      waiting.push(uid)
      const low = [...teams].sort((a, b) => counts[a] - counts[b])[0]
      changes['assignments/' + uid] = low
      counts[low]++
    }
  }
  for (const uid of waiting) {
    if (changes['assignments/' + uid]) continue
    const team = [...teams].sort((a, b) => counts[a] - counts[b])[0]
    if (team) { changes['assignments/' + uid] = team; counts[team]++ }
  }
  return patch(code, changes)
}
export async function send(code: string, uid: string, action: Omit<Action, 'id'>) {
  try { await set(path(code, 'actions/' + uid), { ...action, id: id() }) }
  catch (error) {
    if (/permission.denied/i.test(String(error))) {
      const game = await read<Game>(code, 'game').catch(() => null)
      if (game && (game.card !== action.card || game.phase !== 'active')) return
    }
    throw error
  }
}
export const saveWords = (code: string, words: Word[]) => set(path(code, 'custom'), words.length ? words : null)

