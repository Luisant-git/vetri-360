export const DUMMY_STUDENT_REGISTER = {
  studentId: 'STU-0000',
  name: 'Kavya S',
  educationLevel: '12th',
  group: 'cs',
  course: 'B.E / B.Tech (Engineering)',
  dob: '2008-05-14',
  birthTime: '09:30',
  birthPlace: 'Perambalur',
  referredBy: 'Anitha / MN-001',
  community: 'BC',
  gender: 'Female',
  mobileNumber: '9876543210',
  mobileNumberType: 'STUDENT',
  email: 'kavya.student@vetri360.in',
  password: 'Vetri@123',
};

export const DUMMY_LOGIN_ACCOUNTS = {
  student: {
    email: 'kavya.student@vetri360.in',
    password: 'Vetri@123',
    profile: {
      ...DUMMY_STUDENT_REGISTER,
      role: 'student',
    },
  },
  team: {
    email: 'counsellor@vetri360.in',
    password: 'Team@123',
    profile: {
      name: 'Aravind (Counsellor)',
      email: 'counsellor@vetri360.in',
      role: 'team',
    },
  },
  admin: {
    email: 'admin@vetri360.in',
    password: 'Admin@123',
    profile: {
      name: 'Vetri360 Admin',
      email: 'admin@vetri360.in',
      role: 'admin',
    },
  },
};

export const MENTOR_LOGIN_ACCOUNTS = {
  'anitha.mentor@vetri360.in': {
    email: 'anitha.mentor@vetri360.in',
    password: 'Mentor@123',
    profile: {
      name: 'Anitha (Mentor · MN-001)',
      email: 'anitha.mentor@vetri360.in',
      role: 'team',
      isMentor: true,
      mentorId: 'MN-001',
      area: 'Ariyalur',
    },
  },
  'ramesh.mentor@vetri360.in': {
    email: 'ramesh.mentor@vetri360.in',
    password: 'Mentor@123',
    profile: {
      name: 'Ramesh (Mentor · MN-002)',
      email: 'ramesh.mentor@vetri360.in',
      role: 'team',
      isMentor: true,
      mentorId: 'MN-002',
      area: 'Trichy',
    },
  },
};
