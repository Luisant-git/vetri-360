import { useEffect, useState } from 'react';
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
import { COLORS } from '../../theme/colors';
import {
  EDUCATION_LEVELS,
  INITIAL_APPROVALS,
  INITIAL_BOOKINGS,
  INITIAL_STUDENTS,
  STAGE_COURSES,
} from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';
import TeamOverviewScreen from './TeamOverviewScreen';
import TeamBookingsScreen from './TeamBookingsScreen';
import TeamStudentsScreen from './TeamStudentsScreen';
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [approvals, setApprovals] = useState(INITIAL_APPROVALS);

  const [createModal, setCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [eduLevel, setEduLevel] = useState('12th');
  const [course, setCourse] = useState(STAGE_COURSES['12th'][0]);
  const [community, setCommunity] = useState('BC');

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
      if (tab !== 'overview') {
        setTab('overview');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [sidebarOpen, createModal, tab]);

  const handleUpdateBookingStatus = (id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  const handleUpdateApproval = (id, status) => {
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const handleCreateStudent = () => {
    if (!name.trim() || !email.trim()) return;
    setStudents((prev) => [
      {
        name: name.trim(),
        email: email.trim(),
        educationLevel: eduLevel,
        course,
        community,
        referredBy: user?.role === 'admin' ? 'Admin (Direct)' : `${user?.name || 'Team'} (Direct)`,
      },
      ...prev,
    ]);
    setName('');
    setEmail('');
    setCreateModal(false);
  };

  const pendingBookingsCount = bookings.filter((b) => b.status === 'Pending').length;
  const pendingApprovalsCount = approvals.filter((a) => a.status === 'Pending').length;

  const tabs = [
    { id: 'overview', label: t('tabOverview'), icon: 'speedometer' },
    { id: 'bookings', label: t('tabBookings'), icon: 'calendar' },
    { id: 'students', label: t('tabStudents'), icon: 'people' },
    { id: 'approvals', label: t('tabApprovals'), icon: 'checkmark-circle' },
  ];

  const sidebarItems = [
    { id: 'overview', label: t('tabOverview'), icon: 'speedometer-outline', kind: 'tab' },
    { id: 'bookings', label: t('tabBookings'), icon: 'calendar-outline', kind: 'tab' },
    { id: 'students', label: t('tabStudents'), icon: 'people-outline', kind: 'tab' },
    { id: 'approvals', label: t('tabApprovals'), icon: 'checkmark-circle-outline', kind: 'tab' },
    { id: 'create-student', label: t('createStudentTitle'), icon: 'person-add-outline', kind: 'create' },
  ];

  const teamTabLabels = {
    overview: t('tabOverview'),
    bookings: t('tabBookings'),
    students: t('tabStudents'),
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
        eyebrow={user?.role === 'admin' ? t('adminConsole') : t('mentorCounsellor')}
        title={user?.name || t('teamPortal')}
        onSignOut={onSignOut}
        onOpenMenu={() => setSidebarOpen(true)}
      />

      <View style={styles.contentShell}>
        <BreadcrumbBar crumbs={crumbs} onBack={() => setTab('overview')} />
        <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
          {tab === 'overview' && (
            <TeamOverviewScreen
              user={user}
              studentsCount={students.length}
              pendingBookingsCount={pendingBookingsCount}
              pendingApprovalsCount={pendingApprovalsCount}
              onOpenTab={setTab}
              onOpenCreateStudent={() => setCreateModal(true)}
            />
          )}
          {tab === 'bookings' && (
            <TeamBookingsScreen bookings={bookings} onUpdateStatus={handleUpdateBookingStatus} />
          )}
          {tab === 'students' && (
            <TeamStudentsScreen students={students} onOpenCreateStudent={() => setCreateModal(true)} />
          )}
          {tab === 'approvals' && (
            <TeamApprovalsScreen approvals={approvals} onUpdateApproval={handleUpdateApproval} />
          )}
        </ScrollView>

        <BottomTabBar tabs={tabs} activeTab={tab} onSelect={setTab} />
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
            setTab(item.id);
          }
        }}
        onSignOut={onSignOut}
      />

      <Modal visible={createModal} transparent animationType="slide" onRequestClose={() => setCreateModal(false)}>
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{t('createStudentTitle')}</Text>
              <Text style={styles.modalLabel}>{t('fullName')}</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Student name"
                placeholderTextColor={COLORS.textLight}
                style={styles.input}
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
  scrollBody: { padding: 16, paddingBottom: 32 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.55)', justifyContent: 'flex-end' },
  modalScroll: { flexGrow: 1, justifyContent: 'flex-end' },
  modalCard: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 8 },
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
