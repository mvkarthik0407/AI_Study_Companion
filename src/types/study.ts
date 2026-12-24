export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface DocumentChunk {
  id: string;
  pageNumber: number;
  heading: string;
  content: string;
  keywords: string[];
}

export interface StudyDocument {
  id: string;
  title: string;
  subject: string;
  fileName: string;
  pageCount: number;
  uploadedAt: string;
  summary: string;
  keyConcepts: string[];
  chunks: DocumentChunk[];
  masteryScore: number; // 0 - 100
  color: string;
}

export interface Citation {
  chunkId: string;
  pageNumber: number;
  heading: string;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  documentId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: Citation[];
  isAiPowered?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourcePage?: number;
  topic: string;
  difficulty: Difficulty;
}

export interface QuizAttempt {
  id: string;
  documentId: string;
  documentTitle: string;
  score: number;
  totalQuestions: number;
  difficulty: Difficulty;
  completedAt: string;
  weakTopics: string[];
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  documentId?: string;
  durationMinutes: number;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // e.g. "09:00 AM"
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  type: 'reading' | 'quiz' | 'review' | 'focus';
}

export type AIProvider = 'local' | 'gemini' | 'openai';

export interface UserProfile {
  name: string;
  goal: string;
  dailyTargetMinutes: number;
  studyMinutesToday: number;
  streakDays: number;
  xp: number;
  examDate: string; // YYYY-MM-DD
  aiProvider: AIProvider;
  apiKey: string;
  darkMode: boolean;
}
