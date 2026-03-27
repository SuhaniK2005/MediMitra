/**
 * FILE: ScanResultScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard
 *
 * OVERVIEW:
 * Yeh screen scan karne ke baad medicine ka result dikhati hai.
 * Teen possible states hain:
 *   - "valid"   → Green: "Safe to Use" - medicine expiry mein hai. CTA: "Send to Patient"
 *   - "warning" → Orange: "Expiring Soon" - 30 din mein expire hogi. CTA: "Inform Patient"
 *   - "expired" → Red: "Expired!" - use nahi karni chahiye. CTA: "Remove from Stock"
 * - Header mein status ke according color aur icon change hota hai.
 * - Medicine ka naam, expiry date, aur batch number dikhata hai.
 * - "Scan Another" button se wapas scan par jaata hai.
 *
 * NAVIGATION: ScanResult (receives status param)
 * IMPORTS FROM: src/navigation/AppNavigator, src/constants/colors
 */

import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

const { width } = Dimensions.get('window');
type Nav = StackNavigationProp<RootStackParamList, 'ScanResult'>;
type ScanResProp = RouteProp<RootStackParamList, 'ScanResult'>;

export default function ScanResultScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<ScanResProp>();
  const status = route.params?.status || 'valid';

  const config = {
    valid: {
      theme: COLORS.success,
      bg: COLORS.successBg,
      icon: '✅',
      title: 'Safe to Use',
      sub: 'This medicine is well within its expiry date.',
      cta: 'Send to Patient',
      next: 'PushToPatient'
    },
    warning: {
      theme: COLORS.warning,
      bg: COLORS.warningBg,
      icon: '⚠️',
      title: 'Expiring Soon',
      sub: 'This medicine expires within 30 days. Inform patient.',
      cta: 'Inform Patient',
      next: 'PushToPatient'
    },
    expired: {
      theme: COLORS.danger,
      bg: COLORS.dangerBg,
      icon: '🚫',
      title: 'Expired!',
      sub: 'DO NOT USE. This medicine has already expired.',
      cta: 'Remove from Stock',
      next: 'ShopkeeperTabs'
    }
  }[status];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[config.theme, config.theme + 'CC']}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 20, color: COLORS.white }}>←</Text>
        </TouchableOpacity>
        <View style={styles.iconCircle}>
          <Text style={{ fontSize: 44 }}>{config.icon}</Text>
        </View>
        <Text style={styles.headerTitle}>{config.title}</Text>
        <Text style={styles.headerSub}>{config.sub}</Text>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.infoCard}>
          <Text style={styles.label}>Medicine Name</Text>
          <Text style={styles.value}>Metformin 500mg</Text>
          
          <View style={styles.divider} />
          
          <View style={styles.row}>
            <View>
              <Text style={styles.label}>Expiry Date</Text>
              <Text style={[styles.value, { color: config.theme }]}>June 15, 2026</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.label}>Batch No.</Text>
              <Text style={styles.value}>BT-2024-MX</Text>
            </View>
          </View>

          {status !== 'expired' && (
            <>
              <View style={styles.divider} />
              <View style={styles.daysCard}>
                <Text style={styles.daysNum}>84</Text>
                <Text style={styles.daysTxt}>Days remaining</Text>
              </View>
            </>
          )}
        </View>

        <TouchableOpacity 
          style={[styles.primaryBtn, { backgroundColor: config.theme }]}
          onPress={() => navigation.navigate(config.next as any)}
        >
          <Text style={styles.btnText}>{config.cta}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('ScanScreen')}
        >
          <Text style={styles.secondaryBtnText}>Scan Another</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingTop: 60, paddingBottom: 40, paddingHorizontal: 25,
    borderBottomLeftRadius: 40, borderBottomRightRadius: 40,
    alignItems: 'center',
  },
  backBtn: { alignSelf: 'flex-start', marginBottom: 10 },
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  headerTitle: { fontFamily: FONTS.bold, fontSize: 30, color: COLORS.white, textAlign: 'center' },
  headerSub: { fontFamily: FONTS.medium, fontSize: 14, color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: 10, paddingHorizontal: 20 },
  content: { flex: 1, padding: SIZES.padding, marginTop: -20 },
  infoCard: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg, padding: 25,
    elevation: 8, shadowOpacity: 0.1, shadowRadius: 20, marginBottom: 30,
  },
  label: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.grey, textTransform: 'uppercase', letterSpacing: 1 },
  value: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark, marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.lightGrey, marginVertical: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  daysCard: { alignItems: 'center', backgroundColor: '#F5F5F5', padding: 15, borderRadius: 15 },
  daysNum: { fontFamily: FONTS.bold, fontSize: 32, color: COLORS.dark },
  daysTxt: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.grey },
  primaryBtn: { height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', elevation: 5, shadowOpacity: 0.2 },
  btnText: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.white },
  secondaryBtn: { height: 60, alignItems: 'center', justifyContent: 'center', marginTop: 15 },
  secondaryBtnText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.grey },
});
