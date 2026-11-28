import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCurrentUser } from '../api';

export default function ProtectedRoute({ children, allowedRoles }) {
  const user = getCurrentUser();

  if (!user) {
    const targetLogin = allowedRoles && allowedRoles.includes('RECRUITER')
      ? '/login/recruiter'
      : '/login/candidate';
    return <Navigate to={targetLogin} replace />;
  }

  const role = (user.role || '').toUpperCase();
  const normalizedAllowed = (allowedRoles || []).map((r) => r.toUpperCase());

  if (allowedRoles && !normalizedAllowed.includes(role)) {
    if (role === 'RECRUITER') {
      return <Navigate to="/recruiter/dashboard" replace />;
    }
    return <Navigate to="/candidate/dashboard" replace />;
  }

  return children;
}
