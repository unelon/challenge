import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { LogOut, Leaf } from 'lucide-react-native';
import { useAuth } from '@/lib/auth-context';

const C = {
  bg: '#071c0b',
  green: '#22c55e',
  greenDark: '#15803d',
  greenIcon: '#4ade80',
  white: '#ffffff',
  gray: '#9ca3af',
  grayDark: '#6b7280',
};

export default function HomeScreen() {
  const { profile, signOut } = useAuth();
  const name = profile?.full_name ?? 'there';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Leaf size={24} color={C.greenIcon} fill={C.greenIcon} />
          </View>
          <TouchableOpacity onPress={signOut} style={styles.signOutBtn}>
            <LogOut size={20} color={C.grayDark} />
          </TouchableOpacity>
        </View>

        {/* Welcome */}
        <View style={styles.welcomeWrap}>
          <Text style={styles.welcomeLabel}>Welcome back</Text>
          <Text style={styles.welcomeName}>{name} 👋</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 16,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutBtn: {
    padding: 8,
  },
  welcomeWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeLabel: {
    color: C.gray,
    fontSize: 16,
    marginBottom: 8,
  },
  welcomeName: {
    color: C.white,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
});
