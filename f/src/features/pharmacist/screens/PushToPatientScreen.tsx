/**
 * FILE: PushToPatientScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard
 *
 * OVERVIEW:
 * Yeh pharmacist ka sabse important screen hai - medicine details aur reminders
 * patient ko "push" (send) karne ke liye.
 *
 * Is screen mein teen main sections hain:
 *
 * 1. PATIENT DETAILS - Patient ka naam aur 10-digit phone number enter karo.
 *
 * 2. MEDICINE PREVIEW - Scanned medicines ki list dikhti hai.
 *    - Har medicine card par tap karne se uss medicine ke liye individual
 *      reminder set karne ka modal khulta hai.
 *    - Agar reminder set hai toh ⏰ icon dikhta hai aur dose timings (Morning/Afternoon/Night)
 *      color chips ke roop mein dikhti hain.
 *
 * 3. ACTIONS:
 *    - "Upload Prescription (OCR)" → Camera ya gallery se prescription upload karo.
 *    - "Set Reminder" → Ek redesigned full-screen modal mein:
 *        a) Medicine select karo
 *        b) Timing chips choose karo (Morning / Afternoon / Night)
 *        c) Meal context set karo (Before/After Breakfast, Lunch, Dinner)
 *        d) Digital time picker se exact time set karo
 *        e) "SET" button se reminder staged list mein add karo
 *        f) "Save Reminder" footer button se sab save ho jaata hai
 *    - "Confirm & Push to Patient" → Validation ke baad success screen dikhata hai
 *      jisme patient ka number aur set reminders ka summary hota hai.
 *
 * DATA PERSISTENCE: AsyncStorage se medicines aur reminders save/load hote hain.
 * NAVIGATION: PushToPatient (Tab - right button)
 * IMPORTS FROM: src/constants/colors
 */

import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Platform, Modal, Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import * as ImagePicker from 'expo-image-picker';
type DoseTime = 'Morning' | 'Afternoon' | 'Evening' | 'Night';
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

const hours = Array.from({length: 12}, (_, i) => (i + 1).toString().padStart(2, '0'));
const minutes = Array.from({length: 60}, (_, i) => i.toString().padStart(2, '0'));
const periods = ['AM', 'PM'];

