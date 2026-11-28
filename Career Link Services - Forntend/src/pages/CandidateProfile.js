import React, { useState, useEffect } from 'react';
import { api, getCurrentUser } from '../api';

export default function CandidateProfile() {
  const user = getCurrentUser();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    location: '',
    bio: '',
    skills: '',
    experience: '',
    education: '',
    currentTitle: '',
    resumeUrl: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    loadProfile();
  }, [user?.email]);

  const loadProfile = async () => {
    if (!user || !user.email) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await api.getProfileByEmail(user.email);
      if (data) {
        setFormData({
          fullName: data.fullName || data.name || '',
          phone: data.phone || '',
          location: data.location || '',
          bio: data.bio || '',
          skills: data.skills || '',
          experience: data.experience || '',
          education: data.education || '',
          currentTitle: data.currentTitle || '',
          resumeUrl: data.resumeUrl || ''
        });
      }
    } catch (err) {
      console.warn('Profile notice:', err);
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
    setSuccess('');
    setError('');
    setSaving(true);

    try {
      await api.saveProfile({
        ...formData,
        email: user.email,
        name: formData.fullName,
        userId: user.userId || null
      });
      setSuccess('Candidate record updated successfully.');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update candidate record.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-container">Loading candidate profile...</div>;
  }

  return (
    <div className="page-container" style={{ maxWidth: 840 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Profile & Resume Record</h1>
        <p style={{ color: 'var(--ink-500)', fontSize: '0.95rem' }}>
          This data is saved to Profile Service and made accessible to evaluating recruiters.
        </p>
      </div>

      {success && <div className="notice notice-success">{success}</div>}
      {error && <div className="notice notice-error">{error}</div>}

      <div className="panel" style={{ padding: '2.25rem' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Personal & Contact Details</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div className="field-group">
              <label className="field-label">Full name</label>
              <input
                type="text"
                name="fullName"
                className="field-input"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Account email (Verified)</label>
              <input
                type="email"
                className="field-input"
                value={user?.email || ''}
                disabled
                style={{ background: 'var(--ink-100)', color: 'var(--ink-500)' }}
              />
            </div>

            <div className="field-group">
              <label className="field-label">Phone number</label>
              <input
                type="tel"
                name="phone"
                className="field-input"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 555-0199"
              />
            </div>

            <div className="field-group">
              <label className="field-label">Location</label>
              <input
                type="text"
                name="location"
                className="field-input"
                value={formData.location}
                onChange={handleChange}
                placeholder="City, State / Country"
              />
            </div>
          </div>

          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem', margin: '2rem 0 1.5rem 0' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Professional Attributes</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div className="field-group">
              <label className="field-label">Professional headline / current role</label>
              <input
                type="text"
                name="currentTitle"
                className="field-input"
                value={formData.currentTitle}
                onChange={handleChange}
                placeholder="e.g. Senior Backend Engineer"
              />
            </div>

            <div className="field-group">
              <label className="field-label">Experience</label>
              <input
                type="text"
                name="experience"
                className="field-input"
                value={formData.experience}
                onChange={handleChange}
                placeholder="e.g. 5 years in Java & Spring Boot"
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Skills (Comma-separated)</label>
            <input
              type="text"
              name="skills"
              className="field-input"
              value={formData.skills}
              onChange={handleChange}
              placeholder="Java, Spring Boot, React, PostgreSQL, REST APIs, Microservices"
            />
          </div>

          <div className="field-group">
            <label className="field-label">Education details</label>
            <input
              type="text"
              name="education"
              className="field-input"
              value={formData.education}
              onChange={handleChange}
              placeholder="B.S. in Computer Science"
            />
          </div>

          <div className="field-group">
            <label className="field-label">Professional biography / summary</label>
            <textarea
              name="bio"
              className="field-textarea"
              rows={4}
              value={formData.bio}
              onChange={handleChange}
              placeholder="Brief summary of engineering achievements and technical domain expertise..."
            />
          </div>

          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem', margin: '2rem 0 1.5rem 0' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Resume & Documents</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--ink-500)', marginTop: '0.25rem' }}>
              Upload your resume directly as a PDF, DOCX, or text file.
            </p>
          </div>

          <div className="field-group">
            <label className="field-label">Upload resume file (PDF, DOCX, TXT)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              className="field-input"
              style={{ padding: '0.5rem', background: '#fff' }}
              onChange={(e) => {
                const file = e.target.files[0];
                if (!file) return;
                if (file.size > 5 * 1024 * 1024) {
                  setError('Resume file exceeds 5MB size limit.');
                  return;
                }
                const reader = new FileReader();
                reader.onload = (uploadEvt) => {
                  setFormData((prev) => ({
                    ...prev,
                    resumeUrl: uploadEvt.target.result
                  }));
                  setSuccess(`Uploaded ${file.name} successfully.`);
                };
                reader.readAsDataURL(file);
              }}
            />
            {formData.resumeUrl && (
              <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <a
                  href={formData.resumeUrl}
                  download="resume"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Download / View uploaded resume
                </a>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setFormData((prev) => ({ ...prev, resumeUrl: '' }))}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '0.75rem 2rem', marginTop: '1.5rem' }}
            disabled={saving}
          >
            {saving ? 'Updating profile...' : 'Save profile changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
