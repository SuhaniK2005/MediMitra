import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../constants/colors';

const { width } = Dimensions.get('window');

type Nav = StackNavigationProp<RootStackParamList, 'Splash'>;

const Dot = ({ delay }: { delay: number }) => {
  const anim = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 400, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={[styles.dot, { opacity: anim, transform: [{ scale: anim }] }]} />
  );
};

export default function SplashScreen() {
  const navigation = useNavigation<Nav>();
  const logoScale = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const checkAuth = async () => {
      Animated.sequence([
        Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
        Animated.timing(textFade, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]).start();

      try {
        // Branding delay
        await new Promise(resolve => setTimeout(resolve, 2200));

        // Check for existing session
        const token = await AsyncStorage.getItem('userToken');
        const role = await AsyncStorage.getItem('currentRole');

        if (token && role) {
          // If already logged in, go to respective dashboard directly 
          // to prevent frustration on reloads/crashes
          if (role === 'patient') {
            navigation.replace('PatientDashboard');
          } else if (role === 'guardian') {
            navigation.replace('GuardianDashboard');
          } else if (role === 'shopkeeper') {
            navigation.replace('ShopkeeperTabs');
          } else {
            navigation.replace('LanguageSelection');
          }
        } else {
          // New user or logged out: Follow the full onboarding flow
          navigation.replace('LanguageSelection');
        }
      } catch (err) {
        console.error('Splash Transition Error:', err);
        navigation.replace('LanguageSelection');
      }
    };

    checkAuth();
  }, [logoScale, textFade, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={StyleSheet.absoluteFill}
      />

      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
          <Image
            source={require('../../assets/logo.jpeg')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View style={{ opacity: textFade, alignItems: 'center' }}>
          <Text style={styles.appName}>MediMitra</Text>
          <Text style={styles.tagline}>Scan.Track.Stay Safe.</Text>
        </Animated.View>
      </View>

      <View style={styles.dotsContainer}>
        <Dot delay={0} />
        <Dot delay={200} />
        <Dot delay={400} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 24,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    elevation: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 15,
  },
  logoImage: {
    width: 110,
    height: 110,
    borderRadius: 20,
    overflow: 'hidden',
  },
  appName: {

    fontFamily: FONTS.bold,
    fontSize: 44,
    color: COLORS.white,
    letterSpacing: 1.5,
  },
  tagline: {
    fontFamily: FONTS.medium,
    fontSize: SIZES.base,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 80,
    flexDirection: 'row',
    gap: 14,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.white,
  },
});
