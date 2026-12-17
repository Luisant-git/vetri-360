import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';
import StatusBadge from '../../components/StatusBadge';

const LEVELS = ['10th', '11th', '12th', 'Diploma', 'UG', 'PG'];

const PLANS = {
  '10th': [
    ['Week 1', 'Result & reality check', ['Marks analysis', 'Strengths and weak subjects', 'Interest + aptitude test']],
    ['Week 2', 'Choose your path', ['11th groups: Bio-Maths, CS, Pure Science, Commerce, Arts', 'Polytechnic Diploma (3 yrs)', 'ITI trades']],
    ['Week 3', 'Career map', ['Which group opens which careers', 'Govt school 7.5% advantage', 'Parent Q&A in Tamil']],
    ['Week 4', 'Final plan', ['School / polytechnic shortlist', 'Admission dates', '11th study plan']],
  ],
  '11th': [
    ['Session 1', 'Know your target', ['Pick target exams: NEET / JEE / CUET / CLAT / NATA', 'Board + entrance balance']],
    ['Session 2', 'Study system', ['Weekly timetable', 'Mock-test plan']],
    ['Session 3', 'Skill start', ['One free skill module', 'Holiday workshop']],
    ['Session 4', 'Parent review', ['Progress report', 'Budget for 12th & college']],
  ],
  '12th': [
    ['Week 1', 'Course match', ['Eligible courses for your group', 'Interest + aptitude report', 'Govt vs private']],
    ['Week 2', 'Money plan', ['Scholarships for your community', 'First-graduate concession', 'Education loan basics']],
    ['Week 3', 'Counselling prep', ['Cut-off & mock counselling', 'Choice-filling order', 'Certificates: community, income, nativity']],
    ['Week 4', 'Apply & track', ['Applications through Vetri360', 'Deadline reminders on WhatsApp', 'Hostel & travel plan']],
  ],
  Diploma: [
    ['Option 1', 'Lateral entry', ['BE/BTech 2nd year via lateral entry counselling', 'Cut-off & college match']],
    ['Option 2', 'Jobs', ['Apprenticeship (NATS)', 'Core company & PSU openings', 'Resume + interview prep']],
    ['Option 3', 'Upskill', ['AutoCAD, embedded, PLC, full stack', 'Certificate courses on Vetri360']],
    ['Option 4', 'Business', ['Service / repair start-up ideas', 'List services on Entrepreneur Hub']],
  ],
  UG: [
    ['Year 1–2', 'Build skills', ['Pick 1 skill course', 'Internship in holidays', 'Hackathons & symposiums']],
    ['Year 3', 'Choose direction', ['PG (CUET-PG, TANCET), MBA (CAT/TANCET), GATE', 'Govt exams: TNPSC, SSC, banking']],
    ['Final year', 'Get placed', ['Placement training & TCS Ninja prep', 'Mock interviews', 'Job feed + referrals']],
    ['Alternative', 'Start-up', ['Entrepreneur Hub', 'Govt start-up schemes overview']],
  ],
  PG: [
    ['Path 1', 'Research', ['PhD admissions, NET/SET, fellowships', 'Research proposal writing']],
    ['Path 2', 'Corporate', ['Domain certifications', 'Portfolio + LinkedIn', 'Placement support']],
    ['Path 3', 'Teaching', ['Assistant professor eligibility (NET/SET)', 'TRB exams']],
    ['Path 4', 'Business / consulting', ['Become a Vetri360 mentor-agent', 'Entrepreneur Hub listing']],
  ],
};

const PROCESS_STEPS = [
  ['Register', 'Marks, interests, budget'],
  ['Test', '30-min aptitude + interest'],
  ['Group class', 'Batch of 30, Tamil + English'],
  ['1-to-1 call', 'Parent joins, plan PDF'],
  ['1-year follow-up', 'WhatsApp reminders'],
];

