import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { INITIAL_MOCK_SCORES, MOCK_SETS } from '../../data/mobileData';
import { COLORS } from '../../theme/colors';

export default function TeamMockMarksScreen() {
  const [query, setQuery] = useState('');
  const [selectedSheet, setSelectedSheet] = useState(null);

  const q = query.trim().toLowerCase();
  const filtered = INITIAL_MOCK_SCORES.filter(
    (m) =>
      !q ||
      m.studentName.toLowerCase().includes(q) ||
      m.title.toLowerCase().includes(q)
  );

  if (selectedSheet) {
    const mockSet = MOCK_SETS.find((s) => s.title === selectedSheet.title);
    const ans = selectedSheet.ans || {};
    return (
      <View style={styles.wrap}>
        <Pressable onPress={() => setSelectedSheet(null)} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={15} color={COLORS.brand800} />
          <Text style={styles.backBtnText}>Back to mock marks</Text>
        </Pressable>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrowText}>
                ATTENDED TEST SHEET · {selectedSheet.createdAt}
              </Text>
              <Text style={styles.headerTitle}>{selectedSheet.title}</Text>
              <Text style={styles.metaText}>
                {selectedSheet.studentName} ({selectedSheet.studentEmail})
              </Text>
            </View>
            <Text style={styles.scoreBadge}>Score: {selectedSheet.meta}</Text>
          </View>

          <View style={{ marginTop: 12 }}>
            {!mockSet ? (
              <Text style={styles.metaText}>Question set details not found.</Text>
            ) : (
              mockSet.questions.map((question, qi) => {
                const chosen = ans[qi];
                const ok = chosen === question.answer;
                return (
                  <View key={question.q} style={styles.qRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.qTitle}>
                        {qi + 1}. {question.q}
                      </Text>
                      <Text style={styles.qSub}>
                        {ok
                          ? `✓ Student answered: ${question.options[question.answer]}`
                          : `✗ Student answered: ${chosen != null ? question.options[chosen] : 'Not answered'} · Correct: ${question.options[question.answer]}`}
                      </Text>
                    </View>
                    <Text style={[styles.statusTag, ok ? styles.tagOk : styles.tagBad]}>
                      {ok ? 'Correct' : 'Wrong'}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="ribbon-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>PRACTICE & CAMPUS LIFE</Text>
        </View>
        <Text style={styles.headerTitle}>Practice mock marks</Text>
        <Text style={styles.headerSub}>
          View student mock test scores and inspect attended test sheets.
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search student or subject..."
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.countText}>Mock test scores ({filtered.length})</Text>

      {filtered.map((m) => (
        <View key={m.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.studentName}>{m.studentName}</Text>
              <Text style={styles.metaText}>{m.studentEmail}</Text>
            </View>
            <Text style={styles.scoreBadge}>{m.meta}</Text>
          </View>
          <Text style={styles.subjectTitle}>{m.title}</Text>
          <View style={styles.footerRow}>
            <Text style={styles.metaText}>Date: {m.createdAt}</Text>
            <Pressable onPress={() => setSelectedSheet(m)} style={styles.viewBtn}>
              <Ionicons name="eye-outline" size={14} color={COLORS.brand800} />
              <Text style={styles.viewBtnText}>View sheet</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  headerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrowText: { fontSize: 10.5, fontWeight: '800', color: COLORS.accent600, letterSpacing: 0.7 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 3, lineHeight: 17 },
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
  countText: { fontSize: 14, fontWeight: '800', color: COLORS.brand950 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  studentName: { fontSize: 14, fontWeight: '800', color: COLORS.brand900 },
  subjectTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text, marginTop: 8 },
  metaText: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  scoreBadge: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.brand900,
    backgroundColor: COLORS.brand50,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  viewBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  viewBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.brand800 },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.brand800 },
  qRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  qTitle: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  qSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 3 },
  statusTag: { fontSize: 10.5, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  tagOk: { backgroundColor: COLORS.emeraldBg, color: COLORS.emeraldText },
  tagBad: { backgroundColor: COLORS.redBg, color: COLORS.redText },
});
