import Link from 'next/link'
import { desc } from 'drizzle-orm'
import { connection } from 'next/server'
import { db } from '@/lib/db'
import { news } from '@/lib/schema'
import { AdminShell } from '@/components/admin-shell'
import { ConfirmButton, DateTimeInput } from '@/components/admin'
import { LocalTime } from '@/components/time'
import { deleteNews, saveNews } from '../actions'

export const metadata = { title: 'Admin: news', robots: { index: false } }

export default async function AdminNews({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const { edit, saved } = await searchParams
  await connection()
  const all = await db.select().from(news).orderBy(desc(news.publishedAt))
  const n = all.find(x => String(x.id) === edit)
  return (
    <AdminShell title="News" saved={saved}>
      <h2>{n ? 'Edit post' : 'Write a post'}</h2>
      <form className="form" action={saveNews} key={n?.id ?? 'new'}>
        {n && <input type="hidden" name="id" value={n.id} />}
        <label className="wide">Headline<input name="title" required defaultValue={n?.title} /></label>
        <label>Tag<select name="tag" defaultValue={n?.tag ?? 'News'}>{['News', 'Results', 'Transfers', 'Events', 'Rankings', 'Meta'].map(t => <option key={t}>{t}</option>)}</select></label>
        <DateTimeInput name="publishedAt" label="Publish at (blank for now)" defaultIso={n?.publishedAt.toISOString()} />
        <label>URL name<input name="slug" placeholder="made from the headline" defaultValue={n?.slug} /></label>
        <label className="wide">Summary<input name="summary" maxLength={240} defaultValue={n?.summary ?? ''} /></label>
        <label className="wide">Story (blank line between paragraphs)<textarea name="body" required rows={10} defaultValue={n?.body} /></label>
        <div className="wide row-actions"><button className="go" type="submit">{n ? 'Save post' : 'Publish'}</button>{n && <Link href="/admin/news">Cancel</Link>}</div>
      </form>
      <div className="scroll"><table>
        <thead><tr><th>Published</th><th>Headline</th><th>Tag</th><th></th></tr></thead>
        <tbody>{all.map(x => (
          <tr key={x.id}><td><LocalTime iso={x.publishedAt.toISOString()} mode="datetime" /></td><td>{x.title}</td><td>{x.tag}</td>
            <td><div className="row-actions"><Link className="btn" href={`/admin/news?edit=${x.id}`}>Edit</Link>
              <form action={deleteNews}><input type="hidden" name="id" value={x.id} /><ConfirmButton>Delete</ConfirmButton></form></div></td></tr>
        ))}</tbody>
      </table></div>
    </AdminShell>
  )
}
