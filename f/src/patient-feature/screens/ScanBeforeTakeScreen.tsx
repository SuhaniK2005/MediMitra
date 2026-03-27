import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Image, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES } from '../constants/colors';

export default function ScanBeforeTakeScreen() {
  const navigation = useNavigation();
  const [phone, setPhone] = useState('');
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [step, setStep] = useState(1); // 1: Upload, 2: Extracting, 3: Edit List

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera permission is needed to capture prescriptions.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      handleUpload();
    }
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Media library permission is needed to upload prescriptions.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      handleUpload();
    }
  };

  const handleUpload = () => {
    setUploading(true);
    setStep(2);
    setTimeout(() => {
      setStep(3);
      setUploading(false);
    }, 2500);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 20, color: COLORS.dark }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Prescription</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {step === 1 && (
          <View>
            <Text style={styles.sectionTitle}>Link to Patient</Text>
            <View style={styles.phoneInput}>
              <Text style={styles.prefix}>+91</Text>
              <TextInput
                style={styles.inputField}
                placeholder="Patient Number"
                placeholderTextColor={COLORS.grey}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <Text style={styles.sectionTitle}>Capture or Select</Text>
            <View style={styles.uploadArea}>
              <TouchableOpacity style={styles.uploadBtn} onPress={openGallery}>
                <Text style={{ fontSize: 50, marginBottom: 15 }}>📄</Text>
                <Text style={styles.uploadMainTxt}>Upload File / Image</Text>
                <Text style={styles.uploadSubTxt}>Supported: PNG, JPG, PDF</Text>
              </TouchableOpacity>
              
              <View style={styles.dividerRow}>
                <View style={styles.line} /><Text style={styles.orTxt}>OR</Text><View style={styles.line} />
              </View>

              <TouchableOpacity 
                style={[styles.uploadBtn, { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary }]} 
                onPress={openCamera}
              >
                <Text style={{ fontSize: 50, marginBottom: 15 }}>📸</Text>
                <Text style={[styles.uploadMainTxt, { color: COLORS.primary }]}>Capture Prescription</Text>
                <Text style={styles.uploadSubTxt}>High quality photo ensures accuracy</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.extractingView}>
            <View style={styles.extractIcon}>
              <Text style={{ fontSize: 60 }}>🔍</Text>
            </View>
            <Text style={styles.extractTitle}>Extracting Data...</Text>
            <Text style={styles.extractSub}>Our AI is reading the prescription medicines and doses.</Text>
            <View style={styles.loadingBar}>
              <LinearGradient
                colors={[COLORS.primary, COLORS.primaryDark]}
                style={{ width: '60%', height: '100%', borderRadius: 5 }}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>
          </View>
        )}

        {step === 3 && (
          <View>
            <View style={styles.successBadge}>
              <Text style={styles.successBadgeTxt}>✅ 3 Medicines Found</Text>
            </View>
            
            <Text style={styles.sectionTitle}>Extracted List</Text>
            {[
              { name: 'Metformin 500mg', dose: '1-0-1' },
              { name: 'Amlodipine 5mg', dose: '0-0-1' },
              { name: 'Atorvastatin 10mg', dose: '0-0-1' },
            ].map((item, idx) => (
              <View key={idx} style={styles.medItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.medItemName}>{item.name}</Text>
                  <Text style={styles.medItemDose}>{item.dose} (Morning-Afternoon-Night)</Text>
                </View>
                <TouchableOpacity style={styles.editBtn}>
                  <Text style={{ color: COLORS.primary, fontFamily: FONTS.bold }}>Edit</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity 
              style={styles.confirmBtn} 
              onPress={() => navigation.navigate('ShopkeeperTabs' as never)}
            >
              <Text style={styles.confirmBtnText}>Confirm & Inform Patient</Text>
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
  phoneInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, height: 60, borderRadius: 15, paddingHorizontal: 15, borderWidth: 1, borderColor: COLORS.lightGrey, marginBottom: 30 },
  prefix: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark, marginRight: 10 },
  inputField: { flex: 1, fontFamily: FONTS.medium, fontSize: 16, color: COLORS.dark },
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
  loadingBar: { width: '80%', height: 10, backgroundColor: COLORS.lightGrey, borderRadius: 5, marginTop: 40, overflow: 'hidden' },
  successBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.successBg, paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginBottom: 20 },
  successBadgeTxt: { color: COLORS.success, fontFamily: FONTS.bold, fontSize: 14 },
  medItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 20, borderRadius: 20, marginBottom: 15, elevation: 2 },
  medItemName: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark },
  medItemDose: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.grey, marginTop: 4 },
  editBtn: { padding: 10 },
  confirmBtn: { backgroundColor: COLORS.primary, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginTop: 40, elevation: 5 },
  confirmBtnText: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.white },
});
