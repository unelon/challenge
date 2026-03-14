import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  PanResponder,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '@/lib/auth-context';

const C = {
  bg: '#071c0b',
  card: '#0d2a10',
  cardBorder: '#1a3d1e',
  green: '#22c55e',
  greenDark: '#15803d',
  greenText: '#4ade80',
  white: '#ffffff',
  gray: '#9ca3af',
  grayDark: '#6b7280',
  track: '#1a3d1e',
  presetBg: '#0d2a10',
  presetSelected: '#14532d',
  presetBorderSelected: '#22c55e',
};

const PRESETS = [
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '180D', days: 180 },
  { label: '1Y', days: 365 },
];

const QUOTES = [
  { text: 'The journey of a thousand miles begins with a single step.', author: 'LAO TZU' },
  { text: 'Every day is a new beginning. Take a deep breath and start again.', author: 'UNKNOWN' },
  { text: 'Strength does not come from the body. It comes from the will of the soul.', author: 'GANDHI' },
];

function targetDateLabel(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function SetDurationScreen() {
  const { habit, icon, emoji } = useLocalSearchParams<{ habit: string; icon: string; emoji: string }>();
  const { addChallenge } = useAuth();
  const [days, setDays] = useState(90);
  const [loading, setLoading] = useState(false);
  const sliderWidth = useRef(0);
  const quote = QUOTES[0];

  const thumbPercent = (days - 1) / 364;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        if (!sliderWidth.current) return;
        const ratio = Math.max(0, Math.min(1, evt.nativeEvent.locationX / sliderWidth.current));
        setDays(Math.max(1, Math.min(365, Math.round(ratio * 364) + 1)));
      },
      onPanResponderMove: (evt) => {
        if (!sliderWidth.current) return;
        const ratio = Math.max(0, Math.min(1, evt.nativeEvent.locationX / sliderWidth.current));
        setDays(Math.max(1, Math.min(365, Math.round(ratio * 364) + 1)));
      },
    })
  ).current;

  async function handleCommit() {
    if (!habit || !icon) return;
    setLoading(true);
    try {
      await addChallenge(habit, icon, days);
      router.replace('/(tabs)');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>How long is your first{'\n'}milestone?</Text>
        <Text style={styles.subtitle}>
          Every journey begins with a single commitment.{'\n'}Choose a timeframe that feels right for you.
        </Text>

        {/* Target date card */}
        <View style={styles.targetCard}>
          <Text style={styles.targetLabel}>TARGET DATE</Text>
          <Text style={styles.targetDays}>{days} Days</Text>
          <Text style={styles.targetDate}>Reaching milestone: {targetDateLabel(days)}</Text>
        </View>

        {/* Preset buttons */}
        <View style={styles.presets}>
          {PRESETS.map((p) => (
            <TouchableOpacity
              key={p.label}
              style={[styles.preset, days === p.days && styles.presetSelected]}
              onPress={() => setDays(p.days)}
            >
              <Text style={[styles.presetText, days === p.days && styles.presetTextSelected]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Slider card */}
        <View style={styles.sliderCard}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderTitle}>Fine-tune Duration</Text>
            <Text style={styles.sliderValue}>{days} Days</Text>
          </View>
          <View
            style={styles.sliderTrack}
            onLayout={(e) => { sliderWidth.current = e.nativeEvent.layout.width; }}
            {...panResponder.panHandlers}
          >
            <View style={[styles.sliderFill, { width: `${thumbPercent * 100}%` }]} />
            <View style={[styles.sliderThumb, { left: `${thumbPercent * 100}%` }]} />
          </View>
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabelText}>1 DAY</Text>
            <Text style={styles.sliderLabelText}>365 DAYS</Text>
          </View>
        </View>

        {/* Quote */}
        <View style={styles.quoteWrap}>
          <Text style={styles.quoteText}>"{quote.text}"</Text>
          <Text style={styles.quoteAuthor}>— {quote.author}</Text>
        </View>
      </ScrollView>

      {/* Commit button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.commitBtn, loading && { opacity: 0.6 }]}
          onPress={handleCommit}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.commitBtnText}>
            {loading ? 'Saving...' : 'Commit to this Goal'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 20 },

  title: {
    color: C.white,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 36,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    color: C.gray,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },

  // Target card
  targetCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  targetLabel: {
    color: C.greenText,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  targetDays: {
    color: C.white,
    fontSize: 48,
    fontWeight: '800',
    marginBottom: 4,
  },
  targetDate: {
    color: C.gray,
    fontSize: 14,
  },

  // Presets
  presets: {
    flexDirection: 'row',
    backgroundColor: C.presetBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.cardBorder,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  preset: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  presetSelected: {
    backgroundColor: C.presetSelected,
    borderWidth: 1,
    borderColor: C.presetBorderSelected,
  },
  presetText: { color: C.gray, fontSize: 14, fontWeight: '600' },
  presetTextSelected: { color: C.white },

  // Slider
  sliderCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    padding: 20,
    marginBottom: 24,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  sliderTitle: { color: C.white, fontSize: 15, fontWeight: '600' },
  sliderValue: { color: C.green, fontSize: 15, fontWeight: '700' },
  sliderTrack: {
    height: 6,
    backgroundColor: C.track,
    borderRadius: 3,
    marginHorizontal: 8,
    marginBottom: 8,
    justifyContent: 'center',
  },
  sliderFill: {
    height: 6,
    backgroundColor: C.green,
    borderRadius: 3,
    position: 'absolute',
    left: 0,
  },
  sliderThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.white,
    borderWidth: 3,
    borderColor: C.green,
    position: 'absolute',
    marginLeft: -11,
    top: -8,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sliderLabelText: { color: C.grayDark, fontSize: 11, fontWeight: '600' },

  // Quote
  quoteWrap: { alignItems: 'center', paddingHorizontal: 8 },
  quoteText: {
    color: C.gray,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 6,
  },
  quoteAuthor: {
    color: C.green,
    fontSize: 12,
    fontWeight: '700',
    fontStyle: 'italic',
    letterSpacing: 1,
  },

  // Footer
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 12,
  },
  commitBtn: {
    backgroundColor: C.green,
    borderRadius: 16,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commitBtnText: { color: '#000', fontSize: 17, fontWeight: '700' },
});
