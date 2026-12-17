import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function BreadcrumbBar({ crumbs, onBack }) {
  if (!crumbs || crumbs.length <= 1) return null;

  return (
    <View style={styles.bar}>
      <Pressable onPress={onBack} style={styles.backCircle} accessibilityLabel="Go back">
        <Ionicons name="arrow-back" size={16} color={COLORS.brand900} />
      </Pressable>

      <View style={styles.trailRow}>
        {crumbs.map((c, idx) => {
          const isLast = idx === crumbs.length - 1;
          return (
            <View key={`${c.label}-${idx}`} style={styles.crumbItem}>
              {idx > 0 ? (
                <Ionicons
                  name="chevron-forward"
                  size={13}
                  color={COLORS.textLight}
                  style={styles.sepIcon}
                />
              ) : null}
              {c.onPress && !isLast ? (
                <Pressable onPress={c.onPress}>
                  <Text style={styles.crumbLink} numberOfLines={1}>
                    {c.label}
                  </Text>
                </Pressable>
              ) : (
                <Text
                  style={[styles.crumbText, isLast && styles.crumbActive]}
                  numberOfLines={1}
                >
                  {c.label}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  crumbItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sepIcon: {
    marginHorizontal: 4,
  },
  crumbLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  crumbText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  crumbActive: {
    color: COLORS.brand950,
    fontWeight: '800',
  },
});
