import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Image, Platform, Dimensions, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { COLORS, FONTS } from '../../../constants/colors';


const { width, height } = Dimensions.get('window');

export default function ViewPrescriptionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const patientName = (route.params as any)?.patientName || 'Patient';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Prescription</Text>
          <Text style={styles.headerSub}>{patientName}</Text>
        </View>
        <View style={styles.rxBadge}>
          <MaterialCommunityIcons name="clipboard-pulse-outline" size={20} color={COLORS.primary} />
        </View>
      </View>

      {/* Prescription Image */}
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces
      >
        <Image
          source={require('../assets/prescription.png')}

          style={styles.prescriptionImage}
          resizeMode="contain"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F0F4F8',
    paddingTop: Platform.OS === 'android' ? 40 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  backBtn: { padding: 6, marginRight: 10 },
  headerTitle: { fontFamily: FONTS.bold, fontSize: 19, color: '#1A1C1E' },
  headerSub: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.grey, marginTop: 2 },
  rxBadge: {
    backgroundColor: COLORS.tealLight,
    borderRadius: 10,
    padding: 8,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingBottom: 40,
  },
  prescriptionImage: {
    width: width - 40,
    height: height * 0.8,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
});
