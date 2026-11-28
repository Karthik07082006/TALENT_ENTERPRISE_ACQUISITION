import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api, getCurrentUser } from '../api';

export default function ApplyJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [job, setJob] = useState(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [resumeData, setResumeData] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    if (!user) {
      navigate(`/login?msg=${encodeURIComponent('Please sign in to submit an application.')}`);
      return;
    }

    let isCancelled = false;

    async function loadData() {
      try {
        const [jobData, profileData] = await Promise.all([
          api.getJobById(id).catch(() => null),
          user.email ? api.getProfileByEmail(user.email).catch(() => null) : null
        ]);

        if (isCancelled) return;

        if (jobData) {
          setJob(jobData);
        } else {
          setError('Job requisition details could not be loaded.');
        }

        if (profileData) {
          setApplicantName(profileData.fullName || profileData.name || '');
          setApplicantPhone(profileData.phone || '');
          if (profileData.resumeUrl) {
            setResumeData(profileData.resumeUrl);
            setResumeFileName('Stored Profile Resume (PDF/DOC)');
          }
        } else {
          setApplicantName(user.email ? user.email.split('@')[0] : '');
        }
      } catch (err) {
        if (!isCancelled) {
          setError('Unable to load job details. Please try again.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isCancelled = true;
      isMountedRef.current = false;
    };
  }, [id]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB.');
      return;
    }

    setResumeFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setResumeData(reader.result);
      setError('');
    };
    reader.onerror = () => {
      setError('Failed to read the file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeData) {
      setError('Please upload your resume file (PDF, DOCX, or TXT).');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await api.applyJob({
        jobId: Number(id),
        userId: user?.userId || null,
        applicantEmail: user?.email || '',
        applicantName,
        applicantPhone,
        resumeUrl: resumeData,
        coverLetter,
        status: 'APPLIED'
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Submission failed. Please verify Application Service connectivity.');
    } finally {
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="page-container" style={{ maxWidth: 680 }}>
        <div className="panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--ink-500)' }}>
          Preparing application form...
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="page-container" style={{ maxWidth: 580 }}>
        <div className="panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Application Submitted</h2>
          <p style={{ color: 'var(--ink-500)', marginBottom: '2rem' }}>
            Your application for <strong>{job?.title}</strong> at <strong>{job?.company}</strong> is recorded and forwarded with your uploaded resume.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/candidate/applications" className="btn btn-primary">
              View my applications
            </Link>
            <Link to="/jobs" className="btn btn-secondary">
              Browse other jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: 680 }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={`/jobs/${id}`} style={{ fontSize: '0.85rem', color: 'var(--ink-500)' }}>
          &larr; Back to {job?.title || 'Job'}
        </Link>
      </div>

      <div className="panel" style={{ padding: '2.25rem' }}>
        <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem', marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Direct Application</h1>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.9rem' }}>
            {job?.title || `Position #${id}`} &bull; {job?.company || 'Company'} ({job?.location || 'Location'})
          </p>
        </div>

        {error && <div className="notice notice-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label">Applicant email (Verified)</label>
            <input
              type="email"
              className="field-input"
              value={user?.email || ''}
              disabled
              style={{ background: 'var(--ink-100)', color: 'var(--ink-500)' }}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Full name</label>
            <input
              type="text"
              className="field-input"
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              placeholder="Candidate full name"
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">Phone contact</label>
            <input
              type="tel"
              className="field-input"
              value={applicantPhone}
              onChange={(e) => setApplicantPhone(e.target.value)}
              placeholder="+1 (555) 019-2831"
              required
            />
          </div>

          {/* Direct File Upload Component */}
          <div className="field-group">
            <label className="field-label">Upload Resume Document (PDF, DOCX, TXT)</label>
            <div style={{ border: '2px dashed var(--border-subtle)', padding: '1.5rem', borderRadius: 'var(--radius-xs)', background: 'var(--canvas)', textAlign: 'center' }}>
              <input
                type="file"
                id="resume-file-input"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <label
                htmlFor="resume-file-input"
                className="btn btn-secondary"
                style={{ cursor: 'pointer', marginBottom: '0.5rem', display: 'inline-block' }}
              >
                Choose File from Computer
              </label>
              <div style={{ fontSize: '0.85rem', color: resumeFileName ? 'var(--petrol-700)' : 'var(--ink-500)', fontWeight: resumeFileName ? 600 : 400 }}>
                {resumeFileName ? `Selected File: ${resumeFileName}` : 'No file chosen yet (Max 5MB)'}
              </div>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Cover note to hiring team</label>
            <textarea
              className="field-textarea"
              rows={4}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Summarize relevant experience or technical skills..."
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.75rem' }}
            disabled={submitting}
          >
            {submitting ? 'Transmitting application...' : 'Submit application'}
          </button>
        </form>
      </div>
    </div>
  );
}
