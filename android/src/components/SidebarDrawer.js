import { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import BrandLogo from './BrandLogo';

export default function SidebarDrawer({
  visible,
  onClose,
  user,
  roleLabel,
  items,
  activeId,
  onSelect,
}) {
  const slideAnim = useRef(new Animated.Value(-290)).current;

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(-290);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <Animated.View
          style={[
            styles.drawer,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          <SafeAreaView style={styles.drawerSafe} edges={['top']}>
            <View style={styles.drawerHeader}>
              <BrandLogo dark size="md" />
              <Pressable onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={COLORS.white} />
              </Pressable>
            </View>
          </SafeAreaView>

          <SafeAreaView style={styles.drawerBody} edges={['bottom']}>
            <View style={styles.userCard}>
              <View style={styles.userAvatar}>
                <Ionicons name="person" size={18} color={COLORS.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName} numberOfLines={1}>
                  {user?.name || 'Vetri360 User'}
                </Text>
                <Text style={styles.userRole} numberOfLines={1}>
                  {roleLabel}
                </Text>
              </View>
            </View>

            <ScrollView
              style={styles.menuScroll}
              contentContainerStyle={styles.menuContent}
              showsVerticalScrollIndicator={false}
            >
              {items.map((item) => {
                const active = activeId === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      onSelect(item);
                      onClose();
                    }}
                    style={[styles.menuItem, active && styles.menuItemActive]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={active ? COLORS.accent500 : COLORS.brand700 || '#475569'}
                    />
                    <Text
                      style={[styles.menuText, active && styles.menuTextActive]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  drawer: {
    width: 280,
    height: '100%',
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 14,
  },
  drawerSafe: {
    backgroundColor: COLORS.brand950,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  drawerBody: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 14,
    marginTop: 14,
    marginBottom: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.accent500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 13.5, fontWeight: '800', color: COLORS.brand900 },
  userRole: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted, marginTop: 1 },
  menuScroll: { flex: 1 },
  menuContent: { paddingHorizontal: 12, paddingVertical: 8, gap: 4 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
  },
  menuItemActive: {
    backgroundColor: COLORS.brand900,
  },
  menuText: { flex: 1, fontSize: 13.5, fontWeight: '600', color: COLORS.text },
  menuTextActive: { color: COLORS.white, fontWeight: '800' },
});
