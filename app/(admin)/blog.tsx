import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { BlogPost } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_POSTS: BlogPost[] = [
  { id: '1', title: 'Introdução ao React Native com Expo', content: 'Aprenda a criar aplicativos móveis com React Native e Expo...', status: 'published', author_id: '1', author_name: 'Admin LTD', created_at: '2024-02-15T10:00:00Z', updated_at: '2024-02-15T10:00:00Z' },
  { id: '2', title: 'Clean Architecture em Node.js', content: 'Como organizar seu projeto Node.js seguindo os princípios da Clean Architecture...', status: 'published', author_id: '1', author_name: 'Admin LTD', created_at: '2024-02-28T14:00:00Z', updated_at: '2024-02-28T14:00:00Z' },
  { id: '3', title: 'Supabase: Backend as a Service', content: 'Descubra como o Supabase pode acelerar o desenvolvimento do seu backend...', status: 'draft', author_id: '1', author_name: 'Admin LTD', created_at: '2024-03-10T09:00:00Z', updated_at: '2024-03-10T09:00:00Z' },
  { id: '4', title: 'TypeScript avançado para React', content: 'Tipagem avançada, generics e patterns para projetos React em produção...', status: 'draft', author_id: '1', author_name: 'Admin LTD', created_at: '2024-03-15T11:00:00Z', updated_at: '2024-03-15T11:00:00Z' },
];

export default function BlogScreen() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  const fetchPosts = useCallback(async () => {
    const { data } = await ApiService.getBlogPosts();
    setPosts(data || MOCK_POSTS);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const onRefresh = () => { setRefreshing(true); fetchPosts(); };

  const handleCreate = async () => {
    if (!newTitle.trim()) { Alert.alert('Erro', 'Informe o título'); return; }
    setCreating(true);
    const { data, error } = await ApiService.createBlogPost({ title: newTitle, content: newContent, status: 'draft' });
    setCreating(false);
    if (error) { Alert.alert('Erro', error); return; }
    setShowModal(false);
    setNewTitle('');
    setNewContent('');
    fetchPosts();
  };

  const filtered = filter === 'all' ? posts : posts.filter(p => p.status === filter);
  const publishedCount = posts.filter(p => p.status === 'published').length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const renderPost = ({ item }: { item: BlogPost }) => (
    <Card style={styles.postCard}>
      <View style={styles.postHeader}>
        <View style={styles.postIconWrap}>
          <Ionicons name="newspaper" size={20} color={Colors.info} />
        </View>
        <View style={styles.postInfo}>
          <Text style={styles.postTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.postMeta}>{item.author_name} • {formatDate(item.created_at)}</Text>
        </View>
        <Badge label={item.status === 'published' ? 'Publicado' : 'Rascunho'} variant={item.status === 'published' ? 'success' : 'warning'} size="sm" />
      </View>
      <Text style={styles.postExcerpt} numberOfLines={2}>{item.content}</Text>
      <View style={styles.postActions}>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="eye-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.postActionText}>Ver</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="create-outline" size={16} color={Colors.primary} />
          <Text style={[styles.postActionText, { color: Colors.primary }]}>Editar</Text>
        </TouchableOpacity>
        {item.status === 'draft' && (
          <TouchableOpacity style={styles.postAction}>
            <Ionicons name="send-outline" size={16} color={Colors.success} />
            <Text style={[styles.postActionText, { color: Colors.success }]}>Publicar</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
          <Text style={[styles.postActionText, { color: Colors.error }]}>Deletar</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando posts...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderPost}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.headerTitle}>{posts.length} Posts</Text>
                <Text style={styles.headerSub}>{publishedCount} publicados</Text>
              </View>
              <Button label="Novo Post" onPress={() => setShowModal(true)} size="sm" icon={<Ionicons name="add" size={16} color="#fff" />} />
            </View>
            <View style={styles.filterRow}>
              {(['all', 'published', 'draft'] as const).map(f => (
                <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
                  <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                    {f === 'all' ? 'Todos' : f === 'published' ? 'Publicados' : 'Rascunhos'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={<EmptyState icon="newspaper-outline" title="Nenhum post" message="Crie seu primeiro post" actionLabel="Novo Post" onAction={() => setShowModal(true)} />}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Post</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalForm}>
              <Input label="Título" value={newTitle} onChangeText={setNewTitle} placeholder="Título do post..." leftIcon={<Ionicons name="create-outline" size={18} color={Colors.textMuted} />} />
              <Input label="Conteúdo" value={newContent} onChangeText={setNewContent} placeholder="Conteúdo do post..." multiline style={{ minHeight: 100 }} />
              <Button label="Salvar Rascunho" onPress={handleCreate} loading={creating} fullWidth />
              <Button label="Cancelar" onPress={() => setShowModal(false)} variant="ghost" fullWidth />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xxl },
  header: { gap: Spacing.sm, marginBottom: Spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  headerSub: { color: Colors.textSecondary, fontSize: FontSize.sm },
  filterRow: { flexDirection: 'row', gap: Spacing.xs },
  filterChip: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: BorderRadius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  filterChipActive: { backgroundColor: Colors.primaryGlow, borderColor: Colors.primary },
  filterText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  filterTextActive: { color: Colors.primaryLight, fontWeight: FontWeight.semibold },
  postCard: { gap: Spacing.sm },
  postHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  postIconWrap: { width: 40, height: 40, borderRadius: BorderRadius.sm, backgroundColor: `${Colors.info}20`, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border, flexShrink: 0 },
  postInfo: { flex: 1, gap: 2 },
  postTitle: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
  postMeta: { color: Colors.textMuted, fontSize: FontSize.xs },
  postExcerpt: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 18 },
  postActions: { flexDirection: 'row', gap: Spacing.md, paddingTop: Spacing.xs, borderTopWidth: 1, borderTopColor: Colors.border, flexWrap: 'wrap' },
  postAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  postActionText: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, borderTopWidth: 1, borderColor: Colors.border, padding: Spacing.lg, gap: Spacing.md },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  modalForm: { gap: Spacing.md },
});
