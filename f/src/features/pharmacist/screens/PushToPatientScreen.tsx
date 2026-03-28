import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Modal
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import * as ImagePicker from 'expo-image-picker';

export default function PushToPatientScreen() {
  const navigation = useNavigation();
  const [uploaded, setUploaded] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);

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

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 20, color: COLORS.dark }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Prescription</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.instructionText}>
          Select a method below to upload a patient's prescription. You can either take a new photo using your camera or choose an existing image from your gallery.
        </Text>

        {/* Upload Prescription Button */}
        <TouchableOpacity 
          style={[styles.actionBtn, { backgroundColor: uploaded ? '#E8F5E9' : '#E3F2FD', borderColor: uploaded ? '#4CAF50' : '#2196F3' }]}
          onPress={() => setUploadModalVisible(true)}
        >
          <Text style={{ fontSize: 32, marginRight: 15 }}>{uploaded ? '✅' : '📄'}</Text>
          <Text style={[styles.actionBtnText, { color: uploaded ? '#2E7D32' : '#1565C0' }]}>
            {uploaded ? 'Prescription Uploaded' : 'Upload Prescription'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Upload Choice Modal */}
      <Modal visible={uploadModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentSmall}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Options</Text>
              <TouchableOpacity onPress={() => setUploadModalVisible(false)}>
                <Text style={{fontSize: 24, color: COLORS.grey}}>✕</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.uploadOptionBtn}
              onPress={handleGalleryUpload}
            >
              <Text style={{ fontSize: 28, marginRight: 15 }}>📁</Text>
              <Text style={styles.uploadOptionText}>Upload from Files</Text>
            </TouchableOpacity>

            <View style={{height: 15}} />

            <TouchableOpacity 
              style={styles.uploadOptionBtn}
              onPress={handleCameraUpload}
            >
              <Text style={{ fontSize: 28, marginRight: 15 }}>📷</Text>
              <Text style={styles.uploadOptionText}>Click by Camera</Text>
            </TouchableOpacity>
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
  
  content: {
    flex: 1,
    padding: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionText: {
    fontFamily: FONTS.medium,
    fontSize: 16,
    color: COLORS.grey,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  
  actionBtn: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 20, paddingHorizontal: 25, 
    borderRadius: SIZES.radiusLg, borderWidth: 1, 
    justifyContent: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionBtnText: { fontFamily: FONTS.bold, fontSize: 18 },

  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContentSmall: { backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg, padding: 25, marginHorizontal: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontFamily: FONTS.bold, fontSize: 20, color: COLORS.dark },
  
  uploadOptionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 20, borderRadius: SIZES.radiusLg, borderWidth: 1, borderColor: '#E0E0E0' },
  uploadOptionText: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
});
