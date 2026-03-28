import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../../navigation/AppNavigator';
import { COLORS, FONTS, SIZES } from '../../../constants/colors';

type Nav = StackNavigationProp<RootStackParamList, 'LanguageSelection'>;

const languages = [
  { id: 'en', title: 'English', subtitle: 'English' },
  { id: 'hi', title: 'हिंदी', subtitle: 'Hindi' },
  { id: 'mr', title: 'मराठी', subtitle: 'Marathi' },
];

export default function LanguageSelectionScreen() {
  const navigation = useNavigation<Nav>();
  const [selectedLang, setSelectedLang] = useState('en'); // Default to English

  const handleContinue = async () => {
    try {
      await AsyncStorage.setItem('appLanguage', selectedLang);
      navigation.replace('Login', { role: '' });
    } catch (e) {
      console.error('Failed to save language', e);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Choose your language</Text>
        
        <View style={styles.listContainer}>
          {languages.map((lang) => {
            const isSelected = selectedLang === lang.id;
            return (
              <TouchableOpacity
                key={lang.id}
                style={[
                  styles.card,
                  isSelected && styles.cardSelected
                ]}
                activeOpacity={0.8}
                onPress={() => setSelectedLang(lang.id)}
              >
                <View style={styles.radioContainer}>
                  {isSelected ? (
                    <Ionicons name="radio-button-on" size={24} color={COLORS.primary} />
                  ) : (
                    <Ionicons name="radio-button-off" size={24} color={COLORS.grey} />
                  )}
                </View>
                <View style={styles.textContainer}>
                  <Text style={[styles.langTitle, isSelected && { color: COLORS.primaryDark }]}>
                    {lang.title}
                  </Text>
                  <Text style={[styles.langSubtitle, isSelected && { color: COLORS.primary }]}>
                    {lang.subtitle}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ flex: 1 }} />

        <TouchableOpacity 
          style={styles.continueBtn} 
          activeOpacity={0.85}
          onPress={handleContinue}
        >
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA', // Very light gray from UI
  },
  container: {
    flex: 1,
    paddingHorizontal: SIZES.padding,
    paddingTop: 60,
    paddingBottom: 30, // For the floating button
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 26,
    color: '#2C3E50',
    marginBottom: 30,
    letterSpacing: 0.5,
  },
  listContainer: {
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E7E7',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  cardSelected: {
    backgroundColor: '#E0F2F1', // Teal light background
    borderColor: COLORS.primary, // Teal border
    elevation: 0,
  },
  radioContainer: {
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  langTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: '#34495E',
  },
  langSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 2,
  },
  continueBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusLg,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  continueText: {
    fontFamily: FONTS.bold,
    fontSize: SIZES.base,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
});
