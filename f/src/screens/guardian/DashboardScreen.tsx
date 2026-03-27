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
import { PATIENTS } from '../../constants/mockData';

type Nav = StackNavigationProp<RootStackParamList, 'GuardianDashboard'>;

const alertColors = {
  expiry: COLORS.warning,
  missed: COLORS.danger,
  low_stock: COLORS.warning,
  info: COLORS.primary,
};
const alertBg = {
  expiry: COLORS.warningBg,
  missed: COLORS.dangerBg,
  low_stock: COLORS.warningBg,
  info: COLORS.tealLight,
};

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const patient = PATIENTS[0];
  const totalAlerts = patient.alerts.length;

  const overallStatus = patient.alerts.some((a) => a.type === 'missed')
    ? 'missed'
    : patient.alerts.some((a) => a.type === 'expiry')
    ? 'expiry'
    : 'good';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backBtn}
              onPress={() => navigation.navigate('RoleSelect')}
            >
              <Text style={{ fontSize: 20, color: COLORS.white }}>←</Text>
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.heading}>My Patients 👨‍👩‍👦</Text>
              <Text style={styles.subheading}>Rahul (Son)</Text>
            </View>
            {totalAlerts > 0 && (
              <View style={styles.alertCountBadge}>
                <Text style={styles.alertCountText}>{totalAlerts}</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.patientCard}>
            <View style={styles.patientCardTop}>
              <View style={styles.patientAvatar}>
                <Text style={{ fontSize: 24 }}>👴</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.patientName}>{patient.name}</Text>
                <Text style={styles.patientRelation}>{patient.relation}</Text>
              </View>
              <TouchableOpacity
                style={styles.viewBtn}
                onPress={() => navigation.navigate('PatientDashboard')}
              >
                <Text style={styles.viewBtnText}>View</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.doseRow}>
              <Text style={styles.doseTxt}>Daily Progress</Text>
              <Text style={styles.doseTxtVal}>{patient.dosesToday}/{patient.totalDoses}</Text>
            </View>
            <View style={styles.doseBarOuter}>
              <View style={[styles.doseBarInner, { width: `${(patient.dosesToday / patient.totalDoses) * 100}%` }]} />
            </View>

            <View style={styles.chipsRow}>
              {overallStatus === 'missed' && (
                <View style={[styles.statusChip, { backgroundColor: COLORS.dangerBg }]}>
                  <Text style={[styles.statusChipText, { color: COLORS.danger }]}>✕ Dose missed</Text>
                </View>
              )}
              {overallStatus === 'expiry' || patient.alerts.some((a) => a.type === 'expiry') ? (
                <View style={[styles.statusChip, { backgroundColor: COLORS.warningBg }]}>
                  <Text style={[styles.statusChipText, { color: COLORS.warning }]}>⚠ Expiry Warning</Text>
                </View>
              ) : null}
              {overallStatus === 'good' && (
                <View style={[styles.statusChip, { backgroundColor: COLORS.successBg }]}>
                  <Text style={[styles.statusChipText, { color: COLORS.success }]}>✓ All good today</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Reminder Button */}
        <TouchableOpacity
          style={styles.reminderBtn}
          onPress={() => navigation.navigate('SetReminder', { patientName: patient.name })}
        >
          <Text style={styles.reminderBtnText}>⏰ Set Reminder</Text>
        </TouchableOpacity>

        {/* Alert Feed */}
        <Text style={styles.sectionTitle}>Recent Alerts</Text>
        {patient.alerts.map((alert) => (
          <View key={alert.id} style={[styles.alertRow, { borderLeftColor: alertColors[alert.type], backgroundColor: alertBg[alert.type] }]}>
            <Text style={styles.alertMsg}>{alert.message}</Text>
            <Text style={styles.alertTime}>{alert.timeAgo}</Text>
          </View>
        ))}

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        {['🏠 Home', '👥 Patients', '🔔 Alerts', '⚙️ Settings'].map((item, i) => (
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
  headerGradient: {
    paddingBottom: 40,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SIZES.padding, paddingTop: 20,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  heading: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.white },
  subheading: { fontFamily: FONTS.medium, fontSize: SIZES.sm, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  alertCountBadge: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.danger,
    alignItems: 'center', justifyContent: 'center',
  },
  alertCountText: { fontFamily: FONTS.bold, fontSize: SIZES.xs, color: COLORS.white },
  content: { marginTop: -30, paddingHorizontal: SIZES.padding },
  patientCard: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg,
    padding: 20, marginBottom: 20, elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 15,
  },
  patientCardTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  patientAvatar: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.tealLight,
    alignItems: 'center', justifyContent: 'center',
  },
  patientName: { fontFamily: FONTS.bold, fontSize: SIZES.lg, color: COLORS.dark },
  patientRelation: { fontFamily: FONTS.medium, fontSize: SIZES.xs, color: COLORS.grey, marginTop: 2 },
  viewBtn: {
    backgroundColor: COLORS.primary, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  viewBtnText: { fontFamily: FONTS.bold, fontSize: SIZES.xs, color: COLORS.white },
  doseRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  doseTxt: { fontFamily: FONTS.semiBold, fontSize: SIZES.sm, color: COLORS.grey },
  doseTxtVal: { fontFamily: FONTS.bold, fontSize: SIZES.sm, color: COLORS.primaryDark },
  doseBarOuter: { height: 8, backgroundColor: COLORS.lightGrey, borderRadius: 4, marginBottom: 16 },
  doseBarInner: { height: 8, backgroundColor: COLORS.primary, borderRadius: 4 },
  chipsRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  statusChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  statusChipText: { fontFamily: FONTS.semiBold, fontSize: SIZES.xs },
  reminderBtn: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg,
    paddingVertical: 18, alignItems: 'center', marginBottom: 24, 
    borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed',
  },
  reminderBtnText: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.primary },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark, marginBottom: 16 },
  alertRow: {
    borderRadius: SIZES.radiusLg, padding: 18, marginBottom: 14,
    borderLeftWidth: 5, elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8,
  },
  alertMsg: { fontFamily: FONTS.semiBold, fontSize: SIZES.sm, color: COLORS.dark, marginBottom: 6 },
  alertTime: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey },
  bottomNav: {
    backgroundColor: COLORS.white, flexDirection: 'row', paddingVertical: 12,
    paddingBottom: 24, borderTopWidth: 1, borderTopColor: COLORS.lightGrey,
  },
  navItem: { flex: 1, alignItems: 'center' },
  navText: { fontFamily: FONTS.medium, fontSize: 11, color: COLORS.grey, marginTop: 4 },
});
