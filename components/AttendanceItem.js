import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function AttendanceItem({ attendance }) {
  return (
    <View style={styles.item}>
      <Text style={styles.date}>{attendance.check_in?.split(' ')[0]}</Text>
      <Text>Entrada: {attendance.check_in?.split(' ')[1] || '-'}</Text>
      <Text>Salida: {attendance.check_out ? attendance.check_out.split(' ')[1] : '-'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
  date: { fontWeight: 'bold' },
});
