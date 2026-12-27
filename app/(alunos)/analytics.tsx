import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ApiService } from '../../src/services/api.service';
import { GitHubRepo } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { StatCard } from '../../src/components/ui/StatCard';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f7df1e',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  Ruby: '#701516',
  Go: '#00ADD8',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Other: Colors.textMuted,
};

export default function AlunosAnalyticsScreen() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    const { data } = await ApiService.getOrgRepos();
    setRepos(data || []);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);
  const publicRepos = repos.filter(r => !r.private).length;

  // Language distribution
  const langCount: Record<string, number> = {};
  repos.forEach(r => {
    const lang = r.language || 'Other';
    langCount[lang] = (langCount[lang] || 0) + 1;
  });

  const sortedLangs = Object.entries(langCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const totalLangRepos = sortedLangs.reduce((s, [, count]) => s + count, 0);

  // Top repos by stars
  const topRepos = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5);

  // Recent activity (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
  const recentlyUpdated = repos.filter(r => new Date(r.updated_at) > thirtyDaysAgo).length;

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
      {/* Overview Stats */}
      <Text style={styles.sectionTitle}>Visão Geral da Organização</Text>
      <View style={styles.statsGrid}>
        <StatCard
          title="Repositórios"
          value={repos.length}
          icon={<Ionicons name="git-branch" size={20} color={Colors.primary} />}
          accentColor={Colors.primary}
          style={styles.halfCard}
          delay={0}
        />
        <StatCard
          title="Públicos"
          value={publicRepos}
          icon={<Ionicons name="globe-outline" size={20} color={Colors.success} />}
          accentColor={Colors.success}
          style={styles.halfCard}
          delay={100}
        />
        <StatCard
          title="Total Stars"
          value={totalStars}
          icon={<Ionicons name="star" size={20} color={Colors.warning} />}
          accentColor={Colors.warning}
          style={styles.halfCard}
          delay={200}
        />
        <StatCard
          title="Total Forks"
          value={totalForks}
          icon={<Ionicons name="git-network" size={20} color={Colors.info} />}
          accentColor={Colors.info}
          style={styles.halfCard}
          delay={300}
        />
      </View>

      {/* Activity Pulse */}
      <Card style={styles.activityCard}>
        <View style={styles.activityHeader}>
          <View>
            <Text style={styles.cardTitle}>Atividade Recente</Text>
            <Text style={styles.cardSubtitle}>Últimos 30 dias</Text>
          </View>
          <View style={styles.activityBadge}>
            <Text style={styles.activityNumber}>{recentlyUpdated}</Text>
            <Text style={styles.activityLabel}>atualizados</Text>
          </View>
        </View>

        {/* Simple bar representation */}
        <View style={styles.activityBars}>
          {Array.from({ length: 12 }, (_, i) => {
            const height = Math.max(4, Math.random() * 40);
            const isRecent = i > 8;
            return (
              <LinearGradient
                key={i}
                colors={isRecent ? [Colors.primary, Colors.primaryDark] : [`${Colors.primary}40`, `${Colors.primary}20`]}
                style={[styles.activityBar, { height }]}
              />
            );
          })}
        </View>
        <View style={styles.activityLabels}>
          <Text style={styles.activityLabelText}>3 meses atrás</Text>
          <Text style={styles.activityLabelText}>Hoje</Text>
        </View>
      </Card>

      {/* Language Distribution */}
      {sortedLangs.length > 0 && (
        <Card style={styles.langCard}>
          <Text style={styles.cardTitle}>Linguagens</Text>
          <Text style={styles.cardSubtitle}>{totalLangRepos} repositórios com linguagem definida</Text>

          {/* Visual bar */}
          <View style={styles.langBar}>
            {sortedLangs.map(([lang, count]) => {
              const width = (count / totalLangRepos) * 100;
              return (
                <View
                  key={lang}
                  style={[
                    styles.langBarSegment,
                    {
                      width: `${width}%`,
                      backgroundColor: LANGUAGE_COLORS[lang] || Colors.textMuted,
                    },
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.langList}>
            {sortedLangs.map(([lang, count]) => {
              const pct = ((count / totalLangRepos) * 100).toFixed(1);
              return (
                <View key={lang} style={styles.langItem}>
                  <View style={styles.langLeft}>
                    <View style={[styles.langDot, { backgroundColor: LANGUAGE_COLORS[lang] || Colors.textMuted }]} />
                    <Text style={styles.langName}>{lang}</Text>
                  </View>
                  <View style={styles.langRight}>
                    <Text style={styles.langCount}>{count} repo{count > 1 ? 's' : ''}</Text>
                    <Text style={styles.langPct}>{pct}%</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </Card>
      )}

      {/* Top Repos */}
      {topRepos.length > 0 && (
        <Card style={styles.topReposCard}>
          <Text style={styles.cardTitle}>Top Repositórios</Text>
          <Text style={styles.cardSubtitle}>Por número de stars</Text>
          <View style={styles.topReposList}>
            {topRepos.map((repo, index) => (
              <View key={repo.id} style={[styles.topRepoItem, index > 0 && styles.topRepoDivider]}>
                <Text style={styles.topRepoRank}>#{index + 1}</Text>
                <View style={styles.topRepoInfo}>
                  <Text style={styles.topRepoName} numberOfLines={1}>{repo.name}</Text>
                  {repo.language && (
                    <View style={styles.topRepoLang}>
                      <View style={[styles.langDot, { backgroundColor: LANGUAGE_COLORS[repo.language] || Colors.textMuted }]} />
                      <Text style={styles.topRepoLangText}>{repo.language}</Text>
                    </View>
                  )}
                </View>
                <View style={styles.topRepoStar}>
                  <Ionicons name="star" size={14} color={Colors.warning} />
                  <Text style={styles.topRepoStarCount}>{repo.stargazers_count}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>
      )}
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
  activityCard: {
    gap: Spacing.md,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  cardSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  activityBadge: {
    alignItems: 'center',
    backgroundColor: Colors.primaryGlow,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  activityNumber: {
    color: Colors.primaryLight,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  activityLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  activityBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 48,
    gap: 4,
  },
  activityBar: {
    flex: 1,
    borderRadius: 3,
    minHeight: 4,
  },
  activityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activityLabelText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  langCard: {
    gap: Spacing.md,
  },
  langBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  langBarSegment: {
    height: '100%',
  },
  langList: {
    gap: Spacing.sm,
  },
  langItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  langDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  langName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  langRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  langCount: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  langPct: {
    color: Colors.primaryLight,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    minWidth: 44,
    textAlign: 'right',
  },
  topReposCard: {
    gap: Spacing.md,
  },
  topReposList: {
    gap: 0,
  },
  topRepoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  topRepoDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  topRepoRank: {
    color: Colors.textMuted,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    minWidth: 28,
  },
  topRepoInfo: {
    flex: 1,
    gap: 2,
  },
  topRepoName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  topRepoLang: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  topRepoLangText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  topRepoStar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.full,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  topRepoStarCount: {
    color: Colors.warning,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
});
