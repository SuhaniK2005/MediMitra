import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, LayoutAnimation, Platform, UIManager, Modal
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../../constants/colors';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type DoseTime = 'Morning' | 'Afternoon' | 'Night';
type FoodInstruction = 'After Food' | 'Before Food';

interface Medicine {
  id: string;
  name: string;
  expiry: string;
  batch: string;
  times: DoseTime[];
  tablets: number;
  food: FoodInstruction;
}

export default function PushToPatientScreen() {
  const navigation = useNavigation();
  const [phone, setPhone] = useState('');
  
  // New State: Prescription Upload
  const [uploaded, setUploaded] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);

  // General State
  const [medicines, setMedicines] = useState<Medicine[]>([
    { id: '1', name: 'Metformin 500mg', expiry: 'June 2026', batch: 'BT-24-MF', times: ['Morning', 'Night'], tablets: 1, food: 'After Food' },
    { id: '2', name: 'Glimiperide 2mg', expiry: 'Aug 2026', batch: 'BT-42-GL', times: ['Morning'], tablets: 1, food: 'Before Food' },
  ]);
  const [selectedMedId, setSelectedMedId] = useState<string | null>('1');
  const [success, setSuccess] = useState(false);

  // New State: Reminders
  const [reminderModalVisible, setReminderModalVisible] = useState(false);
  const [reminderMedId, setReminderMedId] = useState<string | null>(null);
  const [reminderDate, setReminderDate] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [remindersSet, setRemindersSet] = useState<Record<string, {date: string, time: string}>>({});

  const toggleAccordion = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedMedId(selectedMedId === id ? null : id);
  };

  const toggleTime = (medId: string, t: DoseTime) => {
    setMedicines(prev => prev.map(m => {
      if (m.id === medId) {
        const newTimes = m.times.includes(t) ? m.times.filter(x => x !== t) : [...m.times, t];
        return { ...m, times: newTimes };
      }
      return m;
    }));
  };

  const updateTablets = (medId: string, delta: number) => {
    setMedicines(prev => prev.map(m => {
      if (m.id === medId) {
        return { ...m, tablets: Math.max(1, m.tablets + delta) };
      }
      return m;
    }));
  };

  const updateFood = (medId: string, f: FoodInstruction) => {
    setMedicines(prev => prev.map(m => {
      if (m.id === medId) {
        return { ...m, food: f };
      }
      return m;
    }));
  };

  if (success) {
    return (
      <View style={styles.successContainer}>
        <StatusBar style="light" />
        <View style={styles.successCard}>
          <View style={styles.successIcon}>
            <Text style={{ fontSize: 60 }}>✅</Text>
          </View>
          <Text style={styles.successTitle}>Successfully Sent!</Text>
          <Text style={styles.successSub}>SMS notification sent to +91 {phone}</Text>
          
          <View style={styles.summaryBox}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Dashboard Status</Text>
              <Text style={styles.summaryVal}>✅ Updated</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Guardian Alert</Text>
              <Text style={styles.summaryVal}>🔔 Sent</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.doneBtn} 
            onPress={() => navigation.navigate('ShopkeeperTabs' as never)}
          >
            <Text style={styles.doneBtnText}>Back to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 20, color: COLORS.dark }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Push to Patient</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Phone input */}
        <Text style={styles.sectionTitle}>1. Patient Details</Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.inputPrefix}>+91</Text>
          <TextInput
            style={styles.phoneInput}
            placeholder="98765 43210"
            placeholderTextColor={COLORS.grey}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={10}
          />
        </View>

        {/* Medicine Preview Cards */}
        <Text style={styles.sectionTitle}>2. Medicine Preview</Text>
        
        {medicines.map((med) => {
          const isSelected = selectedMedId === med.id;
          
          return (
            <View key={med.id} style={{ marginBottom: 20 }}>
              <TouchableOpacity 
                style={[styles.medCard, isSelected && styles.medCardActive]}
                onPress={() => toggleAccordion(med.id)}
                activeOpacity={0.8}
              >
                <View style={styles.medIcon}>
                  <Text style={{ fontSize: 24 }}>💊</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.medName}>{med.name}</Text>
                  <View style={styles.medDetails}>
                    <Text style={styles.medTag}>Expiry: {med.expiry}</Text>
                    <Text style={styles.medTag}>Batch: {med.batch}</Text>
                  </View>
                </View>
                {remindersSet[med.id] && (
                  <Text style={{ fontSize: 16, marginRight: 5 }}>⏰</Text>
                )}
                <Text style={{ fontSize: 18, color: COLORS.grey }}>
                  {isSelected ? '▲' : '▼'}
                </Text>
              </TouchableOpacity>

              {/* Accordion Dose Config */}
              {isSelected && (
                <View style={styles.accordionContent}>
                  <Text style={styles.sectionTitleConfig}>3. Dose Configuration</Text>
                  <View style={styles.configCard}>
                    <Text style={styles.fieldLabel}>Dose Timing</Text>
                    <View style={styles.chipsRow}>
                      {(['Morning', 'Afternoon', 'Night'] as DoseTime[]).map((t) => (
                        <TouchableOpacity
                          key={t}
                          style={[styles.chip, med.times.includes(t) && styles.chipActive]}
                          onPress={() => toggleTime(med.id, t)}
                        >
                          <Text style={[styles.chipText, med.times.includes(t) && styles.chipTextActive]}>{t}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.fieldLabel}>Tablets per Dose</Text>
                    <View style={styles.stepper}>
                      <TouchableOpacity style={styles.stepBtn} onPress={() => updateTablets(med.id, -1)}>
                        <Text style={styles.stepBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.stepCount}>{med.tablets}</Text>
                      <TouchableOpacity style={styles.stepBtn} onPress={() => updateTablets(med.id, 1)}>
                        <Text style={styles.stepBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.fieldLabel}>Food Instruction</Text>
                    <View style={styles.chipsRow}>
                      {(['After Food', 'Before Food'] as FoodInstruction[]).map((f) => (
                        <TouchableOpacity
                          key={f}
                          style={[styles.chip, med.food === f && styles.chipActive]}
                          onPress={() => updateFood(med.id, f)}
                        >
                          <Text style={[styles.chipText, med.food === f && styles.chipTextActive]}>{f}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        <View style={{ height: 10 }} />

        {/* Upload Prescription Button */}
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: uploaded ? '#E8F5E9' : '#E3F2FD', borderColor: uploaded ? '#4CAF50' : '#2196F3', marginBottom: 15 }]}
          onPress={() => setUploadModalVisible(true)}
        >
          <Text style={{ fontSize: 20, marginRight: 10 }}>{uploaded ? '✅' : '📄'}</Text>
          <Text style={[styles.actionBtnText, { color: uploaded ? '#2E7D32' : '#1565C0' }]}>
            {uploaded ? 'Prescription Uploaded Successfully' : 'Upload Prescription (OCR)'}
          </Text>
        </TouchableOpacity>

        {/* Reminder Button */}
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: '#FFF3E0', borderColor: '#FF9800', marginBottom: 25 }]}
          onPress={() => setReminderModalVisible(true)}
        >
          <Text style={{ fontSize: 20, marginRight: 10 }}>⏰</Text>
          <Text style={[styles.actionBtnText, { color: '#E65100' }]}>Set Reminder</Text>
        </TouchableOpacity>

        {/* Action Button */}
        <TouchableOpacity 
          style={[styles.sendBtn, !phone && { opacity: 0.6 }]} 
          onPress={() => phone ? setSuccess(true) : null}
          disabled={!phone}
        >
          <Text style={styles.sendBtnText}>Confirm & Push to Patient</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Upload Choice Modal */}
      <Modal visible={uploadModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContentSmall}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Upload Prescription</Text>
                <TouchableOpacity onPress={() => setUploadModalVisible(false)}>
                  <Text style={{fontSize: 24, color: COLORS.grey}}>✕</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity 
                style={styles.uploadOptionBtn}
                onPress={() => {
                  setUploadModalVisible(false);
                  setUploaded(true);
                }}
              >
                <Text style={{ fontSize: 24, marginRight: 15 }}>📁</Text>
                <Text style={styles.uploadOptionText}>Upload from Files</Text>
              </TouchableOpacity>

              <View style={{height: 15}} />

              <TouchableOpacity 
                style={styles.uploadOptionBtn}
                onPress={() => {
                  setUploadModalVisible(false);
                  setUploaded(true);
                }}
              >
                <Text style={{ fontSize: 24, marginRight: 15 }}>📷</Text>
                <Text style={styles.uploadOptionText}>Click by Camera</Text>
              </TouchableOpacity>
            </View>
        </View>
      </Modal>

      {/* Reminder Modal */}
      <Modal visible={reminderModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Set Reminder</Text>
                <TouchableOpacity onPress={() => { setReminderModalVisible(false); setReminderMedId(null); }}>
                  <Text style={{fontSize: 24, color: COLORS.grey}}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>Select Medicine</Text>
              <View style={styles.chipsRow}>
                {medicines.map(med => (
                  <TouchableOpacity 
                    key={med.id} 
                    style={[styles.chip, reminderMedId === med.id && styles.chipActive]}
                    onPress={() => setReminderMedId(med.id)}
                  >
                     <Text style={[styles.chipText, reminderMedId === med.id && styles.chipTextActive]}>{med.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {reminderMedId && (
                <View style={{ marginTop: 25 }}>
                  <Text style={styles.fieldLabel}>Reminder Date</Text>
                  <TextInput 
                    style={styles.modalInput} 
                    placeholder="DD/MM/YYYY" 
                    placeholderTextColor={COLORS.grey}
                    value={reminderDate}
                    onChangeText={setReminderDate}
                  />

                  <Text style={[styles.fieldLabel, { marginTop: 15 }]}>Reminder Time</Text>
                  <TextInput 
                    style={styles.modalInput} 
                    placeholder="HH:MM AM/PM" 
                    placeholderTextColor={COLORS.grey}
                    value={reminderTime}
                    onChangeText={setReminderTime}
                  />

                  <TouchableOpacity 
                    style={styles.saveModalBtn} 
                    onPress={() => {
                        setRemindersSet(prev => ({...prev, [reminderMedId]: {date: reminderDate, time: reminderTime}}));
                        setReminderMedId(null);
                        setReminderDate('');
                        setReminderTime('');
                        setReminderModalVisible(false);
                    }}
                  >
                    <Text style={styles.saveModalBtnText}>Confirm Reminder</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 15,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  headerTitle: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  scrollContent: { padding: 25, paddingBottom: 50 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.grey, marginBottom: 15, textTransform: 'uppercase', letterSpacing: 1 },
  sectionTitleConfig: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.grey, marginBottom: 15, textTransform: 'uppercase', letterSpacing: 1, marginTop: 10 },
  
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLg, paddingHorizontal: 20, height: 65,
    borderWidth: 1, borderColor: COLORS.lightGrey, marginBottom: 30,
  },
  inputPrefix: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark, marginRight: 10 },
  phoneInput: { flex: 1, fontFamily: FONTS.medium, fontSize: 18, color: COLORS.dark },
  
  actionBtn: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: SIZES.radiusLg, borderWidth: 1, 
    justifyContent: 'center'
  },
  actionBtnText: { fontFamily: FONTS.bold, fontSize: 16 },

  medCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    padding: 20, borderRadius: SIZES.radiusLg, gap: 15,
    borderWidth: 1, borderColor: COLORS.lightGrey,
  },
  medCardActive: {
    borderColor: COLORS.primary,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  medIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.tealLight, alignItems: 'center', justifyContent: 'center' },
  medName: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  medDetails: { flexDirection: 'row', gap: 10, marginTop: 5 },
  medTag: { fontFamily: FONTS.medium, fontSize: 11, color: COLORS.grey, backgroundColor: '#F0F0F0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  
  accordionContent: {
    backgroundColor: '#FAFAFA',
    padding: 20,
    paddingTop: 10,
    borderBottomLeftRadius: SIZES.radiusLg,
    borderBottomRightRadius: SIZES.radiusLg,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: COLORS.primary,
  },
  configCard: { backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg, padding: 20, borderWidth: 1, borderColor: COLORS.lightGrey },
  fieldLabel: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.dark, marginBottom: 12, textTransform: 'uppercase' },
  chipsRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: 'transparent'
  },
  chipActive: { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary },
  chipText: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.grey },
  chipTextActive: { color: COLORS.primary },
  divider: { height: 1, backgroundColor: COLORS.lightGrey, marginVertical: 20 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 25 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { color: COLORS.white, fontSize: 22, fontFamily: FONTS.bold },
  stepCount: { fontFamily: FONTS.bold, fontSize: 24, color: COLORS.dark },
  
  sendBtn: { marginTop: 10, backgroundColor: COLORS.primary, height: 65, borderRadius: 32.5, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowOpacity: 0.3, shadowRadius: 15 },
  sendBtnText: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.white },
  
  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg, padding: 25 },
  modalContentSmall: { backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg, padding: 25, marginHorizontal: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontFamily: FONTS.bold, fontSize: 20, color: COLORS.dark },
  modalInput: { backgroundColor: '#F5F5F5', borderRadius: SIZES.radiusMd, paddingHorizontal: 15, height: 50, fontFamily: FONTS.medium, fontSize: 15, color: COLORS.dark, borderWidth: 1, borderColor: '#E0E0E0' },
  saveModalBtn: { backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: SIZES.radiusLg, marginTop: 25 },
  saveModalBtnText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.white },
  
  uploadOptionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 20, borderRadius: SIZES.radiusLg, borderWidth: 1, borderColor: '#E0E0E0' },
  uploadOptionText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark },

  successContainer: { flex: 1, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', padding: 30 },
  successCard: { backgroundColor: COLORS.white, borderRadius: 40, width: '100%', padding: 40, alignItems: 'center' },
  successIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.tealLight, alignItems: 'center', justifyContent: 'center', marginBottom: 25 },
  successTitle: { fontFamily: FONTS.bold, fontSize: 28, color: COLORS.dark, textAlign: 'center' },
  successSub: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.grey, textAlign: 'center', marginTop: 10, marginBottom: 30 },
  summaryBox: { width: '100%', backgroundColor: '#F8F9FA', borderRadius: 20, padding: 20, gap: 15, marginBottom: 35 },
  summaryItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.grey },
  summaryVal: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.dark },
  doneBtn: { backgroundColor: COLORS.primary, height: 60, width: '100%', borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  doneBtnText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.white },
});
