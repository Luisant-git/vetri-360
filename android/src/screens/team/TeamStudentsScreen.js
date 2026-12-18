import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SelectField from '../../components/SelectModal';
import { INITIAL_MENTORS } from '../../data/mobileData';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';

const STAGES = ['All', '10th', '11th', '12th', 'Diploma', 'UG', 'PG'];

export default function TeamStudentsScreen({ students, isAdmin = false, onOpenCreateStudent }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [referredByFilter, setReferredByFilter] = useState('All');

  const filtered = students.filter((s) => {
    const matchStage = stageFilter === 'All' || s.educationLevel === stageFilter;
    const matchRef =
      referredByFilter === 'All' ||
      (s.referredBy || 'Admin (Direct)') === referredByFilter;
    const matchQ =
      !query.trim() ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.course.toLowerCase().includes(query.toLowerCase()) ||
      s.educationLevel.toLowerCase().includes(query.toLowerCase());
    return matchStage && matchRef && matchQ;
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={17} color={COLORS.textLight} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchStudentPlaceholder')}
            placeholderTextColor={COLORS.textLight}
            style={styles.searchInput}
          />
        </View>
        {isAdmin ? (
          <Pressable onPress={onOpenCreateStudent} style={styles.addBtn}>
            <Text style={styles.addBtnText}>{t('addBtn')}</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {STAGES.map((st) => (
          <Pressable
            key={st}
            onPress={() => setStageFilter(st)}
            style={[styles.chip, stageFilter === st && styles.chipActive]}
          >
            <Text style={[styles.chipText, stageFilter === st && styles.chipTextActive]}>
              {st === 'All' ? t('all') : st}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <SelectField
        value={referredByFilter}
        placeholder="All referrers"
        options={[
          { value: 'All', label: 'All referrers' },
          { value: 'Admin (Direct)', label: 'Admin (Direct)' },
          ...INITIAL_MENTORS.map((m) => ({
            value: `${m.name} / ${m.id}`,
            label: `${m.name} (${m.id})`,
          })),
        ]}
        onSelect={(val) => setReferredByFilter(val || 'All')}
      />

      {filtered.map((s) => (
        <View key={s.email} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.name}>{s.name}</Text>
            <Text style={styles.stageBadge}>{s.educationLevel}</Text>
          </View>
          <Text style={styles.email}>{s.email}</Text>
          <Text style={styles.course}>{s.course}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{t('communityLabel')}: {s.community}</Text>
            <Text style={styles.metaText}>{t('refLabel')}: {s.referredBy}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  topRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text, padding: 0 },
  filterRow: { gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brand900, borderColor: COLORS.brand900 },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  addBtn: { backgroundColor: COLORS.accent500, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11 },
  addBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontSize: 14, fontWeight: '800', color: COLORS.brand950 },
  stageBadge: { fontSize: 11, fontWeight: '800', color: COLORS.brand800, backgroundColor: COLORS.brand50, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  email: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  course: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 6 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  metaText: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
});
