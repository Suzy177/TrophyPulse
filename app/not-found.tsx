import Link from 'next/link'

export default function NotFound() {
  return <div className="band"><div className="wrap"><h1>Not found</h1><p className="lead">That page doesn&apos;t exist. <Link href="/">Back to the home page</Link></p></div></div>
}
