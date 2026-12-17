import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';
import collegeFeesData from '../../data/collegeFeesData.json';
import SelectField from '../../components/SelectModal';

const DISTS = collegeFeesData.dists || [];
const COLLEGES = collegeFeesData.tn || [];

export default function CollegeFeesScreen() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [distIdx, setDistIdx] = useState('all');
  const [expandedCollege, setExpandedCollege] = useState(COLLEGES[0]?.n || null);

  const distOptions = useMemo(
    () => [
      { value: 'all', label: `${t('all')} (${DISTS.length} Districts)` },
      ...DISTS.map((name, idx) => ({ value: String(idx), label: name })),
    ],
    [t]
  );

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return COLLEGES.filter((c) => {
      const matchDist = distIdx === 'all' || String(c.d) === distIdx;
      const matchQ =
        !q ||
        c.n.toLowerCase().includes(q) ||
        (DISTS[c.d] || '').toLowerCase().includes(q) ||
        (c.b || []).some(
          (block) =>
            (typeof block[1] === 'string' && block[1].toLowerCase().includes(q)) ||
            (Array.isArray(block[1]) &&
              block[1].some((row) =>
                Array.isArray(row) && row.some((cell) => String(cell).toLowerCase().includes(q))
              ))
        );
      return matchDist && matchQ;
    });
  }, [distIdx, q]);

  return (
    <View style={styles.wrap}>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t('searchCollegePlaceholder')}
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
        value={distIdx}
        options={distOptions}
        placeholder="Filter by District…"
        icon="location-outline"
        onSelect={setDistIdx}
      />

      <Text style={styles.countText}>
        Showing {filtered.length} college{filtered.length === 1 ? '' : 's'}
      </Text>

      {filtered.map((college) => {
        const isOpen = expandedCollege === college.n || Boolean(q);
        const distName = DISTS[college.d] || 'Tamil Nadu';
        return (
          <View key={college.n} style={styles.collegeCard}>
            <Pressable
              onPress={() => setExpandedCollege(isOpen ? null : college.n)}
              style={styles.collegeHeader}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.collegeName}>{college.n}</Text>
                <View style={styles.locRow}>
                  <Ionicons name="location-outline" size={13} color={COLORS.textMuted} />
                  <Text style={styles.district}>{distName}</Text>
                </View>
              </View>
              <Ionicons
                name={isOpen ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={COLORS.brand900}
              />
            </Pressable>

            {isOpen && (
              <View style={styles.blocksWrap}>
                {(college.b || []).map((block, bIdx) => {
                  const [type, payload] = block;
                  if (type === 'p') {
                    return (
                      <Text key={bIdx} style={styles.noteText}>
                        {payload}
                      </Text>
                    );
                  }
                  if (type === 'h') {
                    return (
                      <Text key={bIdx} style={styles.sectionHeader}>
                        {payload}
                      </Text>
                    );
                  }
                  if (type === 't' && Array.isArray(payload) && payload.length > 0) {
                    const headers = payload[0];
                    const rows = payload.slice(1);
                    return (
                      <ScrollView
                        key={bIdx}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.tableScroll}
                      >
                        <View style={styles.tableBox}>
                          <View style={styles.tableHeaderRow}>
                            {headers.map((h, hIdx) => (
                              <Text
                                key={hIdx}
                                style={[
                                  styles.tableHeaderCell,
                                  hIdx === 0 && headers.length > 2 ? styles.snoCell : styles.wideCell,
                                ]}
                              >
                                {h}
                              </Text>
                            ))}
                          </View>
                          {rows.map((r, rIdx) => (
                            <View key={rIdx} style={styles.tableRow}>
                              {r.map((cell, cIdx) => (
                                <Text
                                  key={cIdx}
                                  style={[
                                    styles.tableCell,
                                    cIdx === 0 && headers.length > 2 ? styles.snoCell : styles.wideCell,
                                  ]}
                                >
                                  {cell}
                                </Text>
                              ))}
                            </View>
                          ))}
                        </View>
                      </ScrollView>
                    );
                  }
                  return null;
                })}
              </View>
            )}
          </View>
        );
      })}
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
  countText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginTop: 2 },
  collegeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  collegeHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  collegeName: { fontSize: 14, fontWeight: '800', color: COLORS.brand950 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  district: { fontSize: 11.5, fontWeight: '600', color: COLORS.textMuted },
  blocksWrap: { marginTop: 12, gap: 8, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 },
  noteText: { fontSize: 11.5, color: COLORS.textMuted, lineHeight: 16 },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.brand800,
    backgroundColor: COLORS.brand50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 4,
  },
  tableScroll: { marginTop: 2 },
  tableBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    overflow: 'hidden',
    minWidth: 310,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.brand950,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  tableHeaderCell: { fontSize: 10.5, fontWeight: '800', color: COLORS.white },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  tableCell: { fontSize: 11, color: COLORS.text },
  snoCell: { width: 38 },
  wideCell: { width: 130, paddingRight: 8 },
});
