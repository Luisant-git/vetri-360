import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';
import SelectField from '../../components/SelectModal';
import {
  computeJothidam,
  DASA_EN,
  DASA_TA,
  getBhuktisInWindow,
  JT_PLACES,
  NAK_EN,
  NAK_TA,
  RASI_EN,
  RASI_LORD_EN,
  RASI_LORD_TA,
  RASI_TA,
} from '../../utils/jothidamEngine';

const MARKS_OPTIONS = [
  { value: '90+', label: 'Above 90%' },
  { value: '75-90', label: '75–90%' },
  { value: '60-75', label: '60–75%' },
  { value: '<60', label: 'Below 60%' },
];

const DASA_CAREER_PROFILES = {
  0: {
    enCollege: 'Research, Medical Coding, Biotech, or Allied Sciences',
    enCareer: 'Medical Researcher, Analyst, or Specialist Educator',
    taCollege: 'பயோடெக், மருத்துவ ஆராய்ச்சி அல்லது Allied Sciences',
    taCareer: 'மருத்துவ ஆராய்ச்சியாளர் அல்லது சிறப்பு நிபுணர்',
  },
  1: {
    enCollege: 'B.Des, B.Arch, Visual Communication, or B.Com',
    enCareer: 'UI/UX Designer, Architect, or Creative Director',
    taCollege: 'B.Des, B.Arch, Visual Communication அல்லது B.Com',
    taCareer: 'UI/UX வடிவமைப்பாளர் அல்லது கட்டிடக் கலைஞர்',
  },
  2: {
    enCollege: 'MBBS / Medical, Public Administration, or Management (BBA)',
    enCareer: 'Doctor, Civil Servant, or Administrative Leader',
    taCollege: 'MBBS / மருத்துவம், அரசு நிர்வாகம் அல்லது BBA',
    taCareer: 'மருத்துவர், அரசு அதிகாரி அல்லது நிர்வாகத் தலைவர்',
  },
  3: {
    enCollege: 'B.Sc Nursing, Psychology, Allied Health, or Hotel Management',
    enCareer: 'Nursing Officer, Psychologist, or Healthcare Specialist',
    taCollege: 'B.Sc Nursing, உளவியல் அல்லது Allied Health',
    taCareer: 'செவிலியர் (Nursing Officer) அல்லது உளவியலாளர்',
  },
  4: {
    enCollege: 'B.E / B.Tech (Mechanical/Civil/ECE), MBBS (Surgery), or Defence',
    enCareer: 'Surgeon, Core Engineer, or Technical Officer',
    taCollege: 'B.E / B.Tech (பொறியியல்), MBBS அல்லது பாதுகாப்புத் துறை',
    taCareer: 'அறுவை சிகிச்சை மருத்துவர் அல்லது பொறியாளர்',
  },
  5: {
    enCollege: 'AI & Data Science, Cyber Security, Mass Media, or Global Studies',
    enCareer: 'AI Engineer, Cyber Analyst, or Digital Strategist',
    taCollege: 'AI & Data Science, Cyber Security அல்லது Mass Media',
    taCareer: 'AI பொறியாளர் அல்லது சைபர் பாதுகாப்பு நிபுணர்',
  },
  6: {
    enCollege: 'Medicine, Law (BA LLB), Teaching (B.Ed), or Finance',
    enCareer: 'Physician, Advocate, Professor, or Financial Advisor',
    taCollege: 'மருத்துவம், சட்டம் (LLB), B.Ed அல்லது நிதித் துறை',
    taCareer: 'மருத்துவர், வழக்கறிஞர் அல்லது பேராசிரியர்',
  },
  7: {
    enCollege: 'Civil / Mechanical Engineering, Agriculture, or Govt Exams (TNPSC/UPSC)',
    enCareer: 'Senior Civil/Core Engineer or Govt Administrative Officer',
    taCollege: 'Civil / Mechanical பொறியியல், வேளாண்மை அல்லது TNPSC/UPSC',
    taCareer: 'மூத்த பொறியாளர் அல்லது அரசு நிர்வாக அதிகாரி',
  },
  8: {
    enCollege: 'B.E / B.Tech (CSE / IT), BCA, B.Com (CA), or Business Analytics',
    enCareer: 'Software Engineer, Chartered Accountant, or Tech Consultant',
    taCollege: 'B.E / B.Tech (CSE / IT), BCA அல்லது B.Com (CA)',
    taCareer: 'மென்பொருள் பொறியாளர் அல்லது பட்டயக் கணக்காளர் (CA)',
  },
};

function parseDob(str) {
  if (!str) return new Date(2008, 4, 14);
  const parts = str.split('/');
  if (parts.length === 3) {
    const d = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const y = parseInt(parts[2], 10);
    if (!Number.isNaN(d) && !Number.isNaN(m) && !Number.isNaN(y)) return new Date(y, m, d);
  }
  return new Date(2008, 4, 14);
}

