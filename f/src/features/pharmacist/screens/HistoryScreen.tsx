/**
 * FILE: HistoryScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Scan History
 *
 * OVERVIEW:
 * Yeh screen pharmacist ke dwara scan kiye gaye medicines ki history dikhati hai.
 * - Medicine Name
 * - Date of Buy (Scan Date)
 * - Date of Expiry
 * - Status Badge: VALID / EXPIRING SOON / EXPIRED
 * - Date-based filter via Calendar Modal
 *
 * NAVIGATION: ShopkeeperDashboard / History (Tab)
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { api } from '../../../services/api';
import CalendarModal from '../../../patient-feature/components/shared/CalendarModal';

const { width } = Dimensions.get('window');

type HistoryItem = {
  id: string;
  name: string;
  buyDate: string;   // "28 Mar 2026"
  expiryDate: string; // "1 Apr 2027"
  status: 'valid' | 'warning' | 'expired';
};

type Nav = StackNavigationProp<RootStackParamList, 'ShopkeeperHistory'>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Format a Date → "28 Mar 2026" */
const formatDisplayDate = (date: Date): string => {
  const day = date.getDate();
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${day} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
};

/** Status badge config */
const getStatusConfig = (status: HistoryItem['status']) => {
  if (status === 'expired') return { text: 'EXPIRED',       color: '#DC2626', bgColor: '#FEE2E2' };
  if (status === 'warning') return { text: 'EXPIRING SOON', color: '#D97706', bgColor: '#FEF3C7' };
  return                    { text: 'VALID',               color: '#059669', bgColor: '#D1FAE5' };
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function HistoryScreen() {
  const navigation = useNavigation<Nav>();
  const isFocused = useIsFocused();

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [calendarVisible, setCalendarVisible] = useState(false);

  // ── Fetch from backend ──────────────────────────────────────────────────────
  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/medicines/shopkeeper/recent');
      if (res.data?.success) {
        const formatted: HistoryItem[] = res.data.scans.map((m: any) => {
          const exp = new Date(m.expiryDate);
          const now = new Date();
          const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 3600 * 24));
          let st: HistoryItem['status'] = 'valid';
          if (diffDays < 0)   st = 'expired';
          else if (diffDays < 30) st = 'warning';

          return {
            id: m._id,
            name: m.name || m.genericName || 'Unknown Medicine',
            buyDate: formatDisplayDate(new Date(m.createdAt)),
            expiryDate: formatDisplayDate(exp),
            status: st,
          };
        }).filter((item: HistoryItem) => item.status !== 'expired');
        setHistory(formatted);
      }
    } catch (e) {
      console.error('Failed to fetch history', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) fetchHistory();
  }, [isFocused]);

  // ── Filter by selected date ─────────────────────────────────────────────────
  const selectedDateLabel = formatDisplayDate(selectedDate);
  const filteredHistory = history.filter(item => item.buyDate === selectedDateLabel);

  // ── Card renderer ───────────────────────────────────────────────────────────
  const renderItem = ({ item }: { item: HistoryItem }) => {
    const config = getStatusConfig(item.status);
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('ScanResult' as any, { status: item.status })}
      >
        {/* Icon */}
        <View style={[styles.iconContainer, { backgroundColor: config.bgColor }]}>
          <Text style={{ fontSize: 24 }}>💊</Text>
        </View>

        {/* Content */}
        <View style={styles.cardContent}>
          {/* Name + Badge row */}
          <View style={styles.cardTopRow}>
            <Text style={styles.medName} numberOfLines={1}>{item.name}</Text>
            <View style={[styles.statusBadge, { backgroundColor: config.bgColor }]}>
              <Text style={[styles.statusText, { color: config.color }]}>{config.text}</Text>
            </View>
          </View>

          {/* Bought row */}
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>Bought:</Text>
            <Text style={styles.dateValue}>{item.buyDate}</Text>
          </View>

          {/* Expiry row */}
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>Expiry:</Text>
            <Text style={[
              styles.dateValue,
              { color: config.color === '#059669' ? '#1A1C1E' : config.color },
            ]}>
              {item.expiryDate}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Calendar Modal */}
      <CalendarModal
        visible={calendarVisible}
        onClose={() => setCalendarVisible(false)}
        onSelectDate={(date) => setSelectedDate(date)}
        selectedDate={selectedDate}
      />

      {/* Header Gradient */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.headerGradient}
      >
        {/* Title row (no back button in tab) */}
        <Text style={styles.headerTitle}>History</Text>

        {/* Date Filter Input */}
        <TouchableOpacity
          style={styles.dateSelector}
          activeOpacity={0.75}
          onPress={() => setCalendarVisible(true)}
        >
          <MaterialCommunityIcons
            name="calendar-month-outline"
            size={20}
            color="rgba(255,255,255,0.85)"
          />
          <Text style={styles.dateSelectorText}>{selectedDateLabel}</Text>
          <MaterialCommunityIcons
            name="chevron-down"
            size={20}
            color="rgba(255,255,255,0.7)"
          />
        </TouchableOpacity>
      </LinearGradient>

      {/* List */}
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 60 }} />
        ) : filteredHistory.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📂</Text>
            <Text style={styles.emptyTitle}>No records found</Text>
            <Text style={styles.emptySubtitle}>No scans on {selectedDateLabel}</Text>
          </View>
        ) : (
          <FlatList
            data={filteredHistory}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F9',
  },

  // ── Header ──────────────────────────────────────────────────────────────────
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    elevation: 12,
    shadowColor: COLORS.primaryDark,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 26,
    color: COLORS.white,
    letterSpacing: 0.3,
    marginBottom: 18,
  },

  // ── Date Filter ──────────────────────────────────────────────────────────────
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    height: 52,
    paddingHorizontal: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  dateSelectorText: {
    flex: 1,
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.white,
    letterSpacing: 0.2,
  },

  // ── Content ───────────────────────────────────────────────────────────────────
  content: {
    flex: 1,
    marginTop: 8,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 110,
  },

  // ── Empty State ───────────────────────────────────────────────────────────────
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 20,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: '#1E2A38',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: '#6B7A8F',
    textAlign: 'center',
  },

  // ── Card ──────────────────────────────────────────────────────────────────────
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  medName: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: '#1A1C1E',
    flex: 1,
    marginRight: 8,
  },

  // ── Status Badge ──────────────────────────────────────────────────────────────
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 50,       // pill shape
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.5,
  },

  // ── Date Rows ─────────────────────────────────────────────────────────────────
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dateLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: '#6B7A8F',
    width: 62,              // fixed width — values align perfectly
  },
  dateValue: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#1A1C1E',
  },
});
