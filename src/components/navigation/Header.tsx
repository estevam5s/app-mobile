import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Colors, FontSize, FontWeight, Spacing } from '../../constants/theme';

interface HeaderProps {
  title: string;
  onMenuPress: () => void;
  isMenuOpen: boolean;
  rightAction?: React.ReactNode;
}

export function Header({ title, onMenuPress, isMenuOpen, rightAction }: HeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <TouchableOpacity onPress={onMenuPress} style={styles.menuButton} activeOpacity={0.7}>
        <HamburgerIcon isOpen={isMenuOpen} />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.rightAction}>
        {rightAction || <View style={styles.placeholder} />}
      </View>
    </View>
  );
}

function HamburgerIcon({ isOpen }: { isOpen: boolean }) {
  const line1Rotate = useSharedValue(0);
  const line2Opacity = useSharedValue(1);
  const line3Rotate = useSharedValue(0);
  const line1TranslateY = useSharedValue(0);
  const line3TranslateY = useSharedValue(0);

  React.useEffect(() => {
    if (isOpen) {
      line1Rotate.value = withTiming(45, { duration: 200 });
      line2Opacity.value = withTiming(0, { duration: 150 });
      line3Rotate.value = withTiming(-45, { duration: 200 });
      line1TranslateY.value = withTiming(8, { duration: 200 });
      line3TranslateY.value = withTiming(-8, { duration: 200 });
    } else {
      line1Rotate.value = withTiming(0, { duration: 200 });
      line2Opacity.value = withTiming(1, { duration: 150 });
      line3Rotate.value = withTiming(0, { duration: 200 });
      line1TranslateY.value = withTiming(0, { duration: 200 });
      line3TranslateY.value = withTiming(0, { duration: 200 });
    }
  }, [isOpen]);

  const line1Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: line1TranslateY.value },
      { rotate: `${line1Rotate.value}deg` },
    ],
  }));
  const line2Style = useAnimatedStyle(() => ({ opacity: line2Opacity.value }));
  const line3Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: line3TranslateY.value },
      { rotate: `${line3Rotate.value}deg` },
    ],
  }));

  return (
    <View style={hamburgerStyles.container}>
      <Animated.View style={[hamburgerStyles.line, line1Style]} />
      <Animated.View style={[hamburgerStyles.line, line2Style]} />
      <Animated.View style={[hamburgerStyles.line, line3Style]} />
    </View>
  );
}

const hamburgerStyles = StyleSheet.create({
  container: {
    width: 24,
    height: 18,
    justifyContent: 'space-between',
  },
  line: {
    width: 24,
    height: 2,
    backgroundColor: Colors.textPrimary,
    borderRadius: 2,
  },
});

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  menuButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  title: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    textAlign: 'center',
  },
  rightAction: {
    width: 44,
    alignItems: 'flex-end',
  },
  placeholder: {
    width: 44,
  },
});
