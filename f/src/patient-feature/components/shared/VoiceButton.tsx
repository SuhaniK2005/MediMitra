import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Speech from 'expo-speech';
import { COLORS } from '../../constants/colors';

interface Props {
  textToSpeak: string;
}

export default function VoiceButton({ textToSpeak }: Props) {
  const handlePress = () => {
    Speech.speak(textToSpeak, { language: 'hi-IN' });
  };

  return (
    <TouchableOpacity style={styles.voiceFAB} onPress={handlePress} activeOpacity={0.8}>
      <MaterialCommunityIcons name="microphone" size={32} color={COLORS.white} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  voiceFAB: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