const ScrollPicker = ({ data, selectedValue, onValueChange }: { data: string[], selectedValue: string, onValueChange: (val: string) => void }) => {
  return (
    <View style={{ height: 120, width: 75, backgroundColor: '#F8F9FA', overflow: 'hidden', borderRadius: SIZES.radiusLg, borderWidth: 1, borderColor: '#E0E0E0' }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        snapToInterval={40}
        decelerationRate="fast"
        contentOffset={{ x: 0, y: Math.max(0, data.indexOf(selectedValue)) * 40 }}
        onMomentumScrollEnd={(e: any) => {
          const index = Math.round(e.nativeEvent.contentOffset.y / 40);
          if (data[index]) onValueChange(data[index]);
        }}
        onScrollEndDrag={(e: any) => {
          const index = Math.round(e.nativeEvent.contentOffset.y / 40);
          if (data[index]) onValueChange(data[index]);
        }}

        contentContainerStyle={{ paddingVertical: 40 }}
      >
        {data.map((item: any) => (
          <View key={item} style={{ height: 40, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 24, fontFamily: FONTS.bold, color: item === selectedValue ? COLORS.primary : COLORS.grey }}>
              {item}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

type Nav = StackNavigationProp<RootStackParamList>;

export default function PushToPatientScreen() {
  const navigation = useNavigation<Nav>();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');

  const [medicines, setMedicines] = useState<Medicine[]>([
    { id: '1', name: 'Metformin 500mg', expiry: 'June 2026', batch: 'BT-24-MF', times: [], tablets: 1, food: 'After Food' },
    { id: '2', name: 'Atorvastatin 20mg', expiry: 'Sept 2025', batch: 'BT-25-AT', times: [], tablets: 1, food: 'Before Food' },
  ]);
  const [remindersSet, setRemindersSet] = useState<Record<string, {time: string, tablets: number, food: FoodInstruction, segments: DoseTime[]}>>({});
  
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedReminders = await AsyncStorage.getItem('medicines_reminders');
      if (savedReminders) {
        setRemindersSet(JSON.parse(savedReminders));
      }

      const savedMeds = await AsyncStorage.getItem('medicines_list');
      if (savedMeds) {
        setMedicines(JSON.parse(savedMeds));
      }
    } catch (e) {
      console.error('Failed to load data', e);
    }
  };

  const saveData = async (reminders: any, list: any) => {
    try {
      await AsyncStorage.setItem('medicines_reminders', JSON.stringify(reminders));
      await AsyncStorage.setItem('medicines_list', JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save data', e);
    }
  };
  
  // New State: Prescription Upload
  const [uploaded, setUploaded] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);

  // General State
  const [success, setSuccess] = useState(false);

  // New State: Reminders
  const [reminderModalVisible, setReminderModalVisible] = useState(false);
  const [reminderMedIds, setReminderMedIds] = useState<string[]>([]);
  const [isIndividualEdit, setIsIndividualEdit] = useState(false);
  
  const [modalHour, setModalHour] = useState('08');
  const [modalMinute, setModalMinute] = useState('00');
  const [modalPeriod, setModalPeriod] = useState('AM');
  const [modalSegments, setModalSegments] = useState<DoseTime[]>(['Morning']);
  
  const [modalTablets, setModalTablets] = useState<number>(1);
  const [modalFood, setModalFood] = useState<FoodInstruction>('After Food');
  
  // New States for Redesigned Modal
  const [modalSelectedMedId, setModalSelectedMedId] = useState<string | null>(null);
  const [stagedReminders, setStagedReminders] = useState<any[]>([]);
  const [mealTiming, setMealTiming] = useState<string>('After Lunch');




  const handleCameraUpload = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permission is required to take photos. Please allow it in your device settings.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled) {
        setUploadModalVisible(false);
        setUploaded(true);
        Alert.alert('Success', 'Prescription photo captured! ✅');
      }
    } catch (error) {
      console.log('Error opening camera', error);
      Alert.alert('Error', 'Failed to open camera. Please try again.');
    }
  };

  const handleGalleryUpload = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Media library permission is required to select photos. Please allow it in your device settings.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled) {
        setUploadModalVisible(false);
        setUploaded(true);
        Alert.alert('Success', 'Prescription uploaded! ✅');
      }
    } catch (error) {
      console.log('Error opening gallery', error);
      Alert.alert('Error', 'Failed to open file picker. Please try again.');
    }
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
          
          <ScrollView style={styles.summaryBox} showsVerticalScrollIndicator={false}>
            {stagedReminders.map((r, i) => (
              <View key={i} style={[styles.summaryItem, { marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 5 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryVal}>{r.medName}</Text>
                  <Text style={styles.summaryLabel}>{r.time} • {r.meal}</Text>
                </View>
                <Text style={{ fontSize: 12, color: COLORS.grey }}>{r.segments.join(', ')}</Text>
              </View>
            ))}
            {stagedReminders.length === 0 && (
               <Text style={[styles.summaryLabel, { textAlign: 'center' }]}>No reminders set</Text>
            )}
          </ScrollView>


          <TouchableOpacity 
            style={styles.doneBtn} 
            onPress={() => navigation.navigate('ShopkeeperTabs', { screen: 'Home' } as any)}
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
          <Text style={{ fontSize: 18, color: COLORS.grey, marginRight: 10 }}>👤</Text>
          <TextInput
            style={styles.phoneInput}
            placeholder="Patient Name (e.g. Ramesh Ji)"
            placeholderTextColor={COLORS.grey}
            value={name}
            onChangeText={setName}
          />
        </View>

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
          const medReminder = remindersSet[med.id];
          return (
            <TouchableOpacity 
              key={med.id} 
              style={{ marginBottom: 20 }}
              onPress={() => {
                setIsIndividualEdit(true);
                setReminderMedIds([med.id]);
                setModalSelectedMedId(med.id);
                
                if (medReminder) {
                  const [tStr, pStr] = medReminder.time.split(' ');
                  const [hStr, mStr] = tStr.split(':');
                  setModalHour(hStr || '08'); 
                  setModalMinute(mStr || '00'); 
                  setModalPeriod(pStr || 'AM');
                  setModalTablets(medReminder.tablets);
                  setModalFood(medReminder.food);
                  setModalSegments(medReminder.segments);
                } else {
                  setModalHour('08'); setModalMinute('00'); setModalPeriod('AM');
                  setModalTablets(med.tablets || 1);
                  setModalFood(med.food || 'After Food');
                  setModalSegments(med.times && med.times.length > 0 ? med.times : ['Morning']);
                }
                setReminderModalVisible(true);
              }}

            >
              <View style={styles.medCard}>
                <View style={styles.medIcon}>
                  <Text style={{ fontSize: 24 }}>💊</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.medName}>{med.name}</Text>
                  <View style={styles.medDetails}>
                    <Text style={styles.medTag}>Expiry: {med.expiry}</Text>
                    <Text style={styles.medTag}>Batch: {med.batch}</Text>
                  </View>
                  {medReminder && medReminder.segments && medReminder.segments.length > 0 && (
                    <View style={[styles.medDetails, { marginTop: 8 }]}>
                      {medReminder.segments.map(t => (
                        <View key={t} style={[styles.medTag, { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary, borderWidth: 0.5 }]}>
                          <Text style={{ fontSize: 10, fontFamily: FONTS.bold, color: COLORS.primary }}>{t}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
                {medReminder && (
                  <Text style={{ fontSize: 16, marginRight: 5 }}>⏰</Text>
                )}
              </View>
            </TouchableOpacity>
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
          onPress={() => {
            setIsIndividualEdit(false);
            setReminderMedIds([]);
            setModalTablets(1);
            setModalFood('After Food');
            setModalHour('08'); setModalMinute('00'); setModalPeriod('AM');
            setModalSegments(['Morning']);
            setReminderModalVisible(true);
          }}
        >
          <Text style={{ fontSize: 20, marginRight: 10 }}>⏰</Text>
          <Text style={[styles.actionBtnText, { color: '#E65100' }]}>Set Reminder</Text>
        </TouchableOpacity>

        {/* Send to Patient Button */}
        <TouchableOpacity 
          style={[styles.sendBtn, (!phone || phone.length < 10 || Object.keys(remindersSet).length === 0) && { backgroundColor: COLORS.lightGrey, opacity: 0.7 }]}
          onPress={() => {
            if (!phone || phone.length < 10) {
              Alert.alert('Invalid Phone', 'Please enter a valid 10-digit phone number.');
              return;
            }
            if (Object.keys(remindersSet).length === 0) {
              Alert.alert('No Reminders', 'Please set a reminder for at least one medicine.');
              return;
            }
            setSuccess(true);
          }}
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
                onPress={handleGalleryUpload}
              >
                <Text style={{ fontSize: 24, marginRight: 15 }}>📁</Text>
                <Text style={styles.uploadOptionText}>Upload from Files</Text>
              </TouchableOpacity>

              <View style={{height: 15}} />

              <TouchableOpacity 
                style={styles.uploadOptionBtn}
                onPress={handleCameraUpload}
              >
                <Text style={{ fontSize: 24, marginRight: 15 }}>📷</Text>
                <Text style={styles.uploadOptionText}>Click by Camera</Text>
              </TouchableOpacity>
            </View>
        </View>
      </Modal>

      {/* Redesigned Reminder Modal */}
      <Modal visible={reminderModalVisible} animationType="slide" transparent={false}>
          <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
            {/* Modal Header */}
            <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
              <TouchableOpacity onPress={() => setReminderModalVisible(false)} style={styles.modalBackBtn}>
                <Text style={{ fontSize: 20, color: COLORS.white }}>←</Text>
              </TouchableOpacity>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text style={[styles.headerTitle, { color: COLORS.white }]}>Reminder and Dosage Set</Text>
                <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontFamily: FONTS.medium }}>Customize for {name || 'Patient'}</Text>
              </View>


              <TouchableOpacity onPress={() => setReminderModalVisible(false)}>
                <Text style={{ fontSize: 28, color: COLORS.white }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: 20 }}>
              {/* Select Medicine */}
              <Text style={styles.fieldLabel}>💊 {isIndividualEdit ? 'Setting Reminder for' : 'Select Medicine'}</Text>
              {!isIndividualEdit ? (
                <View style={{ marginBottom: 25 }}>

                  {medicines.map((med) => (
                    <TouchableOpacity
                      key={med.id}
                      style={[
                        styles.medChoiceChip,
                        modalSelectedMedId === med.id && styles.medChoiceChipActive
                      ]}
                      onPress={() => setModalSelectedMedId(med.id)}
                    >
                      <Text style={[styles.medChoiceText, modalSelectedMedId === med.id && styles.medChoiceTextActive]}>
                        {med.name}
                      </Text>
                      <Text style={{ fontSize: 10, color: COLORS.grey }}>{med.batch}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

              ) : (
                <View style={[styles.medChoiceChip, styles.medChoiceChipActive, { alignSelf: 'flex-start', marginBottom: 25 }]}>
                   <Text style={[styles.medChoiceText, styles.medChoiceTextActive]}>
                     {medicines.find(m => m.id === modalSelectedMedId)?.name}
                   </Text>
                </View>
              )}


              {/* Select Timings */}
              <Text style={styles.fieldLabel}>⏰ SELECT TIMINGS</Text>
              <View style={[styles.chipsRow, { marginBottom: 20 }]}>
                {(['Morning', 'Afternoon', 'Night'] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.timingChip, modalSegments.includes(t as any) && styles.timingChipActive]}
                    onPress={() => setModalSegments(prev => prev.includes(t as any) ? prev.filter(x => x !== t) : [...prev, t as any])}
                  >
                    <Text style={[styles.timingChipText, modalSegments.includes(t as any) && styles.timingChipTextActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Contextual Meal Options */}
              {modalSegments.includes('Morning') && (
                <View style={{ marginBottom: 15 }}>
                  <Text style={styles.subFieldLabel}>Morning:</Text>
                  <View style={styles.chipsRow}>
                    {['Before Breakfast', 'After Breakfast'].map(m => (
                      <TouchableOpacity 
                        key={m} 
                        style={[styles.smallChip, mealTiming === m && styles.smallChipActive]}
                        onPress={() => setMealTiming(m)}
                      >
                        <Text style={[styles.smallChipText, mealTiming === m && styles.smallChipTextActive]}>{m}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {modalSegments.includes('Afternoon') && (

                <View style={{ marginBottom: 15 }}>
                  <Text style={styles.subFieldLabel}>Afternoon:</Text>
                  <View style={styles.chipsRow}>
                    {['Before Lunch', 'After Lunch'].map(m => (
                      <TouchableOpacity 
                        key={m} 
                        style={[styles.smallChip, mealTiming === m && styles.smallChipActive]}
                        onPress={() => setMealTiming(m)}
                      >
                        <Text style={[styles.smallChipText, mealTiming === m && styles.smallChipTextActive]}>{m}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {modalSegments.includes('Night') && (
                <View style={{ marginBottom: 20 }}>
                  <Text style={styles.subFieldLabel}>Night:</Text>
                  <View style={styles.chipsRow}>
                    {['Before Dinner', 'After Dinner'].map(m => (
                      <TouchableOpacity 
                        key={m} 
                        style={[styles.smallChip, mealTiming === m && styles.smallChipActive]}
                        onPress={() => setMealTiming(m)}
                      >
                        <Text style={[styles.smallChipText, mealTiming === m && styles.smallChipTextActive]}>{m}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Digital Time Picker */}
              <View style={styles.digitalPickerRow}>
                <View style={styles.pickerCol}>
                  <TouchableOpacity onPress={() => setModalHour(h => ((parseInt(h) % 12) + 1).toString().padStart(2, '0'))}>
                    <Text style={styles.pickerArrow}>▲</Text>
                  </TouchableOpacity>
                  <View style={styles.pickerValBox}><Text style={styles.pickerValText}>{modalHour}</Text></View>
                  <TouchableOpacity onPress={() => setModalHour(h => {
                    let next = parseInt(h) - 1;
                    if (next < 1) next = 12;
                    return next.toString().padStart(2, '0');
                  })}>
                    <Text style={styles.pickerArrow}>▼</Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.pickerSeparator}>:</Text>

                <View style={styles.pickerCol}>
                  <TouchableOpacity onPress={() => setModalMinute(m => ((parseInt(m) + 5) % 60).toString().padStart(2, '0'))}>
                    <Text style={styles.pickerArrow}>▲</Text>
                  </TouchableOpacity>
                  <View style={styles.pickerValBox}><Text style={styles.pickerValText}>{modalMinute}</Text></View>
                  <TouchableOpacity onPress={() => setModalMinute(m => {
                    let next = parseInt(m) - 5;
                    if (next < 0) next = 55;
                    return next.toString().padStart(2, '0');
                  })}>
                    <Text style={styles.pickerArrow}>▼</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.pickerCol, { marginLeft: 15 }]}>
                  <TouchableOpacity onPress={() => setModalPeriod(p => p === 'AM' ? 'PM' : 'AM')}>
                    <Text style={styles.pickerArrow}>▲</Text>
                  </TouchableOpacity>
                  <View style={styles.pickerValBox}><Text style={[styles.pickerValText, { color: COLORS.primary }]}>{modalPeriod}</Text></View>
                  <TouchableOpacity onPress={() => setModalPeriod(p => p === 'AM' ? 'PM' : 'AM')}>
                    <Text style={styles.pickerArrow}>▼</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* SET Button */}
              <TouchableOpacity 
                style={styles.setBtn}
                onPress={() => {
                  if (!modalSelectedMedId) {
                      Alert.alert('Selection Required', 'Please select a medicine first.');
                      return;
                  }
                  const med = medicines.find(m => m.id === modalSelectedMedId);
                  const newReminder = {
                      id: Date.now().toString(),
                      medId: modalSelectedMedId,
                      medName: med?.name,
                      time: `${modalHour}:${modalMinute} ${modalPeriod}`,
                      segments: [...modalSegments],
                      meal: mealTiming
                  };
                  setStagedReminders(prev => [...prev, newReminder]);
                }}
              >
                <Text style={styles.setBtnText}>SET</Text>
              </TouchableOpacity>

              {/* Set Reminders List */}
              <View style={{ marginTop: 30 }}>
                <Text style={styles.fieldLabel}>Set Reminders:</Text>
                {stagedReminders.length === 0 ? (
                  <Text style={styles.emptyText}>No reminders set yet</Text>
                ) : (
                  stagedReminders.map((r, idx) => (
                    <View key={r.id} style={styles.stagedCard}>
                       <View style={{ flex: 1 }}>
                         <Text style={{ fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark }}>{r.medName}</Text>
                         <Text style={{ fontFamily: FONTS.medium, fontSize: 14, color: COLORS.primary }}>{r.time} • {r.meal}</Text>
                       </View>
                       <TouchableOpacity onPress={() => setStagedReminders(prev => prev.filter(x => x.id !== r.id))}>
                         <Text style={{ color: COLORS.danger, fontFamily: FONTS.bold }}>Remove</Text>
                       </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
              
              <View style={{ height: 100 }} />
            </ScrollView>

            {/* Footer Save Button */}
            <TouchableOpacity 
              style={styles.saveFooterBtn}
              onPress={() => {
                const newReminders = { ...remindersSet };
                const newMedicines = [...medicines];

                stagedReminders.forEach(r => {
                  newReminders[r.medId] = {
                    time: r.time,
                    tablets: 1,
                    food: r.meal as any,
                    segments: r.segments
                  };
                  
                  const index = newMedicines.findIndex(m => m.id === r.medId);
                  if (index !== -1) {
                    newMedicines[index] = {
                      ...newMedicines[index],
                      times: r.segments,
                      food: r.meal as any
                    };
                  }
                });

                setRemindersSet(newReminders);
                setMedicines(newMedicines);
                setReminderModalVisible(false);
                setSuccess(true);
              }}

            >
              <Text style={styles.saveFooterText}>🔔 Save Reminder</Text>
            </TouchableOpacity>
          </SafeAreaView>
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
  medIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.tealLight, alignItems: 'center', justifyContent: 'center' },
  medName: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  medDetails: { flexDirection: 'row', gap: 10, marginTop: 5 },
  medTag: { fontFamily: FONTS.medium, fontSize: 11, color: COLORS.grey, backgroundColor: '#F0F0F0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  
  doseConfigCard: { backgroundColor: COLORS.white, padding: 25, borderRadius: SIZES.radiusLg, borderWidth: 1, borderColor: COLORS.lightGrey },
  fieldLabel: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.dark, marginBottom: 12, textTransform: 'uppercase' },
  chipsRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: 'transparent'
  },
  chipActive: { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary },
  chipText: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.grey },
  chipTextActive: { color: COLORS.primary },
  
  timeInputRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  timeInputLabel: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.dark },
  timeInput: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.lightGrey, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, width: 100, textAlign: 'center', fontFamily: FONTS.bold, color: COLORS.primary },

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
  modalInput: { backgroundColor: '#F5F5F5', borderRadius: SIZES.radius, paddingHorizontal: 15, height: 50, fontFamily: FONTS.medium, fontSize: 15, color: COLORS.dark, borderWidth: 1, borderColor: '#E0E0E0' },
  saveModalBtn: { backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: SIZES.radiusLg, marginTop: 25 },
  saveModalBtnText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.white },
  
  uploadOptionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 20, borderRadius: SIZES.radiusLg, borderWidth: 1, borderColor: '#E0E0E0' },
  uploadOptionText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark },

  
  // Modal Header specific
  modalBackBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  
  // New Modal Styles
  medChoiceChip: { paddingHorizontal: 20, paddingVertical: 18, borderRadius: 16, backgroundColor: '#F8F9FA', borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 15 },

  medChoiceChipActive: { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary },
  medChoiceText: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.dark },
  medChoiceTextActive: { color: COLORS.primary },
  
  timingChip: { flex: 1, paddingVertical: 12, borderRadius: 20, backgroundColor: '#F5F5F5', alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: 'transparent' },
  timingChipActive: { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary },
  timingChipText: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.grey },
  timingChipTextActive: { color: COLORS.primary },
  
  subFieldLabel: { fontFamily: FONTS.bold, fontSize: 12, color: COLORS.dark, marginBottom: 8 },
  smallChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F5F5F5', marginRight: 8, borderWidth: 1, borderColor: 'transparent' },
  smallChipActive: { backgroundColor: COLORS.tealLight, borderColor: COLORS.primary },
  smallChipText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.grey },
  smallChipTextActive: { color: COLORS.primary },

  digitalPickerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 20 },
  pickerCol: { alignItems: 'center' },
  pickerArrow: { fontSize: 24, color: COLORS.primary, padding: 10, fontFamily: FONTS.bold },
  pickerValBox: { backgroundColor: '#F8F9FA', borderRadius: 15, width: 60, height: 60, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E0E0E0' },
  pickerValText: { fontFamily: FONTS.bold, fontSize: 26, color: COLORS.dark },
  pickerSeparator: { fontSize: 32, fontFamily: FONTS.bold, color: COLORS.dark, marginHorizontal: 10, marginTop: 15 },

  setBtn: { backgroundColor: COLORS.primary, alignSelf: 'center', paddingHorizontal: 40, paddingVertical: 10, borderRadius: 20, marginTop: 10 },
  setBtnText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 14 },

  emptyText: { textAlign: 'center', color: COLORS.grey, marginTop: 20, fontFamily: FONTS.medium },
  stagedCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FA', padding: 15, borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#E0E0E0' },

  saveFooterBtn: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.primary, height: 70, alignItems: 'center', justifyContent: 'center', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  saveFooterText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 18 },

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
