import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from '../../constants/theme';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'muted';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  primary: { bg: Colors.primaryGlow, text: Colors.primaryLight, border: Colors.border },
  success: { bg: Colors.successLight, text: Colors.success, border: 'rgba(34,197,94,0.3)' },
  warning: { bg: Colors.warningLight, text: Colors.warning, border: 'rgba(245,158,11,0.3)' },
  error: { bg: Colors.errorLight, text: Colors.error, border: 'rgba(239,68,68,0.3)' },
  info: { bg: Colors.infoLight, text: Colors.info, border: 'rgba(59,130,246,0.3)' },
  muted: { bg: 'rgba(82,82,91,0.2)', text: Colors.textMuted, border: 'rgba(82,82,91,0.3)' },
};

export function Badge({ label, variant = 'primary', size = 'md', style }: BadgeProps) {
  const colors = variantColors[variant];
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          paddingVertical: isSmall ? 2 : 4,
          paddingHorizontal: isSmall ? 6 : 10,
        },
        style,
      ]}
    >
      <Text style={[styles.text, { color: colors.text, fontSize: isSmall ? FontSize.xs : FontSize.sm }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: FontWeight.semibold,
  },
});
