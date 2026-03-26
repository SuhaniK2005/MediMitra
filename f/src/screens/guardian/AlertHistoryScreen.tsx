import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { RECENT_SCANS } from '../../constants/mockData';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

export default function AlertHistoryScreen() {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Calendar Logic
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const daysShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const calendarData = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // First day of current month (Sun=0)
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const calendarDays = [];
    
    // 1. Previous month days (padding)
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      calendarDays.push({ day: d, isCurrentMonth: false, fullDate: null });
    }
    
    // 2. Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const fullDate = `${i} ${months[month].substring(0, 3)} ${year}`;
      calendarDays.push({ 
        day: i, 
        isCurrentMonth: true, 
        fullDate, 
        isToday: new Date().toDateString() === new Date(year, month, i).toDateString() 
      });
    }
    
    // 3. Next month days (padding to fill 42 cells for a consistent 6-row grid)
    const remainingSlots = 42 - calendarDays.length;
    for (let i = 1; i <= remainingSlots; i++) {
      calendarDays.push({ day: i, isCurrentMonth: false, fullDate: null });
    }
    
    return calendarDays;
  }, [currentMonth]);

  const changeMonth = (offset: number) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(currentMonth.getMonth() + offset);
    setCurrentMonth(newMonth);
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    const fullDate = `${today.getDate()} ${months[today.getMonth()].substring(0, 3)} ${today.getFullYear()}`;
    setSelectedDateStr(fullDate);
    setShowCalendar(false);
  };

  const filteredScans = RECENT_SCANS.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (!selectedDateStr) return matchesSearch;
    return matchesSearch && item.soldDate === selectedDateStr;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={{ fontSize: 20, color: COLORS.dark }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Scan History</Text>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#777" style={{ marginRight: 10 }} />
          <TextInput 
            placeholder="Search medicine name..." 
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#A0A0A0"
          />
          <TouchableOpacity 
            style={styles.calendarToggle}
            onPress={() => setShowCalendar(!showCalendar)}
          >
            <Ionicons name="calendar-outline" size={22} color={showCalendar ? COLORS.primary : "#777"} />
          </TouchableOpacity>
        </View>
        
        {selectedDateStr && (
          <TouchableOpacity 
            style={styles.clearFilter} 
            onPress={() => setSelectedDateStr(null)}
          >
            <Text style={styles.clearText}>Clear Date: {selectedDateStr} ✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {showCalendar && (
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.monthTitle}>{months[currentMonth.getMonth()]} {currentMonth.getFullYear()}</Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.iconBtn}>
                <Ionicons name="arrow-up" size={18} color="#555" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => changeMonth(1)} style={styles.iconBtn}>
                <Ionicons name="arrow-down" size={18} color="#555" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowCalendar(false)} style={styles.iconBtn}>
                <Ionicons name="close-outline" size={20} color="#555" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.daysHeaderRow}>
            {daysShort.map(day => (
              <Text key={day} style={styles.dayLabel}>{day}</Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {calendarData.map((item, idx) => {
              const isActive = item.isCurrentMonth && selectedDateStr === item.fullDate;
              return (
                <TouchableOpacity 
                  key={idx} 
                  disabled={!item.isCurrentMonth}
                  style={[styles.dayCell, isActive && styles.activeCell]}
                  onPress={() => {
                    if (item.fullDate) {
                      setSelectedDateStr(item.fullDate);
                      setShowCalendar(false);
                    }
                  }}
                >
                  <Text style={[
                    styles.dayNum, 
                    isActive && styles.activeDayNum, 
                    !item.isCurrentMonth && styles.otherMonthDay
                  ]}>
                    {item.day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.todayBtn} onPress={goToToday}>
            <Text style={styles.todayBtnTxt}>Go to today</Text>
          </TouchableOpacity>
        </View>
      )}


      <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
        {filteredScans.map((item: any) => (
          <View key={item.id} style={styles.historyCard}>
            <View style={[
              styles.statusLine, 
              { backgroundColor: item.status === 'valid' ? '#2ECC71' : item.status === 'warning' ? '#F39C12' : '#E74C3C' }
            ]} />
            
            <View style={styles.cardContent}>
              <Text style={styles.medName}>{item.name}</Text>
              <View style={styles.infoRow}>
                <View style={styles.infoCol}><Text style={styles.label}>Sold Date</Text></View>
                <View style={styles.infoCol}><Text style={styles.label}>Expiry</Text></View>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <View style={styles.infoCol}><Text style={styles.value}>{item.soldDate || '—'}</Text></View>
                <View style={styles.infoCol}><Text style={styles.value}>{item.expiry}</Text></View>
              </View>
            </View>
          </View>
        ))}
        {filteredScans.length === 0 && (
           <View style={styles.emptyBox}>
              <Ionicons name="search-outline" size={50} color="#E0E0E0" />
              <Text style={styles.emptyTxt}>No records matching your filters.</Text>
           </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}



const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { 
    paddingHorizontal: 20, paddingVertical: 15,
    flexDirection: 'row', alignItems: 'center',
  },
  backBtn: { marginRight: 15, padding: 5 },
  title: { fontFamily: FONTS.bold, fontSize: 22, color: '#1A1C1E' },
  
  searchSection: { paddingHorizontal: 20, marginBottom: 15 },
  searchBar: { 
    flexDirection: 'row', alignItems: 'center', 
    backgroundColor: '#F3F4F6', borderRadius: 15, paddingHorizontal: 15, 
    height: 50, borderWidth: 1, borderColor: '#E5E7EB'
  },
  searchInput: { flex: 1, fontFamily: FONTS.medium, fontSize: 15, color: '#1A1C1E' },
  calendarToggle: { padding: 5, marginLeft: 5 },
  
  clearFilter: { marginTop: 10, alignSelf: 'flex-start' },
  clearText: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.primary },

  calendarCard: { 
    backgroundColor: COLORS.white, marginHorizontal: 20, borderRadius: 25, padding: 20, marginBottom: 20,
    elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }
  },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { padding: 5, marginLeft: 10 },
  monthTitle: { fontFamily: FONTS.bold, fontSize: 18, color: '#101828' },
  daysHeaderRow: { flexDirection: 'row', marginBottom: 15, width: '100%' },
  dayLabel: { width: '14.285%', textAlign: 'center', fontFamily: FONTS.medium, fontSize: 12, color: '#667085' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%' },
  dayCell: { 
    width: '14.285%', height: 40, justifyContent: 'center', alignItems: 'center', 
    marginBottom: 5, borderRadius: 20 
  },
  activeCell: { backgroundColor: COLORS.primary },
  dayNum: { fontFamily: FONTS.medium, fontSize: 15, color: '#344054' },
  otherMonthDay: { color: '#D0D5DD' },
  activeDayNum: { color: COLORS.white },
  todayBtn: { marginTop: 10, borderTopWidth: 1, borderTopColor: '#F2F4F7', paddingTop: 12, alignItems: 'flex-end' },
  todayBtnTxt: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.primary },


  scrollList: { paddingHorizontal: 20, paddingBottom: 40 },
  historyCard: { 
    flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: 12, 
    marginBottom: 15, overflow: 'hidden', 
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 2 }
  },
  statusLine: { width: 5 },
  cardContent: { flex: 1, paddingHorizontal: 20, paddingVertical: 15 },
  medName: { fontFamily: FONTS.bold, fontSize: 17, color: '#1A1C1E', marginBottom: 15 },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginBottom: 15 },
  
  infoRow: { flexDirection: 'row', justifyContent: 'space-between' },
  infoCol: { flex: 1 },
  label: { fontFamily: FONTS.medium, fontSize: 12, color: '#A0A0A0', marginBottom: 8 },
  value: { fontFamily: FONTS.medium, fontSize: 14, color: '#1A1C1E' },

  emptyBox: { marginTop: 40, alignItems: 'center', gap: 15 },
  emptyTxt: { fontFamily: FONTS.medium, color: COLORS.grey, textAlign: 'center' }
});




