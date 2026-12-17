import { StyleSheet, Text } from 'react-native';
import { COLORS } from '../theme/colors';
import { useLanguage } from '../i18n/LanguageContext';

export default function StatusBadge({ status }) {
  const { t } = useLanguage();
  const isGreen = status === 'Scheduled' || status === 'Approved';
  const isRed = status === 'Cancelled' || status === 'Rejected';
  const bg = isGreen ? COLORS.emeraldBg : isRed ? COLORS.redBg : COLORS.amberBg;
  const text = isGreen ? COLORS.emeraldText : isRed ? COLORS.redText : COLORS.amberText;

  const key = typeof status === 'string' ? status.toLowerCase() : '';
  const label = key ? t(key) : status;

  return (
    <Text style={[styles.pill, { backgroundColor: bg, color: text }]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  pill: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
