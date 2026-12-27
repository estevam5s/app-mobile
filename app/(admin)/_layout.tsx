import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useRouter, usePathname } from 'expo-router';
import { DrawerMenu, NavItem } from '../../src/components/navigation/DrawerMenu';
import { Header } from '../../src/components/navigation/Header';
import { Colors } from '../../src/constants/theme';
import { useAuth } from '../../src/hooks/useAuth';

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: 'grid-outline', route: '/(admin)' },
  { label: 'Clientes', icon: 'business-outline', route: '/(admin)/clientes' },
  { label: 'Alunos', icon: 'school-outline', route: '/(admin)/alunos' },
  { label: 'Equipes', icon: 'people-outline', route: '/(admin)/equipes' },
  { label: 'Projetos', icon: 'folder-outline', route: '/(admin)/projetos' },
  { label: 'Analytics', icon: 'bar-chart-outline', route: '/(admin)/analytics' },
  { label: 'Blog', icon: 'newspaper-outline', route: '/(admin)/blog' },
  { label: 'Feedback', icon: 'star-outline', route: '/(admin)/feedback' },
  { label: 'Tarefas', icon: 'checkbox-outline', route: '/(admin)/tarefas' },
  { label: 'Chat IA', icon: 'chatbubbles-outline', route: '/(admin)/chat-ia' },
  { label: 'Contato', icon: 'mail-outline', route: '/(admin)/contato' },
  { label: 'Logs', icon: 'list-outline', route: '/(admin)/logs' },
];

const ROUTE_TITLES: Record<string, string> = {
  '/(admin)': 'Admin Dashboard',
  '/(admin)/clientes': 'Clientes',
  '/(admin)/alunos': 'Alunos',
  '/(admin)/equipes': 'Equipes',
  '/(admin)/projetos': 'Projetos',
  '/(admin)/analytics': 'Analytics',
  '/(admin)/blog': 'Blog',
  '/(admin)/feedback': 'Feedback',
  '/(admin)/tarefas': 'Tarefas',
  '/(admin)/chat-ia': 'Chat IA',
  '/(admin)/contato': 'Contato',
  '/(admin)/logs': 'Logs',
};

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Admin';
  const displayEmail = user?.email || '';

  const currentRoute = `/(admin)${pathname === '/' ? '' : pathname}`;
  const title = ROUTE_TITLES[currentRoute] || 'Admin';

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
        <Stack.Screen name="clientes" />
        <Stack.Screen name="alunos" />
        <Stack.Screen name="equipes" />
        <Stack.Screen name="projetos" />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="blog" />
        <Stack.Screen name="feedback" />
        <Stack.Screen name="tarefas" />
        <Stack.Screen name="chat-ia" />
        <Stack.Screen name="contato" />
        <Stack.Screen name="logs" />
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
