import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];

export default function TeamApprovalsScreen({ approvals, onUpdateApproval }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const q = query.trim().toLowerCase();
  const filtered = approvals.filter((ap) => {
    const matchStatus = statusFilter === 'All' || ap.status === statusFilter;
    const matchQ =
      !q ||
      ap.studentName.toLowerCase().includes(q) ||
      ap.title.toLowerCase().includes(q) ||
      ap.kind.toLowerCase().includes(q);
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

      <Text style={styles.heading}>{t('approvalQueueCount', { count: filtered.length })}</Text>
      {filtered.map((ap) => (
        <View key={ap.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.title}>{ap.studentName}</Text>
            <StatusBadge status={ap.status} />
          </View>
          <Text style={styles.kind}>{ap.kind}</Text>
          <Text style={styles.itemTitle}>{ap.title}</Text>

          <View style={styles.actionsRow}>
            <Pressable onPress={() => onUpdateApproval(ap.id, 'Approved')} style={styles.approveBtn}>
              <Text style={styles.approveText}>{t('approveBtn')}</Text>
            </Pressable>
            <Pressable onPress={() => onUpdateApproval(ap.id, 'Rejected')} style={styles.rejectBtn}>
              <Text style={styles.rejectText}>{t('rejectBtn')}</Text>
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
  kind: { fontSize: 11, fontWeight: '700', color: COLORS.accent600, marginTop: 4 },
  itemTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  approveBtn: { flex: 1, backgroundColor: COLORS.emeraldBg, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  approveText: { fontSize: 12, fontWeight: '800', color: COLORS.emeraldText },
  rejectBtn: { flex: 1, backgroundColor: COLORS.redBg, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  rejectText: { fontSize: 12, fontWeight: '800', color: COLORS.redText },
});
