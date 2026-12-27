import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useRouter, usePathname } from 'expo-router';
import { DrawerMenu, NavItem } from '../../src/components/navigation/DrawerMenu';
import { Header } from '../../src/components/navigation/Header';
import { Colors } from '../../src/constants/theme';
import { useAuth } from '../../src/hooks/useAuth';

const NAV_ITEMS: NavItem[] = [
  { label: 'Início', icon: 'home-outline', route: '/(alunos)' },
  { label: 'Projetos', icon: 'folder-outline', route: '/(alunos)/projetos' },
  { label: 'Repositórios', icon: 'logo-github', route: '/(alunos)/repositorios' },
  { label: 'Analytics', icon: 'bar-chart-outline', route: '/(alunos)/analytics' },
  { label: 'Perfil', icon: 'person-outline', route: '/(alunos)/perfil' },
];

const ROUTE_TITLES: Record<string, string> = {
  '/(alunos)': 'Início',
  '/(alunos)/projetos': 'Projetos',
  '/(alunos)/repositorios': 'Repositórios',
  '/(alunos)/analytics': 'Analytics',
  '/(alunos)/perfil': 'Perfil',
};

export default function AlunosLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { student } = useAuth();

  const displayName = student?.name || 'Aluno';
  const displayEmail = student?.email || '';

  const currentRoute = `/(alunos)${pathname === '/' ? '' : pathname}`;
  const title = ROUTE_TITLES[currentRoute] || 'Alunos';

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
        <Stack.Screen name="projetos" />
        <Stack.Screen name="repositorios" />
        <Stack.Screen name="analytics" />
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
