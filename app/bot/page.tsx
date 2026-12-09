export const metadata = { title: 'Discord bot' }

const CMDS = [
  ['/rank [team]', "Shows a team's Elo, world rank and last five results"],
  ['/matches', "Lists today's wars with start times in your server's time zone"],
  ['/live', 'Posts the live scoreboard and updates it as attacks land'],
  ['/player [tag]', 'Looks up a player by account tag: team, Town Hall, hit rate'],
  ['/fa post', 'Creates a free agent listing from inside Discord'],
  ['/events', 'Shows live and upcoming tournaments with prize pools'],
  ['/follow [team]', "Pings a channel when that team's match starts or ends"],
]

export default function Bot() {
  return (
    <div className="band"><div className="wrap">
      <h1>Discord bot</h1>
      <p className="lead">A planned companion bot that brings the same data into your server. It will read from this site&apos;s public API at /api/rankings, /api/matches and /api/events.</p>
      <div className="scroll" style={{ marginTop: 20 }}><table className="stack">
        <thead><tr><th>Command</th><th>What it does</th></tr></thead>
        <tbody>{CMDS.map(([c, d]) => <tr key={c}><td data-l="Command" className="cmd">{c}</td><td data-l="What it does">{d}</td></tr>)}</tbody>
      </table></div>
    </div></div>
  )
}
