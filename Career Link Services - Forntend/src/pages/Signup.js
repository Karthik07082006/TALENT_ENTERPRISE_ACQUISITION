import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, setAuthSession } from '../api';
import CareerLinkLogo from '../components/CareerLinkLogo';

export default function Signup({ defaultRole: propDefaultRole }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleFromUrl = searchParams.get('role');
  const initialRole = (propDefaultRole || roleFromUrl || '').toUpperCase() === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isRecruiter = role === 'RECRUITER';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.register({ email, password, role });
      setAuthSession(res.token, res.email, res.role, res.userId);

      if (role === 'CANDIDATE' || role === 'USER') {
        try {
          await api.saveProfile({
            email,
            fullName: fullName || email.split('@')[0],
            name: fullName || email.split('@')[0],
            userId: res.userId
          });
        } catch (profileErr) {
          console.warn('Profile init notice:', profileErr);
        }
      }

      if (res.role === 'RECRUITER') {
        navigate('/recruiter/dashboard');
      } else {
        navigate('/candidate/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card-panel" style={{ maxWidth: 520 }}>
        <div className="auth-logo-header">
          <CareerLinkLogo size={52} />
        </div>

        {/* Role toggle tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--ink-100)', padding: '0.25rem', borderRadius: 'var(--radius-xs)' }}>
          <button
            type="button"
            className={`btn btn-sm ${role === 'CANDIDATE' ? 'btn-primary' : ''}`}
            style={{ border: 'none', background: role === 'CANDIDATE' ? 'var(--petrol-700)' : 'transparent', color: role === 'CANDIDATE' ? '#fff' : 'var(--ink-700)', fontWeight: 600 }}
            onClick={() => setRole('CANDIDATE')}
          >
            Job Seeker Register
          </button>
          <button
            type="button"
            className={`btn btn-sm ${role === 'RECRUITER' ? 'btn-dark' : ''}`}
            style={{ border: 'none', background: role === 'RECRUITER' ? 'var(--ink-900)' : 'transparent', color: role === 'RECRUITER' ? '#fff' : 'var(--ink-700)', fontWeight: 600 }}
            onClick={() => setRole('RECRUITER')}
          >
            Recruiter Register
          </button>
        </div>

        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
            {isRecruiter ? 'Recruiter Registration' : 'Job Seeker Registration'}
          </h1>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.9rem' }}>
            {isRecruiter
              ? 'Register to publish openings and evaluate candidate submissions.'
              : 'Register to create your profile, upload your resume, and apply.'}
          </p>
        </div>

        {error && (
          <div className="notice notice-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label">Account type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button
                type="button"
                className={`btn ${role === 'CANDIDATE' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setRole('CANDIDATE')}
                style={{ padding: '0.65rem' }}
              >
                Candidate / Job Seeker
              </button>
              <button
                type="button"
                className={`btn ${role === 'RECRUITER' ? 'btn-dark' : 'btn-secondary'}`}
                onClick={() => setRole('RECRUITER')}
                style={{ padding: '0.65rem' }}
              >
                Recruiter / Hiring Team
              </button>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Full name</label>
            <input
              type="text"
              className="field-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Sanath Kumar"
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">Email address</label>
            <input
              type="email"
              className="field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label">Password</label>
            <input
              type="password"
              className="field-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--ink-500)', textAlign: 'center' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--petrol-700)', fontWeight: 600 }}>
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
}
