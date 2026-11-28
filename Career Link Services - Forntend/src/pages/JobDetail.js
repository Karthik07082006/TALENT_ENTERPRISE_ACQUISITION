import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, getCurrentUser } from '../api';

export default function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = getCurrentUser();

  useEffect(() => {
    loadJob();
  }, [id]);

  const loadJob = async () => {
    try {
      setLoading(true);
      const data = await api.getJobById(id);
      setJob(data);
    } catch (err) {
      setError('Unable to load requisition details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page-container">Loading requisition...</div>;
  }

  if (error || !job) {
    return (
      <div className="page-container">
        <div className="panel" style={{ textAlign: 'center', padding: '3rem' }}>
          <h2>Requisition not found</h2>
          <p style={{ color: 'var(--ink-500)', margin: '1rem 0' }}>{error}</p>
          <Link to="/jobs" className="btn btn-secondary">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: 860 }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/jobs" style={{ fontSize: '0.85rem', color: 'var(--ink-500)' }}>
          &larr; Back to Job Catalog
        </Link>
      </div>

      <div className="panel" style={{ padding: '2.5rem' }}>
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem', marginBottom: '1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <h1 style={{ fontSize: '2rem' }}>{job.title}</h1>
              <span className={`badge ${job.status === 'OPEN' ? 'badge-open' : 'badge-closed'}`}>
                {job.status}
              </span>
            </div>
            <div style={{ fontSize: '1rem', color: 'var(--ink-700)' }}>
              <strong>{job.company}</strong> &bull; {job.location}
            </div>
          </div>

          {user?.role !== 'RECRUITER' && (
            <Link to={`/jobs/${job.id}/apply`} className="btn btn-primary" style={{ padding: '0.65rem 1.35rem' }}>
              Apply for position
            </Link>
          )}
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Position Description & Requirements</h3>
          <div style={{ lineHeight: 1.7, color: 'var(--ink-800)', whiteSpace: 'pre-line' }}>
            {job.description || 'No detailed specifications provided.'}
          </div>
        </div>

        <div style={{ background: 'var(--ink-100)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-xs)', fontSize: '0.85rem', color: 'var(--ink-700)' }}>
          Applications submitted here are recorded in the Application Service database and immediately surfaced to the hiring recruiter dashboard.
        </div>
      </div>
    </div>
  );
}
