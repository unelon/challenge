import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Trophy } from 'lucide-react-native';

export default function BadgesScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Trophy size={48} color="#4ade80" />
        <Text style={styles.title}>Badges</Text>
        <Text style={styles.subtitle}>Coming soon</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#071c0b' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 22, fontWeight: '800' },
  subtitle: { color: '#6b7280', fontSize: 14 },
});
