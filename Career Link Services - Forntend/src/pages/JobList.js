import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, getCurrentUser } from '../api';

export default function JobList() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = getCurrentUser();

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const data = await api.getJobs();
      setJobs(data || []);
    } catch (err) {
      setError('Unable to load job catalog from Job Service.');
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (job.title && job.title.toLowerCase().includes(q)) ||
      (job.company && job.company.toLowerCase().includes(q)) ||
      (job.description && job.description.toLowerCase().includes(q));

    const matchesLocation =
      !locationFilter ||
      (job.location && job.location.toLowerCase().includes(locationFilter.toLowerCase()));

    return matchesSearch && matchesLocation;
  });

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>Job Catalog</h1>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.95rem' }}>
            Open requisitions across participating companies in the CareerLink network.
          </p>
        </div>
        {user?.role === 'RECRUITER' && (
          <Link to="/recruiter/post-job" className="btn btn-primary">
            Post new position
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="panel" style={{ padding: '1rem 1.25rem', marginBottom: '1.75rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '1rem', alignItems: 'center' }}>
          <div>
            <input
              type="text"
              className="field-input"
              placeholder="Filter by title, keywords, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <input
              type="text"
              className="field-input"
              placeholder="Location or 'Remote'..."
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />
          </div>
          <button onClick={loadJobs} className="btn btn-secondary">
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="notice notice-error">{error}</div>}

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--ink-500)' }}>
          Retrieving job postings...
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No matching requisitions</h3>
          <p style={{ color: 'var(--ink-500)', marginTop: '0.5rem' }}>
            Try broadening your search term or clearing filters.
          </p>
        </div>
      ) : (
        <table className="data-table" style={{ background: '#ffffff', border: '1px solid var(--border)' }}>
          <thead>
            <tr>
              <th>Position Title</th>
              <th>Organization</th>
              <th>Location</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link to={`/jobs/${job.id}`} style={{ fontWeight: 600, color: 'var(--ink-900)' }}>
                    {job.title}
                  </Link>
                </td>
                <td>{job.company}</td>
                <td>{job.location}</td>
                <td>
                  <span className={`badge ${job.status === 'OPEN' ? 'badge-open' : 'badge-closed'}`}>
                    {job.status || 'OPEN'}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                    <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">
                      Details
                    </Link>
                    {user?.role !== 'RECRUITER' && (
                      <Link to={`/jobs/${job.id}/apply`} className="btn btn-primary btn-sm">
                        Apply
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