function formatDate(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function formatTime(d) {
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
}

function parseBirthTime(str) {
  const fallback = new Date(2008, 4, 14, 8, 30);
  if (!str) return fallback;
  const m = str.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return fallback;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = (m[3] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return new Date(2008, 4, 14, h, min);
}

export default function AstrologyScreen({ user }) {
  const { lang, t } = useLanguage();
  const isTa = lang === 'ta';

  const [dobDate, setDobDate] = useState(() => parseDob(user?.dob));
  const [dob, setDob] = useState(user?.dob || '14/05/2008');
  const [timeDate, setTimeDate] = useState(() => parseBirthTime(user?.birthTime));
  const [birthTime, setBirthTime] = useState(user?.birthTime || '08:30 AM');
  const [placeIdx, setPlaceIdx] = useState(() => {
    const p = (user?.birthPlace || '').toLowerCase();
    const idx = JT_PLACES.findIndex((item) => p && item[0].toLowerCase().includes(p));
    return idx >= 0 ? String(idx) : '0';
  });
  const [marksRange, setMarksRange] = useState('75-90');
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [generated, setGenerated] = useState(true);

  const placeOptions = useMemo(
    () => JT_PLACES.map((p, idx) => ({ value: String(idx), label: p[0] })),
    []
  );

  const chart = useMemo(() => {
    const place = JT_PLACES[Number(placeIdx)] || JT_PLACES[0];
    return computeJothidam({
      y: dobDate.getFullYear(),
      mo: dobDate.getMonth() + 1,
      d: dobDate.getDate(),
      hh: timeDate.getHours(),
      mm: timeDate.getMinutes(),
      lat: place[1],
      lon: place[2],
    });
  }, [dobDate, timeDate, placeIdx]);

  const now = new Date();
  const currentPeriod =
    chart.dasa.periods.find((p) => now >= p.start && now <= p.end) || chart.dasa.periods[0];
  const currentBhukti =
    currentPeriod?.bhuktis?.find((b) => now >= b.start && now <= b.end) ||
    currentPeriod?.bhuktis?.[0];

  const rasiName = isTa ? RASI_TA[chart.rasi] : RASI_EN[chart.rasi];
  const rasiLord = isTa ? RASI_LORD_TA[chart.rasi] : RASI_LORD_EN[chart.rasi];
  const nakName = isTa ? NAK_TA[chart.nak] : NAK_EN[chart.nak];
  const lagnaName =
    chart.lagna != null ? (isTa ? RASI_TA[chart.lagna] : RASI_EN[chart.lagna]) : '—';
  const dasaLord = currentPeriod ? currentPeriod.lord : chart.dasa.startLord;
  const dasaName = isTa ? DASA_TA[dasaLord] : DASA_EN[dasaLord];
  const bhuktiName = currentBhukti
    ? (isTa ? DASA_TA[currentBhukti.lord] : DASA_EN[currentBhukti.lord])
    : dasaName;

  const dasaProfile = DASA_CAREER_PROFILES[dasaLord] || DASA_CAREER_PROFILES[8];
  const eduLevel = user?.educationLevel || '12th';
  const targetCourse = user?.course || 'B.E / B.Tech';
  const isPre12th = eduLevel === '10th' || eduLevel === '11th';

  const shortTerm = isPre12th
    ? (isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி: "${targetCourse}" பிரிவில் 11/12-ஆம் வகுப்பைத் தொடங்க சாதகமான காலம்.`
        : `Based on ${rasiName} & ${dasaName} Dasa: Favourable period to focus on "${targetCourse}" in school / diploma.`)
    : (isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில்: ${dasaProfile.taCollege} (${targetCourse}) சேர்க்கைக்குச் சிறந்த வாய்ப்பு.`
        : `Based on ${rasiName} & ${dasaName} Dasa (Next 8 months): Strong alignment for ${dasaProfile.enCollege} (${targetCourse}).`);

  const longTerm = isTa
    ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 3–5 ஆண்டுகளில்: ${dasaProfile.taCareer} ஆக உயர அதிக வாய்ப்புள்ளது.`
    : `With ${nakName} Nakshatra strength (3–5 years): Strong trajectory toward ${dasaProfile.enCareer}.`;

  const upcomingBhuktis = getBhuktisInWindow(
    chart,
    now,
    new Date(now.getFullYear() + 3, now.getMonth(), now.getDate())
  ).slice(0, 4);

  return (
    <View style={styles.wrap}>
      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>{t('astroEyebrow')}</Text>
        <Text style={styles.heroTitle}>{t('astroHeroTitle')}</Text>
        {user?.name ? (
          <Text style={styles.heroNameLine}>
            {user.name} · {dob} · {birthTime}
          </Text>
        ) : null}
        <Text style={styles.heroSub}>
          {t('astroCurrentPath', { level: eduLevel, course: targetCourse })}
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.twoColRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t('dob')}</Text>
            <Pressable onPress={() => setShowDobPicker(true)} style={styles.pickerBtn}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.pickerText}>{dob}</Text>
            </Pressable>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>{t('birthTime')}</Text>
            <Pressable onPress={() => setShowTimePicker(true)} style={styles.pickerBtn}>
              <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.pickerText}>{birthTime}</Text>
            </Pressable>
          </View>
        </View>

        <SelectField
          label={t('birthPlace')}
          value={placeIdx}
          options={placeOptions}
          icon="location-outline"
          onSelect={setPlaceIdx}
        />

        <SelectField
          label="Academic Marks Range"
          value={marksRange}
          options={MARKS_OPTIONS}
          icon="ribbon-outline"
          onSelect={setMarksRange}
        />

        <Pressable onPress={() => setGenerated(true)} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>{t('generateGuidance')}</Text>
        </Pressable>
      </View>

      {generated ? (
        <>
          {/* Computed Vedic Chart KPIs */}
          <View style={styles.kpiGrid}>
            {[
              { label: isTa ? 'ராசி' : 'Rasi (Moon)', value: `${rasiName}`, sub: rasiLord },
              { label: isTa ? 'நட்சத்திரம்' : 'Nakshatra', value: `${nakName}`, sub: `Pada ${chart.pada}` },
              { label: isTa ? 'லக்னம்' : 'Lagnam', value: `${lagnaName}`, sub: 'Ascendant' },
              { label: isTa ? 'நடப்பு தசை' : 'Current Dasa', value: `${dasaName}`, sub: `Bhukti: ${bhuktiName}` },
            ].map((k) => (
              <View key={k.label} style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>{k.label}</Text>
                <Text style={styles.kpiValue} numberOfLines={1}>{k.value}</Text>
                <Text style={styles.kpiSub} numberOfLines={1}>{k.sub}</Text>
              </View>
            ))}
          </View>

          {/* Career & Education Forecast */}
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>
              {isTa ? 'கல்வி & தொழில் கணிப்பு' : 'Career & Education Forecast'}
            </Text>
            <Text style={styles.resultText}>{shortTerm}</Text>
            <View style={styles.divider} />
            <Text style={styles.resultText}>{longTerm}</Text>
          </View>

          {/* Upcoming Bhukti Windows */}
          <View style={styles.card}>
            <Text style={styles.bhuktiTitle}>
              {isTa ? 'அடுத்த 3 ஆண்டு தசா புக்தி காலம்' : 'Upcoming 3-Year Dasa / Bhukti'}
            </Text>
            {upcomingBhuktis.map((b, idx) => (
              <View key={idx} style={styles.bhuktiRow}>
                <Text style={styles.bhuktiLord}>
                  {isTa ? DASA_TA[b.dasa] : DASA_EN[b.dasa]} · {isTa ? DASA_TA[b.bhukti] : DASA_EN[b.bhukti]}
                </Text>
                <Text style={styles.bhuktiDate}>
                  {b.start.getFullYear()} – {b.end.getFullYear()}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {showDobPicker && (
        <DateTimePicker
          value={dobDate}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowDobPicker(false);
            if (event.type === 'set' && selectedDate) {
              setDobDate(selectedDate);
              setDob(formatDate(selectedDate));
            }
          }}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={timeDate}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (event.type === 'set' && selectedTime) {
              setTimeDate(selectedTime);
              setBirthTime(formatTime(selectedTime));
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  heroCard: { backgroundColor: COLORS.brand900, borderRadius: 20, padding: 18 },
  heroEyebrow: { color: COLORS.accent500, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', marginTop: 4 },
  heroNameLine: { color: '#fdba74', fontSize: 12, fontWeight: '700', marginTop: 6 },
  heroSub: { color: '#c7d2fe', fontSize: 12, marginTop: 4 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  twoColRow: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginBottom: 6, marginTop: 4 },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 11,
  },
  pickerText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  primaryBtn: { marginTop: 16, backgroundColor: COLORS.accent500, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  kpiLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted },
  kpiValue: { fontSize: 15, fontWeight: '800', color: COLORS.brand950, marginTop: 3 },
  kpiSub: { fontSize: 11, fontWeight: '600', color: COLORS.accent600, marginTop: 2 },
  resultCard: { backgroundColor: COLORS.accent50, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: COLORS.accent100, gap: 8 },
  resultTitle: { fontSize: 15, fontWeight: '800', color: COLORS.brand950 },
  resultText: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  divider: { height: 1, backgroundColor: COLORS.accent100 },
  bhuktiTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, marginBottom: 6 },
  bhuktiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bhuktiLord: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  bhuktiDate: { fontSize: 12, fontWeight: '700', color: COLORS.accent600 },
});
