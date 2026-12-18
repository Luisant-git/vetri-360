import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../../components/StatusBadge';
import { TEAM_MEMBERS } from '../../data/mobileData';
import { COLORS } from '../../theme/colors';

const AREAS = ['All', ...Array.from(new Set(TEAM_MEMBERS.map((m) => m.area)))];

export default function TeamCounsellingScreen({ bookings = [] }) {
  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('All');
  const [selectedMember, setSelectedMember] = useState(null);

  const getSessions = (member) =>
    bookings.filter((b) => (b.counsellor || TEAM_MEMBERS[0].name) === member.name);

  const q = query.trim().toLowerCase();
  const filteredMembers = TEAM_MEMBERS.filter((m) => {
    const matchArea = areaFilter === 'All' || m.area === areaFilter;
    const matchQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.specialisation.toLowerCase().includes(q) ||
      m.area.toLowerCase().includes(q);
    return matchArea && matchQ;
  });

  const selectedSessions = selectedMember ? getSessions(selectedMember) : [];

  return (
    <View style={styles.wrap}>
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="person-circle-outline" size={14} color={COLORS.accent600} />
          <Text style={styles.eyebrowText}>INTERNAL STAFF</Text>
        </View>
        <Text style={styles.headerTitle}>Counselling team</Text>
        <Text style={styles.headerSub}>
          View Vetri360 counselling team members, areas, and specialisations.
        </Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search counsellor, role, area..."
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
        {AREAS.map((area) => (
          <Pressable
            key={area}
            onPress={() => setAreaFilter(area)}
            style={[styles.chip, areaFilter === area && styles.chipActive]}
          >
            <Text style={[styles.chipText, areaFilter === area && styles.chipTextActive]}>
              {area === 'All' ? 'All areas' : area}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.countText}>Counselling team ({filteredMembers.length})</Text>

      {filteredMembers.map((m, idx) => {
        const count = getSessions(m).length;
        return (
          <View key={m.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={styles.idxText}>#{idx + 1} · {m.id}</Text>
                <Text style={styles.name}>{m.name}</Text>
                <Text style={styles.role}>{m.role}</Text>
              </View>
              <StatusBadge status={m.status} />
            </View>
            <Text style={styles.spec}>{m.specialisation}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>Area: {m.area}</Text>
              <Text style={styles.metaText}>{m.email}</Text>
            </View>
            <Pressable onPress={() => setSelectedMember(m)} style={styles.sessionsBtn}>
              <Ionicons name="eye-outline" size={14} color={COLORS.brand800} />
              <Text style={styles.sessionsBtnText}>Sessions ({count})</Text>
            </Pressable>
          </View>
        );
      })}

      <Modal
        visible={Boolean(selectedMember)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMember(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.eyebrowText}>
                {selectedMember?.role} · {selectedMember?.area}
              </Text>
              <Pressable onPress={() => setSelectedMember(null)}>
                <Ionicons name="close" size={20} color={COLORS.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.modalTitle}>
              {selectedMember?.name} — Sessions ({selectedSessions.length})
            </Text>
            <Text style={styles.headerSub}>{selectedMember?.specialisation}</Text>

            <ScrollView style={{ marginTop: 12, maxHeight: 260 }}>
              {selectedSessions.length === 0 ? (
                <Text style={styles.metaText}>No bookings assigned yet.</Text>
              ) : (
                selectedSessions.map((b) => (
                  <View key={b.id} style={styles.sessionRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.sessionStudent}>{b.studentName}</Text>
                      <Text style={styles.metaText}>
                        {b.sessionType} · {b.date} · {b.timeSlot}
                      </Text>
                    </View>
                    <StatusBadge status={b.status} />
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
  idxText: { fontSize: 10.5, fontWeight: '700', color: COLORS.textLight },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.brand900, marginTop: 2 },
  role: { fontSize: 12, fontWeight: '700', color: COLORS.accent600, marginTop: 2 },
  spec: { fontSize: 12, color: COLORS.text, marginTop: 8, lineHeight: 17 },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  metaText: { fontSize: 11.5, color: COLORS.textMuted },
  sessionsBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sessionsBtnText: { fontSize: 11.5, fontWeight: '700', color: COLORS.brand800 },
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
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  sessionStudent: { fontSize: 13, fontWeight: '800', color: COLORS.brand900 },
});
