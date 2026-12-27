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
import { useAuth } from '../../src/hooks/useAuth';
import { ApiService } from '../../src/services/api.service';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Avatar } from '../../src/components/ui/Avatar';
import { StatCard } from '../../src/components/ui/StatCard';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';
import { Project, GitHubRepo } from '../../src/types';

const QUICK_LINKS = [
  { label: 'Meus Projetos', icon: 'folder', route: '/(alunos)/projetos', color: Colors.primary },
  { label: 'Repositórios', icon: 'logo-github', route: '/(alunos)/repositorios', color: Colors.info },
  { label: 'Analytics', icon: 'bar-chart', route: '/(alunos)/analytics', color: Colors.success },
  { label: 'Meu Perfil', icon: 'person', route: '/(alunos)/perfil', color: Colors.warning },
];

export default function AlunosHome() {
  const { student } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const [projectsRes, reposRes] = await Promise.all([
      ApiService.getStudentProjects(),
      ApiService.getOrgRepos(),
    ]);
    setProjects(projectsRes.data || []);
    setRepos((reposRes.data || []).slice(0, 3));
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const activeProjects = projects.filter(p => p.status === 'in_progress').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Student Profile Card */}
      <LinearGradient
        colors={[`${Colors.success}25`, `${Colors.primary}15`, 'transparent']}
        style={styles.profileCard}
      >
        <View style={styles.profileHeader}>
          <Avatar name={student?.name || 'Aluno'} size={60} />
          <View style={styles.profileInfo}>
            <Text style={styles.studentName}>{student?.name || 'Nome do Aluno'}</Text>
            <Text style={styles.studentEmail}>{student?.email || 'email@exemplo.com'}</Text>
            <View style={styles.profileBadges}>
              <Badge label="Aluno LTD" variant="success" size="sm" />
              {student?.team_name && <Badge label={student.team_name} variant="info" size="sm" />}
              {student?.github_username && (
                <Badge label={`@${student.github_username}`} variant="muted" size="sm" />
              )}
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatCard
          title="Projetos Ativos"
          value={activeProjects}
          icon={<Ionicons name="folder-open" size={20} color={Colors.primary} />}
          accentColor={Colors.primary}
          style={styles.statCard}
          delay={0}
        />
        <StatCard
          title="Concluídos"
          value={completedProjects}
          icon={<Ionicons name="checkmark-circle" size={20} color={Colors.success} />}
          accentColor={Colors.success}
          style={styles.statCard}
          delay={100}
        />
        <StatCard
          title="Repositórios"
          value={repos.length}
          icon={<Ionicons name="git-branch" size={20} color={Colors.info} />}
          accentColor={Colors.info}
          style={styles.statCard}
          delay={200}
        />
      </View>

      {/* Quick Links */}
      <Text style={styles.sectionTitle}>Acesso Rápido</Text>
      <View style={styles.quickGrid}>
        {QUICK_LINKS.map((link) => (
          <TouchableOpacity
            key={link.route}
            style={[styles.quickCard, { borderColor: `${link.color}30` }]}
            onPress={() => router.push(link.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.quickIcon, { backgroundColor: `${link.color}20` }]}>
              <Ionicons name={link.icon as any} size={24} color={link.color} />
            </View>
            <Text style={styles.quickLabel}>{link.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent Repos */}
      {repos.length > 0 && (
        <>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Repositórios Recentes</Text>
            <TouchableOpacity onPress={() => router.push('/(alunos)/repositorios')}>
              <Text style={styles.seeAll}>Ver todos</Text>
            </TouchableOpacity>
          </View>
          {repos.map(repo => (
            <Card key={repo.id} style={styles.repoCard}>
              <View style={styles.repoHeader}>
                <Ionicons name="git-branch-outline" size={16} color={Colors.info} />
                <Text style={styles.repoName} numberOfLines={1}>{repo.name}</Text>
                {repo.private && <Badge label="Privado" variant="warning" size="sm" />}
              </View>
              {repo.description && (
                <Text style={styles.repoDesc} numberOfLines={2}>{repo.description}</Text>
              )}
              <View style={styles.repoMeta}>
                {repo.language && (
                  <View style={styles.repoMetaItem}>
                    <View style={[styles.langDot, { backgroundColor: getLanguageColor(repo.language) }]} />
                    <Text style={styles.repoMetaText}>{repo.language}</Text>
                  </View>
                )}
                <View style={styles.repoMetaItem}>
                  <Ionicons name="star-outline" size={12} color={Colors.textMuted} />
                  <Text style={styles.repoMetaText}>{repo.stargazers_count}</Text>
                </View>
                <View style={styles.repoMetaItem}>
                  <Ionicons name="git-network-outline" size={12} color={Colors.textMuted} />
                  <Text style={styles.repoMetaText}>{repo.forks_count}</Text>
                </View>
              </View>
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
}

function getLanguageColor(language: string): string {
  const colors: Record<string, string> = {
    JavaScript: '#f7df1e',
    TypeScript: '#3178c6',
    Python: '#3572A5',
    Java: '#b07219',
    'C++': '#f34b7d',
    Ruby: '#701516',
    Go: '#00ADD8',
    Rust: '#dea584',
    HTML: '#e34c26',
    CSS: '#563d7c',
  };
  return colors[language] || Colors.textMuted;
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
  profileCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  studentName: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  studentEmail: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  profileBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seeAll: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  quickCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  quickIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
  repoCard: {
    gap: Spacing.sm,
  },
  repoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  repoName: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  repoDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  repoMeta: {
    flexDirection: 'row',
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  repoMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  langDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  repoMetaText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
});
