import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../../theme/colors';
import {
  EDUCATION_LEVELS,
  FOR_YOU_COURSES,
  SCHOLARSHIPS,
  STAGE_COURSES,
} from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';
import SelectField from '../../components/SelectModal';

const COMMUNITIES = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'];
const GENDERS = ['Male', 'Female', 'Others'];

function getTimeGreeting(t) {
  const hour = new Date().getHours();
  if (hour < 12) return t('goodMorning');
  if (hour < 17) return t('goodAfternoon');
  return t('goodEvening');
}

function formatDate(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatTime(d) {
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
}

export default function HomeScreen({
  user,
  onUpdateUser,
  shortlistCount,
  bookingsCount,
  onNavigateTab,
  onOpenExplore,
  onOpenBooking,
}) {
  const { t } = useLanguage();
  const [editOpen, setEditOpen] = useState(false);
  const [draftEdu, setDraftEdu] = useState(user?.educationLevel || '12th');
  const [draftCourse, setDraftCourse] = useState(user?.course || STAGE_COURSES['12th'][0]);
  const [draftCommunity, setDraftCommunity] = useState(user?.community || '');
  const [draftGender, setDraftGender] = useState(user?.gender || '');
  const [draftDob, setDraftDob] = useState(user?.dob || '');
  const [draftBirthTime, setDraftBirthTime] = useState(user?.birthTime || '');
  const [draftBirthPlace, setDraftBirthPlace] = useState(user?.birthPlace || '');
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const eduLabel =
    EDUCATION_LEVELS.find((l) => l.value === user?.educationLevel)?.label ||
    'Completed 12th';
  const isPre12th = ['10th', '11th'].includes(user?.educationLevel);
  const studentName = user?.name || t('student');

  const openEditModal = () => {
    const level = user?.educationLevel || '12th';
    setDraftEdu(level);
    setDraftCourse(user?.course || STAGE_COURSES[level]?.[0] || '');
    setDraftCommunity(user?.community || '');
    setDraftGender(user?.gender || '');
    setDraftDob(user?.dob || '');
    setDraftBirthTime(user?.birthTime || '');
    setDraftBirthPlace(user?.birthPlace || '');
    setEditOpen(true);
  };

  const handleSaveDetails = () => {
    onUpdateUser?.({
      ...(user || {}),
      educationLevel: draftEdu,
      course: draftCourse,
      community: draftCommunity,
      gender: draftGender,
      dob: draftDob,
      birthTime: draftBirthTime,
      birthPlace: draftBirthPlace.trim(),
    });
    setEditOpen(false);
  };

  const actions = [
    {
      title: t('askVetriAi'),
      sub: t('askVetriAiSub'),
      icon: 'chatbubble-ellipses-outline',
      bg: '#eef2ff',
      color: '#4338ca',
      onPress: () => onNavigateTab('ai-chat'),
    },
    {
      title: t('astroGuidance'),
      sub: t('astroGuidanceSub'),
      icon: 'planet-outline',
      bg: '#fef3c7',
      color: '#b45309',
      onPress: () => onOpenExplore('astrology'),
    },
    {
      title: isPre12th ? t('pre12thGuide') : t('myAdmissionJourney'),
      sub: t('journeySub'),
      icon: 'compass-outline',
      bg: '#ecfdf5',
      color: '#047857',
      onPress: () => onNavigateTab('journey'),
    },
    {
      title: t('proCoursesJobs'),
      sub: t('proCoursesJobsSub'),
      icon: 'briefcase-outline',
      bg: '#fff7ed',
      color: '#c2410c',
      onPress: () => onOpenExplore('courses'),
    },
    {
      title: t('mockCampusLife'),
      sub: t('mockCampusLifeSub'),
      icon: 'school-outline',
      bg: '#f5f3ff',
      color: '#6d28d9',
      onPress: () => onOpenExplore('campus'),
    },
    {
      title: t('bookSessionTitle'),
      sub: t('bookSessionSub'),
      icon: 'calendar-outline',
      bg: '#fef2f2',
      color: '#b91c1c',
      onPress: onOpenBooking,
    },
  ];

  return (
    <View>
      {/* Welcome & Student Details Banner (matches web StudentDashboardPage) */}
      <View style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroGreeting}>
              {getTimeGreeting(t)}, {studentName}
            </Text>
            <Text style={styles.heroSub}>{t('careerWorkspace')}</Text>
          </View>
          <Pressable onPress={() => onNavigateTab('for-you')} style={styles.searchPill}>
            <Ionicons name="search-outline" size={14} color={COLORS.white} />
            <Text style={styles.searchPillText}>{t('search')}</Text>
          </Pressable>
        </View>

        <View style={styles.bannerDivider} />

        <View style={styles.pillRow}>
          <View style={styles.accentPill}>
            <Text style={styles.accentPillText}>{eduLabel}</Text>
          </View>
          {user?.course ? (
            <View style={styles.glassPill}>
              <Text style={styles.glassPillText}>
                {t('interestedPrefix', { course: user.course })}
              </Text>
            </View>
          ) : null}
          {user?.community ? (
            <View style={styles.glassPill}>
              <Text style={styles.glassPillText}>{user.community}</Text>
            </View>
          ) : null}
          {user?.gender ? (
            <View style={styles.glassPill}>
              <Text style={styles.glassPillText}>{user.gender}</Text>
            </View>
          ) : null}
          {user?.dob ? (
            <View style={styles.glassPill}>
              <Text style={styles.glassPillText}>
                DOB: {user.dob}
                {user.birthPlace ? ` · ${user.birthPlace}` : ''}
              </Text>
            </View>
          ) : null}
        </View>

        <Pressable onPress={openEditModal} style={styles.editDetailsLink}>
          <Ionicons name="create-outline" size={15} color="#fed7aa" />
          <Text style={styles.editDetailsText}>{t('editDetails')}</Text>
        </Pressable>
      </View>

      <View style={styles.kpiGrid}>
        {[
          { label: t('courses'), value: String(FOR_YOU_COURSES.length), color: COLORS.brand900 },
          { label: t('scholarships'), value: String(SCHOLARSHIPS.length), color: COLORS.accent600 },
          { label: t('shortlisted'), value: String(shortlistCount), color: COLORS.emeraldText },
          { label: t('bookings'), value: String(bookingsCount), color: COLORS.brand800 },
        ].map((k) => (
          <View key={k.label} style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{k.label}</Text>
            <Text style={[styles.kpiVal, { color: k.color }]}>{k.value}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>{t('quickAccess')}</Text>
      <View style={styles.actionGrid}>
        {actions.map((a) => (
          <Pressable key={a.title} onPress={a.onPress} style={styles.actionCard}>
            <View style={[styles.actionIconWrap, { backgroundColor: a.bg }]}>
              <Ionicons name={a.icon} size={20} color={a.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>{a.title}</Text>
              <Text style={styles.actionSub}>{a.sub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
          </Pressable>
        ))}
      </View>

      {/* Edit Student Details Modal */}
      <Modal
        visible={editOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setEditOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('editDetails')}</Text>
                <Pressable onPress={() => setEditOpen(false)} style={styles.modalCloseBtn}>
                  <Ionicons name="close" size={20} color={COLORS.textMuted} />
                </Pressable>
              </View>

              <SelectField
                label={`${t('completedEdu')} *`}
                value={draftEdu}
                options={EDUCATION_LEVELS}
                placeholder="Select completed level…"
                icon="school-outline"
                onSelect={(val) => {
                  setDraftEdu(val);
                  setDraftCourse(STAGE_COURSES[val]?.[0] || '');
                }}
              />

              <SelectField
                label={t('interestedCourse')}
                value={draftCourse}
                options={STAGE_COURSES[draftEdu] || []}
                placeholder="Select interested course…"
                icon="book-outline"
                onSelect={setDraftCourse}
              />

              <View style={styles.twoColRow}>
                <View style={{ flex: 1 }}>
                  <SelectField
                    label={t('community')}
                    value={draftCommunity}
                    options={COMMUNITIES}
                    placeholder="Select…"
                    onSelect={setDraftCommunity}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <SelectField
                    label={t('gender')}
                    value={draftGender}
                    options={GENDERS}
                    placeholder="Select…"
                    onSelect={setDraftGender}
                  />
                </View>
              </View>

              <View style={styles.twoColRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>{t('dob')}</Text>
                  <Pressable onPress={() => setShowDobPicker(true)} style={styles.pickerBtn}>
                    <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
                    <Text style={[styles.pickerText, !draftDob && styles.pickerPlaceholder]}>
                      {draftDob || 'DD/MM/YYYY'}
                    </Text>
                  </Pressable>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>{t('birthTime')}</Text>
                  <Pressable onPress={() => setShowTimePicker(true)} style={styles.pickerBtn}>
                    <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
                    <Text style={[styles.pickerText, !draftBirthTime && styles.pickerPlaceholder]}>
                      {draftBirthTime || 'HH:MM AM'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <Text style={styles.fieldLabel}>{t('birthPlace')}</Text>
              <View style={styles.inputBox}>
                <Ionicons name="location-outline" size={17} color={COLORS.textLight} />
                <TextInput
                  value={draftBirthPlace}
                  onChangeText={setDraftBirthPlace}
                  placeholder="e.g. Perambalur"
                  placeholderTextColor={COLORS.textLight}
                  style={styles.inputField}
                />
              </View>

              <View style={styles.modalActions}>
                <Pressable onPress={() => setEditOpen(false)} style={styles.cancelBtn}>
                  <Text style={styles.cancelText}>{t('cancel')}</Text>
                </Pressable>
                <Pressable onPress={handleSaveDetails} style={styles.saveBtn}>
                  <Text style={styles.saveText}>{t('saveChanges')}</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {showDobPicker && (
        <DateTimePicker
          value={new Date(2008, 4, 14)}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowDobPicker(false);
            if (event.type === 'set' && selectedDate) {
              setDraftDob(formatDate(selectedDate));
            }
          }}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={new Date(2008, 4, 14, 8, 30)}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (event.type === 'set' && selectedTime) {
              setDraftBirthTime(formatTime(selectedTime));
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.brand900,
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    ...COLORS.cardShadow,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroGreeting: { fontSize: 19, fontWeight: '800', color: COLORS.white },
  heroSub: { fontSize: 12, color: '#c7d2fe', marginTop: 3 },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  searchPillText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
  bannerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginTop: 14,
    marginBottom: 12,
  },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  accentPill: {
    backgroundColor: COLORS.accent500,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  accentPillText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  glassPill: {
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  glassPillText: { color: COLORS.brand100, fontSize: 11, fontWeight: '600' },
  editDetailsLink: {
    marginTop: 12,
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
  },
  editDetailsText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#fed7aa',
    textDecorationLine: 'underline',
  },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  kpiCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  kpiLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  kpiVal: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.brand950, marginBottom: 10 },
  actionGrid: { gap: 10 },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  actionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  actionSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.55)', justifyContent: 'flex-end' },
  modalScroll: { flexGrow: 1, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 28,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.brand950 },
  modalCloseBtn: { padding: 4 },
  twoColRow: { flexDirection: 'row', gap: 10 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginTop: 12, marginBottom: 6 },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  pickerText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  pickerPlaceholder: { color: COLORS.textLight, fontWeight: '500' },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputField: { flex: 1, fontSize: 13.5, color: COLORS.text, padding: 0 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  cancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelText: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  saveBtn: { flex: 2, paddingVertical: 12, borderRadius: 12, backgroundColor: COLORS.accent500, alignItems: 'center' },
  saveText: { fontSize: 13, fontWeight: '800', color: COLORS.white },
});
