import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../src/hooks/useAuth';
import { Avatar } from '../../src/components/ui/Avatar';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

export default function AlunosPerfilScreen() {
  const { student, signOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert('Sair', 'Deseja realmente sair do LTD Hub?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: signOut },
    ]);
  };

  const memberSince = student?.created_at
    ? new Date(student.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : 'Janeiro 2024';

  const statusVariant = {
    active: 'success',
    inactive: 'error',
    pending: 'warning',
  }[student?.status || 'pending'] as any;

  const statusLabel = {
    active: 'Ativo',
    inactive: 'Inativo',
    pending: 'Pendente',
  }[student?.status || 'pending'];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Profile Banner */}
      <LinearGradient
        colors={[`${Colors.success}25`, `${Colors.primary}15`, 'transparent']}
        style={styles.banner}
      >
        <Avatar name={student?.name || 'Aluno'} size={80} />
        <View style={styles.bannerText}>
          <Text style={styles.studentName}>{student?.name || 'Nome do Aluno'}</Text>
          <Text style={styles.studentEmail}>{student?.email || 'email@exemplo.com'}</Text>
          <View style={styles.bannerBadges}>
            <Badge label="Aluno LTD" variant="success" size="sm" />
            <Badge label={statusLabel} variant={statusVariant} size="sm" />
          </View>
        </View>
      </LinearGradient>

      {/* Info */}
      <Card style={styles.infoCard}>
        <Text style={styles.cardTitle}>Informações do Aluno</Text>
        {[
          { icon: 'person-outline', label: 'Nome', value: student?.name || '—' },
          { icon: 'mail-outline', label: 'E-mail', value: student?.email || '—' },
          { icon: 'people-outline', label: 'Equipe', value: student?.team_name || 'Sem equipe' },
          { icon: 'calendar-outline', label: 'Membro desde', value: memberSince },
          { icon: 'shield-checkmark-outline', label: 'Status', value: statusLabel },
        ].map((item, index) => (
          <View key={item.label}>
            {index > 0 && <View style={styles.divider} />}
            <View style={styles.infoRow}>
              <Ionicons name={item.icon as any} size={18} color={Colors.textMuted} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
              </View>
            </View>
          </View>
        ))}
      </Card>

      {/* GitHub */}
      {student?.github_username && (
        <Card style={styles.githubCard}>
          <View style={styles.githubHeader}>
            <View style={styles.githubIconWrap}>
              <Ionicons name="logo-github" size={22} color={Colors.textPrimary} />
            </View>
            <View style={styles.githubInfo}>
              <Text style={styles.cardTitle}>GitHub</Text>
              <Text style={styles.githubUsername}>@{student.github_username}</Text>
            </View>
            <TouchableOpacity
              style={styles.githubButton}
              onPress={() => Linking.openURL(`https://github.com/${student.github_username}`)}
            >
              <Ionicons name="open-outline" size={18} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        </Card>
      )}

      {/* API Key */}
      <Card style={styles.apiCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="key" size={18} color={Colors.warning} />
            <Text style={styles.cardTitle}>Sua Chave API</Text>
          </View>
          <Badge label="Ativa" variant="success" size="sm" />
        </View>
        <Text style={styles.apiDesc}>
          Sua chave API é usada para autenticar no LTD Hub. Mantenha-a segura.
        </Text>
        <View style={styles.apiKeyBox}>
          <Text style={styles.apiKeyText}>••••••••••••••••••••••••••••••</Text>
        </View>
        <View style={styles.apiNote}>
          <Ionicons name="information-circle-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.apiNoteText}>
            Para obter sua chave, contate seu professor ou coordenador
          </Text>
        </View>
      </Card>

      {/* Support */}
      <Card style={styles.supportCard}>
        <Text style={styles.cardTitle}>Suporte</Text>
        {[
          { icon: 'help-circle-outline', label: 'Central de Ajuda', action: () => {} },
          { icon: 'chatbubble-outline', label: 'Falar com Professor', action: () => {} },
          { icon: 'document-text-outline', label: 'Documentação', action: () => {} },
        ].map((item, index) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.supportItem, index > 0 && styles.supportDivider]}
            onPress={item.action}
            activeOpacity={0.7}
          >
            <Ionicons name={item.icon as any} size={20} color={Colors.textSecondary} />
            <Text style={styles.supportLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        ))}
      </Card>

      <Button
        label="Sair da Conta"
        onPress={handleSignOut}
        variant="danger"
        fullWidth
        icon={<Ionicons name="log-out-outline" size={18} color={Colors.error} />}
      />

      <Text style={styles.version}>LTD Hub v1.0.0 • Portal do Aluno</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  banner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bannerText: {
    alignItems: 'center',
    gap: 4,
  },
  studentName: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  studentEmail: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
  },
  bannerBadges: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: 4,
  },
  infoCard: {
    gap: Spacing.sm,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 4,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
  },
  infoValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  githubCard: {
    gap: Spacing.sm,
  },
  githubHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  githubIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  githubInfo: {
    flex: 1,
  },
  githubUsername: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  githubButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apiCard: {
    gap: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  apiDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  apiKeyBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  apiKeyText: {
    color: Colors.textMuted,
    fontSize: FontSize.md,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  apiNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
  },
  apiNoteText: {
    flex: 1,
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  supportCard: {
    gap: 0,
    padding: 0,
    overflow: 'hidden',
  },
  supportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
  },
  supportDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  supportLabel: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  version: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});
