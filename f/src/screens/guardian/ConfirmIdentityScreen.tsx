import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../constants/colors';

type Nav = StackNavigationProp<RootStackParamList, 'ConfirmIdentity'>;

export default function ConfirmIdentityScreen() {
  const navigation = useNavigation<Nav>();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];

  const handleSendRequest = () => {
    if (phone.length < 10) return;
    setLoading(true);
    
    // Simulating API call structure:
    // API: /api/guardian/request-access
    // Body: { guardianPhone: '...', patientPhone: phone }
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      setTimeout(() => {
        // Proceed to Guardian Dashboard after success visual confirmation
        navigation.replace('GuardianDashboard');
      }, 1500);
    }, 1500);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
        style={styles.mainContainer}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Confirm Your Identity</Text>
          <Text style={styles.subtitle}>Enter patient's phone number to request access</Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Patient's Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 9988776655"
            placeholderTextColor={COLORS.grey}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={13}
            editable={!loading && !success}
          />
        </View>

        {success ? (
          <Animated.View style={[styles.successBox, { opacity: fadeAnim }]}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successText}>Request sent successfully</Text>
            <Text style={styles.successSub}>Awaiting patient approval...</Text>
          </Animated.View>
        ) : (
          <TouchableOpacity 
            style={[styles.btn, (loading || phone.length < 10) && styles.btnDisabled]} 
            onPress={handleSendRequest}
            activeOpacity={0.8}
            disabled={loading || phone.length < 10}
          >
            <Text style={styles.btnText}>{loading ? 'Sending Request...' : 'Send Request 🚀'}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: COLORS.background },
  backBtn: {
    marginTop: 50,
    marginLeft: SIZES.padding,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backText: { fontSize: 20, color: COLORS.dark, fontFamily: FONTS.bold },
  header: {
    paddingHorizontal: SIZES.padding,
    marginTop: 30,
    marginBottom: 40,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 28,
    color: COLORS.dark,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: SIZES.md,
    color: COLORS.grey,
    marginTop: 8,
    lineHeight: 22,
  },
  inputContainer: {
    paddingHorizontal: SIZES.padding,
  },
  label: {
    fontFamily: FONTS.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.dark,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLg,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: SIZES.base,
    fontFamily: FONTS.regular,
    borderWidth: 2,
    borderColor: COLORS.lightGrey,
    color: COLORS.dark,
  },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 18,
    alignItems: 'center',
    marginHorizontal: SIZES.padding,
    marginTop: 40,
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  btnDisabled: {
    backgroundColor: COLORS.lightGrey,
    shadowOpacity: 0,
    elevation: 0,
  },
  btnText: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.md,
    color: COLORS.white,
  },
  successBox: {
    backgroundColor: COLORS.successBg,
    borderRadius: SIZES.radiusLg,
    padding: 24,
    marginHorizontal: SIZES.padding,
    marginTop: 40,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  successIcon: { fontSize: 40, marginBottom: 10 },
  successText: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.lg,
    color: COLORS.success,
  },
  successSub: {
    fontFamily: FONTS.medium,
    fontSize: SIZES.sm,
    color: COLORS.success,
    opacity: 0.8,
    marginTop: 4,
  },
});
