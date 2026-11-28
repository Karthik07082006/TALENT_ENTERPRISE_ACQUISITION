import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="page-container">
      {/* Editorial Headline & Overview */}
      <div style={{ maxWidth: 860, marginBottom: '3rem' }}>
        <div style={{ color: 'var(--petrol-700)', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
          Talent acquisition & recruitment engine
        </div>
        <h1 style={{ fontSize: '2.5rem', lineHeight: 1.2, marginBottom: '1.25rem' }}>
          Direct recruitment between technology candidates and hiring teams.
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--ink-500)', lineHeight: 1.6, marginBottom: '2rem' }}>
          CareerLink provides separate portals for job applicants and corporate recruiters. 
          Applications, catalog listings, and candidate records operate on decoupled microservices 
          connected via a centralized API Gateway and Eureka discovery.
        </p>

        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
          <Link to="/jobs" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}>
            Open Job Catalog
          </Link>
          <Link to="/login/candidate" className="btn btn-secondary" style={{ padding: '0.75rem 1.35rem', fontSize: '0.95rem' }}>
            Job Seeker Login
          </Link>
          <Link to="/signup/candidate" className="btn btn-secondary" style={{ padding: '0.75rem 1.35rem', fontSize: '0.95rem' }}>
            Job Seeker Register
          </Link>
          <Link to="/login/recruiter" className="btn btn-dark" style={{ padding: '0.75rem 1.35rem', fontSize: '0.95rem' }}>
            Recruiter Login
          </Link>
          <Link to="/signup/recruiter" className="btn btn-dark" style={{ padding: '0.75rem 1.35rem', fontSize: '0.95rem' }}>
            Recruiter Register
          </Link>
        </div>
      </div>

      {/* Two Column Operational Split */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
        <div className="panel">
          <div className="panel-header">
            <h3>Job Seeker Operations</h3>
            <span className="badge badge-open">Candidate Access</span>
          </div>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Browse open positions across engineering disciplines. Build your candidate profile, specify technical competencies, link external resumes, and track recruitment progress in real time.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.75rem', fontSize: '0.875rem' }}>
            <div>&bull; Maintain personal contact info and skills catalog</div>
            <div>&bull; Submit direct applications with optional cover letters</div>
            <div>&bull; Track review status changes from reviewing to offer decisions</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/login/candidate" className="btn btn-secondary">
              Job Seeker Login
            </Link>
            <Link to="/signup/candidate" className="btn btn-primary">
              Job Seeker Register
            </Link>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Recruiter Operations</h3>
            <span className="badge badge-reviewing">Hiring Team</span>
          </div>
          <p style={{ color: 'var(--ink-500)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Publish job specifications to the network catalog. Search the candidate pool by demonstrated skills and review incoming applications with full resume links and candidate background.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.75rem', fontSize: '0.875rem' }}>
            <div>&bull; Create, update, and close job requisitions</div>
            <div>&bull; Direct review pipeline for each job posting</div>
            <div>&bull; Advance candidate statuses to Reviewing, Accepted, or Rejected</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/login/recruiter" className="btn btn-secondary">
              Recruiter Login
            </Link>
            <Link to="/signup/recruiter" className="btn btn-dark">
              Recruiter Register
            </Link>
          </div>
        </div>
      </div>

      {/* Microservice Architecture Summary Table */}
      <div className="panel">
        <div className="panel-header">
          <h3>Microservices SOA Architecture Overview</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-400)' }}>Port Map & Protocols</span>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Service Name</th>
              <th>Host Port</th>
              <th>Data Store</th>
              <th>Responsibilities</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>API Gateway</strong></td>
              <td>8085</td>
              <td>Stateless Router</td>
              <td>Exposes /api/* routes, validates CORS, and balances requests via Eureka</td>
            </tr>
            <tr>
              <td><strong>Eureka Discovery</strong></td>
              <td>8761</td>
              <td>In-memory Registry</td>
              <td>Dynamic discovery and heartbeat monitoring for all microservice nodes</td>
            </tr>
            <tr>
              <td><strong>Auth Service</strong></td>
              <td>8081</td>
              <td>careerlink_auth</td>
              <td>Issues signed JWT tokens with CANDIDATE or RECRUITER claims</td>
            </tr>
            <tr>
              <td><strong>Job Service</strong></td>
              <td>8082</td>
              <td>careerlink_jobs</td>
              <td>Manages job posting catalog, requirements, company details, and statuses</td>
            </tr>
            <tr>
              <td><strong>Profile Service</strong></td>
              <td>8083</td>
              <td>careerlink_profiles</td>
              <td>Maintains candidate skills, experience levels, and resume links</td>
            </tr>
            <tr>
              <td><strong>Application Service</strong></td>
              <td>8084</td>
              <td>careerlink_applications</td>
              <td>Processes job submissions and manages recruiter application status updates</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
