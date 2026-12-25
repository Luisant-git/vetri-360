const API_BASE_URL = import.meta.env.VITE_API_URL;

const TOKEN_KEY = 'vetri360_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_URL is not configured in frontend/.env');
  }
  const token = options.token ?? getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function registerStudentApi(payload) {
  return request('/auth/register', {
    method: 'POST',
    token: '',
    body: JSON.stringify(payload),
  });
}

export function loginApi({ identifier, password }) {
  return request('/auth/login', {
    method: 'POST',
    token: '',
    body: JSON.stringify({ identifier, password }),
  });
}

export function getMeApi(token) {
  return request('/auth/me', {
    method: 'GET',
    token,
  });
}

export function validateReferralCodeApi(code) {
  return request(`/mentors/referral/${encodeURIComponent(code)}`, {
    method: 'GET',
    token: '',
  });
}

export function fetchUsersApi(role) {
  const qs = role ? `?role=${encodeURIComponent(role)}` : '';
  return request(`/users${qs}`, { method: 'GET' });
}

export function createUserApi(payload) {
  return request('/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateUserApi(id, payload) {
  return request(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function updateUserStatusApi(id, payload) {
  return request(`/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function mapBackendUserToFrontend(user, permissions) {
  if (!user) return null;

  if (user.role === 'ADMIN') {
    return {
      id: user.id,
      name: user.fullName,
      email: user.email,
      role: 'admin',
      backendRole: 'ADMIN',
      permissions,
    };
  }

  if (user.role === 'MENTOR' || user.role === 'COUNSELLOR') {
    const isMentor = user.role === 'MENTOR';
    const mentor = user.mentorProfile;
    const counsellor = user.counsellorProfile;
    return {
      id: user.id,
      name: isMentor && mentor
        ? `${user.fullName} (Mentor · ${mentor.mentorCode})`
        : user.fullName,
      email: user.email,
      role: 'team',
      backendRole: user.role,
      isMentor,
      mentorId: mentor?.mentorCode || null,
      referralCode: mentor?.referralCode || null,
      counsellorId: counsellor?.counsellorCode || null,
      area: mentor?.area || counsellor?.area || '',
      permissions,
    };
  }

  const sp = user.studentProfile || {};
  const refMentor = sp.referredByMentor;
  const referredBy = refMentor
    ? `${refMentor.user?.fullName || 'Mentor'} / ${refMentor.mentorCode}`
    : 'Admin (Direct)';

  return {
    id: user.id,
    studentId: sp.studentId || '',
    name: user.fullName,
    email: user.email || '',
    mobileNumber: sp.mobileNumber || '',
    mobileNumberType: sp.mobileNumberType || 'STUDENT',
    educationLevel: sp.educationLevel || '12th',
    group: sp.groupCode || '',
    course: sp.interestedCourse || '',
    community: sp.community || '',
    gender: sp.gender || '',
    dob: sp.dob || '',
    birthTime: sp.birthTime || '',
    birthPlace: sp.birthPlace || '',
    referredBy,
    registeredAt: user.createdAt ? String(user.createdAt).slice(0, 10) : '',
    role: 'student',
    backendRole: 'STUDENT',
    permissions,
  };
}
