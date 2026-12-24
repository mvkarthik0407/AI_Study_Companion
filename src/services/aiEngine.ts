import {
  AIProvider,
  Citation,
  Difficulty,
  DocumentChunk,
  QuizQuestion,
  StudyDocument,
  StudyTask,
} from '@/types/study';

interface ChatReply {
  content: string;
  citations: Citation[];
  isAiPowered: boolean;
}

function scoreChunk(query: string, chunk: DocumentChunk): number {
  const queryTerms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

  if (queryTerms.length === 0) return 0;

  const haystack = `${chunk.heading} ${chunk.content} ${chunk.keywords.join(' ')}`.toLowerCase();
  let score = 0;

  for (const term of queryTerms) {
    if (chunk.keywords.some((k) => k.includes(term))) score += 3;
    if (chunk.heading.toLowerCase().includes(term)) score += 2.5;
    const matches = haystack.split(term).length - 1;
    score += Math.min(matches, 4) * 1.2;
  }
  return score;
}

function retrieveTopChunks(query: string, doc: StudyDocument, topK = 2): DocumentChunk[] {
  const ranked = [...doc.chunks]
    .map((chunk) => ({ chunk, score: scoreChunk(query, chunk) }))
    .sort((a, b) => b.score - a.score);

  const relevant = ranked.filter((r) => r.score > 0).slice(0, topK).map((r) => r.chunk);
  return relevant.length > 0 ? relevant : doc.chunks.slice(0, topK);
}

