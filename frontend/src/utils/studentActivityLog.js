import { DUMMY_STUDENT_REGISTER } from '../data/dummyStudentData';

const ACTIVITY_LOG_KEY = 'vetri360_activity_log';

export function getActiveStudentIdentity() {
  const demoFallback = {
    studentName: DUMMY_STUDENT_REGISTER.name,
    studentEmail: DUMMY_STUDENT_REGISTER.email,
    studentGroup: DUMMY_STUDENT_REGISTER.group,
  };
  try {
    const raw = localStorage.getItem('vetri360_student');
    const s = raw ? JSON.parse(raw) : null;
    if (!s || s.role === 'admin' || s.role === 'team') {
      return demoFallback;
    }
    return {
      studentName: s.name || s.email || demoFallback.studentName,
      studentEmail: s.email || demoFallback.studentEmail,
      studentGroup: s.group || '',
    };
  } catch {
    return demoFallback;
  }
}

export function loadActivityLog() {
  try {
    const raw = localStorage.getItem(ACTIVITY_LOG_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveActivityLog(list) {
  try {
    localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function recordStudentActivity({
  type,
  title,
  meta = '',
  ans = null,
  details = null,
  allowDuplicate = false,
}) {
  const identity = getActiveStudentIdentity();
  const id = allowDuplicate
    ? `${type}:${identity.studentEmail}:${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    : `${type}:${identity.studentEmail}:${title}`;

  const entry = {
    id,
    type,
    title,
    meta,
    ...(ans ? { ans } : {}),
    ...(details ? { details } : {}),
    ...identity,
    createdAt: new Date().toISOString().slice(0, 10),
    status: 'Pending',
  };

  const current = loadActivityLog();
  const filtered = allowDuplicate ? current : current.filter((x) => x.id !== id);
  const next = [entry, ...filtered];
  saveActivityLog(next);
  return entry;
}

export function removeStudentActivity(type, title) {
  const identity = getActiveStudentIdentity();
  const id = `${type}:${identity.studentEmail}:${title}`;
  const current = loadActivityLog();
  const next = current.filter((x) => x.id !== id);
  saveActivityLog(next);
}

export function getStudentApprovalStatus(type, title) {
  try {
    const raw = localStorage.getItem('vetri360_admin_approvals');
    const approvals = raw ? JSON.parse(raw) : {};
    const identity = getActiveStudentIdentity();
    const exactKey = `${type}:${identity.studentEmail}:${title}`;
    if (approvals[exactKey]) return approvals[exactKey];
    const prefix = `${type}:`;
    const suffix = `:${title}`;
    const matchedKey = Object.keys(approvals).find(
      (k) => k.startsWith(prefix) && k.endsWith(suffix),
    );
    return matchedKey ? approvals[matchedKey] : 'Pending';
  } catch {
    return 'Pending';
  }
}
