import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { useLanguage } from '../i18n/LanguageContext';
import BrandLogo from './BrandLogo';

export default function AppHeader({ onSignOut, onOpenMenu }) {
  const { lang, toggleLang, t } = useLanguage();

  return (
    <View style={styles.topBar}>
      <View style={styles.leftRow}>
        {onOpenMenu ? (
          <Pressable onPress={onOpenMenu} style={styles.menuBtn} accessibilityLabel="Open menu">
            <Ionicons name="menu-outline" size={22} color={COLORS.white} />
          </Pressable>
        ) : null}
        <BrandLogo dark size="sm" />
      </View>
      <View style={styles.rightActions}>
        <Pressable onPress={toggleLang} style={styles.langBtn} accessibilityLabel="Switch language">
          <Ionicons name="globe-outline" size={15} color={COLORS.accent500} />
          <Text style={styles.langText}>{lang === 'en' ? 'தமிழ்' : 'EN'}</Text>
        </Pressable>
        <Pressable onPress={onSignOut} style={styles.signOutBtn} accessibilityLabel={t('signOut')}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    backgroundColor: COLORS.brand950,
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 10,
  },
  menuBtn: {
    padding: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  langText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.white,
  },
  signOutBtn: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
});
