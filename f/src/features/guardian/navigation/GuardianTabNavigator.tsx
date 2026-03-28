import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

// Screens
import GuardianDashboard from '../screens/DashboardScreen';
import AlertHistoryScreen from '../screens/AlertHistoryScreen';
import ScanScreen from '../../pharmacist/screens/ScanScreen'; // Using project's scan screen

const Tab = createBottomTabNavigator();

export default function GuardianTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { 
          height: 75, 
          paddingBottom: 15, 
          paddingTop: 10, 
          backgroundColor: 'white',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
        },
        tabBarActiveTintColor: '#21BAB1',
        tabBarInactiveTintColor: '#A0A0A0',
      }}
    >
      <Tab.Screen
        name="Home"
        component={GuardianDashboard}
        options={{
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>🏠</Text>,
          tabBarLabel: 'Home'
        }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: () => (
            <View style={styles.scanButtonContainer}>
              <View style={styles.scanButton}>
                <MaterialIcons name="qr-code-scanner" size={32} color="white" />
              </View>
            </View>
          )
        }}
      />
      <Tab.Screen
        name="Alerts"
        component={AlertHistoryScreen}
        options={{
          tabBarIcon: () => <Text style={{ fontSize: 24 }}>🔔</Text>,
          tabBarBadge: 3,
          tabBarBadgeStyle: { backgroundColor: '#FF4D4D', color: 'white', fontSize: 10 },
          tabBarLabel: 'Alerts'
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  scanButtonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanButton: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#21BAB1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 35,
    elevation: 8,
    borderWidth: 4,
    borderColor: 'white',
    shadowColor: '#21BAB1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  }
});
