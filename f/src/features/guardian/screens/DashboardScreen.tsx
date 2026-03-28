import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { PATIENTS } from '../constants/mockData';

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
  const [selectedPatientId, setSelectedPatientId] = React.useState<string | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const [selectedMed, setSelectedMed] = React.useState<any>(null);
  const [patientsList, setPatientsList] = React.useState(PATIENTS);

  const selectedPatient = patientsList.find(p => p.id === selectedPatientId) || null;
  const mainPatient = patientsList[0];
  const totalAlertsCount = patientsList.reduce((sum, p) => sum + p.alerts.length, 0);

  const renderProgressCard = (patient: typeof mainPatient) => {
    const progress = (patient.dosesToday / patient.totalDoses) * 100;
    return (
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.progressCard}
      >
        <View style={styles.progressHeader}>
          <View>
            <Text style={styles.progressTitle}>Daily Progress</Text>
            <Text style={styles.progressCount}>{patient.dosesToday} of {patient.totalDoses}</Text>
            <Text style={styles.progressSub}>doses taken today</Text>
          </View>
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: COLORS.white }}>{Math.round(progress)}%</Text>
        </View>
        <View style={styles.progressBarOuter}>
          <View style={[styles.progressBarInner, { width: `${progress}%` }]} />
        </View>
      </LinearGradient>
    );
  };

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
            <TouchableOpacity
              style={styles.avatar}
              onPress={() => setProfileMenuOpen(true)}
            >
              <Text style={{ fontSize: 24, color: COLORS.white }}>👤</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Track Members</Text>
          {patientsList.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.patientCard}
              activeOpacity={0.9}
              onPress={() => setSelectedPatientId(p.id)}
            >
              <View style={styles.patientCardTop}>
                <View style={[styles.patientAvatar, { backgroundColor: '#E0F2F1' }]}>
                  <Text style={{ fontSize: 24 }}>{p.relation === 'Father' ? '👴' : p.relation === 'Mother' ? '👵' : '👨'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.patientName}>{p.name}</Text>
                  <Text style={styles.patientRelation}>{p.relation}</Text>
                </View>
                <TouchableOpacity
                  style={styles.viewBtn}
                  onPress={() => setSelectedPatientId(p.id)}
                >
                  <Text style={styles.viewBtnText}>View</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.doseRow}>
                <Text style={styles.doseTxt}>Daily Progress</Text>
                <Text style={styles.doseTxtVal}>{p.dosesToday}/{p.totalDoses}</Text>
              </View>
              <View style={styles.progressBarOuter}>
                <View style={[styles.progressBarInner, { width: `${(p.dosesToday / p.totalDoses) * 100}%` }]} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Profile Menu Modal */}
      <Modal
        visible={profileMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileMenuOpen(false)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setProfileMenuOpen(false)}
        >
          <View style={styles.profilePopup}>
            <View style={styles.popupArrow} />
            <View style={styles.popupHeader}>
              <Text style={styles.popupName}>Ramesh Ji</Text>
              <Text style={styles.popupRole}>Guardian</Text>
            </View>

            <TouchableOpacity
              style={styles.popupItem}
              onPress={() => { setProfileMenuOpen(false); navigation.navigate('Profile' as never); }}
            >
              <MaterialCommunityIcons name="account-outline" size={22} color={COLORS.primary} />
              <Text style={styles.popupItemText}>My Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.popupItem}
              onPress={() => {
                setProfileMenuOpen(false);
                navigation.navigate('ResetPassword' as any);
              }}
            >
              <MaterialCommunityIcons name="key-outline" size={22} color={COLORS.primary} />
              <Text style={styles.popupItemText}>Reset Password</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.popupItem}
              onPress={() => { setProfileMenuOpen(false); navigation.navigate('ViewPrescription' as any, { patientName: 'Ramesh Ji' } as any); }}
            >
              <MaterialCommunityIcons name="clipboard-text-outline" size={22} color={COLORS.primary} />
              <Text style={styles.popupItemText}>View Prescription</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.popupItem}
              onPress={() => { setProfileMenuOpen(false); navigation.navigate('RoleSelect' as never); }}
            >
              <MaterialCommunityIcons name="account-group-outline" size={22} color={COLORS.primary} />
              <Text style={styles.popupItemText}>Switch Role</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.popupItem}
              onPress={async () => { 
                setProfileMenuOpen(false); 
                await AsyncStorage.multiRemove(['userToken', 'userData']);
                navigation.replace('Login' as any); 
              }}
            >
              <MaterialCommunityIcons name="logout-variant" size={22} color="#FF7043" />
              <Text style={[styles.popupItemText, { color: '#FF7043' }]}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Patient Detail Modal */}
      <Modal
        visible={!!selectedPatient}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSelectedPatientId(null)}
      >
        <SafeAreaView style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedPatientId(null)}>
              <MaterialCommunityIcons name="chevron-down" size={32} color={COLORS.dark} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'center', marginRight: 40 }}>
              <Text style={styles.modalTitle}>My Medicines 💊</Text>
              <Text style={styles.modalSubtitle}>Today — {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            </View>
            <TouchableOpacity style={styles.modalAvatar}>
              <Text style={{ fontSize: 20 }}>👤</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1 }}>
            {selectedPatient && renderProgressCard(selectedPatient)}

            <View style={styles.sectionHeaderLine}>
              <Text style={styles.sectionTitle}>My Medicines</Text>
              <View style={styles.countBadge}><Text style={styles.countBadgeText}>{selectedPatient?.medicines.length}</Text></View>
            </View>

            {selectedPatient?.medicines.map((med) => (
              <TouchableOpacity
                key={med.id}
                style={styles.medCard}
                onPress={() => setSelectedMed(med)}
              >
                <View style={styles.medTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.medName}>{med.name}</Text>
                    <Text style={styles.medManuf}>{med.manufacturer}</Text>
                  </View>
                  <View style={[styles.expiryBadge, { backgroundColor: med.status === 'valid' ? '#E8F5E9' : '#FFF3E0' }]}>
                    <Text style={[styles.expiryText, { color: med.status === 'valid' ? '#2E7D32' : '#EF6C00' }]}>
                      {med.status === 'valid' ? '✓ 85 days' : '⚠ 2 days!'}
                    </Text>
                  </View>
                </View>

                <View style={styles.doseChips}>
                  {med.doseSchedule.map(s => (
                    <View key={s} style={styles.doseChip}>
                      <Text style={styles.doseChipText}>{s.charAt(0).toUpperCase() + s.slice(1)} 8:00</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.stockRow}>
                  <Text style={styles.stockText}>💊 {med.stock} tablets remaining</Text>
                  <View style={styles.cardActions}>
                    <MaterialCommunityIcons name="clock-outline" size={20} color={COLORS.grey} />
                    <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.danger} style={{ marginLeft: 12 }} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.trackBtn}>
            <Text style={styles.trackBtnText}>📋 Track Today's Doses</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>

      {/* Medication Management Modal */}
      <Modal
        visible={!!selectedMed}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedMed(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setSelectedMed(null)} />
          <View style={styles.bottomSheet}>
            <View style={styles.dragHandle} />
            <Text style={styles.sheetTitle}>{selectedMed?.name}</Text>
            <Text style={styles.sheetSub}>{selectedMed?.manufacturer}</Text>

            <TouchableOpacity
              style={styles.sheetOption}
              onPress={() => {
                if (!selectedMed || !selectedPatient) return;
                const medId = selectedMed.id;
                const patientName = selectedPatient.name;
                setSelectedMed(null);
                setSelectedPatientId(null); // Close Patient Detail Modal
                navigation.navigate('SetReminder', { patientName, medId });
              }}
            >
              <MaterialCommunityIcons name="bell-ring-outline" size={24} color={COLORS.primary} />
              <Text style={styles.sheetOptionText}>Reminder and Dosage Set</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetOption}
              onPress={() => {
                if (!selectedMed || !selectedPatient) return;
                // Simplified removal logic
                const updatedPatients = patientsList.map(p => {
                  if (p.id === selectedPatient.id) {
                    return { ...p, medicines: p.medicines.filter((m: any) => m.id !== selectedMed.id) };
                  }
                  return p;
                });
                setPatientsList(updatedPatients);
                setSelectedMed(null);
              }}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={24} color={COLORS.danger} />
              <Text style={[styles.sheetOptionText, { color: COLORS.danger }]}>Remove Medicine</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetCloseBtn} onPress={() => setSelectedMed(null)}>
              <Text style={styles.sheetCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
    backgroundColor: COLORS.white, borderRadius: 20,
    padding: 16, marginBottom: 16, elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10,
  },
  countBadge: { backgroundColor: COLORS.primaryLight, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2 },
  countBadgeText: { fontFamily: FONTS.bold, fontSize: 12, color: COLORS.primaryDark },
  progressCard: {
    marginHorizontal: 24, borderRadius: 16,
    padding: 24, marginBottom: 20, elevation: 8,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20,
  },
  patientCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  patientAvatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: '#E0F2F1',
    alignItems: 'center', justifyContent: 'center',
  },
  patientName: { fontFamily: FONTS.bold, fontSize: 18, color: '#2C3E50' },
  patientRelation: { fontFamily: FONTS.medium, fontSize: 12, color: '#7F8C8D', marginTop: 2 },
  viewBtn: {
    backgroundColor: '#1ABC9C', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  viewBtnText: { fontFamily: FONTS.bold, fontSize: 12, color: COLORS.white },
  doseRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  doseTxt: { fontFamily: FONTS.bold, fontSize: 13, color: '#95A5A6' },
  doseTxtVal: { fontFamily: FONTS.bold, fontSize: 13, color: '#16A085' },
  progressBarOuter: { height: 6, backgroundColor: '#ECF0F1', borderRadius: 3 },
  progressBarInner: { height: 6, backgroundColor: '#1ABC9C', borderRadius: 3 },

  // Selector Styles
  patientSelector: { marginBottom: 24, paddingVertical: 5 },
  selectorCard: {
    width: 100, backgroundColor: COLORS.white, borderRadius: 16, padding: 12, marginRight: 12,
    alignItems: 'center', elevation: 2, borderWidth: 2, borderColor: 'transparent'
  },
  selectorCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.tealLight },
  selectorAvatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.background,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8
  },
  selectorName: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.dark },
  selectorRelation: { fontFamily: FONTS.medium, fontSize: 10, color: COLORS.grey },

  // Modal Styles
  modalContent: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.lightGrey },
  closeBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  modalSubtitle: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.grey },
  modalAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  sectionHeaderLine: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 24, marginVertical: 16 },
  trackBtn: {
    backgroundColor: COLORS.primary, margin: 24, height: 56, borderRadius: 28,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', elevation: 4
  },
  trackBtnText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.white },
  modalBottomNav: { flexDirection: 'row', paddingVertical: 12, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.lightGrey },

  // Reused styles from Patient Dashboard (Simulated)
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { fontFamily: FONTS.bold, fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  progressCount: { fontFamily: FONTS.bold, fontSize: 32, color: COLORS.white },
  progressSub: { fontFamily: FONTS.medium, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  medCard: {
    marginHorizontal: 24, backgroundColor: COLORS.white, borderRadius: 16,
    padding: 16, marginBottom: 12, elevation: 2,
  },
  medTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  medName: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark },
  medManuf: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.grey },
  expiryBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  expiryText: { fontFamily: FONTS.bold, fontSize: 11 },
  doseChips: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  doseChip: { backgroundColor: '#F5F9F9', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  doseChipText: { fontFamily: FONTS.bold, fontSize: 12, color: '#096661' },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 12 },
  stockText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.grey },
  cardActions: { flexDirection: 'row' },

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

  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  menuOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  profilePopup: {
    position: 'absolute', top: 100, right: 20,
    backgroundColor: COLORS.white, borderRadius: 20, paddingBottom: 8,
    width: 220, elevation: 15,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20,
  },
  popupArrow: {
    position: 'absolute', top: -8, right: 18,
    width: 16, height: 16, backgroundColor: COLORS.white,
    transform: [{ rotate: '45deg' }], elevation: 15,
  },
  popupHeader: {
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15,
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  popupName: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.dark },
  popupRole: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.primary, marginTop: 2 },
  popupItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  popupItemText: { fontFamily: FONTS.semiBold, fontSize: 14, color: COLORS.dark, marginLeft: 15 },
  popupDivider: { height: 1, backgroundColor: '#F0F0F0', marginHorizontal: 20, marginVertical: 5 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  bottomSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SIZES.padding, paddingBottom: 40 },
  dragHandle: { width: 40, height: 5, borderRadius: 3, backgroundColor: COLORS.lightGrey, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontFamily: FONTS.bold, fontSize: SIZES.lg, color: COLORS.dark },
  sheetSub: { fontFamily: FONTS.medium, fontSize: SIZES.sm, color: COLORS.grey, marginBottom: 24 },
  sheetOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.lightGrey },
  sheetOptionText: { fontFamily: FONTS.semiBold, fontSize: SIZES.base, color: COLORS.dark, marginLeft: 16 },
  sheetCloseBtn: { marginTop: 24, backgroundColor: COLORS.background, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  sheetCloseText: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
});
