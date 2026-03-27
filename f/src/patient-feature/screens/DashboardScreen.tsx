import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { RootStackParamList } from '../types/navigation';
import { COLORS, FONTS, SIZES } from '../constants/colors';
import { MEDICINES } from '../constants/mockData';
import { medService } from '../constants/medService';
import ExpiryBadge from '../components/shared/ExpiryBadge';
import VoiceButton from '../components/shared/VoiceButton';

type Nav = StackNavigationProp<RootStackParamList, 'PatientDashboard'>;

const statusColors = { valid: COLORS.success, warning: COLORS.warning, expired: COLORS.danger };
const statusBg = { valid: COLORS.successBg, warning: COLORS.warningBg, expired: COLORS.dangerBg };
const doseEmoji: Record<string, string> = { morning: 'Morning', afternoon: 'Afternoon', night: 'Night' };
const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const [isExpanded, setIsExpanded] = useState(false);
  const [meds, setMeds] = useState(MEDICINES);
  const [dosesState, setDosesState] = useState(medService.getDoseSchedule()); // Initialize from medService
  const [selectedMed, setSelectedMed] = useState<typeof MEDICINES[0] | null>(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const toggleDose = (medName: string, time: string) => {
    const key = `${medName}-${time}`;
    const newStatus = !dosesState[key];
    setDosesState(prev => ({ ...prev, [key]: newStatus }));

    // Sync with History Service
    medService.toggleDose(medName, time, newStatus);
  };


  let dosesDone = 0;
  let dosesTotal = 0;
  Object.entries(medService.getDoseSchedule()).forEach(([key, taken]) => {
    dosesTotal++;
    if (taken) dosesDone++;
  });
  const progress = dosesTotal === 0 ? 0 : dosesDone / dosesTotal;

  // Prepare doses for display in the checklist
  const checklistDoses: { label: string; time: string; taken: boolean; medName: string; timing: string }[] = [];
  Object.entries(medService.getDoseSchedule()).forEach(([key, taken]) => {
    const [medName, timing] = key.split('-');
    const med = meds.find(m => m.name === medName);
    if (med) {
      const timeLabel = timing === 'morning' ? '8:00 AM' : timing === 'afternoon' ? '1:00 PM' : '9:00 PM';
      const mealName = timing === 'morning' ? 'Breakfast' : timing === 'afternoon' ? 'Lunch' : 'Dinner';
      const relation = medService.getFoodRelation(medName, timing as 'morning' | 'afternoon' | 'night');
      const relationLabel = relation === 'before' ? `Before ${mealName}` : `After ${mealName}`;
      checklistDoses.push({
        label: `${medName} — 1 pill, ${relationLabel}`,
        time: timeLabel,
        taken: taken,
        medName: medName,
        timing: timing
      });
    }
  });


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
          <TouchableOpacity style={styles.avatar} onPress={() => setProfileMenuOpen(true)}>
            <Text style={{ fontSize: 24 }}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Aaj ki dawaayen — Dose Summary Card */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.progressCard}
        >
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsExpanded(!isExpanded)}
            style={styles.progressHeader}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.progressTitle}>Aaj ki dawaayen</Text>
              <Text style={[styles.progressSub, { fontSize: 16, marginTop: 4, color: 'rgba(255,255,255,0.95)' }]}>
                {dosesDone} of {dosesTotal} done
              </Text>
            </View>
            <MaterialCommunityIcons name={isExpanded ? "chevron-up" : "chevron-down"} size={28} color={COLORS.white} />
          </TouchableOpacity>

          {!isExpanded && (
            <View style={styles.progressBarOuter}>
              <View style={[styles.progressBarInner, { width: `${progress * 100}%` }]} />
            </View>
          )}

          {isExpanded && (
            <View style={styles.checklistContainer}>
              {checklistDoses.map((dose, i) => (
                <TouchableOpacity
                  key={`${dose.medName}_${dose.timing}_${i}`}
                  style={styles.checklistItem}
                  activeOpacity={0.7}
                  onPress={() => toggleDose(dose.medName, dose.timing)}
                >
                  <MaterialCommunityIcons
                    name={dose.taken ? 'checkbox-marked-circle' : 'circle-outline'}
                    size={24}
                    color={COLORS.white}
                  />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={[styles.checklistText, dose.taken && styles.checklistTextTaken]}>{dose.label}</Text>
                    <Text style={styles.checklistTime}>{dose.time}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </LinearGradient>

        {/* Medicines Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Medicines</Text>
          <View style={styles.countBadge}><Text style={styles.countBadgeText}>{meds.length}</Text></View>
        </View>

        {meds.map((med) => (
          <TouchableOpacity
            key={med.id}
            style={styles.medCard}
            activeOpacity={0.8}
            onPress={() => {
              setSelectedMed(med);
            }}
          >
            <View style={styles.medTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.medName}>{med.name}</Text>
                <Text style={styles.medManuf}>{med.manufacturer}</Text>
              </View>
              <ExpiryBadge date={med.expiryDate} status={med.status} />
            </View>
            <View style={styles.doseChips}>
              {med.doseSchedule.map((d) => (
                <View key={d} style={styles.doseChip}>
                  <Text style={styles.doseChipText}>{d.charAt(0).toUpperCase() + d.slice(1)}</Text>
                </View>
              ))}
            </View>
            <View style={styles.stockRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.stockText}>💊 {med.stock} tablets remaining</Text>
                {med.stock <= 5 && <Text style={{ color: COLORS.warning, fontSize: 10, fontFamily: FONTS.bold, marginLeft: 6 }}>⚠ Low!</Text>}
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => setSelectedMed(med)}>
                  <MaterialCommunityIcons name="clock-outline" size={20} color={COLORS.grey} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={{ marginLeft: 12 }}
                  onPress={() => setSelectedMed(med)}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 24 }} />
      </ScrollView>

      <VoiceButton textToSpeak={`Aaj ki dawaayen: ${dosesTotal} mein se ${dosesDone} li gayi hain`} />

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={{ fontSize: 24 }}>🏠</Text>
          <Text style={[styles.navText, { color: COLORS.primary }]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.scanNavBtn} activeOpacity={0.8}>
          <View style={styles.scanNavCircle}>
            <MaterialCommunityIcons name="qrcode-scan" size={28} color={COLORS.white} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('PrescriptionUpload')}
        >
          <MaterialCommunityIcons name="send" size={24} color={COLORS.grey} />
          <Text style={styles.navText}>Prescription Upload</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Menu Modal */}
      <Modal
        visible={profileMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileMenuOpen(false)}
      >
        <TouchableOpacity style={styles.menuOverlay} activeOpacity={1} onPress={() => setProfileMenuOpen(false)}>
          <View style={styles.profilePopup}>
            <View style={styles.popupArrow} />
            <View style={styles.popupHeader}>
              <Text style={styles.popupName}>Ramesh Ji</Text>
              <Text style={styles.popupRole}>Patient</Text>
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
              onPress={() => { setProfileMenuOpen(false); navigation.navigate('PatientHistory'); }}
            >
              <MaterialCommunityIcons name="clock-outline" size={22} color={COLORS.primary} />
              <Text style={styles.popupItemText}>History</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.popupItem}
              onPress={() => { setProfileMenuOpen(false); navigation.navigate('RoleSelect' as never); }}
            >
              <MaterialCommunityIcons name="account-group-outline" size={22} color={COLORS.primary} />
              <Text style={styles.popupItemText}>Switch Role</Text>
            </TouchableOpacity>

            <View style={styles.popupDivider} />

            <TouchableOpacity
              style={styles.popupItem}
              onPress={() => { setProfileMenuOpen(false); navigation.navigate('RoleSelect' as never); }}
            >
              <MaterialCommunityIcons name="logout-variant" size={22} color="#FF7043" />
              <Text style={[styles.popupItemText, { color: '#FF7043' }]}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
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

            <>

              <TouchableOpacity
                style={styles.sheetOption}
                onPress={() => {
                  if (!selectedMed) return;
                  const medId = selectedMed.id;
                  setSelectedMed(null);
                  navigation.navigate('SetReminder', { patientName: 'Ramesh Ji', medId });
                }}
              >
                <MaterialCommunityIcons name="bell-ring-outline" size={24} color={COLORS.primary} />
                <Text style={styles.sheetOptionText}>Reminder and Dosage Set</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.sheetOption}
                onPress={() => {
                  if (!selectedMed) return;
                  // Removal logic updated to be simpler (Backend sync would happen here)
                  const updatedMeds = meds.filter(m => m.id !== selectedMed.id);
                  setMeds(updatedMeds);
                  setSelectedMed(null);
                }}
              >
                <MaterialCommunityIcons name="trash-can-outline" size={24} color={COLORS.danger} />
                <Text style={[styles.sheetOptionText, { color: COLORS.danger }]}>Remove Medicine</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.sheetCloseBtn} onPress={() => setSelectedMed(null)}>
                <Text style={styles.sheetCloseText}>Cancel</Text>
              </TouchableOpacity>
            </>
          </View>
        </View>
      </Modal>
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
  checklistContainer: { marginTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 16 },
  checklistItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  checklistText: { fontFamily: FONTS.medium, fontSize: SIZES.sm, color: COLORS.white },
  checklistTextTaken: { textDecorationLine: 'line-through', opacity: 0.7 },
  checklistTime: { fontFamily: FONTS.regular, fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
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
  doseChips: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  doseChip: { backgroundColor: '#F0F4F4', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: '#E0E7E7' },
  doseChipText: { fontFamily: FONTS.bold, fontSize: 13, color: '#096661' },
  stockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F5F5F5', paddingTop: 14, marginTop: 4 },
  stockText: { fontFamily: FONTS.medium, fontSize: 13, color: '#666' },
  cardActions: { flexDirection: 'row', alignItems: 'center' },
  voiceFAB: {
    position: 'absolute', bottom: 90, right: 20, width: 64, height: 64, borderRadius: 32,
    elevation: 10, shadowColor: COLORS.primaryDark, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16,
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  bottomSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SIZES.padding, paddingBottom: 40 },
  dragHandle: { width: 40, height: 5, borderRadius: 3, backgroundColor: COLORS.lightGrey, alignSelf: 'center', marginBottom: 16 },
  sheetTitle: { fontFamily: FONTS.bold, fontSize: SIZES.lg, color: COLORS.dark },
  sheetSub: { fontFamily: FONTS.medium, fontSize: SIZES.sm, color: COLORS.grey, marginBottom: 24 },
  sheetOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.lightGrey },
  sheetOptionText: { fontFamily: FONTS.semiBold, fontSize: SIZES.base, color: COLORS.dark, marginLeft: 16 },
  sheetCloseBtn: { marginTop: 24, backgroundColor: COLORS.background, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  sheetCloseText: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
  bottomNav: {
    backgroundColor: COLORS.white, flexDirection: 'row', paddingVertical: 12,
    paddingBottom: 24, borderTopWidth: 1, borderTopColor: COLORS.lightGrey,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navText: { fontFamily: FONTS.bold, fontSize: 10, color: COLORS.grey, marginTop: 4 },
  scanNavBtn: { flex: 1, alignItems: 'center', top: -20 },
  scanNavCircle: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center', elevation: 8,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
    borderWidth: 3, borderColor: COLORS.white,
  },
  menuOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  profilePopup: {
    position: 'absolute', top: 90, right: 20,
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
});
