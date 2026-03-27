import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
export default function DoseRow({ label, time, taken }: { label: string; time: string; taken: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.time}>{time}</Text>
      <Text style={taken ? styles.done : styles.pending}>{taken ? '✓' : '○'}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: COLORS.white, borderRadius: SIZES.radius, marginBottom: 8 },
  label: { flex: 1, fontFamily: FONTS.medium, fontSize: SIZES.sm, color: COLORS.dark },
  time: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey, marginRight: 12 },
  done: { color: COLORS.success, fontSize: 18, fontFamily: FONTS.bold },
  pending: { color: COLORS.grey, fontSize: 18, fontFamily: FONTS.bold },
});
