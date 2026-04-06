import { useState } from 'react'
import Breadcrumb from '../pages/Breadcrumb'

function CreateTournament({ navigate, createTournament }) {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [format, setFormat] = useState('Singles')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    if (!name.trim()) { setError('Please enter a tournament name.'); return }
    createTournament({ name: name.trim(), date, format })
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
            { label: 'Create Tournament' },
          ]}
        />
      </nav>

      <div className="page">
        <div className="page-inner page-inner--narrow">
          <div className="page-header fade-up">
            <h1>CREATE <span>TOURNAMENT</span></h1>
          <p>Fill in the details to set up a new tournament.</p>
        </div>

        <div className="card fade-up fade-up-1">
          <div className="form-group">
            <label>Tournament Name</label>
            <input
              className="form-input"
              placeholder="e.g. Inter-College Badminton Cup 2026"
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={e => setDate(e.target.value)}
              style={{ colorScheme: 'dark' }}
            />
          </div>

          <div className="form-group">
            <label>Match Format</label>
            <div className="radio-group">
              {['Singles', 'Doubles'].map(f => (
                <label key={f} className={`radio-option ${format === f ? 'selected' : ''}`}>
                  <input type="radio" value={f} checked={format === f} onChange={() => setFormat(f)} />
                  <span className="radio-icon">{f === 'Singles' ? '🧍' : '👥'}</span>
                  {f}
                </label>
              ))}
            </div>
          </div>

          {error && (
            <div className="notice" style={{ color: '#ff8fa3', borderColor: 'rgba(255,77,109,0.3)', background: 'rgba(255,77,109,0.08)', marginBottom: 16 }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-outline" onClick={() => navigate('home')}>Cancel</button>
            <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={handleSubmit}>
              Create &amp; Add Players →
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}

export default CreateTournament
