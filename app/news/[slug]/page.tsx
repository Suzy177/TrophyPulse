import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getNewsItem } from '@/lib/queries'
import { fmtDate } from '@/lib/format'

export default async function NewsItem({ params }: { params: Promise<{ slug: string }> }) {
  const n = await getNewsItem((await params).slug)
  if (!n) notFound()
  return (
    <div className="band"><article className="wrap prose" style={{ maxWidth: 760 }}>
      <p><Link href="/news">News</Link> · <span className="tag">{n.tag}</span> · <span className="meta">{fmtDate(n.publishedAt.toISOString().slice(0, 10))}</span></p>
      <h1 style={{ marginBottom: 20 }}>{n.title}</h1>
      {n.body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
    </article></div>
  )
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const n = await getNewsItem((await params).slug)
  return { title: n?.title ?? 'News' }
}
