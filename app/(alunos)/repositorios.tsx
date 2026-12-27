import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { GitHubRepo } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const LANGUAGE_COLORS: Record<string, string> = {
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
  Kotlin: '#A97BFF',
  Swift: '#FA7343',
  Dart: '#00B4AB',
};

export default function RepositoriosScreen() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [filtered, setFiltered] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'stars' | 'name'>('updated');

  const fetchRepos = useCallback(async () => {
    const { data } = await ApiService.getOrgRepos();
    const result = data || [];
    setRepos(result);
    setFiltered(result);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchRepos(); }, [fetchRepos]);

  useEffect(() => {
    let result = repos.filter(r =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description || '').toLowerCase().includes(search.toLowerCase())
    );

    result = result.sort((a, b) => {
      if (sortBy === 'stars') return b.stargazers_count - a.stargazers_count;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

    setFiltered(result);
  }, [search, sortBy, repos]);

  const onRefresh = () => { setRefreshing(true); fetchRepos(); };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const days = Math.floor((now.getTime() - date.getTime()) / 86400000);
    if (days === 0) return 'Hoje';
    if (days === 1) return 'Ontem';
    if (days < 30) return `${days} dias atrás`;
    return date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
  };

  const renderRepo = ({ item }: { item: GitHubRepo }) => (
    <TouchableOpacity
      onPress={() => Linking.openURL(item.html_url)}
      activeOpacity={0.7}
    >
      <Card style={styles.repoCard}>
        <View style={styles.repoHeader}>
          <View style={styles.repoIcon}>
            <Ionicons name={item.private ? 'lock-closed' : 'git-branch'} size={18} color={Colors.info} />
          </View>
          <View style={styles.repoInfo}>
            <Text style={styles.repoName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.repoDate}>Atualizado {formatDate(item.updated_at)}</Text>
          </View>
          {item.private && <Badge label="Privado" variant="warning" size="sm" />}
        </View>

        {item.description && (
          <Text style={styles.repoDesc} numberOfLines={2}>{item.description}</Text>
        )}

        <View style={styles.repoFooter}>
          {item.language && (
            <View style={styles.langBadge}>
              <View style={[styles.langDot, { backgroundColor: LANGUAGE_COLORS[item.language] || Colors.textMuted }]} />
              <Text style={styles.langText}>{item.language}</Text>
            </View>
          )}
          <View style={styles.repoStats}>
            <View style={styles.statItem}>
              <Ionicons name="star-outline" size={14} color={Colors.warning} />
              <Text style={styles.statText}>{item.stargazers_count}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="git-network-outline" size={14} color={Colors.info} />
              <Text style={styles.statText}>{item.forks_count}</Text>
            </View>
            <Ionicons name="open-outline" size={14} color={Colors.textMuted} />
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando repositórios...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        renderItem={renderRepo}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            {/* Search */}
            <View style={styles.searchBar}>
              <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar repositórios..."
                placeholderTextColor={Colors.textMuted}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Sort Options */}
            <View style={styles.sortRow}>
              <Text style={styles.sortLabel}>Ordenar:</Text>
              {(['updated', 'stars', 'name'] as const).map(sort => (
                <TouchableOpacity
                  key={sort}
                  style={[styles.sortChip, sortBy === sort && styles.sortChipActive]}
                  onPress={() => setSortBy(sort)}
                >
                  <Text style={[styles.sortText, sortBy === sort && styles.sortTextActive]}>
                    {sort === 'updated' ? 'Recente' : sort === 'stars' ? 'Stars' : 'Nome'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.resultsText}>
              {filtered.length} repositório{filtered.length !== 1 ? 's' : ''} em ltd-estacio
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="logo-github"
            title="Nenhum repositório"
            message={search ? 'Nenhum resultado para sua busca' : 'Não foi possível carregar os repositórios'}
          />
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
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  sortLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  sortChip: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortChipActive: {
    backgroundColor: Colors.primaryGlow,
    borderColor: Colors.primary,
  },
  sortText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  sortTextActive: {
    color: Colors.primaryLight,
    fontWeight: FontWeight.semibold,
  },
  resultsText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  repoCard: {
    gap: Spacing.sm,
  },
  repoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  repoIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: `${Colors.info}20`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repoInfo: {
    flex: 1,
  },
  repoName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  repoDate: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  repoDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  repoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  langBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  langDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  langText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  repoStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
});
