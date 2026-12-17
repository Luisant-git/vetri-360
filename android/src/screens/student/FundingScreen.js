import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { ENTRANCE_EXAMS, SCHOLARSHIPS } from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';

const EXAM_CATS = ['All', 'Engineering', 'Medical', 'Central & General', 'Law & Design'];

export default function FundingScreen() {
  const { lang, t } = useLanguage();
  const [subTab, setSubTab] = useState('schol');
  const [query, setQuery] = useState('');
  const [examCat, setExamCat] = useState('All');
  const [openScholarship, setOpenScholarship] = useState(null);

  const q = query.trim().toLowerCase();
  const filteredScholarships = SCHOLARSHIPS.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.criteria.toLowerCase().includes(q) ||
      (s.whoCanApply?.department || '').toLowerCase().includes(q)
  );

  const filteredExams = ENTRANCE_EXAMS.filter((ex) => {
    const matchCat = examCat === 'All' || ex.category === examCat;
    const matchQ =
      !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.courses.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="ribbon-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>
            {lang === 'ta' ? 'உதவித்தொகை & நுழைவுத் தேர்வுகள்' : 'SCHOLARSHIPS & ENTRANCE EXAMS'}
          </Text>
        </View>
        <Text style={styles.headerTitle}>
          {lang === 'ta' ? 'உதவித்தொகை & நுழைவுத் தேர்வுகள்' : 'Scholarships & entrance exams'}
        </Text>

        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => setSubTab('schol')}
            style={[styles.segBtn, subTab === 'schol' && styles.segActive]}
          >
            <Text style={[styles.segText, subTab === 'schol' && styles.segTextActive]}>
              {t('scholarships')} ({SCHOLARSHIPS.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSubTab('exams')}
            style={[styles.segBtn, subTab === 'exams' && styles.segActive]}
          >
            <Text style={[styles.segText, subTab === 'exams' && styles.segTextActive]}>
              {lang === 'ta' ? 'நுழைவுத் தேர்வுகள்' : 'Entrance exams'} ({ENTRANCE_EXAMS.length})
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={`${t('search')}...`}
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      {subTab === 'schol' ? (
        filteredScholarships.map((s) => {
          const isOpen = openScholarship === s.name;
          return (
            <View key={s.name} style={styles.card}>
              <Pressable onPress={() => setOpenScholarship(isOpen ? null : s.name)}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle}>{s.name}</Text>
                  <Text style={styles.amountBadge}>{s.amount}</Text>
                </View>
                <Text style={styles.cardSub}>{s.criteria}</Text>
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
              </Pressable>

              {isOpen && s.whoCanApply ? (
                <View style={styles.whoBox}>
                  <Text style={styles.whoLine}><Text style={styles.whoKey}>Course: </Text>{s.whoCanApply.course}</Text>
                  <Text style={styles.whoLine}><Text style={styles.whoKey}>Community: </Text>{s.whoCanApply.community}</Text>
                  <Text style={styles.whoLine}><Text style={styles.whoKey}>Gender: </Text>{s.whoCanApply.gender}</Text>
                  <Text style={styles.whoLine}><Text style={styles.whoKey}>Income limit: </Text>{s.whoCanApply.incomeLimit}</Text>
                  <Text style={styles.whoLine}><Text style={styles.whoKey}>Other: </Text>{s.whoCanApply.other}</Text>
                  <Text style={styles.whoLine}><Text style={styles.whoKey}>Department: </Text>{s.whoCanApply.department}</Text>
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
        })
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {EXAM_CATS.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setExamCat(cat)}
                style={[styles.chip, examCat === cat && styles.chipActive]}
              >
                <Text style={[styles.chipText, examCat === cat && styles.chipTextActive]}>
                  {cat === 'All' ? t('all') : cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {filteredExams.map((ex) => (
            <View key={ex.name} style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>{ex.name}</Text>
                <Text style={styles.feeBadge}>{ex.fee}</Text>
              </View>
              <Text style={styles.cardSub}>
                {ex.courses} · {ex.schedule}
              </Text>
              {ex.portalUrl ? (
                <Pressable onPress={() => Linking.openURL(ex.portalUrl)} style={styles.applyPortalBtn}>
                  <Text style={styles.applyPortalText}>
                    {ex.portal}
                  </Text>
                  <Ionicons name="open-outline" size={13} color={COLORS.white} />
                </Pressable>
              ) : null}
            </View>
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.brand900, marginTop: 4, marginBottom: 12 },
  segmentRow: { flexDirection: 'row', backgroundColor: COLORS.bg, borderRadius: 12, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  segActive: { backgroundColor: COLORS.accent500 },
  segText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  segTextActive: { color: COLORS.white },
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
  filterRow: { gap: 8 },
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, flex: 1 },
  amountBadge: { fontSize: 11, fontWeight: '800', color: COLORS.emeraldText, backgroundColor: COLORS.emeraldBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  feeBadge: { fontSize: 11, fontWeight: '800', color: COLORS.amberText, backgroundColor: COLORS.amberBg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  cardSub: { fontSize: 12, color: COLORS.textMuted, lineHeight: 18, marginTop: 6 },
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
  whoBox: {
    marginTop: 8,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 3,
  },
  whoLine: { fontSize: 11.5, color: COLORS.textMuted, lineHeight: 16 },
  whoKey: { fontWeight: '700', color: COLORS.text },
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
});
