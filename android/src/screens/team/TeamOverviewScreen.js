import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';

export default function TeamOverviewScreen({
  user,
  studentsCount,
  teamCount,
  totalLeads,
  totalAdmissions,
  bookingsCount,
  counts = {},
  onOpenTab,
  onOpenCreateStudent,
}) {
  const { t } = useLanguage();
  const isAdmin = user?.role === 'admin';

  const featureCards = [
    { id: 'team', title: 'Counselling team', desc: `${counts.team ?? 3} Vetri360 counsellors handling student sessions.`, icon: 'person-circle-outline' },
    { id: 'agents', title: 'Mentors & referrals', desc: `${counts.agents ?? 7} partner mentors · ${totalLeads} leads & ${totalAdmissions} admissions.`, icon: 'git-network-outline' },
    { id: 'students', title: 'Students by group', desc: `Browse all ${studentsCount} registered students grouped by stage & course.`, icon: 'people-outline' },
    { id: 'bookings', title: 'Session bookings', desc: `${bookingsCount} counselling slot requests with live status management.`, icon: 'calendar-outline' },
    { id: 'mentorship', title: 'Mentorship batches', desc: `${counts.mentorship ?? 0} mentorship batch registrations to review.`, icon: 'school-outline' },
    { id: 'procourses', title: 'Pro courses', desc: `${counts.procourses ?? 0} pro skill course enrolments to review & approve.`, icon: 'code-slash-outline' },
    { id: 'events', title: 'Events & workshops', desc: `${counts.events ?? 0} event & workshop registrations.`, icon: 'pulse-outline' },
    { id: 'jobs', title: 'Job applications', desc: `${counts.jobs ?? 0} student job & internship applications.`, icon: 'briefcase-outline' },
    { id: 'hostelvisits', title: 'Hostel visits', desc: `${counts.hostelvisits ?? 0} verified hostel visit requests.`, icon: 'business-outline' },
    { id: 'mockmarks', title: 'Practice mock marks', desc: `${counts.mockmarks ?? 0} submitted mock test scores.`, icon: 'ribbon-outline' },
    { id: 'shortlisted', title: 'Shortlisted colleges', desc: `${counts.shortlisted ?? 0} student shortlisted colleges.`, icon: 'bookmark-outline' },
    { id: 'reviews', title: 'College reviews', desc: `${counts.reviews ?? 0} student college reviews to verify or moderate.`, icon: 'chatbox-ellipses-outline' },
  ];

  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{isAdmin ? t('adminWorkspace') : 'TEAM / COUNSELLOR'}</Text>
        <Text style={styles.heroTitle}>{t('welcomeTeam', { name: user?.name || t('teamPortal') })}</Text>
        <Text style={styles.heroSub}>{t('teamHeroSub')}</Text>
        <Pressable onPress={onOpenCreateStudent} style={styles.heroBtn}>
          <Text style={styles.heroBtnText}>+ {t('createStudentTitle')}</Text>
        </Pressable>
      </View>

      <View style={styles.kpiGrid}>
        {[
          { label: 'Students', value: studentsCount, tab: 'students' },
          { label: 'Team & mentors', value: teamCount, tab: 'team' },
          { label: 'Leads', value: totalLeads, tab: 'agents' },
          { label: 'Admissions', value: totalAdmissions, tab: 'agents' },
          { label: 'Bookings', value: bookingsCount, tab: 'bookings' },
        ].map((kpi) => (
          <Pressable key={kpi.label} onPress={() => onOpenTab(kpi.tab)} style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{kpi.value}</Text>
            <Text style={styles.kpiLabel}>{kpi.label}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionHeading}>Counsellor Workspace Pages</Text>
      <View style={styles.cardsGrid}>
        {featureCards.map((fc) => (
          <Pressable key={fc.id} onPress={() => onOpenTab(fc.id)} style={styles.featureCard}>
            <View style={styles.featureIconBox}>
              <Ionicons name={fc.icon} size={18} color={COLORS.accent600} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>{fc.title}</Text>
              <Text style={styles.featureDesc}>{fc.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textLight} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  hero: { backgroundColor: COLORS.brand900, borderRadius: 20, padding: 18 },
  eyebrow: { color: COLORS.accent500, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: COLORS.white, fontSize: 20, fontWeight: '800', marginTop: 4 },
  heroSub: { color: '#c7d2fe', fontSize: 12, lineHeight: 18, marginTop: 6 },
  heroBtn: { marginTop: 14, backgroundColor: COLORS.accent500, borderRadius: 12, paddingVertical: 11, alignItems: 'center' },
  heroBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpiCard: {
    width: '31%',
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  kpiValue: { fontSize: 20, fontWeight: '800', color: COLORS.brand950 },
  kpiLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, marginTop: 2, textAlign: 'center' },
  sectionHeading: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, marginTop: 2 },
  cardsGrid: { gap: 8 },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  featureIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.brand50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand900 },
  featureDesc: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2, lineHeight: 16 },
});
