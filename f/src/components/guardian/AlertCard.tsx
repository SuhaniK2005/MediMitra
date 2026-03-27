import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
export default function AlertCard({ message, timeAgo, type }: { message: string; timeAgo: string; type: string }) {
  const color = type === 'missed' ? COLORS.danger : type === 'expiry' ? COLORS.warning : COLORS.primary;
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <Text style={styles.message}>{message}</Text>
      <Text style={styles.time}>{timeAgo}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 16, marginBottom: 12, borderLeftWidth: 4, elevation: 2 },
  message: { fontFamily: FONTS.semiBold, fontSize: SIZES.sm, color: COLORS.dark, marginBottom: 4 },
  time: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey },
});
