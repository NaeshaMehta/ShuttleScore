import { useState } from 'react'

const POINTS_TO_WIN = 21
const GAMES_TO_WIN = 2 // best of 3

function ScoreTracker({ activeTournament, activeMatchId, navigate, saveMatchResult }) {
  const match = activeTournament?.rounds
    .flatMap(r => r.matches)
    .find(m => m.id === activeMatchId)

  const [completedGames, setCompletedGames] = useState(match?.games || [])
  const [p1Score, setP1Score] = useState(0)
  const [p2Score, setP2Score] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [matchOver, setMatchOver] = useState(false)
  const [matchWinner, setMatchWinner] = useState(null)

  if (!activeTournament || !match) { navigate('home'); return null }

  const t = activeTournament
  const currentGameNum = completedGames.length + 1

  const p1Wins = completedGames.filter(g => g.p1 > g.p2).length
  const p2Wins = completedGames.filter(g => g.p2 > g.p1).length

  const checkGameOver = (s1, s2) => {
    if ((s1 >= POINTS_TO_WIN || s2 >= POINTS_TO_WIN) && Math.abs(s1 - s2) >= 2) {
      return true
    }
    return false
  }

  const inc = (player) => {
    if (gameOver || matchOver) return
    let s1 = p1Score, s2 = p2Score
    if (player === 1) s1 += 1
    else s2 += 1

    setP1Score(s1)
    setP2Score(s2)

    if (checkGameOver(s1, s2)) {
      setGameOver(true)
    }
  }

  const dec = (player) => {
    if (gameOver || matchOver) return
    if (player === 1 && p1Score > 0) setP1Score(p1Score - 1)
    if (player === 2 && p2Score > 0) setP2Score(p2Score - 1)
  }

  const endGame = () => {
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
      setGameOver(false)
    }
  }

  const confirmResult = () => {
    saveMatchResult(t.id, match.id, completedGames, matchWinner)
  }

  const p1Leading = p1Score > p2Score
  const p2Leading = p2Score > p1Score

  return (
    <div>
      <nav className="nav">
        <div className="nav-logo" onClick={() => navigate('home')}>
          <span className="shuttle">🏸</span> SHUTTLE<span>SCORE</span>
        </div>
        <button className="nav-back" onClick={() => navigate('fixtures', t.id)}>← Fixtures</button>
      </nav>

      <div className="score-page">
        <div className="match-header fade-up">
          <div style={{ fontSize: 13, color: 'var(--text3)', letterSpacing: 2, marginBottom: 12, textAlign: 'center', fontFamily: "'Bebas Neue', sans-serif" }}>
            {t.name.toUpperCase()} · {t.format.toUpperCase()}
          </div>
          <div className="players-display">
            <div className={`player-name-big ${p1Leading && !gameOver ? 'active' : ''}`}>{match.player1}</div>
            <div className="vs-text">VS</div>
            <div className={`player-name-big ${p2Leading && !gameOver ? 'active' : ''}`}>{match.player2}</div>
          </div>
          <div style={{ textAlign: 'center', marginTop: 12, color: 'var(--text3)', fontSize: 13 }}>
            Game wins: <strong style={{ color: p1Wins > p2Wins ? 'var(--accent)' : 'var(--text)' }}>{p1Wins}</strong>
            {' – '}
            <strong style={{ color: p2Wins > p1Wins ? 'var(--accent)' : 'var(--text)' }}>{p2Wins}</strong>
          </div>
        </div>

        {matchOver && matchWinner && (
          <div className="game-over-overlay fade-up">
            <h3>🏆 {matchWinner} WINS!</h3>
            <p>Match complete</p>
            <button className="btn btn-primary btn-lg" style={{ marginTop: 16 }} onClick={confirmResult}>
              Confirm Result &amp; Advance →
            </button>
          </div>
        )}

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

            {gameOver && (
              <div style={{ textAlign: 'center', marginTop: 8 }}>
                <div style={{ color: 'var(--accent)', fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: 2, marginBottom: 12 }}>
                  GAME OVER — {p1Score > p2Score ? match.player1 : match.player2} wins Game {currentGameNum}
                </div>
                <button className="btn btn-primary btn-lg" onClick={endGame}>
                  {p1Wins + (p1Score > p2Score ? 1 : 0) >= GAMES_TO_WIN || p2Wins + (p2Score > p1Score ? 1 : 0) >= GAMES_TO_WIN
                    ? '🏆 End Match'
                    : `▶ Start Game ${currentGameNum + 1}`}
                </button>
              </div>
            )}
          </div>
        )}

        {completedGames.length > 0 && (
          <div className="game-history fade-up fade-up-2">
            <div className="game-history-header">Game History</div>
            {completedGames.map((g, i) => {
              const p1w = g.p1 > g.p2
              return (
                <div key={i} className="game-row">
                  <span className="game-row-num">GAME {i + 1}</span>
                  <span className="game-row-scores">
                    <span className={p1w ? 'win' : ''}>{g.p1}</span>
                    <span style={{ color: 'var(--border2)', fontSize: 16 }}>–</span>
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
  )
}

export default ScoreTracker
