/**
 * FILE: ScanResultScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard
 *
 * OVERVIEW:
 * Yeh screen historical scans ke liye 5-step premium flow dikhati hai.
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

type Nav = StackNavigationProp<RootStackParamList, 'ScanResult'>;
type ScanResProp = RouteProp<RootStackParamList, 'ScanResult'>;

export default function ScanResultScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<ScanResProp>();
  const { medicineData } = route.params || {};
  
  const medName = medicineData?.name || medicineData?.genericName || 'Metformin 500mg';
  const generic = medicineData?.genericName || 'Metformin Hydrochloride';
  const mfr = medicineData?.manufacturer || 'Sun Pharma';
  const batch = medicineData?.batchNumber || 'BT-2024-MX';
  const expiry = medicineData?.expiryDate ? new Date(medicineData.expiryDate).toLocaleDateString() : '15/06/2026';
  
  const [patientPhone, setPatientPhone] = useState(medicineData?.patientPhone || '');
  const [isLinked, setIsLinked] = useState(false);

  const handleSync = () => {
    if (!patientPhone) {
      Alert.alert('Empty Field', 'Please enter a patient mobile number.');
      return;
    }
    Alert.alert('Success', 'Medicine data synced to patient dashboard ✅');
    setIsLinked(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#1E2A38" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Medicine Analysis</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>✅ Scan Result Details</Text>
          
          {/* STEP 1: Details */}
          <View style={styles.stepBox}>
            <Text style={styles.stepHeader}>1. MEDICINE DETAILS (Clean list)</Text>
            {[
              ['Medicine', medName],
              ['Generic', generic],
              ['Mfr', mfr],
              ['Batch', batch],
              ['Expiry', expiry],
            ].map(([label, value]) => (
              <View key={label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{label}:</Text>
                <Text style={styles.infoValue}>{value}</Text>
              </View>
            ))}
          </View>

          {/* STEP 2: Reminder */}
          <View style={styles.stepBox}>
            <Text style={styles.stepHeader}>2. REMINDER SETTINGS (Easy button)</Text>
            <TouchableOpacity 
              style={styles.reminderBtn}
              onPress={() => Alert.alert('Reminder', 'Reminder settings opened.')}
            >
              <MaterialCommunityIcons name="bell-plus" size={20} color="#22C55E" style={{marginRight: 8}} />
              <Text style={styles.reminderBtnText}>Set Dose Reminder</Text>
            </TouchableOpacity>
          </View>

          {/* STEP 3: Prescription */}
          <View style={styles.stepBoxDashed}>
            <Text style={styles.stepHeader}>3. PRESCRIPTION UPLOAD (Direct section)</Text>
            <TouchableOpacity style={styles.prescriptionArea}>
              <MaterialCommunityIcons name="file-image-outline" size={32} color="#6B7280" />
              <Text style={styles.prescriptionTxt}>Click to View / Change Prescription</Text>
            </TouchableOpacity>
          </View>

          {/* STEP 4: Patient Info */}
          <View style={styles.stepBoxDashed}>
            <Text style={styles.stepHeader}>4. PATIENT NUMBER INPUT (Simple field)</Text>
            <View style={styles.inputRow}>
              <MaterialCommunityIcons name="phone-outline" size={20} color="#6B7280" style={{marginRight: 10}} />
              <Text style={styles.prefix}>+91</Text>
              <TextInput
                style={styles.input}
                placeholder="9876543210"
                placeholderTextColor="#A0AEC0"
                keyboardType="phone-pad"
                maxLength={10}
                value={patientPhone}
                onChangeText={setPatientPhone}
              />
            </View>
          </View>

          {/* STEP 5: Send */}
          <View style={{ marginTop: 10 }}>
            <Text style={styles.stepHeader}>5. SEND & SYNC (Large button)</Text>
            <TouchableOpacity 
              style={[styles.syncBtn, isLinked && { backgroundColor: '#F0FFF4' , borderColor: '#22C55E', borderWidth: 1 }]} 
              onPress={handleSync}
            >
              <MaterialCommunityIcons name={isLinked ? "check-circle" : "sync"} size={22} color={isLinked ? "#22C55E" : "#FFF"} style={{marginRight: 10}} />
              <Text style={[styles.syncBtnText, isLinked && { color: '#22C55E' }]}>
                {isLinked ? 'Synced Successfully' : 'Send & Sync to Patient'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.scanAnother} onPress={() => navigation.navigate('ScanScreen')}>
            <Text style={styles.scanAnotherText}>↺ Scan Another Medicine</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7F9' },
  topBar: {
    paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFF', elevation: 2, shadowOpacity: 0.1,
  },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  topTitle: { fontFamily: FONTS.bold, fontSize: 18, color: '#1E2A38' },
  scrollContent: { paddingBottom: 50 },
  resultCard: { margin: 15, backgroundColor: '#FFFFFF', borderRadius: 28, padding: 20, elevation: 6, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 8 } },
  resultTitle: { fontFamily: FONTS.bold, fontSize: 18, color: '#22C55E', marginBottom: 20, textAlign: 'center' },
  stepBox: { backgroundColor: '#F9FAFB', padding: 20, borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: '#F0F0F0' },
  stepBoxDashed: { marginBottom: 24, backgroundColor: '#F9FAFB', padding: 16, borderRadius: 20, borderStyle: 'dotted', borderWidth: 1, borderColor: '#D1D5DB' },
  stepHeader: { color: '#6B7280', fontFamily: FONTS.bold, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 15 },
  infoRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'center' },
  infoLabel: { fontFamily: FONTS.semiBold, color: '#9CA3AF', width: 80, fontSize: 12 },
  infoValue: { fontFamily: FONTS.bold, color: '#111827', flex: 1, fontSize: 14 },
  reminderBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(34,197,94,0.08)', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)' },
  reminderBtnText: { color: '#22C55E', fontFamily: FONTS.bold, fontSize: 14 },
  prescriptionArea: { height: 100, backgroundColor: '#FFF', borderRadius: 14, borderStyle: 'dashed', borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center', gap: 8 },
  prescriptionTxt: { color: '#6B7280', fontFamily: FONTS.semiBold, fontSize: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 16, height: 60, borderWidth: 1.5, borderColor: '#E5E7EB' },
  prefix: { fontFamily: FONTS.bold, color: '#111827', marginRight: 4, fontSize: 16 },
  input: { flex: 1, color: '#111827', fontFamily: FONTS.bold, fontSize: 16 },
  syncBtn: { backgroundColor: '#22C55E', height: 64, borderRadius: 20, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', elevation: 6, shadowColor: '#22C55E', shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } },
  syncBtnText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 18, letterSpacing: 0.5 },
  scanAnother: { marginTop: 25, alignItems: 'center', paddingVertical: 10 },
  scanAnotherText: { color: '#6B7280', fontFamily: FONTS.bold, fontSize: 14 },
});

