import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { INITIAL_SHORTLISTED } from '../../data/mobileData';
import { COLORS } from '../../theme/colors';

export default function TeamShortlistedScreen() {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const filtered = INITIAL_SHORTLISTED.filter(
    (item) =>
      !q ||
      item.studentName.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.meta.toLowerCase().includes(q)
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="bookmark-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>ADMISSION JOURNEY</Text>
        </View>
        <Text style={styles.headerTitle}>Shortlisted colleges</Text>
        <Text style={styles.headerSub}>
          View colleges shortlisted by students and their target courses.
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search student, college, course..."
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.countText}>Shortlisted colleges ({filtered.length})</Text>

      {filtered.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.studentName}>{item.studentName}</Text>
            <Text style={styles.dateText}>{item.createdAt}</Text>
          </View>
          <Text style={styles.email}>{item.studentEmail}</Text>
          <Text style={styles.collegeTitle}>{item.title}</Text>
          <Text style={styles.metaText}>{item.meta}</Text>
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  studentName: { fontSize: 14, fontWeight: '800', color: COLORS.brand900 },
  dateText: { fontSize: 11, fontWeight: '600', color: COLORS.textLight },
  email: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  collegeTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.text, marginTop: 8 },
  metaText: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
});
