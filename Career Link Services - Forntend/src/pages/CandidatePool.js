import React, { useState, useEffect } from 'react';
import { api } from '../api';

export default function CandidatePool() {
  const [profiles, setProfiles] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      setLoading(true);
      const data = await api.getAllProfiles();
      setProfiles(data || []);
    } catch (err) {
      setError('Unable to load candidate profiles.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = profiles.filter((p) => {
    const q = search.toLowerCase();
    return (
      (p.fullName && p.fullName.toLowerCase().includes(q)) ||
      (p.name && p.name.toLowerCase().includes(q)) ||
      (p.skills && p.skills.toLowerCase().includes(q)) ||
      (p.email && p.email.toLowerCase().includes(q)) ||
      (p.currentTitle && p.currentTitle.toLowerCase().includes(q))
    );
  });

  return (
    <div className="page-container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Candidate Directory</h1>
        <p style={{ color: 'var(--ink-500)', fontSize: '0.95rem' }}>
          Query registered candidates and review verified technical proficiencies.
        </p>
      </div>

      <div className="panel" style={{ padding: '1rem 1.25rem', marginBottom: '2rem' }}>
        <input
          type="text"
          className="field-input"
          placeholder="Filter by candidate name, title, or skills (e.g. Java, Spring, React)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="notice notice-error">{error}</div>}

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--ink-500)' }}>
          Retrieving candidates...
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <h3>No candidates match your query</h3>
          <p style={{ color: 'var(--ink-500)', marginTop: '0.5rem' }}>
            Try broadening your search term or clear the filter.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
          {filtered.map((profile) => (
            <div key={profile.id} className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem' }}>
                      {profile.fullName || profile.name || profile.email}
                    </h3>
                    <div style={{ color: 'var(--petrol-700)', fontWeight: 600, fontSize: '0.85rem' }}>
                      {profile.currentTitle || 'Software Engineer'}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--ink-500)', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '1rem' }}>
                  <div>Email: {profile.email}</div>
                  {profile.phone && <div>Phone: {profile.phone}</div>}
                  {profile.location && <div>Location: {profile.location}</div>}
                </div>

                {profile.skills && (
                  <div style={{ marginBottom: '0.85rem' }}>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--ink-400)', fontWeight: 700, marginBottom: '0.35rem' }}>
                      Verified Skills
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {profile.skills.split(',').map((skill, idx) => (
                        <span key={idx} style={{ background: 'var(--ink-100)', color: 'var(--ink-800)', padding: '0.15rem 0.45rem', borderRadius: 'var(--radius-xs)', fontSize: '0.75rem', fontWeight: 600 }}>
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {profile.experience && (
                  <div style={{ marginBottom: '0.85rem', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 600 }}>Experience:</span> {profile.experience}
                  </div>
                )}

                {profile.bio && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--ink-700)', lineHeight: 1.6, marginBottom: '1rem' }}>
                    {profile.bio}
                  </p>
                )}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem', display: 'flex', justifyContent: 'flex-end' }}>
                {profile.resumeUrl ? (
                  <a
                    href={profile.resumeUrl}
                    download={`resume-${profile.fullName || profile.name || 'candidate'}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    View / Download Resume
                  </a>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--ink-400)' }}>No document attached</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
