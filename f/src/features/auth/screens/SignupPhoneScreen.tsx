import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ImageBackground, Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

type Nav = StackNavigationProp<RootStackParamList, 'SignupPhone'>;

export default function SignupPhoneScreen() {
  const navigation = useNavigation<Nav>();
  const [phone, setPhone] = useState('');

  const handleNext = () => {
    if (phone.length < 10) {
      Alert.alert('Validation Error', 'Please enter a valid phone number.');
      return;
    }
    navigation.navigate('SignupEmail', { phone });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <View style={styles.headerContainer}>
        <Image style={styles.headerImage} source={require('../../../assets/family.jpeg')} resizeMode="cover" />
        <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(31,175,139,0.1)', 'rgba(31,175,139,0.9)']}  style={styles.headerOverlay}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Signup</Text>
        <Text style={styles.headerSub}>Enter your phone number to start</Text>
        </LinearGradient>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ padding: SIZES.padding }}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>📱 Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 9876543210"
            placeholderTextColor={COLORS.grey}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={15}
          />
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleNext} activeOpacity={0.85}>
          <Text style={styles.btnText}>Next →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.toggleBtn} onPress={() => navigation.replace('Login', {})}>
          <Text style={styles.toggleText}>
            Already have an account? <Text style={styles.toggleTextHighlight}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  headerContainer: { width: '100%', height: 320, backgroundColor: '#FFF' },
  headerImage: { width: '100%', height: '100%', position: 'absolute' },
  headerOverlay: { flex: 1, paddingTop: 60, paddingBottom: 24, paddingHorizontal: SIZES.padding, justifyContent: 'flex-end' },
  back: { marginBottom: 8 },
  backText: { color: COLORS.white, fontSize: 24 },
  headerTitle: { fontFamily: FONTS.bold, fontSize: SIZES.xxl, color: COLORS.white },
  headerSub: { fontFamily: FONTS.regular, fontSize: SIZES.sm, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  body: { flex: 1, backgroundColor: COLORS.background },
  inputGroup: { marginBottom: 20 },
  label: { fontFamily: FONTS.semiBold, fontSize: SIZES.sm, color: COLORS.dark, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radius, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: SIZES.base, fontFamily: FONTS.regular,
    borderWidth: 2, borderColor: COLORS.lightGrey, color: COLORS.dark,
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.radiusLg, paddingVertical: 16,
    alignItems: 'center', marginTop: 10,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  btnText: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.white, letterSpacing: 0.5 },
  toggleBtn: { marginTop: 24, alignItems: 'center' },
  toggleText: { fontFamily: FONTS.regular, fontSize: SIZES.sm, color: COLORS.grey },
  toggleTextHighlight: { color: COLORS.primary, fontFamily: FONTS.bold },
});
