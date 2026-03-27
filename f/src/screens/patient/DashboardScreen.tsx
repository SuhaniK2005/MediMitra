import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { MEDICINES } from '../../constants/mockData';

type Nav = StackNavigationProp<RootStackParamList, 'PatientDashboard'>;

const statusColors = { valid: COLORS.success, warning: COLORS.warning, expired: COLORS.danger };
const statusBg = { valid: COLORS.successBg, warning: COLORS.warningBg, expired: COLORS.dangerBg };
const doseEmoji: Record<string, string> = { morning: 'Morning 8:00', afternoon: 'Afternoon 1:00', night: 'Night 9:00' };
const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const dosesDone = 3;
  const dosesTotal = 5;
  const progress = dosesDone / dosesTotal;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backBtn}
            onPress={() => navigation.navigate('RoleSelect')}
          >
            <Text style={{ fontSize: 20, color: COLORS.primary }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.heading}>My Medicines 💊</Text>
            <Text style={styles.date}>Today — {today}</Text>
          </View>
          <TouchableOpacity style={styles.avatar}>
            <Text style={{ fontSize: 24 }}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Aaj ki dawaayen — Dose Summary Card */}
        <TouchableOpacity activeOpacity={0.92} onPress={() => navigation.navigate('DoseTracker')}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryDark]}
            style={styles.progressCard}
          >
            {/* Card Header: title + speaker icon */}
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Aaj ki dawaayen 💊</Text>
              <Text style={{ fontSize: 22 }}>🔊</Text>
            </View>

            {/* Big count */}
            <Text style={styles.progressCount}>{dosesDone} of {dosesTotal} done</Text>
            <Text style={styles.progressSub}>doses taken today</Text>

            {/* Progress Bar */}
            <View style={styles.progressBarOuter}>
              <View style={[styles.progressBarInner, { width: `${progress * 100}%` }]} />
            </View>

            {/* CTA Button */}
            <TouchableOpacity
              style={styles.progressCTA}
              onPress={() => navigation.navigate('DoseTracker')}
              activeOpacity={0.8}
            >
              <Text style={styles.progressCTAText}>View today's doses →</Text>
            </TouchableOpacity>
          </LinearGradient>
        </TouchableOpacity>

        {/* Medicines Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Medicines</Text>
          <View style={styles.countBadge}><Text style={styles.countBadgeText}>{MEDICINES.length}</Text></View>
        </View>

        {MEDICINES.map((med) => (
          <View key={med.id} style={styles.medCard}>
            <View style={styles.medTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.medName}>{med.name}</Text>
                <Text style={styles.medManuf}>{med.manufacturer}</Text>
              </View>
              <View style={[styles.expiryBadge, { backgroundColor: statusBg[med.status] }]}>
                <Text style={[styles.expiryText, { color: statusColors[med.status] }]}>
                  {med.status === 'valid' ? `✓ ${med.daysLeft} days` :
                   med.status === 'warning' ? `⚠ ${med.daysLeft} days!` : '✕ Expired'}
                </Text>
              </View>
            </View>
            <View style={styles.doseChips}>
              {med.doseSchedule.map((d) => (
                <View key={d} style={styles.doseChip}>
                  <Text style={styles.doseChipText}>{doseEmoji[d]}</Text>
                </View>
              ))}
            </View>
            <View style={styles.stockRow}>
              <Text style={styles.stockText}>💊 {med.stock} tablets remaining</Text>
              {med.stock <= 5 && <Text style={{ color: COLORS.warning, fontSize: SIZES.xs, fontFamily: FONTS.semiBold }}>⚠ Low!</Text>}
            </View>
          </View>
        ))}

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Voice FAB */}
      <TouchableOpacity style={styles.voiceFAB}>
        <Text style={{ fontSize: 28 }}>🔊</Text>
      </TouchableOpacity>

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        {['🏠 Home', '💊 Meds', '📷 Scan', '🔔 Alerts', '👤 Profile'].map((item, i) => (
          <TouchableOpacity key={i} style={styles.navItem}>
            <Text style={[styles.navText, i === 0 && { color: COLORS.primary }]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: SIZES.padding, 
    paddingTop: 16 
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
    elevation: 2, shadowOpacity: 0.1,
  },
  heading: { fontFamily: FONTS.bold, fontSize: SIZES.xl, color: COLORS.dark },
  date: { fontFamily: FONTS.regular, fontSize: SIZES.sm, color: COLORS.grey, marginTop: 4 },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center', elevation: 2, shadowOpacity: 0.1,
  },
  progressCard: {
    marginHorizontal: SIZES.padding, 
    borderRadius: SIZES.radiusLg, 
    padding: 24, 
    marginBottom: 28,
    elevation: 8,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  progressTitle: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: 'rgba(255,255,255,0.95)' },
  progressCount: { fontFamily: FONTS.bold, fontSize: 36, color: COLORS.white, marginTop: 4 },
  progressSub: { fontFamily: FONTS.medium, fontSize: SIZES.xs, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  progressBarOuter: { height: 8, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 4, marginTop: 18 },
  progressBarInner: { height: 8, backgroundColor: COLORS.white, borderRadius: 4 },
  progressCTA: {
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  progressCTAText: { fontFamily: FONTS.bold, fontSize: SIZES.sm, color: COLORS.white, letterSpacing: 0.3 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: SIZES.padding, marginBottom: 16 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
  countBadge: { backgroundColor: COLORS.primaryLight, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2 },
  countBadgeText: { fontFamily: FONTS.bold, fontSize: SIZES.xs, color: COLORS.primaryDark },
  medCard: {
    marginHorizontal: SIZES.padding, backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg,
    padding: 20, marginBottom: 16, elevation: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10,
  },
  medTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  medName: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
  medManuf: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey, marginTop: 2 },
  expiryBadge: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  expiryText: { fontFamily: FONTS.bold, fontSize: SIZES.xs },
  doseChips: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  doseChip: { backgroundColor: COLORS.background, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: COLORS.lightGrey },
  doseChipText: { fontFamily: FONTS.medium, fontSize: SIZES.xs, color: COLORS.primaryDark },
  stockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.lightGrey, paddingTop: 12 },
  stockText: { fontFamily: FONTS.medium, fontSize: SIZES.xs, color: COLORS.grey },
  voiceFAB: {
    position: 'absolute', bottom: 90, right: 20, width: 64, height: 64, borderRadius: 32,
    backgroundColor: COLORS.primaryDark, alignItems: 'center', justifyContent: 'center',
    elevation: 10, shadowColor: COLORS.primaryDark, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16,
  },
  bottomNav: {
    backgroundColor: COLORS.white, flexDirection: 'row', paddingVertical: 12,
    paddingBottom: 24, borderTopWidth: 1, borderTopColor: COLORS.lightGrey,
  },
  navItem: { flex: 1, alignItems: 'center' },
  navText: { fontFamily: FONTS.medium, fontSize: 11, color: COLORS.grey, marginTop: 4 },
});
