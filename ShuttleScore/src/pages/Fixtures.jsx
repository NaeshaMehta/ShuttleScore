import Breadcrumb from '../pages/Breadcrumb'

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

  const getGamesScore = (match) =>
    (match.games || []).reduce((acc, g) => ({
      p1: acc.p1 + (g.p1 > g.p2 ? 1 : 0),
      p2: acc.p2 + (g.p2 > g.p1 ? 1 : 0),
    }), { p1: 0, p2: 0 })

  return (
    <div>
      <nav className="nav">
        <div className="nav-logo" onClick={() => navigate('home')}>
          <span>🏸</span> SHUTTLE<span>SCORE</span>
        </div>
        <Breadcrumb
          navigate={navigate}
          crumbs={[
            { label: 'Home', action: 'home' },
            { label: t.name, action: 'dashboard', id: t.id },
            { label: 'Bracket' },
          ]}
        />
      </nav>

      <div className="page">
        <div className="page-inner">
        <div className="page-header fade-up">
          <h1><span>{t.name.toUpperCase()}</span> — BRACKET</h1>
          <p>{t.format} · Elimination Format · {totalRounds} round{totalRounds !== 1 ? 's' : ''}</p>
        </div>

        {t.status === 'completed' && t.winner && (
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
                      const scores = getGamesScore(match)
                      const p1win = match.winner === match.player1
                      const p2win = match.winner === match.player2
                      const isBye = match.status === 'bye'

                      return (
                        <div key={match.id} className={`match-card ${match.status}`}>
                          <div className={`match-player ${p1win ? 'winner' : ''} ${!match.player1 ? 'tbd' : ''} ${match.player1 === 'BYE' ? 'byeplayer' : ''}`}>
                            <span className="match-player-name">{match.player1 || 'TBD'}</span>
                            {match.games?.length > 0 && (
                              <span className={`match-score ${p1win ? 'win' : ''}`}>{scores.p1}</span>
                            )}
                          </div>
                          <div className={`match-player ${p2win ? 'winner' : ''} ${!match.player2 ? 'tbd' : ''} ${match.player2 === 'BYE' ? 'byeplayer' : ''}`}>
                            <span className="match-player-name">{match.player2 || 'TBD'}</span>
                            {match.games?.length > 0 && (
                              <span className={`match-score ${p2win ? 'win' : ''}`}>{scores.p2}</span>
                            )}
                          </div>
                          <div className="match-action">
                            {match.status === 'pending' && (
                              <button
                                className="btn btn-primary btn-sm"
                                style={{ width: '100%', justifyContent: 'center' }}
                                onClick={() => navigate('score', t.id, match.id)}
                              >
                                {match.games?.length > 0 ? '▶ Resume' : '▶ Start Match'}
                              </button>
                            )}
                            {match.status === 'done' && (
                              <span style={{ fontSize: 12, color: 'var(--accent)' }}>✓ Completed</span>
                            )}
                            {isBye && (
                              <span style={{ fontSize: 11, color: 'var(--text3)' }}>— BYE —</span>
                            )}
                            {match.status === 'waiting' && (
                              <span style={{ fontSize: 12, color: 'var(--text3)' }}>⏳ Awaiting</span>
                            )}
                          </div>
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
    </div>
  )
}

export default Fixtures
