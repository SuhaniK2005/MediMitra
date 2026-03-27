/**
 * FILE: EditDetailsScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard
 *
 * OVERVIEW:
 * Pharmacist apni profile/account details yahan edit kar sakta hai.
 * - Pharmacy ka naam, contact number, aur address edit karne ke fields hain.
 * - "Save Changes" button press karne par changes save hokar wapas jaata hai.
 * - Profile popover mein "My Account" option tap karne par yahan aata hai.
 *
 * NAVIGATION: EditDetails
 * IMPORTS FROM: src/constants/colors
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

const { width } = Dimensions.get('window');

export default function EditDetailsScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('Sharma Medical Store');
  const [contact, setContact] = useState('+91 98765 43210');
  const [address, setAddress] = useState('123 Health Ave, Mumbai, India');

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: 28, color: COLORS.white }}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Details</Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.formContainer}>
        <Text style={styles.label}>Pharmacy Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>Contact Number</Text>
        <TextInput style={styles.input} value={contact} onChangeText={setContact} keyboardType="phone-pad" />

        <Text style={styles.label}>Address of Pharmacy</Text>
        <TextInput style={styles.input} value={address} onChangeText={setAddress} multiline />

        <TouchableOpacity style={styles.saveBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.saveBtnTxt}>Save Changes</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 25, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: 24, fontFamily: FONTS.bold, color: COLORS.white },
  formContainer: { padding: 25, marginTop: 10 },
  label: { fontSize: 16, fontFamily: FONTS.semiBold, color: COLORS.dark, marginBottom: 8 },
  input: { backgroundColor: COLORS.white, borderRadius: 12, padding: 15, fontSize: 16, fontFamily: FONTS.medium, color: COLORS.dark, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: 12, padding: 18, alignItems: 'center', marginTop: 10, elevation: 4, shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 8 },
  saveBtnTxt: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.white },
});
