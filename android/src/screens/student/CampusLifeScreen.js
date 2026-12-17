import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { HOSTELS_LIST, INITIAL_REVIEWS, MOCK_SETS, REVIEW_LABELS } from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';
import SelectField from '../../components/SelectModal';

const YEARS = ['1st year', '2nd year', '3rd year', 'Final year', 'Alumni'];
const HOSTEL_CITIES = ['All', 'Perambalur', 'Trichy', 'Ariyalur', 'Chennai'];

export default function CampusLifeScreen() {
  const { lang, t } = useLanguage();
  const [subTab, setSubTab] = useState('mock');
  const [selectedMock, setSelectedMock] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [mockHistory, setMockHistory] = useState([]);

  const [cityFilter, setCityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [hostelVisits, setHostelVisits] = useState([]);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [college, setCollege] = useState('');
  const [year, setYear] = useState('1st year');
  const [ratings, setRatings] = useState([4, 4, 4, 4]);
  const [text, setText] = useState('');

  const activeMock = MOCK_SETS[selectedMock] || MOCK_SETS[0];
  const score = activeMock.questions.reduce(
    (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
    0
  );

  const filteredHostels = HOSTELS_LIST.filter(
    (h) =>
      (cityFilter === 'All' || h.loc === cityFilter) &&
      (typeFilter === 'All' || h.type === typeFilter)
  );

  const addReview = () => {
    if (!college.trim() || !text.trim()) return;
    setReviews((prev) => [
      {
        id: `r-${Date.now()}`,
        college: college.trim(),
        name: 'Student',
        year,
        ratings: [...ratings],
        status: 'Pending verification',
        text: text.trim(),
      },
      ...prev,
    ]);
    setCollege('');
    setRatings([4, 4, 4, 4]);
    setText('');
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="school-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>
            {lang === 'ta' ? 'பயிற்சி & கல்லூரி வாழ்க்கை' : 'PRACTICE & CAMPUS LIFE'}
          </Text>
        </View>
        <Text style={styles.headerTitle}>
          {lang === 'ta' ? 'பயிற்சி & கல்லூரி வாழ்க்கை' : 'Practice & campus life'}
        </Text>
        <Text style={styles.headerSub}>
          {lang === 'ta'
            ? 'மாதிரித் தேர்வுகள் எழுதுங்கள், மாணவர் மதிப்புரைகளைப் பாருங்கள், விடுதி தேடுங்கள்.'
            : 'Practice quick mock tests, read student reviews, and find verified hostels.'}
        </Text>

        <View style={styles.segmentRow}>
          {[
            { id: 'mock', label: t('mockTests') },
            { id: 'reviews', label: t('studentReviews') },
            { id: 'hostels', label: t('hostelsPgs') },
          ].map((tabItem) => (
            <Pressable
              key={tabItem.id}
              onPress={() => setSubTab(tabItem.id)}
              style={[styles.segBtn, subTab === tabItem.id && styles.segActive]}
            >
              <Text style={[styles.segText, subTab === tabItem.id && styles.segTextActive]}>
                {tabItem.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {subTab === 'mock' ? (
        <View style={styles.listGap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {MOCK_SETS.map((m, idx) => (
              <Pressable
                key={m.title}
                onPress={() => {
                  setSelectedMock(idx);
                  setAnswers({});
                  setSubmitted(false);
                }}
                style={[styles.chip, selectedMock === idx && styles.chipActive]}
              >
                <Text style={[styles.chipText, selectedMock === idx && styles.chipTextActive]}>
                  {m.title}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {activeMock.questions.map((q, qIdx) => (
            <View key={q.q} style={styles.card}>
              <Text style={styles.qTitle}>Q{qIdx + 1}. {q.q}</Text>
              <View style={styles.optList}>
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[qIdx] === optIdx;
                  const isCorrect = submitted && q.answer === optIdx;
                  const isWrong = submitted && chosen && q.answer !== optIdx;
                  const letter = String.fromCharCode(65 + optIdx);
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => !submitted && setAnswers((p) => ({ ...p, [qIdx]: optIdx }))}
                      style={[
                        styles.optBtn,
                        chosen && !submitted && styles.optChosen,
                        isCorrect && styles.optCorrect,
                        isWrong && styles.optWrong,
                      ]}
                    >
                      <View
                        style={[
                          styles.optBadge,
                          chosen && !submitted && styles.optBadgeChosen,
                          isCorrect && styles.optBadgeCorrect,
                          isWrong && styles.optBadgeWrong,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optBadgeText,
                            (chosen || isCorrect || isWrong) && { color: COLORS.white },
                          ]}
                        >
                          {letter}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.optText,
                          chosen && !submitted && styles.optTextChosen,
                          isCorrect && { color: COLORS.emeraldText, fontWeight: '800' },
                          isWrong && { color: COLORS.redText, fontWeight: '700' },
                        ]}
                      >
                        {opt}
                      </Text>
                      {chosen && !submitted ? (
                        <Ionicons name="checkmark-circle" size={18} color={COLORS.accent500} />
                      ) : isCorrect ? (
                        <Ionicons name="checkmark-circle" size={18} color={COLORS.emeraldText} />
                      ) : isWrong ? (
                        <Ionicons name="close-circle" size={18} color={COLORS.redText} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          <Pressable
            onPress={() => {
              if (!submitted) {
                setSubmitted(true);
                setMockHistory((prev) => [
                  {
                    date: new Date().toISOString().slice(0, 10),
                    set: activeMock.title,
                    score,
                    total: activeMock.questions.length,
                  },
                  ...prev,
                ]);
              }
            }}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>
              {submitted
                ? t('mockScore', { score, total: activeMock.questions.length })
                : t('submitMock')}
            </Text>
          </Pressable>

          {mockHistory.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {lang === 'ta' ? 'என் மதிப்பெண்கள்' : 'My scores'} ({mockHistory.length})
              </Text>
              {mockHistory.slice(0, 6).map((item, idx) => (
                <View key={idx} style={styles.scoreRow}>
                  <Text style={styles.scoreSet}>{item.set}</Text>
                  <Text style={styles.scoreDate}>{item.date}</Text>
                  <Text style={styles.scoreVal}>
                    {item.score} / {item.total}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : subTab === 'reviews' ? (
        <View style={styles.listGap}>
          {reviews.map((r) => {
            const isLive = r.status === 'Live';
            return (
              <View key={r.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{r.college}</Text>
                    <Text style={styles.cardMeta}>{r.name} · {r.year}</Text>
                  </View>
                  <Text
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: isLive ? COLORS.emeraldBg : COLORS.amberBg,
                        color: isLive ? COLORS.emeraldText : COLORS.amberText,
                      },
                    ]}
                  >
                    {r.status || 'Live'}
                  </Text>
                </View>

                <View style={styles.ratingChipsWrap}>
                  {REVIEW_LABELS.map((lab, idx) => (
                    <View key={lab} style={styles.ratingChip}>
                      <Text style={styles.ratingChipLabel}>{lab}:</Text>
                      <Ionicons name="star" size={11} color={COLORS.accent500} />
                      <Text style={styles.ratingChipVal}>{r.ratings?.[idx] ?? 4}/5</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.cardBody}>{r.text}</Text>
              </View>
            );
          })}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('shareReview')}</Text>
            <TextInput
              value={college}
              onChangeText={setCollege}
              placeholder={t('collegeNamePlaceholder')}
              placeholderTextColor={COLORS.textLight}
              style={styles.input}
            />
            <SelectField
              label="Year"
              value={year}
              options={YEARS}
              onSelect={setYear}
            />
            <View style={styles.rateSelectGrid}>
              {REVIEW_LABELS.map((lab, idx) => (
                <View key={lab} style={styles.rateSelectCol}>
                  <SelectField
                    label={lab}
                    value={String(ratings[idx])}
                    options={['5', '4', '3', '2', '1'].map((n) => ({
                      value: n,
                      label: `${n}/5`,
                    }))}
                    onSelect={(val) => {
                      const next = [...ratings];
                      next[idx] = Number(val);
                      setRatings(next);
                    }}
                  />
                </View>
              ))}
            </View>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Teaching, labs, placement, hostel, food, safety…"
              placeholderTextColor={COLORS.textLight}
              multiline
              style={[styles.input, { minHeight: 68 }]}
            />
            <Pressable onPress={addReview} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>{t('postReview')}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.listGap}>
          <View style={styles.filterRow}>
            {['All', 'Boys', 'Girls'].map((tp) => (
              <Pressable
                key={tp}
                onPress={() => setTypeFilter(tp)}
                style={[styles.chip, typeFilter === tp && styles.chipActive]}
              >
                <Text style={[styles.chipText, typeFilter === tp && styles.chipTextActive]}>
                  {tp === 'All' ? t('all') : tp}
                </Text>
              </Pressable>
            ))}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {HOSTEL_CITIES.map((city) => (
              <Pressable
                key={city}
                onPress={() => setCityFilter(city)}
                style={[styles.chip, cityFilter === city && styles.chipActiveOrange]}
              >
                <Text style={[styles.chipText, cityFilter === city && styles.chipTextActive]}>
                  {city === 'All' ? t('all') : city}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          {filteredHostels.map((h) => {
            const requested = hostelVisits.includes(h.name);
            return (
              <View key={h.name} style={styles.card}>
                <Text style={styles.hostelTypePill}>{h.type} · {h.loc}</Text>
                <Text style={[styles.cardTitle, { marginTop: 6 }]}>{h.name}</Text>
                {h.near ? <Text style={styles.cardMeta}>{h.near}</Text> : null}
                <Text style={styles.cardSub}>{h.food}</Text>

                <View style={styles.hostelFooter}>
                  <Text style={styles.rentVal}>{h.rent}</Text>
                  <Pressable
                    onPress={() => {
                      if (!requested) setHostelVisits((p) => [...p, h.name]);
                    }}
                    style={[styles.visitBtn, requested && styles.visitBtnPending]}
                  >
                    <Text style={[styles.visitBtnText, requested && { color: COLORS.amberText }]}>
                      {requested ? 'Visit requested · Pending' : 'Request visit'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, marginBottom: 12, lineHeight: 17 },
  segmentRow: { flexDirection: 'row', backgroundColor: COLORS.bg, borderRadius: 12, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  segActive: { backgroundColor: COLORS.accent500 },
  segText: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  segTextActive: { color: COLORS.white },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brand900, borderColor: COLORS.brand900 },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  qTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand950, marginBottom: 8 },
  optList: { gap: 6 },
  optBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 10,
    backgroundColor: COLORS.bg,
  },
  optChosen: { borderColor: COLORS.accent500, backgroundColor: COLORS.accent50 },
  optCorrect: { borderColor: COLORS.emeraldText, backgroundColor: COLORS.emeraldBg },
  optWrong: { borderColor: COLORS.redText, backgroundColor: COLORS.redBg },
  optBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optBadgeChosen: { backgroundColor: COLORS.accent500, borderColor: COLORS.accent500 },
  optBadgeCorrect: { backgroundColor: COLORS.emeraldText, borderColor: COLORS.emeraldText },
  optBadgeWrong: { backgroundColor: COLORS.redText, borderColor: COLORS.redText },
  optBadgeText: { fontSize: 11, fontWeight: '800', color: COLORS.textMuted },
  optText: { flex: 1, fontSize: 12.5, fontWeight: '600', color: COLORS.text },
  optTextChosen: { color: COLORS.brand950, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, flex: 1 },
  priceBadge: { fontSize: 12, fontWeight: '800', color: COLORS.emeraldText, backgroundColor: COLORS.emeraldBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  rating: { fontSize: 12, fontWeight: '800', color: COLORS.accent600 },
  cardMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  cardSub: { fontSize: 12, color: COLORS.brand800, fontWeight: '600', marginTop: 6 },
  cardBody: { fontSize: 13, color: COLORS.text, lineHeight: 19, marginTop: 6 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, color: COLORS.text, backgroundColor: COLORS.bg, marginTop: 10 },
  primaryBtn: { marginTop: 6, backgroundColor: COLORS.accent500, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  primaryBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  scoreSet: { flex: 1, fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  scoreDate: { fontSize: 11, color: COLORS.textMuted },
  scoreVal: { fontSize: 12.5, fontWeight: '800', color: COLORS.brand900 },
  chipActiveOrange: { backgroundColor: COLORS.accent500, borderColor: COLORS.accent500 },
  statusPill: {
    fontSize: 10.5,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  ratingChipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  ratingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.brand50,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  ratingChipLabel: { fontSize: 11, fontWeight: '700', color: COLORS.brand900 },
  ratingChipVal: { fontSize: 11, fontWeight: '800', color: COLORS.brand950 },
  rateSelectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rateSelectCol: { width: '48%' },
  hostelTypePill: {
    alignSelf: 'flex-start',
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.brand800,
    backgroundColor: COLORS.brand50,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  hostelFooter: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rentVal: { fontSize: 14, fontWeight: '800', color: COLORS.brand950 },
  visitBtn: {
    backgroundColor: COLORS.accent50,
    borderWidth: 1,
    borderColor: COLORS.accent100,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  visitBtnPending: { backgroundColor: COLORS.amberBg, borderColor: COLORS.amberBg },
  visitBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.accent600 },
});
