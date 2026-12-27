import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../src/hooks/useAuth';
import { useProfile } from '../../src/hooks/useProfile';
import { Avatar } from '../../src/components/ui/Avatar';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../../src/constants/theme';

export default function PerfilScreen() {
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKey] = useState('ltdk_live_xxxxxxxxxxxxxxxxxxxx');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.full_name || user?.user_metadata?.full_name || '');

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário';
  const email = user?.email || '';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : 'Janeiro 2024';

  const handleSignOut = () => {
    Alert.alert('Sair', 'Deseja realmente sair do LTD Hub?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: signOut },
    ]);
  };

  const copyApiKey = () => {
    Alert.alert('Copiado', 'Chave API copiada para a área de transferência');
  };

  const regenerateApiKey = () => {
    Alert.alert(
      'Regenerar Chave API',
      'Esta ação irá invalidar sua chave atual. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Regenerar',
          style: 'destructive',
          onPress: () => Alert.alert('Sucesso', 'Nova chave API gerada'),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Profile Banner */}
      <LinearGradient
        colors={[`${Colors.primary}30`, `${Colors.primary}10`, 'transparent']}
        style={styles.banner}
      >
        <Avatar name={displayName} size={72} />
        <View style={styles.bannerInfo}>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userEmail}>{email}</Text>
          <View style={styles.bannerBadges}>
            <Badge label="Dashboard User" variant="primary" size="sm" />
            <Badge label={`Membro desde ${memberSince}`} variant="muted" size="sm" />
          </View>
        </View>
      </LinearGradient>

      {/* Info Card */}
      <Card style={styles.infoCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Informações</Text>
          <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.editButton}>
            <Ionicons name={editing ? 'close-outline' : 'create-outline'} size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={18} color={Colors.textMuted} />
          {editing ? (
            <TextInput
              style={styles.editInput}
              value={name}
              onChangeText={setName}
              placeholder="Seu nome completo"
              placeholderTextColor={Colors.textMuted}
            />
          ) : (
            <Text style={styles.infoValue}>{displayName}</Text>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons name="mail-outline" size={18} color={Colors.textMuted} />
          <Text style={styles.infoValue}>{email}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons name="shield-checkmark-outline" size={18} color={Colors.textMuted} />
          <Text style={styles.infoValue}>Usuário Dashboard</Text>
        </View>

        {editing && (
          <Button label="Salvar Alterações" onPress={() => setEditing(false)} fullWidth style={{ marginTop: Spacing.sm }} />
        )}
      </Card>

      {/* API Key Card */}
      <Card style={styles.apiCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="key" size={18} color={Colors.warning} />
            <Text style={styles.cardTitle}>Chave API</Text>
          </View>
          <Badge label="Ativa" variant="success" size="sm" />
        </View>

        <Text style={styles.apiDesc}>Use esta chave para integrar o LTD Hub com outros sistemas</Text>

        <View style={styles.apiKeyContainer}>
          <Text style={styles.apiKeyText} numberOfLines={1}>
            {showApiKey ? apiKey : '••••••••••••••••••••••••••••••'}
          </Text>
          <TouchableOpacity onPress={() => setShowApiKey(!showApiKey)}>
            <Ionicons
              name={showApiKey ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={Colors.textMuted}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.apiActions}>
          <Button
            label="Copiar"
            onPress={copyApiKey}
            variant="outline"
            size="sm"
            icon={<Ionicons name="copy-outline" size={14} color={Colors.primary} />}
            style={{ flex: 1 }}
          />
          <Button
            label="Regenerar"
            onPress={regenerateApiKey}
            variant="danger"
            size="sm"
            icon={<Ionicons name="refresh-outline" size={14} color={Colors.error} />}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      {/* Settings */}
      <Card style={styles.settingsCard}>
        <Text style={styles.cardTitle}>Configurações</Text>
        {[
          { icon: 'notifications-outline', label: 'Notificações', value: 'Ativadas' },
          { icon: 'moon-outline', label: 'Tema', value: 'Escuro' },
          { icon: 'language-outline', label: 'Idioma', value: 'Português' },
          { icon: 'lock-closed-outline', label: 'Privacidade', value: '' },
        ].map((setting, index) => (
          <TouchableOpacity key={setting.label} style={[styles.settingRow, index > 0 && styles.settingDivider]} activeOpacity={0.7}>
            <View style={styles.settingLeft}>
              <Ionicons name={setting.icon as any} size={20} color={Colors.textSecondary} />
              <Text style={styles.settingLabel}>{setting.label}</Text>
            </View>
            <View style={styles.settingRight}>
              {setting.value && <Text style={styles.settingValue}>{setting.value}</Text>}
              <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
            </View>
          </TouchableOpacity>
        ))}
      </Card>

      {/* Logout */}
      <Button
        label="Sair da Conta"
        onPress={handleSignOut}
        variant="danger"
        fullWidth
        icon={<Ionicons name="log-out-outline" size={18} color={Colors.error} />}
      />

      <Text style={styles.version}>LTD Hub v1.0.0</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bannerInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
  },
  userEmail: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  bannerBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 4,
  },
  infoCard: {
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
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
  },
  editButton: {
    padding: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 4,
  },
  infoValue: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  editInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary,
    paddingVertical: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  apiCard: {
    gap: Spacing.sm,
  },
  apiDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  apiKeyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  apiKeyText: {
    flex: 1,
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontFamily: 'monospace',
  },
  apiActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  settingsCard: {
    gap: 0,
    padding: 0,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  settingDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  settingLabel: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  settingValue: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  version: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});
