import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiService } from '../../src/services/api.service';
import { Team } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_TEAMS: Team[] = [
  { id: '1', name: 'Equipe Alpha', description: 'Foco em aplicações web e mobile', member_count: 8, project_count: 3, created_at: '2023-06-01T00:00:00Z' },
  { id: '2', name: 'Equipe Beta', description: 'Especialistas em backend e APIs', member_count: 6, project_count: 2, created_at: '2023-06-15T00:00:00Z' },
  { id: '3', name: 'Equipe Gamma', description: 'Pesquisa e desenvolvimento em IA', member_count: 5, project_count: 4, created_at: '2023-08-01T00:00:00Z' },
  { id: '4', name: 'Equipe Delta', description: 'UX/UI e Design Systems', member_count: 4, project_count: 1, created_at: '2024-01-10T00:00:00Z' },
  { id: '5', name: 'Equipe Epsilon', description: 'DevOps e infraestrutura em nuvem', member_count: 7, project_count: 2, created_at: '2024-02-01T00:00:00Z' },
];

const TEAM_COLORS = [Colors.primary, Colors.success, Colors.info, Colors.warning, Colors.error, '#8b5cf6'];

export default function EquipesScreen() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTeams = useCallback(async () => {
    const { data } = await ApiService.getTeams();
    setTeams(data || MOCK_TEAMS);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchTeams(); }, [fetchTeams]);

  const onRefresh = () => { setRefreshing(true); fetchTeams(); };

  const totalMembers = teams.reduce((s, t) => s + t.member_count, 0);
  const totalProjects = teams.reduce((s, t) => s + t.project_count, 0);

  const renderTeam = ({ item, index }: { item: Team; index: number }) => {
    const color = TEAM_COLORS[index % TEAM_COLORS.length];
    return (
      <Card style={styles.teamCard}>
        <LinearGradient
          colors={[`${color}20`, 'transparent']}
          style={styles.teamGradient}
        >
          <View style={styles.teamHeader}>
            <View style={[styles.teamIcon, { backgroundColor: `${color}25`, borderColor: `${color}40` }]}>
              <Text style={[styles.teamInitial, { color }]}>
                {item.name.split(' ').slice(-1)[0][0]}
              </Text>
            </View>
            <View style={styles.teamInfo}>
              <Text style={styles.teamName}>{item.name}</Text>
              {item.description && <Text style={styles.teamDesc} numberOfLines={2}>{item.description}</Text>}
            </View>
          </View>

          <View style={styles.teamStats}>
            <View style={[styles.statBadge, { backgroundColor: `${Colors.primary}15` }]}>
              <Ionicons name="people" size={14} color={Colors.primary} />
              <Text style={[styles.statValue, { color: Colors.primary }]}>{item.member_count}</Text>
              <Text style={styles.statLabel}>membros</Text>
            </View>
            <View style={[styles.statBadge, { backgroundColor: `${Colors.success}15` }]}>
              <Ionicons name="folder" size={14} color={Colors.success} />
              <Text style={[styles.statValue, { color: Colors.success }]}>{item.project_count}</Text>
              <Text style={styles.statLabel}>projetos</Text>
            </View>
          </View>

          {/* Progress bar for members */}
          <View style={styles.progressContainer}>
            <Text style={styles.progressLabel}>Capacidade da equipe</Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min((item.member_count / 10) * 100, 100)}%`, backgroundColor: color },
                ]}
              />
            </View>
            <Text style={styles.progressValue}>{item.member_count}/10</Text>
          </View>

          <View style={styles.teamActions}>
            <TouchableOpacity style={styles.teamAction}>
              <Ionicons name="people-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.teamActionText}>Membros</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.teamAction}>
              <Ionicons name="folder-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.teamActionText}>Projetos</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.teamAction}>
              <Ionicons name="create-outline" size={16} color={Colors.primary} />
              <Text style={[styles.teamActionText, { color: Colors.primary }]}>Editar</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando equipes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={teams}
        keyExtractor={item => item.id}
        renderItem={renderTeam}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{teams.length}</Text>
                <Text style={styles.summaryLabel}>Equipes</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{totalMembers}</Text>
                <Text style={styles.summaryLabel}>Membros Total</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{totalProjects}</Text>
                <Text style={styles.summaryLabel}>Projetos Total</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="people-outline" title="Nenhuma equipe" message="Nenhuma equipe cadastrada" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    marginBottom: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  teamCard: {
    overflow: 'hidden',
    padding: 0,
  },
  teamGradient: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  teamIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    flexShrink: 0,
  },
  teamInitial: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  teamInfo: {
    flex: 1,
    gap: 4,
  },
  teamName: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  teamDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  teamStats: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  statValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  statLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  progressContainer: {
    gap: 4,
  },
  progressLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressValue: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    alignSelf: 'flex-end',
  },
  teamActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  teamAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  teamActionText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
});
