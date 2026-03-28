import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { authService } from '../../../services/auth.service';
import VoiceButton from '../../../patient-feature/components/shared/VoiceButton';

type Nav = StackNavigationProp<RootStackParamList, 'RoleSelect'>;

const roles: { 
  id: string; 
  icon: string; 
  title: string; 
  description: string; 
  screen: keyof RootStackParamList;
  color: string;
  borderColor: string;
}[] = [
  { 
    id: 'shopkeeper', icon: '🏪', title: 'Pharmacy', description: 'Scan & verify expiry', 
    screen: 'ShopkeeperTabs', color: '#E8F5E9', borderColor: '#4CAF50' 
  },
  { 
    id: 'patient', icon: '💊', title: 'Patient', description: 'Track & reminders', 
    screen: 'PatientDashboard', color: '#E3F2FD', borderColor: '#2196F3' 
  },
  { 
    id: 'guardian', icon: '👨‍👩‍👧', title: 'Guardian', description: 'Monitor & alerts', 
    screen: 'GuardianDashboard', color: '#F3E5F5', borderColor: '#9C27B0' 
  },
];

export default function RoleSelectionScreen() {
  const navigation = useNavigation<Nav>();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleRoleSelection = async (roleId: string, screen: keyof RootStackParamList) => {
    setSelectedRole(roleId);
    
    // Add 600ms visual delay so the user sees the "WOW" checkmark feedback
    await new Promise(resolve => setTimeout(resolve, 600));
    setLoading(true);

    try {
      const data = await authService.selectRole(roleId);
      await AsyncStorage.setItem('userToken', data.token);
      await AsyncStorage.setItem('userData', JSON.stringify(data.user));
      await AsyncStorage.setItem('currentRole', roleId); // Persist role for Splash Screen recovery
      
      console.log('✅ Role selected successfully:', roleId);
      navigation.replace(screen as any);
    } catch (error: any) {
      console.error('Role Selection Error:', error);
      Alert.alert('Selection Failed', error.response?.data?.message || 'Unable to set role.');
      setSelectedRole(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.headerGradient}
        >
          <Text style={styles.appName}>MediMitra</Text>
          <Text style={styles.tagline}>Safe Medicines. Smart Care.</Text>
        </LinearGradient>

        <View style={styles.content}>
          <Text style={styles.title}>Who are you?</Text>
          <Text style={styles.subtitle}>Choose your role to continue</Text>

          {roles.map((role) => {
            const isSelected = selectedRole === role.id;
            const isDimmed = selectedRole !== null && !isSelected;

            return (
              <TouchableOpacity
                key={role.id}
                style={[
                  styles.card,
                  { backgroundColor: role.color },
                  isSelected && { borderColor: role.borderColor, borderWidth: 2, transform: [{ scale: 1.02 }] },
                  isDimmed && { opacity: 0.5 },
                  loading && isSelected && { opacity: 0.8 }
                ]}
                activeOpacity={0.8}
                onPress={() => handleRoleSelection(role.id, role.screen)}
                disabled={selectedRole !== null}
              >
                <View style={styles.iconContainer}>
                  <Text style={{ fontSize: 26 }}>{role.icon}</Text>
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.roleTitle}>{role.title}</Text>
                  <Text style={styles.roleDesc}>{role.description}</Text>
                </View>
                
                {isSelected && loading ? (
                  <ActivityIndicator size="small" color={role.borderColor} style={{ marginLeft: 8 }} />
                ) : (
                  <Text style={[styles.arrow, isSelected && { color: role.borderColor, opacity: 1 }]}>→</Text>
                )}
              </TouchableOpacity>
            )
          })}

          <TouchableOpacity 
            style={{ alignItems: 'center', marginTop: 10, marginBottom: 80 }}
            onPress={async () => {
              await AsyncStorage.multiRemove(['userToken', 'userData']);
              navigation.replace('Login' as any);
            }}
          >
            <Text style={{ color: COLORS.grey, fontFamily: FONTS.semiBold, fontSize: SIZES.sm }}>
              Want to try another account? <Text style={{ color: COLORS.primary }}>Sign Out</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <VoiceButton textToSpeak="Who are you? Choose your role to continue. Options are: Pharmacy, Patient, or Guardian." />
    </View>
  );
}


const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  headerGradient: {
    paddingTop: 80,
    paddingBottom: 50,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    alignItems: 'center',
    marginBottom: 30,
    elevation: 8,
    shadowColor: COLORS.primaryDark, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20,
  },
  appName: { fontFamily: FONTS.bold, fontSize: 42, color: COLORS.white, letterSpacing: 1.5 },
  tagline: { fontFamily: FONTS.medium, fontSize: 15, color: 'rgba(255,255,255,0.9)', marginTop: 8 },
  content: { paddingHorizontal: SIZES.padding + 4 },
  title: { fontFamily: FONTS.bold, fontSize: 28, color: COLORS.dark, marginBottom: 8 },
  subtitle: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.grey, marginBottom: 28 },
  card: {
    borderRadius: 20, padding: 20, marginBottom: 18,
    flexDirection: 'row', alignItems: 'center', gap: 16, elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 10,
    borderWidth: 2, borderColor: 'transparent',
    backgroundColor: COLORS.white, // fallback
  },
  iconContainer: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  textContainer: { flex: 1 },
  roleTitle: { fontFamily: FONTS.bold, fontSize: SIZES.base + 1, color: COLORS.dark },
  roleDesc: { fontFamily: FONTS.medium, fontSize: SIZES.xs + 1, color: COLORS.grey, marginTop: 4, lineHeight: 18 },
  arrow: { fontSize: 22, color: 'rgba(0,0,0,0.3)', marginLeft: 8 },
});
