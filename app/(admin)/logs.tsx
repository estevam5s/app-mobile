import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { ActivityLog } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_LOGS: ActivityLog[] = [
  { id: '1', action: 'LOGIN', user_name: 'Admin', resource: 'Sistema', created_at: new Date(Date.now() - 300000).toISOString() },
  { id: '2', action: 'STUDENT_APPROVED', user_name: 'Admin', resource: 'Ana Paula Silva', created_at: new Date(Date.now() - 600000).toISOString() },
  { id: '3', action: 'PROJECT_STATUS_CHANGED', user_name: 'Admin', resource: 'Sistema de Gestão Escolar', created_at: new Date(Date.now() - 1200000).toISOString() },
  { id: '4', action: 'BLOG_POST_PUBLISHED', user_name: 'Admin', resource: 'Introdução ao React Native', created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '5', action: 'CONTACT_READ', user_name: 'Admin', resource: 'Roberto Almeida', created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '6', action: 'TASK_COMPLETED', user_name: 'Admin', resource: 'Backup do banco de dados', created_at: new Date(Date.now() - 14400000).toISOString() },
  { id: '7', action: 'USER_CREATED', user_name: 'Sistema', resource: 'Novo Usuário #42', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '8', action: 'LOGIN', user_name: 'João Dashboard', resource: 'Sistema', created_at: new Date(Date.now() - 172800000).toISOString() },
];

const ACTION_CONFIG: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string; label: string }> = {
  LOGIN: { icon: 'log-in-outline', color: Colors.success, label: 'Login' },
  LOGOUT: { icon: 'log-out-outline', color: Colors.textMuted, label: 'Logout' },
  STUDENT_APPROVED: { icon: 'person-add-outline', color: Colors.success, label: 'Aluno aprovado' },
  STUDENT_REJECTED: { icon: 'person-remove-outline', color: Colors.error, label: 'Aluno rejeitado' },
  PROJECT_STATUS_CHANGED: { icon: 'folder-open-outline', color: Colors.info, label: 'Projeto atualizado' },
  BLOG_POST_PUBLISHED: { icon: 'newspaper-outline', color: Colors.primary, label: 'Post publicado' },
  CONTACT_READ: { icon: 'mail-open-outline', color: Colors.warning, label: 'Contato lido' },
  TASK_COMPLETED: { icon: 'checkmark-circle-outline', color: Colors.success, label: 'Tarefa concluída' },
  USER_CREATED: { icon: 'person-circle-outline', color: Colors.info, label: 'Usuário criado' },
  DEFAULT: { icon: 'ellipsis-horizontal-outline', color: Colors.textMuted, label: 'Ação' },
};

export default function LogsScreen() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [filtered, setFiltered] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const fetchLogs = useCallback(async () => {
    const { data } = await ApiService.getActivityLogs();
    const result = data || MOCK_LOGS;
    setLogs(result);
    setFiltered(result);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  useEffect(() => {
    if (!search) { setFiltered(logs); return; }
    setFiltered(logs.filter(l =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.user_name.toLowerCase().includes(search.toLowerCase()) ||
      l.resource.toLowerCase().includes(search.toLowerCase())
    ));
  }, [search, logs]);

  const onRefresh = () => { setRefreshing(true); fetchLogs(); };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'Agora';
    if (mins < 60) return `${mins}min atrás`;
    if (hours < 24) return `${hours}h atrás`;
    if (days === 1) return 'Ontem';
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const renderLog = ({ item, index }: { item: ActivityLog; index: number }) => {
    const config = ACTION_CONFIG[item.action] || ACTION_CONFIG.DEFAULT;
    const isFirst = index === 0;
    const showDateHeader = isFirst || formatTime(filtered[index - 1]?.created_at) !== formatTime(item.created_at);

    return (
      <View>
        <View style={styles.logItem}>
          {/* Timeline line */}
          <View style={styles.timelineContainer}>
            <View style={[styles.timelineDot, { backgroundColor: config.color }]} />
            {index < filtered.length - 1 && <View style={styles.timelineLine} />}
          </View>

          <View style={styles.logContent}>
            <View style={[styles.logIcon, { backgroundColor: `${config.color}20` }]}>
              <Ionicons name={config.icon} size={16} color={config.color} />
            </View>
            <View style={styles.logInfo}>
              <Text style={styles.logAction}>{config.label}</Text>
              <View style={styles.logMeta}>
                <Text style={styles.logUser}>{item.user_name}</Text>
                {item.resource !== 'Sistema' && (
                  <>
                    <Text style={styles.logSeparator}>•</Text>
                    <Text style={styles.logResource} numberOfLines={1}>{item.resource}</Text>
                  </>
                )}
              </View>
            </View>
            <Text style={styles.logTime}>{formatTime(item.created_at)}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando logs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderLog}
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
                placeholder="Buscar nos logs..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{logs.length}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: Colors.success }]}>
                  {logs.filter(l => l.action === 'LOGIN').length}
                </Text>
                <Text style={styles.statLabel}>Logins</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: Colors.info }]}>
                  {logs.filter(l => l.action.includes('PROJECT')).length}
                </Text>
                <Text style={styles.statLabel}>Projetos</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: Colors.primary }]}>
                  {logs.filter(l => l.action.includes('STUDENT')).length}
                </Text>
                <Text style={styles.statLabel}>Alunos</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={<EmptyState icon="list-outline" title="Sem logs" message="Nenhuma atividade registrada" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  header: { gap: Spacing.sm, marginBottom: Spacing.md },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, paddingVertical: 10, gap: Spacing.sm },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md },
  statsRow: { flexDirection: 'row', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  statLabel: { color: Colors.textSecondary, fontSize: FontSize.xs },
  logItem: { flexDirection: 'row', gap: Spacing.sm, marginBottom: 2 },
  timelineContainer: { width: 20, alignItems: 'center', paddingTop: 2 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, zIndex: 1 },
  timelineLine: { flex: 1, width: 2, backgroundColor: Colors.border, marginTop: 2 },
  logContent: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.sm, marginBottom: Spacing.xs },
  logIcon: { width: 32, height: 32, borderRadius: BorderRadius.sm, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  logInfo: { flex: 1 },
  logAction: { color: Colors.textPrimary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  logMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  logUser: { color: Colors.primary, fontSize: FontSize.xs },
  logSeparator: { color: Colors.textMuted, fontSize: FontSize.xs },
  logResource: { flex: 1, color: Colors.textMuted, fontSize: FontSize.xs },
  logTime: { color: Colors.textMuted, fontSize: FontSize.xs, flexShrink: 0 },
});
