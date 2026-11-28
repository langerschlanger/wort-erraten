import assert from 'node:assert/strict'
import { initializeApp, deleteApp } from 'firebase/app'
import { connectDatabaseEmulator, get, getDatabase, onValue, ref, runTransaction, set, serverTimestamp, update } from 'firebase/database'

const code = 'T' + Array.from({ length: 5 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]).join('')
const apps = []
const unsubs = []
const hold = ref => new Promise((resolve, reject) => { unsubs.push(onValue(ref, resolve, reject)) })
const deny = async task => assert.rejects(task, /permission.denied/i)
const mark = message => console.log('OK', message)
function client(uid) {
  const app = initializeApp({ projectId: 'demo-wortwechsel', databaseURL: 'https://demo-wortwechsel-default-rtdb.firebaseio.com' }, uid)
  apps.push(app)
  const db = getDatabase(app)
  connectDatabaseEmulator(db, '127.0.0.1', 9000, uid === 'anonymous' ? undefined : { mockUserToken: { sub: uid } })
  return key => ref(db, 'rooms/' + code + (key ? '/' + key : ''))
}
const host = client('host'), guest = client('guest'), other = client('other'), outsider = client('outsider'), anonymous = client('anonymous')
const join = (client, uid) => set(client('players/' + uid), { name: uid, joined: serverTimestamp(), ready: false })
const control = { host: 'host', until: Date.now() + 18000, open: true, created: serverTimestamp() }
try {
  await deny(set(anonymous('control'), control))
  await set(host('control'), control)
  await join(host, 'host')
  await deny(set(host('control/created'), 1))
  await deny(get(outsider('control')))
  await deny(get(guest('players')))
  await deny(get(guest('')))
  await deny(set(outsider('control'), { ...control, host: 'outsider' }))
  await Promise.all([join(guest, 'guest'), join(other, 'other')])
  await deny(set(guest('players/host/name'), 'gehackt'))
  const settings = { teams: 2, rounds: 2, seconds: 60, mode: 'draw', difficulty: 'mittel', skip: true, skipLimit: 3, pointLimit: 0, guessing: 'written', autoNext: true, wordSource: 'standard' }
  await set(host('settings'), settings)
  await deny(set(guest('settings'), settings))
  await deny(set(host('settings/seconds'), 181))
  await set(host('teams/t0'), { name: 'Flink', color: '#abcdef' })
  await set(guest('assignments/guest'), 't0')
  await set(other('assignments/other'), 't0')
  await deny(set(guest('assignments/other'), 't0'))
  await update(host('control'), { open: false })
  await deny(join(outsider, 'outsider'))
  mark('Raumzugriff, Beitritt, Teamzuordnung und Eingabegrenzen')
  const word = { id: 'word', term: 'Hund', category: 'Tiere', difficulty: 'leicht', draw: true, tabu: true, forbidden: ['bellen'] }
  const card = 'card'
  const turn = { id: 'turn', actor: 'other', team: 't0', mode: 'draw', round: 1, correct: 0, skipped: 0, fouls: 0 }
  const game = { id: 'game', phase: 'active', rev: 0, order: ['t0', 't1'], index: 0, round: 1, at: Date.now(), end: Date.now() + 25000, scores: { t0: 0, t1: 0 }, turn, card }
  await set(host('prompts/' + card), { word, turn: turn.id, actor: turn.actor })
  await set(host('deck'), [word])
  await set(host('game'), game)
  await deny(get(guest('prompts/' + card)))
  await deny(get(other('prompts')))
  await deny(get(other('deck')))
  assert.equal((await get(other('prompts/' + card))).val().word.term, 'Hund')
  await deny(get(outsider('game')))
  await deny(set(guest('game/scores/t0'), 9))
  await deny(set(other('game/scores/t0'), 9))
  await deny(set(host('game/scores/t0'), 9))
  const stroke = { color: '#ff0000', width: 4, erase: false, order: 0, points: { '0000': { x: .1, y: .8 } } }
  const strokePath = 'drawings/card/abcdef12-abcd-abcd-abcd-abcdef123456'
  await deny(set(guest(strokePath), stroke))
  await deny(set(other(strokePath), { ...stroke, points: { '0000': { x: 1.1, y: .8 } } }))
  await set(other(strokePath), stroke)
  assert.equal((await get(guest(strokePath))).val().width, 4)
  const answer = { id: 'a', kind: 'guess', turn: 'turn', card: 'card', text: 'Hund' }
  await set(guest('actions/guest'), answer)
  await deny(set(guest('actions/guest'), { id: 'b', kind: 'correct', turn: 'turn', card: 'card' }))
  await deny(set(other('actions/other'), answer))
  await deny(get(other('actions')))
  const score = () => runTransaction(host('game'), data => data?.rev === 0 ? { ...data, rev: 1, scores: { ...data.scores, t0: 1 } } : undefined, { applyLocally: false })
  await hold(host('game'))
  const point = await Promise.all([score(), score()])
  assert.equal(point.filter(tx => tx.committed).length, 1)
  await set(host('actions'), null)
  mark('Private Karten, Rollenrechte, Zeichendaten und einmalige Punkte-Transaktion')
  await Promise.all([set(guest('online/guest/test'), { since: serverTimestamp() }), set(other('online/other/test'), { since: serverTimestamp() })])
  await deny(set(guest('control'), { ...control, host: 'guest', open: false }))
  await update(host('control'), { until: serverTimestamp() })
  await Promise.all([hold(guest('control')), hold(other('control'))])
  const claim = async (client, uid) => {
    try {
      return (await runTransaction(client('control'), data => data && data.until <= Date.now() ?
        { ...data, host: uid, until: Date.now() + 22000 } : undefined, { applyLocally: false })).committed
    } catch (e) { if (!/permission.denied/i.test(String(e))) throw e; return false }
  }
  const winners = await Promise.all([claim(guest, 'guest'), claim(other, 'other')])
  assert.equal(winners.filter(Boolean).length, 1)
  await deny(set(host('game'), null))
  mark('Kontrollierte Host-Übergabe mit konkurrierenden Verbindungen')
} finally {
  unsubs.forEach(off => off())
  await Promise.all(apps.map(deleteApp))
}
