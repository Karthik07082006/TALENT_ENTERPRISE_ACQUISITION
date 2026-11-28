import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getCurrentUser } from '../api';
import CareerLinkLogo from '../components/CareerLinkLogo';

export default function RecruiterDashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login/recruiter');
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobsData, appsData] = await Promise.all([
        api.getJobs().catch(() => []),
        api.getAllApplications().catch(() => [])
      ]);
      setJobs(jobsData || []);
      setApplications(appsData || []);
    } catch (err) {
      console.warn('Recruiter dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const activeJobs = jobs.filter((j) => (j.status || '').toUpperCase() === 'OPEN');
  const pendingApps = applications.filter((a) => (a.status || 'APPLIED').toUpperCase() === 'APPLIED');
  const inReviewApps = applications.filter((a) => (a.status || '').toUpperCase() === 'REVIEWING');

  const recruiterEmail = user?.email || 'Recruiter';

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <CareerLinkLogo size={50} />
          <div style={{ borderLeft: '2px solid var(--border)', paddingLeft: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.1rem' }}>Recruiter Command Center</h1>
              <span className="brand-tag">Recruiter</span>
            </div>
            <p style={{ color: 'var(--ink-500)', fontSize: '0.92rem' }}>
              Hiring workspace for {recruiterEmail} &bull; Manage requisitions and candidate reviews
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/recruiter/candidates" className="btn btn-secondary">
            Candidate Directory
          </Link>
          <Link to="/recruiter/post-job" className="btn btn-primary">
            New Job Requisition
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-value">{jobs.length}</div>
          <div className="stat-label">Total Requisitions</div>
        </div>

        <div className="stat-box" style={{ borderLeftColor: 'var(--emerald-700)' }}>
          <div className="stat-value">{activeJobs.length}</div>
          <div className="stat-label">Active Openings</div>
        </div>

        <div className="stat-box" style={{ borderLeftColor: 'var(--amber-700)' }}>
          <div className="stat-value">{pendingApps.length}</div>
          <div className="stat-label">Pending Initial Review</div>
        </div>

        <div className="stat-box" style={{ borderLeftColor: '#1d4ed8' }}>
          <div className="stat-value">{inReviewApps.length}</div>
          <div className="stat-label">Under Evaluation</div>
        </div>
      </div>

      {/* Active Postings Table */}
      <div className="panel" style={{ marginBottom: '2rem' }}>
        <div className="panel-header">
          <h3>Published Job Requisitions</h3>
          <Link to="/recruiter/post-job" className="btn btn-primary btn-sm">
            Add Position
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-500)' }}>
            Loading job requisitions...
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-500)' }}>
            No jobs published yet.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Requisition Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Status</th>
                <th>Applicants</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                const count = applications.filter((a) => a.jobId === job.id).length;
                return (
                  <tr key={job.id}>
                    <td>
                      <Link to={`/recruiter/jobs/${job.id}/applications`} style={{ fontWeight: 600, color: 'var(--ink-900)' }}>
                        {job.title}
                      </Link>
                    </td>
                    <td>{job.company}</td>
                    <td>{job.location}</td>
                    <td>
                      <span className={`badge ${job.status === 'OPEN' ? 'badge-open' : 'badge-closed'}`}>
                        {job.status}
                      </span>
                    </td>
                    <td>
                      <strong>{count}</strong> candidates
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <Link to={`/recruiter/jobs/${job.id}/applications`} className="btn btn-secondary btn-sm">
                          Review applicants
                        </Link>
                        <Link to={`/recruiter/jobs/${job.id}/edit`} className="btn btn-secondary btn-sm">
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Recent Applications Feed */}
      <div className="panel">
        <div className="panel-header">
          <h3>Recent Candidate Submissions</h3>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-400)' }}>Latest updates from Application Service</span>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-500)' }}>
            Loading applicant feed...
          </div>
        ) : applications.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-500)' }}>
            No candidate applications received yet.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate Name / Email</th>
                <th>Applied For</th>
                <th>Submission Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Review</th>
              </tr>
            </thead>
            <tbody>
              {applications.slice(0, 8).map((app) => (
                <tr key={app.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{app.applicantName || app.applicantEmail}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-400)' }}>{app.applicantEmail}</div>
                  </td>
                  <td>Job #{app.jobId}</td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--ink-500)' }}>
                    {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recent'}
                  </td>
                  <td>
                    <span className="badge badge-applied">{app.status || 'APPLIED'}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to={`/recruiter/jobs/${app.jobId}/applications`} className="btn btn-secondary btn-sm">
                      Evaluate
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
