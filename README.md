# Lumina Study AI — AI Study Companion

A cross-platform **React Native (Expo + TypeScript)** mobile application designed as an intelligent, modern study companion featuring a **PDF AI Chatbot**, **Personalized Adaptive Quizzes & Flashcards**, and a **Smart Study Planner with Pomodoro Focus Timer**.

## Key Features

- **PDF AI Chatbot (`PDF Chat`)**
  - Upload real `.pdf`, `.txt`, or `.md` files from your device (via `expo-document-picker` & `expo-file-system`), or paste lecture notes directly.
  - Chunked document indexing with **grounded page-level citations** (`p. X`).
  - Hybrid AI backend: works **100% offline** out-of-the-box using a local extractive RAG engine, or connects to **Google Gemini 2.5 Flash** / **OpenAI GPT-4o-mini** when you add your API key in Settings.

- **Personalized Quizzes & Flashcards (`Quizzes`)**
  - Generates adaptive Multiple Choice Questions and interactive Flashcard decks from any indexed document.
  - Supports `Beginner`, `Intermediate`, and `Advanced` difficulty levels.
  - Tracks weak topics, updates per-document mastery scores, and logs quiz history.

- **Smart Study Planner & Focus Timer (`Planner`)**
  - One-tap **AI Auto-Plan** that generates a 3-day schedule prioritizing documents with lower mastery scores.
  - Interactive **Pomodoro Focus Timer** (25m / 15m / 5m) that awards XP and logs daily study minutes.
  - Custom task creation, priority badges, and persistent completion tracking.

- **Dashboard & Personalization (`Home` & `Settings`)**
  - Midnight Slate Dark & Light themes, SVG daily target progress ring, study streak & XP gamification.
  - Full local persistence via `AsyncStorage`.

## Tech Stack

- **Framework:** React Native + Expo SDK 58 + Expo Router
- **Language:** TypeScript (strict mode)
- **Storage:** `@react-native-async-storage/async-storage`
- **Native Modules:** `expo-document-picker`, `expo-file-system`, `expo-linear-gradient`, `expo-haptics`, `react-native-svg`

## Getting Started

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android), or press `w` to launch in the browser.
