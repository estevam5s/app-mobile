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
import { Client } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Avatar } from '../../src/components/ui/Avatar';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_CLIENTS: Client[] = [
  { id: '1', name: 'Empresa Alpha Ltda', email: 'contato@alpha.com.br', company: 'Alpha Corp', status: 'active', created_at: '2023-06-15T10:00:00Z' },
  { id: '2', name: 'Beta Solutions', email: 'hello@beta.io', company: 'Beta Solutions S.A.', status: 'active', created_at: '2023-08-20T09:00:00Z' },
  { id: '3', name: 'Gamma Ventures', email: 'admin@gamma.com', company: 'Gamma Ventures', status: 'inactive', created_at: '2022-12-01T08:00:00Z' },
  { id: '4', name: 'Delta Tech', email: 'info@deltatech.com.br', company: 'Delta Tech', status: 'active', created_at: '2024-01-10T11:00:00Z' },
  { id: '5', name: 'Epsilon Digital', email: 'oi@epsilon.digital', status: 'active', created_at: '2024-02-28T14:00:00Z' },
];

export default function ClientesScreen() {
  const [clients, setClients] = useState<Client[]>([]);
  const [filtered, setFiltered] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const fetchClients = useCallback(async () => {
    const { data } = await ApiService.getClients();
    const result = data || MOCK_CLIENTS;
    setClients(result);
    setFiltered(result);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  useEffect(() => {
    let result = clients;
    if (search) {
      result = result.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        (c.company || '').toLowerCase().includes(search.toLowerCase())
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter(c => c.status === statusFilter);
    }
    setFiltered(result);
  }, [search, statusFilter, clients]);

  const onRefresh = () => { setRefreshing(true); fetchClients(); };

  const activeCount = clients.filter(c => c.status === 'active').length;

  const renderClient = ({ item }: { item: Client }) => (
    <Card style={styles.clientCard}>
      <View style={styles.clientHeader}>
        <Avatar name={item.name} size={44} />
        <View style={styles.clientInfo}>
          <Text style={styles.clientName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.clientEmail} numberOfLines={1}>{item.email}</Text>
          {item.company && <Text style={styles.clientCompany} numberOfLines={1}>{item.company}</Text>}
        </View>
        <Badge label={item.status === 'active' ? 'Ativo' : 'Inativo'} variant={item.status === 'active' ? 'success' : 'muted'} size="sm" />
      </View>
      <View style={styles.clientActions}>
        <TouchableOpacity style={styles.clientAction}>
          <Ionicons name="eye-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.clientActionText}>Ver</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.clientAction}>
          <Ionicons name="mail-outline" size={16} color={Colors.info} />
          <Text style={[styles.clientActionText, { color: Colors.info }]}>Contatar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.clientAction}>
          <Ionicons name="create-outline" size={16} color={Colors.primary} />
          <Text style={[styles.clientActionText, { color: Colors.primary }]}>Editar</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando clientes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderClient}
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
                placeholder="Buscar clientes..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            {/* Filters */}
            <View style={styles.filterRow}>
              {(['all', 'active', 'inactive'] as const).map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterChip, statusFilter === f && styles.filterChipActive]}
                  onPress={() => setStatusFilter(f)}
                >
                  <Text style={[styles.filterText, statusFilter === f && styles.filterTextActive]}>
                    {f === 'all' ? 'Todos' : f === 'active' ? 'Ativos' : 'Inativos'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.countText}>
              {filtered.length} cliente{filtered.length !== 1 ? 's' : ''} • {activeCount} ativos
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="business-outline" title="Nenhum cliente" message="Nenhum cliente encontrado com esses filtros" />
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
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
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
  clientCard: {
    gap: Spacing.sm,
  },
  clientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  clientInfo: {
    flex: 1,
    gap: 2,
  },
  clientName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  clientEmail: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  clientCompany: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  clientActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  clientAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clientActionText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
});
