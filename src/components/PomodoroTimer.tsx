import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GlassCard } from '@/components/GlassCard';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';

const PRESETS = [
  { label: 'Focus 25m', minutes: 25 },
  { label: 'Sprint 15m', minutes: 15 },
  { label: 'Break 5m', minutes: 5 },
];

export function PomodoroTimer() {
  const { theme, logFocusMinutes } = useStudy();
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsRunning(false);
          logFocusMinutes(selectedMinutes);
          if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          }
          return selectedMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, selectedMinutes, logFocusMinutes]);

  const selectPreset = (mins: number) => {
    setIsRunning(false);
    setSelectedMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <GlassCard elevated style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.iconBadge, { backgroundColor: theme.primarySoft }]}>
            <Ionicons name="timer-outline" size={18} color={theme.primary} />
          </View>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Focus Timer</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              Earn +2 XP per focused minute
            </Text>
          </View>
        </View>
        <Text style={[styles.clock, { color: isRunning ? theme.accent : theme.text }]}>
          {mins}:{secs}
        </Text>
      </View>

      <View style={styles.presets}>
        {PRESETS.map((p) => {
          const active = selectedMinutes === p.minutes;
          return (
            <Pressable
              key={p.label}
              onPress={() => selectPreset(p.minutes)}
              style={[
                styles.presetBtn,
                {
                  backgroundColor: active ? theme.primarySoft : theme.surfaceHighlight,
                  borderColor: active ? theme.primary : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.presetText,
                  { color: active ? theme.primary : theme.textSecondary },
                ]}
              >
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.controls}>
        <Pressable
          onPress={() => {
            if (Platform.OS !== 'web') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            }
            setIsRunning((r) => !r);
          }}
          style={[
            styles.primaryBtn,
            { backgroundColor: isRunning ? theme.warning : theme.primary },
          ]}
        >
          <Ionicons name={isRunning ? 'pause' : 'play'} size={18} color="#FFFFFF" />
          <Text style={styles.primaryBtnText}>{isRunning ? 'Pause' : 'Start Focus'}</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setIsRunning(false);
            setSecondsLeft(selectedMinutes * 60);
          }}
          style={[styles.resetBtn, { borderColor: theme.border, backgroundColor: theme.surface }]}
        >
          <Ionicons name="refresh" size={18} color={theme.textSecondary} />
        </Pressable>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  clock: {
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  presets: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  presetBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  presetText: {
    fontSize: 12,
    fontWeight: '700',
  },
  controls: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radius.sm,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  resetBtn: {
    width: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
});
