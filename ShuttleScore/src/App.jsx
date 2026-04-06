import { useEffect, useState } from 'react'
import './App.css'
import Home from './pages/Home'
import CreateTournament from './pages/CreateTournament'
import Dashboard from './pages/Dashboard'
import Fixtures from './pages/Fixtures'
import ScoreTracker from './pages/ScoreTracker'

// Mutates rounds in-place: places winner, detects natural byes, cascades
function advanceWinnerMutate(rounds, currentRoundIdx, currentMatchIdx, winner) {
  const nextRoundIdx = currentRoundIdx + 1
  if (nextRoundIdx >= rounds.length) return

  const nextMatchIdx = Math.floor(currentMatchIdx / 2)
  const nm = rounds[nextRoundIdx]?.matches[nextMatchIdx]
  if (!nm) return

  if (currentMatchIdx % 2 === 0) nm.player1 = winner
  else nm.player2 = winner

  // Natural bye: does the player2-source match exist in the current round?
  const prevCount = rounds[currentRoundIdx].matches.length
  const p2SourceIdx = nextMatchIdx * 2 + 1

  if (p2SourceIdx >= prevCount && nm.player1) {
    nm.player2 = 'BYE'
    nm.winner = nm.player1
    nm.status = 'bye'
    advanceWinnerMutate(rounds, nextRoundIdx, nextMatchIdx, nm.player1)
    return
  }

  if (nm.player1 && nm.player2 && nm.status === 'waiting') nm.status = 'pending'
}

function App() {
  const [view, setView] = useState('home')
  const [tournaments, setTournaments] = useState(() => {
    const raw = window.localStorage.getItem('shuttleScoreTournaments')
    if (!raw) return []
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [activeTournamentId, setActiveTournamentId] = useState(() => {
    const raw = window.localStorage.getItem('shuttleScoreActiveTournamentId')
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw)
      return typeof parsed === 'number' ? parsed : null
    } catch {
      return null
    }
  })
  const [activeMatchId, setActiveMatchId] = useState(null)

  const activeTournament = tournaments.find(t => t.id === activeTournamentId)

  useEffect(() => {
    window.localStorage.setItem('shuttleScoreTournaments', JSON.stringify(tournaments))
    window.localStorage.setItem('shuttleScoreActiveTournamentId', JSON.stringify(activeTournamentId))
  }, [tournaments, activeTournamentId])

  const navigate = (page, tournamentId = null, matchId = null) => {
    setView(page)
    if (tournamentId !== null) setActiveTournamentId(tournamentId)
    if (matchId !== null) setActiveMatchId(matchId)
  }

  const createTournament = (data) => {
    const newT = { id: Date.now(), name: data.name, date: data.date, format: data.format, participants: [], rounds: [], status: 'setup', winner: null }
    setTournaments(prev => [...prev, newT])
    setActiveTournamentId(newT.id)
    navigate('dashboard', newT.id)
  }

  const updateTournament = (updatedT) => {
    setTournaments(prev => prev.map(t => t.id === updatedT.id ? updatedT : t))
  }

  const deleteTournament = (id) => setTournaments(prev => prev.filter(t => t.id !== id))

  const generateDraw = (tournamentId) => {
    const t = tournaments.find(t => t.id === tournamentId)
    if (!t || t.participants.length < 2) return

    const shuffled = [...t.participants].sort(() => Math.random() - 0.5)

    // Round 1: pair players; if odd count, last player gets BYE
    const r1Matches = []
    for (let i = 0; i < shuffled.length; i += 2) {
      const p1 = shuffled[i]
      const p2 = i + 1 < shuffled.length ? shuffled[i + 1] : 'BYE'
      r1Matches.push({
        id: `r1-m${r1Matches.length}`, round: 1,
        player1: p1, player2: p2, games: [],
        winner: p2 === 'BYE' ? p1 : null,
        status: p2 === 'BYE' ? 'bye' : 'pending',
      })
    }

    // Build all subsequent rounds with ceil(prevCount/2) matches each
    const totalRounds = Math.max(1, Math.ceil(Math.log2(shuffled.length)))
    const rounds = [{ roundNum: 1, matches: r1Matches }]
    let prevCount = r1Matches.length

    for (let r = 2; r <= totalRounds; r++) {
      const count = Math.ceil(prevCount / 2)
      rounds.push({
        roundNum: r,
        matches: Array.from({ length: count }, (_, i) => ({
          id: `r${r}-m${i}`, round: r, player1: null, player2: null,
          games: [], winner: null, status: 'waiting',
        }))
      })
      prevCount = count
    }

    // Cascade all BYE advances
    for (let mi = 0; mi < r1Matches.length; mi++) {
      if (r1Matches[mi].status === 'bye') advanceWinnerMutate(rounds, 0, mi, r1Matches[mi].winner)
    }

    updateTournament({ ...t, rounds, status: 'ongoing', winner: null })
    navigate('fixtures', tournamentId)
  }

  const saveMatchResult = (tournamentId, matchId, games, winner) => {
    const t = tournaments.find(t => t.id === tournamentId)
    if (!t) return

    const newRounds = JSON.parse(JSON.stringify(t.rounds))
    let matchRoundIdx = -1, matchIdx = -1

    for (let ri = 0; ri < newRounds.length; ri++)
      for (let mi = 0; mi < newRounds[ri].matches.length; mi++)
        if (newRounds[ri].matches[mi].id === matchId) { matchRoundIdx = ri; matchIdx = mi }

    if (matchRoundIdx === -1) return

    Object.assign(newRounds[matchRoundIdx].matches[matchIdx], { games, winner, status: 'done' })
    advanceWinnerMutate(newRounds, matchRoundIdx, matchIdx, winner)

    const finalMatch = newRounds[newRounds.length - 1].matches[0]
    const tournamentWinner = finalMatch?.winner && ['done','bye'].includes(finalMatch.status) ? finalMatch.winner : null

    updateTournament({ ...t, rounds: newRounds, status: tournamentWinner ? 'completed' : 'ongoing', winner: tournamentWinner })
    navigate('fixtures', tournamentId)
  }

  const pages = { home: Home, create: CreateTournament, dashboard: Dashboard, fixtures: Fixtures, score: ScoreTracker }
  const PageComponent = pages[view]

  return (
    <div className="app">
      <PageComponent
        tournaments={tournaments} activeTournament={activeTournament}
        activeMatchId={activeMatchId} navigate={navigate}
        createTournament={createTournament} updateTournament={updateTournament}
        deleteTournament={deleteTournament} generateDraw={generateDraw}
        saveMatchResult={saveMatchResult}
      />
    </div>
  )
}

export default App
