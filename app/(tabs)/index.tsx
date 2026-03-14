import { router } from 'expo-router';
import {
  Dices,
  Gamepad2,
  IceCream2,
  Leaf,
  LogOut,
  Medal,
  Plus,
  Share2,
  ShoppingBag,
  TriangleAlert,
  Wind,
  Wine,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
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
  greenIcon: '#4ade80',
  greenBadge: '#14532d',
  white: '#ffffff',
  gray: '#9ca3af',
  grayDark: '#6b7280',
  timerBg: '#0d2a10',
  timerBorder: '#1a3d1e',
  milestoneCard: '#14532d',
  relapse: '#7f1d1d',
  relapseText: '#fca5a5',
  progressBg: '#1a3d1e',
};

const MILESTONE_DAYS = [7, 14, 30, 60, 90, 180, 365];

function nextMilestone(daysPassed: number, durationDays: number) {
  const target = MILESTONE_DAYS.find((m) => m > daysPassed) ?? durationDays;
  return target;
}

function habitIconComponent(icon: string, size = 22, color = C.greenIcon) {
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

function useCountdown(startedAt: string | null) {
  const [elapsed, setElapsed] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    if (!startedAt) return;
    function update() {
      const diff = Date.now() - new Date(startedAt!).getTime();
      const totalSecs = Math.max(0, Math.floor(diff / 1000));
      setElapsed({
        days: Math.floor(totalSecs / 86400),
        hours: Math.floor((totalSecs % 86400) / 3600),
        mins: Math.floor((totalSecs % 3600) / 60),
        secs: totalSecs % 60,
      });
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  return elapsed;
}

function pad(n: number) { return String(n).padStart(2, '0'); }

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function HomeScreen() {
  const { profile, challenges, challengesLoading, signOut, resetChallenge } = useAuth();
  const primary = challenges[0] ?? null;
  const elapsed = useCountdown(primary?.started_at ?? null);
  // Onboarding navigation is handled in _layout.tsx

  function handleRelapse() {
    if (!primary) return;
    Alert.alert(
      'I had a relapse',
      'This will reset your streak for your primary challenge. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => resetChallenge(primary.id),
        },
      ]
    );
  }

  if (!primary && !challengesLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyWrap}>
          <Leaf size={48} color={C.greenIcon} fill={C.greenIcon} />
          <Text style={styles.emptyText}>Setting up your challenges...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const daysPassed = primary
    ? (Date.now() - new Date(primary.started_at).getTime()) / 86400000
    : 0;
  const milestone = primary ? nextMilestone(daysPassed, primary.duration_days) : 90;
  const milestoneProgress = Math.min(1, daysPassed / milestone);
  const milestonePercent = Math.round(milestoneProgress * 100);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Leaf size={22} color={C.greenIcon} fill={C.greenIcon} />
          </View>
          <Text style={styles.headerTitle}>Recovery Tracker</Text>
          <TouchableOpacity onPress={signOut} style={styles.iconBtn}>
            <LogOut size={20} color={C.grayDark} />
          </TouchableOpacity>
        </View>

        {primary && (
          <>
            {/* Primary Goal */}
            <View style={styles.primaryWrap}>
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryBadgeText}>PRIMARY GOAL</Text>
              </View>
              <Text style={styles.primaryHabit}>{primary.habit_name} Free</Text>
              <Text style={styles.primarySince}>Since {formatDate(primary.started_at)}</Text>
            </View>

            {/* Countdown */}
            <View style={styles.countdownRow}>
              {[
                { label: 'DAYS', value: elapsed.days },
                { label: 'HOURS', value: elapsed.hours },
                { label: 'MINS', value: elapsed.mins },
                { label: 'SECS', value: elapsed.secs },
              ].map((item) => (
                <View key={item.label} style={styles.timerBox}>
                  <Text style={styles.timerValue}>{pad(item.value)}</Text>
                  <Text style={styles.timerLabel}>{item.label}</Text>
                </View>
              ))}
            </View>

            {/* Milestone card */}
            <View style={styles.milestoneCard}>
              <View style={styles.milestoneBadge}>
                <Medal size={18} color={C.green} />
              </View>
              <View style={styles.milestoneInfo}>
                <Text style={styles.milestoneTitle}>Next Milestone: {milestone} Days</Text>
                <Text style={styles.milestoneSubtitle}>You're {milestonePercent}% of the way there!</Text>
              </View>
              <Text style={styles.milestoneChevron}>›</Text>
            </View>
          </>
        )}

        {/* Active Challenges */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Challenges</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {challenges.map((c) => {
          const dPassed = (Date.now() - new Date(c.started_at).getTime()) / 86400000;
          const progress = Math.min(1, dPassed / c.duration_days);
          const percent = Math.round(progress * 100);
          const daysClean = Math.floor(dPassed);
          return (
            <View key={c.id} style={styles.challengeCard}>
              <View style={styles.challengeIcon}>
                {habitIconComponent(c.habit_icon)}
              </View>
              <View style={styles.challengeInfo}>
                <Text style={styles.challengeName}>{c.habit_name} Free</Text>
                <Text style={styles.challengeDays}>{daysClean} Day{daysClean !== 1 ? 's' : ''} Clean</Text>
              </View>
              <View style={styles.challengeRight}>
                <Text style={styles.challengeGoal}>{c.duration_days}D Goal  {percent}%</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${percent}%` }]} />
                </View>
              </View>
            </View>
          );
        })}

        {/* Add challenge */}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(onboarding)/select-habit')}
        >
          <Plus size={18} color={C.green} />
          <Text style={styles.addBtnText}>Add Challenge</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Relapse button */}
      {primary && (
        <View style={styles.relapseWrap}>
          <TouchableOpacity style={styles.relapseBtn} onPress={handleRelapse} activeOpacity={0.8}>
            <TriangleAlert size={16} color={C.relapseText} />
            <Text style={styles.relapseText}>I had a relapse</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 100 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 20,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: C.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: C.white, fontSize: 17, fontWeight: '700' },
  iconBtn: { padding: 8 },

  // Primary goal
  primaryWrap: { alignItems: 'center', marginBottom: 24 },
  primaryBadge: {
    backgroundColor: C.greenBadge,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.green,
  },
  primaryBadgeText: { color: C.green, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  primaryHabit: { color: C.white, fontSize: 28, fontWeight: '800', marginBottom: 4 },
  primarySince: { color: C.gray, fontSize: 14 },

  // Countdown
  countdownRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  timerBox: {
    flex: 1,
    backgroundColor: C.timerBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.timerBorder,
    paddingVertical: 14,
    alignItems: 'center',
  },
  timerValue: { color: C.white, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  timerLabel: { color: C.grayDark, fontSize: 10, fontWeight: '600', letterSpacing: 0.8, marginTop: 2 },

  // Milestone
  milestoneCard: {
    backgroundColor: C.milestoneCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.green,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 28,
    gap: 12,
  },
  milestoneBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneInfo: { flex: 1 },
  milestoneTitle: { color: C.white, fontSize: 14, fontWeight: '700' },
  milestoneSubtitle: { color: C.gray, fontSize: 12, marginTop: 2 },
  milestoneChevron: { color: C.gray, fontSize: 22 },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: { color: C.white, fontSize: 18, fontWeight: '800' },
  viewAll: { color: C.green, fontSize: 14, fontWeight: '600' },

  // Challenge cards
  challengeCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  challengeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeInfo: { flex: 1 },
  challengeName: { color: C.white, fontSize: 15, fontWeight: '700' },
  challengeDays: { color: C.gray, fontSize: 12, marginTop: 2 },
  challengeRight: { alignItems: 'flex-end', gap: 6 },
  challengeGoal: { color: C.gray, fontSize: 12 },
  progressTrack: {
    width: 80,
    height: 5,
    backgroundColor: C.progressBg,
    borderRadius: 3,
  },
  progressFill: {
    height: 5,
    backgroundColor: C.green,
    borderRadius: 3,
  },

  // Add challenge
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderStyle: 'dashed',
  },
  addBtnText: { color: C.green, fontSize: 15, fontWeight: '600' },

  // Relapse
  relapseWrap: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  relapseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.relapse,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  relapseText: { color: C.relapseText, fontSize: 14, fontWeight: '700' },

  // Empty
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { color: C.gray, fontSize: 16 },
});
