import React, { useState, useRef } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, Image, Alert, ScrollView, Platform, TextInput, Modal, Animated 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as ImagePicker from 'expo-image-picker';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { api } from '../../../services/api';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS } from '../../../constants/colors';

type Nav = StackNavigationProp<RootStackParamList, 'ScanScreen'>;

type MedicineResult = {
  medicineName?: string;
  genericName?: string;
  manufacturer?: string;
  batchNumber?: string;
  expiryDate?: string;
  manufacturingDate?: string;
  id?: string | null;
};

export default function ScanScreen() {
  const navigation = useNavigation<Nav>();
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<{uri?: string, file?: File, data: MedicineResult, id: string | null}[]>([]);
  const [patientPhone, setPatientPhone] = useState('');
  const [prescriptionUri, setPrescriptionUri] = useState<string | null>(null);
  const [prescriptionBase64, setPrescriptionBase64] = useState<string | null>(null);
  const [isLinking, setIsLinking] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, [pulseAnim]);
  const [isLinked, setIsLinked] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Reminder Modal States
  type Period = 'Morning' | 'Afternoon' | 'Night';
  type AddedReminder = { id: string, timeStr: string, foodStr: string, period: Period, tablets: number };
  const [reminderModalVisible, setReminderModalVisible] = useState(false);
  const [activeMed, setActiveMed] = useState<{id: string, name: string} | null>(null);
  const [period, setPeriod] = useState<Period>('Afternoon');
  const [foodInst, setFoodInst] = useState('After Lunch');
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(0);
  const [amPm, setAmPm] = useState<'AM'|'PM'>('AM');
  const [tablets, setTablets] = useState(1);
  const [addedReminders, setAddedReminders] = useState<AddedReminder[]>([]);
  const [isSavingReminder, setIsSavingReminder] = useState(false);
  const [isScanResultVisible, setIsScanResultVisible] = useState(false);
  const [latestResult, setLatestResult] = useState<MedicineResult | null>(null);

  const getDaysRemaining = (expiryDateString: string | undefined) => {
    if (!expiryDateString) return null;
    const today = new Date();
    const expiryDate = new Date(expiryDateString);
    today.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);
    const diffTime = expiryDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatusConfig = (days: number | null) => {
    if (days === null) return { text: 'Unknown', color: '#6B7A8F', icon: 'help-circle' };
    if (days < 0) return { text: 'Expired!', color: '#EF4444', icon: 'close-circle', sub: 'DO NOT USE. Already expired.' };
    if (days === 0) return { text: 'Expires Today!', color: '#F59E0B', icon: 'alert-circle', sub: 'Use with caution today.' };
    if (days <= 7) return { text: 'Expiring Soon!', color: '#EF4444', icon: 'alert-decagram', sub: 'Critical warning.' };
    if (days <= 30) return { text: 'Safe to Use', color: '#F59E0B', icon: 'check-circle', sub: 'Expiring within 30 days.' };
    return { text: 'Safe to Use', color: COLORS.primary, icon: 'check-all', sub: 'This medicine is well within its expiry date.' };
  };

  const getFoodOptions = (p: Period) => {
    if (p === 'Morning') return ['Before Breakfast', 'After Breakfast'];
    if (p === 'Afternoon') return ['Before Lunch', 'After Lunch'];
    return ['Before Dinner', 'After Dinner'];
  };

  const handleSetReminder = () => {
    const timeStr = `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')} ${amPm}`;
    setAddedReminders(prev => [...prev, { id: Date.now().toString(), timeStr, foodStr: foodInst, period, tablets }]);
  };

  const saveReminder = async () => {
    if (!activeMed) return;
    setIsSavingReminder(true);
    try {
      const morning = addedReminders.some(r => r.period === 'Morning');
      const afternoon = addedReminders.some(r => r.period === 'Afternoon');
      const night = addedReminders.some(r => r.period === 'Night');
      
      await api.put(`/medicines/${activeMed.id}`, {
        doseSchedule: {
          morning,
          afternoon,
          night,
          quantity: 1
        }
      });
      Alert.alert('Saved', 'Reminder schedule has been saved for this medicine.');
      setReminderModalVisible(false);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to save reminder');
    } finally {
      setIsSavingReminder(false);
    }
  };

  // Web Live Camera states
  const [isWebCamOpen, setIsWebCamOpen] = useState(false);
  const videoRef = useRef<any>(null);

  const pickImageWeb = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = (e: any) => {
      const files: File[] = Array.from(e.target.files);
      if (files.length) {
        setImageFiles(prev => [...prev, ...files]);
        setImageUris(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
        setResults([]);
        setIsWebCamOpen(false);
      }
    };
    input.click();
  };

  // Web: Start Live Camera
  const startWebCam = async () => {
    setIsWebCamOpen(true);
    setResults([]);
    setImageUris([]);
    setImageFiles([]);
    setTimeout(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        Alert.alert('Camera Error', 'Could not access webcam. Please check permissions.');
        setIsWebCamOpen(false);
      }
    }, 100);
  };

  // Web: Capture Frame
  const captureWebCam = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0);
    
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setImageFiles(prev => [...prev, file]);
        setImageUris(prev => [...prev, URL.createObjectURL(file)]);
        
        // Stop all tracks
        const stream = videoRef.current.srcObject;
        if (stream) {
          stream.getTracks().forEach((track: any) => track.stop());
        }
        setIsWebCamOpen(false);
      }
    }, 'image/jpeg', 0.8);
  };

  // Native: expo-image-picker
  const pickImageNative = async (useCamera: boolean) => {
    try {
      let res;
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission denied', 'Camera permission is required'); return; }
        res = await ImagePicker.launchCameraAsync({ quality: 0.1 });
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission denied', 'Gallery permission is required'); return; }
        res = await ImagePicker.launchImageLibraryAsync({ quality: 0.1, allowsMultipleSelection: true });
      }
      if (!res.canceled && res.assets?.length) {
        const newUris = res.assets.map(a => a.uri);
        setImageUris(prev => [...prev, ...newUris]);
        setImageFiles([]); // Not used on Native
        setResults([]);
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const uploadImage = async () => {
    if (imageUris.length === 0) return;
    setIsProcessing(true);
    setResults([]);
    try {
      const allResults = [];
      // Sequential processing is safer for memory on Native
      for (let idx = 0; idx < imageUris.length; idx++) {
        const uri = imageUris[idx];
        const formData = new FormData();
        
        const name = `image_${idx}.jpg`;
        formData.append('image', {
          uri: uri,
          type: 'image/jpeg',
          name: name,
        } as any);

        try {
          const response = await api.post('/scan/image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000,
          });

          if (response.data?.result) {
            allResults.push({
              uri: uri,
              data: response.data.result,
              id: response.data.medicine?._id || null
            });
          }
        } catch (singleErr) {
          console.log("Single image fail", idx);
        }
      }

      if (allResults.length > 0) {
        setResults(allResults);
        const last = allResults[allResults.length - 1];
        setLatestResult({ ...last.data, id: last.id });
        // CLEAR IMAGES ONLY AT THE VERY END
        setImageUris([]);
      } else {
        Alert.alert('Analysis Failed', 'Could not extract data. Please try a clearer picture.');
      }
      setIsLinked(false);
    } catch (error: any) {
      Alert.alert('Error', 'An unexpected error occurred during scan.');
    } finally {
      setIsProcessing(false);
    }
  };

  const linkToPatient = async () => {
    const validIds = results.map(r => r.id).filter(Boolean);
    if (validIds.length === 0) {
       Alert.alert('Error', 'No valid medicines to link');
       return;
    }
    if (!patientPhone || patientPhone.length < 10) {
      Alert.alert('Invalid', 'Please enter a valid 10-digit phone number');
      return;
    }

    setIsLinking(true);
    try {
      let b64 = null;
      if (prescriptionBase64) {
        b64 = `data:image/jpeg;base64,${prescriptionBase64}`;
      }
      
      await api.post('/medicines/bulk-link', {
        medicineIds: validIds,
        patientPhone,
        prescriptionBase64: b64
      });
      
      setIsLinked(true);
      Alert.alert('Success', `${validIds.length} Medicine(s) linked and shared with patient dashboard`);
    } catch (error: any) {
      const msg = error?.response?.data?.message || error.message || 'Linking failed';
      Alert.alert('Error', msg);
    } finally {
      setIsLinking(false);
    }
  };

  const pickPrescription = async (useCamera: boolean) => {
    try {
      let res;
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission denied', 'Camera permission is required'); return; }
        res = await ImagePicker.launchCameraAsync({ quality: 0.1, base64: true });
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) { Alert.alert('Permission denied', 'Gallery permission is required'); return; }
        res = await ImagePicker.launchImageLibraryAsync({ quality: 0.1, base64: true });
      }
      if (!res.canceled && res.assets?.length) {
        setPrescriptionUri(res.assets[0].uri);
        if (res.assets[0].base64) {
          setPrescriptionBase64(res.assets[0].base64);
        }
        Alert.alert('Success', 'Prescription attached to this session.');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to pick prescription');
    }
  };

  return (
    <ScrollView 
      ref={scrollRef} 
      style={{ flex: 1, backgroundColor: '#F5F7F9' }} 
      contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
      showsVerticalScrollIndicator={true}
    >
      <StatusBar style="light" />

      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={{ paddingHorizontal: 20, paddingTop: 60, paddingBottom: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
          <Text style={{ fontFamily: FONTS.bold, fontSize: 22, color: '#FFFFFF' }}>Medicine Scanner</Text>
          <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: 'rgba(255,255,255,0.9)', marginTop: 4 }}>Scan strip to detect details</Text>
        </View>
      </LinearGradient>

      <Animated.View style={[styles.previewBoxLight, { transform: [{ scale: pulseAnim }] }]}>
        {isWebCamOpen ? (
          <View style={styles.webCamContainer}>
             {Platform.OS === 'web' ? (
               <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 20 }} />
             ) : (
               <Text style={styles.placeholderTextLight}>Camera preview not available</Text>
             )}
             <TouchableOpacity style={styles.captureBtn} onPress={captureWebCam}>
                <View style={styles.captureInner} />
             </TouchableOpacity>
          </View>
        ) : imageUris.length > 0 ? (
          <ScrollView horizontal style={styles.carouselContainer} contentContainerStyle={styles.carouselContent}>
            {imageUris.map((uri, idx) => (
              <View key={uri + idx} style={styles.imageWrapper}>
                <Image source={{ uri }} style={[styles.imagePreviewMulti, { borderRadius: 16 }]} />
                <TouchableOpacity style={styles.removeImgBtn} onPress={() => { setImageUris(p => p.filter((_, i) => i !== idx)); setImageFiles(p => p.filter((_, i) => i !== idx)); }}>
                  <Text style={{color: 'white', fontWeight: 'bold'}}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        ) : (
          <TouchableOpacity 
            style={styles.placeholderContainerLight} 
            onPress={Platform.OS === 'web' ? startWebCam : () => pickImageNative(true)}
            disabled={isProcessing}
          >
            <MaterialCommunityIcons name="line-scan" size={54} color={COLORS.primary} style={{marginBottom:10}} />
            <Text style={styles.placeholderTitleLight}>Tap to Scan</Text>
            <Text style={styles.placeholderSubLight}>Align strip inside frame</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      <View style={{ paddingHorizontal: 20, marginTop: 30, gap: 12 }}>
        {Platform.OS === 'web' ? (
          <>
            <TouchableOpacity style={styles.primaryBtnLight} onPress={startWebCam} disabled={isProcessing || isWebCamOpen}>
              <MaterialCommunityIcons name="camera" size={24} color="#FFF" style={{marginRight: 8}} />
              <Text style={styles.primaryBtnTextLight}>Scan Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtnLight} onPress={pickImageWeb} disabled={isProcessing}>
              <MaterialCommunityIcons name="folder-image" size={24} color="#6B7A8F" style={{marginRight: 8}} />
              <Text style={styles.secondaryBtnTextLight}>Overview Gallery</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.primaryBtnLight} onPress={() => pickImageNative(true)} disabled={isProcessing}>
              <MaterialCommunityIcons name="camera" size={24} color="#FFF" style={{marginRight: 8}} />
              <Text style={styles.primaryBtnTextLight}>Scan Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtnLight} onPress={() => pickImageNative(false)} disabled={isProcessing}>
              <MaterialCommunityIcons name="folder-image" size={24} color="#6B7A8F" style={{marginRight: 8}} />
              <Text style={styles.secondaryBtnTextLight}>Gallery</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {imageUris.length > 0 && !isWebCamOpen && (
        <TouchableOpacity
          style={[styles.uploadBtn, isProcessing && { opacity: 0.6 }]}
          onPress={uploadImage}
          disabled={isProcessing}
        >
          <Text style={styles.uploadBtnText}>
            {isProcessing ? '⏳  Processing Batch...' : `🔍  Analyze ${imageUris.length} Medicine(s)`}
          </Text>
        </TouchableOpacity>
      )}

      {results.length > 0 && (
        <View style={styles.resultCardLight}>
          <Text style={styles.resultTitleLight}>✅ {results.length} Scan(s) Successful</Text>
          
          {/* STEP 1 & 2: Details and Reminders */}
          {results.map((res, idx) => (
            <View key={idx} style={styles.singleResultBlockLight}>
                <Text style={styles.singleResultHeaderLight}>1. MEDICINE DETAILS (Clean list)</Text>
                {[
                  ['Medicine', res.data.medicineName],
                  ['Generic', res.data.genericName],
                  ['Mfr', res.data.manufacturer],
                  ['Batch', res.data.batchNumber],
                  ['Expiry', res.data.expiryDate],
                ].map(([label, value]) =>
                  value ? (
                    <View key={label} style={styles.resultRowSimple}>
                      <Text style={styles.resultLabelSimple}>{label}:</Text>
                      <Text style={styles.resultValueSimple}>{value}</Text>
                    </View>
                  ) : null
                )}

                {res.id && (
                  <View style={{ marginTop: 15, borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 15 }}>
                    <Text style={styles.singleResultHeaderLight}>2. REMINDER SETTINGS (Easy button)</Text>
                    <TouchableOpacity 
                      style={styles.setReminderBtnLight}
                      onPress={() => {
                        setActiveMed({id: res.id!, name: res.data.medicineName || res.data.genericName || 'Medicine'});
                        setReminderModalVisible(true);
                      }}
                    >
                      <MaterialCommunityIcons name="bell-plus" size={20} color={COLORS.primary} style={{marginRight: 8}} />
                      <Text style={styles.setReminderBtnTextLight}>Set Reminder for Patient</Text>
                    </TouchableOpacity>
                  </View>
                )}
            </View>
          ))}

          {/* STEP 3: Prescription */}
          <View style={styles.stepContainerLight}>
            <Text style={styles.singleResultHeaderLight}>3. PRESCRIPTION UPLOAD (Direct section)</Text>
            <View style={styles.btnRowResultSimple}>
              <TouchableOpacity 
                style={[styles.smallBtnLight, prescriptionUri && { borderColor: '#22C55E', backgroundColor: '#F0FFF4' }]} 
                onPress={() => pickPrescription(true)}
              >
                <MaterialCommunityIcons name="camera-outline" size={20} color={prescriptionUri ? '#22C55E' : '#6B7A8F'} />
                <Text style={[styles.smallBtnTextLight, prescriptionUri && { color: '#22C55E' }]}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.smallBtnLight, prescriptionUri && { borderColor: '#22C55E', backgroundColor: '#F0FFF4' }]} 
                onPress={() => pickPrescription(false)}
              >
                <MaterialCommunityIcons name="image-outline" size={20} color={prescriptionUri ? '#22C55E' : '#6B7A8F'} />
                <Text style={[styles.smallBtnTextLight, prescriptionUri && { color: '#22C55E' }]}>Gallery</Text>
              </TouchableOpacity>
            </View>
            {prescriptionUri && (
              <Text style={styles.uploadStatusLight}>✅ Prescription Attached Successfully</Text>
            )}
          </View>
          
          {/* STEP 4: Patient Info */}
          <View style={styles.stepContainerLight}>
            <Text style={styles.singleResultHeaderLight}>4. PATIENT NUMBER INPUT (Simple field)</Text>
            <View style={styles.phoneInputRowLight}>
              <MaterialCommunityIcons name="phone-outline" size={20} color="#6B7A8F" style={{marginRight: 10}} />
              <Text style={styles.phonePrefixLight}>+91</Text>
              <TextInput
                style={styles.phoneInputLight}
                placeholder="Enter 10-digit number"
                placeholderTextColor="#A0AEC0"
                keyboardType="phone-pad"
                maxLength={10}
                value={patientPhone}
                onChangeText={setPatientPhone}
                editable={!isLinked && !isLinking}
              />
            </View>
          </View>

          {/* STEP 5: Send */}
          <View style={{ marginTop: 10 }}>
            <Text style={styles.singleResultHeaderLight}>5. SEND & SYNC (Large button)</Text>
            <TouchableOpacity
              style={[styles.shareBtnLight, (isLinked || !patientPhone) && { opacity: 0.6 }]}
              onPress={linkToPatient}
              disabled={isLinked || isLinking || !patientPhone}
            >
              <MaterialCommunityIcons name="send-check" size={22} color="#FFF" style={{marginRight: 10}} />
              <Text style={styles.shareBtnTextLight}>
                {isLinking ? 'Sending...' : isLinked ? 'Data Sent Successfully ✅' : 'Send & Sync Result'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.resultActionsLight}>
            <TouchableOpacity
              style={styles.actionBtnSecondaryLight}
              onPress={() => { setResults([]); setImageUris([]); setImageFiles([]); setPatientPhone(''); setIsLinked(false); }}
            >
              <Text style={styles.actionBtnTextSecondaryLight}>↺ Scan New Medicine</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      {/* Spacer to ensure scrolling room on all devices */}
      <View style={{ height: 100 }} />

      {/* Reminder Modal */}
      <Modal visible={reminderModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlayNew}>
          <View style={styles.modalContentNew}>
            {/* Header */}
            <View style={styles.modalHeaderTeal}>
              <TouchableOpacity onPress={() => setReminderModalVisible(false)} style={styles.modalBackBtn}>
                <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.white} />
              </TouchableOpacity>
              <View style={{ flex: 1, paddingLeft: 10 }}>
                <Text style={styles.modalHeaderTitleTeal}>Reminder and Dosage Set</Text>
                <Text style={styles.modalSubTitleTeal}>Customize for Patient</Text>
              </View>
              <TouchableOpacity onPress={() => setReminderModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={26} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            {/* Scrollable Content */}
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 100, backgroundColor: COLORS.white }}>
              
              {/* Tabs */}
              <View style={styles.tabsRow}>
                {(['Morning', 'Afternoon', 'Night'] as Period[]).map((p) => (
                  <TouchableOpacity 
                    key={p} 
                    style={[styles.tabBtn, period === p && styles.tabBtnActive]} 
                    onPress={() => { setPeriod(p); setFoodInst(getFoodOptions(p)[0]); }}
                  >
                    <Text style={[styles.tabText, period === p && styles.tabTextActive]}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.periodLabel}>{period}:</Text>
              
              {/* Food Chips */}
              <View style={styles.foodChipsRow}>
                {getFoodOptions(period).map((f) => (
                  <TouchableOpacity key={f} style={[styles.foodChip, foodInst === f && styles.foodChipActive]} onPress={() => setFoodInst(f)}>
                    <Text style={[styles.foodChipText, foodInst === f && styles.foodChipTextActive]}>{f}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Time Picker */}
              <View style={styles.timePickerContainer}>
                <View style={styles.timePickerRow}>
                  <View style={styles.timeUnitCol}>
                    <TouchableOpacity onPress={() => setHour((h) => (h % 12) + 1)}><Text style={styles.timeArrowTeal}>▲</Text></TouchableOpacity>
                    <View style={styles.timeValueBox}><Text style={styles.timeValueText}>{String(hour).padStart(2, '0')}</Text></View>
                    <TouchableOpacity onPress={() => setHour((h) => (h === 1 ? 12 : h - 1))}><Text style={styles.timeArrowTeal}>▼</Text></TouchableOpacity>
                  </View>
                  <Text style={styles.timeColon}>:</Text>
                  <View style={styles.timeUnitCol}>
                    <TouchableOpacity onPress={() => setMinute((m) => (m + 5) % 60)}><Text style={styles.timeArrowTeal}>▲</Text></TouchableOpacity>
                    <View style={styles.timeValueBox}><Text style={styles.timeValueText}>{String(minute).padStart(2, '0')}</Text></View>
                    <TouchableOpacity onPress={() => setMinute((m) => (m - 5 + 60) % 60)}><Text style={styles.timeArrowTeal}>▼</Text></TouchableOpacity>
                  </View>
                  <View style={[styles.timeUnitCol, {marginLeft: 20}]}>
                    <TouchableOpacity onPress={() => setAmPm(a => a === 'AM' ? 'PM' : 'AM')}><Text style={styles.timeArrowTeal}>▲</Text></TouchableOpacity>
                    <View style={styles.timeValueBox}><Text style={[styles.timeValueText, {color: COLORS.primary}]}>{amPm}</Text></View>
                    <TouchableOpacity onPress={() => setAmPm(a => a === 'AM' ? 'PM' : 'AM')}><Text style={styles.timeArrowTeal}>▼</Text></TouchableOpacity>
                  </View>
                </View>

                {/* Tablets Stepper inside TimePicker area */}
                <View style={styles.stepperWrapper}>
                  <Text style={styles.stepperLabel}>💊 Tablets:</Text>
                  <View style={styles.stepperControls}>
                    <TouchableOpacity style={styles.stepBtnSmall} onPress={() => setTablets(Math.max(1, tablets - 1))}><Text style={styles.stepBtnTextSmall}>−</Text></TouchableOpacity>
                    <Text style={styles.stepCountText}>{tablets}</Text>
                    <TouchableOpacity style={styles.stepBtnSmall} onPress={() => setTablets(tablets + 1)}><Text style={styles.stepBtnTextSmall}>+</Text></TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity style={styles.setBtn} onPress={handleSetReminder}>
                  <Text style={styles.setBtnText}>SET</Text>
                </TouchableOpacity>
              </View>

              {/* Added Reminders List */}
              <Text style={styles.setRemindersHeader}>SET REMINDERS:</Text>
              {addedReminders.length === 0 ? (
                <Text style={styles.noRemindersText}>No reminders set yet</Text>
              ) : (
                addedReminders.map((rem, idx) => (
                  <View key={rem.id} style={styles.reminderCardItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.remCardTitle}>{activeMed?.name || 'Medicine'}</Text>
                      <Text style={styles.remCardSub}>{rem.timeStr} • {rem.foodStr} • {rem.tablets} Pill(s)</Text>
                    </View>
                    <TouchableOpacity onPress={() => setAddedReminders(p => p.filter(x => x.id !== rem.id))}>
                      <Text style={styles.remRemoveText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>

            {/* Bottom Save Button */}
            <View style={styles.bottomSaveContainer}>
              <TouchableOpacity style={styles.bottomSaveBtn} onPress={saveReminder} disabled={isSavingReminder}>
                <MaterialCommunityIcons name="bell-ring" size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={styles.bottomSaveBtnText}>{isSavingReminder ? 'Saving...' : 'Save Reminder'}</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

      {/* Scan Result Popup (Hackathon Ready) */}
      <Modal visible={isScanResultVisible} transparent animationType="fade">
        <View style={styles.modalOverlayDim}>
          <View style={styles.scanResultCard}>
            {(() => {
              const days = getDaysRemaining(latestResult?.expiryDate);
              const config = getStatusConfig(days);
              return (
                <>
                  <View style={[styles.statusHeader, { backgroundColor: config.color }]}>
                    <Text style={styles.statusTitle}>{config.text}</Text>
                    <TouchableOpacity 
                      style={styles.modalCloseBtn}
                      onPress={() => setIsScanResultVisible(false)}
                    >
                      <MaterialCommunityIcons name="close" size={20} color="#FFF" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.scanResultBody}>
                    <Text style={styles.medNameValue}>{latestResult?.medicineName || latestResult?.genericName || 'Medicine detected'}</Text>
                    
                    <View style={styles.scanInfoRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.scanInfoLabel}>EXPIRY DATE</Text>
                        <Text style={[styles.scanInfoValue, { color: config.color }]}>
                          {latestResult?.expiryDate ? new Date(latestResult.expiryDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
                        </Text>
                      </View>
                      <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Text style={styles.scanInfoLabel}>BATCH NO.</Text>
                        <Text style={styles.scanInfoValue}>{latestResult?.batchNumber || 'N/A'}</Text>
                      </View>
                    </View>

                    <View style={styles.daysBadge}>
                      <Text style={[styles.daysNumBig, { color: config.color }]}>
                        {days === null ? '--' : days < 0 ? '0' : days}
                      </Text>
                      <Text style={styles.daysTxtSub}>
                        {days === null ? 'No Date' : days < 0 ? 'Medicine Expired' : days === 0 ? 'Expires Today' : 'Days remaining'}
                      </Text>
                    </View>

                    <View style={styles.popupBtnRow}>
                      <TouchableOpacity 
                        style={[styles.popupBtn, { backgroundColor: config.color }]} 
                        onPress={() => { 
                          setIsScanResultVisible(false); 
                          if (latestResult?.id) {
                            setActiveMed({id: latestResult.id, name: latestResult.medicineName || latestResult.genericName || 'Medicine'});
                            setReminderModalVisible(true);
                          } else {
                            // If no ID (mock/fallback), we can still show a generic setup or scroll down
                            Alert.alert('Info', 'Medicine details stored. You can set a reminder from the list below.');
                          }
                        }}
                      >
                        <MaterialCommunityIcons name="bell-plus" size={18} color="#FFF" style={{ marginRight: 6 }} />
                        <Text style={styles.popupBtnText}>Set Reminder</Text>
                      </TouchableOpacity>

                      <TouchableOpacity 
                        style={[styles.popupBtn, { backgroundColor: '#4B5563' }]} 
                        onPress={() => { 
                          setIsScanResultVisible(false); 
                          pickPrescription(true); 
                        }}
                      >
                        <MaterialCommunityIcons name="file-plus" size={18} color="#FFF" style={{ marginRight: 6 }} />
                        <Text style={styles.popupBtnText}>Prescription</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              );
            })()}
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7F9' },
  scrollContent: { flexGrow: 1, paddingBottom: 150 },
  topBar: {
    paddingTop: 40, paddingHorizontal: 20, paddingBottom: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  topTitle: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.white },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  iconTxt: { fontSize: 18, color: COLORS.white },
  previewBox: {
    marginHorizontal: 20, height: 260, backgroundColor: '#1A1A1A',
    borderRadius: 24, justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
    borderWidth: 2, borderColor: '#4CAF50', borderStyle: 'dashed',
  },
  previewBoxLight: { marginHorizontal: 20, marginTop: 30, height: 260, backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed', elevation: 6, shadowColor: COLORS.primary, shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  placeholderContainerLight: { justifyContent: 'center', alignItems: 'center' },
  placeholderTitleLight: { fontFamily: FONTS.bold, fontSize: 18, color: '#1E2A38' },
  placeholderSubLight: { fontFamily: FONTS.medium, fontSize: 13, color: '#6B7A8F', marginTop: 4 },
  placeholderTextLight: { color: '#6B7A8F', fontFamily: FONTS.medium },
  primaryBtnLight: { backgroundColor: COLORS.primary, borderRadius: 30, height: 55, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  primaryBtnTextLight: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 16 },
  secondaryBtnLight: { backgroundColor: '#FFFFFF', borderRadius: 30, height: 55, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB' },
  secondaryBtnTextLight: { color: '#6B7A8F', fontFamily: FONTS.semiBold, fontSize: 16 },
  imagePreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderContainer: { alignItems: 'center' },
  placeholderEmoji: { fontSize: 40, marginBottom: 10 },
  placeholderText: { color: COLORS.grey, fontFamily: FONTS.medium },
  btnRow: { flexDirection: 'row', gap: 12, marginHorizontal: 20, marginTop: 24 },
  btn: { flex: 1, backgroundColor: '#2C2B2B', padding: 16, borderRadius: 16, alignItems: 'center' },
  btnText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 14 },
  uploadBtn: {
    marginHorizontal: 20, marginTop: 20,
    backgroundColor: COLORS.primary, padding: 18, borderRadius: 30, alignItems: 'center',
    elevation: 4, shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }
  },
  uploadBtnText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 16 },
  
  // Result Styles Premium Light
  resultCardLight: { margin: 15, backgroundColor: '#FFFFFF', borderRadius: 28, padding: 20, elevation: 6, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 8 } },
  resultTitleLight: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.primary, marginBottom: 20, textAlign: 'center' },
  singleResultBlockLight: { backgroundColor: '#F9FAFB', padding: 20, borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: '#F0F0F0' },
  singleResultHeaderLight: { color: '#6B7280', fontFamily: FONTS.bold, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 15 },
  resultRowSimple: { flexDirection: 'row', marginBottom: 10, alignItems: 'center' },
  resultLabelSimple: { fontFamily: FONTS.semiBold, color: '#9CA3AF', width: 80, fontSize: 12 },
  resultValueSimple: { fontFamily: FONTS.bold, color: '#111827', flex: 1, fontSize: 14 },
  setReminderBtnLight: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(31,175,139,0.08)', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(31,175,139,0.2)' },
  setReminderBtnTextLight: { color: COLORS.primary, fontFamily: FONTS.bold, fontSize: 14 },
  stepContainerLight: { marginBottom: 24, backgroundColor: '#F9FAFB', padding: 16, borderRadius: 20, borderStyle: 'dotted', borderWidth: 1, borderColor: '#D1D5DB' },
  btnRowResultSimple: { flexDirection: 'row', gap: 12 },
  smallBtnLight: { flex: 1, backgroundColor: '#FFFFFF', height: 50, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', flexDirection: 'row', justifyContent: 'center', gap: 8, elevation: 1 },
  smallBtnTextLight: { color: '#4B5563', fontFamily: FONTS.bold, fontSize: 14 },
  uploadStatusLight: { color: COLORS.primary, fontFamily: FONTS.bold, fontSize: 12, marginTop: 10, textAlign: 'center' },
  phoneInputRowLight: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16, height: 60, borderWidth: 1.5, borderColor: '#E5E7EB' },
  phonePrefixLight: { fontFamily: FONTS.bold, color: '#111827', marginRight: 4, fontSize: 16 },
  phoneInputLight: { flex: 1, color: '#111827', fontFamily: FONTS.bold, fontSize: 16 },
  shareBtnLight: { backgroundColor: COLORS.primary, height: 64, borderRadius: 20, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', elevation: 6, shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } },
  shareBtnTextLight: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 18, letterSpacing: 0.5 },
  resultActionsLight: { marginTop: 15 },
  actionBtnSecondaryLight: { backgroundColor: 'transparent', padding: 12, alignItems: 'center' },
  actionBtnTextSecondaryLight: { color: '#64748B', fontFamily: FONTS.bold, fontSize: 14 },

  webCamContainer: { width: '100%', height: '100%', position: 'relative', backgroundColor: '#000', borderRadius: 20 },
  captureBtn: { position: 'absolute', bottom: 20, alignSelf: 'center', width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.3)', padding: 5, borderWidth: 2, borderColor: '#FFF' },
  captureInner: { flex: 1, backgroundColor: '#FFF', borderRadius: 30 },
  carouselContainer: { width: '100%' },
  carouselContent: { alignItems: 'center', paddingVertical: 10, paddingLeft: 20 },
  imageWrapper: { width: 150, height: 200, marginRight: 15, position: 'relative' },
  imagePreviewMulti: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeImgBtn: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(0,0,0,0.5)', width: 25, height: 25, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },

  // Modal Header/Utility Styles
  modalOverlayNew: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContentNew: { backgroundColor: COLORS.white, height: '90%', borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' },
  modalHeaderTeal: { backgroundColor: COLORS.primary, padding: 20, flexDirection: 'row', alignItems: 'center' },
  modalBackBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  modalHeaderTitleTeal: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 18 },
  modalSubTitleTeal: { color: COLORS.white, fontFamily: FONTS.regular, fontSize: 13, opacity: 0.9 },
  tabsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#F0F4F8', marginHorizontal: 4, borderRadius: 20 },
  tabBtnActive: { backgroundColor: 'rgba(31,175,139,0.1)', borderWidth: 1, borderColor: COLORS.primary },
  tabText: { fontFamily: FONTS.medium, color: COLORS.grey, fontSize: 14 },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  periodLabel: { fontFamily: FONTS.bold, color: '#1E2A38', fontSize: 16, marginBottom: 10 },
  foodChipsRow: { flexDirection: 'row', gap: 10, marginBottom: 30 },
  foodChip: { backgroundColor: '#F0F4F8', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  foodChipActive: { backgroundColor: 'transparent', borderWidth: 1, borderColor: COLORS.primary },
  foodChipText: { color: COLORS.grey, fontFamily: FONTS.medium, fontSize: 14 },
  foodChipTextActive: { color: COLORS.primary },
  timePickerContainer: { alignItems: 'center', marginBottom: 30 },
  timePickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  timeUnitCol: { alignItems: 'center' },
  timeArrowTeal: { color: COLORS.primary, fontSize: 24, padding: 5 },
  timeValueBox: { backgroundColor: COLORS.white, elevation: 2, shadowColor: '#000', shadowOffset: {width:0, height:1}, shadowOpacity: 0.1, shadowRadius: 3, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 15, marginVertical: 5 },
  timeValueText: { fontFamily: FONTS.bold, fontSize: 32, color: '#1E2A38' },
  timeColon: { fontFamily: FONTS.bold, fontSize: 40, color: '#1E2A38', marginHorizontal: 10, marginTop: -10 },
  stepperWrapper: { flexDirection: 'row', alignItems: 'center', marginTop: 20, backgroundColor: '#F0F4F8', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 12 },
  stepperLabel: { fontFamily: FONTS.semiBold, color: '#1E2A38', fontSize: 14, marginRight: 15 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  stepBtnSmall: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  stepBtnTextSmall: { color: COLORS.white, fontSize: 18, fontFamily: FONTS.bold },
  stepCountText: { fontFamily: FONTS.bold, fontSize: 20, color: '#1E2A38', minWidth: 20, textAlign: 'center' },
  setBtn: { backgroundColor: COLORS.primary, paddingVertical: 12, paddingHorizontal: 40, borderRadius: 25, marginTop: 20 },
  setBtnText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 16 },
  setRemindersHeader: { fontFamily: FONTS.bold, color: '#1E2A38', fontSize: 14, textTransform: 'uppercase', marginBottom: 15 },
  noRemindersText: { textAlign: 'center', color: COLORS.grey, fontFamily: FONTS.medium, marginTop: 10 },
  reminderCardItem: { flexDirection: 'row', backgroundColor: COLORS.white, padding: 15, borderRadius: 12, elevation: 1, shadowColor: '#000', shadowOffset: {width: 0, height: 1}, shadowOpacity: 0.1, shadowRadius: 2, borderWidth: 1, borderColor: '#EEE', alignItems: 'center', marginBottom: 10 },
  remCardTitle: { fontFamily: FONTS.bold, color: '#1E2A38', fontSize: 16, marginBottom: 4 },
  remCardSub: { fontFamily: FONTS.medium, color: COLORS.primary, fontSize: 13 },
  remRemoveText: { color: '#FF4D4D', fontFamily: FONTS.bold, fontSize: 14 },
  bottomSaveContainer: { padding: 20, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: '#EEE' },
  bottomSaveBtn: { backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  bottomSaveBtnText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 18 },
  
  // Scan Result Popup Styles
  modalOverlayDim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  scanResultCard: { width: '80%', backgroundColor: '#FFFFFF', borderRadius: 24, overflow: 'hidden', elevation: 20, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 30 },
  statusHeader: { paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  statusTitle: { fontFamily: FONTS.bold, fontSize: 18, color: '#FFFFFF' },
  modalCloseBtn: { position: 'absolute', right: 15, padding: 5 },
  statusSub: { display: 'none' }, // Removed
  scanResultBody: { padding: 20, alignItems: 'center' },
  medNameValue: { fontFamily: FONTS.bold, fontSize: 18, color: '#1E2A38', textAlign: 'center', marginBottom: 15 },
  scanInfoRow: { flexDirection: 'row', width: '100%', marginBottom: 15 },
  scanInfoLabel: { fontFamily: FONTS.bold, fontSize: 11, color: '#9CA3AF', letterSpacing: 0.5, marginBottom: 4 },
  scanInfoValue: { fontFamily: FONTS.bold, fontSize: 14, color: '#1E2A38' },
  daysBadge: { width: '100%', backgroundColor: '#F9FAFB', paddingVertical: 12, borderRadius: 16, alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#F0F0F0' },
  daysNumBig: { fontFamily: FONTS.bold, fontSize: 32, color: COLORS.primary },
  daysTxtSub: { fontFamily: FONTS.bold, fontSize: 12, color: '#6B7A8F', marginTop: -2 },
  scanAgainBtn: { width: '100%', height: 55, borderRadius: 28, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowOpacity: 0.2 },
  scanAgainText: { fontFamily: FONTS.bold, fontSize: 16, color: '#FFFFFF' },
  popupBtnRow: { flexDirection: 'row', gap: 10, marginTop: 10, width: '100%' },
  popupBtn: { flex: 1, height: 50, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 2 },
  popupBtnText: { fontFamily: FONTS.bold, fontSize: 13, color: '#FFFFFF' },
});


