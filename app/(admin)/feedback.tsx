import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { FeedbackItem } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Avatar } from '../../src/components/ui/Avatar';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_FEEDBACK: FeedbackItem[] = [
  { id: '1', user_name: 'João Silva', message: 'Plataforma incrível! Os recursos de analytics me ajudam muito a tomar decisões de negócio.', rating: 5, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '2', user_name: 'Maria Santos', message: 'Interface muito intuitiva. Adorei a calculadora de break-even, economizei horas de trabalho.', rating: 5, created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: '3', user_name: 'Pedro Costa', message: 'Boa plataforma, mas poderia ter mais gráficos interativos. No geral estou satisfeito.', rating: 4, created_at: new Date(Date.now() - 259200000).toISOString() },
  { id: '4', user_name: 'Ana Lima', message: 'O chat com IA é fantástico! Me ajuda muito a entender os dados e tomar decisões estratégicas.', rating: 5, created_at: new Date(Date.now() - 345600000).toISOString() },
  { id: '5', user_name: 'Carlos Oliveira', message: 'Algumas funcionalidades poderiam ser mais rápidas, mas o produto é muito bom.', rating: 3, created_at: new Date(Date.now() - 432000000).toISOString() },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={styles.starRow}>
      {Array.from({ length: 5 }, (_, i) => (
        <Ionicons
          key={i}
          name={i < rating ? 'star' : 'star-outline'}
          size={14}
          color={i < rating ? Colors.warning : Colors.textMuted}
        />
      ))}
    </View>
  );
}

export default function FeedbackScreen() {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFeedback = useCallback(async () => {
    const { data } = await ApiService.getFeedback();
    setFeedback(data || MOCK_FEEDBACK);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchFeedback(); }, [fetchFeedback]);

  const onRefresh = () => { setRefreshing(true); fetchFeedback(); };

  const avgRating = feedback.length > 0
    ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1)
    : '0.0';

  const ratingDist = [5, 4, 3, 2, 1].map(r => ({
    rating: r,
    count: feedback.filter(f => f.rating === r).length,
    pct: feedback.length > 0 ? (feedback.filter(f => f.rating === r).length / feedback.length) * 100 : 0,
  }));

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = Math.floor((Date.now() - date.getTime()) / 86400000);
    if (days === 0) return 'Hoje';
    if (days === 1) return 'Ontem';
    return `${days} dias atrás`;
  };

  const renderFeedback = ({ item }: { item: FeedbackItem }) => (
    <Card style={styles.feedbackCard}>
      <View style={styles.feedbackHeader}>
        <Avatar name={item.user_name} size={40} />
        <View style={styles.feedbackInfo}>
          <Text style={styles.userName}>{item.user_name}</Text>
          <Text style={styles.feedbackDate}>{formatDate(item.created_at)}</Text>
        </View>
        <StarRating rating={item.rating} />
      </View>
      <Text style={styles.feedbackMessage}>{item.message}</Text>
      <View style={styles.feedbackFooter}>
        <View style={[
          styles.ratingBadge,
          { backgroundColor: item.rating >= 4 ? Colors.successLight : item.rating === 3 ? Colors.warningLight : Colors.errorLight }
        ]}>
          <Ionicons
            name="star"
            size={12}
            color={item.rating >= 4 ? Colors.success : item.rating === 3 ? Colors.warning : Colors.error}
          />
          <Text style={[
            styles.ratingText,
            { color: item.rating >= 4 ? Colors.success : item.rating === 3 ? Colors.warning : Colors.error }
          ]}>
            {item.rating}/5
          </Text>
        </View>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando feedback...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={feedback}
        keyExtractor={item => item.id}
        renderItem={renderFeedback}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={styles.avgRating}>
                <Text style={styles.avgValue}>{avgRating}</Text>
                <StarRating rating={Math.round(parseFloat(avgRating))} />
                <Text style={styles.avgCount}>{feedback.length} avaliações</Text>
              </View>
              <View style={styles.distribution}>
                {ratingDist.map(({ rating, count, pct }) => (
                  <View key={rating} style={styles.distRow}>
                    <Text style={styles.distLabel}>{rating}</Text>
                    <Ionicons name="star" size={10} color={Colors.warning} />
                    <View style={styles.distBar}>
                      <View style={[styles.distFill, { width: `${pct}%`, backgroundColor: Colors.warning }]} />
                    </View>
                    <Text style={styles.distCount}>{count}</Text>
                  </View>
                ))}
              </View>
            </View>
          </Card>
        }
        ListEmptyComponent={<EmptyState icon="star-outline" title="Sem feedback" message="Nenhum feedback ainda" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  summaryCard: { gap: Spacing.md, marginBottom: Spacing.sm },
  summaryHeader: { flexDirection: 'row', gap: Spacing.lg },
  avgRating: { alignItems: 'center', gap: 4, minWidth: 80 },
  avgValue: { color: Colors.textPrimary, fontSize: 40, fontWeight: FontWeight.extrabold },
  avgCount: { color: Colors.textMuted, fontSize: FontSize.xs },
  distribution: { flex: 1, gap: 6 },
  distRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  distLabel: { color: Colors.textSecondary, fontSize: FontSize.sm, width: 10, textAlign: 'right' },
  distBar: { flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: 'hidden' },
  distFill: { height: '100%', borderRadius: 3 },
  distCount: { color: Colors.textMuted, fontSize: FontSize.xs, width: 16, textAlign: 'right' },
  starRow: { flexDirection: 'row', gap: 2 },
  feedbackCard: { gap: Spacing.sm },
  feedbackHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  feedbackInfo: { flex: 1 },
  userName: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  feedbackDate: { color: Colors.textMuted, fontSize: FontSize.xs },
  feedbackMessage: { color: Colors.textSecondary, fontSize: FontSize.md, lineHeight: 22, fontStyle: 'italic' },
  feedbackFooter: { flexDirection: 'row', justifyContent: 'flex-end' },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: BorderRadius.full, paddingVertical: 3, paddingHorizontal: 8 },
  ratingText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
});
