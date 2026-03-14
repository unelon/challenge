import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  PanResponder,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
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
};

const SCREEN_W = Dimensions.get('window').width;
const CLOCK_SIZE = Math.min(SCREEN_W - 64, 300);
const RADIUS = (CLOCK_SIZE - 32) / 2;
const CENTER = CLOCK_SIZE / 2;
const STROKE = 10;

const TICK_LABELS = [
  { days: 30, label: '30' },
  { days: 90, label: '90' },
  { days: 180, label: '180' },
  { days: 365, label: '365' },
];

function daysToAngle(days: number) {
  return ((days - 1) / 364) * 360;
}

function angleToDays(angle: number) {
  const normalized = ((angle % 360) + 360) % 360;
  return Math.max(1, Math.min(365, Math.round((normalized / 360) * 364) + 1));
}

function polarToXY(angleDeg: number, r: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CENTER + r * Math.cos(rad), y: CENTER + r * Math.sin(rad) };
}

function arcPath(startAngle: number, endAngle: number, r: number) {
  const start = polarToXY(startAngle, r);
  const end = polarToXY(endAngle, r);
  const sweep = endAngle - startAngle;
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

function targetDateLabel(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function SetDurationScreen() {
  const { habit, icon, emoji } = useLocalSearchParams<{
    habit: string;
    icon: string;
    emoji: string;
  }>();
  const { addChallenge } = useAuth();
  const [days, setDays] = useState(90);
  const [loading, setLoading] = useState(false);
  const clockCenter = useRef({ x: 0, y: 0 });
  const clockRef = useRef<View>(null);

  const angle = daysToAngle(days);
  const thumb = polarToXY(angle, RADIUS);

  function angleFromTouch(pageX: number, pageY: number) {
    const dx = pageX - clockCenter.current.x;
    const dy = pageY - clockCenter.current.y;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    return deg;
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const deg = angleFromTouch(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
        setDays(angleToDays(deg));
      },
      onPanResponderMove: (evt) => {
        const deg = angleFromTouch(evt.nativeEvent.pageX, evt.nativeEvent.pageY);
        setDays(angleToDays(deg));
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
      <View style={styles.inner}>
        {/* Header with back */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft size={24} color={C.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Set Your Goal</Text>
          <View style={{ width: 40 }} />
        </View>

        <Text style={styles.subtitle}>
          Drag the dial to set your milestone duration
        </Text>

        {/* Clock dial */}
        <View
          ref={clockRef}
          style={styles.clockWrap}
          onLayout={() => {
            clockRef.current?.measureInWindow((x, y) => {
              clockCenter.current = {
                x: x + CLOCK_SIZE / 2,
                y: y + CLOCK_SIZE / 2,
              };
            });
          }}
          {...panResponder.panHandlers}
        >
          <Svg width={CLOCK_SIZE} height={CLOCK_SIZE}>
            {/* Background track */}
            <Circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              stroke={C.track}
              strokeWidth={STROKE}
              fill="none"
            />
            {/* Active arc */}
            {angle > 0.5 && (
              <Path
                d={arcPath(0, Math.min(angle, 359.9), RADIUS)}
                stroke={C.green}
                strokeWidth={STROKE}
                strokeLinecap="round"
                fill="none"
              />
            )}
          </Svg>

          {/* Tick labels around the dial */}
          {TICK_LABELS.map((t) => {
            const pos = polarToXY(daysToAngle(t.days), RADIUS + 22);
            return (
              <Text
                key={t.days}
                style={[
                  styles.tickLabel,
                  { left: pos.x - 14, top: pos.y - 8 },
                  days >= t.days && styles.tickLabelActive,
                ]}
              >
                {t.label}
              </Text>
            );
          })}

          {/* Thumb */}
          <View
            pointerEvents="none"
            style={[
              styles.thumb,
              { left: thumb.x - 16, top: thumb.y - 16 },
            ]}
          />

          {/* Center content */}
          <View pointerEvents="none" style={styles.centerContent}>
            <Text style={styles.centerDays}>{days}</Text>
            <Text style={styles.centerDaysLabel}>DAYS</Text>
            <Text style={styles.centerDate}>{targetDateLabel(days)}</Text>
          </View>
        </View>

        {/* Quote */}
        <View style={styles.quoteWrap}>
          <Text style={styles.quoteText}>
            "The journey of a thousand miles begins{'\n'}with a single step."
          </Text>
          <Text style={styles.quoteAuthor}>— LAO TZU</Text>
        </View>
      </View>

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
  inner: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    marginBottom: 8,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: C.white, fontSize: 17, fontWeight: '700' },
  subtitle: {
    color: C.gray,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
  },

  // Clock
  clockWrap: {
    width: CLOCK_SIZE,
    height: CLOCK_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  thumb: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.white,
    borderWidth: 4,
    borderColor: C.green,
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  tickLabel: {
    position: 'absolute',
    color: C.grayDark,
    fontSize: 11,
    fontWeight: '700',
    width: 28,
    textAlign: 'center',
  },
  tickLabelActive: {
    color: C.greenText,
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerDays: {
    color: C.white,
    fontSize: 56,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  centerDaysLabel: {
    color: C.grayDark,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: -4,
  },
  centerDate: {
    color: C.gray,
    fontSize: 12,
    marginTop: 8,
  },

  // Quote
  quoteWrap: { alignItems: 'center', paddingHorizontal: 16 },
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
