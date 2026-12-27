import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/hooks/useAuth';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius } from '../src/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type LoginTab = 'dashboard' | 'alunos' | 'admin';

const TABS: { id: LoginTab; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid-outline', color: Colors.primary },
  { id: 'alunos', label: 'Alunos', icon: 'school-outline', color: Colors.success },
  { id: 'admin', label: 'Admin', icon: 'shield-outline', color: Colors.warning },
];

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, signInStudent } = useAuth();
  const [activeTab, setActiveTab] = useState<LoginTab>('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; apiKey?: string }>({});

  const tabIndicatorX = useRef(new Animated.Value(0)).current;
  const TAB_WIDTH = (SCREEN_WIDTH - Spacing.md * 2 - Spacing.xs * 2) / 3;

  useEffect(() => {
    const tabIndex = TABS.findIndex(t => t.id === activeTab);
    Animated.spring(tabIndicatorX, {
      toValue: tabIndex * TAB_WIDTH,
      useNativeDriver: true,
      tension: 68,
      friction: 12,
    }).start();
  }, [activeTab]);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = 'E-mail é obrigatório';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'E-mail inválido';

    if (activeTab === 'alunos') {
      if (!apiKey.trim()) newErrors.apiKey = 'Chave API é obrigatória';
    } else {
      if (!password.trim()) newErrors.password = 'Senha é obrigatória';
      else if (password.length < 6) newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      let result: { error: string | null };
      if (activeTab === 'alunos') {
        result = await signInStudent(email, apiKey);
      } else {
        result = await signIn(email, password, activeTab);
      }

      if (result.error) {
        Alert.alert('Erro de autenticação', result.error);
      } else {
        if (activeTab === 'dashboard') router.replace('/(dashboard)');
        else if (activeTab === 'alunos') router.replace('/(alunos)');
        else if (activeTab === 'admin') router.replace('/(admin)');
      }
    } finally {
      setLoading(false);
    }
  };

  const activeTabData = TABS.find(t => t.id === activeTab)!;

  return (
    <LinearGradient
      colors={['#0f0a1e', '#1a0a2e', '#0f0a1e']}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logoRing}>
              <LinearGradient
                colors={[Colors.primary, Colors.primaryDark]}
                style={styles.logoDot}
              >
                <Ionicons name="flask" size={28} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={styles.appName}>LTD Hub</Text>
            <Text style={styles.appSubtitle}>Laboratório de Tecnologia e Desenvolvimento</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.welcomeText}>Bem-vindo de volta</Text>
            <Text style={styles.loginSubtext}>Selecione seu tipo de acesso</Text>

            {/* Tab Selector */}
            <View style={styles.tabContainer}>
              <Animated.View
                style={[
                  styles.tabIndicator,
                  {
                    width: TAB_WIDTH - 4,
                    backgroundColor: `${activeTabData.color}20`,
                    borderColor: `${activeTabData.color}40`,
                    transform: [{ translateX: tabIndicatorX }],
                  },
                ]}
              />
              {TABS.map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tab, { width: TAB_WIDTH }]}
                  onPress={() => {
                    setActiveTab(tab.id);
                    setErrors({});
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={tab.icon}
                    size={18}
                    color={activeTab === tab.id ? tab.color : Colors.textMuted}
                  />
                  <Text style={[styles.tabLabel, activeTab === tab.id && { color: tab.color }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Form */}
            <View style={styles.form}>
              <Input
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                placeholder="seu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={errors.email}
                leftIcon={<Ionicons name="mail-outline" size={18} color={Colors.textMuted} />}
              />

              {activeTab === 'alunos' ? (
                <Input
                  label="Chave API"
                  value={apiKey}
                  onChangeText={setApiKey}
                  placeholder="Sua chave de acesso"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={errors.apiKey}
                  leftIcon={<Ionicons name="key-outline" size={18} color={Colors.textMuted} />}
                  hint="Fornecida pelo seu professor ou coordenador"
                />
              ) : (
                <Input
                  label="Senha"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  isPassword
                  error={errors.password}
                  leftIcon={<Ionicons name="lock-closed-outline" size={18} color={Colors.textMuted} />}
                />
              )}

              <Button
                label={loading ? 'Entrando...' : 'Entrar'}
                onPress={handleLogin}
                loading={loading}
                fullWidth
                style={styles.loginButton}
              />
            </View>

            {/* Info */}
            <View style={styles.infoSection}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.infoText}>
                {activeTab === 'dashboard' && 'Acesso para usuários do dashboard analítico'}
                {activeTab === 'alunos' && 'Acesso para estudantes do laboratório LTD'}
                {activeTab === 'admin' && 'Acesso restrito para administradores'}
              </Text>
            </View>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            LTD Hub v1.0.0 • Laboratório de Tecnologia e Desenvolvimento
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  logoRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: `${Colors.primary}40`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  logoDot: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: FontWeight.extrabold,
    letterSpacing: 1,
  },
  appSubtitle: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    textAlign: 'center',
    maxWidth: 260,
  },
  card: {
    width: '100%',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  welcomeText: {
    color: Colors.textPrimary,
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  loginSubtext: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
    marginTop: -Spacing.xs,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 2,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    top: 2,
    left: 2,
    bottom: 2,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 4,
    zIndex: 1,
  },
  tabLabel: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  form: {
    gap: Spacing.md,
  },
  loginButton: {
    marginTop: Spacing.xs,
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
  },
  infoText: {
    flex: 1,
    color: Colors.textMuted,
    fontSize: FontSize.sm,
  },
  footer: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});
