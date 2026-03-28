import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS } from '../../constants/colors';

interface CalendarModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectDate: (date: Date) => void;
  selectedDate?: Date | null;
}

export default function CalendarModal({ visible, onClose, onSelectDate, selectedDate }: CalendarModalProps) {
  const [currentDate, setCurrentDate] = React.useState(
    selectedDate ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1) : new Date()
  );

  // Sync calendar view when selectedDate prop changes
  useEffect(() => {
    if (selectedDate) {
      setCurrentDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    }
  }, [selectedDate]);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  const changeMonth = (delta: number) => {
    const next = new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1);
    setCurrentDate(next);
  };

  const handleDatePress = (day: number, isOtherMonth: boolean) => {
    if (isOtherMonth) return;
    const selected = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    onSelectDate(selected);
    onClose();
  };

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Logic to generate dates for grid
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDaysInMonth = new Date(year, month, 0).getDate();
  
  const gridDates = [];
  // Prev month dates
  for (let i = firstDay - 1; i >= 0; i--) {
    gridDates.push({ d: prevDaysInMonth - i, other: true });
  }
  // Current month
  for (let i = 1; i <= daysInMonth; i++) {
    gridDates.push({ d: i, other: false });
  }
  // Next month
  const remaining = 42 - gridDates.length;
  for (let i = 1; i <= remaining; i++) {
    gridDates.push({ d: i, other: true });
  }

  const today = new Date();
  const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.container} onStartShouldSetResponder={() => true}>
          <View style={styles.header}>
            <Text style={styles.monthTitle}>{monthNames[month]} {year}</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => changeMonth(-1)}>
                <MaterialCommunityIcons name="chevron-up" size={20} color={COLORS.dark} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => changeMonth(1)}>
                <MaterialCommunityIcons name="chevron-down" size={20} color={COLORS.dark} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={onClose}>
                <MaterialCommunityIcons name="close" size={20} color={COLORS.dark} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.grid}>
            {days.map(d => (
              <View key={d} style={styles.dayBox}><Text style={styles.dayText}>{d}</Text></View>
            ))}
            {gridDates.map((item, i) => {
              const isSelected = selectedDate && 
                               selectedDate.getDate() === item.d && 
                               selectedDate.getMonth() === month && 
                               selectedDate.getFullYear() === year && 
                               !item.other;
              const matchesToday = isCurrentMonth && item.d === today.getDate() && !item.other;

              return (
                <TouchableOpacity 
                  key={i} 
                  style={[styles.dateBox, isSelected && styles.selectedDateBox]}
                  onPress={() => handleDatePress(item.d, item.other)}
                >
                  <Text style={[
                    styles.dateText, 
                    item.other && styles.otherMonthText,
                    matchesToday && styles.todayText,
                    isSelected && styles.selectedDateText
                  ]}>{item.d}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.footer} onPress={() => { 
            const now = new Date();
            setCurrentDate(now);
            onSelectDate(now);
            onClose();
          }}>
            <Text style={styles.footerText}>Go to today</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  container: { width: '85%', backgroundColor: COLORS.white, borderRadius: 24, padding: 20, elevation: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  monthTitle: { fontFamily: FONTS.bold, fontSize: 20, color: COLORS.dark },
  headerActions: { flexDirection: 'row', gap: 10 },
  actionBtn: { padding: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayBox: { width: '14.28%', alignItems: 'center', marginBottom: 15 },
  dayText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.grey },
  dateBox: { width: '14.28%', height: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 5, borderRadius: 20 },
  selectedDateBox: { backgroundColor: COLORS.primary },
  dateText: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.dark },
  selectedDateText: { color: COLORS.white },
  otherMonthText: { color: COLORS.lightGrey, fontFamily: FONTS.medium },
  todayText: { color: COLORS.primary },
  footer: { marginTop: 15, alignItems: 'flex-end' },
  footerText: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.primary },
});
