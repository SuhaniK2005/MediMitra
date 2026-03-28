import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ImageBackground, ActivityIndicator, Image
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { authService } from '../../../services/auth.service';

type Nav = StackNavigationProp<RootStackParamList, 'Login'>;
type Route = RouteProp<RootStackParamList, 'Login'>;

export default function LoginScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  
  const [identifier, setIdentifier] = useState(''); // Can be phone or email
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!identifier) {
      Alert.alert('Validation Error', 'Please enter your email or phone number.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      const isEmail = identifier.trim().includes('@');
      const payload = isEmail 
        ? { email: identifier.trim().toLowerCase(), password: password.trim() } 
        : { phone: identifier.trim(), password: password.trim() };

      const data = await authService.login(payload);

      if (data.token) {
        await AsyncStorage.setItem('userToken', data.token);
        await AsyncStorage.setItem('userData', JSON.stringify(data.user));
        
        // Always navigate to RoleSelect after successful login
        navigation.replace('RoleSelect'); 
      }
    } catch (error: any) {
      console.error('Login Error:', error);
      const msg = error.response?.data?.message || error.message || 'Invalid credentials.';
      Alert.alert('Login Failed', `${msg}\n\nTry: test@medimitra.com / medimitra123`);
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
          <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.replace('LanguageSelection' as any)} style={styles.back}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Welcome Back!</Text>
        <Text style={styles.headerSub}>Sign in to your account</Text>
        </LinearGradient>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={{ padding: SIZES.padding }}>
        <View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>📱 Email or Phone</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email / phone no."
              placeholderTextColor={COLORS.grey}
              autoCapitalize="none"
              value={identifier}
              onChangeText={setIdentifier}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>🔑 Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={{ flex: 1, paddingHorizontal: 16, paddingVertical: 14, fontSize: SIZES.base, fontFamily: FONTS.regular, color: COLORS.dark }}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.grey}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 12 }}>
                <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color={COLORS.grey} />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity 
            style={{ alignSelf: 'flex-end', marginBottom: 20 }} 
            onPress={() => navigation.navigate('ForgotPasswordEmail' as any)}
          >
            <Text style={{ color: COLORS.primary, fontFamily: FONTS.semiBold }}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={handleAuth} activeOpacity={0.85} disabled={loading}>
            <Text style={styles.btnText}>{loading ? 'Please wait...' : 'Sign In 🚀'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.toggleBtn} onPress={() => navigation.navigate('SignupPhone' as any)}>
            <Text style={styles.toggleText}>
              Don't have an account? <Text style={styles.toggleTextHighlight}>Sign Up</Text>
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
  inputGroup: { marginBottom: 20 },
  label: { fontFamily: FONTS.semiBold, fontSize: SIZES.sm, color: COLORS.dark, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radius, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: SIZES.base, fontFamily: FONTS.regular,
    borderWidth: 2, borderColor: COLORS.lightGrey, color: COLORS.dark,
  },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: SIZES.radius, borderWidth: 2, borderColor: COLORS.lightGrey,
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
