function getRoundName(roundNum, totalRounds) {
  if (roundNum === totalRounds) return 'Final'
  if (roundNum === totalRounds - 1) return 'Semi-Finals'
  if (roundNum === totalRounds - 2) return 'Quarter-Finals'
  return `Round ${roundNum}`
}

function Fixtures({ activeTournament, navigate }) {
  if (!activeTournament) { navigate('home'); return null }
  const t = activeTournament
  const totalRounds = t.rounds.length

  const getMatchScore = (match) => {
    if (!match.games || match.games.length === 0) return { p1: 0, p2: 0 }
    return match.games.reduce((acc, g) => ({
      p1: acc.p1 + (g.p1 > g.p2 ? 1 : 0),
      p2: acc.p2 + (g.p2 > g.p1 ? 1 : 0),
    }), { p1: 0, p2: 0 })
  }

  return (
    <div>
      <nav className="nav">
        <div className="nav-logo" onClick={() => navigate('home')}>
          <span className="shuttle">🏸</span> SHUTTLE<span>SCORE</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="nav-back" onClick={() => navigate('dashboard', t.id)}>
            ← Dashboard
          </button>
          <button className="nav-back" onClick={() => navigate('home')}>Home</button>
        </div>
      </nav>

      <div className="page">
        <div className="page-header fade-up">
          <h1>{t.name.toUpperCase()} — <span>BRACKET</span></h1>
          <p>{t.format} · Elimination Format</p>
        </div>

        {t.winner && (
          <div className="champion-card fade-up fade-up-1">
            <div className="trophy">🏆</div>
            <h2>TOURNAMENT CHAMPION</h2>
            <div className="champion-name">{t.winner}</div>
          </div>
        )}

        <div className="bracket-container fade-up fade-up-2">
          <div className="bracket">
            {t.rounds.map((round) => {
              const name = getRoundName(round.roundNum, totalRounds)
              const isFinal = round.roundNum === totalRounds
              return (
                <div key={round.roundNum} className="bracket-round">
                  <div className={`round-header ${isFinal ? 'final' : ''}`}>{name}</div>
                  <div className="round-matches">
                    {round.matches.map((match) => {
                      const scores = getMatchScore(match)
                      const p1win = match.winner === match.player1
                      const p2win = match.winner === match.player2
                      return (
                        <div
                          key={match.id}
                          className={`match-card ${match.status}`}
                        >
                          <div className={`match-player ${p1win ? 'winner' : ''} ${!match.player1 ? 'tbd' : ''}`}>
                            <span className="match-player-name">{match.player1 || 'TBD'}</span>
                            {match.games?.length > 0 && (
                              <span className={`match-score ${p1win ? 'win' : ''}`}>{scores.p1}</span>
                            )}
                          </div>
                          <div className={`match-player ${p2win ? 'winner' : ''} ${!match.player2 ? 'tbd' : ''}`}>
                            <span className="match-player-name">{match.player2 || 'TBD'}</span>
                            {match.games?.length > 0 && (
                              <span className={`match-score ${p2win ? 'win' : ''}`}>{scores.p2}</span>
                            )}
                          </div>
                          {match.status === 'pending' && (
                            <div className="match-action">
                              <button
                                className="btn btn-primary btn-sm"
                                style={{ width: '100%', justifyContent: 'center' }}
                                onClick={() => navigate('score', t.id, match.id)}
                              >
                                {match.games?.length > 0 ? '▶ Resume' : '▶ Start Match'}
                              </button>
                            </div>
                          )}
                          {match.status === 'done' && (
                            <div className="match-action">
                              <span style={{ fontSize: 12, color: 'var(--text3)' }}>✓ Completed</span>
                            </div>
                          )}
                          {match.status === 'waiting' && (
                            <div className="match-action">
                              <span style={{ fontSize: 12, color: 'var(--text3)' }}>⏳ Awaiting results</span>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Fixtures
