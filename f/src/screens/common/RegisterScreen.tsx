import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { Role } from '../../constants/mockData';

type Nav = StackNavigationProp<RootStackParamList, 'RoleSelect'>;

const roles: { id: Role; icon: string; title: string; description: string; screen: keyof RootStackParamList }[] = [
  { id: 'shopkeeper', icon: '🏪', title: 'Pharmacy / Shopkeeper', description: 'Scan medicines and verify expiry', screen: 'ShopkeeperTabs' },
  { id: 'patient', icon: '💊', title: 'Patient', description: 'Track medicines and get reminders', screen: 'PatientDashboard' },
  { id: 'guardian', icon: '👨‍👩‍👦', title: 'Guardian', description: 'Monitor patient medicines and alerts', screen: 'GuardianDashboard' },
];

export default function RegisterScreen() {
  const navigation = useNavigation<Nav>();
  const [loading, setLoading] = React.useState(false);

  const handleRoleSelection = async (roleId: Role, screen: keyof RootStackParamList) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) {
        Alert.alert('Error', 'Session expired. Please login again.');
        navigation.navigate('Login' as any);
        return;
      }

      console.log('🔄 Selecting role:', roleId);
      const response = await fetch('http://localhost:3000/api/auth/select-role', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: roleId }),
      });

      const data = await response.json();

      if (response.ok) {
        // Update stored user data and token
        await AsyncStorage.setItem('userToken', data.token);
        await AsyncStorage.setItem('userData', JSON.stringify(data.user));
        
        console.log('✅ Role selected successfully');
        navigation.replace(screen as any);
      } else {
        Alert.alert('Selection Failed', data.message || 'Unable to set role.');
      }
    } catch (error) {
      console.error('Role Selection Error:', error);
      Alert.alert('Network Error', 'Unable to connect to server.');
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
          <Text style={styles.tagline}>Your medicine care, every moment</Text>
        </LinearGradient>

        <View style={styles.content}>
          <Text style={styles.title}>Who are you?</Text>
          <Text style={styles.subtitle}>Select your role to continue</Text>

          {roles.map((role) => (
            <TouchableOpacity
              key={role.id}
              style={[styles.card, loading && { opacity: 0.5 }]}
              activeOpacity={0.7}
              onPress={() => handleRoleSelection(role.id, role.screen)}
              disabled={loading}
            >
              <View style={styles.iconContainer}>
                <Text style={{ fontSize: 24 }}>{role.icon}</Text>
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.roleTitle}>{role.title}</Text>
                <Text style={styles.roleDesc}>{role.description}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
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
    elevation: 10,
    shadowColor: COLORS.primaryDark, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20,
  },
  appName: { fontFamily: FONTS.bold, fontSize: 42, color: COLORS.white, letterSpacing: 1.5 },
  tagline: { fontFamily: FONTS.medium, fontSize: SIZES.sm, color: 'rgba(255,255,255,0.85)', marginTop: 10 },
  content: { paddingHorizontal: SIZES.padding + 4 },
  title: { fontFamily: FONTS.bold, fontSize: 26, color: COLORS.dark, marginBottom: 8 },
  subtitle: { fontFamily: FONTS.medium, fontSize: SIZES.md, color: COLORS.grey, marginBottom: 28 },
  card: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radiusLg, padding: 22, marginBottom: 20,
    flexDirection: 'row', alignItems: 'center', gap: 18, elevation: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 15,
    borderWidth: 1, borderColor: COLORS.lightGrey,
  },
  iconContainer: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.mint,
    alignItems: 'center', justifyContent: 'center',
  },
  textContainer: { flex: 1 },
  roleTitle: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
  roleDesc: { fontFamily: FONTS.medium, fontSize: SIZES.xs, color: COLORS.grey, marginTop: 4, lineHeight: 18 },
  arrow: { fontSize: 24, color: COLORS.primary, marginLeft: 8 },
});
