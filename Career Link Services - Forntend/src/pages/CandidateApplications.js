import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, getCurrentUser } from '../api';

export default function CandidateApplications() {
  const user = getCurrentUser();
  const [applications, setApplications] = useState([]);
  const [jobsMap, setJobsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    loadApplications();
  }, [user?.email]);

  const loadApplications = async () => {
    if (!user || !user.email) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [appsData, jobsData] = await Promise.all([
        api.getApplicationsByEmail(user.email).catch(() => []),
        api.getJobs().catch(() => [])
      ]);

      const map = {};
      (jobsData || []).forEach((j) => {
        map[j.id] = j;
      });

      setJobsMap(map);
      setApplications(appsData || []);
    } catch (err) {
      setError('Unable to load applications list.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || 'APPLIED').toUpperCase();
    if (s === 'ACCEPTED') return <span className="badge badge-accepted">Accepted</span>;
    if (s === 'REJECTED') return <span className="badge badge-rejected">Rejected</span>;
    if (s === 'REVIEWING') return <span className="badge badge-reviewing">Reviewing</span>;
    return <span className="badge badge-applied">{s}</span>;
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Submitted Applications</h1>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.95rem' }}>
            Historical record of all job applications processed by Application Service.
          </p>
        </div>
        <Link to="/jobs" className="btn btn-primary">
          Browse Openings
        </Link>
      </div>

      {error && <div className="notice notice-error">{error}</div>}

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--ink-500)' }}>
          Retrieving applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No applications found</h3>
          <p style={{ color: 'var(--ink-500)', margin: '0.5rem 0 1.5rem 0' }}>
            You haven't submitted an application to any role yet.
          </p>
          <Link to="/jobs" className="btn btn-primary">
            Explore Open Jobs
          </Link>
        </div>
      ) : (
        <div className="panel" style={{ padding: '0', overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Job Requisition</th>
                <th>Company</th>
                <th>Submission Date</th>
                <th>Resume Document</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => {
                const job = jobsMap[app.jobId];
                return (
                  <tr key={app.id}>
                    <td>
                      {job ? (
                        <Link to={`/jobs/${job.id}`} style={{ fontWeight: 600, color: 'var(--ink-900)' }}>
                          {job.title}
                        </Link>
                      ) : (
                        <span>Requisition #{app.jobId}</span>
                      )}
                    </td>
                    <td>{job ? job.company : '---'}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--ink-500)' }}>
                      {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recent'}
                    </td>
                    <td>
                      {app.resumeUrl ? (
                        <a href={app.resumeUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--petrol-700)', textDecoration: 'underline' }}>
                          View link
                        </a>
                      ) : (
                        <span style={{ color: 'var(--ink-400)' }}>None</span>
                      )}
                    </td>
                    <td>{getStatusBadge(app.status)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {job && (
                        <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">
                          View Job
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
