import { useState } from 'react'
import Breadcrumb from '../pages/Breadcrumb'

const POINTS_TO_WIN = 21
const GAMES_TO_WIN = 2  // best of 3

// Game over when someone hits 21+ AND leads by 2+
const checkGameOver = (s1, s2) =>
  (s1 >= POINTS_TO_WIN || s2 >= POINTS_TO_WIN) && Math.abs(s1 - s2) >= 2

function ScoreTracker({ activeTournament, activeMatchId, navigate, saveMatchResult }) {
  const match = activeTournament?.rounds
    .flatMap(r => r.matches)
    .find(m => m.id === activeMatchId)

  const [completedGames, setCompletedGames] = useState(match?.games || [])
  const [p1Score, setP1Score] = useState(0)
  const [p2Score, setP2Score] = useState(0)
  const [server, setServer] = useState(null)
  const [matchOver, setMatchOver] = useState(false)
  const [matchWinner, setMatchWinner] = useState(null)

  if (!activeTournament || !match) { navigate('home'); return null }
  const t = activeTournament

  // Derived — automatically true/false as scores change (no useState needed)
  const isGameOver = !matchOver && checkGameOver(p1Score, p2Score)
  const currentGameWinner = isGameOver ? (p1Score > p2Score ? match.player1 : match.player2) : null

  const p1GameWins = completedGames.filter(g => g.p1 > g.p2).length
  const p2GameWins = completedGames.filter(g => g.p2 > g.p1).length
  const currentGameNum = completedGames.length + 1

  // After this game, would someone win the match?
  const p1WouldWin = isGameOver && p1Score > p2Score && p1GameWins + 1 >= GAMES_TO_WIN
  const p2WouldWin = isGameOver && p2Score > p1Score && p2GameWins + 1 >= GAMES_TO_WIN
  const isMatchDecider = p1WouldWin || p2WouldWin

  const inc = (player) => {
    if (matchOver) return
    if (player === 1) {
      setP1Score(s => s + 1)
      setServer('p1')
    } else {
      setP2Score(s => s + 1)
      setServer('p2')
    }
  }

  // dec is always allowed unless match is officially over
  const dec = (player) => {
    if (matchOver) return
    if (player === 1) setP1Score(s => Math.max(0, s - 1))
    else setP2Score(s => Math.max(0, s - 1))
  }

  const endGame = () => {
    if (!isGameOver) return
    const newGame = { p1: p1Score, p2: p2Score }
    const newGames = [...completedGames, newGame]
    setCompletedGames(newGames)

    const np1Wins = newGames.filter(g => g.p1 > g.p2).length
    const np2Wins = newGames.filter(g => g.p2 > g.p1).length

    if (np1Wins >= GAMES_TO_WIN) {
      setMatchWinner(match.player1)
      setMatchOver(true)
    } else if (np2Wins >= GAMES_TO_WIN) {
      setMatchWinner(match.player2)
      setMatchOver(true)
    } else {
      setP1Score(0)
      setP2Score(0)
    }
  }

  const confirmResult = () => saveMatchResult(t.id, match.id, completedGames, matchWinner)

  const p1Leading = p1Score > p2Score
  const p2Leading = p2Score > p1Score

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
            { label: t.name, action: 'fixtures', id: t.id },
            { label: 'Match Score' },
          ]}
        />
      </nav>

      <div className="page">
        <div className="page-inner">
          <div className="score-page">
            {/* Match header */}
            <div className="match-header fade-up">
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 12, letterSpacing: 3, color: 'var(--text3)', marginBottom: 10 }}>
                {t.name.toUpperCase()} · {t.format.toUpperCase()}
              </div>
              <div className="players-display">
                <div className="player-name-big">
                  <span>{match.player1}</span>
                  <span className={`server-indicator ${server === 'p1' && !matchOver ? 'active' : ''}`} aria-hidden="true">🏸</span>
                </div>
                <div className="vs-text">VS</div>
                <div className="player-name-big">
                  <span>{match.player2}</span>
                  <span className={`server-indicator ${server === 'p2' && !matchOver ? 'active' : ''}`} aria-hidden="true">🏸</span>
                </div>
              </div>
              <div className="game-wins-display">
                Game wins:&nbsp;
                <strong className="game-wins-count" style={{ color: p1GameWins > p2GameWins ? 'var(--accent)' : 'var(--text)' }}>{p1GameWins}</strong>
                {' – '}
                <strong className="game-wins-count" style={{ color: p2GameWins > p1GameWins ? 'var(--accent)' : 'var(--text)' }}>{p2GameWins}</strong>
              </div>
            </div>

            {/* Match over card */}
            {matchOver && matchWinner && (
              <div className="match-over-card fade-up">
                <h3>🏆 {matchWinner} WINS!</h3>
                <p>Match complete — confirm to advance to next round</p>
                <button className="btn btn-primary btn-lg" onClick={confirmResult}>
                  Confirm &amp; Advance →
                </button>
              </div>
            )}

            {/* Live score board */}
            {!matchOver && (
              <div className="score-board fade-up fade-up-1">
                <div className="game-label">GAME {currentGameNum}</div>

                <div className="score-display">
                  <div className="score-side">
                    <div className={`score-num ${p1Leading ? 'leading' : ''}`}>{p1Score}</div>
                    <div className="score-btn">
                      <button className="dec" onClick={() => dec(1)}>−</button>
                      <button className="inc" onClick={() => inc(1)}>＋</button>
                    </div>
                  </div>
                  <div className="score-divider">:</div>
                  <div className="score-side">
                    <div className={`score-num ${p2Leading ? 'leading' : ''}`}>{p2Score}</div>
                    <div className="score-btn">
                      <button className="dec" onClick={() => dec(2)}>−</button>
                      <button className="inc" onClick={() => inc(2)}>＋</button>
                    </div>
                  </div>
                </div>

                {/* Game over notice — shown when score hits win condition, but scores still editable */}
                {isGameOver && (
                  <div className="game-over-notice">
                    <div className="gov-title">
                      GAME OVER — {currentGameWinner} wins Game {currentGameNum}
                    </div>
                    <button
                      className="btn btn-primary btn-lg"
                      style={{ marginTop: 14 }}
                      onClick={endGame}
                    >
                      {isMatchDecider ? '🏆 End Match' : `▶ Start Game ${currentGameNum + 1}`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Game history */}
            {completedGames.length > 0 && (
              <div className="game-history fade-up fade-up-2">
                <div className="game-history-header">Game History</div>
                {completedGames.map((g, i) => {
                  const p1w = g.p1 > g.p2
                  return (
                    <div key={i} className="game-row">
                      <span className="game-row-num">Game {i + 1}</span>
                      <span className="game-row-scores">
                        <span className={p1w ? 'win' : ''}>{g.p1}</span>
                        <span style={{ color: 'var(--border2)', fontSize: 16, margin: '0 4px' }}>–</span>
                        <span className={!p1w ? 'win' : ''}>{g.p2}</span>
                      </span>
                      <span className="game-row-winner">{p1w ? match.player1 : match.player2}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScoreTracker
