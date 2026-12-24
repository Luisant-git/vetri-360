import { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SelectField from '../../components/SelectModal';
import StatusBadge from '../../components/StatusBadge';
import { INITIAL_MENTORS } from '../../data/mobileData';
import { MOBILE_TYPE_LABELS } from '../../utils/studentRegistration';
import { COLORS } from '../../theme/colors';

const REFERRAL_FILTERS = [
  { id: 'All', label: 'All referrals' },
  { id: 'With referrals', label: 'Has referred students' },
  { id: 'No referrals', label: 'No referrals yet' },
];

export default function TeamMentorsScreen({ students = [] }) {
  const [query, setQuery] = useState('');
  const [referralFilter, setReferralFilter] = useState('All');
  const [selectedMentor, setSelectedMentor] = useState(null);

  const getReferredStudents = (ag) =>
    students.filter((s) => {
      const ref = (s.referredBy || '').toLowerCase();
      return ref.includes(ag.id.toLowerCase()) || ref.includes(ag.name.toLowerCase());
    });

  const q = query.trim().toLowerCase();
  const filtered = INITIAL_MENTORS.filter((m) => {
    const cnt = getReferredStudents(m).length;
    const matchRef =
      referralFilter === 'All' ||
      (referralFilter === 'With referrals' && cnt > 0) ||
      (referralFilter === 'No referrals' && cnt === 0);
    const matchQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.area.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      m.reportsTo.toLowerCase().includes(q);
    return matchRef && matchQ;
  });

  const totalAdmissions = INITIAL_MENTORS.reduce((sum, m) => sum + m.admissions, 0);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="git-network-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>PARTNER MENTORS</Text>
        </View>
        <Text style={styles.headerTitle}>Mentors</Text>
        <Text style={styles.headerSub}>
          Manage partner mentors, admissions, and referral links.
        </Text>
        <Text style={styles.totalsText}>
          Total Admissions: {totalAdmissions}
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search mentors by ID, name, area, or reporting manager..."
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      <SelectField
        value={referralFilter}
        placeholder="All referrals"
        options={REFERRAL_FILTERS.map((rf) => ({ value: rf.id, label: rf.label }))}
        onSelect={(val) => setReferralFilter(val || 'All')}
      />

      <View style={styles.tableCard}>
        <Text style={styles.tableTitle}>Mentors ({filtered.length})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={styles.tableInner}>
            <View style={styles.thead}>
              <Text style={[styles.th, { width: 78 }]}>MENTOR ID</Text>
              <Text style={[styles.th, { width: 95 }]}>NAME</Text>
              <Text style={[styles.th, { width: 165 }]}>EMAIL</Text>
              <Text style={[styles.th, { width: 85 }]}>AREA</Text>
              <Text style={[styles.th, { width: 80, textAlign: 'center' }]}>ADMISSIONS</Text>
              <Text style={[styles.th, { width: 80, textAlign: 'center' }]}>REFERRED</Text>
              <Text style={[styles.th, { width: 65, textAlign: 'center' }]}>COMM %</Text>
              <Text style={[styles.th, { width: 155 }]}>REG URL</Text>
              <Text style={[styles.th, { width: 80 }]}>STATUS</Text>
            </View>

            {filtered.map((ag) => {
              const referredCount = getReferredStudents(ag).length;
              return (
                <View key={ag.id} style={styles.tr}>
                  <Text style={[styles.tdId, { width: 78 }]}>{ag.id}</Text>
                  <Text style={[styles.tdBold, { width: 95 }]}>{ag.name}</Text>
                  <Text style={[styles.tdMuted, { width: 165 }]} numberOfLines={1}>{ag.email || '—'}</Text>
                  <Text style={[styles.tdText, { width: 85 }]}>{ag.area}</Text>
                  <Text style={[styles.tdGreen, { width: 80, textAlign: 'center' }]}>{ag.admissions}</Text>
                  <View style={{ width: 80, alignItems: 'center' }}>
                    <Pressable onPress={() => setSelectedMentor(ag)} style={styles.refPillBtn}>
                      <Ionicons name="eye-outline" size={13} color={COLORS.brand800} />
                      <Text style={styles.refPillText}>{referredCount}</Text>
                    </Pressable>
                  </View>
                  <Text style={[styles.tdText, { width: 65, textAlign: 'center' }]}>{ag.commissionPct}%</Text>
                  <Pressable
                    onPress={() => Linking.openURL(`https://vetri360.in/register?ref=${ag.id}`)}
                    style={{ width: 155, paddingRight: 8 }}
                  >
                    <Text style={styles.regUrl} numberOfLines={1}>
                      ?ref={ag.id}
                    </Text>
                  </Pressable>
                  <View style={{ width: 80, alignItems: 'flex-start' }}>
                    <StatusBadge status={ag.status} />
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <Modal
        visible={Boolean(selectedMentor)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMentor(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={styles.idText}>MENTOR DETAILS · {selectedMentor?.id}</Text>
                <Text style={styles.modalTitle}>{selectedMentor?.name}</Text>
                {selectedMentor?.email ? (
                  <Text style={styles.emailText}>{selectedMentor.email}</Text>
                ) : null}
              </View>
              <Pressable onPress={() => setSelectedMentor(null)}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>

            <Text style={styles.metaText}>
              Area: {selectedMentor?.area} · Admissions: {selectedMentor?.admissions} · Comm: {selectedMentor?.commissionPct}%
            </Text>

            <Text style={styles.sectionSub}>
              Referred Students ({selectedMentor ? getReferredStudents(selectedMentor).length : 0})
            </Text>

            <ScrollView style={{ maxHeight: 260 }}>
              {selectedMentor && getReferredStudents(selectedMentor).length === 0 ? (
                <Text style={styles.metaText}>No referred students yet.</Text>
              ) : (
                (selectedMentor ? getReferredStudents(selectedMentor) : []).map((s) => (
                  <View key={s.email} style={styles.refStudentRow}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.refStudentName}>{s.name}</Text>
                      <Text style={styles.stageBadge}>{s.educationLevel}</Text>
                    </View>
                    <Text style={styles.emailText}>
                      {s.email}
                      {s.mobileNumber
                        ? ` · ${s.mobileNumber} (${MOBILE_TYPE_LABELS[s.mobileNumberType] || 'Mobile'})`
                        : ''}
                    </Text>
                    <Text style={styles.refCourse}>{s.course}</Text>
                    <Text style={styles.metaText}>Community: {s.community}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  totalsText: { fontSize: 11.5, fontWeight: '700', color: COLORS.brand800, marginTop: 8 },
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
  tableCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  tableTitle: { fontSize: 16, fontWeight: '800', color: COLORS.brand950, marginBottom: 10 },
  tableInner: { minWidth: 883 },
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
  tdId: { fontSize: 12, fontWeight: '800', color: COLORS.brand800, paddingRight: 8 },
  tdBold: { fontSize: 12.5, fontWeight: '800', color: COLORS.brand900, paddingRight: 8 },
  tdText: { fontSize: 12, fontWeight: '500', color: COLORS.text, paddingRight: 8 },
  tdMuted: { fontSize: 11.5, color: COLORS.textMuted, paddingRight: 8 },
  tdGreen: { fontSize: 12.5, fontWeight: '800', color: COLORS.emeraldText },
  refPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.brand700 || COLORS.brand800,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  refPillText: { fontSize: 12, fontWeight: '800', color: COLORS.brand900 },
  regUrl: { fontSize: 12, color: COLORS.brand800, fontWeight: '700', textDecorationLine: 'underline' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  idText: { fontSize: 11, fontWeight: '700', color: COLORS.accent600 },
  emailText: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 1 },
  metaText: { fontSize: 12, color: COLORS.textMuted, marginTop: 6 },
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
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.brand900, marginTop: 2 },
  sectionSub: { fontSize: 13, fontWeight: '800', color: COLORS.brand950, marginTop: 14, marginBottom: 6 },
  refStudentRow: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  refStudentName: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand900 },
  stageBadge: { fontSize: 10.5, fontWeight: '800', color: COLORS.brand800, backgroundColor: COLORS.brand50, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  refCourse: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginTop: 4 },
});
