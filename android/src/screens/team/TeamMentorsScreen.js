import { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { INITIAL_MENTORS } from '../../data/mobileData';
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
          <Text style={styles.eyebrowText}>MENTOR NETWORK</Text>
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {REFERRAL_FILTERS.map((rf) => (
          <Pressable
            key={rf.id}
            onPress={() => setReferralFilter(rf.id)}
            style={[styles.chip, referralFilter === rf.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, referralFilter === rf.id && styles.chipTextActive]}>
              {rf.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.countText}>Mentor network ({filtered.length})</Text>

      {filtered.map((ag) => {
        const referredList = getReferredStudents(ag);
        const referredCount = referredList.length;
        return (
          <View key={ag.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={styles.idText}>{ag.id}</Text>
                <Text style={styles.name}>{ag.name}</Text>
                {ag.email ? <Text style={styles.emailText}>{ag.email}</Text> : null}
              </View>
              <StatusBadge status={ag.status} />
            </View>
            <Text style={styles.metaText}>
              Area: {ag.area} · Reports to: {ag.reportsTo}
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.statPill}>
                <Text style={styles.statVal}>{ag.admissions}</Text>
                <Text style={styles.statLbl}>Admissions</Text>
              </View>
              <Pressable onPress={() => setSelectedMentor(ag)} style={[styles.statPill, styles.statPillInteractive]}>
                <Text style={styles.statVal}>{referredCount}</Text>
                <Text style={[styles.statLbl, { color: COLORS.brand800 }]}>Referred</Text>
              </Pressable>
              <View style={styles.statPill}>
                <Text style={styles.statVal}>{ag.commissionPct}%</Text>
                <Text style={styles.statLbl}>Comm %</Text>
              </View>
            </View>
            <View style={styles.cardFooter}>
              <Pressable
                onPress={() => Linking.openURL(`https://vetri360.in/register?ref=${ag.id}`)}
                style={styles.regUrlBtn}
              >
                <Ionicons name="open-outline" size={13} color={COLORS.brand800} />
                <Text style={styles.regUrl} numberOfLines={1}>
                  vetri360.in/register?ref={ag.id}
                </Text>
              </Pressable>
              <Pressable onPress={() => setSelectedMentor(ag)} style={styles.viewRefBtn}>
                <Ionicons name="people-outline" size={13} color={COLORS.brand800} />
                <Text style={styles.viewRefText}>View referred ({referredCount})</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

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
                    <Text style={styles.emailText}>{s.email}</Text>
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
  emailText: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 1 },
  metaText: { fontSize: 12, color: COLORS.textMuted, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
  statPill: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statVal: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand900 },
  statLbl: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted, marginTop: 2 },
  regUrlBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  regUrl: { flex: 1, fontSize: 11, color: COLORS.brand800, fontWeight: '700', textDecorationLine: 'underline' },
  statPillInteractive: { borderColor: COLORS.brand200 || COLORS.brand100, backgroundColor: COLORS.brand50 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  viewRefBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  viewRefText: { fontSize: 11, fontWeight: '700', color: COLORS.brand800 },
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
