import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useRouter, usePathname } from 'expo-router';
import { DrawerMenu, NavItem } from '../../src/components/navigation/DrawerMenu';
import { Header } from '../../src/components/navigation/Header';
import { Colors } from '../../src/constants/theme';
import { useAuth } from '../../src/hooks/useAuth';

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: 'grid-outline', route: '/(dashboard)' },
  { label: 'Analytics', icon: 'bar-chart-outline', route: '/(dashboard)/analytics' },
  { label: 'AI Chat', icon: 'chatbubbles-outline', route: '/(dashboard)/ai-chat' },
  { label: 'Planos', icon: 'document-text-outline', route: '/(dashboard)/planos' },
  { label: 'Notificações', icon: 'notifications-outline', route: '/(dashboard)/notificacoes' },
  { label: 'Perfil', icon: 'person-outline', route: '/(dashboard)/perfil' },
];

const ROUTE_TITLES: Record<string, string> = {
  '/(dashboard)': 'Dashboard',
  '/(dashboard)/analytics': 'Analytics',
  '/(dashboard)/ai-chat': 'AI Chat',
  '/(dashboard)/planos': 'Planos',
  '/(dashboard)/notificacoes': 'Notificações',
  '/(dashboard)/perfil': 'Perfil',
};

export default function DashboardLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, student } = useAuth();

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário';
  const displayEmail = user?.email || '';

  const currentRoute = `/(dashboard)${pathname === '/' ? '' : pathname}`;
  const title = ROUTE_TITLES[currentRoute] || 'Dashboard';

  const handleNavigate = useCallback((route: string) => {
    router.push(route as any);
  }, [router]);

  return (
    <View style={styles.root}>
      <Header
        title={title}
        onMenuPress={() => setDrawerOpen(o => !o)}
        isMenuOpen={drawerOpen}
      />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="ai-chat" />
        <Stack.Screen name="planos" />
        <Stack.Screen name="notificacoes" />
        <Stack.Screen name="perfil" />
      </Stack>
      <DrawerMenu
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={NAV_ITEMS}
        activeRoute={currentRoute}
        onNavigate={handleNavigate}
        title={displayName}
        subtitle={displayEmail}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
