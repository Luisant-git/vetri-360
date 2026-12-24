import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SelectField from '../../components/SelectModal';
import { INITIAL_MENTORS } from '../../data/mobileData';
import { MOBILE_TYPE_LABELS } from '../../utils/studentRegistration';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';

const STAGES = ['All', '10th', '11th', '12th', 'Diploma', 'UG', 'PG'];

export default function TeamStudentsScreen({ students, isAdmin = false, onOpenCreateStudent }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [referredByFilter, setReferredByFilter] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState(null);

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

      <View style={styles.filterDropdownRow}>
        <View style={{ flex: 1 }}>
          <SelectField
            value={stageFilter}
            placeholder={t('all')}
            options={STAGES.map((st) => ({
              value: st,
              label: st === 'All' ? t('all') : st,
            }))}
            onSelect={(val) => setStageFilter(val || 'All')}
          />
        </View>
        <View style={{ flex: 1 }}>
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
        </View>
      </View>

      <View style={styles.tableCard}>
        <Text style={styles.tableTitle}>Registered students ({filtered.length})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={styles.tableInner}>
            <View style={styles.thead}>
              <Text style={[styles.th, { width: 32 }]}>#</Text>
              <Text style={[styles.th, { width: 120 }]}>STUDENT</Text>
              <Text style={[styles.th, { width: 70 }]}>STAGE</Text>
              <Text style={[styles.th, { width: 185 }]}>COURSE</Text>
              <Text style={[styles.th, { width: 85 }]}>COMMUNITY</Text>
              <Text style={[styles.th, { width: 135 }]}>REFERRED BY</Text>
              <Text style={[styles.th, { width: 65, textAlign: 'center' }]}>VIEW</Text>
            </View>

            {filtered.map((s, idx) => (
              <View key={s.email} style={styles.tr}>
                <Text style={[styles.tdMuted, { width: 32 }]}>{idx + 1}</Text>
                <View style={{ width: 120, paddingRight: 8 }}>
                  <Text style={styles.tdBold}>{s.name}</Text>
                  <Text style={styles.tdSub} numberOfLines={1}>{s.email}</Text>
                </View>
                <View style={{ width: 70, alignItems: 'flex-start' }}>
                  <Text style={styles.stageBadge}>{s.educationLevel}</Text>
                </View>
                <Text style={[styles.tdText, { width: 185 }]} numberOfLines={2}>{s.course}</Text>
                <Text style={[styles.tdText, { width: 85 }]}>{s.community}</Text>
                <Text style={[styles.tdMuted, { width: 135 }]} numberOfLines={1}>{s.referredBy}</Text>
                <View style={{ width: 65, alignItems: 'center' }}>
                  <Pressable onPress={() => setSelectedStudent(s)} style={styles.viewBtn}>
                    <Ionicons name="eye-outline" size={15} color={COLORS.brand800} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <Modal
        visible={Boolean(selectedStudent)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedStudent(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.eyebrowText}>STUDENT FULL DETAILS</Text>
              <Pressable onPress={() => setSelectedStudent(null)}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.modalTitle}>{selectedStudent?.name}</Text>
            <Text style={styles.tdSub}>{selectedStudent?.email}</Text>

            <View style={styles.detailList}>
              {[
                ['Student ID', selectedStudent?.studentId],
                [
                  'Mobile Number',
                  selectedStudent?.mobileNumber
                    ? `${selectedStudent.mobileNumber} (${MOBILE_TYPE_LABELS[selectedStudent.mobileNumberType] || 'Student'})`
                    : '—',
                ],
                ['Education level', selectedStudent?.educationLevel],
                ['Interested course', selectedStudent?.course],
                ['Community', selectedStudent?.community],
                ['Referred by', selectedStudent?.referredBy],
              ].map(([k, v]) => (
                <View key={k} style={styles.detailRow}>
                  <Text style={styles.detailKey}>{k}</Text>
                  <Text style={styles.detailVal}>{v || '—'}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Modal>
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
  filterDropdownRow: { flexDirection: 'row', gap: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brand900, borderColor: COLORS.brand900 },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  addBtn: { backgroundColor: COLORS.accent500, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11 },
  addBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  tableCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  tableTitle: { fontSize: 16, fontWeight: '800', color: COLORS.brand950, marginBottom: 10 },
  tableInner: { minWidth: 692 },
  thead: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brand50,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  th: { fontSize: 10.5, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5 },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tdBold: { fontSize: 12.5, fontWeight: '800', color: COLORS.brand900 },
  tdSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  tdText: { fontSize: 12, fontWeight: '500', color: COLORS.text, paddingRight: 8 },
  tdMuted: { fontSize: 11.5, color: COLORS.textMuted, paddingRight: 8 },
  stageBadge: { fontSize: 10.5, fontWeight: '800', color: COLORS.brand800, backgroundColor: COLORS.brand50, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' },
  viewBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.brand700 || COLORS.brand800,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eyebrowText: { fontSize: 10.5, fontWeight: '800', color: COLORS.accent600, letterSpacing: 0.7 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  detailList: { marginTop: 14, gap: 10 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  detailKey: { fontSize: 12.5, fontWeight: '600', color: COLORS.textMuted },
  detailVal: { flex: 1, textAlign: 'right', fontSize: 12.5, fontWeight: '800', color: COLORS.brand900 },
});
