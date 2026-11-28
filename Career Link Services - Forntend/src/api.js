// Use current origin if running in browser to leverage webpack dev server proxy
// or fallback to gateway on 8085
const API_BASE = typeof window !== 'undefined' && window.location.port === '3000'
  ? `http://${window.location.hostname}:8085`
  : 'http://localhost:8085';

export const parseJwt = (token) => {
  if (!token) return null;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export const getAuthToken = () => {
  return localStorage.getItem('careerlink_token');
};

export const getCurrentUser = () => {
  const userStr = localStorage.getItem('careerlink_user');
  const token = getAuthToken();

  let parsedUser = null;
  if (userStr) {
    try {
      parsedUser = JSON.parse(userStr);
    } catch (e) {
      parsedUser = null;
    }
  }

  // If user object is missing fields, hydrate from JWT token
  if (token) {
    const jwtPayload = parseJwt(token);
    if (jwtPayload) {
      const email = parsedUser?.email || jwtPayload.sub;
      const role = parsedUser?.role || jwtPayload.role;
      const userId = parsedUser?.userId || null;
      return { email, role, userId };
    }
  }

  return parsedUser;
};

export const setAuthSession = (token, email, role, userId = null) => {
  localStorage.setItem('careerlink_token', token);
  // Auto extract if not directly provided
  if (!email || !role) {
    const payload = parseJwt(token);
    if (payload) {
      if (!email) email = payload.sub;
      if (!role) role = payload.role;
    }
  }
  localStorage.setItem('careerlink_user', JSON.stringify({ email, role, userId }));
};

export const clearAuthSession = () => {
  localStorage.removeItem('careerlink_token');
  localStorage.removeItem('careerlink_user');
};

const getHeaders = (hasBody = true) => {
  const headers = {};
  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// API Clients
export const api = {
  // Auth Service
  login: async (credentials) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Invalid email or password' }));
      throw new Error(err.message || 'Login failed');
    }
    const data = await res.json();
    if (!data.email || !data.role) {
      const claims = parseJwt(data.token);
      if (claims) {
        data.email = data.email || claims.sub;
        data.role = data.role || claims.role;
      }
    }
    return data;
  },

  register: async (userData) => {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Registration failed' }));
      throw new Error(err.message || 'Registration failed');
    }
    const data = await res.json();
    if (!data.email || !data.role) {
      const claims = parseJwt(data.token);
      if (claims) {
        data.email = data.email || claims.sub;
        data.role = data.role || claims.role;
      }
    }
    return data;
  },

  // Job Service
  getJobs: async () => {
    try {
      const res = await fetch(`${API_BASE}/api/jobs`, {
        headers: getHeaders(false)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      // Fallback through proxy
    }
    const fallbackRes = await fetch('/api/jobs', {
      headers: getHeaders(false)
    });
    if (!fallbackRes.ok) throw new Error('Failed to fetch jobs');
    return fallbackRes.json();
  },

  getJobById: async (id) => {
    const res = await fetch(`${API_BASE}/api/jobs/${id}`, {
      headers: getHeaders(false)
    });
    if (!res.ok) throw new Error('Failed to load job details');
    return res.json();
  },

  createJob: async (jobData) => {
    const res = await fetch(`${API_BASE}/api/jobs`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(jobData)
    });
    if (!res.ok) throw new Error('Failed to post job');
    return res.json();
  },

  updateJob: async (id, jobData) => {
    const res = await fetch(`${API_BASE}/api/jobs/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(jobData)
    });
    if (!res.ok) throw new Error('Failed to update job');
    return res.json();
  },

  deleteJob: async (id) => {
    const res = await fetch(`${API_BASE}/api/jobs/${id}`, {
      method: 'DELETE',
      headers: getHeaders(false)
    });
    if (!res.ok) throw new Error('Failed to delete job');
    return true;
  },

  // Profile Service
  getProfileByEmail: async (email) => {
    if (!email) return null;
    const res = await fetch(`${API_BASE}/api/profiles/email/${encodeURIComponent(email)}`, {
      headers: getHeaders(false)
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
  },

  saveProfile: async (profileData) => {
    const res = await fetch(`${API_BASE}/api/profiles`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(profileData)
    });
    if (!res.ok) throw new Error('Failed to save profile');
    return res.json();
  },

  getAllProfiles: async () => {
    const res = await fetch(`${API_BASE}/api/profiles`, {
      headers: getHeaders(false)
    });
    if (!res.ok) throw new Error('Failed to fetch profiles');
    return res.json();
  },

  // Application Service
  applyJob: async (appData) => {
    const res = await fetch(`${API_BASE}/api/applications`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(appData)
    });
    if (!res.ok) throw new Error('Failed to submit application');
    return res.json();
  },

  getAllApplications: async () => {
    const res = await fetch(`${API_BASE}/api/applications`, {
      headers: getHeaders(false)
    });
    if (!res.ok) throw new Error('Failed to fetch applications');
    return res.json();
  },

  getApplicationsByEmail: async (email) => {
    if (!email) return [];
    const res = await fetch(`${API_BASE}/api/applications/applicant/${encodeURIComponent(email)}`, {
      headers: getHeaders(false)
    });
    if (!res.ok) throw new Error('Failed to fetch user applications');
    return res.json();
  },

  getApplicationsByJobId: async (jobId) => {
    const res = await fetch(`${API_BASE}/api/applications/job/${jobId}`, {
      headers: getHeaders(false)
    });
    if (!res.ok) throw new Error('Failed to fetch job applications');
    return res.json();
  },

  updateApplicationStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/api/applications/${id}/status?status=${encodeURIComponent(status)}`, {
      method: 'PATCH',
      headers: getHeaders(false)
    });
    if (!res.ok) throw new Error('Failed to update status');
    return res.json();
  }
};
