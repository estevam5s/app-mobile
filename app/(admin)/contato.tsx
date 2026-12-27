import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ApiService } from '../../src/services/api.service';
import { ContactMessage } from '../../src/types';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const MOCK_MESSAGES: ContactMessage[] = [
  { id: '1', name: 'Roberto Almeida', email: 'roberto@empresa.com', subject: 'Interesse em parceria', message: 'Gostaria de saber mais sobre possibilidades de parceria entre nossa empresa e o LTD. Desenvolvemos soluções similares e acreditamos que podemos colaborar.', read: false, created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', name: 'Fernanda Lima', email: 'fernanda@startup.io', subject: 'Dúvida sobre planos', message: 'Estou interessada na plataforma mas tenho algumas dúvidas sobre os planos disponíveis e preços. Podem me enviar mais informações?', read: false, created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', name: 'Carlos Machado', email: 'carlos@tech.com.br', subject: 'Suporte técnico', message: 'Estou tendo dificuldades para configurar a integração com o GitHub. Podem me ajudar?', read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '4', name: 'Juliana Rodrigues', email: 'juliana@academia.edu', subject: 'Uso acadêmico', message: 'Sou professora de computação e tenho interesse em usar a plataforma com meus alunos. Como funciona o acesso institucional?', read: true, created_at: new Date(Date.now() - 172800000).toISOString() },
];

export default function ContatoScreen() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const fetchMessages = useCallback(async () => {
    const { data } = await ApiService.getContactMessages();
    setMessages(data || MOCK_MESSAGES);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const onRefresh = () => { setRefreshing(true); fetchMessages(); };

  const markRead = async (id: string) => {
    await ApiService.markContactRead(id);
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: true } : m));
  };

  const handleOpen = (message: ContactMessage) => {
    setSelectedMessage(message);
    if (!message.read) markRead(message.id);
  };

  const unreadCount = messages.filter(m => !m.read).length;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (hours < 1) return 'Agora';
    if (hours < 24) return `${hours}h atrás`;
    if (days === 1) return 'Ontem';
    return `${days} dias`;
  };

  const renderMessage = ({ item }: { item: ContactMessage }) => (
    <TouchableOpacity onPress={() => handleOpen(item)} activeOpacity={0.7}>
      <Card style={[styles.messageCard, !item.read && styles.unreadCard]}>
        {!item.read && <View style={styles.unreadDot} />}
        <View style={styles.messageHeader}>
          <View style={styles.senderInfo}>
            <Text style={[styles.senderName, !item.read && styles.unreadName]}>{item.name}</Text>
            <Text style={styles.senderEmail}>{item.email}</Text>
          </View>
          <View style={styles.messageRight}>
            <Text style={styles.messageTime}>{formatTime(item.created_at)}</Text>
            {!item.read && <Badge label="Novo" variant="primary" size="sm" />}
          </View>
        </View>
        <Text style={[styles.messageSubject, !item.read && styles.unreadSubject]}>{item.subject}</Text>
        <Text style={styles.messagePreview} numberOfLines={2}>{item.message}</Text>
      </Card>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Carregando mensagens...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Mensagens de Contato</Text>
            <Text style={styles.headerSub}>
              {messages.length} mensagens • {unreadCount} não lidas
            </Text>
          </View>
        }
        ListEmptyComponent={<EmptyState icon="mail-outline" title="Sem mensagens" message="Nenhuma mensagem de contato recebida" />}
      />

      <Modal visible={!!selectedMessage} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedMessage && (
              <>
                <View style={styles.modalHeader}>
                  <View style={styles.modalTitleSection}>
                    <Text style={styles.modalTitle} numberOfLines={2}>{selectedMessage.subject}</Text>
                    <Text style={styles.modalSender}>{selectedMessage.name} • {selectedMessage.email}</Text>
                    <Text style={styles.modalTime}>{formatTime(selectedMessage.created_at)}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedMessage(null)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                <View style={styles.modalDivider} />
                <Text style={styles.modalMessage}>{selectedMessage.message}</Text>
                <View style={styles.modalActions}>
                  <Button
                    label="Responder"
                    onPress={() => setSelectedMessage(null)}
                    icon={<Ionicons name="mail-outline" size={16} color="#fff" />}
                    fullWidth
                  />
                  <Button
                    label="Fechar"
                    onPress={() => setSelectedMessage(null)}
                    variant="ghost"
                    fullWidth
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xxl },
  header: { marginBottom: Spacing.sm },
  headerTitle: { color: Colors.textPrimary, fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  headerSub: { color: Colors.textSecondary, fontSize: FontSize.sm },
  messageCard: { gap: Spacing.xs, position: 'relative', overflow: 'hidden' },
  unreadCard: { borderColor: `${Colors.primary}40`, backgroundColor: `${Colors.primary}06` },
  unreadDot: { position: 'absolute', top: 14, right: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  messageHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: Spacing.sm },
  senderInfo: { flex: 1 },
  senderName: { color: Colors.textSecondary, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  unreadName: { color: Colors.textPrimary, fontWeight: FontWeight.semibold },
  senderEmail: { color: Colors.textMuted, fontSize: FontSize.xs },
  messageRight: { alignItems: 'flex-end', gap: 4 },
  messageTime: { color: Colors.textMuted, fontSize: FontSize.xs },
  messageSubject: { color: Colors.textSecondary, fontSize: FontSize.md },
  unreadSubject: { color: Colors.textPrimary, fontWeight: FontWeight.semibold },
  messagePreview: { color: Colors.textMuted, fontSize: FontSize.sm, lineHeight: 18 },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, borderTopWidth: 1, borderColor: Colors.border, padding: Spacing.lg, gap: Spacing.md, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  modalTitleSection: { flex: 1, gap: 2 },
  modalTitle: { color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  modalSender: { color: Colors.primary, fontSize: FontSize.sm },
  modalTime: { color: Colors.textMuted, fontSize: FontSize.xs },
  modalDivider: { height: 1, backgroundColor: Colors.border },
  modalMessage: { color: Colors.textPrimary, fontSize: FontSize.md, lineHeight: 24, flex: 1 },
  modalActions: { gap: Spacing.sm },
});
