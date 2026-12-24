import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
}

export function GlassCard({ children, style, elevated = false }: GlassCardProps) {
  const { theme } = useStudy();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: elevated ? theme.surfaceElevated : theme.surface,
          borderColor: theme.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
});
