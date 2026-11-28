import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, getCurrentUser } from '../api';
import CareerLinkLogo from '../components/CareerLinkLogo';

export default function CandidateDashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login/candidate');
      return;
    }
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const currentUser = getCurrentUser();
      if (!currentUser || !currentUser.email) {
        setLoading(false);
        return;
      }

      const [profData, appsData] = await Promise.all([
        api.getProfileByEmail(currentUser.email).catch(() => null),
        api.getApplicationsByEmail(currentUser.email).catch(() => [])
      ]);
      setProfile(profData);
      setApplications(appsData || []);
    } catch (err) {
      console.warn('Dashboard load notice:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || 'APPLIED').toUpperCase();
    if (s === 'ACCEPTED') return <span className="badge badge-accepted">Accepted</span>;
    if (s === 'REJECTED') return <span className="badge badge-rejected">Rejected</span>;
    if (s === 'REVIEWING') return <span className="badge badge-reviewing">In Review</span>;
    return <span className="badge badge-applied">{s}</span>;
  };

  const userEmail = profile?.fullName || user?.email || 'Candidate';
  const userRole = user?.role || 'CANDIDATE';

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <CareerLinkLogo size={50} />
          <div style={{ borderLeft: '2px solid var(--border)', paddingLeft: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.1rem' }}>Candidate Portal</h1>
              <span className="brand-tag">Candidate</span>
            </div>
            <p style={{ color: 'var(--ink-500)', fontSize: '0.92rem' }}>
              Logged in as {userEmail} ({userRole})
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/candidate/profile" className="btn btn-secondary">
            Edit Profile
          </Link>
          <Link to="/jobs" className="btn btn-primary">
            Explore Jobs
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-value">{applications.length}</div>
          <div className="stat-label">Total Applications</div>
        </div>

        <div className="stat-box" style={{ borderLeftColor: 'var(--amber-700)' }}>
          <div className="stat-value">
            {applications.filter((a) => (a.status || 'APPLIED').toUpperCase() === 'APPLIED').length}
          </div>
          <div className="stat-label">Pending Review</div>
        </div>

        <div className="stat-box" style={{ borderLeftColor: '#1d4ed8' }}>
          <div className="stat-value">
            {applications.filter((a) => (a.status || '').toUpperCase() === 'REVIEWING').length}
          </div>
          <div className="stat-label">Under Evaluation</div>
        </div>

        <div className="stat-box" style={{ borderLeftColor: 'var(--emerald-700)' }}>
          <div className="stat-value">
            {applications.filter((a) => (a.status || '').toUpperCase() === 'ACCEPTED').length}
          </div>
          <div className="stat-label">Accepted Offers</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '2rem' }}>
        {/* Applications List */}
        <div className="panel">
          <div className="panel-header">
            <h3>Active Submissions</h3>
            <Link to="/candidate/applications" style={{ fontSize: '0.85rem', color: 'var(--petrol-700)', fontWeight: 600 }}>
              View all ({applications.length})
            </Link>
          </div>

          {loading ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--ink-500)' }}>
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--ink-500)' }}>
              <p>No applications submitted yet.</p>
              <Link to="/jobs" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                Browse Catalog
              </Link>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.slice(0, 5).map((app) => (
                  <tr key={app.id}>
                    <td>
                      <Link to={`/jobs/${app.jobId}`} style={{ fontWeight: 600, color: 'var(--ink-900)' }}>
                        Requisition #{app.jobId}
                      </Link>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--ink-500)' }}>
                      {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recent'}
                    </td>
                    <td>{getStatusBadge(app.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Profile Summary Card */}
        <div className="panel">
          <div className="panel-header">
            <h3>Profile Summary</h3>
            <Link to="/candidate/profile" style={{ fontSize: '0.85rem', color: 'var(--petrol-700)', fontWeight: 600 }}>
              Update
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', fontSize: '0.9rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--ink-400)', fontWeight: 700 }}>
                Candidate Name
              </div>
              <div style={{ fontWeight: 600, marginTop: '0.15rem' }}>
                {profile?.fullName || profile?.name || user?.email || 'Not provided'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--ink-400)', fontWeight: 700 }}>
                Current Title
              </div>
              <div style={{ marginTop: '0.15rem' }}>
                {profile?.currentTitle || 'Not specified'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--ink-400)', fontWeight: 700 }}>
                Technical Skills
              </div>
              <div style={{ marginTop: '0.15rem', color: 'var(--ink-800)' }}>
                {profile?.skills || 'No skills added yet'}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--ink-400)', fontWeight: 700 }}>
                Resume Link
              </div>
              <div style={{ marginTop: '0.15rem' }}>
                {profile?.resumeUrl ? (
                  <a href={profile.resumeUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--petrol-700)', textDecoration: 'underline' }}>
                    Open document
                  </a>
                ) : (
                  <span style={{ color: 'var(--ink-400)' }}>None attached</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
