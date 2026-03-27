import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
export default function ExpiryBadge({ status, daysLeft }: { status: 'valid' | 'warning' | 'expired'; daysLeft: number }) {
  const color = status === 'valid' ? COLORS.success : status === 'warning' ? COLORS.warning : COLORS.danger;
  const bg = status === 'valid' ? COLORS.successBg : status === 'warning' ? COLORS.warningBg : COLORS.dangerBg;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color }]}>{status === 'expired' ? 'Expired' : `${daysLeft} days`}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  badge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  text: { fontFamily: FONTS.bold, fontSize: SIZES.xs },
});
