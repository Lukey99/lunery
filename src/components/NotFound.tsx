import Link from 'next/link'
import { NavBar } from './device/NavBar'

export function NotFound() {
  return (
    <>
      <NavBar back="/" />
      <div className="gutter">
        <h1>Introuvable</h1>
        <p className="muted" style={{ margin: '10px 0 20px' }}>
          Cette page n’existe pas ou a été supprimée.
        </p>
        <Link className="button" href="/">
          Revenir à l’accueil
        </Link>
      </div>
    </>
  )
}
