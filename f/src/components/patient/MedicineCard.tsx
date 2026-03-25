import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { Medicine } from '../../types/medicine';
interface MedicineCardProps { medicine: Medicine; }
export default function MedicineCard({ medicine }: MedicineCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{medicine.name}</Text>
      <Text style={styles.info}>{medicine.manufacturer}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 16, marginBottom: 12, elevation: 2 },
  name: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
  info: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey },
});
