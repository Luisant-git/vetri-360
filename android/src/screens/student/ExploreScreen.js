import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';
import AstrologyScreen from './AstrologyScreen';
import CampusLifeScreen from './CampusLifeScreen';
import MentorshipScreen from './MentorshipScreen';
import FundingScreen from './FundingScreen';
import CollegeFeesScreen from './CollegeFeesScreen';
import LearnJobsScreen from './LearnJobsScreen';

export default function ExploreScreen({
  user,
  explorePage,
  onSelectPage,
  onOpenBooking,
}) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');

  const exploreMenu = [
    { id: 'astrology', title: lang === 'ta' ? 'ஜோதிட வழிகாட்டல்' : 'Astrological guidance', sub: t('expAstroSub'), icon: 'planet-outline', color: '#d97706' },
    { id: 'mentorship', title: lang === 'ta' ? 'தொழில் வழிகாட்டுதல்' : 'Career mentorship', sub: t('expMentorshipSub'), icon: 'people-outline', color: '#7c3aed' },
    { id: 'campus', title: lang === 'ta' ? 'பயிற்சி & கல்லூரி வாழ்க்கை' : 'Practice & campus life', sub: t('expCampusSub'), icon: 'trophy-outline', color: '#ea580c' },
    { id: 'funding', title: lang === 'ta' ? 'உதவித்தொகை & தேர்வுகள்' : 'Scholarships & exams', sub: t('expFundingSub'), icon: 'ribbon-outline', color: '#0284c7' },
    { id: 'courses', title: lang === 'ta' ? 'திறன் படிப்புகள் & நிகழ்வுகள்' : 'Pro courses & events', sub: t('expCoursesSub'), icon: 'code-slash-outline', color: '#4338ca' },
    { id: 'jobs', title: lang === 'ta' ? 'பயிற்சி & வேலைவாய்ப்பு' : 'Internships & jobs', sub: t('proCoursesJobsSub'), icon: 'briefcase-outline', color: '#059669' },
    { id: 'fees', title: lang === 'ta' ? 'கல்லூரி கட்டணம்' : 'College fees', sub: t('expFeesSub'), icon: 'cash-outline', color: '#166534' },
    { id: 'book', title: lang === 'ta' ? 'ஆலோசனை முன்பதிவு' : 'Book a session', sub: t('bookSessionSub'), icon: 'calendar-outline', color: '#dc2626' },
  ];

  if (explorePage) {
    return (
      <View>
        {explorePage === 'astrology' && <AstrologyScreen user={user} />}
        {explorePage === 'campus' && <CampusLifeScreen />}
        {explorePage === 'mentorship' && <MentorshipScreen user={user} />}
        {explorePage === 'funding' && <FundingScreen />}
        {explorePage === 'fees' && <CollegeFeesScreen />}
        {explorePage === 'courses' && <LearnJobsScreen initialMode="courses" />}
        {explorePage === 'jobs' && <LearnJobsScreen initialMode="jobs" />}
      </View>
    );
  }

  const q = query.trim().toLowerCase();
  const filteredMenu = exploreMenu.filter(
    (item) => !q || item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
  );

  return (
    <View>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={`${t('search')} (${t('exploreTitle')})...`}
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.sectionTitle}>{t('exploreTitle')}</Text>
      <View style={styles.actionGrid}>
        {filteredMenu.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => (item.id === 'book' ? onOpenBooking() : onSelectPage(item.id))}
            style={styles.actionCard}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: `${item.color}16` }]}>
              <Ionicons name={item.icon} size={20} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>{item.title}</Text>
              <Text style={styles.actionSub}>{item.sub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: 14,
    ...COLORS.cardShadow,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text, padding: 0 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.brand950, marginBottom: 10 },
  actionGrid: { gap: 10 },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  actionIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  actionSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.brand50,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 14,
  },
  backBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.brand900 },
});
