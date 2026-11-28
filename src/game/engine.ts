import type { Action, Game, Mode, Settings, Team, Word } from './types.ts'

export const defaults: Settings = {
  teams: 2, rounds: 5, seconds: 60, mode: 'mixed', difficulty: 'mittel', skip: true, skipLimit: 3,
  pointLimit: 0, guessing: 'written', autoNext: true, wordSource: 'standard'
}
export const colors = ['#ff806e', '#bdacf9', '#a9df72', '#f8cf57', '#78abfa', '#f7a7d3', '#60d7c5', '#f4ab64']
const names = ['Koralle', 'Flieder', 'Limette', 'Gold', 'Azur', 'Rosa']
export const teamKey = (i: number) => 't' + i
export const teamDefault = (i: number): Team => ({ name: 'Team ' + names[i], color: colors[i] })
export const normalize = (value: string) => value.toLocaleLowerCase('de').trim().normalize('NFKC')
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[\s‐‑–—-]+/g, '')
export const matches = (word: Word, value: string) => [word.term, ...Object.values(word.aliases ?? {}), ...Object.values(word.synonyms ?? {})]
  .some(entry => normalize(entry) === normalize(value))
export const turnMode = (settings: Settings, index: number, round: number): Mode =>
  settings.mode === 'mixed' ? (index + round) % 2 ? 'tabu' : 'draw' : settings.mode
export const shuffled = <T,>(items: T[]) => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
export function chooseWord(pool: Word[], mode: Mode, used: Game['used']) {
  const eligible = pool.filter(word => word[mode])
  const fresh = eligible.filter(word => !used?.[word.id])
  return shuffled(fresh.length ? fresh : eligible)[0]
}
export function selectPool(standard: Word[], custom: Word[], settings: Settings) {
  const entries = settings.wordSource === 'standard' ? standard : settings.wordSource === 'custom' ? custom : [...standard, ...custom]
  const unique = new Map<string, Word>()
  for (const word of entries) {
    if (word.category !== 'Eigene Wörter' && ((settings.categories?.length && !settings.categories.includes(word.category)) ||
      (settings.difficulty !== 'alle' && word.difficulty !== settings.difficulty))) continue
    unique.set(normalize(word.term), word)
  }
  return [...unique.values()]
}
export function nextRevision(game: Game, changes: Partial<Game>): Game {
  return { ...game, ...changes, rev: game.rev + 1 }
}
export function endTurn(game: Game, time: number): Game {
  if (!game.turn) return game
  return nextRevision(game, { phase: 'turn-end', at: time, history: { ...game.history, [game.turn.id]: game.turn } })
}
export function following(game: Game, settings: Settings) {
  const index = (game.index + 1) % game.order.length
  const round = game.round + (index === 0 ? 1 : 0)
  const finished = round > settings.rounds || (settings.pointLimit > 0 && Object.values(game.scores).some(score => score >= settings.pointLimit))
  return { index, round, finished }
}
export function applyAction(game: Game, settings: Settings, word: Word, action: Action, uid: string, team: string, nextCard: string, nextWord: Word, time: number): Game | undefined {
  const turn = game.turn
  if (game.phase !== 'active' || !turn || time >= game.end || game.card !== action.card || turn.id !== action.turn) return
  if (action.kind === 'guess') {
    if (settings.guessing !== 'written' || uid === turn.actor || team !== turn.team || !matches(word, action.text ?? '')) return
  } else if (uid !== turn.actor) return
  if (action.kind === 'skip' && (!settings.skip || turn.skipped >= settings.skipLimit)) return
  if (action.kind === 'foul' && turn.mode !== 'tabu') return
  const correct = action.kind === 'correct' || action.kind === 'guess'
  const changed: Game = {
    ...game, card: nextCard, used: { ...game.used, [nextWord.id]: true },
    turn: { ...turn, correct: turn.correct + Number(correct), skipped: turn.skipped + Number(action.kind === 'skip'), fouls: turn.fouls + Number(action.kind === 'foul') },
    scores: correct ? { ...game.scores, [turn.team]: (game.scores[turn.team] ?? 0) + 1 } : game.scores
  }
  if (settings.pointLimit && changed.scores[turn.team] >= settings.pointLimit) return endTurn(changed, time)
  return nextRevision(changed, {})
}
