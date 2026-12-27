import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { Project } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_PROJECTS: Project[] = [
  { id: '1', name: 'Sistema de Gestão Escolar', description: 'Plataforma completa de gestão educacional', status: 'in_progress', student_id: '1', student_name: 'Ana Paula Silva', team_name: 'Equipe Alpha', github_url: 'https://github.com/ltd-estacio/escola-gestao', created_at: '2024-01-10T10:00:00Z', updated_at: '2024-03-15T14:00:00Z' },
  { id: '2', name: 'App Mobile de Delivery', description: 'Aplicativo React Native para entrega', status: 'completed', student_id: '2', student_name: 'Bruno Costa', team_name: 'Equipe Beta', created_at: '2023-09-01T08:00:00Z', updated_at: '2024-01-05T16:00:00Z' },
  { id: '3', name: 'API REST com Node.js', description: 'Backend completo com autenticação', status: 'pending', student_id: '3', student_name: 'Carla Mendes', created_at: '2024-03-01T12:00:00Z', updated_at: '2024-03-01T12:00:00Z' },
  { id: '4', name: 'Dashboard Analytics', description: 'Painel de análise de dados em tempo real', status: 'in_progress', student_id: '4', student_name: 'Diego Fernandes', team_name: 'Equipe Alpha', created_at: '2024-02-01T09:00:00Z', updated_at: '2024-03-10T11:00:00Z' },
];

const STATUS_MAP: Record<string, { label: string; variant: any; icon: keyof typeof Ionicons.glyphMap }> = {
  pending: { label: 'Pendente', variant: 'warning', icon: 'time-outline' },
  in_progress: { label: 'Em Andamento', variant: 'info', icon: 'play-circle-outline' },
  completed: { label: 'Concluído', variant: 'success', icon: 'checkmark-circle-outline' },
  rejected: { label: 'Rejeitado', variant: 'error', icon: 'close-circle-outline' },
};

export default function ProjetosAdminScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filtered, setFiltered] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchProjects = useCallback(async () => {
    const { data } = await ApiService.getAllProjects();
    const result = data || MOCK_PROJECTS;
    setProjects(result);
    setFiltered(result);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  useEffect(() => {
    let result = projects;
    if (search) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.student_name || '').toLowerCase().includes(search.toLowerCase())
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter(p => p.status === statusFilter);
    }
    setFiltered(result);
  }, [search, statusFilter, projects]);

  const onRefresh = () => { setRefreshing(true); fetchProjects(); };

  const handleStatusChange = (project: Project, newStatus: string) => {
    Alert.alert('Alterar Status', `Alterar "${project.name}" para "${STATUS_MAP[newStatus]?.label}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: async () => {
          await ApiService.updateProjectStatus(project.id, newStatus);
          setProjects(prev => prev.map(p => p.id === project.id ? { ...p, status: newStatus as any } : p));
        },
      },
    ]);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const renderProject = ({ item }: { item: Project }) => {
    const status = STATUS_MAP[item.status] || STATUS_MAP.pending;
    return (
      <Card style={styles.projectCard}>
        <View style={styles.projectHeader}>
          <View style={styles.projectIconWrap}>
            <Ionicons name="folder" size={20} color={Colors.primary} />
          </View>
          <View style={styles.projectInfo}>
            <Text style={styles.projectName} numberOfLines={1}>{item.name}</Text>
            <View style={styles.projectMeta}>
              {item.student_name && (
                <View style={styles.metaItem}>
                  <Ionicons name="person-outline" size={11} color={Colors.textMuted} />
                  <Text style={styles.metaText}>{item.student_name}</Text>
                </View>
              )}
              {item.team_name && (
                <View style={styles.metaItem}>
                  <Ionicons name="people-outline" size={11} color={Colors.textMuted} />
                  <Text style={styles.metaText}>{item.team_name}</Text>
                </View>
              )}
            </View>
          </View>
          <Badge label={status.label} variant={status.variant} size="sm" />
        </View>

        {item.description && (
          <Text style={styles.projectDesc} numberOfLines={2}>{item.description}</Text>
        )}

        <View style={styles.projectFooter}>
          <Text style={styles.dateText}>Atualizado {formatDate(item.updated_at)}</Text>
          {item.github_url && (
            <Ionicons name="logo-github" size={14} color={Colors.textMuted} />
          )}
        </View>

        {item.status === 'pending' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.approveBtn]}
              onPress={() => handleStatusChange(item, 'in_progress')}
            >
              <Ionicons name="play" size={14} color={Colors.success} />
              <Text style={[styles.actionBtnText, { color: Colors.success }]}>Iniciar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.rejectBtn]}
              onPress={() => handleStatusChange(item, 'rejected')}
            >
              <Ionicons name="close" size={14} color={Colors.error} />
              <Text style={[styles.actionBtnText, { color: Colors.error }]}>Rejeitar</Text>
            </TouchableOpacity>
          </View>
        )}
        {item.status === 'in_progress' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.completeBtn]}
              onPress={() => handleStatusChange(item, 'completed')}
            >
              <Ionicons name="checkmark" size={14} color={Colors.success} />
              <Text style={[styles.actionBtnText, { color: Colors.success }]}>Concluir</Text>
            </TouchableOpacity>
          </View>
        )}
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando projetos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderProject}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.searchBar}>
              <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar projetos..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>
            <View style={styles.filterRow}>
              {['all', 'pending', 'in_progress', 'completed', 'rejected'].map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterChip, statusFilter === f && styles.filterChipActive]}
                  onPress={() => setStatusFilter(f)}
                >
                  <Text style={[styles.filterText, statusFilter === f && styles.filterTextActive]}>
                    {f === 'all' ? 'Todos' : STATUS_MAP[f]?.label || f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.countText}>{filtered.length} projeto{filtered.length !== 1 ? 's' : ''}</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="folder-outline" title="Nenhum projeto" message="Nenhum projeto encontrado" />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  header: { gap: Spacing.sm, marginBottom: Spacing.sm },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, paddingVertical: 10, gap: Spacing.sm },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md },
  filterRow: { flexDirection: 'row', gap: Spacing.xs, flexWrap: 'wrap' },
  filterChip: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: BorderRadius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  filterChipActive: { backgroundColor: Colors.primaryGlow, borderColor: Colors.primary },
  filterText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  filterTextActive: { color: Colors.primaryLight, fontWeight: FontWeight.semibold },
  countText: { color: Colors.textMuted, fontSize: FontSize.sm },
  projectCard: { gap: Spacing.sm },
  projectHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  projectIconWrap: { width: 40, height: 40, borderRadius: BorderRadius.sm, backgroundColor: Colors.primaryGlow, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  projectInfo: { flex: 1, gap: 2 },
  projectName: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  projectMeta: { flexDirection: 'row', gap: Spacing.sm },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { color: Colors.textMuted, fontSize: FontSize.xs },
  projectDesc: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18 },
  projectFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateText: { color: Colors.textMuted, fontSize: FontSize.xs },
  actionRow: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: BorderRadius.md, borderWidth: 1 },
  approveBtn: { backgroundColor: Colors.successLight, borderColor: `${Colors.success}30` },
  rejectBtn: { backgroundColor: Colors.errorLight, borderColor: `${Colors.error}30` },
  completeBtn: { backgroundColor: Colors.successLight, borderColor: `${Colors.success}30` },
  actionBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
});
