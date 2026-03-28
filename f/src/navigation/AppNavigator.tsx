import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Common screens
import SplashScreen from '../screens/common/SplashScreen';
import ProfileScreen from '../screens/common/ProfileScreen';

// Auth screens (New Module)
import LanguageSelectionScreen from '../features/auth/screens/LanguageSelectionScreen';
import LoginScreen from '../features/auth/screens/LoginScreen';
import RoleSelectionScreen from '../features/auth/screens/RoleSelectionScreen';
import SignupPhoneScreen from '../features/auth/screens/SignupPhoneScreen';
import SignupEmailScreen from '../features/auth/screens/SignupEmailScreen';
import OTPScreen from '../features/auth/screens/OTPScreen';
import SetPasswordScreen from '../features/auth/screens/SetPasswordScreen';
import ForgotPasswordEmailScreen from '../features/auth/screens/ForgotPasswordEmailScreen';
import NewPasswordScreen from '../features/auth/screens/NewPasswordScreen';

// Shopkeeper (Pharmacist) screens — all consolidated in src/features/pharmacist/
import HomeScreen from '../features/pharmacist/screens/HomeScreen';
import ScanScreen from '../features/pharmacist/screens/ScanScreen';
import ScanResultScreen from '../features/pharmacist/screens/ScanResultScreen';
import PushToPatientScreen from '../features/pharmacist/screens/PushToPatientScreen';
import HistoryScreen from '../features/pharmacist/screens/HistoryScreen';
import EditDetailsScreen from '../features/pharmacist/screens/EditDetailsScreen';
import ResetPasswordScreen from '../features/pharmacist/screens/ResetPasswordScreen';

// Patient screens
import DashboardScreen from '../patient-feature/screens/DashboardScreen';
import DoseTrackerScreen from '../patient-feature/screens/DoseTrackerScreen';
import ScanBeforeTakeScreen from '../patient-feature/screens/ScanBeforeTakeScreen';
import PatientHistoryScreen from '../patient-feature/screens/HistoryScreen';

// Guardian screens — consolidated in src/features/guardian/
import GuardianTabNavigator from '../features/guardian/navigation/GuardianTabNavigator';
import SetReminderScreen from '../features/guardian/screens/SetReminderScreen';
import AlertHistoryScreen from '../features/guardian/screens/AlertHistoryScreen';
import ViewPrescriptionScreen from '../features/guardian/screens/ViewPrescriptionScreen';



import { Role } from '../constants/mockData';

export type RootStackParamList = {
  Splash: undefined;
  LanguageSelection: undefined;
  Login: { role?: string };
  SignupPhone: undefined;
  SignupEmail: { phone: string };
  OTPVerification: { email: string; flow: 'signup' | 'forgotPassword'; phone?: string };
  SetPassword: { email: string; phone: string };
  ForgotPasswordEmail: undefined;
  NewPassword: { email: string };
  RoleSelect: undefined;

  ShopkeeperTabs: undefined;
  ShopkeeperDashboard: undefined;
  ShopkeeperHistory: undefined;
  ScanScreen: undefined;
  ScanResult: { status?: 'valid' | 'warning' | 'expired'; medicineData?: any };
  PushToPatient: undefined;
  EditDetails: undefined;
  ResetPassword: undefined;
  PatientDashboard: undefined;
  DoseTracker: undefined;
  GuardianDashboard: undefined;
  SetReminder: { patientName: string; medId?: string };
  AlertHistory: undefined;
  ViewPrescription: { patientName: string; medId?: string };

  PrescriptionUpload: undefined;
  PatientHistory: undefined;
  Profile: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function ShopkeeperTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { height: 60, paddingBottom: 10, borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: '#FFFFFF', position: 'absolute' },
        tabBarActiveTintColor: '#22C55E',
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text> }} 
      />
      <Tab.Screen 
        name="Scan" 
        component={ScanScreen} 
        options={{ 
          tabBarLabel: 'Scan', tabBarLabelStyle: { color: '#22C55E', fontSize: 10, fontWeight: 'bold', marginTop: -5 },
          tabBarIcon: () => (
            <View style={{
                width: 66, height: 66, borderRadius: 33, backgroundColor: '#22C55E',
                justifyContent: 'center', alignItems: 'center',
                marginBottom: 24, elevation: 8, 
                shadowColor: '#22C55E', shadowOpacity: 0.4, shadowRadius: 15, shadowOffset: { width: 0, height: 10 }
            }}>
                <MaterialIcons name="qr-code-scanner" size={32} color="white" />
            </View>
          ) 
        }} 
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{ tabBarIcon: ({ color }) => <MaterialIcons name="history" size={24} color={color} /> }} 
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} />
        
        {/* Auth Stack */}
        <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignupPhone" component={SignupPhoneScreen} />
        <Stack.Screen name="SignupEmail" component={SignupEmailScreen} />
        <Stack.Screen name="OTPVerification" component={OTPScreen} />
        <Stack.Screen name="SetPassword" component={SetPasswordScreen} />
        <Stack.Screen name="ForgotPasswordEmail" component={ForgotPasswordEmailScreen} />
        <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
        <Stack.Screen name="RoleSelect" component={RoleSelectionScreen} />

        <Stack.Screen name="ShopkeeperTabs" component={ShopkeeperTabNavigator} />
        
        {/* Shopkeeper */}
        <Stack.Screen name="ShopkeeperDashboard" component={HomeScreen} />
        <Stack.Screen name="ScanScreen" component={ScanScreen} />
        <Stack.Screen name="ScanResult" component={ScanResultScreen} />
        <Stack.Screen name="PushToPatient" component={PushToPatientScreen} />
        <Stack.Screen name="ShopkeeperHistory" component={HistoryScreen} />
        <Stack.Screen name="EditDetails" component={EditDetailsScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />

        {/* Patient */}
        <Stack.Screen name="PatientDashboard" component={DashboardScreen} />
        <Stack.Screen name="DoseTracker" component={DoseTrackerScreen} />
        <Stack.Screen name="PrescriptionUpload" component={ScanBeforeTakeScreen} />
        <Stack.Screen name="PatientHistory" component={PatientHistoryScreen} />

        {/* Guardian */}
        <Stack.Screen name="GuardianDashboard" component={GuardianTabNavigator} />

        <Stack.Screen name="SetReminder" component={SetReminderScreen} />
        <Stack.Screen name="AlertHistory" component={AlertHistoryScreen} />
        <Stack.Screen name="ViewPrescription" component={ViewPrescriptionScreen} />


        {/* Common */}
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
