import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { Notification } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Novo plano criado', message: 'Seu plano "Expansão Regional" foi criado com sucesso.', type: 'success', read: false, created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', title: 'Análise concluída', message: 'A simulação Monte Carlo do Plano StartUp 2024 foi concluída.', type: 'info', read: false, created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', title: 'Alerta de churn', message: 'A taxa de churn ultrapassou 5% no último período.', type: 'warning', read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '4', title: 'Sistema atualizado', message: 'O LTD Hub foi atualizado para a versão 2.1.0 com novos recursos.', type: 'info', read: true, created_at: new Date(Date.now() - 172800000).toISOString() },
];

const typeConfig: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string; variant: any }> = {
  success: { icon: 'checkmark-circle', color: Colors.success, variant: 'success' },
  info: { icon: 'information-circle', color: Colors.info, variant: 'info' },
  warning: { icon: 'warning', color: Colors.warning, variant: 'warning' },
  error: { icon: 'alert-circle', color: Colors.error, variant: 'error' },
};

export default function NotificacoesScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    const { data } = await ApiService.getNotifications();
    setNotifications(data || MOCK_NOTIFICATIONS);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const onRefresh = () => { setRefreshing(true); fetchNotifications(); };

  const markAsRead = async (id: string) => {
    await ApiService.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (hours < 1) return 'Agora há pouco';
    if (hours < 24) return `${hours}h atrás`;
    if (days === 1) return 'Ontem';
    return `${days} dias atrás`;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const renderItem = ({ item }: { item: Notification }) => {
    const config = typeConfig[item.type] || typeConfig.info;
    return (
      <TouchableOpacity
        onPress={() => !item.read && markAsRead(item.id)}
        activeOpacity={0.7}
      >
        <Card style={[styles.notificationCard, !item.read && styles.unreadCard]}>
          {!item.read && <View style={styles.unreadDot} />}
          <View style={[styles.iconWrap, { backgroundColor: `${config.color}20` }]}>
            <Ionicons name={config.icon} size={22} color={config.color} />
          </View>
          <View style={styles.notificationContent}>
            <View style={styles.notificationHeader}>
              <Text style={[styles.notificationTitle, !item.read && styles.unreadTitle]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.notificationTime}>{formatTime(item.created_at)}</Text>
            </View>
            <Text style={styles.notificationMessage} numberOfLines={2}>{item.message}</Text>
            <Badge label={item.type} variant={config.variant} size="sm" style={styles.typeBadge} />
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando notificações...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={notifications}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Notificações</Text>
              {unreadCount > 0 && (
                <Text style={styles.unreadCount}>{unreadCount} não lida{unreadCount > 1 ? 's' : ''}</Text>
              )}
            </View>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={markAllRead} style={styles.markAllButton}>
                <Ionicons name="checkmark-done-outline" size={16} color={Colors.primary} />
                <Text style={styles.markAllText}>Marcar todas</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title="Sem notificações"
            message="Você está em dia com tudo!"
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
    gap: Spacing.sm,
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
  unreadCount: {
    color: Colors.primary,
    fontSize: FontSize.sm,
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
  },
  markAllText: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    position: 'relative',
    overflow: 'hidden',
  },
  unreadCard: {
    borderColor: `${Colors.primary}40`,
    backgroundColor: `${Colors.primary}08`,
  },
  unreadDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notificationContent: {
    flex: 1,
    gap: 4,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  notificationTitle: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  unreadTitle: {
    color: Colors.textPrimary,
    fontWeight: FontWeight.semibold,
  },
  notificationTime: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    flexShrink: 0,
  },
  notificationMessage: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  typeBadge: {
    marginTop: 4,
  },
});
