import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/colors';

interface Props {
  date: string;
  status: 'valid' | 'warning' | 'expired';
}

const STATUS_MAP = {
  valid: { text: 'SAFE', color: '#2E7D32', bg: '#E8F5E9', dot: '#4CAF50' },
  warning: { text: 'WARNING', color: '#EF6C00', bg: '#FFF3E0', dot: '#FF9800' },
  expired: { text: 'EXPIRED', color: '#C62828', bg: '#FFEBEE', dot: '#F44336' },
};

export default function ExpiryBadge({ date, status }: Props) {
  const meta = STATUS_MAP[status];
  return (
    <View style={styles.container}>
      <Text style={styles.dateLabel}>Expiry: {date}</Text>
      <View style={[styles.badge, { backgroundColor: meta.bg }]}>
        <View style={[styles.dot, { backgroundColor: meta.dot }]} />
        <Text style={[styles.badgeText, { color: meta.color }]}>{meta.text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
  },
  dateLabel: {
    fontFamily: FONTS.medium,
    fontSize: SIZES.sm,
    color: '#666',
    marginBottom: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
