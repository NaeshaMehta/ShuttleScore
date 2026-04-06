function Home({ tournaments, navigate, deleteTournament }) {
  const getStatus = (t) => {
    if (t.status === 'completed') return { label: 'Completed', cls: 'badge-green' }
    if (t.status === 'ongoing') return { label: 'Ongoing', cls: 'badge-orange' }
    return { label: 'Setup', cls: 'badge-blue' }
  }

  return (
    <div>
      <div className="hero">
        <div className="hero-title fade-up">
          <div>SHUTTLE</div>
          <div><span>SCORE</span></div>
        </div>
        <p className="hero-sub fade-up fade-up-1">
          Badminton tournament registration & score management — built for organizers.
        </p>
        <div className="hero-cta fade-up fade-up-2">
          <button className="btn btn-primary btn-lg" onClick={() => navigate('create')}>
            ＋ Create Tournament
          </button>
        </div>
      </div>

      <div className="tournaments-section">
        {tournaments.length > 0 && (
          <>
            <div className="section-title">Tournaments</div>
            <div className="tournament-grid">
              {tournaments.map((t, i) => {
                const st = getStatus(t)
                return (
                  <div
                    key={t.id}
                    className={`t-card fade-up ${t.status === 'completed' ? 'completed' : ''}`}
                    style={{ animationDelay: `${i * 0.05}s` }}
                    onClick={() => navigate(t.status === 'setup' ? 'dashboard' : 'fixtures', t.id)}
                  >
                    <div className="t-card-name">{t.name}</div>
                    <div className="t-card-meta">
                      <span className={`badge ${st.cls}`}>{st.label}</span>
                      <span className={`badge badge-gray`}>{t.format}</span>
                      {t.date && <span className="t-card-date">📅 {t.date}</span>}
                    </div>

                    {t.winner && (
                      <div className="winner-banner">
                        🏆 {t.winner}
                      </div>
                    )}

                    <div className="t-card-footer">
                      <div className="t-card-stats">
                        <span>{t.participants.length}</span> players
                        {t.rounds.length > 0 && <> · <span>{t.rounds.length}</span> rounds</>}
                      </div>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={e => { e.stopPropagation(); deleteTournament(t.id) }}
                        title="Delete tournament"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {tournaments.length === 0 && (
          <div className="empty">
            <div className="empty-icon">🏸</div>
            <h3>No tournaments yet</h3>
            <p>Create your first tournament to get started.</p>
            <button className="btn btn-primary" onClick={() => navigate('create')}>
              ＋ Create Tournament
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Home