async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
    }),
  });
  if (!res.ok) {
    throw new Error(`Gemini API error (${res.status})`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  return text.trim();
}

async function callOpenAI(prompt: string, apiKey: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are Lumina, an expert AI Study Companion. Answer clearly using the provided PDF excerpts and cite page numbers.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 700,
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI API error (${res.status})`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty OpenAI response');
  return text.trim();
}

export async function askDocumentAI(params: {
  query: string;
  document: StudyDocument;
  provider: AIProvider;
  apiKey: string;
}): Promise<ChatReply> {
  const { query, document, provider, apiKey } = params;
  const topChunks = retrieveTopChunks(query, document, 2);

  const citations: Citation[] = topChunks.map((c) => ({
    chunkId: c.id,
    pageNumber: c.pageNumber,
    heading: c.heading,
    snippet: c.content.slice(0, 140) + (c.content.length > 140 ? '...' : ''),
  }));

  const contextText = topChunks
    .map((c) => `[Page ${c.pageNumber} — ${c.heading}]\n${c.content}`)
    .join('\n\n');

  if (provider !== 'local' && apiKey.trim().length > 10) {
    try {
      const prompt = `Document: "${document.title}" (${document.subject})\n\nRelevant Excerpts:\n${contextText}\n\nStudent Question: ${query}\n\nProvide a concise, well-structured explanation grounded in the excerpts above. Cite page numbers like (p. X).`;
      const content =
        provider === 'gemini'
          ? await callGemini(prompt, apiKey.trim())
          : await callOpenAI(prompt, apiKey.trim());
      return { content, citations, isAiPowered: true };
    } catch {
      // Fall back gracefully to local RAG engine if network/key fails
    }
  }

  // Local Extractive Study Engine (works 100% offline)
  const lower = query.toLowerCase();
  const isSummaryRequest =
    lower.includes('summary') || lower.includes('summarize') || lower.includes('overview');

  if (isSummaryRequest) {
    const bulletPoints = document.chunks
      .slice(0, 4)
      .map((c) => `• **${c.heading}** (p. ${c.pageNumber}): ${c.content.split('.')[0]}.`)
      .join('\n');
    return {
      content: `Here is a structured summary of **${document.title}**:\n\n${document.summary}\n\n**Key Sections:**\n${bulletPoints}\n\n**Core Concepts:** ${document.keyConcepts.join(', ')}`,
      citations,
      isAiPowered: false,
    };
  }

  const primary = topChunks[0];
  const secondary = topChunks[1];
  const lines = [
    `Based on **${document.title}** (Page ${primary.pageNumber}):`,
    '',
    primary.content,
  ];
  if (secondary && secondary.id !== primary.id) {
    lines.push('', `**Related context (${secondary.heading}, p. ${secondary.pageNumber}):**`, secondary.content);
  }
  lines.push(
    '',
    `💡 *Study Tip:* Try testing yourself on **${primary.keywords.slice(0, 3).join(', ')}** in the Quizzes tab!`
  );

  return {
    content: lines.join('\n'),
    citations,
    isAiPowered: false,
  };
}

export async function generatePersonalizedQuiz(params: {
  document: StudyDocument;
  difficulty: Difficulty;
  count?: number;
  provider: AIProvider;
  apiKey: string;
}): Promise<QuizQuestion[]> {
  const { document, difficulty, count = 5, provider, apiKey } = params;

  if (provider !== 'local' && apiKey.trim().length > 10) {
    try {
      const fullContext = document.chunks
        .map((c) => `[Page ${c.pageNumber}] ${c.heading}: ${c.content}`)
        .join('\n\n')
        .slice(0, 4500);

      const prompt = `Create ${count} ${difficulty}-level multiple-choice quiz questions from this study material. Return ONLY valid JSON array of objects with keys: question (string), options (array of 4 strings), correctIndex (number 0-3), explanation (string), sourcePage (number), topic (string).\n\nMaterial:\n${fullContext}`;
      const raw =
        provider === 'gemini'
          ? await callGemini(prompt, apiKey.trim())
          : await callOpenAI(prompt, apiKey.trim());
      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as Array<Omit<QuizQuestion, 'id' | 'difficulty'>>;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, count).map((q, idx) => ({
            ...q,
            id: `q-ai-${Date.now()}-${idx}`,
            difficulty,
          }));
        }
      }
    } catch {
      // Fall back to local generator
    }
  }

  return buildLocalQuiz(document, difficulty, count);
}

function buildLocalQuiz(
  document: StudyDocument,
  difficulty: Difficulty,
  count: number
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const allKeywords = Array.from(
    new Set(document.chunks.flatMap((c) => c.keywords).concat(document.keyConcepts))
  );

  for (let i = 0; i < document.chunks.length && questions.length < count; i++) {
    const chunk = document.chunks[i];
    const sentences = chunk.content
      .split(/(?<=[.!?])\s+/)
      .filter((s) => s.trim().length > 35);
    const targetSentence = sentences[0] ?? chunk.content;
    const focusKeyword =
      chunk.keywords[0] ?? document.keyConcepts[i % document.keyConcepts.length] ?? 'core concept';

    const distractors = allKeywords
      .filter((k) => k.toLowerCase() !== focusKeyword.toLowerCase())
      .slice(0, 3);

    while (distractors.length < 3) {
      distractors.push(`Alternative mechanism ${distractors.length + 1}`);
    }

    const formattedCorrect =
      focusKeyword.charAt(0).toUpperCase() + focusKeyword.slice(1);
    const options = [
      formattedCorrect,
      ...distractors.map((d) => d.charAt(0).toUpperCase() + d.slice(1)),
    ];

    // Deterministic rotation of correct option
    const correctIndex = (i + (difficulty === 'advanced' ? 2 : 1)) % 4;
    const rotated = [...options];
    [rotated[0], rotated[correctIndex]] = [rotated[correctIndex], rotated[0]];

    const maskedSentence = targetSentence.replace(
      new RegExp(focusKeyword, 'i'),
      '________'
    );

    const promptPrefix =
      difficulty === 'beginner'
        ? `According to "${chunk.heading}", which concept completes this statement?`
        : difficulty === 'intermediate'
        ? `In ${document.title} (p. ${chunk.pageNumber}), identify the key term described below:`
        : `Exam Application (p. ${chunk.pageNumber}): Which mechanism is directly responsible here?`;

    questions.push({
      id: `q-local-${document.id}-${i}-${Date.now()}`,
      question: `${promptPrefix}\n"${maskedSentence}"`,
      options: rotated,
      correctIndex,
      explanation: `From Page ${chunk.pageNumber} (${chunk.heading}): ${targetSentence}`,
      sourcePage: chunk.pageNumber,
      topic: formattedCorrect,
      difficulty,
    });
  }

  // Add a conceptual synthesis question if we still need more
  if (questions.length < count && document.chunks.length > 0) {
    const first = document.chunks[0];
    questions.push({
      id: `q-local-synth-${Date.now()}`,
      question: `Which of the following is a primary focus of "${document.title}"?`,
      options: [
        `${document.keyConcepts[0] ?? first.heading} & ${document.keyConcepts[1] ?? 'Core Principles'}`,
        'Unrelated Historical Chronology',
        'Hardware Manufacturing Logistics',
        'Static Typography Formatting',
      ],
      correctIndex: 0,
      explanation: `${document.title} focuses on: ${document.summary}`,
      sourcePage: 1,
      topic: document.keyConcepts[0] ?? 'Overview',
      difficulty,
    });
  }

  return questions.slice(0, count);
}

export function generateAdaptiveStudyPlan(params: {
  documents: StudyDocument[];
  dailyTargetMinutes: number;
  examDate: string;
}): StudyTask[] {
  const { documents, dailyTargetMinutes } = params;
  const today = new Date();
  const tasks: StudyTask[] = [];
  const sortedDocs = [...documents].sort((a, b) => a.masteryScore - b.masteryScore);
  const timeSlots = ['09:00 AM', '02:30 PM', '06:30 PM'];

  for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
    const date = new Date(today.getTime() + dayOffset * 86400000)
      .toISOString()
      .split('T')[0];
    let remainingMinutes = dailyTargetMinutes;
    let slotIdx = 0;

    for (const doc of sortedDocs) {
      if (remainingMinutes < 15 || slotIdx >= timeSlots.length) break;
      const isWeak = doc.masteryScore < 70;
      const block = Math.min(isWeak ? 35 : 25, remainingMinutes);
      const taskType: StudyTask['type'] =
        dayOffset === 0
          ? isWeak
            ? 'reading'
            : 'quiz'
          : dayOffset === 1
          ? 'focus'
          : 'review';

      tasks.push({
        id: `plan-${Date.now()}-${dayOffset}-${slotIdx}`,
        title:
          taskType === 'reading'
            ? `Deep Read: ${doc.title}`
            : taskType === 'quiz'
            ? `Adaptive Quiz: ${doc.title}`
            : taskType === 'focus'
            ? `Pomodoro Sprint: ${doc.keyConcepts[0] ?? doc.subject}`
            : `Spaced Review: ${doc.title}`,
        subject: doc.subject,
        documentId: doc.id,
        durationMinutes: block,
        scheduledDate: date,
        scheduledTime: timeSlots[slotIdx],
        priority: isWeak ? 'high' : 'medium',
        completed: false,
        type: taskType,
      });

      remainingMinutes -= block;
      slotIdx += 1;
    }
  }

  return tasks;
}
