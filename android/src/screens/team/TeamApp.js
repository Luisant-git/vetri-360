import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppHeader from '../../components/AppHeader';
import BottomTabBar from '../../components/BottomTabBar';
import BreadcrumbBar from '../../components/BreadcrumbBar';
import SidebarDrawer from '../../components/SidebarDrawer';
import SelectField from '../../components/SelectModal';
import FloatingAiButton from '../../components/FloatingAiButton';
import {
  MOBILE_NUMBER_TYPES,
  generateUniqueStudentId,
  validateStudentMobile,
} from '../../utils/studentRegistration';
import { COLORS } from '../../theme/colors';
import {
  EDUCATION_LEVELS,
  INITIAL_APPROVALS,
  INITIAL_BOOKINGS,
  INITIAL_MENTORS,
  INITIAL_MENTORSHIP_REGS,
  INITIAL_MOCK_SCORES,
  INITIAL_REVIEWS,
  INITIAL_SHORTLISTED,
  INITIAL_STUDENTS,
  INITIAL_TEAM_ACTIVITIES,
  STAGE_COURSES,
  TEAM_MEMBERS,
} from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';
import TeamOverviewScreen from './TeamOverviewScreen';
import TeamCounsellingScreen from './TeamCounsellingScreen';
import TeamMentorsScreen from './TeamMentorsScreen';
import TeamBookingsScreen from './TeamBookingsScreen';
import TeamStudentsScreen from './TeamStudentsScreen';
import TeamMentorshipScreen from './TeamMentorshipScreen';
import TeamProCoursesScreen from './TeamProCoursesScreen';
import TeamEventsScreen from './TeamEventsScreen';
import TeamJobsScreen from './TeamJobsScreen';
import TeamHostelVisitsScreen from './TeamHostelVisitsScreen';
import TeamMockMarksScreen from './TeamMockMarksScreen';
import TeamShortlistedScreen from './TeamShortlistedScreen';
import TeamReviewsScreen from './TeamReviewsScreen';
import TeamApprovalsScreen from './TeamApprovalsScreen';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'speedometer' },
  { id: 'bookings', label: 'Bookings', icon: 'calendar' },
  { id: 'students', label: 'Students', icon: 'people' },
  { id: 'approvals', label: 'Approvals', icon: 'checkmark-circle' },
];

