import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

export default function JobApplicationsReview() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    loadData();
  }, [jobId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobData, appsData] = await Promise.all([
        api.getJobById(jobId),
        api.getApplicationsByJobId(jobId)
      ]);
      setJob(jobData);
      setApplications(appsData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      setUpdatingId(appId);
      await api.updateApplicationStatus(appId, newStatus);
      setStatusMsg(`Application status updated to ${newStatus}`);
      setTimeout(() => setStatusMsg(''), 3000);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
      );
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="page-container">Loading application pipeline...</div>;
  }

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/recruiter/dashboard" style={{ fontSize: '0.85rem', color: 'var(--ink-500)' }}>
          &larr; Back to Recruiter Dashboard
        </Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
            Application Pipeline: {job?.title}
          </h1>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.95rem' }}>
            {job?.company} &bull; {job?.location} &bull; {applications.length} Candidate Submissions
          </p>
        </div>
      </div>

      {statusMsg && <div className="notice notice-success">{statusMsg}</div>}

      {applications.length === 0 ? (
        <div className="panel" style={{ padding: '3.5rem', textAlign: 'center' }}>
          <h3>No applications received yet</h3>
          <p style={{ color: 'var(--ink-500)', marginTop: '0.5rem' }}>
            Candidate submissions from the direct apply workflow will appear here in real time.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {applications.map((app) => (
            <div key={app.id} className="panel" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                    <h3 style={{ fontSize: '1.2rem' }}>
                      {app.applicantName || app.applicantEmail}
                    </h3>
                    <span className="badge badge-applied">{app.status || 'APPLIED'}</span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--ink-500)' }}>
                    Email: <strong>{app.applicantEmail}</strong> &bull; Phone: {app.applicantPhone || 'Not provided'} &bull; Submitted: {app.appliedAt ? new Date(app.appliedAt).toLocaleString() : 'Recent'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-400)', fontWeight: 600 }}>Decision:</span>
                  <button
                    disabled={updatingId === app.id}
                    onClick={() => handleStatusChange(app.id, 'REVIEWING')}
                    className="btn btn-secondary btn-sm"
                  >
                    Mark In Review
                  </button>
                  <button
                    disabled={updatingId === app.id}
                    onClick={() => handleStatusChange(app.id, 'ACCEPTED')}
                    className="btn btn-primary btn-sm"
                  >
                    Accept
                  </button>
                  <button
                    disabled={updatingId === app.id}
                    onClick={() => handleStatusChange(app.id, 'REJECTED')}
                    className="btn btn-danger btn-sm"
                  >
                    Reject
                  </button>
                </div>
              </div>

              {app.resumeUrl && (
                <div style={{ marginBottom: '0.85rem' }}>
                  <a
                    href={app.resumeUrl}
                    download={`resume-${app.applicantName || 'candidate'}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    View / Download Resume File
                  </a>
                </div>
              )}

              {app.coverLetter && (
                <div style={{ background: 'var(--ink-100)', padding: '0.85rem 1.15rem', borderRadius: 'var(--radius-xs)', fontSize: '0.875rem', color: 'var(--ink-800)' }}>
                  <strong>Candidate Note:</strong> {app.coverLetter}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
