import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { INITIAL_MENTORS } from '../../data/mobileData';
import { COLORS } from '../../theme/colors';

const LEVELS = ['All', 'Master', 'Main', 'Sub'];

export default function TeamMentorsScreen() {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All');

  const q = query.trim().toLowerCase();
  const filtered = INITIAL_MENTORS.filter((m) => {
    const matchLevel = level === 'All' || m.level === level;
    const matchQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.area.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q);
    return matchLevel && matchQ;
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="git-network-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>MENTORS & REFERRALS</Text>
        </View>
        <Text style={styles.headerTitle}>Mentors</Text>
        <Text style={styles.headerSub}>
          Master, Main, and Sub partner mentors with leads, admissions, and commission tiers.
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search mentor name, area, or ID..."
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {LEVELS.map((lv) => (
          <Pressable
            key={lv}
            onPress={() => setLevel(lv)}
            style={[styles.chip, level === lv && styles.chipActive]}
          >
            <Text style={[styles.chipText, level === lv && styles.chipTextActive]}>{lv}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.countText}>Mentors ({filtered.length})</Text>

      {filtered.map((ag) => (
        <View key={ag.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.idText}>{ag.id} · {ag.level}</Text>
              <Text style={styles.name}>{ag.name}</Text>
            </View>
            <StatusBadge status={ag.status} />
          </View>
          <Text style={styles.metaText}>
            Area: {ag.area} · Reports to: {ag.reportsTo}
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Text style={styles.statVal}>{ag.leads}</Text>
              <Text style={styles.statLbl}>Leads</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statVal}>{ag.admissions}</Text>
              <Text style={styles.statLbl}>Admissions</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statVal}>{ag.commissionPct}%</Text>
              <Text style={styles.statLbl}>Commission</Text>
            </View>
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
  filterRow: { gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brand900, borderColor: COLORS.brand900 },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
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
  idText: { fontSize: 11, fontWeight: '700', color: COLORS.accent600 },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.brand900, marginTop: 2 },
  metaText: { fontSize: 12, color: COLORS.textMuted, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  statPill: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statVal: { fontSize: 14, fontWeight: '800', color: COLORS.brand900 },
  statLbl: { fontSize: 10.5, fontWeight: '600', color: COLORS.textMuted, marginTop: 2 },
});
