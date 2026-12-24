import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { ProgressRing } from '@/components/ProgressRing';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';
import { generatePersonalizedQuiz } from '@/services/aiEngine';
import { Difficulty, QuizQuestion } from '@/types/study';

const DIFFICULTIES: { key: Difficulty; label: string }[] = [
  { key: 'beginner', label: 'Beginner' },
  { key: 'intermediate', label: 'Intermediate' },
  { key: 'advanced', label: 'Advanced' },
];

export default function QuizScreen() {
  const {
    theme,
    profile,
    documents,
    activeDocument,
    activeDocumentId,
    setActiveDocumentId,
    quizAttempts,
    recordQuizAttempt,
  } = useStudy();

  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');
  const [mode, setMode] = useState<'quiz' | 'flashcards'>('quiz');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [weakTopics, setWeakTopics] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);

  const startSession = async () => {
    if (!activeDocument) return;
    setLoading(true);
    setFinished(false);
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setWeakTopics([]);
    setFlipped(false);

    try {
      const qs = await generatePersonalizedQuiz({
        document: activeDocument,
        difficulty,
        count: 5,
        provider: profile.aiProvider,
        apiKey: profile.apiKey,
      });
      setQuestions(qs);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const current = questions[currentIdx];
    const isCorrect = idx === current.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } else {
      setWeakTopics((prev) => (prev.includes(current.topic) ? prev : [...prev, current.topic]));
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      }
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setFlipped(false);
    } else {
      setFinished(true);
      if (activeDocument && mode === 'quiz') {
        recordQuizAttempt({
          id: `attempt-${Date.now()}`,
          documentId: activeDocument.id,
          documentTitle: activeDocument.title,
          score,
          totalQuestions: questions.length,
          difficulty,
          completedAt: new Date().toISOString(),
          weakTopics,
        });
      }
    }
  };

  const resetSession = () => {
    setQuestions([]);
    setFinished(false);
    setSelectedOption(null);
  };

  const currentQuestion = questions[currentIdx];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Personalized Quizzes</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Adaptive questions & flashcards from your PDFs
          </Text>
        </View>

        {/* Setup View */}
        {questions.length === 0 ? (
          <>
            <GlassCard style={styles.setupCard}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                1. SELECT STUDY MATERIAL
              </Text>
              <View style={styles.docList}>
                {documents.map((doc) => {
                  const selected = doc.id === activeDocumentId;
                  return (
                    <Pressable
                      key={doc.id}
                      onPress={() => setActiveDocumentId(doc.id)}
                      style={[
                        styles.docOption,
                        {
                          backgroundColor: selected
                            ? theme.primarySoft
                            : theme.surfaceElevated,
                          borderColor: selected ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <View style={[styles.dot, { backgroundColor: doc.color }]} />
                      <View style={styles.flex1}>
                        <Text style={[styles.docTitle, { color: theme.text }]} numberOfLines={1}>
                          {doc.title}
                        </Text>
                        <Text style={[styles.docMeta, { color: theme.textMuted }]}>
                          Mastery: {doc.masteryScore}% • {doc.subject}
                        </Text>
                      </View>
                      {selected ? (
                        <Ionicons name="checkmark-circle" size={20} color={theme.primary} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.sectionLabel, { color: theme.textSecondary, marginTop: 8 }]}>
                2. DIFFICULTY & MODE
              </Text>
              <View style={styles.segmentRow}>
                {DIFFICULTIES.map((d) => {
                  const active = difficulty === d.key;
                  return (
                    <Pressable
                      key={d.key}
                      onPress={() => setDifficulty(d.key)}
                      style={[
                        styles.segmentBtn,
                        {
                          backgroundColor: active
                            ? theme.primarySoft
                            : theme.surfaceElevated,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          { color: active ? theme.primary : theme.textSecondary },
                        ]}
                      >
                        {d.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.segmentRow}>
                {(['quiz', 'flashcards'] as const).map((m) => {
                  const active = mode === m;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setMode(m)}
                      style={[
                        styles.segmentBtn,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surfaceElevated,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          { color: active ? theme.accent : theme.textSecondary },
                        ]}
                      >
                        {m === 'quiz' ? 'Multiple Choice' : 'Flashcard Mode'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={startSession}
                disabled={loading}
                style={[styles.startBtn, { backgroundColor: theme.primary }]}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="sparkles" size={18} color="#FFFFFF" />
                    <Text style={styles.startBtnText}>
                      Generate {mode === 'quiz' ? 'Adaptive Quiz' : 'Flashcards'}
                    </Text>
                  </>
                )}
              </Pressable>
            </GlassCard>

            {/* Recent Attempts */}
            <Text style={[styles.historyHeading, { color: theme.text }]}>Recent Attempts</Text>
            {quizAttempts.slice(0, 4).map((att) => {
              const pct = Math.round((att.score / Math.max(att.totalQuestions, 1)) * 100);
              return (
                <GlassCard key={att.id} style={styles.attemptRow}>
                  <View style={styles.flex1}>
                    <Text style={[styles.attemptTitle, { color: theme.text }]} numberOfLines={1}>
                      {att.documentTitle}
                    </Text>
                    <Text style={[styles.attemptMeta, { color: theme.textMuted }]}>
                      {att.difficulty.toUpperCase()} • {att.score}/{att.totalQuestions} correct
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.scorePill,
                      {
                        backgroundColor: pct >= 70 ? theme.successSoft : theme.warningSoft,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.scorePillText,
                        { color: pct >= 70 ? theme.success : theme.warning },
                      ]}
                    >
                      {pct}%
                    </Text>
                  </View>
                </GlassCard>
              );
            })}
          </>
        ) : finished ? (
          /* Results View */
          <GlassCard elevated style={styles.resultCard}>
            <ProgressRing
              progress={(score / Math.max(questions.length, 1)) * 100}
              size={112}
              strokeWidth={10}
              color={theme.success}
              label={`${score}/${questions.length}`}
              sublabel="Score"
            />
            <Text style={[styles.resultTitle, { color: theme.text }]}>
              {score >= 4 ? 'Outstanding Mastery!' : 'Great Practice Session!'}
            </Text>
            <Text style={[styles.resultSub, { color: theme.textSecondary }]}>
              {mode === 'quiz'
                ? `You earned +${score * 25 + 20} XP and updated your document mastery.`
                : 'You completed your flashcard deck review!'}
            </Text>

            {weakTopics.length > 0 ? (
              <View style={[styles.weakBox, { backgroundColor: theme.warningSoft }]}>
                <Text style={[styles.weakTitle, { color: theme.warning }]}>
                  Focus Topics to Review:
                </Text>
                <Text style={[styles.weakList, { color: theme.text }]}>
                  {weakTopics.join(', ')}
                </Text>
              </View>
            ) : null}

            <View style={styles.resultBtns}>
              <Pressable
                onPress={startSession}
                style={[styles.resultBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.startBtnText}>New Questions</Text>
              </Pressable>
              <Pressable
                onPress={resetSession}
                style={[
                  styles.resultBtn,
                  { backgroundColor: theme.surfaceElevated, borderColor: theme.border, borderWidth: 1 },
                ]}
              >
                <Text style={[styles.segmentText, { color: theme.text }]}>Back</Text>
              </Pressable>
            </View>
          </GlassCard>
        ) : mode === 'flashcards' && currentQuestion ? (
          /* Flashcard View */
          <View style={styles.quizWrap}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressText, { color: theme.textSecondary }]}>
                Card {currentIdx + 1} of {questions.length}
              </Text>
              <Pressable onPress={resetSession}>
                <Text style={[styles.quitText, { color: theme.danger }]}>Exit</Text>
              </Pressable>
            </View>

            <Pressable onPress={() => setFlipped((f) => !f)}>
              <GlassCard elevated style={styles.flashcard}>
                <Text style={[styles.cardSide, { color: theme.accent }]}>
                  {flipped ? 'ANSWER & EXPLANATION' : `CONCEPT PROMPT • p. ${currentQuestion.sourcePage ?? 1}`}
                </Text>
                <Text style={[styles.flashcardBody, { color: theme.text }]}>
                  {flipped
                    ? `${currentQuestion.options[currentQuestion.correctIndex]}\n\n${currentQuestion.explanation}`
                    : currentQuestion.question}
                </Text>
                <Text style={[styles.tapHint, { color: theme.textMuted }]}>
                  Tap card to flip
                </Text>
              </GlassCard>
            </Pressable>

            <Pressable
              onPress={handleNext}
              style={[styles.startBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.startBtnText}>
                {currentIdx + 1 < questions.length ? 'Next Card' : 'Finish Deck'}
              </Text>
            </Pressable>
          </View>
        ) : currentQuestion ? (
          /* Active MCQ View */
          <View style={styles.quizWrap}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressText, { color: theme.textSecondary }]}>
                Question {currentIdx + 1} of {questions.length}
              </Text>
              <Pressable onPress={resetSession}>
                <Text style={[styles.quitText, { color: theme.danger }]}>Exit</Text>
              </Pressable>
            </View>

            <View style={[styles.progressTrack, { backgroundColor: theme.surfaceHighlight }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${((currentIdx + 1) / questions.length) * 100}%`,
                    backgroundColor: theme.primary,
                  },
                ]}
              />
            </View>

            <GlassCard elevated style={styles.questionCard}>
              <View style={styles.topicBadge}>
                <Text style={[styles.topicText, { color: theme.accent }]}>
                  {currentQuestion.topic.toUpperCase()} • p. {currentQuestion.sourcePage ?? 1}
                </Text>
              </View>
              <Text style={[styles.questionText, { color: theme.text }]}>
                {currentQuestion.question}
              </Text>
            </GlassCard>

            <View style={styles.optionsList}>
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                const showFeedback = selectedOption !== null;

                let bg = theme.surface;
                let border = theme.border;
                if (showFeedback) {
                  if (isCorrect) {
                    bg = theme.successSoft;
                    border = theme.success;
                  } else if (isSelected) {
                    bg = theme.dangerSoft;
                    border = theme.danger;
                  }
                }

                return (
                  <Pressable
                    key={`${currentQuestion.id}-${idx}`}
                    onPress={() => handleSelectOption(idx)}
                    style={[styles.optionBtn, { backgroundColor: bg, borderColor: border }]}
                  >
                    <Text style={[styles.optionLetter, { color: theme.textMuted }]}>
                      {String.fromCharCode(65 + idx)}.
                    </Text>
                    <Text style={[styles.optionText, { color: theme.text }]}>{opt}</Text>
                    {showFeedback && isCorrect ? (
                      <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                    ) : showFeedback && isSelected ? (
                      <Ionicons name="close-circle" size={20} color={theme.danger} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            {selectedOption !== null ? (
              <GlassCard style={styles.explanationCard}>
                <Text style={[styles.expTitle, { color: theme.primary }]}>Explanation</Text>
                <Text style={[styles.expText, { color: theme.textSecondary }]}>
                  {currentQuestion.explanation}
                </Text>
                <Pressable
                  onPress={handleNext}
                  style={[styles.startBtn, { backgroundColor: theme.primary, marginTop: 10 }]}
                >
                  <Text style={styles.startBtnText}>
                    {currentIdx + 1 < questions.length ? 'Next Question' : 'View Results'}
                  </Text>
                </Pressable>
              </GlassCard>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex1: { flex: 1 },
  container: { padding: Spacing.lg, paddingBottom: 40, gap: Spacing.md },
  header: { gap: 4 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 13 },
  setupCard: { gap: Spacing.md },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  docList: { gap: 8 },
  docOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  docTitle: { fontSize: 14, fontWeight: '700' },
  docMeta: { fontSize: 11, marginTop: 2 },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  segmentText: { fontSize: 12, fontWeight: '700' },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radius.sm,
  },
  startBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  historyHeading: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  attemptRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  attemptTitle: { fontSize: 14, fontWeight: '700' },
  attemptMeta: { fontSize: 12, marginTop: 2 },
  scorePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.full },
  scorePillText: { fontSize: 12, fontWeight: '800' },
  quizWrap: { gap: Spacing.md },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: { fontSize: 13, fontWeight: '700' },
  quitText: { fontSize: 13, fontWeight: '700' },
  progressTrack: { height: 6, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  questionCard: { gap: 10 },
  topicBadge: { alignSelf: 'flex-start' },
  topicText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.7 },
  questionText: { fontSize: 16, fontWeight: '700', lineHeight: 23 },
  optionsList: { gap: 10 },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  optionLetter: { fontSize: 14, fontWeight: '800' },
  optionText: { flex: 1, fontSize: 14, fontWeight: '600' },
  explanationCard: { gap: 6 },
  expTitle: { fontSize: 13, fontWeight: '800' },
  expText: { fontSize: 13, lineHeight: 19 },
  resultCard: { alignItems: 'center', gap: 14, paddingVertical: Spacing.xl },
  resultTitle: { fontSize: 20, fontWeight: '800' },
  resultSub: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  weakBox: { width: '100%', padding: 12, borderRadius: Radius.sm, gap: 4 },
  weakTitle: { fontSize: 12, fontWeight: '800' },
  weakList: { fontSize: 13, fontWeight: '600' },
  resultBtns: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 6 },
  resultBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  flashcard: {
    minHeight: 240,
    justifyContent: 'space-between',
    paddingVertical: Spacing.xl,
    gap: 16,
  },
  cardSide: { fontSize: 11, fontWeight: '800', letterSpacing: 0.9 },
  flashcardBody: { fontSize: 16, fontWeight: '600', lineHeight: 24 },
  tapHint: { fontSize: 12, textAlign: 'center' },
});
