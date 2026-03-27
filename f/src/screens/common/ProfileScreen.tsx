import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, FONTS, SIZES } from '../../constants/colors';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [userData, setUserData] = React.useState<any>(null);

  React.useEffect(() => {
    const loadUser = async () => {
      const data = await AsyncStorage.getItem('userData');
      if (data) setUserData(JSON.parse(data));
    };
    if (isFocused) loadUser();
  }, [isFocused]);

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Logout', 
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.clear();
          navigation.reset({ index: 0, routes: [{ name: 'Login' as never }] });
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Text style={{ fontSize: 40 }}>{userData?.currentRole === 'shopkeeper' ? '🏪' : '👤'}</Text>
          </View>
          <Text style={styles.userName}>{userData?.name || 'MediMitra User'}</Text>
          <Text style={styles.userSub}>{userData?.currentRole?.toUpperCase() || 'ROLE NOT SET'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop Management</Text>
          
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('PrescriptionUpload' as never)}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#E3F2FD' }]}>
              <Text style={{ fontSize: 20 }}>📄</Text>
            </View>
            <Text style={styles.menuTxt}>Upload Prescription (OCR)</Text>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => navigation.navigate('PushToPatient' as never)}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#E0F2F1' }]}>
              <Text style={{ fontSize: 20 }}>📤</Text>
            </View>
            <Text style={styles.menuTxt}>Push Medicine to Patient</Text>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: '#F3E5F5' }]}>
              <Text style={{ fontSize: 20 }}>📊</Text>
            </View>
            <Text style={styles.menuTxt}>Monthly Reports</Text>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('RoleSelect' as never)}>
            <View style={[styles.menuIcon, { backgroundColor: '#FFF3E0' }]}>
              <Text style={{ fontSize: 20 }}>🔄</Text>
            </View>
            <Text style={styles.menuTxt}>Switch Role</Text>
            <Text style={styles.menuArrow}>→</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={[styles.menuIcon, { backgroundColor: '#FFEBEE' }]}>
              <Text style={{ fontSize: 20 }}>🚪</Text>
            </View>
            <Text style={[styles.menuTxt, { color: COLORS.danger }]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 40 },
  profileHeader: { alignItems: 'center', paddingVertical: 40, backgroundColor: COLORS.white },
  avatarLarge: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.tealLight, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  userName: { fontFamily: FONTS.bold, fontSize: 22, color: COLORS.dark },
  userSub: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.grey, marginTop: 4 },
  section: { marginTop: 25, paddingHorizontal: 20 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.grey, textTransform: 'uppercase', marginBottom: 15, letterSpacing: 1 },
  menuItem: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, 
    padding: 16, borderRadius: 15, marginBottom: 12, elevation: 2 
  },
  menuIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  menuTxt: { flex: 1, fontFamily: FONTS.bold, fontSize: 15, color: COLORS.dark },
  menuArrow: { color: COLORS.lightGrey, fontSize: 18 },
});
