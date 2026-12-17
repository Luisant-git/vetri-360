import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../../theme/colors';
import {
  COMPARE_COLLEGES,
  COUNSELLING_DATES,
  DOCUMENT_LISTS,
  SAMPLE_MEDICAL_COLLEGES,
  SAMPLE_TNEA_COLLEGES,
} from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';
import CollegeFeesScreen from './CollegeFeesScreen';

const DOC_CATEGORIES = Object.keys(DOCUMENT_LISTS);
const COMMUNITIES = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'];
const PREDICTOR_DISTS = ['All', 'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Vellore', 'Perambalur'];
const COMPARE_STREAMS = ['All', 'Engineering', 'Medical', 'Arts & Science'];

export default function JourneyScreen({
  user,
  shortlist,
  onToggleShortlist,
}) {
  const { lang, t } = useLanguage();
  const [journeySub, setJourneySub] = useState('predict');
  const [streamMode, setStreamMode] = useState('tnea');
  const [maths, setMaths] = useState('');
  const [physics, setPhysics] = useState('');
  const [chemistry, setChemistry] = useState('');
  const [cutoffInput, setCutoffInput] = useState('184.5');
  const [neetInput, setNeetInput] = useState('590');
  const [community, setCommunity] = useState(user?.community || 'BC');
  const [district, setDistrict] = useState('All');

  const [customCollege, setCustomCollege] = useState('');
  const [docCategory, setDocCategory] = useState(DOC_CATEGORIES[0]);
  const [checkedDocs, setCheckedDocs] = useState({});
  const [compareStream, setCompareStream] = useState('All');
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState('');
  const [showRemPicker, setShowRemPicker] = useState(false);
  const [reminders, setReminders] = useState([]);

  const isPre12th = ['10th', '11th'].includes(user?.educationLevel);

  const computedTneaCutoff =
    maths !== '' && physics !== '' && chemistry !== ''
      ? (Number(maths) || 0) + (Number(physics) || 0) / 2 + (Number(chemistry) || 0) / 2
      : parseFloat(cutoffInput) || 0;

  const activeScore = streamMode === 'tnea' ? computedTneaCutoff : parseFloat(neetInput) || 0;

  const pre12thItems = [
    { name: '11th — Bio-Maths (PCMB)', sub: 'Keeps Medical & Engineering open', meta: 'School Group' },
    { name: '11th — Computer Science + Maths', sub: 'Best for B.E CSE / AI / BCA', meta: 'School Group' },
    { name: '3-Year Polytechnic Diploma', sub: 'Direct skill + Lateral UG entry', meta: 'DoTE Polytechnic' },
  ];

  const matchedColleges = (
    streamMode === 'tnea' ? SAMPLE_TNEA_COLLEGES : SAMPLE_MEDICAL_COLLEGES
  )
    .filter((c) => district === 'All' || c.district === district)
    .map((col) => {
      const req = col.cutoffs?.[community] ?? col.cutoffs?.BC ?? 0;
      const diff = activeScore - req;
      const safeDiff = streamMode === 'tnea' ? 2 : 15;
      const targetDiff = streamMode === 'tnea' ? -5 : -25;
      const band = diff >= safeDiff ? 'Safe' : diff >= targetDiff ? 'Target' : 'Dream';
      return { ...col, req, band };
    });

  const activeDocs = DOCUMENT_LISTS[docCategory] || [];
  const docsReadyCount = activeDocs.filter((d) => checkedDocs[`${docCategory}:${d.name}`]).length;
  const docsPct = activeDocs.length ? Math.round((docsReadyCount / activeDocs.length) * 100) : 0;

  const compareList =
    compareStream === 'All'
      ? COMPARE_COLLEGES
      : COMPARE_COLLEGES.filter((c) => c.stream === compareStream);

  const tabs = [
    {
      id: 'predict',
      label: isPre12th
        ? t('pre12thGuide')
        : (lang === 'ta' ? 'கல்லூரி கணிப்பான்' : 'College predictor'),
      icon: 'locate-outline',
    },
    {
      id: 'shortlist',
      label: isPre12th
        ? (lang === 'ta' ? 'தேர்ந்தெடுத்த பள்ளிகள்' : 'Shortlisted')
        : (lang === 'ta' ? 'தேர்ந்தெடுத்த கல்லூரிகள்' : 'Shortlisted colleges'),
      icon: 'bookmark-outline',
    },
    { id: 'docs', label: t('requiredDocs'), icon: 'document-text-outline' },
    { id: 'dates', label: t('counsellingDates'), icon: 'calendar-outline' },
    ...(!isPre12th
      ? [
          { id: 'compare', label: lang === 'ta' ? 'கல்லூரி ஒப்பீடு' : 'Compare colleges', icon: 'git-compare-outline' },
          { id: 'fees', label: t('expFees'), icon: 'cash-outline' },
        ]
      : []),
  ];

  return (
    <View style={styles.wrap}>
      {/* Page Header Card (matches AdmissionJourneyView.jsx) */}
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="compass-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>
            {lang === 'ta' ? 'சேர்க்கை வழிகாட்டி' : 'ADMISSION WORKSPACE'}
          </Text>
        </View>
        <Text style={styles.headerTitle}>{t('journeyTitle')}</Text>
        <Text style={styles.headerSub}>
          {isPre12th
            ? (lang === 'ta'
                ? '11-ஆம் வகுப்பு பள்ளி & டிப்ளமோ பிரிவுகள், தேவையான ஆவணங்கள் மற்றும் சேர்க்கை தேதிகள்.'
                : 'Explore 11th school & Diploma streams, shortlist schools, check documents, and track dates.')
            : (lang === 'ta'
                ? 'கல்லூரி கணிப்பு, தேர்ந்தெடுத்த கல்லூரிகள், ஆவணங்கள், கலந்தாய்வு தேதிகள் மற்றும் கல்லூரி ஒப்பீடு.'
                : 'Predict colleges, manage your shortlist, check required documents, track dates, and compare colleges.')}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subTabRow}
        >
          {tabs.map((item) => {
            const active = journeySub === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setJourneySub(item.id)}
                style={[styles.subTabBtn, active && styles.subTabBtnActive]}
              >
                <Ionicons
                  name={item.icon}
                  size={14}
                  color={active ? COLORS.white : COLORS.textMuted}
                />
                <Text style={[styles.subTabText, active && styles.subTabTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* 1. Predictor / 11th Guide */}
      {journeySub === 'predict' && isPre12th && (
        <View style={styles.listGap}>
          <Text style={styles.sectionTitle}>
            {lang === 'ta' ? '10 → 11 / டிப்ளமோ வழிகாட்டி' : '10th → 11th / Diploma Pathways'}
          </Text>
          {pre12thItems.map((item) => {
            const saved = shortlist.includes(item.name);
            return (
              <View key={item.name} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{item.name}</Text>
                <Text style={styles.itemSub}>{item.sub} · {item.meta}</Text>
                <Pressable
                  onPress={() => onToggleShortlist(item.name)}
                  style={[styles.smallBtn, saved && styles.savedBtn]}
                >
                  <Text style={[styles.smallBtnText, saved && styles.savedBtnText]}>
                    {saved ? 'Shortlisted ✓' : '+ Shortlist'}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      )}

      {journeySub === 'predict' && !isPre12th && (
        <View style={styles.listGap}>
          <View style={styles.predictorBox}>
            <View style={styles.segmentRow}>
              <Pressable
                onPress={() => setStreamMode('tnea')}
                style={[styles.segBtn, streamMode === 'tnea' && styles.segActive]}
              >
                <Text style={[styles.segText, streamMode === 'tnea' && styles.segTextActive]}>
                  TNEA (Out of 200)
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setStreamMode('neet')}
                style={[styles.segBtn, streamMode === 'neet' && styles.segActive]}
              >
                <Text style={[styles.segText, streamMode === 'neet' && styles.segTextActive]}>
                  NEET (Out of 720)
                </Text>
              </Pressable>
            </View>

            {streamMode === 'tnea' ? (
              <>
                <View style={styles.marksGrid}>
                  <View style={styles.markCol}>
                    <Text style={styles.markLabel}>Maths (/100)</Text>
                    <TextInput
                      value={maths}
                      onChangeText={setMaths}
                      placeholder="95"
                      keyboardType="numeric"
                      style={styles.markInput}
                    />
                  </View>
                  <View style={styles.markCol}>
                    <Text style={styles.markLabel}>Physics (/100)</Text>
                    <TextInput
                      value={physics}
                      onChangeText={setPhysics}
                      placeholder="90"
                      keyboardType="numeric"
                      style={styles.markInput}
                    />
                  </View>
                  <View style={styles.markCol}>
                    <Text style={styles.markLabel}>Chem (/100)</Text>
                    <TextInput
                      value={chemistry}
                      onChangeText={setChemistry}
                      placeholder="89"
                      keyboardType="numeric"
                      style={styles.markInput}
                    />
                  </View>
                </View>

                <View style={styles.cutoffRow}>
                  <Text style={styles.cutoffLabel}>Or enter TNEA Cutoff:</Text>
                  <TextInput
                    value={maths && physics && chemistry ? String(computedTneaCutoff) : cutoffInput}
                    onChangeText={(v) => {
                      setMaths('');
                      setPhysics('');
                      setChemistry('');
                      setCutoffInput(v);
                    }}
                    keyboardType="numeric"
                    style={styles.cutoffInput}
                  />
                </View>
              </>
            ) : (
              <View style={styles.cutoffRow}>
                <Text style={styles.cutoffLabel}>NEET-UG Score (/720):</Text>
                <TextInput
                  value={neetInput}
                  onChangeText={setNeetInput}
                  keyboardType="numeric"
                  style={styles.cutoffInput}
                />
              </View>
            )}

            <Text style={styles.filterMiniLabel}>Community</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.commRow}>
              {COMMUNITIES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCommunity(c)}
                  style={[styles.commChip, community === c && styles.commChipActive]}
                >
                  <Text style={[styles.commText, community === c && styles.commTextActive]}>{c}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={styles.filterMiniLabel}>District</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.commRow}>
              {PREDICTOR_DISTS.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDistrict(d)}
                  style={[styles.commChip, district === d && styles.commChipActive]}
                >
                  <Text style={[styles.commText, district === d && styles.commTextActive]}>
                    {d === 'All' ? t('all') : d}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {matchedColleges.map((col) => {
            const saved = shortlist.includes(col.name);
            const bandColor =
              col.band === 'Safe'
                ? { bg: COLORS.emeraldBg, text: COLORS.emeraldText }
                : col.band === 'Target'
                  ? { bg: COLORS.amberBg, text: COLORS.amberText }
                  : { bg: COLORS.brand50, text: COLORS.brand800 };

            return (
              <View key={col.name} style={styles.itemCard}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemTitle, { flex: 1 }]}>{col.name}</Text>
                  <Text style={[styles.bandPill, { backgroundColor: bandColor.bg, color: bandColor.text }]}>
                    {col.band}
                  </Text>
                </View>
                <Text style={styles.itemSub}>
                  {col.district} · {col.branch || col.course} · {col.type}
                </Text>
                <Text style={styles.metaLine}>
                  {community} Cutoff: {col.req} · Fee: {col.fee}
                </Text>
                <Pressable
                  onPress={() => onToggleShortlist(col.name)}
                  style={[styles.smallBtn, saved && styles.savedBtn]}
                >
                  <Text style={[styles.smallBtnText, saved && styles.savedBtnText]}>
                    {saved ? 'Shortlisted ✓' : '+ Shortlist'}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      )}

      {/* 2. Shortlisted Colleges */}
      {journeySub === 'shortlist' && (
        <View style={styles.listGap}>
          <View style={styles.addCustomRow}>
            <TextInput
              value={customCollege}
              onChangeText={setCustomCollege}
              placeholder="Add college or school name..."
              placeholderTextColor={COLORS.textLight}
              style={styles.addCustomInput}
            />
            <Pressable
              onPress={() => {
                const v = customCollege.trim();
                if (!v) return;
                if (!shortlist.includes(v)) onToggleShortlist(v);
                setCustomCollege('');
              }}
              style={styles.addCustomBtn}
            >
              <Text style={styles.addCustomBtnText}>+ Add</Text>
            </Pressable>
          </View>

          {shortlist.length === 0 ? (
            <Text style={styles.emptyText}>No colleges shortlisted yet.</Text>
          ) : (
            shortlist.map((name) => (
              <View key={name} style={[styles.itemCard, styles.rowBetween]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{name}</Text>
                  <Text style={styles.itemSub}>Shortlisted</Text>
                </View>
                <Pressable onPress={() => onToggleShortlist(name)} style={styles.removeBtn}>
                  <Ionicons name="trash-outline" size={16} color={COLORS.redText} />
                </Pressable>
              </View>
            ))
          )}
        </View>
      )}

      {/* 3. Required Documents */}
      {journeySub === 'docs' && (
        <View style={styles.listGap}>
          <View style={styles.progressCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>{t('requiredDocs')}</Text>
              <Text style={styles.pctText}>{docsPct}% Ready</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${docsPct}%` }]} />
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.commRow}>
            {DOC_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setDocCategory(cat)}
                style={[styles.commChip, docCategory === cat && styles.commChipActive]}
              >
                <Text style={[styles.commText, docCategory === cat && styles.commTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {activeDocs.map((doc) => {
            const key = `${docCategory}:${doc.name}`;
            const done = Boolean(checkedDocs[key]);
            return (
              <Pressable
                key={doc.name}
                onPress={() => setCheckedDocs((p) => ({ ...p, [key]: !p[key] }))}
                style={[styles.itemCard, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}
              >
                <Ionicons
                  name={done ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={done ? COLORS.emeraldText : COLORS.textLight}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemTitle, { marginTop: 0 }]}>{doc.name}</Text>
                  <Text style={styles.itemSub}>{doc.source}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* 4. Counselling Calendar + Set Reminder */}
      {journeySub === 'dates' && (
        <View style={styles.listGap}>
          <View style={styles.itemCard}>
            <Text style={styles.sectionTitle}>
              {lang === 'ta' ? 'நினைவூட்டல் சேர்' : 'Set a reminder'}
            </Text>
            <TextInput
              value={remTitle}
              onChangeText={setRemTitle}
              placeholder="e.g. TNEA choice filling"
              placeholderTextColor={COLORS.textLight}
              style={[styles.addCustomInput, { marginTop: 8 }]}
            />
            <View style={[styles.addCustomRow, { marginTop: 8 }]}>
              <Pressable onPress={() => setShowRemPicker(true)} style={styles.remDateBtn}>
                <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
                <Text style={[styles.remDateText, !remDate && { color: COLORS.textLight }]}>
                  {remDate || 'Select date'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (!remTitle.trim()) return;
                  setReminders((p) => [
                    { id: `r-${Date.now()}`, title: remTitle.trim(), date: remDate || '2026-06-15' },
                    ...p,
                  ]);
                  setRemTitle('');
                  setRemDate('');
                }}
                style={styles.addCustomBtn}
              >
                <Text style={styles.addCustomBtnText}>
                  {lang === 'ta' ? 'சேமி' : 'Save reminder'}
                </Text>
              </Pressable>
            </View>
          </View>

          {reminders.length > 0 ? (
            <View style={styles.itemCard}>
              <Text style={styles.sectionTitle}>
                {lang === 'ta' ? 'என் நினைவூட்டல்கள்' : 'My reminders'} ({reminders.length})
              </Text>
              {reminders.map((r) => (
                <View key={r.id} style={styles.remRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{r.title}</Text>
                    <Text style={styles.itemSub}>{r.date}</Text>
                  </View>
                  <Pressable
                    onPress={() => setReminders((p) => p.filter((x) => x.id !== r.id))}
                    style={styles.removeBtn}
                  >
                    <Ionicons name="trash-outline" size={15} color={COLORS.redText} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>{t('counsellingDates')}</Text>
          {COUNSELLING_DATES.map((d) => (
            <View key={d.event} style={styles.itemCard}>
              <View style={styles.rowBetween}>
                <Text style={[styles.itemTitle, { flex: 1 }]}>{d.event}</Text>
                <Text style={styles.windowPill}>{d.window}</Text>
              </View>
              <Pressable
                onPress={() => {
                  const match = d.agency.match(/[a-z0-9.-]+\.(?:org|net|in|ac\.in)/i);
                  if (match) Linking.openURL(`https://${match[0]}`);
                }}
              >
                <Text style={styles.agencyLink}>{d.agency}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {showRemPicker && (
        <DateTimePicker
          value={new Date(2026, 5, 15)}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowRemPicker(false);
            if (event.type === 'set' && selectedDate) {
              const dd = String(selectedDate.getDate()).padStart(2, '0');
              const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
              setRemDate(`${dd}/${mm}/${selectedDate.getFullYear()}`);
            }
          }}
        />
      )}

      {/* 5. Compare Colleges */}
      {journeySub === 'compare' && (
        <View style={styles.listGap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.commRow}>
            {COMPARE_STREAMS.map((st) => (
              <Pressable
                key={st}
                onPress={() => setCompareStream(st)}
                style={[styles.commChip, compareStream === st && styles.commChipActive]}
              >
                <Text style={[styles.commText, compareStream === st && styles.commTextActive]}>
                  {st === 'All' ? t('all') : st}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {compareList.map((col) => (
            <View key={col.name} style={styles.itemCard}>
              <View style={styles.rowBetween}>
                <Text style={[styles.itemTitle, { flex: 1 }]}>{col.name}</Text>
                {col.discount ? (
                  <Text style={styles.discountBadge}>{col.discount}</Text>
                ) : null}
              </View>
              <Text style={styles.itemSub}>{col.city} · {col.type}</Text>
              <View style={styles.compareBox}>
                <Text style={styles.compareLine}><Text style={styles.compareKey}>Courses: </Text>{col.courses}</Text>
                <Text style={styles.compareLine}><Text style={styles.compareKey}>Fees: </Text>{col.fees}</Text>
                <Text style={styles.compareLine}><Text style={styles.compareKey}>Entrance: </Text>{col.entrance}</Text>
                <Text style={styles.compareLine}><Text style={styles.compareKey}>Scholarships: </Text>{col.scholarships}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* 6. College Fees */}
      {journeySub === 'fees' && <CollegeFeesScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  listGap: { gap: 10 },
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
  subTabRow: { gap: 8, paddingTop: 14 },
  subTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  subTabBtnActive: { backgroundColor: COLORS.accent500, borderColor: COLORS.accent500 },
  subTabText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  subTabTextActive: { color: COLORS.white },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.brand950 },
  predictorBox: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...COLORS.cardShadow,
  },
  segmentRow: { flexDirection: 'row', backgroundColor: COLORS.bg, borderRadius: 12, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  segActive: { backgroundColor: COLORS.brand900 },
  segText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  segTextActive: { color: COLORS.white },
  marksGrid: { flexDirection: 'row', gap: 8 },
  markCol: { flex: 1 },
  markLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted, marginBottom: 4 },
  markInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 7,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    backgroundColor: COLORS.bg,
  },
  cutoffRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  cutoffLabel: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  cutoffInput: {
    width: 90,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.brand950,
    textAlign: 'center',
    backgroundColor: COLORS.bg,
  },
  filterMiniLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, marginBottom: -4 },
  commRow: { gap: 7 },
  commChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  commChipActive: { backgroundColor: COLORS.accent500, borderColor: COLORS.accent500 },
  commText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  commTextActive: { color: COLORS.white },
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  itemTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, marginTop: 2 },
  itemSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3, lineHeight: 17 },
  metaLine: { fontSize: 11.5, fontWeight: '700', color: COLORS.accent600, marginTop: 5 },
  bandPill: {
    fontSize: 10.5,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  smallBtn: {
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: COLORS.accent50,
    borderWidth: 1,
    borderColor: COLORS.accent100,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  smallBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.accent600 },
  savedBtn: { backgroundColor: COLORS.emeraldBg, borderColor: COLORS.emeraldBg },
  savedBtnText: { color: COLORS.emeraldText },
  addCustomRow: { flexDirection: 'row', gap: 8 },
  addCustomInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.text,
  },
  addCustomBtn: { backgroundColor: COLORS.accent500, borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center' },
  addCustomBtnText: { fontSize: 12.5, fontWeight: '800', color: COLORS.white },
  removeBtn: { padding: 7, borderRadius: 10, backgroundColor: COLORS.redBg },
  progressCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  pctText: { fontSize: 12, fontWeight: '800', color: COLORS.accent600 },
  progressTrack: { height: 7, borderRadius: 999, backgroundColor: COLORS.bg, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.accent500, borderRadius: 999 },
  windowPill: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.accent600,
    backgroundColor: COLORS.accent50,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  agencyLink: { fontSize: 12, fontWeight: '700', color: COLORS.brand800, textDecorationLine: 'underline', marginTop: 4 },
  discountBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.emeraldText,
    backgroundColor: COLORS.emeraldBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  compareBox: { marginTop: 8, backgroundColor: COLORS.bg, borderRadius: 12, padding: 10, gap: 4 },
  compareLine: { fontSize: 11.5, color: COLORS.textMuted, lineHeight: 16 },
  compareKey: { fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', marginTop: 24 },
  remDateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  remDateText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  remRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 6,
  },
});
