import Link from 'next/link'
import { getNews } from '@/lib/queries'
import { fmtDate } from '@/lib/format'
import { Empty } from '@/components/ui'

export const metadata = { title: 'News' }

export default async function News() {
  const items = await getNews()
  return (
    <div className="band"><div className="wrap" style={{ maxWidth: 820 }}>
      <h1>News</h1>
      {items.map(n => (
        <article className="news" key={n.id}>
          <span className="tag">{n.tag}</span> <span className="meta">· {fmtDate(n.publishedAt.toISOString().slice(0, 10))}</span>
          <h3><Link href={`/news/${n.slug}`} style={{ textDecoration: 'none' }}>{n.title}</Link></h3>
          <p style={{ margin: 0 }}>{n.summary ?? n.body.slice(0, 220)}</p>
        </article>
      ))}
      {!items.length && <Empty>No news yet.</Empty>}
    </div></div>
  )
}
