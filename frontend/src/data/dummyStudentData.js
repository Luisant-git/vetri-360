export const DUMMY_STUDENT_REGISTER = {
  name: 'Kavya S',
  educationLevel: '12th',
  group: 'cs',
  course: 'B.E / B.Tech (Engineering)',
  dob: '2008-05-14',
  birthTime: '09:30',
  birthPlace: 'Perambalur',
  referredBy: 'Karthik / AG-014',
  community: 'BC',
  gender: 'Girl',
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
