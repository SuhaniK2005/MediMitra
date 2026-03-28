import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS } from '../../../constants/colors';

type Route = RouteProp<RootStackParamList, 'SetReminder'>;
type Period = 'Morning' | 'Afternoon' | 'Night';
type AddedReminder = {
  id: string;
  period: Period;
  timeStr: string;
  foodStr: string;
  tablets: number;
};

const getFoodOptions = (p: Period) => {
  if (p === 'Morning')   return ['Before Breakfast', 'After Breakfast'];
  if (p === 'Afternoon') return ['Before Lunch', 'After Lunch'];
  return ['Before Dinner', 'After Dinner'];
};

export default function SetReminderScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const patientName = route.params?.patientName || 'Patient';

  // ── State ──────────────────────────────────────────────────────────────────
  const [period, setPeriod]   = useState<Period>('Afternoon');
  const [foodInst, setFoodInst] = useState('After Lunch');
  const [hour, setHour]       = useState(8);
  const [minute, setMinute]   = useState(0);
  const [amPm, setAmPm]       = useState<'AM' | 'PM'>('AM');
  const [tablets, setTablets] = useState(1);
  const [addedReminders, setAddedReminders] = useState<AddedReminder[]>([]);
  const [saved, setSaved]     = useState(false);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handlePeriodChange = (p: Period) => {
    setPeriod(p);
    setFoodInst(getFoodOptions(p)[1]); // default to "After X"
  };

  const handleSet = () => {
    const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${amPm}`;
    setAddedReminders(prev => [
      ...prev,
      { id: Date.now().toString(), period, timeStr, foodStr: foodInst, tablets },
    ]);
  };

  const removeReminder = (id: string) => {
    setAddedReminders(prev => prev.filter(r => r.id !== id));
  };

  // ── Success screen ─────────────────────────────────────────────────────────
  if (saved) {
    return (
      <SafeAreaView style={styles.successContainer}>
        <Text style={{ fontSize: 64 }}>⏰</Text>
        <Text style={styles.successTitle}>Reminder Saved!</Text>
        <Text style={styles.successSub}>
          {addedReminders.length} reminder(s) set for {patientName}
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.doneBtnText}>← Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ── Main screen ────────────────────────────────────────────────────────────
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      {/* ── Gradient Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.white} />
        </TouchableOpacity>
        <View style={{ flex: 1, paddingLeft: 10 }}>
          <Text style={styles.headerTitle}>Reminder and Dosage Set</Text>
          <Text style={styles.headerSub}>for {patientName}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="close" size={26} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* ── Scrollable Content ── */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Morning / Afternoon / Night tabs */}
        <View style={styles.tabsRow}>
          {(['Morning', 'Afternoon', 'Night'] as Period[]).map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.tabBtn, period === p && styles.tabBtnActive]}
              onPress={() => handlePeriodChange(p)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, period === p && styles.tabTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Period label + food chips */}
        <Text style={styles.periodLabel}>{period}:</Text>
        <View style={styles.foodChipsRow}>
          {getFoodOptions(period).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.foodChip, foodInst === f && styles.foodChipActive]}
              onPress={() => setFoodInst(f)}
              activeOpacity={0.8}
            >
              <Text style={[styles.foodChipText, foodInst === f && styles.foodChipTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Time Picker */}
        <View style={styles.timePickerContainer}>
          <View style={styles.timePickerRow}>
            {/* Hours */}
            <View style={styles.timeUnitCol}>
              <TouchableOpacity onPress={() => setHour(h => (h % 12) + 1)}>
                <Text style={styles.timeArrowTeal}>▲</Text>
              </TouchableOpacity>
              <View style={styles.timeValueBox}>
                <Text style={styles.timeValueText}>{String(hour).padStart(2, '0')}</Text>
              </View>
              <TouchableOpacity onPress={() => setHour(h => (h === 1 ? 12 : h - 1))}>
                <Text style={styles.timeArrowTeal}>▼</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.timeColon}>:</Text>

            {/* Minutes */}
            <View style={styles.timeUnitCol}>
              <TouchableOpacity onPress={() => setMinute(m => (m + 5) % 60)}>
                <Text style={styles.timeArrowTeal}>▲</Text>
              </TouchableOpacity>
              <View style={styles.timeValueBox}>
                <Text style={styles.timeValueText}>{String(minute).padStart(2, '0')}</Text>
              </View>
              <TouchableOpacity onPress={() => setMinute(m => (m - 5 + 60) % 60)}>
                <Text style={styles.timeArrowTeal}>▼</Text>
              </TouchableOpacity>
            </View>

            {/* AM / PM */}
            <View style={[styles.timeUnitCol, { marginLeft: 20 }]}>
              <TouchableOpacity onPress={() => setAmPm(a => a === 'AM' ? 'PM' : 'AM')}>
                <Text style={styles.timeArrowTeal}>▲</Text>
              </TouchableOpacity>
              <View style={styles.timeValueBox}>
                <Text style={[styles.timeValueText, { color: COLORS.primary }]}>{amPm}</Text>
              </View>
              <TouchableOpacity onPress={() => setAmPm(a => a === 'AM' ? 'PM' : 'AM')}>
                <Text style={styles.timeArrowTeal}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Tablets Stepper */}
          <View style={styles.stepperWrapper}>
            <Text style={styles.stepperLabel}>💊 Tablets:</Text>
            <View style={styles.stepperControls}>
              <TouchableOpacity
                style={styles.stepBtnSmall}
                onPress={() => setTablets(Math.max(1, tablets - 1))}
              >
                <Text style={styles.stepBtnTextSmall}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepCountText}>{tablets}</Text>
              <TouchableOpacity
                style={styles.stepBtnSmall}
                onPress={() => setTablets(tablets + 1)}
              >
                <Text style={styles.stepBtnTextSmall}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* SET button */}
          <TouchableOpacity style={styles.setBtn} onPress={handleSet} activeOpacity={0.85}>
            <Text style={styles.setBtnText}>SET</Text>
          </TouchableOpacity>
        </View>

        {/* Added Reminders List */}
        <Text style={styles.setRemindersHeader}>SET REMINDERS:</Text>
        {addedReminders.length === 0 ? (
          <Text style={styles.noRemindersText}>No reminders set yet</Text>
        ) : (
          addedReminders.map((rem) => (
            <View key={rem.id} style={styles.reminderCardItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.remCardTitle}>{rem.period}</Text>
                <Text style={styles.remCardSub}>
                  {rem.timeStr}  •  {rem.foodStr}  •  {rem.tablets} Pill(s)
                </Text>
              </View>
              <TouchableOpacity onPress={() => removeReminder(rem.id)}>
                <Text style={styles.remRemoveText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Sticky Save Button ── */}
      <View style={styles.bottomSaveContainer}>
        <TouchableOpacity
          style={styles.bottomSaveBtn}
          activeOpacity={0.85}
          onPress={() => setSaved(true)}
        >
          <MaterialCommunityIcons name="bell-ring" size={20} color={COLORS.white} style={{ marginRight: 8 }} />
          <Text style={styles.bottomSaveBtnText}>Save Reminder</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  // ── Header ──────────────────────────────────────────────────────────────────
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 52,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.white,
  },
  headerSub: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.white,
    opacity: 0.9,
    marginTop: 2,
  },

  // ── Scroll Content ───────────────────────────────────────────────────────────
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },

  // ── Period Tabs ──────────────────────────────────────────────────────────────
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#F0F4F8',
    borderRadius: 20,
  },
  tabBtnActive: {
    backgroundColor: 'rgba(33,186,177,0.1)',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontFamily: FONTS.medium,
    color: COLORS.grey,
    fontSize: 14,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontFamily: FONTS.bold,
  },

  // ── Period Label & Food Chips ─────────────────────────────────────────────────
  periodLabel: {
    fontFamily: FONTS.bold,
    color: '#1E2A38',
    fontSize: 16,
    marginBottom: 10,
  },
  foodChipsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  foodChip: {
    backgroundColor: '#F0F4F8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  foodChipActive: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  foodChipText: {
    color: COLORS.grey,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  foodChipTextActive: {
    color: COLORS.primary,
    fontFamily: FONTS.bold,
  },

  // ── Time Picker ──────────────────────────────────────────────────────────────
  timePickerContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeUnitCol: {
    alignItems: 'center',
  },
  timeArrowTeal: {
    color: COLORS.primary,
    fontSize: 24,
    padding: 5,
  },
  timeValueBox: {
    backgroundColor: COLORS.white,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginVertical: 5,
    minWidth: 72,
    alignItems: 'center',
  },
  timeValueText: {
    fontFamily: FONTS.bold,
    fontSize: 32,
    color: '#1E2A38',
  },
  timeColon: {
    fontFamily: FONTS.bold,
    fontSize: 40,
    color: '#1E2A38',
    marginHorizontal: 10,
    marginBottom: 6,
  },

  // ── Stepper ───────────────────────────────────────────────────────────────────
  stepperWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: '#F0F4F8',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: 'center',
    gap: 16,
  },
  stepperLabel: {
    fontFamily: FONTS.semiBold,
    color: '#1E2A38',
    fontSize: 14,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stepBtnSmall: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnTextSmall: {
    color: COLORS.white,
    fontSize: 20,
    fontFamily: FONTS.bold,
    lineHeight: 24,
  },
  stepCountText: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: '#1E2A38',
    minWidth: 24,
    textAlign: 'center',
  },

  // ── SET Button ────────────────────────────────────────────────────────────────
  setBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 48,
    borderRadius: 25,
    marginTop: 20,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  setBtnText: {
    color: COLORS.white,
    fontFamily: FONTS.bold,
    fontSize: 16,
    letterSpacing: 1,
  },

  // ── Added Reminders List ──────────────────────────────────────────────────────
  setRemindersHeader: {
    fontFamily: FONTS.bold,
    color: '#1E2A38',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  noRemindersText: {
    textAlign: 'center',
    color: COLORS.grey,
    fontFamily: FONTS.medium,
    marginTop: 8,
    marginBottom: 16,
  },
  reminderCardItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: '#EEE',
    alignItems: 'center',
    marginBottom: 10,
  },
  remCardTitle: {
    fontFamily: FONTS.bold,
    color: '#1E2A38',
    fontSize: 15,
    marginBottom: 3,
  },
  remCardSub: {
    fontFamily: FONTS.medium,
    color: COLORS.primary,
    fontSize: 13,
  },
  remRemoveText: {
    color: '#FF4D4D',
    fontFamily: FONTS.bold,
    fontSize: 13,
  },

  // ── Bottom Save Button ────────────────────────────────────────────────────────
  bottomSaveContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  bottomSaveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  bottomSaveBtnText: {
    color: COLORS.white,
    fontFamily: FONTS.bold,
    fontSize: 18,
  },

  // ── Success Screen ────────────────────────────────────────────────────────────
  successContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  successTitle: {
    fontFamily: FONTS.bold,
    fontSize: 28,
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  successSub: {
    fontFamily: FONTS.regular,
    fontSize: 16,
    color: COLORS.grey,
    textAlign: 'center',
    marginBottom: 32,
  },
  doneBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 32,
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  doneBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.white,
  },
});
