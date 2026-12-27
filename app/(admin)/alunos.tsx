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
import { StudentProfile } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Avatar } from '../../src/components/ui/Avatar';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_STUDENTS: StudentProfile[] = [
  { id: '1', name: 'Ana Paula Silva', email: 'ana@email.com', api_key: 'key1', github_username: 'anapaula', team_name: 'Equipe Alpha', status: 'active', created_at: '2024-01-15T10:00:00Z' },
  { id: '2', name: 'Bruno Costa', email: 'bruno@email.com', api_key: 'key2', github_username: 'brunocosta', team_name: 'Equipe Beta', status: 'active', created_at: '2024-01-20T09:00:00Z' },
  { id: '3', name: 'Carla Mendes', email: 'carla@email.com', api_key: 'key3', status: 'pending', created_at: '2024-03-10T11:00:00Z' },
  { id: '4', name: 'Diego Fernandes', email: 'diego@email.com', api_key: 'key4', github_username: 'diegof', team_name: 'Equipe Alpha', status: 'active', created_at: '2024-02-05T08:00:00Z' },
  { id: '5', name: 'Elena Santos', email: 'elena@email.com', api_key: 'key5', status: 'inactive', created_at: '2023-12-01T14:00:00Z' },
];

export default function AlunosAdminScreen() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [filtered, setFiltered] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'inactive'>('all');

  const fetchStudents = useCallback(async () => {
    const { data } = await ApiService.getAllStudents();
    const result = data || MOCK_STUDENTS;
    setStudents(result);
    setFiltered(result);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  useEffect(() => {
    let result = students;
    if (search) {
      result = result.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter(s => s.status === statusFilter);
    }
    setFiltered(result);
  }, [search, statusFilter, students]);

  const onRefresh = () => { setRefreshing(true); fetchStudents(); };

  const handleStatusChange = (student: StudentProfile, newStatus: string) => {
    Alert.alert(
      'Alterar Status',
      `Deseja alterar o status de ${student.name} para "${newStatus}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            const { error } = await ApiService.updateStudentStatus(student.id, newStatus);
            if (!error) {
              setStudents(prev =>
                prev.map(s => s.id === student.id ? { ...s, status: newStatus as any } : s)
              );
            }
          },
        },
      ]
    );
  };

  const pendingCount = students.filter(s => s.status === 'pending').length;

  const renderStudent = ({ item }: { item: StudentProfile }) => {
    const statusVariant = { active: 'success', inactive: 'muted', pending: 'warning' }[item.status] as any;
    const statusLabel = { active: 'Ativo', inactive: 'Inativo', pending: 'Pendente' }[item.status];

    return (
      <Card style={[styles.studentCard, item.status === 'pending' ? styles.pendingCard : undefined]}>
        <View style={styles.studentHeader}>
          <Avatar name={item.name} size={44} />
          <View style={styles.studentInfo}>
            <Text style={styles.studentName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.studentEmail} numberOfLines={1}>{item.email}</Text>
            {item.team_name && <Text style={styles.studentTeam}>{item.team_name}</Text>}
          </View>
          <Badge label={statusLabel} variant={statusVariant} size="sm" />
        </View>

        {item.github_username && (
          <View style={styles.githubRow}>
            <Ionicons name="logo-github" size={14} color={Colors.textMuted} />
            <Text style={styles.githubText}>@{item.github_username}</Text>
          </View>
        )}

        {item.status === 'pending' && (
          <View style={styles.pendingActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={() => handleStatusChange(item, 'active')}
            >
              <Ionicons name="checkmark" size={16} color={Colors.success} />
              <Text style={[styles.actionButtonText, { color: Colors.success }]}>Aprovar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => handleStatusChange(item, 'inactive')}
            >
              <Ionicons name="close" size={16} color={Colors.error} />
              <Text style={[styles.actionButtonText, { color: Colors.error }]}>Rejeitar</Text>
            </TouchableOpacity>
          </View>
        )}

        {item.status !== 'pending' && (
          <View style={styles.studentActions}>
            <TouchableOpacity style={styles.studentAction}>
              <Ionicons name="eye-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.studentActionText}>Ver</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.studentAction}>
              <Ionicons name="create-outline" size={16} color={Colors.primary} />
              <Text style={[styles.studentActionText, { color: Colors.primary }]}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.studentAction}
              onPress={() => handleStatusChange(item, item.status === 'active' ? 'inactive' : 'active')}
            >
              <Ionicons
                name={item.status === 'active' ? 'pause-circle-outline' : 'play-circle-outline'}
                size={16}
                color={item.status === 'active' ? Colors.warning : Colors.success}
              />
              <Text style={[styles.studentActionText, { color: item.status === 'active' ? Colors.warning : Colors.success }]}>
                {item.status === 'active' ? 'Desativar' : 'Ativar'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando alunos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderStudent}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            {pendingCount > 0 && (
              <View style={styles.pendingAlert}>
                <Ionicons name="time-outline" size={16} color={Colors.warning} />
                <Text style={styles.pendingAlertText}>{pendingCount} aluno{pendingCount > 1 ? 's' : ''} aguardando aprovação</Text>
              </View>
            )}
            <View style={styles.searchBar}>
              <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar alunos..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>
            <View style={styles.filterRow}>
              {(['all', 'active', 'pending', 'inactive'] as const).map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterChip, statusFilter === f ? styles.filterChipActive : undefined]}
                  onPress={() => setStatusFilter(f)}
                >
                  <Text style={[styles.filterText, statusFilter === f ? styles.filterTextActive : undefined]}>
                    {f === 'all' ? 'Todos' : f === 'active' ? 'Ativos' : f === 'pending' ? 'Pendentes' : 'Inativos'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.countText}>{filtered.length} aluno{filtered.length !== 1 ? 's' : ''}</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="school-outline" title="Nenhum aluno" message="Nenhum aluno encontrado" />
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
  pendingAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: `${Colors.warning}30`,
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  pendingAlertText: {
    color: Colors.warning,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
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
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primaryGlow,
    borderColor: Colors.primary,
  },
  filterText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  filterTextActive: {
    color: Colors.primaryLight,
    fontWeight: FontWeight.semibold,
  },
  countText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  studentCard: {
    gap: Spacing.sm,
  },
  pendingCard: {
    borderColor: `${Colors.warning}40`,
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  studentInfo: {
    flex: 1,
    gap: 2,
  },
  studentName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  studentEmail: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  studentTeam: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  githubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  githubText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  pendingActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  approveButton: {
    backgroundColor: Colors.successLight,
    borderColor: `${Colors.success}30`,
  },
  rejectButton: {
    backgroundColor: Colors.errorLight,
    borderColor: `${Colors.error}30`,
  },
  actionButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  studentActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  studentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  studentActionText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
});
