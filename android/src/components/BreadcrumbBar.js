import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function BreadcrumbBar({ crumbs, onBack }) {
  if (!crumbs || crumbs.length <= 1) return null;

  const currentTitle = crumbs[crumbs.length - 1]?.label || '';

  return (
    <View style={styles.bar}>
      <Pressable onPress={onBack} style={styles.backRow} hitSlop={8} accessibilityLabel="Go back">
        <Ionicons name="chevron-back" size={22} color={COLORS.accent500} />
        <Text style={styles.title} numberOfLines={1}>
          {currentTitle}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.brand950,
    flexShrink: 1,
  },
});
