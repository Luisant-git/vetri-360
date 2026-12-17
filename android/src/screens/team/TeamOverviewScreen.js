import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';
import { useLanguage } from '../../i18n/LanguageContext';

export default function TeamOverviewScreen({ user, studentsCount, pendingBookingsCount, pendingApprovalsCount, onOpenTab, onOpenCreateStudent }) {
  const { t } = useLanguage();
  return (
    <View style={styles.wrap}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{user?.role === 'admin' ? t('adminWorkspace') : t('teamWorkspace')}</Text>
        <Text style={styles.heroTitle}>{t('welcomeTeam', { name: user?.name || t('teamPortal') })}</Text>
        <Text style={styles.heroSub}>{t('teamHeroSub')}</Text>
        <Pressable onPress={onOpenCreateStudent} style={styles.heroBtn}>
          <Text style={styles.heroBtnText}>+ {t('createStudentTitle')}</Text>
        </Pressable>
      </View>

      <View style={styles.kpiRow}>
        <Pressable onPress={() => onOpenTab('students')} style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{studentsCount}</Text>
          <Text style={styles.kpiLabel}>{t('studentsLabel')}</Text>
        </Pressable>
        <Pressable onPress={() => onOpenTab('bookings')} style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{pendingBookingsCount}</Text>
          <Text style={styles.kpiLabel}>{t('pendingCalls')}</Text>
        </Pressable>
        <Pressable onPress={() => onOpenTab('approvals')} style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{pendingApprovalsCount}</Text>
          <Text style={styles.kpiLabel}>{t('approvalsLabel')}</Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>{t('quickOps')}</Text>
        <Text style={styles.infoBody}>{t('quickOps1')}</Text>
        <Text style={styles.infoBody}>{t('quickOps2')}</Text>
        <Text style={styles.infoBody}>{t('quickOps3')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  hero: { backgroundColor: COLORS.brand900, borderRadius: 20, padding: 18 },
  eyebrow: { color: COLORS.accent500, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: COLORS.white, fontSize: 20, fontWeight: '800', marginTop: 4 },
  heroSub: { color: '#c7d2fe', fontSize: 12, lineHeight: 18, marginTop: 6 },
  heroBtn: { marginTop: 14, backgroundColor: COLORS.accent500, borderRadius: 12, paddingVertical: 11, alignItems: 'center' },
  heroBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  kpiValue: { fontSize: 22, fontWeight: '800', color: COLORS.brand950 },
  kpiLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, marginTop: 4 },
  infoCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border, gap: 6 },
  infoTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, marginBottom: 2 },
  infoBody: { fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },
});
