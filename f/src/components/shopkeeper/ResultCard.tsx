import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
export default function ResultCard({ icon, title, subtitle, color }: { icon: string; title: string; subtitle: string; color: string }) {
  return (
    <View style={[styles.card, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <Text style={styles.icon}>{icon}</Text>
      <View>
        <Text style={[styles.title, { color }]}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 16, marginBottom: 10, alignItems: 'center', gap: 12, elevation: 2 },
  icon: { fontSize: 28 },
  title: { fontFamily: FONTS.bold, fontSize: SIZES.base },
  subtitle: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey },
});
