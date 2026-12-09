import Link from 'next/link'
import { getFreeAgents } from '@/lib/queries'
import { REGIONS } from '@/lib/schema'
import { regionName } from '@/lib/format'
import { Empty } from '@/components/ui'
import { postFreeAgent } from './actions'

export const metadata = { title: 'Free agents' }

export default async function FreeAgents({ searchParams }: { searchParams: Promise<{ region?: string; posted?: string; error?: string }> }) {
  const { region = '', posted, error } = await searchParams
  const all = await getFreeAgents()
  const shown = all.filter(f => !region || f.region === region)
  return (
    <div className="band"><div className="wrap">
      <h1>Free agents</h1>
      <p className="lead">Players looking for a team. Post yourself below and your listing appears once a moderator approves it.</p>
      {posted && <div className="notice ok">Thanks, your listing was sent. It will show here after a moderator approves it.</div>}
      {error && <div className="notice err">Please add a player name and pick a region.</div>}
      <form className="form" action={postFreeAgent}>
        <label>Player name<input name="name" required maxLength={30} /></label>
        <label>Account tag<input name="accountTag" placeholder="#2LQ8V9P" maxLength={12} /></label>
        <label>Town Hall<select name="townHall" defaultValue="17"><option>18</option><option>17</option><option>16</option><option>15</option></select></label>
        <label>Region<select name="region" required>{Object.entries(REGIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>Hit rate %<input name="hitRate" type="number" min={0} max={100} defaultValue={85} /></label>
        <label>Discord<input name="discord" maxLength={40} placeholder="name" /></label>
        <label className="wide">About you<textarea name="note" maxLength={300} placeholder="Armies you play, availability, languages" /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
        <div className="wide"><button className="go" type="submit">Post listing</button></div>
      </form>
      <div className="tools">
        <Link className={'btn' + (!region ? ' on' : '')} href="/free-agents">All regions</Link>
        {Object.entries(REGIONS).map(([k, v]) => <Link key={k} className={'btn' + (region === k ? ' on' : '')} href={`/free-agents?region=${k}`}>{v}</Link>)}
      </div>
      <div className="grid">
        {shown.map(f => (
          <div className="card" key={f.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}><h3>{f.name}</h3>{f.townHall && <span className="chip Upcoming">TH{f.townHall}</span>}</div>
            <dl className="kv">
              <dt>Region</dt><dd>{regionName(f.region)}</dd>
              {f.hitRate != null && <><dt>Hit rate</dt><dd>{f.hitRate}%</dd></>}
              {f.accountTag && <><dt>Account</dt><dd>{f.accountTag}</dd></>}
              {f.discord && <><dt>Discord</dt><dd>{f.discord}</dd></>}
            </dl>
            {f.note && <p style={{ margin: 0 }}>{f.note}</p>}
          </div>
        ))}
      </div>
      {!shown.length && <Empty>No free agents in this region yet.</Empty>}
    </div></div>
  )
}
