/**
 * FILE: ResetPasswordScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard
 *
 * OVERVIEW:
 * Pharmacist apna password yahan change kar sakta hai.
 * - Purana password aur naya password enter karne ke liye fields hain.
 * - "Update Password" button press karne par wapas jaata hai.
 * - Profile popover mein "Reset Password" option tap karne par yahan aata hai.
 *
 * NAVIGATION: ResetPassword
 * IMPORTS FROM: src/constants/colors
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

export default function ResetPasswordScreen() {
  const navigation = useNavigation();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: 28, color: COLORS.white }}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reset Password</Text>
        </View>
      </LinearGradient>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Old Password</Text>
        <TextInput style={styles.input} value={oldPassword} onChangeText={setOldPassword} secureTextEntry placeholder="Enter old password" />

        <Text style={styles.label}>New Password</Text>
        <TextInput style={styles.input} value={newPassword} onChangeText={setNewPassword} secureTextEntry placeholder="Enter new password" />

        <TouchableOpacity style={styles.saveBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.saveBtnTxt}>Update Password</Text>
        </TouchableOpacity>
      </View>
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