export default function TeamApp({ user, onSignOut }) {
  const { t } = useLanguage();
  const [tab, setTab] = useState('overview');
  const [navHistory, setNavHistory] = useState([]);

  const navigateTo = (nextTab) => {
    if (nextTab === tab) return;
    setNavHistory((prev) => [...prev, tab]);
    setTab(nextTab);
  };

  const handleBack = () => {
    if (navHistory.length > 0) {
      const prevTab = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setTab(prevTab);
      return true;
    }
    if (tab !== 'overview') {
      setTab('overview');
      return true;
    }
    return false;
  };
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimerRef = useRef(null);

  const handleScrollStart = () => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    setIsScrolling(true);
  };

  const handleScrollStop = () => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 300);
  };
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [approvals, setApprovals] = useState(INITIAL_APPROVALS);
  const [mentorshipRegs, setMentorshipRegs] = useState(INITIAL_MENTORSHIP_REGS);
  const [activities, setActivities] = useState(INITIAL_TEAM_ACTIVITIES);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  const [createModal, setCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [mobileNumberType, setMobileNumberType] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [createError, setCreateError] = useState('');
  const [eduLevel, setEduLevel] = useState('12th');
  const [course, setCourse] = useState(STAGE_COURSES['12th'][0]);
  const [community, setCommunity] = useState('BC');
  const [referredBy, setReferredBy] = useState('Admin (Direct)');

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sidebarOpen) {
        setSidebarOpen(false);
        return true;
      }
      if (createModal) {
        setCreateModal(false);
        return true;
      }
      if (handleBack()) {
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [sidebarOpen, createModal, tab, navHistory]);

  const handleUpdateBookingStatus = (id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  const handleUpdateApproval = (id, status) => {
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const handleUpdateMentorship = (id, status) => {
    setMentorshipRegs((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  };

  const handleUpdateActivity = (id, status) => {
    setActivities((prev) => prev.map((act) => (act.id === id ? { ...act, status } : act)));
  };

  const handleVerifyReview = (id) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Verified' } : r)));
  };

  const handleRemoveReview = (id) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const handleCreateStudent = () => {
    setCreateError('');
    if (!name.trim() || !email.trim()) {
      setCreateError('Student name and email are required.');
      return;
    }
    const mobileCheck = validateStudentMobile(mobileNumber, mobileNumberType);
    if (!mobileCheck.valid) {
      setCreateError(mobileCheck.error);
      return;
    }
    const studentId = generateUniqueStudentId(students);
    setStudents((prev) => [
      {
        studentId,
        name: name.trim(),
        email: email.trim(),
        mobileNumber: mobileCheck.normalized,
        mobileNumberType,
        educationLevel: eduLevel,
        course,
        community,
        referredBy,
      },
      ...prev,
    ]);
    setName('');
    setMobileNumber('');
    setMobileNumberType('STUDENT');
    setEmail('');
    setCreateError('');
    setCreateModal(false);
  };

  const totalLeads = INITIAL_MENTORS.reduce((s, m) => s + m.leads, 0);
  const totalAdmissions = INITIAL_MENTORS.reduce((s, m) => s + m.admissions, 0);
  const proCourseItems = activities.filter((a) => a.category === 'procourses');
  const eventItems = activities.filter((a) => a.category === 'events');
  const jobItems = activities.filter((a) => a.category === 'jobs');
  const hostelItems = activities.filter((a) => a.category === 'hostelvisits');

  const tabs = [
    { id: 'overview', label: t('tabOverview'), icon: 'stats-chart' },
    { id: 'bookings', label: t('tabBookings'), icon: 'calendar' },
    { id: 'students', label: t('tabStudents'), icon: 'people' },
    { id: 'approvals', label: t('tabApprovals'), icon: 'shield-checkmark' },
  ];

  const sidebarItems = [
    { id: 'overview', label: t('tabOverview'), icon: 'speedometer-outline', kind: 'tab' },
    { id: 'team', label: 'Counselling team', icon: 'person-circle-outline', kind: 'tab' },
    { id: 'agents', label: 'Mentors', icon: 'git-network-outline', kind: 'tab' },
    { id: 'students', label: 'Students by group', icon: 'people-outline', kind: 'tab' },
    { id: 'bookings', label: 'Session bookings', icon: 'calendar-outline', kind: 'tab' },
    { id: 'mentorship', label: 'Mentorship batches', icon: 'school-outline', kind: 'tab' },
    { id: 'procourses', label: 'Pro courses', icon: 'code-slash-outline', kind: 'tab' },
    { id: 'events', label: 'Events & workshops', icon: 'pulse-outline', kind: 'tab' },
    { id: 'jobs', label: 'Job applications', icon: 'briefcase-outline', kind: 'tab' },
    { id: 'hostelvisits', label: 'Hostel visits', icon: 'business-outline', kind: 'tab' },
    { id: 'mockmarks', label: 'Practice mock marks', icon: 'ribbon-outline', kind: 'tab' },
    { id: 'shortlisted', label: 'Shortlisted colleges', icon: 'bookmark-outline', kind: 'tab' },
    { id: 'reviews', label: 'College reviews', icon: 'chatbox-ellipses-outline', kind: 'tab' },
    ...(user?.role === 'admin'
      ? [{ id: 'create-student', label: t('createStudentTitle'), icon: 'person-add-outline', kind: 'create' }]
      : []),
  ];

  const teamTabLabels = {
    overview: t('tabOverview'),
    team: 'Counselling team',
    agents: 'Mentors',
    students: 'Students by group',
    bookings: 'Session bookings',
    mentorship: 'Mentorship batches',
    procourses: 'Pro courses',
    events: 'Events & workshops',
    jobs: 'Job applications',
    hostelvisits: 'Hostel visits',
    mockmarks: 'Practice mock marks',
    shortlisted: 'Shortlisted colleges',
    reviews: 'College reviews',
    approvals: t('tabApprovals'),
  };

  const crumbs =
    tab === 'overview'
      ? [{ label: t('tabOverview') }]
      : [
          { label: t('tabOverview'), onPress: () => setTab('overview') },
          { label: teamTabLabels[tab] || tab },
        ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppHeader
        eyebrow={
          user?.role === 'admin'
            ? t('adminConsole')
            : user?.isMentor
              ? `MENTOR · ${user.mentorId}`
              : t('mentorCounsellor')
        }
        title={user?.name || t('teamPortal')}
        onSignOut={onSignOut}
        onOpenMenu={() => setSidebarOpen(true)}
      />

      <View style={styles.contentShell}>
        <BreadcrumbBar crumbs={crumbs} onBack={handleBack} />
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          showsVerticalScrollIndicator={false}
          onScrollBeginDrag={handleScrollStart}
          onMomentumScrollBegin={handleScrollStart}
          onScrollEndDrag={handleScrollStop}
          onMomentumScrollEnd={handleScrollStop}
        >
          {tab === 'overview' && (
            <TeamOverviewScreen
              user={user}
              studentsCount={students.length}
              teamCount={TEAM_MEMBERS.length + INITIAL_MENTORS.length}
              totalLeads={totalLeads}
              totalAdmissions={totalAdmissions}
              bookingsCount={bookings.length}
              counts={{
                team: TEAM_MEMBERS.length,
                agents: INITIAL_MENTORS.length,
                mentorship: mentorshipRegs.length,
                procourses: proCourseItems.length,
                events: eventItems.length,
                jobs: jobItems.length,
                hostelvisits: hostelItems.length,
                mockmarks: INITIAL_MOCK_SCORES.length,
                shortlisted: INITIAL_SHORTLISTED.length,
                reviews: reviews.length,
              }}
              onOpenTab={navigateTo}
              onOpenCreateStudent={() => setCreateModal(true)}
            />
          )}
          {tab === 'team' && <TeamCounsellingScreen bookings={bookings} />}
          {tab === 'agents' && <TeamMentorsScreen students={students} />}
          {tab === 'bookings' && (
            <TeamBookingsScreen bookings={bookings} onUpdateStatus={handleUpdateBookingStatus} />
          )}
          {tab === 'students' && (
            <TeamStudentsScreen
              students={students}
              isAdmin={user?.role === 'admin'}
              onOpenCreateStudent={() => setCreateModal(true)}
            />
          )}
          {tab === 'mentorship' && (
            <TeamMentorshipScreen items={mentorshipRegs} onUpdateStatus={handleUpdateMentorship} />
          )}
          {tab === 'procourses' && (
            <TeamProCoursesScreen items={proCourseItems} onUpdateStatus={handleUpdateActivity} />
          )}
          {tab === 'events' && (
            <TeamEventsScreen items={eventItems} onUpdateStatus={handleUpdateActivity} />
          )}
          {tab === 'jobs' && (
            <TeamJobsScreen items={jobItems} onUpdateStatus={handleUpdateActivity} />
          )}
          {tab === 'hostelvisits' && (
            <TeamHostelVisitsScreen items={hostelItems} onUpdateStatus={handleUpdateActivity} />
          )}
          {tab === 'mockmarks' && <TeamMockMarksScreen />}
          {tab === 'shortlisted' && <TeamShortlistedScreen />}
          {tab === 'reviews' && (
            <TeamReviewsScreen
              reviews={reviews}
              onVerify={handleVerifyReview}
              onRemove={handleRemoveReview}
            />
          )}
          {tab === 'approvals' && (
            <TeamApprovalsScreen approvals={approvals} onUpdateApproval={handleUpdateApproval} />
          )}
        </ScrollView>

        <BottomTabBar tabs={tabs} activeTab={tab} visible={!isScrolling} onSelect={navigateTo} />
        <FloatingAiButton user={user} />
      </View>

      <SidebarDrawer
        visible={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        roleLabel={user?.role === 'admin' ? t('adminConsole') : t('mentorCounsellor')}
        items={sidebarItems}
        activeId={tab}
        onSelect={(item) => {
          if (item.kind === 'create') {
            setCreateModal(true);
          } else {
            navigateTo(item.id);
          }
        }}
        onSignOut={onSignOut}
      />

      <Modal visible={createModal} transparent animationType="slide" onRequestClose={() => setCreateModal(false)}>
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{t('createStudentTitle')}</Text>
              {createError ? (
                <Text style={{ color: COLORS.redText, fontSize: 12, fontWeight: '700', marginBottom: 8 }}>
                  {createError}
                </Text>
              ) : null}
              <Text style={styles.modalLabel}>{t('fullName')}</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Student name"
                placeholderTextColor={COLORS.textLight}
                style={styles.input}
              />
              <Text style={styles.modalLabel}>Mobile Number *</Text>
              <TextInput
                value={mobileNumber}
                onChangeText={setMobileNumber}
                placeholder="10-digit Indian mobile number"
                placeholderTextColor={COLORS.textLight}
                keyboardType="phone-pad"
                maxLength={14}
                style={styles.input}
              />
              <SelectField
                label="Mobile Number Type *"
                value={mobileNumberType}
                options={MOBILE_NUMBER_TYPES}
                icon="people-outline"
                onSelect={(val) => setMobileNumberType(val || 'STUDENT')}
              />
              <Text style={styles.modalLabel}>{t('email')}</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="student@vetri360.in"
                placeholderTextColor={COLORS.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />

              <SelectField
                label={t('completedEdu')}
                value={eduLevel}
                options={EDUCATION_LEVELS}
                icon="school-outline"
                onSelect={(val) => {
                  setEduLevel(val);
                  const opts = STAGE_COURSES[val] || [];
                  if (opts.length > 0) setCourse(opts[0]);
                }}
              />

              <SelectField
                label={t('interestedCourse')}
                value={course}
                options={STAGE_COURSES[eduLevel] || []}
                icon="book-outline"
                onSelect={setCourse}
              />

              <SelectField
                label={t('community')}
                value={community}
                options={['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST']}
                onSelect={setCommunity}
              />

              <SelectField
                label="Under Admin / Mentor"
                value={referredBy}
                options={[
                  'Admin (Direct)',
                  ...INITIAL_MENTORS.map((m) => ({
                    value: `${m.name} / ${m.id}`,
                    label: `${m.name} (${m.id})`,
                  })),
                ]}
                icon="git-network-outline"
                onSelect={setReferredBy}
              />

              <View style={styles.modalActions}>
                <Pressable onPress={() => setCreateModal(false)} style={styles.cancelBtn}>
                  <Text style={styles.cancelText}>{t('cancel')}</Text>
                </Pressable>
                <Pressable onPress={handleCreateStudent} style={styles.confirmBtn}>
                  <Text style={styles.confirmText}>{t('createStudentBtn')}</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.brand950 },
  contentShell: { flex: 1, backgroundColor: COLORS.bg },
  scrollBody: { padding: 16, paddingBottom: 92 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.55)', justifyContent: 'flex-end' },
  modalScroll: { flexGrow: 1, justifyContent: 'flex-end' },
  modalCard: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22, gap: 8, minHeight: '78%' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.brand950, marginBottom: 4 },
  modalLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginTop: 4 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: COLORS.text, backgroundColor: COLORS.bg },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brand50, borderColor: COLORS.brand800 },
  chipText: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  chipTextActive: { color: COLORS.brand900, fontWeight: '700' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  cancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  confirmBtn: { flex: 2, paddingVertical: 12, borderRadius: 12, backgroundColor: COLORS.accent500, alignItems: 'center' },
  confirmText: { fontSize: 13, fontWeight: '800', color: COLORS.white },
});
