import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { COLORS } from '../../theme/colors';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];

export default function TeamActivityQueue({
  eyebrow,
  title,
  subtitle,
  iconName = 'checkmark-circle-outline',
  items,
  placeholder = 'Search student, title...',
  emptyText = 'No items match your filter.',
  onUpdateStatus,
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const st = item.status || 'Pending';
    const matchStatus = statusFilter === 'All' || st === statusFilter;
    const matchQ =
      !q ||
      (item.studentName || '').toLowerCase().includes(q) ||
      (item.title || '').toLowerCase().includes(q) ||
      (item.meta || '').toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name={iconName} size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>{eyebrow}</Text>
        </View>
        <Text style={styles.headerTitle}>{title}</Text>
        <Text style={styles.headerSub}>{subtitle}</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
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
        {STATUS_FILTERS.map((sf) => (
          <Pressable
            key={sf}
            onPress={() => setStatusFilter(sf)}
            style={[styles.chip, statusFilter === sf && styles.chipActive]}
          >
            <Text style={[styles.chipText, statusFilter === sf && styles.chipTextActive]}>
              {sf === 'All' ? 'All status' : sf}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.countText}>
        {title} ({filtered.length})
      </Text>

      {filtered.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>{emptyText}</Text>
        </View>
      ) : (
        filtered.map((item) => {
          const st = item.status || 'Pending';
          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>{item.studentName || 'Student'}</Text>
                  {item.studentEmail ? <Text style={styles.email}>{item.studentEmail}</Text> : null}
                </View>
                <StatusBadge status={st} />
              </View>
              <Text style={styles.itemTitle}>{item.title}</Text>
              {item.meta ? <Text style={styles.meta}>{item.meta}</Text> : null}
              {item.createdAt ? <Text style={styles.dateText}>Date: {item.createdAt}</Text> : null}

              <View style={styles.actionsRow}>
                <Pressable
                  onPress={() => onUpdateStatus(item.id, 'Approved')}
                  style={styles.approveBtn}
                >
                  <Text style={styles.approveText}>Approve</Text>
                </Pressable>
                <Pressable
                  onPress={() => onUpdateStatus(item.id, 'Rejected')}
                  style={styles.rejectBtn}
                >
                  <Text style={styles.rejectText}>Reject</Text>
                </Pressable>
              </View>
            </View>
          );
        })
      )}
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
  eyebrowText: { fontSize: 10.5, fontWeight: '800', color: COLORS.accent600, letterSpacing: 0.7, textTransform: 'uppercase' },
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
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  emptyText: { fontSize: 12.5, color: COLORS.textMuted },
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
  email: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  itemTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.text, marginTop: 8 },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  dateText: { fontSize: 11, color: COLORS.textLight, marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  approveBtn: { flex: 1, backgroundColor: COLORS.emeraldBg, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  approveText: { fontSize: 12, fontWeight: '800', color: COLORS.emeraldText },
  rejectBtn: { flex: 1, backgroundColor: COLORS.redBg, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  rejectText: { fontSize: 12, fontWeight: '800', color: COLORS.redText },
});
