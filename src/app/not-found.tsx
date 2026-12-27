import Link from 'next/link'

export default function NotFoundPage() {
  return (
    <div className="stage">
      <div className="device">
        <main className="screen gutter" style={{ paddingTop: 'calc(var(--inset-top) + 40px)' }}>
          <h1>Introuvable</h1>
          <p className="muted" style={{ margin: '10px 0 20px' }}>
            Cette page n’existe pas, ou le lien d’invitation a été désactivé.
          </p>
          <Link className="button" href="/">
            Ouvrir Lunery
          </Link>
        </main>
      </div>
    </div>
  )
}
