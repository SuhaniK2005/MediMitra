import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SIZES } from '../../constants/colors';
import { RECENT_SCANS } from '../../constants/mockData';
import { useNavigation } from '@react-navigation/native';

export default function AlertHistoryScreen() {
  const navigation = useNavigation();
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Scan History</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.filterRow}>
          {['All', 'Safe', 'Expired', 'Warning'].map((f, i) => (
            <TouchableOpacity key={i} style={[styles.filterBtn, i === 0 && styles.activeFilter]}>
              <Text style={[styles.filterTxt, i === 0 && styles.activeFilterTxt]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {RECENT_SCANS.map((item) => (
          <View key={item.id} style={styles.historyCard}>
            <View style={[styles.statusLine, { backgroundColor: item.status === 'valid' ? COLORS.success : item.status === 'warning' ? COLORS.warning : COLORS.danger }]} />
            <View style={styles.cardInfo}>
              <Text style={styles.medName}>{item.name}</Text>
              <Text style={styles.timeTxt}>{item.time}</Text>
            </View>
            <View style={styles.actionArea}>
              <Text style={[styles.statusBadge, { color: item.status === 'valid' ? COLORS.success : item.status === 'warning' ? COLORS.warning : COLORS.danger, marginBottom: 5 }]}>
                {item.status.toUpperCase()}
              </Text>
              {item.status !== 'expired' && (
                <TouchableOpacity 
                  style={styles.pushBtnSmall}
                  onPress={() => navigation.navigate('PushToPatient' as any)}
                >
                  <Text style={styles.pushBtnTxt}>Push 📤</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 25, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.lightGrey },
  title: { fontFamily: FONTS.bold, fontSize: 24, color: COLORS.dark },
  content: { padding: 20 },
  filterRow: { flexDirection: 'row', gap: 10, marginBottom: 25, flexWrap: 'wrap' },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.lightGrey },
  activeFilter: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterTxt: { fontFamily: FONTS.semiBold, fontSize: 13, color: COLORS.grey },
  activeFilterTxt: { color: COLORS.white },
  historyCard: { 
    flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: 15, 
    marginBottom: 15, overflow: 'hidden', elevation: 3, shadowOpacity: 0.05 
  },
  statusLine: { width: 6 },
  cardInfo: { flex: 1, padding: 15 },
  medName: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark },
  timeTxt: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.grey, marginTop: 4 },
  actionArea: { padding: 15, justifyContent: 'center', alignItems: 'flex-end' },
  statusBadge: { fontFamily: FONTS.bold, fontSize: 10 },
  pushBtnSmall: {
    backgroundColor: COLORS.tealLight,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 8, borderWidth: 1, borderColor: COLORS.primary,
  },
  pushBtnTxt: { fontFamily: FONTS.bold, fontSize: 10, color: COLORS.primary },
});
