import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatMessage } from '../../src/types';
import { ApiService } from '../../src/services/api.service';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

const ADMIN_SUGGESTIONS = [
  'Gere um relatório de alunos',
  'Analise o crescimento da plataforma',
  'Listar projetos com problemas',
  'Estatísticas de feedback',
  'Resumo mensal de atividades',
];

export default function AdminChatIA() {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Olá, Administrador! Sou o assistente IA administrativo do LTD Hub. Posso ajudar com análises avançadas, relatórios, gestão de usuários, insights do sistema e muito mais. O que você precisa?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);

    const { data, error } = await ApiService.sendChatMessage([...messages, userMsg], 'admin');

    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: error
        ? 'Não foi possível processar a solicitação. Verifique a conexão e tente novamente.'
        : data?.message || 'Desculpe, não consegui gerar uma resposta.',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, assistantMsg]);
    setLoading(false);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, loading]);

  const formatTime = (date: Date) => date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageRow, isUser && styles.messageRowUser]}>
        {!isUser && (
          <View style={styles.aiAvatar}>
            <Ionicons name="shield-checkmark" size={14} color={Colors.warning} />
          </View>
        )}
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
          <Text style={[styles.messageText, isUser && styles.userMessageText]}>{item.content}</Text>
          <Text style={[styles.messageTime, isUser && styles.userMessageTime]}>{formatTime(item.timestamp)}</Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {messages.length === 1 && (
        <View style={styles.suggestions}>
          <Text style={styles.suggestionsLabel}>Consultas rápidas:</Text>
          <View style={styles.suggestionsRow}>
            {ADMIN_SUGGESTIONS.map((s, i) => (
              <TouchableOpacity
                key={i}
                style={styles.suggestionChip}
                onPress={() => sendMessage(s)}
                activeOpacity={0.7}
              >
                <Text style={styles.suggestionText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      />

      {loading && (
        <View style={styles.typingIndicator}>
          <View style={styles.aiAvatar}>
            <Ionicons name="shield-checkmark" size={14} color={Colors.warning} />
          </View>
          <View style={styles.typingBubble}>
            <ActivityIndicator size="small" color={Colors.warning} />
            <Text style={styles.typingText}>Processando...</Text>
          </View>
        </View>
      )}

      <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder="Consulta administrativa..."
            placeholderTextColor={Colors.textMuted}
            multiline
            maxLength={2000}
          />
          <TouchableOpacity
            style={[styles.sendButton, (!input.trim() || loading) && styles.sendButtonDisabled]}
            onPress={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={[Colors.warning, '#d97706']}
              style={styles.sendGradient}
            >
              <Ionicons name="send" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  suggestions: { padding: Spacing.md, gap: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  suggestionsLabel: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  suggestionChip: { backgroundColor: Colors.surface, borderRadius: BorderRadius.full, paddingVertical: 6, paddingHorizontal: 12, borderWidth: 1, borderColor: Colors.border },
  suggestionText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  messageList: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.sm },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm, marginBottom: Spacing.sm },
  messageRowUser: { justifyContent: 'flex-end' },
  aiAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: `${Colors.warning}30`, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  bubble: { maxWidth: '80%', borderRadius: BorderRadius.lg, padding: Spacing.sm, paddingHorizontal: Spacing.md, gap: 4 },
  aiBubble: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderBottomLeftRadius: 4 },
  userBubble: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  messageText: { color: Colors.textPrimary, fontSize: FontSize.md, lineHeight: 22 },
  userMessageText: { color: '#fff' },
  messageTime: { color: Colors.textMuted, fontSize: FontSize.xs, alignSelf: 'flex-end' },
  userMessageTime: { color: 'rgba(255,255,255,0.6)' },
  typingIndicator: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderBottomLeftRadius: 4, padding: Spacing.sm, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  typingText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  inputContainer: { borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.surface, padding: Spacing.sm },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  textInput: { flex: 1, backgroundColor: Colors.background, borderRadius: BorderRadius.lg, borderWidth: 1.5, borderColor: Colors.border, color: Colors.textPrimary, fontSize: FontSize.md, paddingHorizontal: Spacing.md, paddingVertical: 10, maxHeight: 120 },
  sendButton: { borderRadius: 24, overflow: 'hidden' },
  sendButtonDisabled: { opacity: 0.4 },
  sendGradient: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
