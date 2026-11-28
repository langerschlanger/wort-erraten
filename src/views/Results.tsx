import { RotateCcw, Trophy } from 'lucide-react'
import { Button } from '../components/ui/button'
import { teamColor } from '../lib/teamColor'
import type { Game, Room } from '../game/types'
export function Results({ room, game, host, busy, replay, lobby }: { room: Room; game: Game; host: boolean; busy: boolean; replay: () => void; lobby: () => void }) {
  const history = Object.values(game.history ?? {})
  const standings = game.order.map(key => ({ key, score: game.scores[key] ?? 0, team: room.teams[key] })).sort((a, b) => b.score - a.score)
  const highest = standings[0]?.score ?? 0
  const winners = standings.filter(entry => entry.score === highest)
  const rounds = [...new Set(history.map(turn => turn.round))].sort((a, b) => a - b)
  return <main className="screen results">
    <section className="result-hero" style={teamColor(winners.length === 1 ? winners[0].team?.color : undefined)}>
      <Trophy size={58} /><div><span className="eyebrow">{winners.length > 1 ? 'Gleichstand' : 'Gewinnerteam'}</span>
        <h1>{winners.map(entry => entry.team?.name).join(' + ')}</h1><p>{highest} Punkte {winners.length > 1 ? 'je Team' : ''}</p></div>
    </section>
    <section className="result-panel"><h2>Rangliste</h2>
      <ol>{standings.map(({ key, score, team }) => <li key={key}><strong>{standings.findIndex(entry => entry.score === score) + 1}.</strong>
        <span className="team-dot" style={{ backgroundColor: team?.color }} /><b>{team?.name}</b>
        <span>{score} Punkte · {history.filter(turn => turn.team === key).reduce((sum, turn) => sum + turn.skipped, 0)} übersprungen</span></li>)}</ol>
      <p>{history.reduce((sum, turn) => sum + turn.correct, 0)} Begriffe richtig · {history.reduce((sum, turn) => sum + turn.skipped, 0)} übersprungen</p>
    </section>
    <section className="result-panel"><h2>Punkte pro Runde</h2><div className="table-wrap"><table><thead><tr><th>Runde</th>{game.order.map(key => <th key={key}>{room.teams[key]?.name}</th>)}<th>Vorn</th></tr></thead>
      <tbody>{rounds.map(round => {
        const points = game.order.map(key => history.find(turn => turn.team === key && turn.round === round)?.correct)
        const best = Math.max(...points.map(point => point ?? -1))
        return <tr key={round}><th>{round}</th>{points.map((point, i) => <td key={game.order[i]}>{point ?? '–'}</td>)}
          <td>{game.order.filter((_, i) => points[i] === best).map(key => room.teams[key]?.name).join(', ')}</td></tr>
      })}</tbody></table></div></section>
    {host ? <div className="actions"><Button disabled={busy} onClick={replay}><RotateCcw /> Erneut spielen</Button><Button variant="neutral" disabled={busy} onClick={lobby}>Zurück zur Lobby</Button></div> : <p>Der Host kann eine Revanche starten oder zur Lobby zurückkehren.</p>}
  </main>
}
