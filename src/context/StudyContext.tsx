import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_MESSAGES,
  INITIAL_PROFILE,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_TASKS,
  SAMPLE_DOCUMENTS,
} from '@/constants/sampleData';
import { DarkTheme, LightTheme, ThemePalette } from '@/constants/theme';
import { generateAdaptiveStudyPlan } from '@/services/aiEngine';
import { StudyStorage } from '@/services/storage';
import {
  ChatMessage,
  QuizAttempt,
  StudyDocument,
  StudyTask,
  UserProfile,
} from '@/types/study';

interface StudyContextValue {
  isReady: boolean;
  theme: ThemePalette;
  profile: UserProfile;
  documents: StudyDocument[];
  activeDocumentId: string;
  activeDocument: StudyDocument | undefined;
  messages: ChatMessage[];
  quizAttempts: QuizAttempt[];
  tasks: StudyTask[];
  setActiveDocumentId: (id: string) => void;
  addDocument: (doc: StudyDocument) => void;
  deleteDocument: (id: string) => void;
  addMessage: (msg: ChatMessage) => void;
  clearMessagesForDoc: (docId: string) => void;
  recordQuizAttempt: (attempt: QuizAttempt) => void;
  toggleTask: (taskId: string) => void;
  addTask: (task: StudyTask) => void;
  deleteTask: (taskId: string) => void;
  regenerateStudyPlan: () => void;
  logFocusMinutes: (minutes: number) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  resetAllData: () => Promise<void>;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [documents, setDocuments] = useState<StudyDocument[]>(SAMPLE_DOCUMENTS);
  const [activeDocumentId, setActiveDocumentId] = useState<string>(SAMPLE_DOCUMENTS[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(INITIAL_QUIZ_ATTEMPTS);
  const [tasks, setTasks] = useState<StudyTask[]>(INITIAL_TASKS);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [loadedProfile, loadedDocs, loadedMsgs, loadedAttempts, loadedTasks] =
        await Promise.all([
          StudyStorage.loadProfile(),
          StudyStorage.loadDocuments(),
          StudyStorage.loadMessages(),
          StudyStorage.loadQuizAttempts(),
          StudyStorage.loadTasks(),
        ]);

      if (!mounted) return;
      setProfile(loadedProfile);
      setDocuments(loadedDocs);
      if (loadedDocs.length > 0) {
        setActiveDocumentId(loadedDocs[0].id);
      }
      setMessages(loadedMsgs);
      setQuizAttempts(loadedAttempts);
      setTasks(loadedTasks);
      setIsReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const theme = profile.darkMode ? DarkTheme : LightTheme;

  const activeDocument = useMemo(
    () => documents.find((d) => d.id === activeDocumentId) ?? documents[0],
    [documents, activeDocumentId]
  );

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      StudyStorage.saveProfile(next);
      return next;
    });
  };

  const addDocument = (doc: StudyDocument) => {
    setDocuments((prev) => {
      const next = [doc, ...prev];
      StudyStorage.saveDocuments(next);
      return next;
    });
    setActiveDocumentId(doc.id);
    const introMsg: ChatMessage = {
      id: `msg-intro-${Date.now()}`,
      documentId: doc.id,
      role: 'assistant',
      content: `Indexed **${doc.title}** (${doc.pageCount} sections). Ask me any question, request a summary, or generate an adaptive quiz!`,
      timestamp: new Date().toISOString(),
    };
    addMessage(introMsg);
    updateProfile({ xp: profile.xp + 30 });
  };

  const deleteDocument = (id: string) => {
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== id);
      StudyStorage.saveDocuments(next);
      if (activeDocumentId === id && next.length > 0) {
        setActiveDocumentId(next[0].id);
      }
      return next;
    });
  };

  const addMessage = (msg: ChatMessage) => {
    setMessages((prev) => {
      const next = [...prev, msg];
      StudyStorage.saveMessages(next);
      return next;
    });
  };

  const clearMessagesForDoc = (docId: string) => {
    setMessages((prev) => {
      const next = prev.filter((m) => m.documentId !== docId);
      StudyStorage.saveMessages(next);
      return next;
    });
  };

  const recordQuizAttempt = (attempt: QuizAttempt) => {
    setQuizAttempts((prev) => {
      const next = [attempt, ...prev];
      StudyStorage.saveQuizAttempts(next);
      return next;
    });

    const pct = Math.round((attempt.score / Math.max(attempt.totalQuestions, 1)) * 100);
    setDocuments((prev) => {
      const next = prev.map((doc) => {
        if (doc.id !== attempt.documentId) return doc;
        const blended = Math.min(100, Math.round(doc.masteryScore * 0.4 + pct * 0.6));
        return { ...doc, masteryScore: blended };
      });
      StudyStorage.saveDocuments(next);
      return next;
    });

    updateProfile({
      xp: profile.xp + attempt.score * 25 + 20,
      studyMinutesToday: profile.studyMinutesToday + 10,
    });
  };

  const toggleTask = (taskId: string) => {
    setTasks((prev) => {
      let earnedXp = 0;
      const next = prev.map((t) => {
        if (t.id !== taskId) return t;
        const completed = !t.completed;
        if (completed) earnedXp = 20;
        return { ...t, completed };
      });
      StudyStorage.saveTasks(next);
      if (earnedXp > 0) {
        updateProfile({ xp: profile.xp + earnedXp });
      }
      return next;
    });
  };

  const addTask = (task: StudyTask) => {
    setTasks((prev) => {
      const next = [task, ...prev];
      StudyStorage.saveTasks(next);
      return next;
    });
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => {
      const next = prev.filter((t) => t.id !== taskId);
      StudyStorage.saveTasks(next);
      return next;
    });
  };

  const regenerateStudyPlan = () => {
    const generated = generateAdaptiveStudyPlan({
      documents,
      dailyTargetMinutes: profile.dailyTargetMinutes,
      examDate: profile.examDate,
    });
    setTasks((prev) => {
      const completed = prev.filter((t) => t.completed);
      const next = [...generated, ...completed];
      StudyStorage.saveTasks(next);
      return next;
    });
  };

  const logFocusMinutes = (minutes: number) => {
    updateProfile({
      studyMinutesToday: profile.studyMinutesToday + minutes,
      xp: profile.xp + minutes * 2,
    });
  };

  const resetAllData = async () => {
    await StudyStorage.resetAll();
    setProfile(INITIAL_PROFILE);
    setDocuments(SAMPLE_DOCUMENTS);
    setActiveDocumentId(SAMPLE_DOCUMENTS[0].id);
    setMessages(INITIAL_MESSAGES);
    setQuizAttempts(INITIAL_QUIZ_ATTEMPTS);
    setTasks(INITIAL_TASKS);
  };

  return (
    <StudyContext.Provider
      value={{
        isReady,
        theme,
        profile,
        documents,
        activeDocumentId,
        activeDocument,
        messages,
        quizAttempts,
        tasks,
        setActiveDocumentId,
        addDocument,
        deleteDocument,
        addMessage,
        clearMessagesForDoc,
        recordQuizAttempt,
        toggleTask,
        addTask,
        deleteTask,
        regenerateStudyPlan,
        logFocusMinutes,
        updateProfile,
        resetAllData,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
