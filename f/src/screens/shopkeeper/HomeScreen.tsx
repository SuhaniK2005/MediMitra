import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { RECENT_SCANS } from '../../constants/mockData';

const { width } = Dimensions.get('window');
type Nav = StackNavigationProp<RootStackParamList, 'ShopkeeperDashboard'>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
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
            <View style={styles.avatar}>
              <Text style={{ fontSize: 24 }}>👨‍⚕️</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats Cards Row */}
          <View style={styles.cardRow}>
            <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
              <View style={[styles.cardIcon, { backgroundColor: '#C8E6C9' }]}>
                <Text style={{ fontSize: 24 }}>📦</Text>
              </View>
              <View>
                <Text style={styles.cardVal}>12</Text>
                <Text style={styles.cardLabel}>Today's Scans</Text>
              </View>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#FFEBEE' }]}>
              <View style={[styles.cardIcon, { backgroundColor: '#FFCDD2' }]}>
                <Text style={{ fontSize: 24 }}>⚠️</Text>
              </View>
              <View>
                <Text style={styles.cardVal}>3</Text>
                <Text style={styles.cardLabel}>Expired Items</Text>
              </View>
            </View>
          </View>

          {/* Primary CTA: Big Scan Button */}
          <TouchableOpacity 
            style={styles.scanMainBtn}
            onPress={() => navigation.navigate('ScanScreen')}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryDark]}
              style={styles.scanBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={{ fontSize: 32, marginRight: 15 }}>📷</Text>
              <View>
                <Text style={styles.scanBtnTitle}>Scan Medicine</Text>
                <Text style={styles.scanBtnSub}>Tap to check expiry & safety</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Recent Scans List */}
          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>Recent Scans</Text>
            <TouchableOpacity><Text style={{ color: COLORS.primary, fontFamily: FONTS.semiBold }}>View All</Text></TouchableOpacity>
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
                <Text style={styles.itemTime}>{item.time}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.statusBadge, { backgroundColor: item.status === 'valid' ? COLORS.successBg : item.status === 'warning' ? COLORS.warningBg : COLORS.dangerBg }]}>
                  <Text style={[styles.statusBadgeText, { color: item.status === 'valid' ? COLORS.success : item.status === 'warning' ? COLORS.warning : COLORS.danger }]}>{item.status.toUpperCase()}</Text>
                </View>
                {item.status !== 'expired' && (
                  <TouchableOpacity 
                    style={styles.pushFastBtn}
                    onPress={() => navigation.navigate('PushToPatient')}
                  >
                    <Text style={{ fontSize: 16 }}>📤</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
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
  content: { marginTop: -25, paddingHorizontal: SIZES.padding },
  cardRow: { flexDirection: 'row', gap: 15, marginBottom: 25 },
  statCard: {
    flex: 1, borderRadius: SIZES.radiusLg, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    elevation: 4, shadowOpacity: 0.08,
  },
  cardIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardVal: { fontFamily: FONTS.bold, fontSize: 20, color: COLORS.dark },
  cardLabel: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.grey },
  scanMainBtn: { marginBottom: 30, elevation: 8, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 15 },
  scanBtnGradient: {
    padding: 24, borderRadius: SIZES.radiusLg,
    flexDirection: 'row', alignItems: 'center',
  },
  scanBtnTitle: { fontFamily: FONTS.bold, fontSize: 22, color: COLORS.white },
  scanBtnSub: { fontFamily: FONTS.medium, fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: SIZES.base, color: COLORS.dark },
  scanItem: {
    backgroundColor: COLORS.white, borderRadius: SIZES.radius, padding: 15,
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12,
    elevation: 2, shadowOpacity: 0.05,
  },
  itemIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  itemName: { fontFamily: FONTS.bold, fontSize: SIZES.sm, color: COLORS.dark },
  itemTime: { fontFamily: FONTS.regular, fontSize: SIZES.xs, color: COLORS.grey, marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusBadgeText: { fontFamily: FONTS.bold, fontSize: 10 },
  pushFastBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.tealLight,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.primary,
  },
});
