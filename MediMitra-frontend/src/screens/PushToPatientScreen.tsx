import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Animated,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../constants/colors';

type DoseTime = 'Morning' | 'Afternoon' | 'Night';
type FoodInstruction = 'After Food' | 'Before Food';

export default function PushToPatientScreen() {
  const navigation = useNavigation();
  const [phone, setPhone] = useState('');
  const [times, setTimes] = useState<DoseTime[]>(['Morning', 'Night']);
  const [food, setFood] = useState<FoodInstruction>('After Food');
  const [tablets, setTablets] = useState(1);
  const [success, setSuccess] = useState(false);

  const toggleTime = (t: DoseTime) => setTimes((prev) =>
    prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
  );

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

        {/* Medicine Preview Card */}
        <Text style={styles.sectionTitle}>2. Medicine Preview</Text>
        <View style={styles.medCard}>
          <View style={styles.medIcon}>
            <Text style={{ fontSize: 24 }}>💊</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.medName}>Metformin 500mg</Text>
            <View style={styles.medDetails}>
              <Text style={styles.medTag}>Expiry: June 2026</Text>
              <Text style={styles.medTag}>Batch: BT-24-MF</Text>
            </View>
          </View>
        </View>

        {/* Dose Config */}
        <Text style={styles.sectionTitle}>3. Dose Configuration</Text>
        <View style={styles.configCard}>
          <Text style={styles.fieldLabel}>Dose Timing</Text>
          <View style={styles.chipsRow}>
            {(['Morning', 'Afternoon', 'Night'] as DoseTime[]).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.chip, times.includes(t) && styles.chipActive]}
                onPress={() => toggleTime(t)}
              >
                <Text style={[styles.chipText, times.includes(t) && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.divider} />

          <Text style={styles.fieldLabel}>Tablets per Dose</Text>
          <View style={styles.stepper}>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setTablets(Math.max(1, tablets - 1))}>
              <Text style={styles.stepBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.stepCount}>{tablets}</Text>
            <TouchableOpacity style={styles.stepBtn} onPress={() => setTablets(tablets + 1)}>
              <Text style={styles.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <Text style={styles.fieldLabel}>Food Instruction</Text>
          <View style={styles.chipsRow}>
            {(['After Food', 'Before Food'] as FoodInstruction[]).map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.chip, food === f && styles.chipActive]}
                onPress={() => setFood(f)}
              >
                <Text style={[styles.chipText, food === f && styles.chipTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity 
          style={[styles.sendBtn, !phone && { opacity: 0.6 }]} 
          onPress={() => phone ? setSuccess(true) : null}
          disabled={!phone}
        >
          <Text style={styles.sendBtnText}>Confirm & Send SMS</Text>
        </TouchableOpacity>
      </ScrollView>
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
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLg, paddingHorizontal: 20, height: 65,
    borderWidth: 1, borderColor: COLORS.lightGrey, marginBottom: 30,
  },
  inputPrefix: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark, marginRight: 10 },
  phoneInput: { flex: 1, fontFamily: FONTS.medium, fontSize: 18, color: COLORS.dark },
  medCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    padding: 20, borderRadius: SIZES.radiusLg, gap: 15, marginBottom: 30,
    borderWidth: 1, borderColor: COLORS.lightGrey,
  },
  medIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.tealLight, alignItems: 'center', justifyContent: 'center' },
  medName: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  medDetails: { flexDirection: 'row', gap: 10, marginTop: 5 },
  medTag: { fontFamily: FONTS.medium, fontSize: 11, color: COLORS.grey, backgroundColor: '#F0F0F0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  configCard: { backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg, padding: 20, marginBottom: 40, borderWidth: 1, borderColor: COLORS.lightGrey },
  fieldLabel: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.dark, marginBottom: 12 },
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
  sendBtn: { backgroundColor: COLORS.primary, height: 65, borderRadius: 32.5, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowOpacity: 0.3, shadowRadius: 15 },
  sendBtnText: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.white },
  // Success states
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
