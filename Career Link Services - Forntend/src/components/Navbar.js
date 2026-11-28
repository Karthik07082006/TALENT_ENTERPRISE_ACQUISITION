import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, clearAuthSession } from '../api';
import CareerLinkLogo from './CareerLinkLogo';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login');
  };

  const isRecruiter = user?.role === 'RECRUITER';
  const isCandidate = user?.role === 'CANDIDATE' || user?.role === 'USER';

  const isActive = (path) => location.pathname === path;

  return (
    <header className="top-bar">
      <div className="top-bar-inner">
        <Link to="/" className="brand-unit" style={{ textDecoration: 'none' }}>
          <CareerLinkLogo size={36} dark={true} />
        </Link>

        <nav className="top-nav">
          <Link
            to="/jobs"
            className={`top-nav-link ${isActive('/jobs') ? 'active' : ''}`}
          >
            Catalog
          </Link>

          {isCandidate && (
            <>
              <Link
                to="/candidate/dashboard"
                className={`top-nav-link ${isActive('/candidate/dashboard') ? 'active' : ''}`}
              >
                Dashboard
              </Link>
              <Link
                to="/candidate/applications"
                className={`top-nav-link ${isActive('/candidate/applications') ? 'active' : ''}`}
              >
                Applications
              </Link>
              <Link
                to="/candidate/profile"
                className={`top-nav-link ${isActive('/candidate/profile') ? 'active' : ''}`}
              >
                Profile & Resume
              </Link>
            </>
          )}

          {isRecruiter && (
            <>
              <Link
                to="/recruiter/dashboard"
                className={`top-nav-link ${isActive('/recruiter/dashboard') ? 'active' : ''}`}
              >
                Dashboard
              </Link>
              <Link
                to="/recruiter/post-job"
                className={`top-nav-link ${isActive('/recruiter/post-job') ? 'active' : ''}`}
              >
                New Requisition
              </Link>
              <Link
                to="/recruiter/candidates"
                className={`top-nav-link ${isActive('/recruiter/candidates') ? 'active' : ''}`}
              >
                Candidate Directory
              </Link>
            </>
          )}
        </nav>

        <div className="top-auth-actions">
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                {user.email} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <Link to="/login/candidate" className="btn btn-secondary btn-sm" title="Job Seeker Login">
                  Seeker Sign in
                </Link>
                <Link to="/signup/candidate" className="btn btn-primary btn-sm" title="Job Seeker Register">
                  Seeker Join
                </Link>
              </div>
              <div style={{ width: '1px', height: '20px', background: 'var(--ink-700)', margin: '0 0.25rem' }}></div>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <Link to="/login/recruiter" className="btn btn-secondary btn-sm" style={{ borderStyle: 'dashed' }} title="Recruiter Login">
                  Recruiter Sign in
                </Link>
                <Link to="/signup/recruiter" className="btn btn-dark btn-sm" title="Recruiter Register">
                  Post Jobs
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
