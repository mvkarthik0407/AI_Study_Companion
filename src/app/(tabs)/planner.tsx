import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { PomodoroTimer } from '@/components/PomodoroTimer';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';
import { StudyTask } from '@/types/study';

export default function PlannerScreen() {
  const {
    theme,
    tasks,
    toggleTask,
    addTask,
    deleteTask,
    regenerateStudyPlan,
  } = useStudy();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [minutes, setMinutes] = useState('25');

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter((t) => t.scheduledDate === todayStr);
  const upcomingTasks = tasks.filter((t) => t.scheduledDate !== todayStr);

  const handleAddTask = () => {
    if (!title.trim()) return;
    const newTask: StudyTask = {
      id: `task-custom-${Date.now()}`,
      title: title.trim(),
      subject: subject.trim() || 'General',
      durationMinutes: Math.max(5, parseInt(minutes, 10) || 25),
      scheduledDate: todayStr,
      scheduledTime: 'Anytime',
      priority: 'medium',
      completed: false,
      type: 'focus',
    };
    addTask(newTask);
    setTitle('');
    setSubject('');
    setMinutes('25');
    setShowForm(false);
  };

  const renderTask = (task: StudyTask) => {
    const priorityColor =
      task.priority === 'high'
        ? theme.danger
        : task.priority === 'medium'
        ? theme.warning
        : theme.success;

    return (
      <GlassCard key={task.id} style={styles.taskCard}>
        <Pressable
          onPress={() => {
            if (Platform.OS !== 'web') {
              Haptics.selectionAsync().catch(() => {});
            }
            toggleTask(task.id);
          }}
          style={styles.taskMain}
        >
          <Ionicons
            name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
            size={24}
            color={task.completed ? theme.success : theme.textMuted}
          />
          <View style={styles.flex1}>
            <Text
              style={[
                styles.taskTitle,
                {
                  color: task.completed ? theme.textMuted : theme.text,
                  textDecorationLine: task.completed ? 'line-through' : 'none',
                },
              ]}
            >
              {task.title}
            </Text>
            <View style={styles.metaRow}>
              <Text style={[styles.metaText, { color: theme.textMuted }]}>
                {task.scheduledDate === todayStr ? task.scheduledTime : task.scheduledDate} •{' '}
                {task.durationMinutes}m • {task.subject}
              </Text>
              <View style={[styles.prioPill, { backgroundColor: `${priorityColor}22` }]}>
                <Text style={[styles.prioText, { color: priorityColor }]}>
                  {task.priority.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
        <Pressable onPress={() => deleteTask(task.id)} hitSlop={8}>
          <Ionicons name="trash-outline" size={17} color={theme.textMuted} />
        </Pressable>
      </GlassCard>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Study Planner</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              Adaptive schedule & deep focus timer
            </Text>
          </View>
          <View style={styles.headerBtns}>
            <Pressable
              onPress={() => {
                regenerateStudyPlan();
                if (Platform.OS !== 'web') {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                    () => {}
                  );
                }
              }}
              style={[styles.aiPlanBtn, { backgroundColor: theme.primarySoft }]}
            >
              <Ionicons name="sparkles" size={15} color={theme.primary} />
              <Text style={[styles.aiPlanText, { color: theme.primary }]}>AI Plan</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowForm((s) => !s)}
              style={[styles.addBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name={showForm ? 'close' : 'add'} size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        <PomodoroTimer />

        {showForm ? (
          <GlassCard elevated style={styles.formCard}>
            <Text style={[styles.formTitle, { color: theme.text }]}>New Study Block</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Task title (e.g., Revise Gradient Descent)"
              placeholderTextColor={theme.textMuted}
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            />
            <View style={styles.formRow}>
              <TextInput
                value={subject}
                onChangeText={setSubject}
                placeholder="Subject"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  styles.flex1,
                  {
                    color: theme.text,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />
              <TextInput
                value={minutes}
                onChangeText={setMinutes}
                keyboardType="number-pad"
                placeholder="Mins"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  styles.minsInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>
            <Pressable
              onPress={handleAddTask}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.saveBtnText}>Add to Schedule</Text>
            </Pressable>
          </GlassCard>
        ) : null}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Today ({todayTasks.length})
        </Text>
        <View style={styles.list}>
          {todayTasks.length > 0 ? (
            todayTasks.map(renderTask)
          ) : (
            <GlassCard>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No tasks for today. Tap "AI Plan" to generate a personalized schedule!
              </Text>
            </GlassCard>
          )}
        </View>

        {upcomingTasks.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Upcoming ({upcomingTasks.length})
            </Text>
            <View style={styles.list}>{upcomingTasks.map(renderTask)}</View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex1: { flex: 1 },
  container: { padding: Spacing.lg, paddingBottom: 40, gap: Spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  headerBtns: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  aiPlanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  aiPlanText: { fontSize: 12, fontWeight: '800' },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: { gap: Spacing.sm },
  formTitle: { fontSize: 15, fontWeight: '700' },
  formRow: { flexDirection: 'row', gap: Spacing.sm },
  input: {
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  minsInput: { width: 84, textAlign: 'center' },
  saveBtn: {
    paddingVertical: 12,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  list: { gap: Spacing.sm },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  taskMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  taskTitle: { fontSize: 14, fontWeight: '700' },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  metaText: { fontSize: 11 },
  prioPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  prioText: { fontSize: 9, fontWeight: '800' },
  emptyText: { fontSize: 13, textAlign: 'center' },
});
