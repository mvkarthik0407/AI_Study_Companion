import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DocumentModal } from '@/components/DocumentModal';
import { GlassCard } from '@/components/GlassCard';
import { ProgressRing } from '@/components/ProgressRing';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';

export default function HomeScreen() {
  const router = useRouter();
  const {
    theme,
    profile,
    documents,
    tasks,
    quizAttempts,
    setActiveDocumentId,
    toggleTask,
  } = useStudy();
  const [uploadVisible, setUploadVisible] = useState(false);

  const avgMastery =
    documents.length > 0
      ? Math.round(documents.reduce((acc, d) => acc + d.masteryScore, 0) / documents.length)
      : 0;

  const dailyPct = Math.min(
    100,
    Math.round((profile.studyMinutesToday / Math.max(profile.dailyTargetMinutes, 1)) * 100)
  );

  const pendingTasks = tasks.filter((t) => !t.completed).slice(0, 3);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.textMuted }]}>
              Welcome back,
            </Text>
            <Text style={[styles.name, { color: theme.text }]}>
              {profile.name} 👋
            </Text>
          </View>
          <View style={styles.badges}>
            <View style={[styles.pill, { backgroundColor: theme.warningSoft }]}>
              <Ionicons name="flame" size={15} color={theme.warning} />
              <Text style={[styles.pillText, { color: theme.warning }]}>
                {profile.streakDays}d
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name="sparkles" size={14} color={theme.primary} />
              <Text style={[styles.pillText, { color: theme.primary }]}>
                {profile.xp} XP
              </Text>
            </View>
          </View>
        </View>

        {/* Hero Mastery Card */}
        <LinearGradient
          colors={theme.isDark ? ['#312E81', '#1E1B4B', '#0F172A'] : ['#4F46E5', '#4338CA']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroLeft}>
            <Text style={styles.heroEyebrow}>LUMINA AI COMPANION</Text>
            <Text style={styles.heroTitle}>{profile.goal}</Text>
            <Text style={styles.heroSub}>
              {profile.studyMinutesToday} / {profile.dailyTargetMinutes} min studied today
            </Text>
            <View style={styles.heroActions}>
              <Pressable
                onPress={() => router.push('/(tabs)/chat')}
                style={styles.heroBtn}
              >
                <Ionicons name="chatbubble-ellipses" size={15} color="#312E81" />
                <Text style={styles.heroBtnText}>Ask PDF AI</Text>
              </Pressable>
              <Pressable
                onPress={() => setUploadVisible(true)}
                style={styles.heroBtnOutline}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" />
                <Text style={styles.heroBtnOutlineText}>Add PDF</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.heroRingWrap}>
            <ProgressRing
              progress={dailyPct}
              size={88}
              strokeWidth={8}
              color="#22D3EE"
              label={`${dailyPct}%`}
              sublabel="Daily"
            />
          </View>
        </LinearGradient>

        {/* Quick Stats Row */}
        <View style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <Text style={[styles.statVal, { color: theme.primary }]}>{avgMastery}%</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Avg Mastery</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Text style={[styles.statVal, { color: theme.accent }]}>{documents.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Indexed PDFs</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Text style={[styles.statVal, { color: theme.success }]}>{quizAttempts.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Quizzes Done</Text>
          </GlassCard>
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Study Modes</Text>
        <View style={styles.quickGrid}>
          <Pressable
            onPress={() => router.push('/(tabs)/chat')}
            style={[styles.quickItem, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={[styles.quickIcon, { backgroundColor: theme.primarySoft }]}>
              <Ionicons name="document-text" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.quickTitle, { color: theme.text }]}>PDF Chatbot</Text>
            <Text style={[styles.quickDesc, { color: theme.textMuted }]}>
              RAG answers & citations
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/quiz')}
            style={[styles.quickItem, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={[styles.quickIcon, { backgroundColor: theme.accentSoft }]}>
              <Ionicons name="flash" size={20} color={theme.accent} />
            </View>
            <Text style={[styles.quickTitle, { color: theme.text }]}>Smart Quiz</Text>
            <Text style={[styles.quickDesc, { color: theme.textMuted }]}>
              Adaptive MCQs & cards
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/planner')}
            style={[styles.quickItem, { backgroundColor: theme.surface, borderColor: theme.border }]}
          >
            <View style={[styles.quickIcon, { backgroundColor: theme.successSoft }]}>
              <Ionicons name="calendar-clear" size={20} color={theme.success} />
            </View>
            <Text style={[styles.quickTitle, { color: theme.text }]}>Study Plan</Text>
            <Text style={[styles.quickDesc, { color: theme.textMuted }]}>
              Schedule & Pomodoro
            </Text>
          </Pressable>
        </View>

        {/* Study Library */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Your Study Library</Text>
          <Pressable onPress={() => setUploadVisible(true)}>
            <Text style={[styles.linkText, { color: theme.primary }]}>+ Upload</Text>
          </Pressable>
        </View>

        <View style={styles.docList}>
          {documents.map((doc) => (
            <Pressable
              key={doc.id}
              onPress={() => {
                setActiveDocumentId(doc.id);
                router.push('/(tabs)/chat');
              }}
            >
              <GlassCard style={styles.docCard}>
                <View style={[styles.docStripe, { backgroundColor: doc.color }]} />
                <View style={styles.docBody}>
                  <View style={styles.docTop}>
                    <Text style={[styles.docSubject, { color: doc.color }]}>
                      {doc.subject.toUpperCase()}
                    </Text>
                    <Text style={[styles.docPages, { color: theme.textMuted }]}>
                      {doc.pageCount} pages
                    </Text>
                  </View>
                  <Text style={[styles.docTitle, { color: theme.text }]} numberOfLines={1}>
                    {doc.title}
                  </Text>
                  <View style={styles.masteryRow}>
                    <View style={[styles.barBg, { backgroundColor: theme.surfaceHighlight }]}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${doc.masteryScore}%`, backgroundColor: doc.color },
                        ]}
                      />
                    </View>
                    <Text style={[styles.masteryPct, { color: theme.textSecondary }]}>
                      {doc.masteryScore}%
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
              </GlassCard>
            </Pressable>
          ))}
        </View>

        {/* Up Next */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Up Next Today</Text>
          <Pressable onPress={() => router.push('/(tabs)/planner')}>
            <Text style={[styles.linkText, { color: theme.primary }]}>See All</Text>
          </Pressable>
        </View>

        {pendingTasks.length === 0 ? (
          <GlassCard>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              All tasks completed! Generate a new AI study plan in the Planner tab.
            </Text>
          </GlassCard>
        ) : (
          <View style={styles.docList}>
            {pendingTasks.map((task) => (
              <Pressable key={task.id} onPress={() => toggleTask(task.id)}>
                <GlassCard style={styles.taskRow}>
                  <Ionicons
                    name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={task.completed ? theme.success : theme.textMuted}
                  />
                  <View style={styles.taskInfo}>
                    <Text style={[styles.taskTitle, { color: theme.text }]} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <Text style={[styles.taskMeta, { color: theme.textMuted }]}>
                      {task.scheduledTime} • {task.durationMinutes} min • {task.subject}
                    </Text>
                  </View>
                </GlassCard>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <DocumentModal visible={uploadVisible} onClose={() => setUploadVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    padding: Spacing.lg,
    paddingBottom: 36,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: 13, fontWeight: '500' },
  name: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  badges: { flexDirection: 'row', gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  pillText: { fontSize: 12, fontWeight: '800' },
  heroCard: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroLeft: { flex: 1, gap: 6 },
  heroEyebrow: {
    color: '#A5B4FC',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', lineHeight: 24 },
  heroSub: { color: '#CBD5E1', fontSize: 12 },
  heroActions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  heroBtnText: { color: '#312E81', fontSize: 12, fontWeight: '800' },
  heroBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderColor: 'rgba(255,255,255,0.35)',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  heroBtnOutlineText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  heroRingWrap: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.full,
    padding: 4,
  },
  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  statVal: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  linkText: { fontSize: 13, fontWeight: '700' },
  quickGrid: { flexDirection: 'row', gap: Spacing.sm },
  quickItem: {
    flex: 1,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: { fontSize: 13, fontWeight: '700' },
  quickDesc: { fontSize: 11, lineHeight: 15 },
  docList: { gap: Spacing.sm },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  docStripe: { width: 4, height: 44, borderRadius: 4 },
  docBody: { flex: 1, gap: 4 },
  docTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  docSubject: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  docPages: { fontSize: 11, fontWeight: '600' },
  docTitle: { fontSize: 15, fontWeight: '700' },
  masteryRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  barBg: { flex: 1, height: 6, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  masteryPct: { fontSize: 11, fontWeight: '700', width: 32, textAlign: 'right' },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 14, fontWeight: '700' },
  taskMeta: { fontSize: 12, marginTop: 2 },
  emptyText: { fontSize: 13, textAlign: 'center' },
});
