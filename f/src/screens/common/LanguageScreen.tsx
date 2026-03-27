import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../constants/colors';

type Nav = StackNavigationProp<RootStackParamList, 'LanguageSelect'>;

const languages = [
  { id: 'en', title: 'English', native: 'English' },
  { id: 'hi', title: 'हिंदी', native: 'Hindi' },
  { id: 'mr', title: 'मराठी', native: 'Marathi' },
];

export default function LanguageScreen() {
  const navigation = useNavigation<Nav>();
  const [selectedLang, setSelectedLang] = useState('en');

  const handleContinue = async () => {
    try {
      await AsyncStorage.setItem('userLanguage', selectedLang);
    } catch (e) {
      console.log('Failed to save language', e);
    }
    navigation.replace('Login', {});
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Choose your language</Text>
        </View>

        <View style={styles.optionsContainer}>
          {languages.map((lang) => {
            const isSelected = selectedLang === lang.id;
            return (
              <TouchableOpacity
                key={lang.id}
                style={[styles.langCard, isSelected && styles.langCardSelected]}
                onPress={() => setSelectedLang(lang.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                  {isSelected && <View style={styles.radioInner} />}
                </View>
                <View style={styles.textContainer}>
                  <Text style={[styles.langTitle, isSelected && styles.textSelected]}>{lang.title}</Text>
                  <Text style={[styles.langNative, isSelected && styles.textSelected]}>{lang.native}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ flex: 1 }} />

        <TouchableOpacity style={styles.btn} onPress={handleContinue} activeOpacity={0.85}>
          <Text style={styles.btnText}>Continue</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingTop: 80,
    paddingHorizontal: SIZES.padding,
    paddingBottom: 20,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 28,
    color: COLORS.dark,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: SIZES.md,
    color: COLORS.grey,
    marginTop: 8,
  },
  optionsContainer: {
    paddingHorizontal: SIZES.padding,
    marginTop: 20,
    gap: 16,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusLg,
    borderWidth: 2,
    borderColor: COLORS.lightGrey,
  },
  langCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.tealLight,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.grey,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  radioOuterSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  textContainer: {
    flex: 1,
  },
  langTitle: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.lg,
    color: COLORS.dark,
  },
  langNative: {
    fontFamily: FONTS.medium,
    fontSize: SIZES.sm,
    color: COLORS.grey,
    marginTop: 2,
  },
  textSelected: {
    color: COLORS.primaryDark,
  },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 18,
    alignItems: 'center',
    marginHorizontal: SIZES.padding,
    marginTop: 40,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  btnText: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.md,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
});
