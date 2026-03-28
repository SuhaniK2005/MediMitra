import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ImageBackground, ActivityIndicator, Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { authService } from '../../../services/auth.service';

type Nav = StackNavigationProp<RootStackParamList, 'OTPVerification'>;
type Route = RouteProp<RootStackParamList, 'OTPVerification'>;

export default function OTPScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { email, flow, phone } = route.params;

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  
  const inputs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto focus next input
    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length < 6) {
      Alert.alert('Validation Error', 'Please enter the 6-digit code.');
      return;
    }

    setLoading(true);
    try {
      await authService.verifyEmailOTP(email, otpString);
      if (flow === 'signup') {
        navigation.navigate('SetPassword' as any, { email, phone: phone || '' });
      } else {
        navigation.navigate('NewPassword' as any, { email });
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    
    setLoading(true);
    try {
      await authService.sendEmailOTP(email);
      setTimer(30);
      setCanResend(false);
      Alert.alert('Success', 'OTP resent successfully.');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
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
        <Text style={styles.headerTitle}>Verification</Text>
        <Text style={styles.headerSub}>Enter the 6-digit code sent to {email}</Text>
        </LinearGradient>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ padding: SIZES.padding }}>
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => { inputs.current[index] = ref; }}
              style={styles.otpInput}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleVerify} activeOpacity={0.85} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.btnText}>Verify Code</Text>
          )}
        </TouchableOpacity>

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          <TouchableOpacity onPress={handleResend} disabled={!canResend}>
            <Text style={[styles.resendAction, !canResend && { color: COLORS.grey }]}>
              {canResend ? 'Resend' : `Resend in ${timer}s`}
            </Text>
          </TouchableOpacity>
        </View>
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
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 40 },
  otpInput: {
    width: 45, height: 55, backgroundColor: COLORS.white, borderRadius: 12, borderWidth: 2,
    borderColor: COLORS.lightGrey, textAlign: 'center', fontSize: 24, fontFamily: FONTS.bold, color: COLORS.dark
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: SIZES.radiusLg, paddingVertical: 16,
    alignItems: 'center', marginTop: 10,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 6,
  },
  btnText: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.white, letterSpacing: 0.5 },
  resendContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  resendText: { fontFamily: FONTS.regular, fontSize: SIZES.sm, color: COLORS.grey },
  resendAction: { fontFamily: FONTS.bold, fontSize: SIZES.sm, color: COLORS.primary },
});
