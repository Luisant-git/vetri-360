// Configure EXPO_PUBLIC_API_URL in android/.env
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured in android/.env');
  }
  const headers = {
    'Content-Type': 'application/json',
    ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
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
    body: JSON.stringify(payload),
  });
}

export function loginApi({ identifier, password }) {
  return request('/auth/login', {
    method: 'POST',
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
  });
}

export function mapBackendUserToMobile(user, accessToken, permissions) {
  if (!user) return null;

  if (user.role === 'ADMIN') {
    return {
      id: user.id,
      accessToken,
      role: 'admin',
      backendRole: 'ADMIN',
      name: user.fullName,
      email: user.email,
      permissions,
    };
  }

  if (user.role === 'MENTOR' || user.role === 'COUNSELLOR') {
    const isMentor = user.role === 'MENTOR';
    const mentor = user.mentorProfile;
    const counsellor = user.counsellorProfile;
    return {
      id: user.id,
      accessToken,
      role: 'team',
      backendRole: user.role,
      isMentor,
      mentorId: mentor?.mentorCode || null,
      referralCode: mentor?.referralCode || null,
      counsellorId: counsellor?.counsellorCode || null,
      name:
        isMentor && mentor
          ? `${user.fullName} (Mentor · ${mentor.mentorCode})`
          : user.fullName,
      email: user.email,
      area: mentor?.area || counsellor?.area || '',
      permissions,
    };
  }

  const sp = user.studentProfile || {};
  const refMentor = sp.referredByMentor;
  return {
    id: user.id,
    accessToken,
    role: 'student',
    backendRole: 'STUDENT',
    studentId: sp.studentId || '',
    name: user.fullName,
    email: user.email || '',
    mobileNumber: sp.mobileNumber || '',
    mobileNumberType: sp.mobileNumberType || 'STUDENT',
    educationLevel: sp.educationLevel || '12th',
    course: sp.interestedCourse || '',
    community: sp.community || '',
    gender: sp.gender || '',
    dob: sp.dob || '',
    birthTime: sp.birthTime || '',
    birthPlace: sp.birthPlace || '',
    referredBy: refMentor
      ? `${refMentor.user?.fullName || 'Mentor'} / ${refMentor.mentorCode}`
      : 'Admin (Direct)',
    permissions,
  };
}
