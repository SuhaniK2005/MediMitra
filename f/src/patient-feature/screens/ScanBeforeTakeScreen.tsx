import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert, Platform, ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { api } from '../../services/api';
import { useStore } from '../../store/useStore';

export default function ScanBeforeTakeScreen() {
  const navigation = useNavigation();
  const { patientId } = useStore();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [medicine, setMedicine] = useState<any>(null);
  const [step, setStep] = useState(1); // 1: Initial, 2: Fetching, 3: Result

  const pickImage = async (useCamera: boolean) => {
    try {
      let res;
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission denied', 'Camera permission is required'); return; }
        res = await ImagePicker.launchCameraAsync({ quality: 0.5 });
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission denied', 'Gallery permission is required'); return; }
        res = await ImagePicker.launchImageLibraryAsync({ quality: 0.5 });
      }
      
      if (!res.canceled && res.assets?.length) {
        setImageUri(res.assets[0].uri);
        handleScan(res.assets[0].uri);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleScan = async (uri: string) => {
    if (!patientId) {
      Alert.alert('Error', 'Patient profile not loaded. Please return to dashboard.');
      return;
    }

    setStep(2);
    setIsProcessing(true);
    try {
      // 1. OCR Scan to get batch number
      const formData = new FormData();
      formData.append('image', { uri, type: 'image/jpeg', name: 'scan.jpg' } as any);
      
      const scanRes = await api.post('/scan/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      const batchNumber = scanRes.data?.result?.batchNumber;

      if (!batchNumber) {
        throw new Error('Could not read batch number from medicine. Please try again with a clearer photo.');
      }

      // 2. Search in backend linked medicines
      const searchRes = await api.post('/medicines/search', {
        batchNumber,
        patientId
      });

      if (searchRes.data.found) {
        setMedicine(searchRes.data.medicine);
        setStep(3);
      } else {
        Alert.alert('Not Found', 'This medicine record was not found in your dashboard. Ask your pharmacist to link it.');
        setStep(1);
      }
    } catch (error: any) {
      const msg = error?.response?.data?.message || error.message || 'Scan failed';
      Alert.alert('Scan Result', msg);
      setStep(1);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 20, color: COLORS.dark }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan & Check</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {step === 1 && (
          <View>
            <Text style={styles.sectionTitle}>Verify Medicine Details</Text>
            <Text style={styles.instrTxt}>Scan the medicine strip to see your personalized instructions and and verify its authenticity.</Text>
            
            <View style={styles.uploadArea}>
              <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary }]} onPress={() => pickImage(true)}>
                <Text style={{ fontSize: 50, marginBottom: 15 }}>📸</Text>
                <Text style={[styles.uploadMainTxt, { color: COLORS.primary }]}>Capture Medicine Strip</Text>
                <Text style={styles.uploadSubTxt}>Ensure batch number is clearly visible</Text>
              </TouchableOpacity>

              <View style={styles.dividerRow}>
                <View style={styles.line} /><Text style={styles.orTxt}>OR</Text><View style={styles.line} />
              </View>

              <TouchableOpacity style={styles.uploadBtn} onPress={() => pickImage(false)}>
                <Text style={{ fontSize: 40, marginBottom: 10 }}>📁</Text>
                <Text style={styles.uploadMainTxt}>Choose from Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.extractingView}>
            <View style={styles.extractIcon}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
            <Text style={styles.extractTitle}>Analyzing Medicine...</Text>
            <Text style={styles.extractSub}>We are verifying the batch number against your records.</Text>
          </View>
        )}

        {step === 3 && medicine && (
          <View>
            <View style={styles.successBadge}>
              <Text style={styles.successBadgeTxt}>✅ Medicine Verified</Text>
            </View>
            
            <View style={styles.medCard}>
              <Text style={styles.medName}>{medicine.name}</Text>
              <Text style={styles.medManuf}>{medicine.manufacturer}</Text>
              
              <View style={styles.divider} />
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Batch No:</Text>
                <Text style={styles.infoValue}>{medicine.batchNumber}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Expiry Date:</Text>
                <Text style={styles.infoValue}>{new Date(medicine.expiryDate).toDateString()}</Text>
              </View>

              <View style={[styles.doseBox, { marginTop: 20 }]}>
                 <Text style={styles.boxTitle}>📋 Instructions</Text>
                 <View style={styles.chipsRow}>
                    {medicine.doseSchedule?.morning && <View style={styles.chip}><Text style={styles.chipText}>Morning</Text></View>}
                    {medicine.doseSchedule?.afternoon && <View style={styles.chip}><Text style={styles.chipText}>Afternoon</Text></View>}
                    {medicine.doseSchedule?.night && <View style={styles.chip}><Text style={styles.chipText}>Night</Text></View>}
                 </View>
                 <Text style={styles.doseInstr}>Take {medicine.doseSchedule?.quantity || 1} dose as prescribed.</Text>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.confirmBtn} 
              onPress={() => setStep(1)}
            >
              <Text style={styles.confirmBtnText}>Scan Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  headerTitle: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  content: { padding: 25 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.grey, marginBottom: 15, textTransform: 'uppercase', letterSpacing: 1, marginTop: 10 },
  instrTxt: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.grey, marginBottom: 30, lineHeight: 20 },
  uploadArea: { gap: 20 },
  uploadBtn: { backgroundColor: COLORS.white, borderRadius: 25, padding: 30, alignItems: 'center', borderWidth: 2, borderStyle: 'dashed', borderColor: COLORS.lightGrey },
  uploadMainTxt: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  uploadSubTxt: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.grey, marginTop: 8 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 15, marginVertical: 10 },
  line: { flex: 1, height: 1, backgroundColor: COLORS.lightGrey },
  orTxt: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.grey },
  extractingView: { flex: 1, alignItems: 'center', paddingTop: 60 },
  extractIcon: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.tealLight, alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  extractTitle: { fontFamily: FONTS.bold, fontSize: 24, color: COLORS.dark },
  extractSub: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.grey, textAlign: 'center', paddingHorizontal: 40, marginTop: 10 },
  successBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.successBg, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginBottom: 20 },
  successBadgeTxt: { color: COLORS.success, fontFamily: FONTS.bold, fontSize: 14 },
  medCard: { backgroundColor: COLORS.white, padding: 25, borderRadius: 24, elevation: 4, shadowOpacity: 0.1, shadowRadius: 10 },
  medName: { fontFamily: FONTS.bold, fontSize: 22, color: COLORS.dark },
  medManuf: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.grey, marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.lightGrey, marginVertical: 20 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  infoLabel: { fontFamily: FONTS.medium, color: COLORS.grey, fontSize: 14 },
  infoValue: { fontFamily: FONTS.bold, color: COLORS.dark, fontSize: 14 },
  doseBox: { backgroundColor: COLORS.background, padding: 20, borderRadius: 16 },
  boxTitle: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.dark, marginBottom: 15 },
  chipsRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  chip: { backgroundColor: COLORS.tealLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  chipText: { fontFamily: FONTS.bold, fontSize: 12, color: COLORS.primary },
  doseInstr: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.grey },
  confirmBtn: { backgroundColor: COLORS.primary, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginTop: 40, elevation: 5 },
  confirmBtnText: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.white },
});
