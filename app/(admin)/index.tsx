import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiService } from '../../src/services/api.service';
import { AdminStats } from '../../src/types';
import { StatCard } from '../../src/components/ui/StatCard';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_STATS: AdminStats = {
  total_users: 42,
  total_students: 128,
  total_projects: 56,
  total_teams: 12,
  total_plans: 89,
  total_feedback: 234,
  unread_messages: 7,
  active_clients: 31,
};

const ADMIN_SHORTCUTS = [
  { label: 'Clientes', icon: 'business', route: '/(admin)/clientes', color: Colors.primary },
  { label: 'Alunos', icon: 'school', route: '/(admin)/alunos', color: Colors.success },
  { label: 'Projetos', icon: 'folder', route: '/(admin)/projetos', color: Colors.info },
  { label: 'Analytics', icon: 'bar-chart', route: '/(admin)/analytics', color: Colors.warning },
  { label: 'Blog', icon: 'newspaper', route: '/(admin)/blog', color: Colors.error },
  { label: 'Tarefas', icon: 'checkbox', route: '/(admin)/tarefas', color: '#8b5cf6' },
  { label: 'Contato', icon: 'mail', route: '/(admin)/contato', color: '#06b6d4', badge: MOCK_STATS.unread_messages },
  { label: 'Logs', icon: 'list', route: '/(admin)/logs', color: '#6b7280' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    const { data } = await ApiService.getAdminStats();
    setStats(data || MOCK_STATS);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const onRefresh = () => { setRefreshing(true); fetchStats(); };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Admin Banner */}
      <LinearGradient
        colors={[`${Colors.warning}25`, `${Colors.primary}15`, 'transparent']}
        style={styles.adminBanner}
      >
        <View style={styles.bannerContent}>
          <View style={styles.bannerIcon}>
            <Ionicons name="shield-checkmark" size={28} color={Colors.warning} />
          </View>
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Painel Administrativo</Text>
            <Text style={styles.bannerSubtitle}>Visão completa do sistema LTD</Text>
          </View>
        </View>
        <View style={styles.onlineBadge}>
          <View style={styles.onlineDot} />
          <Text style={styles.onlineText}>Online</Text>
        </View>
      </LinearGradient>

      {/* Main Stats */}
      <Text style={styles.sectionTitle}>Estatísticas Gerais</Text>
      <View style={styles.statsGrid}>
        <StatCard
          title="Usuários"
          value={stats?.total_users ?? 0}
          icon={<Ionicons name="person" size={20} color={Colors.primary} />}
          accentColor={Colors.primary}
          style={styles.halfCard}
          delay={0}
        />
        <StatCard
          title="Alunos"
          value={stats?.total_students ?? 0}
          icon={<Ionicons name="school" size={20} color={Colors.success} />}
          accentColor={Colors.success}
          style={styles.halfCard}
          delay={80}
        />
        <StatCard
          title="Projetos"
          value={stats?.total_projects ?? 0}
          icon={<Ionicons name="folder" size={20} color={Colors.info} />}
          accentColor={Colors.info}
          style={styles.halfCard}
          delay={160}
        />
        <StatCard
          title="Equipes"
          value={stats?.total_teams ?? 0}
          icon={<Ionicons name="people" size={20} color={Colors.warning} />}
          accentColor={Colors.warning}
          style={styles.halfCard}
          delay={240}
        />
        <StatCard
          title="Planos"
          value={stats?.total_plans ?? 0}
          icon={<Ionicons name="document-text" size={20} color='#a78bfa' />}
          accentColor='#a78bfa'
          style={styles.halfCard}
          delay={320}
        />
        <StatCard
          title="Clientes"
          value={stats?.active_clients ?? 0}
          icon={<Ionicons name="business" size={20} color={Colors.error} />}
          accentColor={Colors.error}
          style={styles.halfCard}
          delay={400}
        />
      </View>

      {/* Alert Cards */}
      {(stats?.unread_messages ?? 0) > 0 && (
        <TouchableOpacity onPress={() => router.push('/(admin)/contato')} activeOpacity={0.8}>
          <LinearGradient
            colors={[`${Colors.warning}30`, `${Colors.warning}10`]}
            style={styles.alertCard}
          >
            <View style={styles.alertIcon}>
              <Ionicons name="mail-unread" size={24} color={Colors.warning} />
            </View>
            <View style={styles.alertText}>
              <Text style={styles.alertTitle}>{stats?.unread_messages} mensagens não lidas</Text>
              <Text style={styles.alertSub}>Toque para visualizar o contato</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.warning} />
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Quick Shortcuts */}
      <Text style={styles.sectionTitle}>Gerenciamento</Text>
      <View style={styles.shortcutsGrid}>
        {ADMIN_SHORTCUTS.map((shortcut) => (
          <TouchableOpacity
            key={shortcut.route}
            style={[styles.shortcutCard, { borderColor: `${shortcut.color}30` }]}
            onPress={() => router.push(shortcut.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.shortcutIcon, { backgroundColor: `${shortcut.color}20` }]}>
              <Ionicons name={shortcut.icon as any} size={22} color={shortcut.color} />
            </View>
            <Text style={styles.shortcutLabel}>{shortcut.label}</Text>
            {shortcut.badge && shortcut.badge > 0 ? (
              <View style={styles.shortcutBadge}>
                <Text style={styles.shortcutBadgeText}>{shortcut.badge}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </View>

      {/* AI Chat Shortcut */}
      <Card style={styles.aiCard}>
        <LinearGradient
          colors={[`${Colors.info}20`, `${Colors.primary}10`]}
          style={styles.aiGradient}
        >
          <View style={styles.aiContent}>
            <View style={styles.aiIcon}>
              <Ionicons name="sparkles" size={24} color={Colors.primaryLight} />
            </View>
            <View style={styles.aiText}>
              <Text style={styles.aiTitle}>Chat IA Administrativo</Text>
              <Text style={styles.aiDesc}>Análises avançadas e relatórios inteligentes</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.aiButton}
            onPress={() => router.push('/(admin)/chat-ia')}
            activeOpacity={0.8}
          >
            <Text style={styles.aiButtonText}>Abrir Chat IA</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
          </TouchableOpacity>
        </LinearGradient>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  adminBanner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  bannerIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    backgroundColor: `${Colors.warning}20`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: `${Colors.warning}30`,
  },
  bannerText: {
    gap: 2,
  },
  bannerTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  bannerSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  onlineText: {
    color: Colors.success,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  halfCard: {
    flex: 1,
    minWidth: '45%',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: `${Colors.warning}30`,
  },
  alertIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: `${Colors.warning}20`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertText: {
    flex: 1,
  },
  alertTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  alertSub: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  shortcutsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  shortcutCard: {
    width: '22%',
    flexGrow: 1,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    padding: Spacing.sm,
    gap: Spacing.xs,
    position: 'relative',
  },
  shortcutIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
  shortcutBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  shortcutBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: FontWeight.bold,
  },
  aiCard: {
    overflow: 'hidden',
    padding: 0,
  },
  aiGradient: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  aiContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  aiIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: `${Colors.primary}30`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  aiText: {
    flex: 1,
  },
  aiTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  aiDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: `${Colors.primary}20`,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
  },
  aiButtonText: {
    color: Colors.primary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
