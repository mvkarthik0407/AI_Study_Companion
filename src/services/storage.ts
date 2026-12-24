import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  INITIAL_MESSAGES,
  INITIAL_PROFILE,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_TASKS,
  SAMPLE_DOCUMENTS,
} from '@/constants/sampleData';
import {
  ChatMessage,
  QuizAttempt,
  StudyDocument,
  StudyTask,
  UserProfile,
} from '@/types/study';

const KEYS = {
  PROFILE: '@lumina/profile_v1',
  DOCUMENTS: '@lumina/documents_v1',
  MESSAGES: '@lumina/messages_v1',
  QUIZ_ATTEMPTS: '@lumina/quiz_attempts_v1',
  TASKS: '@lumina/tasks_v1',
};

async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function saveJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors gracefully
  }
}

export const StudyStorage = {
  loadProfile: () => loadJson<UserProfile>(KEYS.PROFILE, INITIAL_PROFILE),
  saveProfile: (profile: UserProfile) => saveJson(KEYS.PROFILE, profile),

  loadDocuments: () => loadJson<StudyDocument[]>(KEYS.DOCUMENTS, SAMPLE_DOCUMENTS),
  saveDocuments: (docs: StudyDocument[]) => saveJson(KEYS.DOCUMENTS, docs),

  loadMessages: () => loadJson<ChatMessage[]>(KEYS.MESSAGES, INITIAL_MESSAGES),
  saveMessages: (msgs: ChatMessage[]) => saveJson(KEYS.MESSAGES, msgs),

  loadQuizAttempts: () => loadJson<QuizAttempt[]>(KEYS.QUIZ_ATTEMPTS, INITIAL_QUIZ_ATTEMPTS),
  saveQuizAttempts: (attempts: QuizAttempt[]) => saveJson(KEYS.QUIZ_ATTEMPTS, attempts),

  loadTasks: () => loadJson<StudyTask[]>(KEYS.TASKS, INITIAL_TASKS),
  saveTasks: (tasks: StudyTask[]) => saveJson(KEYS.TASKS, tasks),

  async resetAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  },
};
