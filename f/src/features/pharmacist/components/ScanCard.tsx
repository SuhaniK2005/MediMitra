/**
 * FILE: ScanCard.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard — Reusable Component
 *
 * OVERVIEW:
 * Ek simple reusable card component hai jo HomeScreen ki recent scan list mein
 * har scan item dikhane ke liye use hota hai.
 * Props:
 *   - name: string   → Medicine ka naam
 *   - time: string   → Scan ka time (e.g. "10:30 AM")
 *   - status: string → Scan status ("valid" | "warning" | "expired")
 *
 * USED IN: HomeScreen (scan list)
 * IMPORTS FROM: src/constants/colors
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

export default function ScanCard({ name, time, status }: { name: string; time: string; status: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.time}>{time}</Text>
      <Text style={styles.status}>{status.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 16, marginBottom: 10, elevation: 2 },
  name: { fontFamily: FONTS.bold, fontSize: SIZES.sm, color: COLORS.dark },
  time: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey },
  status: { fontFamily: FONTS.bold, fontSize: SIZES.xs, color: COLORS.primary, marginTop: 4 },
});
