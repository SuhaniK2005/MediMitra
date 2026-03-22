import React from 'react';
import { TextInput, StyleSheet, TextInputProps } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/colors';

export default function Input(props: TextInputProps) {
  return (
    <TextInput
      style={styles.input}
      placeholderTextColor={COLORS.grey}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: SIZES.base,
    fontFamily: FONTS.regular,
    borderWidth: 2,
    borderColor: COLORS.lightGrey,
    color: COLORS.dark,
  },
});
