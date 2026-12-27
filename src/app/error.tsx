'use client'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="stage">
      <div className="device">
        <main className="screen gutter" style={{ paddingTop: 'calc(var(--inset-top) + 40px)' }}>
          <h1>Un problème est survenu</h1>
          <p className="muted" style={{ margin: '10px 0 20px' }}>
            Tes soirées sont enregistrées. Réessaie dans un instant.
          </p>
          <button className="button" onClick={reset}>
            Réessayer
          </button>
        </main>
      </div>
    </div>
  )
}
