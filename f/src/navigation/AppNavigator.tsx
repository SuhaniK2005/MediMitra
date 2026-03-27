import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Common screens
import SplashScreen from '../screens/common/SplashScreen';
import RegisterScreen from '../screens/common/RegisterScreen';
import LoginScreen from '../screens/common/LoginScreen';
import ProfileScreen from '../screens/common/ProfileScreen';

// Shopkeeper (Pharmacist) screens — all consolidated in src/features/pharmacist/
import HomeScreen from '../features/pharmacist/screens/HomeScreen';
import ScanScreen from '../features/pharmacist/screens/ScanScreen';
import ScanResultScreen from '../features/pharmacist/screens/ScanResultScreen';
import PushToPatientScreen from '../features/pharmacist/screens/PushToPatientScreen';
import EditDetailsScreen from '../features/pharmacist/screens/EditDetailsScreen';
import ResetPasswordScreen from '../features/pharmacist/screens/ResetPasswordScreen';

// Patient screens
import DashboardScreen from '../patient-feature/screens/DashboardScreen';
import DoseTrackerScreen from '../patient-feature/screens/DoseTrackerScreen';
import ScanBeforeTakeScreen from '../patient-feature/screens/ScanBeforeTakeScreen';
import PatientHistoryScreen from '../patient-feature/screens/HistoryScreen';

// Guardian screens
import GuardianDashboard from '../screens/guardian/DashboardScreen';
import SetReminderScreen from '../screens/guardian/SetReminderScreen';
import AlertHistoryScreen from '../screens/guardian/AlertHistoryScreen';

import { Role } from '../constants/mockData';

export type RootStackParamList = {
  Splash: undefined;
  RoleSelect: undefined;
  Login: { role: string };
  ShopkeeperTabs: undefined;
  ShopkeeperDashboard: undefined;
  ScanScreen: undefined;
  ScanResult: { status: 'valid' | 'warning' | 'expired' };
  PushToPatient: undefined;
  EditDetails: undefined;
  ResetPassword: undefined;
  PatientDashboard: undefined;
  DoseTracker: undefined;
  GuardianDashboard: undefined;
  SetReminder: { patientName: string };
  PrescriptionUpload: undefined;
  History: undefined;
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
        options={{ 
          tabBarLabel: '',
          tabBarIcon: () => (
            <View style={{
                width: 60, height: 60, borderRadius: 30, backgroundColor: '#21BAB1',
                justifyContent: 'center', alignItems: 'center',
                marginBottom: 20, elevation: 5, shadowColor: '#21BAB1', shadowOpacity: 0.3, shadowRadius: 5
            }}>
                <MaterialIcons name="qr-code-scanner" size={32} color="white" />
            </View>
          ) 
        }} 
      />
      <Tab.Screen 
        name="Push Details" 
        component={PushToPatientScreen} 
        options={{ tabBarIcon: ({ color }) => <MaterialIcons name="send" size={24} color={color} /> }} 
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Splash">
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="RoleSelect" component={RegisterScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="ShopkeeperTabs" component={ShopkeeperTabNavigator} />
        
        {/* Shopkeeper */}
        <Stack.Screen name="ShopkeeperDashboard" component={HomeScreen} />
        <Stack.Screen name="ScanScreen" component={ScanScreen} />
        <Stack.Screen name="ScanResult" component={ScanResultScreen} />
        <Stack.Screen name="PushToPatient" component={PushToPatientScreen} />
        <Stack.Screen name="EditDetails" component={EditDetailsScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />

        {/* Patient */}
        <Stack.Screen name="PatientDashboard" component={DashboardScreen} />
        <Stack.Screen name="DoseTracker" component={DoseTrackerScreen} />
        <Stack.Screen name="PrescriptionUpload" component={ScanBeforeTakeScreen} />
        <Stack.Screen name="PatientHistory" component={PatientHistoryScreen} />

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
