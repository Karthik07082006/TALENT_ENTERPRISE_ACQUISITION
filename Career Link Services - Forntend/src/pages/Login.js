import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, setAuthSession } from '../api';
import CareerLinkLogo from '../components/CareerLinkLogo';

export default function Login({ defaultRole: propDefaultRole }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const initialRole = (propDefaultRole || roleParam || '').toUpperCase() === 'RECRUITER' ? 'RECRUITER' : (propDefaultRole || roleParam || '').toUpperCase() === 'CANDIDATE' ? 'CANDIDATE' : 'ALL';
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(searchParams.get('msg') || '');

  const isRecruiterMode = selectedRole === 'RECRUITER';
  const isCandidateMode = selectedRole === 'CANDIDATE';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.login({ email, password });
      setAuthSession(data.token, data.email, data.role, data.userId);

      if (selectedRole === 'RECRUITER' && data.role !== 'RECRUITER') {
        throw new Error('This account is registered as a Candidate. Please use Job Seeker Sign In.');
      }
      if (selectedRole === 'CANDIDATE' && data.role === 'RECRUITER') {
        throw new Error('This account is registered as a Recruiter. Please use Recruiter Sign In.');
      }

      if (data.role === 'RECRUITER') {
        navigate('/recruiter/dashboard');
      } else {
        navigate('/candidate/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card-panel">
        <div className="auth-logo-header">
          <CareerLinkLogo size={52} />
        </div>

        {/* Role selection tab buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--ink-100)', padding: '0.25rem', borderRadius: 'var(--radius-xs)' }}>
          <button
            type="button"
            className={`btn btn-sm ${selectedRole === 'CANDIDATE' ? 'btn-primary' : ''}`}
            style={{ border: 'none', background: selectedRole === 'CANDIDATE' ? 'var(--petrol-700)' : 'transparent', color: selectedRole === 'CANDIDATE' ? '#fff' : 'var(--ink-700)', fontWeight: 600 }}
            onClick={() => setSelectedRole('CANDIDATE')}
          >
            Job Seeker Login
          </button>
          <button
            type="button"
            className={`btn btn-sm ${selectedRole === 'RECRUITER' ? 'btn-dark' : ''}`}
            style={{ border: 'none', background: selectedRole === 'RECRUITER' ? 'var(--ink-900)' : 'transparent', color: selectedRole === 'RECRUITER' ? '#fff' : 'var(--ink-700)', fontWeight: 600 }}
            onClick={() => setSelectedRole('RECRUITER')}
          >
            Recruiter Login
          </button>
        </div>

        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
            {isRecruiterMode ? 'Recruiter Sign In' : isCandidateMode ? 'Job Seeker Sign In' : 'Sign In'}
          </h1>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.9rem' }}>
            {isRecruiterMode
              ? 'Access candidate applications and job postings.'
              : isCandidateMode
              ? 'Access your applications, profile, and job recommendations.'
              : 'Enter your credentials to access your CareerLink workspace.'}
          </p>
        </div>

        {error && (
          <div className="notice notice-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label">Email address</label>
            <input
              type="email"
              className="field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.com"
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
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign in to account'}
          </button>
        </form>

        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', fontSize: '0.85rem', color: 'var(--ink-500)', textAlign: 'center' }}>
          Don't have an account yet?{' '}
          <Link to="/signup" style={{ color: 'var(--petrol-700)', fontWeight: 600 }}>
            Register new account
          </Link>
        </div>
      </div>
    </div>
  );
}
