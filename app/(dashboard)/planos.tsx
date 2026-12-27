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
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { BusinessPlan } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Input } from '../../src/components/ui/Input';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_PLANS: BusinessPlan[] = [
  { id: '1', name: 'Plano StartUp 2024', description: 'Plano de negócios para startup de tecnologia com foco em SaaS', status: 'active', user_id: '1', created_at: '2024-01-15T10:00:00Z', updated_at: '2024-03-01T14:30:00Z' },
  { id: '2', name: 'Expansão Regional', description: 'Estratégia de expansão para novas regiões do Brasil', status: 'draft', user_id: '1', created_at: '2024-02-10T09:00:00Z', updated_at: '2024-02-20T11:00:00Z' },
  { id: '3', name: 'Produto Digital v2', description: 'Nova versão do produto com features premium', status: 'archived', user_id: '1', created_at: '2023-11-05T08:00:00Z', updated_at: '2024-01-01T00:00:00Z' },
];

const statusMap: Record<string, { label: string; variant: any }> = {
  active: { label: 'Ativo', variant: 'success' },
  draft: { label: 'Rascunho', variant: 'warning' },
  archived: { label: 'Arquivado', variant: 'muted' },
};

export default function PlanosScreen() {
  const [plans, setPlans] = useState<BusinessPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanDesc, setNewPlanDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchPlans = useCallback(async () => {
    const { data, error } = await ApiService.getPlans();
    setPlans(data || MOCK_PLANS);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  const onRefresh = () => { setRefreshing(true); fetchPlans(); };

  const handleCreate = async () => {
    if (!newPlanName.trim()) {
      Alert.alert('Erro', 'Informe o nome do plano');
      return;
    }
    setCreating(true);
    const { data, error } = await ApiService.createPlan({ name: newPlanName, description: newPlanDesc, status: 'draft' });
    setCreating(false);
    if (error) {
      Alert.alert('Erro', error);
    } else {
      setShowModal(false);
      setNewPlanName('');
      setNewPlanDesc('');
      fetchPlans();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  };

  const renderItem = ({ item }: { item: BusinessPlan }) => {
    const status = statusMap[item.status] || statusMap.draft;
    return (
      <Card style={styles.planCard}>
        <View style={styles.planHeader}>
          <View style={styles.planIconWrap}>
            <Ionicons name="document-text" size={20} color={Colors.primary} />
          </View>
          <View style={styles.planInfo}>
            <Text style={styles.planName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.planDate}>Atualizado em {formatDate(item.updated_at)}</Text>
          </View>
          <Badge label={status.label} variant={status.variant} size="sm" />
        </View>
        {item.description && (
          <Text style={styles.planDesc} numberOfLines={2}>{item.description}</Text>
        )}
        <View style={styles.planActions}>
          <TouchableOpacity style={styles.planAction}>
            <Ionicons name="eye-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.planActionText}>Ver</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.planAction}>
            <Ionicons name="create-outline" size={16} color={Colors.primary} />
            <Text style={[styles.planActionText, { color: Colors.primary }]}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.planAction}>
            <Ionicons name="share-outline" size={16} color={Colors.info} />
            <Text style={[styles.planActionText, { color: Colors.info }]}>Exportar</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando planos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={plans}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>{plans.length} {plans.length === 1 ? 'Plano' : 'Planos'}</Text>
              <Text style={styles.headerSub}>Seus planos de negócios</Text>
            </View>
            <Button
              label="Novo Plano"
              onPress={() => setShowModal(true)}
              size="sm"
              icon={<Ionicons name="add" size={16} color="#fff" />}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="Nenhum plano encontrado"
            message="Crie seu primeiro plano de negócios"
            actionLabel="Criar Plano"
            onAction={() => setShowModal(true)}
          />
        }
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Plano</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalForm}>
              <Input
                label="Nome do Plano"
                value={newPlanName}
                onChangeText={setNewPlanName}
                placeholder="Ex: Plano de Expansão 2024"
                leftIcon={<Ionicons name="document-text-outline" size={18} color={Colors.textMuted} />}
              />
              <Input
                label="Descrição"
                value={newPlanDesc}
                onChangeText={setNewPlanDesc}
                placeholder="Descreva brevemente o plano..."
                multiline
                style={{ minHeight: 80 }}
              />
              <Button label="Criar Plano" onPress={handleCreate} loading={creating} fullWidth />
              <Button label="Cancelar" onPress={() => setShowModal(false)} variant="ghost" fullWidth />
            </View>
          </View>
        </View>
      </Modal>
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
  planCard: {
    gap: Spacing.sm,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  planIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  planDate: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  planDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  planActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  planAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  planActionText: {
    color: Colors.textSecondary,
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
