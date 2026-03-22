import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import SplashScreen from '../screens/SplashScreen';
import RoleSelectScreen from '../screens/RoleSelectScreen';
import LoginScreen from '../screens/LoginScreen';
import ShopkeeperDashboard from '../screens/ShopkeeperDashboard';
import ScanScreen from '../screens/ScanScreen';
import ScanResultScreen from '../screens/ScanResultScreen';
import PushToPatientScreen from '../screens/PushToPatientScreen';
import PatientDashboard from '../screens/PatientDashboard';
import DoseTrackerScreen from '../screens/DoseTrackerScreen';
import GuardianDashboard from '../screens/GuardianDashboard';
import SetReminderScreen from '../screens/SetReminderScreen';
import PrescriptionUploadScreen from '../screens/PrescriptionUploadScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { Role } from '../constants/mockData';

export type RootStackParamList = {
  Splash: undefined;
  RoleSelect: undefined;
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
        component={ShopkeeperDashboard} 
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text> }} 
      />
      <Tab.Screen 
        name="Scan" 
        component={ScanScreen} 
        options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>📷</Text> }} 
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen} 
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
        <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
        <Stack.Screen name="ShopkeeperTabs" component={ShopkeeperTabNavigator} />
        
        {/* These are kept in the stack for direct navigation/back flow if needed, 
            though tabs will handle the main navigation for shopkeeper */}
        <Stack.Screen name="ShopkeeperDashboard" component={ShopkeeperDashboard} />
        <Stack.Screen name="ScanScreen" component={ScanScreen} />
        <Stack.Screen name="ScanResult" component={ScanResultScreen} />
        <Stack.Screen name="PushToPatient" component={PushToPatientScreen} />
        <Stack.Screen name="PatientDashboard" component={PatientDashboard} />
        <Stack.Screen name="DoseTracker" component={DoseTrackerScreen} />
        <Stack.Screen name="GuardianDashboard" component={GuardianDashboard} />
        <Stack.Screen name="SetReminder" component={SetReminderScreen} />
        <Stack.Screen name="PrescriptionUpload" component={PrescriptionUploadScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
