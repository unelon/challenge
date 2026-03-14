import { router } from 'expo-router';
import {
  ChevronLeft,
  Dices,
  Gamepad2,
  IceCream2,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Wind,
  Wine,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const C = {
  bg: '#071c0b',
  card: '#0d2a10',
  cardBorder: '#1a3d1e',
  cardSelected: '#14532d',
  cardBorderSelected: '#22c55e',
  green: '#22c55e',
  greenDark: '#15803d',
  white: '#ffffff',
  gray: '#9ca3af',
  grayDark: '#6b7280',
  inputBg: '#0d2a10',
  inputBorder: '#1a3d1e',
};

const HABITS = [
  { name: 'Alcohol', icon: 'wine', emoji: '🍷' },
  { name: 'Smoking / Vaping', icon: 'wind', emoji: '💨' },
  { name: 'Gambling', icon: 'dices', emoji: '🎲' },
  { name: 'Sugar / Junk Food', icon: 'icecream', emoji: '🍦' },
  { name: 'Social Media', icon: 'share', emoji: '📱' },
  { name: 'Shopping', icon: 'shopping', emoji: '🛍️' },
  { name: 'Video Games', icon: 'gamepad', emoji: '🎮' },
  { name: 'Other', icon: 'plus', emoji: '✨' },
];

function HabitIcon({ icon, selected }: { icon: string; selected: boolean }) {
  const color = selected ? C.green : C.grayDark;
  const size = 28;
  switch (icon) {
    case 'wine': return <Wine size={size} color={color} />;
    case 'wind': return <Wind size={size} color={color} />;
    case 'dices': return <Dices size={size} color={color} />;
    case 'icecream': return <IceCream2 size={size} color={color} />;
    case 'share': return <Share2 size={size} color={color} />;
    case 'shopping': return <ShoppingBag size={size} color={color} />;
    case 'gamepad': return <Gamepad2 size={size} color={color} />;
    default: return <Plus size={size} color={color} />;
  }
}

export default function SelectHabitScreen() {
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filtered = HABITS.filter((h) =>
    h.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedHabit = HABITS.find((h) => h.name === selected);

  function handleContinue() {
    if (!selectedHabit) return;
    router.push({
      pathname: '/(onboarding)/set-duration',
      params: { habit: selectedHabit.name, icon: selectedHabit.icon, emoji: selectedHabit.emoji },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        {/* Header with back */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft size={24} color={C.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Select Your Goal</Text>
          <View style={{ width: 40 }} />
        </View>

        <Text style={styles.title}>What would you like to{'\n'}overcome?</Text>
        <Text style={styles.subtitle}>
          Choose the habit you want to track and overcome. You can add more later.
        </Text>

        {/* Search */}
        <View style={styles.searchRow}>
          <Search size={16} color={C.grayDark} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search habits..."
            placeholderTextColor={C.grayDark}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Grid */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.name}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isSelected = selected === item.name;
            return (
              <TouchableOpacity
                style={[styles.card, isSelected && styles.cardSelected]}
                onPress={() => setSelected(item.name)}
                activeOpacity={0.8}
              >
                <HabitIcon icon={item.icon} selected={isSelected} />
                <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          }}
        />

        {/* Continue */}
        <TouchableOpacity
          style={[styles.continueBtn, !selected && styles.continueBtnDisabled]}
          onPress={handleContinue}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Text style={styles.continueBtnText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  inner: { flex: 1, paddingHorizontal: 20, paddingTop: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: C.white, fontSize: 17, fontWeight: '700' },
  title: {
    color: C.white,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 10,
    lineHeight: 36,
  },
  subtitle: {
    color: C.gray,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.inputBorder,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    color: C.white,
    fontSize: 15,
  },
  grid: { paddingBottom: 16 },
  row: { gap: 12, marginBottom: 12 },
  card: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.cardBorder,
    padding: 20,
    alignItems: 'flex-start',
    gap: 12,
    minHeight: 100,
  },
  cardSelected: {
    backgroundColor: C.cardSelected,
    borderColor: C.cardBorderSelected,
  },
  cardLabel: {
    color: C.gray,
    fontSize: 14,
    fontWeight: '600',
  },
  cardLabelSelected: {
    color: C.white,
  },
  continueBtn: {
    backgroundColor: C.green,
    borderRadius: 16,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  continueBtnDisabled: { opacity: 0.4 },
  continueBtnText: {
    color: '#000',
    fontSize: 17,
    fontWeight: '700',
  },
});