function formatDate(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export default function MentorshipScreen({ user }) {
  const { lang, t } = useLanguage();
  const [stage, setStage] = useState(
    LEVELS.includes(user?.educationLevel) ? user.educationLevel : '12th'
  );
  const [studentName, setStudentName] = useState(user?.name || '');
  const [mode, setMode] = useState('Online');
  const [dateObj, setDateObj] = useState(new Date());
  const [prefDate, setPrefDate] = useState(() => formatDate(new Date()));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [registrations, setRegistrations] = useState([]);

  const plan = PLANS[stage] || PLANS['12th'];

  const handleRegister = () => {
    if (!studentName.trim()) return;
    setRegistrations((prev) => [
      {
        id: `m-${Date.now()}`,
        name: studentName.trim(),
        stage,
        mode,
        date: prefDate,
        status: 'Pending',
      },
      ...prev,
    ]);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="people-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>
            {lang === 'ta' ? 'பதிவு செய்த மாணவர்களுக்கு இலவசம்' : 'FREE FOR REGISTERED STUDENTS'}
          </Text>
        </View>
        <Text style={styles.headerTitle}>
          {lang === 'ta' ? 'தொழில் வழிகாட்டுதல் திட்டம்' : 'Career mentorship program'}
        </Text>
        <Text style={styles.headerSub}>
          {lang === 'ta'
            ? 'ஒவ்வொரு ஆண்டுத் தேர்வுக்குப் பிறகும் Vetri360 வழிகாட்டி உங்களுக்கு அடுத்த கட்டத்தை வழிகாட்டுவார்.'
            : 'After every annual exam a Vetri360 mentor walks you through the next step.'}
        </Text>
        {user?.name ? (
          <Text style={styles.heroProfile}>
            {user.name} · {user.educationLevel || stage}
            {user.course ? ` · ${user.course}` : ''}
          </Text>
        ) : null}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stageRow}>
          {LEVELS.map((s) => (
            <Pressable
              key={s}
              onPress={() => setStage(s)}
              style={[styles.stageChip, stage === s && styles.stageChipActive]}
            >
              <Text style={[styles.stageText, stage === s && styles.stageTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.listGap}>
        {plan.map(([tag, title, bullets], index) => (
          <View key={tag} style={styles.stepCard}>
            <View style={styles.stepHeader}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{index + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTag}>{tag}</Text>
                <Text style={styles.stepTitle}>{title}</Text>
              </View>
            </View>
            <View style={styles.bulletsWrap}>
              {bullets.map((b) => (
                <View key={b} style={styles.bulletRow}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.emeraldText} />
                  <Text style={styles.bulletText}>{b}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* 5-Step Process (Vertical Mobile Timeline) */}
      <View style={styles.regCard}>
        <Text style={styles.regTitle}>
          {lang === 'ta' ? '5-படி வழிகாட்டுதல் செயல்முறை' : 'How it works (5 Steps)'}
        </Text>
        <View style={styles.timelineWrap}>
          {PROCESS_STEPS.map(([title, desc], idx) => {
            const isLast = idx === PROCESS_STEPS.length - 1;
            return (
              <View key={title} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View style={styles.timelineDot}>
                    <Text style={styles.timelineDotText}>{idx + 1}</Text>
                  </View>
                  {!isLast ? <View style={styles.timelineLine} /> : null}
                </View>
                <View style={[styles.timelineBody, !isLast && { paddingBottom: 14 }]}>
                  <Text style={styles.timelineStep}>Step {idx + 1}</Text>
                  <Text style={styles.processTitle}>{title}</Text>
                  <Text style={styles.processDesc}>{desc}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Join the next {stage} batch Form */}
      <View style={styles.regCard}>
        <Text style={styles.regTitle}>
          {lang === 'ta' ? `அடுத்த ${stage} குழுவில் சேரவும்` : `Join the next ${stage} batch`}
        </Text>

        <Text style={styles.fieldLabel}>{t('fullName')} *</Text>
        <TextInput
          value={studentName}
          onChangeText={setStudentName}
          placeholder="Student full name"
          placeholderTextColor={COLORS.textLight}
          style={styles.input}
        />

        <Text style={styles.fieldLabel}>{t('mode')}</Text>
        <View style={styles.modeRow}>
          {['Online', 'Offline'].map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[styles.modeChip, mode === m && styles.modeChipActive]}
            >
              <Text style={[styles.modeText, mode === m && styles.modeTextActive]}>{m}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.fieldLabel}>{t('preferredDate')}</Text>
        <Pressable onPress={() => setShowDatePicker(true)} style={styles.dateBtn}>
          <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
          <Text style={styles.dateBtnText}>{prefDate}</Text>
        </Pressable>

        <Pressable onPress={handleRegister} style={styles.regBtn}>
          <Text style={styles.regBtnText}>
            {lang === 'ta' ? 'குழுவில் பதிவு செய்' : 'Register for batch'}
          </Text>
        </Pressable>
      </View>

      {/* My mentorship ({count}) */}
      <View style={styles.regCard}>
        <Text style={styles.regTitle}>
          {lang === 'ta' ? 'என் வழிகாட்டுதல்' : 'My mentorship'} ({registrations.length})
        </Text>
        {registrations.length === 0 ? (
          <Text style={styles.emptyText}>No batch registrations yet.</Text>
        ) : (
          registrations.map((reg) => (
            <View key={reg.id} style={styles.regItemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.regItemName}>
                  {reg.stage} batch · {reg.mode}
                </Text>
                <Text style={styles.regItemMeta}>
                  {reg.name} · {reg.date}
                </Text>
              </View>
              <StatusBadge status={reg.status} />
              <Pressable
                onPress={() => setRegistrations((p) => p.filter((x) => x.id !== reg.id))}
                style={styles.delBtn}
              >
                <Ionicons name="trash-outline" size={15} color={COLORS.redText} />
              </Pressable>
            </View>
          ))
        )}
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={dateObj}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (event.type === 'set' && selectedDate) {
              setDateObj(selectedDate);
              setPrefDate(formatDate(selectedDate));
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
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
  headerTitle: { fontSize: 19, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, lineHeight: 17 },
  heroProfile: { color: COLORS.brand800, fontSize: 11.5, fontWeight: '700', marginTop: 6 },
  stageRow: { gap: 8, paddingTop: 14 },
  stageChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stageChipActive: { backgroundColor: COLORS.accent500, borderColor: COLORS.accent500 },
  stageText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  stageTextActive: { color: COLORS.white },
  listGap: { gap: 10 },
  stepCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...COLORS.cardShadow,
  },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.accent100, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontSize: 12, fontWeight: '800', color: COLORS.accent600 },
  stepTag: { fontSize: 10.5, fontWeight: '800', color: COLORS.accent600, textTransform: 'uppercase' },
  stepTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand950 },
  bulletsWrap: { gap: 5, paddingLeft: 4 },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  bulletText: { flex: 1, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  timelineWrap: { marginTop: 4 },
  timelineRow: { flexDirection: 'row', gap: 12 },
  timelineRail: { alignItems: 'center', width: 26 },
  timelineDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.accent500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotText: { fontSize: 11.5, fontWeight: '800', color: COLORS.white },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.accent100,
    marginVertical: 3,
  },
  timelineBody: { flex: 1, paddingTop: 1 },
  timelineStep: { fontSize: 10, fontWeight: '800', color: COLORS.accent600, textTransform: 'uppercase' },
  processTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand950, marginTop: 1 },
  processDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, lineHeight: 16 },
  regCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...COLORS.cardShadow,
  },
  regTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.brand950 },
  fieldLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.text,
    backgroundColor: COLORS.bg,
  },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  modeChipActive: { backgroundColor: COLORS.brand50, borderColor: COLORS.brand800 },
  modeText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  modeTextActive: { color: COLORS.brand900 },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.bg,
  },
  dateBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  regBtn: { marginTop: 6, backgroundColor: COLORS.accent500, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  regBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  regItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  regItemName: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand950 },
  regItemMeta: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  delBtn: { padding: 7, borderRadius: 10, backgroundColor: COLORS.redBg },
  emptyText: { fontSize: 12, color: COLORS.textMuted },
});
