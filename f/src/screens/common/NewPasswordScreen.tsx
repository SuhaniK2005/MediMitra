import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { authService } from '../../services/auth.service';

type Nav = StackNavigationProp<RootStackParamList, 'NewPassword'>;
type Route = RouteProp<RootStackParamList, 'NewPassword'>;

export default function NewPasswordScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { email } = route.params;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (password.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Validation Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword({ email, newPassword: password });
      Alert.alert('Success', 'Password updated successfully. Please login.');
      navigation.replace('Login', {});
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Password</Text>
        <Text style={styles.headerSub}>Create a strong new password</Text>
      </LinearGradient>

      <ScrollView style={styles.body} contentContainerStyle={{ padding: SIZES.padding }}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>🔑 New Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor={COLORS.grey}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>🔑 Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor={COLORS.grey}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <TouchableOpacity style={styles.btn} onPress={handleReset} activeOpacity={0.85} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.btnText}>Update Password</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 60, paddingBottom: 32, paddingHorizontal: SIZES.padding },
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
});
