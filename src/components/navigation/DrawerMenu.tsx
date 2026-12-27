import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../constants/theme';
import { DrawerItem } from './DrawerItem';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../hooks/useAuth';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.82, 320);

export interface NavItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  badge?: number;
}

interface DrawerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  items: NavItem[];
  activeRoute: string;
  onNavigate: (route: string) => void;
  title: string;
  subtitle: string;
}

export function DrawerMenu({
  isOpen,
  onClose,
  items,
  activeRoute,
  onNavigate,
  title,
  subtitle,
}: DrawerMenuProps) {
  const insets = useSafeAreaInsets();
  const { role, signOut } = useAuth();
  const translateX = useSharedValue(-DRAWER_WIDTH);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    if (isOpen) {
      translateX.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) });
      backdropOpacity.value = withTiming(1, { duration: 280 });
    } else {
      translateX.value = withTiming(-DRAWER_WIDTH, { duration: 240, easing: Easing.in(Easing.cubic) });
      backdropOpacity.value = withTiming(0, { duration: 240 });
    }
  }, [isOpen]);

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
    pointerEvents: backdropOpacity.value > 0 ? 'auto' : 'none',
  }));

  const shadowOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-DRAWER_WIDTH, 0], [0, 0.5]),
  }));

  const roleLabel = {
    dashboard: 'Usuário',
    alunos: 'Aluno',
    admin: 'Administrador',
  }[role || 'dashboard'];

  const roleBadgeVariant = {
    dashboard: 'primary' as const,
    alunos: 'success' as const,
    admin: 'warning' as const,
  }[role || 'dashboard'];

  return (
    <View style={styles.root} pointerEvents={isOpen ? 'auto' : 'none'}>
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <TouchableOpacity style={styles.backdropTouch} onPress={onClose} activeOpacity={1} />
      </Animated.View>

      {/* Drawer */}
      <Animated.View style={[styles.drawer, { width: DRAWER_WIDTH }, drawerStyle]}>
        {/* User Header */}
        <View style={[styles.userSection, { paddingTop: insets.top + 20 }]}>
          <View style={styles.userInfo}>
            <Avatar name={title} size={52} />
            <View style={styles.userText}>
              <Text style={styles.userName} numberOfLines={1}>{title}</Text>
              <Text style={styles.userEmail} numberOfLines={1}>{subtitle}</Text>
              <Badge label={roleLabel} variant={roleBadgeVariant} size="sm" style={styles.roleBadge} />
            </View>
          </View>
          <View style={styles.divider} />
        </View>

        {/* Nav Items */}
        <ScrollView
          style={styles.navList}
          contentContainerStyle={[styles.navContent, { paddingBottom: insets.bottom + 80 }]}
          showsVerticalScrollIndicator={false}
        >
          {items.map((item) => (
            <DrawerItem
              key={item.route}
              label={item.label}
              icon={<Ionicons name={item.icon} size={20} color={activeRoute === item.route ? Colors.primaryLight : Colors.textSecondary} />}
              isActive={activeRoute === item.route}
              onPress={() => {
                onNavigate(item.route);
                onClose();
              }}
              badge={item.badge}
            />
          ))}
        </ScrollView>

        {/* Logout */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.logoutButton} onPress={signOut} activeOpacity={0.7}>
            <View style={styles.logoutIcon}>
              <Ionicons name="log-out-outline" size={20} color={Colors.error} />
            </View>
            <Text style={styles.logoutText}>Sair</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
  },
  backdropTouch: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: Colors.surface,
    borderRightWidth: 1,
    borderRightColor: Colors.borderStrong,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 4, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  userSection: {
    paddingHorizontal: Spacing.md,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.md,
  },
  userText: {
    flex: 1,
    gap: 2,
  },
  userName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  userEmail: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  roleBadge: {
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  navList: {
    flex: 1,
    paddingHorizontal: Spacing.sm,
  },
  navContent: {
    gap: 2,
  },
  footer: {
    paddingHorizontal: Spacing.md,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  logoutIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    color: Colors.error,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
