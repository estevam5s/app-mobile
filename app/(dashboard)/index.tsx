import React, { useEffect, useState, useCallback } from 'react';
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
import { StatCard } from '../../src/components/ui/StatCard';
import { Card } from '../../src/components/ui/Card';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { useAuth } from '../../src/hooks/useAuth';
import { ApiService } from '../../src/services/api.service';
import { DashboardStats } from '../../src/types';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const QUICK_ACTIONS = [
  { label: 'Analytics', icon: 'bar-chart', route: '/(dashboard)/analytics', color: Colors.primary },
  { label: 'AI Chat', icon: 'chatbubbles', route: '/(dashboard)/ai-chat', color: Colors.info },
  { label: 'Planos', icon: 'document-text', route: '/(dashboard)/planos', color: Colors.success },
  { label: 'Notificações', icon: 'notifications', route: '/(dashboard)/notificacoes', color: Colors.warning },
];

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário';

  const fetchStats = useCallback(async () => {
    const { data, error } = await ApiService.getDashboardStats();
    if (data) setStats(data);
    if (!data && !error) {
      // Use mock data for demo
      setStats({
        total_plans: 12,
        total_analyses: 48,
        churn_rate: 3.2,
        break_even_months: 8,
      });
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading) return <LoadingScreen message="Carregando dashboard..." />;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Welcome Banner */}
      <LinearGradient
        colors={[`${Colors.primary}30`, `${Colors.primary}10`, 'transparent']}
        style={styles.welcomeBanner}
      >
        <View style={styles.welcomeContent}>
          <Text style={styles.welcomeGreeting}>Olá, {displayName.split(' ')[0]}!</Text>
          <Text style={styles.welcomeSubtitle}>Bem-vindo ao seu dashboard analítico</Text>
        </View>
        <View style={styles.welcomeIcon}>
          <Ionicons name="trending-up" size={36} color={Colors.primary} />
        </View>
      </LinearGradient>

      {/* Stats Grid */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Visão Geral</Text>
      </View>
      <View style={styles.statsGrid}>
        <StatCard
          title="Planos"
          value={stats?.total_plans ?? 0}
          icon={<Ionicons name="document-text" size={22} color={Colors.primary} />}
          accentColor={Colors.primary}
          style={styles.halfCard}
          delay={0}
        />
        <StatCard
          title="Análises"
          value={stats?.total_analyses ?? 0}
          icon={<Ionicons name="analytics" size={22} color={Colors.info} />}
          accentColor={Colors.info}
          style={styles.halfCard}
          delay={100}
        />
        <StatCard
          title="Churn Rate"
          value={`${stats?.churn_rate ?? 0}%`}
          icon={<Ionicons name="trending-down" size={22} color={Colors.warning} />}
          accentColor={Colors.warning}
          style={styles.halfCard}
          delay={200}
        />
        <StatCard
          title="Break-Even"
          value={`${stats?.break_even_months ?? 0} meses`}
          icon={<Ionicons name="time" size={22} color={Colors.success} />}
          accentColor={Colors.success}
          style={styles.halfCard}
          delay={300}
        />
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Ações Rápidas</Text>
      <View style={styles.actionsGrid}>
        {QUICK_ACTIONS.map((action) => (
          <TouchableOpacity
            key={action.route}
            style={[styles.actionCard, { borderColor: `${action.color}30` }]}
            onPress={() => router.push(action.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}>
              <Ionicons name={action.icon as any} size={26} color={action.color} />
            </View>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* AI Feature Highlight */}
      <Card style={styles.aiCard}>
        <LinearGradient
          colors={[`${Colors.info}20`, `${Colors.primary}10`]}
          style={styles.aiGradient}
        >
          <View style={styles.aiContent}>
            <View style={styles.aiIconWrap}>
              <Ionicons name="sparkles" size={24} color={Colors.primaryLight} />
            </View>
            <View style={styles.aiText}>
              <Text style={styles.aiTitle}>Assistente IA</Text>
              <Text style={styles.aiDesc}>Analise seus dados com inteligência artificial avançada</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.aiButton}
            onPress={() => router.push('/(dashboard)/ai-chat')}
            activeOpacity={0.8}
          >
            <Text style={styles.aiButtonText}>Iniciar Chat</Text>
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
  welcomeBanner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  welcomeContent: {
    flex: 1,
  },
  welcomeGreeting: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  welcomeSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: 4,
  },
  welcomeIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: `${Colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  actionCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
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
  aiIconWrap: {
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
