import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import AppHeader from '../../components/AppHeader';
import BottomTabBar from '../../components/BottomTabBar';
import BreadcrumbBar from '../../components/BreadcrumbBar';
import SidebarDrawer from '../../components/SidebarDrawer';
import SelectField from '../../components/SelectModal';
import FloatingAiButton from '../../components/FloatingAiButton';
import { COLORS } from '../../theme/colors';
import { INITIAL_BOOKINGS } from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';
import HomeScreen from './HomeScreen';
import ForYouScreen from './ForYouScreen';
import AiChatScreen from './AiChatScreen';
import JourneyScreen from './JourneyScreen';
import ExploreScreen from './ExploreScreen';

const TABS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'for-you', label: 'For You', icon: 'compass' },
  { id: 'ai-chat', label: 'Vetri AI', icon: 'sparkles' },
  { id: 'journey', label: 'Journey', icon: 'map' },
  { id: 'explore', label: 'More', icon: 'grid' },
];

export default function StudentApp({ user, onUpdateUser, onSignOut }) {
  const { lang, t } = useLanguage();
  const [tab, setTab] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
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

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  const [explorePage, setExplorePage] = useState(null);
  const [navHistory, setNavHistory] = useState([]);

  const navigateTo = (nextTab, nextExplorePage = null) => {
    if (nextTab === tab && nextExplorePage === explorePage) return;
    setNavHistory((prev) => [...prev, { tab, explorePage }]);
    setExplorePage(nextExplorePage);
    setTab(nextTab);
  };

  const handleBreadcrumbBack = () => {
    if (navHistory.length > 0) {
      const prevEntry = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setExplorePage(prevEntry.explorePage ?? null);
      setTab(prevEntry.tab);
      return true;
    }
    if (tab === 'explore' && explorePage) {
      setExplorePage(null);
      return true;
    }
    if (tab !== 'home') {
      setTab('home');
      return true;
    }
    return false;
  };
  const [shortlist, setShortlist] = useState(['TNEA (Marks-based)']);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [bookModal, setBookModal] = useState(false);
  const [sessionType, setSessionType] = useState('1-on-1 Career Counselling');
  const [dateInput, setDateInput] = useState('20/12/2026');
  const [showBookDatePicker, setShowBookDatePicker] = useState(false);
  const [timeSlot, setTimeSlot] = useState('10:30 AM');
  const [mode, setMode] = useState('Video Call');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sidebarOpen) {
        setSidebarOpen(false);
        return true;
      }
      if (bookModal) {
        setBookModal(false);
        return true;
      }
      if (handleBreadcrumbBack()) {
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [sidebarOpen, bookModal, tab, explorePage, navHistory]);

  const toggleShortlist = (name) => {
    setShortlist((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const openExplore = (pageId) => {
    navigateTo('explore', pageId);
  };

  const handleBookSession = () => {
    if (!sessionType.trim() || !dateInput.trim()) return;
    setBookings((prev) => [
      {
        id: `bk-${Date.now()}`,
        studentName: user?.name || 'Student',
        sessionType: sessionType.trim(),
        date: dateInput.trim(),
        timeSlot,
        mode,
        phone: phone.trim(),
        notes: notes.trim(),
        status: 'Pending',
      },
      ...prev,
    ]);
    setPhone('');
    setNotes('');
    setBookModal(false);
  };

  const tabs = [
    { id: 'home', label: t('tabHome'), icon: 'home' },
    { id: 'for-you', label: t('tabForYou'), icon: 'school' },
    { id: 'journey', label: t('tabJourney'), icon: 'rocket' },
    { id: 'explore', label: t('tabMore'), icon: 'layers' },
  ];

  const sidebarItems = [
    { id: 'home', label: lang === 'ta' ? 'டாஷ்போர்டு' : 'Dashboard', icon: 'grid-outline', kind: 'tab' },
    { id: 'for-you', label: lang === 'ta' ? 'உங்களுக்கானவை' : 'For you (my group)', icon: 'school-outline', kind: 'tab' },
    { id: 'ai-chat', label: lang === 'ta' ? 'Vetri360 AI' : 'Ask Vetri360 AI', icon: 'chatbubble-ellipses-outline', kind: 'tab' },
    { id: 'astrology', label: lang === 'ta' ? 'ஜோதிட வழிகாட்டல்' : 'Astrological guidance', icon: 'planet-outline', kind: 'explore' },
    { id: 'journey', label: lang === 'ta' ? 'என் சேர்க்கை பயணம்' : 'My admission journey', icon: 'compass-outline', kind: 'tab' },
    { id: 'mentorship', label: lang === 'ta' ? 'தொழில் வழிகாட்டுதல்' : 'Career mentorship', icon: 'people-outline', kind: 'explore' },
    { id: 'campus', label: lang === 'ta' ? 'பயிற்சி & கல்லூரி வாழ்க்கை' : 'Practice & campus life', icon: 'trophy-outline', kind: 'explore' },
    { id: 'funding', label: lang === 'ta' ? 'உதவித்தொகை & தேர்வுகள்' : 'Scholarships & exams', icon: 'ribbon-outline', kind: 'explore' },
    { id: 'courses', label: lang === 'ta' ? 'திறன் படிப்புகள் & நிகழ்வுகள்' : 'Pro courses & events', icon: 'code-slash-outline', kind: 'explore' },
    { id: 'jobs', label: lang === 'ta' ? 'பயிற்சி & வேலைவாய்ப்பு' : 'Internships & jobs', icon: 'briefcase-outline', kind: 'explore' },
    { id: 'book', label: lang === 'ta' ? 'ஆலோசனை முன்பதிவு' : 'Book a session', icon: 'calendar-outline', kind: 'book' },
  ];

  const activeSidebarId = tab === 'explore' && explorePage ? explorePage : tab;

  const exploreLabels = {
    astrology: t('expAstro'),
    courses: t('expCourses'),
    jobs: t('jobs'),
    campus: t('expCampus'),
    mentorship: t('expMentorship'),
    funding: t('expFunding'),
    fees: t('expFees'),
  };

  const tabLabels = {
    home: t('tabHome'),
    'for-you': t('tabForYou'),
    'ai-chat': t('tabAi'),
    journey: t('tabJourney'),
    explore: t('tabMore'),
  };

  const crumbs =
    tab === 'home'
      ? [{ label: t('tabHome') }]
      : tab === 'explore' && explorePage
        ? [
            { label: t('tabHome'), onPress: () => navigateTo('home', null) },
            { label: t('tabMore'), onPress: () => navigateTo('explore', null) },
            { label: exploreLabels[explorePage] || explorePage },
          ]
        : [
            { label: t('tabHome'), onPress: () => navigateTo('home', null) },
            { label: tabLabels[tab] || tab },
          ];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <AppHeader
        eyebrow={t('studentPortal')}
        title={user?.name ? t('hiUser', { name: user.name }) : t('studentTitle')}
        onSignOut={onSignOut}
        onOpenMenu={() => setSidebarOpen(true)}
      />

      <View style={styles.contentShell}>
        <BreadcrumbBar crumbs={crumbs} onBack={handleBreadcrumbBack} />
        {tab === 'ai-chat' ? (
          <View style={styles.flexBody}>
            <AiChatScreen user={user} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollBody}
            showsVerticalScrollIndicator={false}
            onScrollBeginDrag={handleScrollStart}
            onMomentumScrollBegin={handleScrollStart}
            onScrollEndDrag={handleScrollStop}
            onMomentumScrollEnd={handleScrollStop}
          >
            {tab === 'home' && (
              <HomeScreen
                user={user}
                onUpdateUser={onUpdateUser}
                shortlistCount={shortlist.length}
                bookingsCount={bookings.length}
                onNavigateTab={(next) => navigateTo(next, null)}
                onOpenExplore={openExplore}
                onOpenBooking={() => setBookModal(true)}
              />
            )}
            {tab === 'for-you' && (
              <ForYouScreen user={user} onUpdateUser={onUpdateUser} />
            )}
            {tab === 'journey' && (
              <JourneyScreen
                user={user}
                shortlist={shortlist}
                onToggleShortlist={toggleShortlist}
                bookings={bookings}
                onOpenBooking={() => setBookModal(true)}
              />
            )}
            {tab === 'explore' && (
              <ExploreScreen
                user={user}
                explorePage={explorePage}
                onSelectPage={(pageId) => navigateTo('explore', pageId)}
                onOpenBooking={() => setBookModal(true)}
              />
            )}
          </ScrollView>
        )}

        <BottomTabBar
          tabs={tabs}
          activeTab={tab}
          visible={!keyboardOpen && !isScrolling}
          onSelect={(next) => navigateTo(next, next === 'explore' ? explorePage : null)}
        />

        <FloatingAiButton
          user={user}
          hidden={tab === 'ai-chat'}
          onOpenFullView={() => navigateTo('ai-chat', null)}
        />
      </View>

      <SidebarDrawer
        visible={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        roleLabel={t('studentPortal')}
        items={sidebarItems}
        activeId={activeSidebarId}
        onSelect={(item) => {
          if (item.kind === 'book') {
            setBookModal(true);
          } else if (item.kind === 'explore') {
            openExplore(item.id);
          } else {
            navigateTo(item.id, null);
          }
        }}
        onSignOut={onSignOut}
      />

      <Modal visible={bookModal} transparent animationType="slide" onRequestClose={() => setBookModal(false)}>
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>{t('bookCounsellingTitle')}</Text>
              <SelectField
                label={t('sessionTopic')}
                value={sessionType}
                options={[
                  '1-on-1 Career Counselling',
                  'TNEA Choice Filling',
                  'NEET / Medical Counselling',
                  '11th Stream & School Guide',
                  'Scholarship & Loan Guidance',
                ]}
                onSelect={setSessionType}
              />

              <Text style={styles.modalLabel}>Phone / WhatsApp *</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                style={styles.input}
                placeholder="10-digit mobile number"
                placeholderTextColor={COLORS.textLight}
                keyboardType="phone-pad"
              />

              <Text style={styles.modalLabel}>{t('preferredDate')}</Text>
              <Pressable onPress={() => setShowBookDatePicker(true)} style={styles.input}>
                <Text style={{ color: COLORS.text, fontWeight: '600' }}>{dateInput}</Text>
              </Pressable>

              <Text style={styles.modalLabel}>{t('timeSlot')}</Text>
              <View style={styles.chipRow}>
                {['10:30 AM', '02:00 PM', '05:30 PM'].map((slot) => (
                  <Pressable key={slot} onPress={() => setTimeSlot(slot)} style={[styles.chip, timeSlot === slot && styles.chipActive]}>
                    <Text style={[styles.chipText, timeSlot === slot && styles.chipTextActive]}>{slot}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.modalLabel}>{t('mode')}</Text>
              <View style={styles.chipRow}>
                {['Video Call', 'Phone Call', 'In-Person (Centre)'].map((m) => (
                  <Pressable key={m} onPress={() => setMode(m)} style={[styles.chip, mode === m && styles.chipActive]}>
                    <Text style={[styles.chipText, mode === m && styles.chipTextActive]}>{m}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.modalLabel}>Notes (Optional)</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                style={styles.input}
                placeholder="Marks, target college, or questions..."
                placeholderTextColor={COLORS.textLight}
              />

              <View style={styles.modalActions}>
                <Pressable onPress={() => setBookModal(false)} style={styles.cancelBtn}>
                  <Text style={styles.cancelText}>{t('cancel')}</Text>
                </Pressable>
                <Pressable onPress={handleBookSession} style={styles.confirmBtn}>
                  <Text style={styles.confirmText}>{t('confirmBooking')}</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {showBookDatePicker && (
        <DateTimePicker
          value={new Date(2026, 11, 20)}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowBookDatePicker(false);
            if (event.type === 'set' && selectedDate) {
              const dd = String(selectedDate.getDate()).padStart(2, '0');
              const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
              setDateInput(`${dd}/${mm}/${selectedDate.getFullYear()}`);
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.brand950 },
  contentShell: { flex: 1, backgroundColor: COLORS.bg },
  flexBody: { flex: 1 },
  scrollBody: { padding: 16, paddingBottom: 92 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.55)', justifyContent: 'flex-end' },
  modalScroll: { flexGrow: 1, justifyContent: 'flex-end' },
  modalCard: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 8 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.brand950, marginBottom: 4 },
  modalLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginTop: 4 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: COLORS.text, backgroundColor: COLORS.bg },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brand50, borderColor: COLORS.brand800 },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  chipTextActive: { color: COLORS.brand900, fontWeight: '700' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  cancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  confirmBtn: { flex: 2, paddingVertical: 12, borderRadius: 12, backgroundColor: COLORS.accent500, alignItems: 'center' },
  confirmText: { fontSize: 13, fontWeight: '800', color: COLORS.white },
});
