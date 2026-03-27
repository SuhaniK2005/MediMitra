import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Common screens
import SplashScreen from '../screens/common/SplashScreen';
import LanguageScreen from '../screens/common/LanguageScreen';
import RegisterScreen from '../screens/common/RegisterScreen';
import LoginScreen from '../screens/common/LoginScreen';
import ProfileScreen from '../screens/common/ProfileScreen';

// New Auth Screens
import SignupPhoneScreen from '../screens/common/SignupPhoneScreen';
import SignupEmailScreen from '../screens/common/SignupEmailScreen';
import OTPScreen from '../screens/common/OTPScreen';
import SetPasswordScreen from '../screens/common/SetPasswordScreen';
import ForgotPasswordEmailScreen from '../screens/common/ForgotPasswordEmailScreen';
import NewPasswordScreen from '../screens/common/NewPasswordScreen';

// Shopkeeper screens
import HomeScreen from '../screens/shopkeeper/HomeScreen';
import ScanScreen from '../screens/shopkeeper/ScanScreen';
import ScanResultScreen from '../screens/shopkeeper/ScanResultScreen';
import PushToPatientScreen from '../screens/shopkeeper/PushToPatientScreen';

// Patient screens
import DashboardScreen from '../screens/patient/DashboardScreen';
import DoseTrackerScreen from '../screens/patient/DoseTrackerScreen';
import ScanBeforeTakeScreen from '../screens/patient/ScanBeforeTakeScreen';

// Guardian screens
import GuardianDashboard from '../screens/guardian/DashboardScreen';
import SetReminderScreen from '../screens/guardian/SetReminderScreen';
import AlertHistoryScreen from '../screens/guardian/AlertHistoryScreen';

import { Role } from '../constants/mockData';

export type RootStackParamList = {
  Splash: undefined;
  LanguageSelect: undefined;
  RoleSelect: undefined;
  Login: { role?: string };
  SignupPhone: undefined;
  SignupEmail: { phone: string };
  OTPVerification: { email: string; flow: 'signup' | 'forgotPassword'; phone?: string };
  SetPassword: { email: string; phone: string };
  ForgotPasswordEmail: undefined;
  NewPassword: { email: string };
  ShopkeeperTabs: undefined;
  ShopkeeperDashboard: undefined;
  ScanScreen: undefined;
  ScanResult: { status: 'valid' | 'warning' | 'expired' };
  PushToPatient: undefined;
  PatientDashboard: undefined;
  DoseTracker: undefined;
  GuardianDashboard: undefined;
  SetReminder: { patientName: string };
  PrescriptionUpload: undefined;
  History: undefined;
  Profile: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function ShopkeeperTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { height: 60, paddingBottom: 10 },
        tabBarActiveTintColor: '#21BAB1',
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
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>📷</Text> }} 
      />
      <Tab.Screen 
        name="History" 
        component={AlertHistoryScreen} 
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>📜</Text> }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text> }} 
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="LanguageSelect" component={LanguageScreen} />
        <Stack.Screen name="RoleSelect" component={RegisterScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignupPhone" component={SignupPhoneScreen} />
        <Stack.Screen name="SignupEmail" component={SignupEmailScreen} />
        <Stack.Screen name="OTPVerification" component={OTPScreen} />
        <Stack.Screen name="SetPassword" component={SetPasswordScreen} />
        <Stack.Screen name="ForgotPasswordEmail" component={ForgotPasswordEmailScreen} />
        <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
        <Stack.Screen name="ShopkeeperTabs" component={ShopkeeperTabNavigator} />
        
        {/* Shopkeeper */}
        <Stack.Screen name="ShopkeeperDashboard" component={HomeScreen} />
        <Stack.Screen name="ScanScreen" component={ScanScreen} />
        <Stack.Screen name="ScanResult" component={ScanResultScreen} />
        <Stack.Screen name="PushToPatient" component={PushToPatientScreen} />

        {/* Patient */}
        <Stack.Screen name="PatientDashboard" component={DashboardScreen} />
        <Stack.Screen name="DoseTracker" component={DoseTrackerScreen} />
        <Stack.Screen name="PrescriptionUpload" component={ScanBeforeTakeScreen} />

        {/* Guardian */}
        <Stack.Screen name="GuardianDashboard" component={GuardianDashboard} />
        <Stack.Screen name="SetReminder" component={SetReminderScreen} />
        <Stack.Screen name="History" component={AlertHistoryScreen} />

        {/* Common */}
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
