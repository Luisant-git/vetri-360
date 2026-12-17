import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { COLORS } from '../../theme/colors';

export default function TeamReviewsScreen({ reviews, onVerify, onRemove }) {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const filtered = reviews.filter(
    (r) =>
      !q ||
      r.college.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.text.toLowerCase().includes(q)
  );

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="chatbox-ellipses-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>REVIEW MODERATION</Text>
        </View>
        <Text style={styles.headerTitle}>College reviews</Text>
        <Text style={styles.headerSub}>
          Verify or remove student-submitted college reviews.
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search student, college, review..."
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.countText}>College reviews moderation ({filtered.length})</Text>

      {filtered.map((r) => (
        <View key={r.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.collegeTitle}>{r.college}</Text>
              <Text style={styles.metaText}>
                by {r.name} ({r.year})
              </Text>
            </View>
            <StatusBadge status={r.status === 'Verified' || r.status === 'Live' ? 'Approved' : 'Pending'} />
          </View>
          <Text style={styles.bodyText}>{r.text}</Text>

          <View style={styles.actionsRow}>
            {r.status !== 'Verified' ? (
              <Pressable onPress={() => onVerify(r.id)} style={styles.verifyBtn}>
                <Ionicons name="checkmark-circle-outline" size={14} color={COLORS.white} />
                <Text style={styles.verifyBtnText}>Verify</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => onRemove(r.id)} style={styles.removeBtn}>
              <Ionicons name="trash-outline" size={14} color={COLORS.redText} />
              <Text style={styles.removeBtnText}>Remove</Text>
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
  collegeTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand900 },
  metaText: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  bodyText: { fontSize: 12.5, color: COLORS.text, lineHeight: 18, marginTop: 8 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  verifyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.emeraldText,
    borderRadius: 10,
    paddingVertical: 9,
  },
  verifyBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.white },
  removeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.redBg,
    borderRadius: 10,
    paddingVertical: 9,
  },
  removeBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.redText },
});
