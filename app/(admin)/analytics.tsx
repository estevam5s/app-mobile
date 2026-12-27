import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiService } from '../../src/services/api.service';
import { AdminStats } from '../../src/types';
import { StatCard } from '../../src/components/ui/StatCard';
import { Card } from '../../src/components/ui/Card';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_MONTHLY_DATA = [
  { month: 'Out', users: 32, projects: 8, plans: 15 },
  { month: 'Nov', users: 35, projects: 11, plans: 18 },
  { month: 'Dez', users: 38, projects: 14, plans: 22 },
  { month: 'Jan', users: 40, projects: 18, plans: 28 },
  { month: 'Fev', users: 41, projects: 22, plans: 34 },
  { month: 'Mar', users: 42, projects: 26, plans: 42 },
];

export default function AdminAnalyticsScreen() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    const { data } = await ApiService.getAdminStats();
    setStats(data || {
      total_users: 42,
      total_students: 128,
      total_projects: 56,
      total_teams: 12,
      total_plans: 89,
      total_feedback: 234,
      unread_messages: 7,
      active_clients: 31,
    });
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  const onRefresh = () => { setRefreshing(true); fetchStats(); };

  const maxProjects = Math.max(...MOCK_MONTHLY_DATA.map(d => d.projects));

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando analytics...</Text>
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
      {/* KPI Overview */}
      <Text style={styles.sectionTitle}>KPIs Principais</Text>
      <View style={styles.kpiGrid}>
        {[
          { title: 'Usuários Total', value: stats?.total_users, icon: 'person', color: Colors.primary, trend: { value: 12, label: 'vs mês anterior' } },
          { title: 'Alunos Ativos', value: stats?.total_students, icon: 'school', color: Colors.success, trend: { value: 8, label: 'novos este mês' } },
          { title: 'Projetos', value: stats?.total_projects, icon: 'folder', color: Colors.info, trend: { value: 15, label: 'novos' } },
          { title: 'Planos', value: stats?.total_plans, icon: 'document-text', color: Colors.warning, trend: { value: 22, label: 'criados' } },
          { title: 'Clientes', value: stats?.active_clients, icon: 'business', color: Colors.error, trend: { value: 5, label: 'novos' } },
          { title: 'Feedback', value: stats?.total_feedback, icon: 'star', color: '#8b5cf6', trend: { value: 31, label: 'este mês' } },
        ].map((kpi, i) => (
          <StatCard
            key={kpi.title}
            title={kpi.title}
            value={kpi.value ?? 0}
            icon={<Ionicons name={kpi.icon as any} size={20} color={kpi.color} />}
            accentColor={kpi.color}
            trend={kpi.trend}
            style={styles.kpiCard}
            delay={i * 80}
          />
        ))}
      </View>

      {/* Projects Timeline Chart */}
      <Card style={styles.chartCard}>
        <Text style={styles.chartTitle}>Evolução de Projetos</Text>
        <Text style={styles.chartSubtitle}>Últimos 6 meses</Text>
        <View style={styles.barChart}>
          {MOCK_MONTHLY_DATA.map((data) => {
            const height = (data.projects / maxProjects) * 100;
            return (
              <View key={data.month} style={styles.barGroup}>
                <Text style={styles.barValue}>{data.projects}</Text>
                <LinearGradient
                  colors={[Colors.primary, Colors.primaryDark]}
                  style={[styles.bar, { height: Math.max(height, 4) }]}
                />
                <Text style={styles.barLabel}>{data.month}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {/* Growth Metrics */}
      <Card style={styles.metricsCard}>
        <Text style={styles.chartTitle}>Métricas de Crescimento</Text>
        {[
          { label: 'Taxa de Retenção de Alunos', value: 87, color: Colors.success },
          { label: 'Projetos Concluídos', value: 72, color: Colors.info },
          { label: 'Satisfação (NPS)', value: 91, color: Colors.warning },
          { label: 'Utilização da Plataforma', value: 68, color: Colors.primary },
        ].map(metric => (
          <View key={metric.label} style={styles.metricItem}>
            <View style={styles.metricHeader}>
              <Text style={styles.metricLabel}>{metric.label}</Text>
              <Text style={[styles.metricValue, { color: metric.color }]}>{metric.value}%</Text>
            </View>
            <View style={styles.metricBar}>
              <View style={[styles.metricFill, { width: `${metric.value}%`, backgroundColor: metric.color }]} />
            </View>
          </View>
        ))}
      </Card>

      {/* Comparison Cards */}
      <Text style={styles.sectionTitle}>Comparativo Mensal</Text>
      <View style={styles.compGrid}>
        {[
          { label: 'Novos Usuários', current: 8, previous: 5, icon: 'person-add', color: Colors.primary },
          { label: 'Projetos Novos', current: 12, previous: 9, icon: 'folder-open', color: Colors.success },
          { label: 'Planos Criados', current: 18, previous: 14, icon: 'document', color: Colors.warning },
          { label: 'Msgs Contato', current: 23, previous: 19, icon: 'mail', color: Colors.info },
        ].map(comp => {
          const growth = ((comp.current - comp.previous) / comp.previous * 100).toFixed(0);
          const isPositive = comp.current >= comp.previous;
          return (
            <View key={comp.label} style={[styles.compCard, { borderColor: `${comp.color}30` }]}>
              <View style={[styles.compIcon, { backgroundColor: `${comp.color}20` }]}>
                <Ionicons name={comp.icon as any} size={20} color={comp.color} />
              </View>
              <Text style={styles.compValue}>{comp.current}</Text>
              <Text style={styles.compLabel}>{comp.label}</Text>
              <View style={[styles.compTrend, { backgroundColor: isPositive ? Colors.successLight : Colors.errorLight }]}>
                <Ionicons
                  name={isPositive ? 'trending-up' : 'trending-down'}
                  size={12}
                  color={isPositive ? Colors.success : Colors.error}
                />
                <Text style={[styles.compTrendText, { color: isPositive ? Colors.success : Colors.error }]}>
                  {isPositive ? '+' : ''}{growth}%
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  sectionTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  kpiCard: { flex: 1, minWidth: '45%' },
  chartCard: { gap: Spacing.md },
  chartTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.semibold },
  chartSubtitle: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: -Spacing.sm },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 8 },
  barGroup: { flex: 1, alignItems: 'center', gap: 4, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 4, minHeight: 4 },
  barValue: { color: Colors.textSecondary, fontSize: 10 },
  barLabel: { color: Colors.textMuted, fontSize: 10 },
  metricsCard: { gap: Spacing.md },
  metricItem: { gap: 6 },
  metricHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metricLabel: { color: Colors.textSecondary, fontSize: FontSize.sm },
  metricValue: { fontSize: FontSize.md, fontWeight: FontWeight.bold },
  metricBar: { height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden' },
  metricFill: { height: '100%', borderRadius: 3 },
  compGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  compCard: { flex: 1, minWidth: '45%', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.xs, alignItems: 'center' },
  compIcon: { width: 44, height: 44, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  compValue: { color: Colors.textPrimary, fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  compLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, textAlign: 'center' },
  compTrend: { flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: BorderRadius.full, paddingVertical: 2, paddingHorizontal: 6 },
  compTrendText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
});
