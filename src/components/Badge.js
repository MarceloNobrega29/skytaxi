import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius } from '../theme/colors';

const VARIANTS = {
  success:    { bg: colors.successLight, fg: colors.success },
  warning:    { bg: colors.warningLight, fg: colors.warning },
  danger:     { bg: colors.dangerLight,  fg: colors.danger },
  info:       { bg: colors.infoLight,    fg: colors.info },
  piloto:     { bg: '#E0F2FE',           fg: colors.piloto },
  admin:      { bg: '#EDE9FE',           fg: colors.administrativo },
  neutral:    { bg: colors.surfaceMuted, fg: colors.textSecondary },
};

export default function Badge({ label, variant = 'neutral', style }) {
  const v = VARIANTS[variant] || VARIANTS.neutral;
  return (
    <View style={[styles.badge, { backgroundColor: v.bg }, style]}>
      <Text style={[styles.text, { color: v.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
