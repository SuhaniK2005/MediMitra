import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import CalendarModal from '../../../patient-feature/components/shared/CalendarModal';

/** Format a Date object → "28 Mar 2026" */
const formatDisplayDate = (date: Date): string => {
  const day = date.getDate();
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

/** Parse "28 Mar 2026" → Date for expiry calculation */
const parseDateStr = (dateStr: string): Date | null => {
  const monthMap: Record<string, number> = {
    Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11,
  };
  const parts = dateStr.split(' ');
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = monthMap[parts[1]];
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || month === undefined || isNaN(year)) return null;
  return new Date(year, month, day);
};

/** Days until expiry from today */
const getDaysRemaining = (expiryDateStr: string | undefined): number | null => {
  if (!expiryDateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = parseDateStr(expiryDateStr);
  if (!expiry) return null;
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

/** Status badge config */
const getStatusConfig = (days: number | null) => {
  if (days === null) return { text: 'UNKNOWN',       color: '#6B7A8F', bgColor: '#F2F4F7' };
  if (days < 0)      return { text: 'EXPIRED',       color: '#DC2626', bgColor: '#FEE2E2' };
  if (days <= 30)    return { text: 'EXPIRING SOON', color: '#D97706', bgColor: '#FEF3C7' };
  return              { text: 'VALID',               color: '#059669', bgColor: '#D1FAE5' };
};

// ─── Mock data ─────────────────────────────────────────────────────────────────
const MOCK_DATA = [
  { id: '1', name: 'Metformin 500mg', buyDate: '28 Mar 2026', expiryDate: '1 Apr 2027',  patient: 'Ramesh Ji'   },
  { id: '2', name: 'Sundyota',        buyDate: '28 Mar 2026', expiryDate: '28 Mar 2027', patient: 'Ramesh Ji'   },
  { id: '3', name: 'Amlo-D 5mg',      buyDate: '28 Mar 2026', expiryDate: '15 Apr 2026', patient: 'Ramesh Ji'   },
  { id: '4', name: 'Zee-Malt',        buyDate: '27 Mar 2026', expiryDate: '10 Feb 2026', patient: 'Rahul (Son)' },
];

export default function AlertHistoryScreen() {
  const navigation = useNavigation();

  const [selectedDate, setSelectedDate] = React.useState<Date>(new Date());
  const [calendarVisible, setCalendarVisible] = React.useState(false);

  const selectedDateLabel = formatDisplayDate(selectedDate);
  const filteredHistory = MOCK_DATA.filter(item => item.buyDate === selectedDateLabel);

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Calendar Modal */}
      <CalendarModal
        visible={calendarVisible}
        onClose={() => setCalendarVisible(false)}
        onSelectDate={(date) => setSelectedDate(date)}
        selectedDate={selectedDate}
      />

      {/* ── Header Gradient ── */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.headerGradient}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>History</Text>
          <View style={{ width: 44 }} />
        </View>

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

      {/* ── Card List ── */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredHistory.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📂</Text>
            <Text style={styles.emptyTitle}>No records found</Text>
            <Text style={styles.emptySubtitle}>No scan records for {selectedDateLabel}</Text>
          </View>
        ) : (
          filteredHistory.map((item) => {
            const days = getDaysRemaining(item.expiryDate);
            const config = getStatusConfig(days);

            return (
              <View key={item.id} style={styles.card}>
                {/* Medicine Icon */}
                <View style={[styles.iconContainer, { backgroundColor: config.bgColor }]}>
                  <Text style={{ fontSize: 24 }}>💊</Text>
                </View>

                {/* Card Content */}
                <View style={styles.cardContent}>
                  {/* Name + Badge row */}
                  <View style={styles.cardTopRow}>
                    <View style={{ flex: 1, marginRight: 8 }}>
                      <Text style={styles.medName} numberOfLines={1}>{item.name}</Text>
                      <Text style={styles.patientLabel}>{item.patient}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: config.bgColor }]}>
                      <Text style={[styles.statusText, { color: config.color }]}>
                        {config.text}
                      </Text>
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
              </View>
            );
          })
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6F9',
  },

  // ── Header ──────────────────────────────────────────────────────────────────
  headerGradient: {
    paddingTop: 56,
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
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTS.bold,
    fontSize: 26,
    color: COLORS.white,
    letterSpacing: 0.3,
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

  // ── Scroll Content ────────────────────────────────────────────────────────────
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 22,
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
    marginBottom: 8,
  },
  medName: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: '#1A1C1E',
  },
  patientLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.grey,
    marginTop: 2,
  },

  // ── Status Badge ──────────────────────────────────────────────────────────────
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 50,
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
    width: 62,
  },
  dateValue: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: '#1A1C1E',
  },
});
