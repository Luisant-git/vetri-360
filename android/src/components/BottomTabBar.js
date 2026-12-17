import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function BottomTabBar({ tabs, activeTab, onSelect }) {
  return (
    <View style={styles.bottomNav}>
      {tabs.map((t) => {
        const active = activeTab === t.id;
        return (
          <Pressable
            key={t.id}
            onPress={() => onSelect(t.id)}
            style={styles.navItem}
          >
            <View style={[styles.iconPill, active && styles.iconPillActive]}>
              <Ionicons
                name={active ? t.icon : `${t.icon}-outline`}
                size={20}
                color={active ? COLORS.brand900 : COLORS.textLight}
              />
            </View>
            <Text style={[styles.navLabel, active && styles.navLabelActive]}>
              {t.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: 14,
    paddingTop: 6,
    paddingHorizontal: 6,
  },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
  },
  iconPillActive: {
    backgroundColor: COLORS.brand50,
  },
  navLabel: { fontSize: 10, fontWeight: '700', color: COLORS.textLight },
  navLabelActive: { color: COLORS.brand900, fontWeight: '800' },
});
