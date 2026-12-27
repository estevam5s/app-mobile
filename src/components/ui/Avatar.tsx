import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle, ImageStyle } from 'react-native';
import { Colors, BorderRadius, FontSize, FontWeight } from '../../constants/theme';

interface AvatarProps {
  name?: string;
  imageUrl?: string;
  size?: number;
  style?: ViewStyle;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0]?.toUpperCase() || '')
    .join('');
}

function getAvatarColor(name: string): string {
  const colors = [
    '#7c3aed', '#6d28d9', '#5b21b6',
    '#3b82f6', '#2563eb', '#1d4ed8',
    '#22c55e', '#16a34a',
    '#f59e0b', '#d97706',
    '#ef4444', '#dc2626',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function Avatar({ name = 'User', imageUrl, size = 40, style }: AvatarProps) {
  const initials = getInitials(name);
  const bgColor = getAvatarColor(name);
  const fontSize = size * 0.36;

  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: Colors.border,
          ...(style as ImageStyle),
        } as ImageStyle}
      />
    );
  }

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bgColor,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor: 'rgba(255,255,255,0.1)',
        },
        style,
      ]}
    >
      <Text style={{ color: '#fff', fontSize, fontWeight: FontWeight.semibold }}>
        {initials}
      </Text>
    </View>
  );
}
