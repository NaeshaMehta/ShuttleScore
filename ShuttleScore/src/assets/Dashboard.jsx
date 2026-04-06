import { useState } from 'react'

function Dashboard({ activeTournament, navigate, updateTournament, generateDraw }) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [error, setError] = useState('')

  if (!activeTournament) { navigate('home'); return null }

  const t = activeTournament
  const isDoubles = t.format === 'Doubles'

  const addParticipant = () => {
    if (!newName.trim()) { setError('Enter a name first.'); return }
    const name = newName.trim()
    if (t.participants.includes(name)) { setError('Name already added.'); return }
    updateTournament({ ...t, participants: [...t.participants, name] })
    setNewName('')
    setError('')
  }

  const deleteParticipant = (p) => {
    updateTournament({ ...t, participants: t.participants.filter(x => x !== p) })
  }

  const startEdit = (p) => { setEditingId(p); setEditValue(p) }
  const saveEdit = () => {
    if (!editValue.trim()) return
    const updated = t.participants.map(p => p === editingId ? editValue.trim() : p)
    updateTournament({ ...t, participants: updated })
    setEditingId(null)
  }

  const canGenerate = t.participants.length >= 2

  const minNeeded = isDoubles ? 4 : 2
  const label = isDoubles ? 'team' : 'player'

  return (
    <div>
      <nav className="nav">
        <div className="nav-logo" onClick={() => navigate('home')}>
          <span className="shuttle">🏸</span> SHUTTLE<span>SCORE</span>
        </div>
        <button className="nav-back" onClick={() => navigate('home')}>← Home</button>
      </nav>

      <div className="page">
        <div className="dash-header fade-up">
          <div>
            <div className="page-header" style={{ marginBottom: 0 }}>
              <h1>{t.name.toUpperCase().split(' ').map((w,i) => i === 0 ? w : <span key={i}> <span style={{color:'var(--accent)'}}>{w}</span></span>)}</h1>
              <p>{t.format} · {t.date || 'Date not set'} · {t.participants.length} {label}(s) registered</p>
            </div>
          </div>
          <div className="dash-actions">
            {t.rounds.length > 0 && (
              <button className="btn btn-outline" onClick={() => navigate('fixtures', t.id)}>
                View Bracket →
              </button>
            )}
            <button
              className="btn btn-primary"
              disabled={!canGenerate}
              onClick={() => generateDraw(t.id)}
              title={!canGenerate ? `Need at least ${minNeeded} ${label}s` : ''}
            >
              🎲 Generate Draw
            </button>
          </div>
        </div>

        {!canGenerate && (
          <div className="notice fade-up fade-up-1">
            Add at least {minNeeded} {label}s to generate the draw. You have {t.participants.length}.
          </div>
        )}

        <div className="add-participant-form fade-up fade-up-1">
          <div className="form-group">
            <label>{isDoubles ? 'Team Name' : 'Player Name'}</label>
            <input
              className="form-input"
              placeholder={isDoubles ? 'e.g. Team Alpha' : 'e.g. Arjun Sharma'}
              value={newName}
              onChange={e => { setNewName(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && addParticipant()}
            />
            {error && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{error}</span>}
          </div>
          <button className="btn btn-primary" onClick={addParticipant} style={{ marginBottom: error ? 16 : 0 }}>
            ＋ Add
          </button>
        </div>

        {t.participants.length > 0 ? (
          <div className="table-wrap fade-up fade-up-2">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{isDoubles ? 'Team' : 'Player'}</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {t.participants.map((p, i) => (
                  <tr key={p}>
                    <td>
                      <span className="participant-num">{i + 1}</span>
                    </td>
                    <td>
                      {editingId === p ? (
                        <div className="inline-edit">
                          <input
                            className="form-input"
                            value={editValue}
                            onChange={e => setEditValue(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditingId(null) }}
                            autoFocus
                          />
                          <button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>✕</button>
                        </div>
                      ) : (
                        <span style={{ fontWeight: 500 }}>{p}</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        {editingId !== p && (
                          <button className="btn btn-ghost btn-sm" onClick={() => startEdit(p)}>✏️ Edit</button>
                        )}
                        <button className="btn btn-danger btn-sm" onClick={() => deleteParticipant(p)}>🗑 Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty fade-up fade-up-2">
            <div className="empty-icon">👥</div>
            <h3>No participants yet</h3>
            <p>Add {label}s using the form above.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
