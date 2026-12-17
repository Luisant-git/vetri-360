import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import {
  EDUCATION_LEVELS,
  ENTRANCE_EXAMS,
  FOR_YOU_COURSES,
  SCHOLARSHIPS,
  STAGE_COURSES,
} from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';
import SelectField from '../../components/SelectModal';

const GROUP_OPTIONS = {
  '10th': [
    { value: 'bm', label: '11th / integrated – Biology + Maths (PCMB)' },
    { value: 'cs', label: '11th / integrated – Computer Science + Maths' },
    { value: 'ps', label: '11th / integrated – Pure Science (PCB)' },
    { value: 'com', label: '11th / integrated – Commerce' },
    { value: 'arts', label: '11th / integrated – Arts / Humanities' },
  ],
  '11th': [
    { value: 'bm', label: '12th – Biology + Maths (PCMB)' },
    { value: 'cs', label: '12th – Computer Science + Maths' },
    { value: 'com', label: '12th – Commerce' },
    { value: 'arts', label: '12th – Arts / Humanities' },
  ],
  '12th': [
    { value: 'bm', label: 'Biology – Maths (PCMB)' },
    { value: 'cs', label: 'Computer Science – Maths' },
    { value: 'ps', label: 'Pure Science (PCB)' },
    { value: 'com', label: 'Commerce' },
    { value: 'arts', label: 'Arts / Humanities' },
  ],
  Diploma: [
    { value: 'cse', label: 'Computer Engineering / IT' },
    { value: 'mechanical', label: 'Mechanical Engineering' },
    { value: 'eee', label: 'Electrical & Electronics' },
    { value: 'nursing', label: 'Nursing / Allied Health' },
  ],
  UG: [
    { value: 'engineering', label: 'Engineering / Technology' },
    { value: 'medical', label: 'Medical / Allied Health' },
    { value: 'science', label: 'Science' },
    { value: 'commerce', label: 'Commerce / Management' },
  ],
  PG: [
    { value: 'mtech', label: 'M.E / M.Tech' },
    { value: 'mba', label: 'MBA / Management' },
    { value: 'mca', label: 'MCA' },
    { value: 'msc', label: 'M.Sc' },
  ],
};

function inferGroup(user) {
  if (user?.group) return user.group;
  const c = (user?.course || '').toLowerCase();
  if (c.includes('bio') || c.includes('mbbs') || c.includes('nursing')) return 'bm';
  if (c.includes('computer') || c.includes('b.e') || c.includes('b.tech') || c.includes('bca')) return 'cs';
  if (c.includes('com') || c.includes('bba')) return 'com';
  return 'cs';
}

