import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { Task } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_TASKS: Task[] = [
  { id: '1', title: 'Revisar projetos pendentes', description: 'Analisar e aprovar/rejeitar os 3 projetos que aguardam revisão', status: 'todo', priority: 'high', created_at: new Date().toISOString(), due_date: new Date(Date.now() + 86400000).toISOString() },
  { id: '2', title: 'Atualizar documentação da API', description: 'Documentar os novos endpoints criados esta semana', status: 'in_progress', priority: 'medium', created_at: new Date().toISOString() },
  { id: '3', title: 'Responder mensagens de contato', description: 'Há 7 mensagens de contato não lidas aguardando resposta', status: 'todo', priority: 'high', created_at: new Date().toISOString() },
  { id: '4', title: 'Criar newsletter mensal', description: 'Redigir e enviar a newsletter de março para os usuários', status: 'in_progress', priority: 'low', created_at: new Date().toISOString() },
  { id: '5', title: 'Backup do banco de dados', description: 'Verificar e executar backup completo dos dados', status: 'done', priority: 'high', created_at: new Date().toISOString() },
  { id: '6', title: 'Onboarding novos alunos', description: 'Preparar materiais e links de acesso para os 5 novos alunos', status: 'done', priority: 'medium', created_at: new Date().toISOString() },
];

const COLUMNS: { id: Task['status']; label: string; color: string }[] = [
  { id: 'todo', label: 'A Fazer', color: Colors.textMuted },
  { id: 'in_progress', label: 'Em Andamento', color: Colors.info },
  { id: 'done', label: 'Concluído', color: Colors.success },
];

const PRIORITY_CONFIG = {
  high: { label: 'Alta', variant: 'error' as const, icon: 'arrow-up' as const },
  medium: { label: 'Média', variant: 'warning' as const, icon: 'remove' as const },
  low: { label: 'Baixa', variant: 'muted' as const, icon: 'arrow-down' as const },
};

export default function TarefasScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTasks = useCallback(async () => {
    const { data } = await ApiService.getTasks();
    setTasks(data || MOCK_TASKS);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const onRefresh = () => { setRefreshing(true); fetchTasks(); };

  const moveTask = async (task: Task, newStatus: Task['status']) => {
    await ApiService.updateTask(task.id, { status: newStatus });
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
  };

  const handleTaskOptions = (task: Task) => {
    const options = COLUMNS
      .filter(c => c.id !== task.status)
      .map(c => ({ text: `Mover para "${c.label}"`, onPress: () => moveTask(task, c.id) }));

    Alert.alert(task.title, undefined, [
      ...options,
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando tarefas...</Text>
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
      {/* Summary */}
      <View style={styles.summary}>
        {COLUMNS.map(col => {
          const count = tasks.filter(t => t.status === col.id).length;
          return (
            <View key={col.id} style={[styles.summaryItem, { borderTopColor: col.color }]}>
              <Text style={[styles.summaryCount, { color: col.color }]}>{count}</Text>
              <Text style={styles.summaryLabel}>{col.label}</Text>
            </View>
          );
        })}
      </View>

      {/* Kanban-style columns */}
      {COLUMNS.map(column => {
        const columnTasks = tasks.filter(t => t.status === column.id);
        return (
          <View key={column.id} style={styles.column}>
            <View style={[styles.columnHeader, { borderLeftColor: column.color }]}>
              <Text style={[styles.columnTitle, { color: column.color }]}>{column.label}</Text>
              <View style={[styles.columnCount, { backgroundColor: `${column.color}20` }]}>
                <Text style={[styles.columnCountText, { color: column.color }]}>{columnTasks.length}</Text>
              </View>
            </View>

            {columnTasks.length === 0 ? (
              <View style={styles.emptyColumn}>
                <Text style={styles.emptyColumnText}>Nenhuma tarefa</Text>
              </View>
            ) : (
              columnTasks.map(task => {
                const priority = PRIORITY_CONFIG[task.priority];
                return (
                  <TouchableOpacity key={task.id} onLongPress={() => handleTaskOptions(task)} activeOpacity={0.8}>
                    <Card style={[styles.taskCard, column.id === 'done' ? styles.taskDone : undefined]}>
                      <View style={styles.taskHeader}>
                        <TouchableOpacity
                          style={[styles.taskCheckbox, column.id === 'done' ? styles.taskCheckboxDone : undefined]}
                          onPress={() => moveTask(task, task.status === 'done' ? 'todo' : 'done')}
                        >
                          {column.id === 'done' && <Ionicons name="checkmark" size={12} color={Colors.success} />}
                        </TouchableOpacity>
                        <Text style={[styles.taskTitle, column.id === 'done' ? styles.taskTitleDone : undefined]} numberOfLines={2}>
                          {task.title}
                        </Text>
                      </View>
                      {task.description && (
                        <Text style={styles.taskDesc} numberOfLines={2}>{task.description}</Text>
                      )}
                      <View style={styles.taskFooter}>
                        <Badge label={priority.label} variant={priority.variant} size="sm" />
                        {task.due_date && (
                          <View style={styles.dueDate}>
                            <Ionicons name="calendar-outline" size={11} color={Colors.textMuted} />
                            <Text style={styles.dueDateText}>
                              {new Date(task.due_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                            </Text>
                          </View>
                        )}
                      </View>
                    </Card>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  summary: { flexDirection: 'row', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  summaryItem: { flex: 1, alignItems: 'center', padding: Spacing.md, borderTopWidth: 3, gap: 4 },
  summaryCount: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  summaryLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, textAlign: 'center' },
  column: { gap: Spacing.sm },
  columnHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingLeft: Spacing.sm, borderLeftWidth: 3 },
  columnTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, flex: 1 },
  columnCount: { borderRadius: BorderRadius.full, paddingVertical: 2, paddingHorizontal: 8 },
  columnCountText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  emptyColumn: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed', padding: Spacing.lg, alignItems: 'center' },
  emptyColumnText: { color: Colors.textMuted, fontSize: FontSize.sm },
  taskCard: { gap: Spacing.sm },
  taskDone: { opacity: 0.7 },
  taskHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  taskCheckbox: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 },
  taskCheckboxDone: { backgroundColor: Colors.successLight, borderColor: Colors.success },
  taskTitle: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.medium, lineHeight: 20 },
  taskTitleDone: { color: Colors.textMuted, textDecorationLine: 'line-through' },
  taskDesc: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18, marginLeft: 28 },
  taskFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginLeft: 28 },
  dueDate: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  dueDateText: { color: Colors.textMuted, fontSize: FontSize.xs },
});
