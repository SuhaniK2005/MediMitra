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

import React, { useState, useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions,
  Modal, TouchableWithoutFeedback, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { api } from '../../../services/api';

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

  const isFocused = useIsFocused();
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Popup States
  const [isResultPopupVisible, setIsResultPopupVisible] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);

  const getDaysRemaining = (expiryDateString: string | undefined) => {
    if (!expiryDateString) return null;
    const today = new Date();
    const expiryDate = new Date(expiryDateString);
    today.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);
    const diffTime = expiryDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatusConfig = (days: number | null) => {
    if (days === null) return { text: 'Unknown', color: '#6B7A8F', icon: 'help-circle' };
    if (days < 0) return { text: 'Expired!', color: '#EF4444', icon: 'close-circle' };
    if (days === 0) return { text: 'Expires Today!', color: '#F59E0B', icon: 'alert-circle' };
    if (days <= 7) return { text: 'Expiring Soon!', color: '#EF4444', icon: 'alert-decagram' };
    if (days <= 30) return { text: 'Safe to Use', color: '#F59E0B', icon: 'check-circle' };
    return { text: 'Safe to Use', color: COLORS.primary, icon: 'check-all' };
  };

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/medicines/shopkeeper/recent');
      if (res.data?.success) {
        const formatted = res.data.scans.map((m: any) => {
          let st = 'valid';
          const exp = new Date(m.expiryDate);
          const now = new Date();
          const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 3600 * 24));
          if (diffDays < 0) st = 'expired';
          else if (diffDays < 30) st = 'warning';

          return {
            id: m._id,
            name: m.name || m.genericName || 'Unknown Medicine',
            time: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            expiry: exp.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
            status: st,
            fullData: m,
          };
        }).filter((m: { status: string }) => m.status !== 'expired')
          .slice(0, 5);
        setRecentScans(formatted);
      }
    } catch (e) {
      console.error('Failed to fetch scans', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) fetchHistory();
  }, [isFocused]);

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
            <Text style={styles.sectionTitle}>Recent Scans</Text>
            <TouchableOpacity onPress={() => navigation.navigate('History' as any)}>
              <Text style={{ color: COLORS.primary, fontFamily: FONTS.semiBold }}>See All ({recentScans.length})</Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
          ) : recentScans.length === 0 ? (
            <Text style={{ textAlign: 'center', color: COLORS.grey, marginTop: 40, fontFamily: FONTS.medium }}>No recent scans found.</Text>
          ) : (
            recentScans.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.scanItem}
              onPress={() => {
                setSelectedMedicine(item.fullData);
                setIsResultPopupVisible(true);
              }}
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
            ))
          )}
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
                  onPress={() => { closeDrawer(); navigation.navigate('RoleSelect'); }}
                >
                  <Ionicons name="people-outline" size={20} color={COLORS.primary} style={styles.popoverIcon} />
                  <Text style={styles.popoverItemTxt}>Switch Role</Text>
                </TouchableOpacity>
             </View>
             
             <View style={{ height: 1, backgroundColor: '#F0F0F0', marginVertical: 10 }} />

             <TouchableOpacity 
               style={[styles.popoverItem, { marginBottom: 5 }]}
               onPress={async () => { 
                 closeDrawer(); 
                 await AsyncStorage.multiRemove(['userToken', 'userData', 'currentRole']);
                 navigation.replace('Login' as any); 
               }}
             >
               <Ionicons name="log-out-outline" size={20} color="#FF7043" style={styles.popoverIcon} />
               <Text style={[styles.popoverItemTxt, { color: '#FF7043' }]}>Log Out</Text>
             </TouchableOpacity>
           </View>
        </View>
      </Modal>

      {/* Medicine Detail Popup (Same as Scan Result) */}
      <Modal visible={isResultPopupVisible} transparent animationType="fade">
        <View style={styles.modalOverlayDim}>
          <View style={styles.scanResultCard}>
            {(() => {
              if (!selectedMedicine) return null;
              const days = getDaysRemaining(selectedMedicine.expiryDate);
              const config = getStatusConfig(days);
              return (
                <>
                  <View style={[styles.statusHeader, { backgroundColor: config.color }]}>
                    <Text style={styles.statusTitle}>{config.text}</Text>
                  </View>

                  <View style={styles.scanResultBody}>
                    <Text style={styles.medNameValue}>{selectedMedicine.name || selectedMedicine.genericName || 'Medicine Details'}</Text>
                    
                    <View style={styles.scanInfoRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.scanInfoLabel}>EXPIRY DATE</Text>
                        <Text style={[styles.scanInfoValue, { color: config.color }]}>
                          {selectedMedicine.expiryDate ? new Date(selectedMedicine.expiryDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
                        </Text>
                      </View>
                      <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Text style={styles.scanInfoLabel}>BATCH NO.</Text>
                        <Text style={styles.scanInfoValue}>{selectedMedicine.batchNumber || 'N/A'}</Text>
                      </View>
                    </View>

                    <View style={styles.daysBadge}>
                      <Text style={[styles.daysNumBig, { color: config.color }]}>
                        {days === null ? '--' : days < 0 ? '0' : days}
                      </Text>
                      <Text style={styles.daysTxtSub}>
                        {days === null ? 'No Date' : days < 0 ? 'Medicine Expired' : days === 0 ? 'Expires Today' : 'Days remaining'}
                      </Text>
                    </View>

                    <TouchableOpacity 
                      style={[styles.closeBtnPopup, { backgroundColor: config.color }]} 
                      onPress={() => setIsResultPopupVisible(false)}
                    >
                      <Text style={styles.closeBtnText}>Close Details</Text>
                    </TouchableOpacity>
                  </View>
                </>
              );
            })()}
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
  // Popup Styles
  modalOverlayDim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  scanResultCard: { width: '80%', backgroundColor: '#FFFFFF', borderRadius: 24, overflow: 'hidden', elevation: 20 },
  statusHeader: { paddingVertical: 15, alignItems: 'center' },
  statusTitle: { fontFamily: FONTS.bold, fontSize: 20, color: '#FFFFFF' },
  statusSub: { display: 'none' }, // Removed
  scanResultBody: { padding: 20, alignItems: 'center' },
  medNameValue: { fontFamily: FONTS.bold, fontSize: 18, color: '#1E2A38', textAlign: 'center', marginBottom: 15 },
  scanInfoRow: { flexDirection: 'row', width: '100%', marginBottom: 15 },
  scanInfoLabel: { fontFamily: FONTS.bold, fontSize: 11, color: '#9CA3AF', letterSpacing: 0.5, marginBottom: 4 },
  scanInfoValue: { fontFamily: FONTS.bold, fontSize: 14, color: '#1E2A38' },
  daysBadge: { width: '100%', backgroundColor: '#F9FAFB', paddingVertical: 12, borderRadius: 16, alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#F0F0F0' },
  daysNumBig: { fontFamily: FONTS.bold, fontSize: 32, color: COLORS.primary },
  daysTxtSub: { fontFamily: FONTS.bold, fontSize: 12, color: '#6B7A8F', marginTop: -2 },
  closeBtnPopup: { width: '100%', height: 55, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  closeBtnText: { fontFamily: FONTS.bold, fontSize: 16, color: '#FFFFFF' },
});
