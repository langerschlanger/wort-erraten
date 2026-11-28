import { runTransaction, set } from 'firebase/database'
import { applyAction, chooseWord, endTurn, following, nextRevision, selectPool, turnMode } from '../game/engine'
import { id, patch, path, read } from './rooms'
import type { Action, Game, Prompt, Room, Turn, Word } from '../game/types'

export function teamMembers(room: Room, team: string, onlineOnly = false) {
  return Object.entries(room.players).filter(([uid]) => room.assignments[uid] === team && (!onlineOnly || !!room.online[uid]))
    .sort(([idA, a], [idB, b]) => a.joined - b.joined || idA.localeCompare(idB)).map(([uid]) => uid)
}
export async function startGame(code: string, room: Room, now: () => number, replay = false) {
  const settings = room.settings
  if (!settings) throw new Error('Die Raumeinstellungen fehlen.')
  const order = Object.keys(room.teams).sort()
  if (order.length !== settings.teams || order.some(team => teamMembers(room, team, true).length < 2))
    throw new Error('Jedes Team braucht mindestens zwei verbundene Spieler.')
  if (!replay && Object.entries(room.players).some(([uid, player]) => room.online[uid] && (!player.ready || !room.assignments[uid])))
    throw new Error('Alle verbundenen Spieler müssen einem Team angehören und bereit sein.')
  const [{ words }, custom] = await Promise.all([import('../data/words'), settings.wordSource === 'standard' ? [] : read<Word[]>(code, 'custom')])
  const pool = selectPool(words, Object.values(custom ?? {}), settings).map(word => ({ ...word, id: id() }))
  const required = settings.mode === 'mixed' ? ['tabu', 'draw'] as const : [settings.mode]
  if (required.some(mode => !pool.some(word => word[mode as 'tabu' | 'draw']))) throw new Error('Für die gewählten Filter fehlen passende Wörter.')
  const game: Game = { id: id(), phase: 'preparing', rev: 0, order, index: 0, round: 1,
    scores: Object.fromEntries(order.map(team => [team, 0])), at: now() + 700, end: 0 }
  await patch(code, { 'control/open': false, deck: pool, game, drawings: null, actions: null, prompts: null })
}
async function transition(code: string, game: Game, result: Game) {
  const value = Object.fromEntries(Object.entries(result).filter(([, entry]) => entry !== undefined))
  const tx = await runTransaction(path(code, 'game'), (current: Game | null) =>
    current?.id === game.id && current.rev === game.rev ? value : undefined, { applyLocally: false })
  return tx.committed
}
async function publishCard(code: string, game: Game, nextState: (card: string) => Game, word: Word, turn: Turn) {
  const card = id()
  const prompt: Prompt = { actor: turn.actor, turn: turn.id, word }
  await set(path(code, 'prompts/' + card), prompt)
  let done = false
  try { done = await transition(code, game, nextState(card)) }
  finally {
    const cleanup = done && game.card ? game.card : !done ? card : undefined
    if (cleanup) await patch(code, { ['prompts/' + cleanup]: null, ['drawings/' + cleanup]: null }).catch(() => undefined)
  }
}
export async function advance(code: string, room: Room, actions: Record<string, Action>, pool: Word[], now: () => number, manual = false) {
  const { game, settings } = room
  if (!game || !settings || game.phase === 'finished') return
  const time = now()
  const revise = (changes: Partial<Game>) => transition(code, game, nextRevision(game, changes))
  if (game.phase === 'active') {
    if (time >= game.end) {
      if (await transition(code, game, endTurn(game, time + 1800)) && game.card)
        await patch(code, { ['prompts/' + game.card]: null, ['drawings/' + game.card]: null, actions: null })
      return
    }
    const turn = game.turn
    if (!turn || !game.card) return
    const candidates = Object.entries(actions).filter(([, action]) => action.card === game.card && action.turn === turn.id)
    if (!candidates.length) return
    const prompt = await read<Prompt>(code, 'prompts/' + game.card)
    const word = chooseWord(pool, turn.mode, game.used)
    if (!prompt || !word) return
    for (const [uid, action] of candidates) {
      const result = applyAction(game, settings, prompt.word, action, uid, room.assignments[uid], '', word, now() + 50)
      if (!result) continue
      if (result.phase === 'turn-end') {
        if (await transition(code, game, { ...result, card: game.card, at: now() + 1800 }))
          await patch(code, { ['prompts/' + game.card]: null, ['drawings/' + game.card]: null, actions: null })
      } else {
        await publishCard(code, game, card => ({ ...result, card }), word, turn)
      }
      return
    }
    return
  }
  if (time < game.at && !manual) return
  if (game.phase === 'preparing' || game.phase === 'team-change' || game.phase === 'round-change') {
    await revise({ phase: 'turn-prep', at: time + 900, end: 0, card: undefined, turn: undefined })
  } else if (game.phase === 'turn-prep') {
    const team = game.order[game.index]
    const roster = teamMembers(room, team)
    const start = (game.rotations?.[team] ?? 0) % (roster.length || 1)
    const rotated = [...roster.slice(start), ...roster.slice(0, start)]
    const actor = rotated.find(uid => room.online[uid])
    const mode = turnMode(settings, game.index, game.round)
    const turn: Turn = { id: id(), round: game.round, team, actor: actor ?? room.control?.host ?? '', mode, correct: 0, skipped: 0, fouls: 0 }
    const word = chooseWord(pool, mode, game.used)
    if (!word || !actor || teamMembers(room, team, true).length < 2) {
      await transition(code, game, endTurn({ ...game, turn }, time + 1800))
      return
    }
    await publishCard(code, game, card => nextRevision(game, { phase: 'countdown', turn, card, used: { ...game.used, [word.id]: true },
      at: time + 3000, end: time + 3000 + settings.seconds * 1000, rotations: { ...game.rotations, [team]: (roster.indexOf(actor) + 1) % roster.length } }), word, turn)
  } else if (game.phase === 'countdown') {
    await revise({ phase: 'active', at: time })
  } else if (game.phase === 'turn-end' && (settings.autoNext || manual)) {
    const next = following(game, settings)
    if (next.finished) {
      await patch(code, { drawings: null, actions: null, prompts: null, deck: null })
      await revise({ phase: 'finished', at: time, card: undefined })
    } else await revise({ phase: next.index === 0 ? 'round-change' : 'team-change', index: next.index, round: next.round, at: time + 850, end: 0, card: undefined, turn: undefined })
  }
}
export async function reopen(code: string) {
  await patch(code, { 'control/open': true, game: null, deck: null, actions: null, drawings: null, prompts: null })
}
