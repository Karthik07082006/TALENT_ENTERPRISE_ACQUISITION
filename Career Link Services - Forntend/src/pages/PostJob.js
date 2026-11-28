import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../api';

export default function PostJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    status: 'OPEN'
  });

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing) {
      loadJob();
    }
  }, [id]);

  const loadJob = async () => {
    try {
      setLoading(true);
      const data = await api.getJobById(id);
      setFormData({
        title: data.title || '',
        company: data.company || '',
        location: data.location || '',
        description: data.description || '',
        status: data.status || 'OPEN'
      });
    } catch (err) {
      setError('Failed to load requisition data.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isEditing) {
        await api.updateJob(id, formData);
      } else {
        await api.createJob(formData);
      }
      navigate('/recruiter/dashboard');
    } catch (err) {
      setError(err.message || 'Operation failed. Ensure Job Service is healthy.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="page-container">Loading requisition...</div>;
  }

  return (
    <div className="page-container" style={{ maxWidth: 780 }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/recruiter/dashboard" style={{ fontSize: '0.85rem', color: 'var(--ink-500)' }}>
          &larr; Back to Recruiter Dashboard
        </Link>
      </div>

      <div className="panel" style={{ padding: '2.25rem' }}>
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>
            {isEditing ? 'Edit Job Requisition' : 'Create Job Requisition'}
          </h1>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.9rem' }}>
            This posting will be registered into Job Service and made searchable in the catalog.
          </p>
        </div>

        {error && <div className="notice notice-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label">Position title</label>
            <input
              type="text"
              name="title"
              className="field-input"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Distributed Systems Engineer"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div className="field-group">
              <label className="field-label">Hiring organization</label>
              <input
                type="text"
                name="company"
                className="field-input"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g. CareerLink Corp"
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Location / Workplace</label>
              <input
                type="text"
                name="location"
                className="field-input"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Remote / Chicago, IL"
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Posting status</label>
            <select
              name="status"
              className="field-select"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="OPEN">OPEN (Accepting Applications)</option>
              <option value="CLOSED">CLOSED (Archived)</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label">Job specifications and technical requirements</label>
            <textarea
              name="description"
              className="field-textarea"
              rows={8}
              value={formData.description}
              onChange={handleChange}
              placeholder="Specify role responsibilities, core stack requirements (Java, Spring Boot, PostgreSQL), and qualifications..."
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.75rem' }}
            disabled={submitting}
          >
            {submitting ? 'Saving...' : isEditing ? 'Update requisition' : 'Publish requisition'}
          </button>
        </form>
      </div>
    </div>
  );
}
