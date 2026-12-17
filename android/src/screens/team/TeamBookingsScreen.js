import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';

const STATUS_FILTERS = ['All', 'Pending', 'Scheduled', 'Cancelled'];

export default function TeamBookingsScreen({ bookings, onUpdateStatus }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const q = query.trim().toLowerCase();
  const filtered = bookings.filter((bk) => {
    const matchStatus = statusFilter === 'All' || bk.status === statusFilter;
    const matchQ =
      !q ||
      bk.studentName.toLowerCase().includes(q) ||
      bk.sessionType.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  return (
    <View style={styles.wrap}>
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {STATUS_FILTERS.map((sf) => (
          <Pressable
            key={sf}
            onPress={() => setStatusFilter(sf)}
            style={[styles.chip, statusFilter === sf && styles.chipActive]}
          >
            <Text style={[styles.chipText, statusFilter === sf && styles.chipTextActive]}>
              {t(sf.toLowerCase())}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.heading}>{t('counsellingBookingsCount', { count: filtered.length })}</Text>
      {filtered.map((bk) => (
        <View key={bk.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.title}>{bk.studentName}</Text>
            <StatusBadge status={bk.status} />
          </View>
          <Text style={styles.topic}>{bk.sessionType}</Text>
          <Text style={styles.meta}>{bk.date} · {bk.timeSlot} · {bk.mode}</Text>

          <View style={styles.actionsRow}>
            <Pressable onPress={() => onUpdateStatus(bk.id, 'Scheduled')} style={styles.approveBtn}>
              <Text style={styles.approveText}>{t('scheduleBtn')}</Text>
            </Pressable>
            <Pressable onPress={() => onUpdateStatus(bk.id, 'Cancelled')} style={styles.rejectBtn}>
              <Text style={styles.rejectText}>{t('cancelBtn')}</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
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
  heading: { fontSize: 15, fontWeight: '800', color: COLORS.brand950 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, flex: 1 },
  topic: { fontSize: 13, fontWeight: '700', color: COLORS.brand800, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  approveBtn: { flex: 1, backgroundColor: COLORS.emeraldBg, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  approveText: { fontSize: 12, fontWeight: '800', color: COLORS.emeraldText },
  rejectBtn: { flex: 1, backgroundColor: COLORS.redBg, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  rejectText: { fontSize: 12, fontWeight: '800', color: COLORS.redText },
});
