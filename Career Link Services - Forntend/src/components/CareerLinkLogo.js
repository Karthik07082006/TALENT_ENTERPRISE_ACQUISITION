import React from 'react';

export default function CareerLinkLogo({ size = 44, dark = false }) {
  const primaryColor = dark ? '#2dd4bf' : '#0d9488';
  const accentColor = '#38bdf8';
  const nodeBg = dark ? '#0f172a' : '#ffffff';
  const textColor = dark ? '#ffffff' : '#0f172a';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.85rem' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.15))' }}
      >
        <defs>
          <linearGradient id="clGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="50%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>

        {/* Base rounded squircle */}
        <rect width="100" height="100" rx="22" fill="url(#clGradient)" />

        {/* Connecting circuit / network lines */}
        <path
          d="M 28 36 L 50 25 L 72 36 L 72 64 L 50 75 L 28 64 Z"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="3.5"
          fill="none"
        />
        <line x1="50" y1="25" x2="50" y2="75" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
        <line x1="28" y1="50" x2="72" y2="50" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />

        {/* Dynamic Stylized CL Monogram */}
        {/* Letter C */}
        <path
          d="M 46 38 C 34 38 27 43 27 50 C 27 57 34 62 46 62"
          stroke="#ffffff"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Interlocking Link Node */}
        <circle cx="50" cy="50" r="5" fill="url(#accentGrad)" />

        {/* Letter L */}
        <path
          d="M 54 38 L 54 62 L 73 62"
          stroke="#ffffff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Network Vertex Dots */}
        <circle cx="28" cy="36" r="3" fill="#ffffff" />
        <circle cx="72" cy="36" r="3" fill="#ffffff" />
        <circle cx="50" cy="25" r="3.5" fill="#38bdf8" />
        <circle cx="50" cy="75" r="3.5" fill="#38bdf8" />
        <circle cx="28" cy="64" r="3" fill="#ffffff" />
        <circle cx="72" cy="64" r="3" fill="#ffffff" />
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <span
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: size >= 48 ? '1.5rem' : '1.25rem',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: textColor
            }}
          >
            Career<span style={{ color: primaryColor }}>Link</span>
          </span>
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              padding: '0.15rem 0.45rem',
              borderRadius: '4px',
              background: dark ? 'rgba(45, 212, 191, 0.15)' : 'var(--petrol-50)',
              color: primaryColor,
              border: `1px solid ${dark ? 'rgba(45, 212, 191, 0.3)' : 'var(--petrol-600)'}`,
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}
          >
            Engine
          </span>
        </div>
        <span
          style={{
            fontSize: '0.75rem',
            color: dark ? '#94a3b8' : '#64748b',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            fontWeight: 600,
            marginTop: '0.1rem'
          }}
        >
          Talent Acquisition Network
        </span>
      </div>
    </div>
  );
}
