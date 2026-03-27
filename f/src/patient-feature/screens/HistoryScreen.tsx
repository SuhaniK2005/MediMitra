import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, TextInput,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS, FONTS, SIZES } from '../constants/colors';
import { medService, DoseLog } from '../constants/medService';
import CalendarModal from '../components/shared/CalendarModal';

const { width } = Dimensions.get('window');

type TabType = 'all' | 'taken' | 'not_taken';

export default function HistoryScreen() {
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [calendarVisible, setCalendarVisible] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <CalendarModal visible={calendarVisible} onClose={() => setCalendarVisible(false)} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Medicine History</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Search Container */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color={COLORS.grey} style={{ marginLeft: 10 }} />
          <TextInput
            placeholder="Search medicine name..."
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={COLORS.grey}
          />
          <TouchableOpacity style={styles.calendarBtn} onPress={() => setCalendarVisible(true)}>
            <MaterialCommunityIcons name="calendar-month-outline" size={20} color={COLORS.grey} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {[
          { id: '1', name: 'Metformin 500mg', date: '12 Aug 2026', extra: 'Aug 2026', status: 'taken' },
          { id: '2', name: 'Amlodipine 5mg', date: '10 Aug 2026', extra: 'Apr 2026', status: 'missed' },
          { id: '3', name: 'Atorvastatin 10mg', date: '—', extra: 'Dec 2025', status: 'taken' },
        ].map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={[styles.statusIndicator, { backgroundColor: item.status === 'taken' ? '#2ECC71' : '#E74C3C' }]} />
            <View style={styles.cardContent}>
              <Text style={styles.medName}>{item.name}</Text>
              
              <View style={styles.dataRow}>
                <View style={styles.dataCol}>
                  <Text style={styles.label}>Buying Date</Text>
                  <Text style={styles.value}>{item.date}</Text>
                </View>
                <View style={styles.dataCol}>
                  <Text style={styles.label}>Expiry</Text>
                  <Text style={styles.value}>{item.extra}</Text>
                </View>
              </View>
            </View>
          </View>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15,
  },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', elevation: 2, shadowOpacity: 0.1 },
  headerTitle: { flex: 1, textAlign: 'center', fontFamily: FONTS.bold, fontSize: 22, color: COLORS.dark },
  searchContainer: { paddingHorizontal: 20, marginBottom: 20 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F4F7',
    borderRadius: 16,
    height: 55,
    paddingHorizontal: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 15,
    color: COLORS.dark,
    marginLeft: 10,
  },
  calendarBtn: {
    padding: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#E0E0E0',
    marginLeft: 10,
  },
  scrollContent: { paddingHorizontal: 20 },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  statusIndicator: { width: 6 },
  cardContent: { flex: 1, padding: 20 },
  medName: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.dark, marginBottom: 15 },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dataCol: { flex: 1 },
  label: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.grey, marginBottom: 10 },
  value: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.dark },
});
