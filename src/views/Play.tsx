import { AlarmClock, Check, Eye, Flag, MessageCircle, Pencil, Send, SkipForward, Target, Trophy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Canvas } from '../components/Canvas'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { listen, send } from '../firebase/rooms'
import { following } from '../game/engine'
import { teamColor } from '../lib/teamColor'
import type { Action, Game, Prompt, Room } from '../game/types'
import type { Perform } from './Lobby'

const phaseText = {
  preparing: 'Partie wird vorbereitet', 'turn-prep': 'Spielzug wird vorbereitet', countdown: 'Gleich geht’s los',
  active: '', 'turn-end': 'Zeit erledigt', 'team-change': 'Teamwechsel', 'round-change': 'Neue Runde', finished: 'Spiel beendet'
}
const seconds = (ms: number) => Math.max(0, Math.ceil(ms / 1000))
const format = (value: number) => Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0')

export function Play({ code, uid, room, game, host, connected, now, next, run, fail, play }: {
  code: string; uid: string; room: Room; game: Game; host: boolean; connected: boolean; now: () => number; next: () => Promise<void>;
  run: Perform; fail: (text: string) => void; play: (event: 'correct' | 'tick' | 'end' | 'team') => void;
}) {
  const [time, setTime] = useState(now())
  const [secret, setSecret] = useState<{ card: string; prompt: Prompt }>()
  const [guess, setGuess] = useState('')
  const [sentAt, setSentAt] = useState(0)
  const [sent, setSent] = useState('')
  const [effect, setEffect] = useState(0)
  const previous = useRef({ correct: game.turn?.correct, phase: game.phase, clock: -1, turn: game.turn?.id })
  const { settings } = room
  const turn = game.turn
  const teamId = turn?.team ?? game.order[game.index]
  const team = room.teams[teamId]
  const actor = turn?.actor === uid
  const guessing = !!turn && !actor && room.assignments[uid] === teamId
  const mode = turn?.mode
  const clock = seconds((game.phase === 'countdown' ? game.at : game.end) - time)
  const canAct = game.phase === 'active' && clock > 0 && connected
  const card = game.card
  const upcoming = settings && following(game, settings)
  const word = secret?.card === card ? secret?.prompt.word : undefined
  useEffect(() => { const tick = () => setTime(now()); tick(); const handle = setInterval(tick, 130); return () => clearInterval(handle) }, [now])
  useEffect(() => {
    if (!actor || !card || (game.phase !== 'active' && game.phase !== 'countdown')) return
    return listen<Prompt>(code, 'prompts/' + card, prompt => { if (prompt) setSecret({ card, prompt }) }, () => undefined)
  }, [actor, card, code, game.phase])
  useEffect(() => {
    const old = previous.current
    if (old.turn === turn?.id && (turn?.correct ?? 0) > (old.correct ?? 0)) { play('correct'); setEffect(value => value + 1) }
    if (old.phase === 'active' && game.phase === 'turn-end') play('end')
    if (old.phase !== game.phase && (game.phase === 'team-change' || game.phase === 'round-change')) play('team')
    if (game.phase === 'countdown' && clock > 0 && (old.phase !== game.phase || clock !== old.clock)) play('tick')
    previous.current = { correct: turn?.correct, phase: game.phase, clock, turn: turn?.id }
  }, [turn?.correct, turn?.id, game.phase, clock, play])
  const request = (kind: Action['kind'], text?: string) => {
    if (!turn || !card || !canAct) return
    setSentAt(Date.now())
    setSent(card)
    void run(() => send(code, uid, { turn: turn.id, card, kind, ...(text ? { text } : {}) }))
  }
  const debounce = sent === card && Date.now() - sentAt < 350
  return <main className="screen play">
    <div className="game-strip" style={teamColor(team?.color)}>
      <div><span>Runde {game.round} / {settings?.rounds}</span><h1>{team?.name ?? 'Spielzug'}</h1></div>
      <div className="live-role"><Badge><Eye /> {actor ? mode === 'draw' ? 'Du zeichnest' : 'Du erklärst' : guessing ? 'Du rätst' : 'Du schaust zu'}</Badge>
        <span>{turn && (room.players[turn.actor]?.name ?? 'Offline')} {turn && '·'} {mode === 'draw' ? 'Zeichnen' : mode === 'tabu' ? 'Tabu' : ''}</span></div>
      <div className={'timer' + (clock <= 10 && game.phase === 'active' ? ' urgent' : '')} data-testid="timer"><AlarmClock size={22} /> {game.phase === 'active' ? format(clock) : game.phase === 'countdown' ? clock : '—'}</div>
    </div>
    <div className="scoreboard" aria-label="Punktestand">
      {Object.entries(room.teams).map(([key, entry]) => <div key={key} className={teamId === key ? 'current-score' : ''}>
        <span className="team-dot" style={{ backgroundColor: entry.color }} />{entry.name} <strong data-testid={'score-' + key}>{game.scores[key] ?? 0}</strong>
      </div>)}
    </div>
    {(game.phase === 'active' || game.phase === 'countdown') && turn && card ? <>
      <div className={'play-grid' + (mode === 'draw' ? ' is-drawing' : '')}>
        {mode === 'draw' && <Canvas key={card} code={code} card={card} editable={actor && canAct} fail={fail} />}
        <section className="play-card">
          <div className="turn-meta"><Badge>{mode === 'draw' ? <Pencil /> : <MessageCircle />} {mode === 'draw' ? 'Zeichnen' : 'Tabu'}</Badge><Badge key={effect} className={effect ? 'correct-pop' : ''}><Target /> {turn.correct} im Zug erraten</Badge></div>
          {game.phase === 'countdown' && <div className="countdown-note">{phaseText.countdown} · {clock}</div>}
          {actor ? <>
            <p className="eyebrow">Dein geheimer Begriff</p>
            <h2 className="secret" data-testid="secret-word">{word?.term ?? 'Wird geladen …'}</h2>
            {mode === 'tabu' && <div className="forbidden"><h3>Verbotene Wörter</h3>
              {Object.values(word?.forbidden ?? {}).length ? <ul>{Object.values(word?.forbidden ?? {}).map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>Für diese Karte sind keine verbotenen Wörter hinterlegt.</p>}</div>}
            <div className="actions answer-actions">
              <Button className="yes" disabled={!canAct || debounce || !word} onClick={() => request('correct')}><Check /> Richtig</Button>
              {settings?.skip && <Button variant="neutral" disabled={!canAct || debounce || turn.skipped >= settings.skipLimit} onClick={() => request('skip')}><SkipForward /> Überspringen {turn.skipped}/{settings.skipLimit}</Button>}
              {mode === 'tabu' && <Button variant="neutral" disabled={!canAct || debounce || !word} onClick={() => request('foul')}><Flag /> Regelverstoß</Button>}
            </div>
          </> : <>
            <h2>{guessing ? mode === 'tabu' ? 'Spitz die Ohren.' : 'Was wird hier gezeichnet?' : 'Du bist im Publikum.'}</h2>
            <p>{guessing ? settings?.guessing === 'written' ? 'Diskutiert im Team und gebt euren Tipp ab.' : 'Ruft eure Antwort. Der aktive Spieler bestätigt Treffer.' : 'Schaut zu, bis euer Team an der Reihe ist.'}</p>
            {guessing && settings?.guessing === 'written' && <form className="guess-form" onSubmit={event => {
              event.preventDefault(); if (guess.trim() && !debounce) { request('guess', guess.trim()); setGuess('') }
            }}><Input aria-label="Dein Tipp" placeholder="Dein Tipp …" value={guess} maxLength={80} disabled={!canAct} onChange={event => setGuess(event.target.value)} />
              <Button type="submit" disabled={!canAct || debounce || !guess.trim()}><Send /> Raten</Button></form>}
          </>}
        </section>
      </div>
    </> : <section className="intermission">
      {game.phase === 'turn-end' ? <Trophy size={42} /> : <AlarmClock size={42} />}<h2>{game.phase === 'turn-end' ? 'Spielzug beendet' : phaseText[game.phase]}</h2>
      {game.phase === 'turn-end' && turn && <p>{room.teams[turn.team]?.name} hat {turn.correct} Punkte geholt und {turn.skipped} Begriffe übersprungen.</p>}
      {game.phase === 'turn-end' && (!settings?.autoNext && host ? <Button onClick={() => void next()}>Weiter</Button> : <p>{settings?.autoNext ? 'Gleich geht es weiter.' : 'Der Host startet den nächsten Zug.'}</p>)}
    </section>}
    {turn && upcoming && <p className="next-up">{upcoming.finished ? 'Danach folgt das Ergebnis.' : <>Danach spielt <b>{room.teams[game.order[upcoming.index]]?.name}</b>.</>}</p>}
  </main>
}