export default function ForYouScreen({ user, onUpdateUser }) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [editingGroup, setEditingGroup] = useState(false);
  const [openStream, setOpenStream] = useState(FOR_YOU_COURSES[0]?.stream || 'Technology');
  const [openScholarship, setOpenScholarship] = useState(null);

  const level = user?.educationLevel || '12th';
  const levelLabel = EDUCATION_LEVELS.find((l) => l.value === level)?.label || 'Completed 12th';
  const stageOptions = GROUP_OPTIONS[level] || GROUP_OPTIONS['12th'];
  const currentGroup = inferGroup(user);
  const groupLabel =
    stageOptions.find((o) => o.value === currentGroup)?.label ||
    user?.course ||
    stageOptions[0]?.label;

  const q = query.trim().toLowerCase();
  const targetCourse = (user?.course || '').toLowerCase();

  const filteredCourses = FOR_YOU_COURSES.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.stream.toLowerCase().includes(q) ||
      c.admission.toLowerCase().includes(q)
  );
  const streams = Array.from(new Set(filteredCourses.map((c) => c.stream)));

  const filteredExams = ENTRANCE_EXAMS.filter(
    (ex) =>
      !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.category.toLowerCase().includes(q) ||
      ex.courses.toLowerCase().includes(q)
  );

  const filteredScholarships = SCHOLARSHIPS.filter(
    (s) => !q || s.name.toLowerCase().includes(q) || s.criteria.toLowerCase().includes(q)
  );

  return (
    <View style={styles.wrap}>
      {/* Personalized Header Card (matches ForYouView.jsx) */}
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="school-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>
            {lang === 'ta' ? 'உங்கள் பிரிவிற்கான பரிந்துரைகள்' : 'PERSONALIZED FOR YOUR GROUP'}
          </Text>
        </View>
        <Text style={styles.headerTitle}>
          {t('tabForYou')} · {groupLabel}
        </Text>
        <Text style={styles.headerSub}>
          {lang === 'ta'
            ? `${levelLabel} பிரிவிற்கு ஏற்ப வடிகட்டப்பட்ட படிப்புகள், தேர்வுகள் & உதவித்தொகைகள்`
            : `Courses, entrance exams and scholarships filtered for ${levelLabel}`}
          {user?.community ? ` (${user.community})` : ''}
          {user?.gender ? ` · ${user.gender}` : ''}
        </Text>

        {editingGroup ? (
          <View style={styles.changeBox}>
            <SelectField
              label={lang === 'ta' ? 'பிரிவைத் தேர்ந்தெடு' : 'Select group / branch'}
              value={currentGroup}
              options={stageOptions}
              onSelect={(nextGroup) => {
                const matchedLabel = stageOptions.find((o) => o.value === nextGroup)?.label;
                onUpdateUser?.({
                  ...(user || {}),
                  group: nextGroup,
                  course: STAGE_COURSES[level]?.[0] || matchedLabel || user?.course,
                });
                setEditingGroup(false);
              }}
            />
            <Pressable onPress={() => setEditingGroup(false)} style={styles.cancelLink}>
              <Text style={styles.cancelLinkText}>{t('cancel')}</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={() => setEditingGroup(true)} style={styles.changeGroupBtn}>
            <Ionicons name="swap-horizontal-outline" size={14} color={COLORS.brand800} />
            <Text style={styles.changeGroupText}>
              {lang === 'ta' ? 'பிரிவை மாற்று' : 'Change group'}
            </Text>
          </Pressable>
        )}
      </View>

      {/* 4 Group KPIs */}
      <View style={styles.kpiGrid}>
        {[
          {
            label: lang === 'ta' ? 'சேரக்கூடிய பட்டங்கள்' : 'Degrees you can join',
            value: filteredCourses.length,
            icon: 'school-outline',
          },
          {
            label: lang === 'ta' ? 'துறைகள்' : 'Streams',
            value: streams.length,
            icon: 'layers-outline',
          },
          {
            label: lang === 'ta' ? 'நுழைவுத் தேர்வுகள்' : 'Entrance exams',
            value: filteredExams.length,
            icon: 'document-text-outline',
          },
          {
            label: lang === 'ta' ? 'உதவித்தொகைகள்' : 'Scholarships for you',
            value: filteredScholarships.length,
            icon: 'ribbon-outline',
          },
        ].map((kpi) => (
          <View key={kpi.label} style={styles.kpiCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.kpiLabel} numberOfLines={1}>{kpi.label}</Text>
              <Ionicons name={kpi.icon} size={15} color={COLORS.accent500} />
            </View>
            <Text style={styles.kpiVal}>{kpi.value}</Text>
          </View>
        ))}
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={`${t('search')} (${t('courses')}, ${t('scholarships')})...`}
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      {/* Streams & Degrees Accordion Card */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          {lang === 'ta' ? 'துறைகள் & பட்டங்கள்' : 'Streams & degrees'}
        </Text>
        <View style={styles.accordionList}>
          {streams.map((stream) => {
            const streamCourses = filteredCourses.filter((c) => c.stream === stream);
            const isOpen = openStream === stream || Boolean(q);
            return (
              <View key={stream} style={styles.accordionBox}>
                <Pressable
                  onPress={() => setOpenStream(isOpen ? '' : stream)}
                  style={styles.accordionHeader}
                >
                  <Text style={styles.accordionTitle}>
                    {stream}{' '}
                    <Text style={styles.accordionCount}>
                      · {streamCourses.length} {t('courses')}
                    </Text>
                  </Text>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={COLORS.textMuted}
                  />
                </Pressable>
                {isOpen && (
                  <View style={styles.accordionBody}>
                    {streamCourses.map((course) => {
                      const isPreferred =
                        targetCourse &&
                        targetCourse.includes(course.name.split(' ')[0].toLowerCase());
                      return (
                        <View key={course.name} style={styles.courseRow}>
                          <View style={styles.courseTitleRow}>
                            <Text style={styles.courseName}>{course.name}</Text>
                            {isPreferred ? (
                              <Text style={styles.targetPill}>
                                {lang === 'ta' ? 'உங்கள் இலக்கு' : 'Your target'}
                              </Text>
                            ) : null}
                          </View>
                          <Text style={styles.courseMeta}>
                            {t('admissionLabel')}: {course.admission} · {t('minMarksLabel')} {course.minPct}+
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Entrance Exams Card */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          {lang === 'ta' ? 'நீங்கள் எழுதக்கூடிய நுழைவுத் தேர்வுகள்' : 'Entrance exams you can write'} ({filteredExams.length})
        </Text>
        {filteredExams.map((ex, idx) => (
          <View key={ex.name} style={[styles.listRow, idx > 0 && styles.listRowBorder]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{ex.name}</Text>
              <Text style={styles.rowSub}>
                {ex.courses} · {ex.schedule}
              </Text>
            </View>
            <Text style={styles.amberBadge}>{ex.fee || ex.schedule}</Text>
          </View>
        ))}
      </View>

      {/* Scholarships Card (expandable on tap) */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          {lang === 'ta' ? 'உங்களுக்கான கல்வி உதவித்தொகைகள்' : 'Scholarships for you'} ({filteredScholarships.length})
        </Text>
        {filteredScholarships.map((s, idx) => {
          const isOpen = openScholarship === s.name;
          return (
            <View key={s.name} style={[styles.scholItem, idx > 0 && styles.listRowBorder]}>
              <Pressable
                onPress={() => setOpenScholarship(isOpen ? null : s.name)}
                style={styles.scholHeaderBtn}
              >
                <View style={{ flex: 1 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.rowTitle, { flex: 1 }]}>{s.name}</Text>
                    <Text style={styles.emeraldBadge}>{s.amount}</Text>
                  </View>
                  <Text style={styles.rowSub}>{s.criteria}</Text>
                  <View style={styles.expandPill}>
                    <Ionicons name="information-circle-outline" size={14} color={COLORS.accent600} />
                    <Text style={styles.expandHintText}>
                      {lang === 'ta' ? 'யார் விண்ணப்பிக்கலாம்' : 'Who can apply'}
                    </Text>
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color={COLORS.accent600}
                    />
                  </View>
                </View>
              </Pressable>

              {isOpen && s.whoCanApply ? (
                <View style={styles.whoBox}>
                  <Text style={styles.whoLine}>
                    <Text style={styles.whoKey}>Course: </Text>{s.whoCanApply.course}
                  </Text>
                  <Text style={styles.whoLine}>
                    <Text style={styles.whoKey}>Community: </Text>{s.whoCanApply.community}
                  </Text>
                  <Text style={styles.whoLine}>
                    <Text style={styles.whoKey}>Gender: </Text>{s.whoCanApply.gender}
                  </Text>
                  <Text style={styles.whoLine}>
                    <Text style={styles.whoKey}>Income limit: </Text>{s.whoCanApply.incomeLimit}
                  </Text>
                  <Text style={styles.whoLine}>
                    <Text style={styles.whoKey}>Other: </Text>{s.whoCanApply.other}
                  </Text>
                  <Text style={styles.whoLine}>
                    <Text style={styles.whoKey}>Department: </Text>{s.whoCanApply.department}
                  </Text>
                  {s.portalUrl ? (
                    <Pressable onPress={() => Linking.openURL(s.portalUrl)} style={styles.applyPortalBtn}>
                      <Text style={styles.applyPortalText}>
                        {lang === 'ta' ? 'விண்ணப்பிக்கவும்' : 'Apply'} · {s.portal}
                      </Text>
                      <Ionicons name="open-outline" size={13} color={COLORS.white} />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  headerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrowText: { fontSize: 10.5, fontWeight: '800', color: COLORS.accent600, letterSpacing: 0.7 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, lineHeight: 17 },
  changeGroupBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  changeGroupText: { fontSize: 12, fontWeight: '800', color: COLORS.brand800 },
  changeBox: { marginTop: 8 },
  cancelLink: { alignSelf: 'flex-end', marginTop: 6 },
  cancelLinkText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  kpiLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, flex: 1 },
  kpiVal: { fontSize: 21, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...COLORS.cardShadow,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text, padding: 0 },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.brand900, marginBottom: 10 },
  accordionList: { gap: 8 },
  accordionBox: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  accordionTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand900 },
  accordionCount: { fontSize: 11.5, fontWeight: '600', color: COLORS.textMuted },
  accordionBody: { backgroundColor: COLORS.white, paddingHorizontal: 13, borderTopWidth: 1, borderTopColor: COLORS.border },
  courseRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  courseTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  courseName: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  targetPill: {
    backgroundColor: COLORS.accent100,
    color: COLORS.accent600,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  courseMeta: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 3 },
  listRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 10 },
  listRowBorder: { borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  rowTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  rowSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2, lineHeight: 16 },
  amberBadge: {
    backgroundColor: COLORS.amberBg,
    color: COLORS.amberText,
    fontSize: 10.5,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  emeraldBadge: {
    backgroundColor: COLORS.emeraldBg,
    color: COLORS.emeraldText,
    fontSize: 10.5,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  scholItem: { paddingVertical: 11 },
  scholHeaderBtn: { paddingVertical: 2 },
  expandPill: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accent50,
    borderWidth: 1,
    borderColor: COLORS.accent100,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  expandHintText: { fontSize: 11.5, fontWeight: '700', color: COLORS.accent600 },
  applyPortalBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent500,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
  },
  applyPortalText: { fontSize: 11.5, fontWeight: '800', color: COLORS.white },
  whoBox: {
    marginTop: 8,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 3,
  },
  whoTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.brand900,
    marginBottom: 2,
  },
  whoLine: { fontSize: 11.5, color: COLORS.textMuted, lineHeight: 16 },
  whoKey: { fontWeight: '700', color: COLORS.text },
  portalLinkRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  portalLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.brand800,
    textDecorationLine: 'underline',
  },
});
