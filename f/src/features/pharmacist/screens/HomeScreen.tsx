/**
 * FILE: HomeScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard
 *
 * OVERVIEW:
 * Yeh pharmacist ka main dashboard screen hai.
 * - Upar gradient header mein pharmacist ka naam aur aaj ki date dikhai deti hai.
 * - Top-right avatar button press karne par ek profile popover/menu khulta hai
 *   jisme "My Account", "Reset Password", "History", "Switch Role", aur "Log Out" options hain.
 * - Neeche aaj ke medicine scans ki list dikhai deti hai (recent scans).
 * - Kisi bhi scan item ko tap karne par ScanResultScreen par navigate karta hai.
 *
 * NAVIGATION: ShopkeeperDashboard / Home (Tab)
 * IMPORTS FROM: src/features/pharmacist/constants & navigation/AppNavigator
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions,
  Modal, TouchableWithoutFeedback,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { RECENT_SCANS } from '../../../constants/mockData';

const { width } = Dimensions.get('window');
type Nav = StackNavigationProp<RootStackParamList, 'ShopkeeperDashboard'>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'short', 
    day: 'numeric' 
  });

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backBtn}
              onPress={() => navigation.navigate('RoleSelect')}
            >
              <Text style={{ fontSize: 20, color: COLORS.white }}>←</Text>
            </TouchableOpacity>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.greeting}>Hello, Sharma Ji 👋</Text>
              <Text style={styles.date}>{today}</Text>
            </View>
            <TouchableOpacity 
              style={styles.avatar}
              onPress={openDrawer}
            >
              <Text style={{ fontSize: 24 }}>👨‍⚕️</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Today's Scan List Header */}
          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>Today's Scan</Text>
            <Text style={{ color: COLORS.primary, fontFamily: FONTS.semiBold }}>Total Scans: {RECENT_SCANS.length}</Text>
          </View>
          
          {RECENT_SCANS.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.scanItem}
              onPress={() => navigation.navigate('ScanResult', { status: item.status })}
            >
              <View style={[styles.itemIcon, { backgroundColor: item.status === 'valid' ? '#E8F5E9' : item.status === 'warning' ? '#FFF3E0' : '#FFEBEE' }]}>
                <Text style={{ fontSize: 20 }}>💊</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemTime}>{item.time} • Expiry: {item.expiry}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: item.status === 'valid' ? COLORS.successBg : item.status === 'warning' ? COLORS.warningBg : COLORS.dangerBg }]}>
                <Text style={[styles.statusBadgeText, { color: item.status === 'valid' ? COLORS.success : item.status === 'warning' ? COLORS.warning : COLORS.danger }]}>{item.status.toUpperCase()}</Text>
              </View>
            </TouchableOpacity>
          ))}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Floating Profile Popover */}
      <Modal visible={isDrawerOpen} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={closeDrawer}>
          <View style={styles.modalBg} />
        </TouchableWithoutFeedback>
        <View style={styles.popoverContainer}>
           <View style={styles.caret} />
           <View style={styles.popoverContent}>
             <View style={styles.drawerHeaderRow}>
               <View style={{ flex: 1 }}>
                 <Text style={styles.drawerName}>Sharma Ji</Text>
                 <Text style={[styles.drawerSub, { color: COLORS.primary, marginTop: 2 }]}>Shopkeeper</Text>
               </View>
             </View>
             
             <View style={{ height: 1, backgroundColor: '#F0F0F0', marginVertical: 10 }} />

             <View style={{ marginTop: 5 }}>
                <TouchableOpacity 
                  style={styles.popoverItem}
                  onPress={() => { closeDrawer(); navigation.navigate('EditDetails'); }}
                >
                  <Ionicons name="person-outline" size={20} color={COLORS.primary} style={styles.popoverIcon} />
                  <Text style={styles.popoverItemTxt}>My Account</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.popoverItem}
                  onPress={() => { closeDrawer(); navigation.navigate('ResetPassword'); }}
                >
                  <Ionicons name="key-outline" size={20} color={COLORS.primary} style={styles.popoverIcon} />
                  <Text style={styles.popoverItemTxt}>Reset Password</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.popoverItem}
                  onPress={() => { closeDrawer(); navigation.navigate('History'); }}
                >
                  <Ionicons name="time-outline" size={20} color={COLORS.primary} style={styles.popoverIcon} />
                  <Text style={styles.popoverItemTxt}>History</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.popoverItem}
                  onPress={() => { closeDrawer(); navigation.navigate('RoleSelect'); }}
                >
                  <Ionicons name="people-outline" size={20} color={COLORS.primary} style={styles.popoverIcon} />
                  <Text style={styles.popoverItemTxt}>Switch Role</Text>
                </TouchableOpacity>
             </View>
             
             <View style={{ height: 1, backgroundColor: '#F0F0F0', marginVertical: 10 }} />

             <TouchableOpacity 
               style={[styles.popoverItem, { marginBottom: 5 }]}
               onPress={() => { closeDrawer(); navigation.navigate('RoleSelect'); }}
             >
               <Ionicons name="log-out-outline" size={20} color="#FF7043" style={styles.popoverIcon} />
               <Text style={[styles.popoverItemTxt, { color: '#FF7043' }]}>Log Out</Text>
             </TouchableOpacity>
           </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: {
    paddingBottom: 50,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  header: {
    flexDirection: 'row', alignItems: 'center',
    padding: SIZES.padding, paddingTop: 60,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  greeting: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.white },
  date: { fontFamily: FONTS.regular, fontSize: SIZES.sm, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  content: { 
    marginTop: -25, 
    paddingHorizontal: SIZES.padding,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 20,
    minHeight: Dimensions.get('window').height * 0.7,
  },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
  scanItem: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 15,
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, shadowOffset: { width: 0, height: 2 },
  },
  itemIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  itemName: { fontFamily: FONTS.bold, fontSize: SIZES.sm, color: COLORS.dark },
  itemTime: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey, marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusBadgeText: { fontFamily: FONTS.bold, fontSize: 10 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  popoverContainer: {
    position: 'absolute',
    top: 110,
    right: 20,
    width: 220,
    alignItems: 'flex-end',
  },
  caret: {
    width: 16,
    height: 16,
    backgroundColor: COLORS.white,
    transform: [{ rotate: '45deg' }],
    marginBottom: -8,
    marginRight: 15,
    zIndex: 1,
  },
  popoverContent: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 15,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  drawerHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  drawerName: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark },
  drawerSub: { fontFamily: FONTS.medium, fontSize: 14 },
  popoverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  popoverIcon: { marginRight: 12 },
  popoverItemTxt: { 
    fontFamily: FONTS.medium, 
    fontSize: 15, 
    color: COLORS.dark 
  },
});
