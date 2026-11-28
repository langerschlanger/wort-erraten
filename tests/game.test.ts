import test from 'node:test'
import assert from 'node:assert/strict'
import { words } from '../src/data/words.ts'
import { normalize, chooseWord, defaults, applyAction, endTurn, following, matches, selectPool, turnMode } from '../src/game/engine.ts'
import { parseWords, toJson } from '../src/data/custom.ts'
import type { Game } from '../src/game/types.ts'

const word = words.find(entry => entry.term === 'Kühlschrank')!
const game: Game = { id: 'g', phase: 'active', rev: 1, order: ['t0', 't1'], index: 0, round: 1, at: 1, end: 1000, scores: { t0: 0, t1: 0 },
  card: 'c0', turn: { id: 't', round: 1, team: 't0', actor: 'host', mode: 'tabu', correct: 0, skipped: 0, fouls: 0 } }
const action = { id: 'a', turn: 't', card: 'c0', kind: 'guess', text: '  KUEHL-SCHRANK ' } as const
test('520 unique German terms, game filters and word exhaustion', () => {
  assert.ok(words.length >= 500)
  assert.equal(new Set(words.map(entry => normalize(entry.term))).size, words.length)
  assert.equal(new Set(words.map(entry => entry.id)).size, words.length)
  assert.ok(words.every(entry => entry.forbidden.length === 5 && entry.forbidden.every(term => term.length > 0 && term.length <= 36)))
  assert.equal(chooseWord([word, words[0]], 'tabu', { [word.id]: true })?.id, words[0].id)
  assert.equal(chooseWord([word], 'tabu', { [word.id]: true })?.id, word.id)
  assert.ok(selectPool(words, [], { ...defaults, categories: ['Tiere'] }).every(entry => entry.category === 'Tiere' && entry.difficulty === 'mittel'))
})
test('race guard, timer, answer normalization and role', () => {
  assert.ok(matches(word, action.text))
  assert.ok(matches(words.find(entry => entry.term === 'Rotkohl')!, 'Rotkraut'))
  assert.equal(applyAction(game, defaults, word, action, 'guest', 't1', 'c1', words[0], 30), undefined)
  assert.equal(applyAction(game, defaults, word, action, 'guest', 't0', 'c1', words[0], 1000), undefined)
  const result = applyAction(game, defaults, word, action, 'guest', 't0', 'c1', words[0], 30)!
  assert.equal(result.scores.t0, 1)
  assert.equal(result.end, game.end)
  assert.equal(applyAction(result, defaults, word, { ...action, id: 'b' }, 'other', 't0', 'c2', words[1], 31), undefined)
})
test('skip, point limit, team and round transitions', () => {
  const skip = { ...action, kind: 'skip', text: undefined } as const
  assert.equal(applyAction(game, { ...defaults, skipLimit: 0 }, word, skip, 'host', 't0', 'c1', word, 100), undefined)
  const passed = applyAction(game, defaults, word, skip, 'host', 't0', 'c1', word, 100)!
  assert.equal(passed.turn?.skipped, 1)
  assert.equal(passed.scores.t0, 0)
  const result = applyAction(game, { ...defaults, pointLimit: 1 }, word, action, 'guest', 't0', 'c1', word, 30)!
  assert.equal(result.phase, 'turn-end')
  assert.equal(endTurn(game, 200).history?.t.round, 1)
  assert.deepEqual(following(game, defaults), { index: 1, round: 1, finished: false })
  assert.deepEqual(following({ ...game, index: 1 }, { ...defaults, rounds: 1 }), { index: 0, round: 2, finished: true })
  assert.equal(turnMode(defaults, 0, 1), 'tabu')
  assert.equal(turnMode(defaults, 0, 2), 'draw')
})
test('custom JSON round trip and input rejection', () => {
  const sample = parseWords('Wolke | Regen | Himmel')
  assert.deepEqual(parseWords(toJson(sample), true), sample)
  assert.throws(() => parseWords('Wölkchen\nWoelkchen'))
  assert.throws(() => parseWords('{"words":[{"term":"Hund","draw":false,"tabu":false}]}', true))
})
