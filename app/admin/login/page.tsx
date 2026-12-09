import { login } from '../actions'

export const metadata = { title: 'Admin sign in', robots: { index: false } }

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  const configured = !!process.env.ADMIN_PASSWORD
  return (
    <div className="band"><div className="wrap" style={{ maxWidth: 480 }}>
      <h1>Admin sign in</h1>
      {!configured && <div className="notice err">Set ADMIN_PASSWORD in the site&apos;s environment variables to turn on the admin area.</div>}
      {error && <div className="notice err">That password didn&apos;t match.</div>}
      <form className="form" action={login} style={{ gridTemplateColumns: '1fr' }}>
        <label>Password<input type="password" name="password" required autoFocus autoComplete="current-password" /></label>
        <div><button className="go" type="submit">Sign in</button></div>
      </form>
    </div></div>
  )
}
