import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function BottomTabBar({ tabs, activeTab, onSelect, visible = true }) {
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  return (
    <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {tabs.map((tabItem) => {
        const active = activeTab === tabItem.id;
        return (
          <Pressable
            key={tabItem.id}
            onPress={() => onSelect(tabItem.id)}
            style={styles.navItem}
          >
            <Ionicons
              name={active ? tabItem.icon : `${tabItem.icon}-outline`}
              size={22}
              color={active ? COLORS.accent500 : '#64748b'}
            />
            <Text
              style={[styles.navLabel, active && styles.navLabelActive]}
              numberOfLines={1}
            >
              {tabItem.label}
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
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  navLabelActive: {
    color: COLORS.brand950,
    fontWeight: '800',
  },
});
