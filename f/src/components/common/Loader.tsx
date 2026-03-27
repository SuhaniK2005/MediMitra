import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function Loader() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={COLORS.primary} size="large" />
    </View>
  );
}
