import { useState } from 'react'
import Breadcrumb from '../pages/Breadcrumb'

function Dashboard({ activeTournament, navigate, updateTournament, generateDraw }) {
  const [newSingle, setNewSingle] = useState('')
  const [newP1, setNewP1] = useState('')
  const [newP2, setNewP2] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [error, setError] = useState('')

  // Edit tournament details state
  const [editingDetails, setEditingDetails] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDate, setEditDate] = useState('')
  const [editFormat, setEditFormat] = useState('')

  if (!activeTournament) { navigate('home'); return null }
  const t = activeTournament
  const isDoubles = t.format === 'Doubles'
  const drawGenerated = t.rounds.length > 0

  const openEditDetails = () => {
    setEditName(t.name)
    setEditDate(t.date)
    setEditFormat(t.format)
    setEditingDetails(true)
  }

  const saveDetails = () => {
    if (!editName.trim()) return
    // Only allow format change if draw not yet generated
    const newFormat = drawGenerated ? t.format : editFormat
    updateTournament({ ...t, name: editName.trim(), date: editDate, format: newFormat })
    setEditingDetails(false)
  }

  const addParticipant = () => {
    let name = ''
    if (isDoubles) {
      if (!newP1.trim() || !newP2.trim()) { setError('Enter both player names.'); return }
      name = `${newP1.trim()} & ${newP2.trim()}`
    } else {
      if (!newSingle.trim()) { setError('Enter a player name.'); return }
      name = newSingle.trim()
    }
    if (t.participants.includes(name)) { setError('Already added.'); return }
    updateTournament({ ...t, participants: [...t.participants, name] })
    setNewSingle(''); setNewP1(''); setNewP2('')
    setError('')
  }

  const deleteParticipant = (p) => updateTournament({ ...t, participants: t.participants.filter(x => x !== p) })

  const startEdit = (p) => { setEditingId(p); setEditValue(p) }
  const saveEdit = () => {
    if (!editValue.trim()) return
    updateTournament({ ...t, participants: t.participants.map(p => p === editingId ? editValue.trim() : p) })
    setEditingId(null)
  }

  const canGenerate = t.participants.length >= 2
  const label = isDoubles ? 'pair' : 'player'
  const handleGenerateClick = () => {
    if (!drawGenerated || window.confirm('This will replace the current bracket. Are you sure you want to regenerate the draw?')) {
      generateDraw(t.id)
    }
  }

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
            { label: t.name, action: drawGenerated ? 'fixtures' : null, id: t.id },
            { label: 'Setup' },
          ]}
        />
      </nav>

      <div className="page">
        <div className="page-inner">
        {/* Header */}
          <div className="dash-header fade-up">
            <div>
              <div className="page-header" style={{ marginBottom: 0 }}>
                <h1><span>{t.name.toUpperCase()}</span></h1>
                <p>{t.format} · {t.date || 'Date not set'} · {t.participants.length} {label}(s) registered</p>
              </div>
            </div>
            <div className="dash-actions">
              <button className="btn btn-ghost" onClick={openEditDetails} title="Edit tournament details">
                ✏️ Edit Details
              </button>
              {drawGenerated && (
                <button className="btn btn-outline" onClick={() => navigate('fixtures', t.id)}>
                  View Bracket →
                </button>
              )}
              <button
                className="btn btn-primary"
                disabled={!canGenerate}
                onClick={handleGenerateClick}
                title={!canGenerate ? `Need at least 2 ${label}s` : ''}
              >
                🎲 {drawGenerated ? 'Regenerate Draw' : 'Generate Draw'}
              </button>
            </div>
          </div>

        {/* Edit details panel */}
        {editingDetails && (
          <div className="edit-details-panel fade-up">
            <h3>Edit Tournament Details</h3>
            <div className="edit-details-row">
              <div className="form-group">
                <label>Tournament Name</label>
                <input className="form-input" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Tournament name" />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input type="date" className="form-input" value={editDate} onChange={e => setEditDate(e.target.value)} style={{ colorScheme: 'dark' }} />
              </div>
              {!drawGenerated && (
                <div className="form-group">
                  <label>Format</label>
                  <div className="radio-group">
                    {['Singles', 'Doubles'].map(f => (
                      <label key={f} className={`radio-option ${editFormat === f ? 'selected' : ''}`} style={{ padding: '10px 12px', fontSize: 13 }}>
                        <input type="radio" value={f} checked={editFormat === f} onChange={() => setEditFormat(f)} />
                        {f === 'Singles' ? '🧍' : '👥'} {f}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {drawGenerated && (
              <div className="notice" style={{ marginTop: 0 }}>Format cannot be changed after draw is generated.</div>
            )}
            <div className="edit-details-actions">
              <button className="btn btn-ghost" onClick={() => setEditingDetails(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveDetails}>Save Changes</button>
            </div>
          </div>
        )}

        {!canGenerate && (
          <div className="notice fade-up fade-up-1">
            Add at least 2 {label}s to generate the draw. You have {t.participants.length}.
          </div>
        )}

        {/* Add participant form */}
        <div className="add-participant-form fade-up fade-up-1">
          {isDoubles ? (
            <>
              <div className="form-group">
                <label>Player 1 Name</label>
                <input
                  className="form-input"
                  placeholder="e.g. Arjun"
                  value={newP1}
                  onChange={e => { setNewP1(e.target.value); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && addParticipant()}
                />
              </div>
              <div className="form-group">
                <label>Player 2 Name</label>
                <input
                  className="form-input"
                  placeholder="e.g. Priya"
                  value={newP2}
                  onChange={e => { setNewP2(e.target.value); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && addParticipant()}
                />
              </div>
            </>
          ) : (
            <div className="form-group">
              <label>Player Name</label>
              <input
                className="form-input"
                placeholder="e.g. Arjun Sharma"
                value={newSingle}
                onChange={e => { setNewSingle(e.target.value); setError('') }}
                onKeyDown={e => e.key === 'Enter' && addParticipant()}
              />
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {error && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{error}</span>}
            <button className="btn btn-primary" onClick={addParticipant}>＋ Add</button>
          </div>
        </div>

        {/* Participants table */}
        {t.participants.length > 0 ? (
          <div className="table-wrap fade-up fade-up-2">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{isDoubles ? 'Pair (Player 1 & Player 2)' : 'Player'}</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {t.participants.map((p, i) => (
                  <tr key={p}>
                    <td><span className="participant-num">{i + 1}</span></td>
                    <td>
                      {editingId === p ? (
                        <div className="inline-edit">
                          <input className="form-input" value={editValue} onChange={e => setEditValue(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditingId(null) }}
                            autoFocus />
                          <button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>✕</button>
                        </div>
                      ) : (
                        <span style={{ fontWeight: 500 }}>{p}</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        {editingId !== p && <button className="btn btn-ghost btn-sm" onClick={() => startEdit(p)}>✏️ Edit</button>}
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
            <h3>No {label}s yet</h3>
            <p>Add {label}s using the form above.</p>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default Dashboard
