import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { Project } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_PROJECTS: Project[] = [
  {
    id: '1', name: 'Sistema de Gestão Escolar', description: 'Plataforma web para gestão de alunos, notas e frequência',
    status: 'in_progress', student_id: '1', team_name: 'Equipe Alpha',
    github_url: 'https://github.com/ltd-estacio/escola-gestao',
    created_at: '2024-01-10T10:00:00Z', updated_at: '2024-03-15T14:00:00Z',
  },
  {
    id: '2', name: 'App Mobile de Delivery', description: 'Aplicativo React Native para delivery de comida',
    status: 'completed', student_id: '1', team_name: 'Equipe Beta',
    github_url: 'https://github.com/ltd-estacio/delivery-app',
    created_at: '2023-09-01T08:00:00Z', updated_at: '2024-01-05T16:00:00Z',
  },
  {
    id: '3', name: 'API REST com Node.js', description: 'Backend RESTful com autenticação JWT e PostgreSQL',
    status: 'pending', student_id: '1',
    created_at: '2024-03-01T12:00:00Z', updated_at: '2024-03-01T12:00:00Z',
  },
];

const statusMap: Record<string, { label: string; variant: any; icon: keyof typeof Ionicons.glyphMap }> = {
  pending: { label: 'Pendente', variant: 'warning', icon: 'time-outline' },
  in_progress: { label: 'Em Andamento', variant: 'info', icon: 'play-circle-outline' },
  completed: { label: 'Concluído', variant: 'success', icon: 'checkmark-circle-outline' },
  rejected: { label: 'Rejeitado', variant: 'error', icon: 'close-circle-outline' },
};

export default function ProjetosScreen() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchProjects = useCallback(async () => {
    const { data } = await ApiService.getStudentProjects();
    setProjects(data || MOCK_PROJECTS);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const onRefresh = () => { setRefreshing(true); fetchProjects(); };

  const handleSubmit = async () => {
    if (!projectName.trim()) {
      Alert.alert('Erro', 'Informe o nome do projeto');
      return;
    }
    setCreating(true);
    const { data, error } = await ApiService.submitProject({
      name: projectName,
      description: projectDesc,
      github_url: githubUrl,
    });
    setCreating(false);
    if (error) {
      Alert.alert('Erro', error);
    } else {
      setShowModal(false);
      setProjectName('');
      setProjectDesc('');
      setGithubUrl('');
      fetchProjects();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const renderItem = ({ item }: { item: Project }) => {
    const status = statusMap[item.status] || statusMap.pending;
    return (
      <Card style={styles.projectCard}>
        <View style={styles.projectHeader}>
          <View style={styles.projectIconWrap}>
            <Ionicons name="folder" size={20} color={Colors.primary} />
          </View>
          <View style={styles.projectInfo}>
            <Text style={styles.projectName} numberOfLines={1}>{item.name}</Text>
            {item.team_name && <Text style={styles.teamName}>{item.team_name}</Text>}
          </View>
          <Badge label={status.label} variant={status.variant} size="sm" />
        </View>

        {item.description && (
          <Text style={styles.projectDesc} numberOfLines={2}>{item.description}</Text>
        )}

        <View style={styles.projectMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
            <Text style={styles.metaText}>{formatDate(item.updated_at)}</Text>
          </View>
          {item.github_url && (
            <View style={styles.metaItem}>
              <Ionicons name="logo-github" size={12} color={Colors.textMuted} />
              <Text style={styles.metaText} numberOfLines={1}>GitHub</Text>
            </View>
          )}
        </View>

        <View style={styles.statusBar}>
          <View style={[styles.statusIcon, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
            <Ionicons name={status.icon} size={14} color={getStatusColor(item.status)} />
          </View>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {status.label}
          </Text>
        </View>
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
        data={projects}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>{projects.length} Projetos</Text>
              <Text style={styles.headerSub}>Meus projetos no LTD</Text>
            </View>
            <Button
              label="Submeter"
              onPress={() => setShowModal(true)}
              size="sm"
              icon={<Ionicons name="add" size={16} color="#fff" />}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="folder-open-outline"
            title="Nenhum projeto"
            message="Submeta seu primeiro projeto para o laboratório"
            actionLabel="Submeter Projeto"
            onAction={() => setShowModal(true)}
          />
        }
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submeter Projeto</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalForm}>
              <Input
                label="Nome do Projeto"
                value={projectName}
                onChangeText={setProjectName}
                placeholder="Ex: Sistema de Gestão"
                leftIcon={<Ionicons name="folder-outline" size={18} color={Colors.textMuted} />}
              />
              <Input
                label="Descrição"
                value={projectDesc}
                onChangeText={setProjectDesc}
                placeholder="Descreva o projeto..."
                multiline
                style={{ minHeight: 70 }}
              />
              <Input
                label="URL do GitHub (opcional)"
                value={githubUrl}
                onChangeText={setGithubUrl}
                placeholder="https://github.com/user/repo"
                keyboardType="url"
                autoCapitalize="none"
                leftIcon={<Ionicons name="logo-github" size={18} color={Colors.textMuted} />}
              />
              <Button label="Submeter Projeto" onPress={handleSubmit} loading={creating} fullWidth />
              <Button label="Cancelar" onPress={() => setShowModal(false)} variant="ghost" fullWidth />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: Colors.warning,
    in_progress: Colors.info,
    completed: Colors.success,
    rejected: Colors.error,
  };
  return colors[status] || Colors.textMuted;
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  headerSub: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  projectCard: {
    gap: Spacing.sm,
  },
  projectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  projectIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  teamName: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  projectDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  projectMeta: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statusIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    borderTopWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  modalForm: {
    gap: Spacing.md,
  },
});
