/**
 * FILE: ScanScreen.tsx
 * FEATURE: Pharmacist (Shopkeeper) Dashboard
 *
 * OVERVIEW:
 * Yeh screen medicine ka barcode/strip scan karne ke liye hai.
 * - Ek simulated camera view dikhata hai jisme ek animated scan line upar-neeche chalti hai.
 * - Status message automatically update hoti hai: "Scanning..." → "Detected!" → "Reading OCR..."
 * - Scanning complete hone ke baad automatically ScanResultScreen par navigate karta hai
 *   ek random result (valid/warning/expired) ke saath (demo ke liye).
 * - Top bar mein close (✕) aur torch toggle (💡) buttons hain.
 *
 * NAVIGATION: ScanScreen (Tab - middle button)
 * IMPORTS FROM: src/navigation/AppNavigator, src/constants/colors
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

const { width, height } = Dimensions.get('window');
type Nav = StackNavigationProp<RootStackParamList, 'ScanScreen'>;

export default function ScanScreen() {
  const navigation = useNavigation<Nav>();
  const [status, setStatus] = useState('Scanning barcode...');
  const [torch, setTorch] = useState(false);
  const scanAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, { toValue: height * 0.25, duration: 2000, useNativeDriver: true }),
        Animated.timing(scanAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    // Simulation Flow
    const timer1 = setTimeout(() => setStatus('Barcode detected!'), 1500);
    const timer2 = setTimeout(() => setStatus('Reading text (OCR)...'), 2500);
    const timer3 = setTimeout(() => {
      const statuses: ('valid' | 'warning' | 'expired')[] = ['valid', 'warning', 'expired'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      navigation.navigate('ScanResult', { status: randomStatus });
    }, 4500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Simulated Camera Background */}
      <View style={styles.cameraPlaceholder}>
        <View style={styles.overlay}>
          {/* Rectangle Guide */}
          <View style={styles.guideWrapper}>
            <View style={styles.guideBox}>
              <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanAnim }] }]} />
              
              {/* Corner Indicators */}
              <View style={[styles.corner, { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 }]} />
              <View style={[styles.corner, { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 }]} />
              <View style={[styles.corner, { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 }]} />
              <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 }]} />
            </View>
          </View>
        </View>
      </View>

      {/* Top Layer Controls */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.iconTxt}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Medicine Scanner</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={() => setTorch(!torch)}>
          <Text style={styles.iconTxt}>{torch ? '🔦' : '💡'}</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Indicator */}
      <View style={styles.bottomBar}>
        <View style={styles.indicatorCard}>
          <Text style={styles.statusTxt}>{status}</Text>
          <View style={styles.progressDots}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.dot} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  cameraPlaceholder: { flex: 1, backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  guideWrapper: { width: width * 0.8, height: height * 0.3, alignItems: 'center', justifyContent: 'center' },
  guideBox: { 
    width: '100%', height: '100%', 
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden', position: 'relative'
  },
  scanLine: { width: '100%', height: 2, backgroundColor: COLORS.primary, shadowColor: COLORS.primary, shadowOpacity: 0.8, shadowRadius: 10, elevation: 5 },
  corner: { position: 'absolute', width: 25, height: 25, borderColor: COLORS.primary },
  topBar: {
    position: 'absolute', top: 50, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, zIndex: 10,
  },
  topTitle: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.white },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  iconTxt: { fontSize: 22, color: COLORS.white },
  bottomBar: { position: 'absolute', bottom: 60, left: 0, right: 0, alignItems: 'center' },
  indicatorCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingVertical: 20, paddingHorizontal: 35,
    borderRadius: 40, alignItems: 'center',
    elevation: 10, shadowOpacity: 0.3,
  },
  statusTxt: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.dark },
  progressDots: { flexDirection: 'row', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary, opacity: 0.6 },
});
