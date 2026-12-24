import { ChatMessage, QuizAttempt, StudyDocument, StudyTask, UserProfile } from '@/types/study';

const today = new Date().toISOString().split('T')[0];
const tomorrowDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const examDate = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];

export const INITIAL_PROFILE: UserProfile = {
  name: 'Karthik',
  goal: 'Master Machine Learning & Systems',
  dailyTargetMinutes: 90,
  studyMinutesToday: 45,
  streakDays: 7,
  xp: 1240,
  examDate,
  aiProvider: 'local',
  apiKey: '',
  darkMode: true,
};

export const SAMPLE_DOCUMENTS: StudyDocument[] = [
  {
    id: 'doc-ml-101',
    title: 'Neural Networks & Backpropagation',
    subject: 'Machine Learning',
    fileName: 'Neural_Networks_Lecture_04.pdf',
    pageCount: 14,
    uploadedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    summary:
      'Covers multi-layer perceptrons, non-linear activation functions (ReLU, Sigmoid, GELU), loss functions, and the chain-rule derivation of backpropagation with gradient descent optimization.',
    keyConcepts: ['Perceptron', 'ReLU Activation', 'Backpropagation', 'Chain Rule', 'Gradient Descent', 'Vanishing Gradient'],
    masteryScore: 76,
    color: '#6366F1',
    chunks: [
      {
        id: 'ml-c1',
        pageNumber: 2,
        heading: '1. Multi-Layer Perceptrons & Activations',
        content:
          'A Multi-Layer Perceptron (MLP) stacks affine transformations followed by non-linear activation functions. Without non-linearity, any depth of linear layers collapses into a single linear transformation. ReLU (f(x) = max(0, x)) mitigates vanishing gradients compared to Sigmoid and enables sparse activations.',
        keywords: ['mlp', 'perceptron', 'activation', 'relu', 'sigmoid', 'non-linear', 'vanishing gradient'],
      },
      {
        id: 'ml-c2',
        pageNumber: 6,
        heading: '2. Loss Functions & Cross-Entropy',
        content:
          'For classification tasks, Softmax converts raw logits into a probability distribution, paired with Categorical Cross-Entropy loss: L = -sum(y_i * log(p_i)). For regression, Mean Squared Error (MSE) penalizes squared deviations.',
        keywords: ['loss', 'cross-entropy', 'softmax', 'logits', 'mse', 'classification', 'regression'],
      },
      {
        id: 'ml-c3',
        pageNumber: 9,
        heading: '3. Backpropagation via Chain Rule',
        content:
          'Backpropagation computes the gradient of the loss with respect to every weight by applying the calculus chain rule backward from the output layer to the input layer. Caching forward-pass activations avoids redundant computation during the backward pass.',
        keywords: ['backpropagation', 'chain rule', 'gradient', 'weights', 'forward pass', 'backward pass'],
      },
      {
        id: 'ml-c4',
        pageNumber: 12,
        heading: '4. Optimizers: SGD, Momentum & Adam',
        content:
          'Stochastic Gradient Descent (SGD) updates parameters using mini-batch gradients. Momentum accumulates an exponentially decaying moving average of past gradients to accelerate convergence. Adam combines momentum with adaptive per-parameter learning rates (RMSProp).',
        keywords: ['sgd', 'momentum', 'adam', 'optimizer', 'learning rate', 'mini-batch', 'convergence'],
      },
    ],
  },
  {
    id: 'doc-os-202',
    title: 'Operating Systems: Virtual Memory',
    subject: 'Computer Systems',
    fileName: 'OS_Virtual_Memory_Ch9.pdf',
    pageCount: 18,
    uploadedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    summary:
      'Explains virtual address spaces, paging, Translation Lookaside Buffer (TLB), page faults, and page replacement algorithms including FIFO, LRU, and Clock.',
    keyConcepts: ['Paging', 'TLB', 'Page Fault', 'LRU Replacement', 'Thrashing', 'Page Table'],
    masteryScore: 62,
    color: '#06B6D4',
    chunks: [
      {
        id: 'os-c1',
        pageNumber: 3,
        heading: '1. Paging & Address Translation',
        content:
          'Virtual memory decouples a process’s logical address space from physical RAM. Memory is divided into fixed-size pages (typically 4 KB) mapped to physical frames via a Page Table managed by the Memory Management Unit (MMU).',
        keywords: ['paging', 'virtual memory', 'page table', 'mmu', 'physical frame', 'address translation'],
      },
      {
        id: 'os-c2',
        pageNumber: 7,
        heading: '2. Translation Lookaside Buffer (TLB)',
        content:
          'The TLB is a fast hardware associative cache storing recent virtual-to-physical page translations. A TLB hit avoids an extra memory lookup to the page table. Effective Access Time (EAT) depends heavily on the TLB hit ratio.',
        keywords: ['tlb', 'cache', 'hit ratio', 'effective access time', 'hardware', 'translation'],
      },
      {
        id: 'os-c3',
        pageNumber: 13,
        heading: '3. Page Replacement & Thrashing',
        content:
          'When a page fault occurs and RAM is full, the OS evicts a victim page. Least Recently Used (LRU) approximates optimal replacement using temporal locality. Thrashing occurs when processes spend more time swapping pages than executing instructions.',
        keywords: ['page fault', 'lru', 'fifo', 'replacement', 'thrashing', 'locality'],
      },
    ],
  },
  {
    id: 'doc-bio-105',
    title: 'Cellular Respiration & ATP Synthesis',
    subject: 'Biochemistry',
    fileName: 'Biochem_Metabolism_Notes.pdf',
    pageCount: 10,
    uploadedAt: new Date(Date.now() - 86400000).toISOString(),
    summary:
      'Breaks down Glycolysis, the Citric Acid (Krebs) Cycle, and Oxidative Phosphorylation in mitochondria, detailing NADH/FADH2 electron transport and ATP yield.',
    keyConcepts: ['Glycolysis', 'Krebs Cycle', 'ATP Synthase', 'Electron Transport Chain', 'NADH'],
    masteryScore: 88,
    color: '#10B981',
    chunks: [
      {
        id: 'bio-c1',
        pageNumber: 2,
        heading: '1. Glycolysis in the Cytosol',
        content:
          'Glycolysis converts one 6-carbon glucose molecule into two 3-carbon pyruvate molecules in the cytosol, producing a net gain of 2 ATP and 2 NADH without requiring oxygen.',
        keywords: ['glycolysis', 'glucose', 'pyruvate', 'cytosol', 'atp', 'nadh', 'anaerobic'],
      },
      {
        id: 'bio-c2',
        pageNumber: 6,
        heading: '2. Citric Acid Cycle & Electron Transport',
        content:
          'In the mitochondrial matrix, pyruvate becomes Acetyl-CoA and enters the Citric Acid Cycle, generating NADH and FADH2. The Electron Transport Chain pumps protons across the inner mitochondrial membrane, driving ATP Synthase via chemiosmosis to yield ~30-32 ATP total.',
        keywords: ['citric acid', 'krebs', 'mitochondria', 'acetyl-coa', 'atp synthase', 'chemiosmosis', 'oxidative phosphorylation'],
      },
    ],
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome-1',
    documentId: 'doc-ml-101',
    role: 'assistant',
    content:
      'I have indexed **Neural Networks & Backpropagation** (14 pages). Ask me to explain any concept, compare optimizers, or summarize a section with page citations!',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
  },
];

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Review Backpropagation Chain Rule',
    subject: 'Machine Learning',
    documentId: 'doc-ml-101',
    durationMinutes: 25,
    scheduledDate: today,
    scheduledTime: '09:30 AM',
    priority: 'high',
    completed: true,
    type: 'reading',
  },
  {
    id: 'task-2',
    title: 'Adaptive Quiz: Virtual Memory & TLB',
    subject: 'Computer Systems',
    documentId: 'doc-os-202',
    durationMinutes: 20,
    scheduledDate: today,
    scheduledTime: '04:00 PM',
    priority: 'high',
    completed: false,
    type: 'quiz',
  },
  {
    id: 'task-3',
    title: 'Deep Focus: Adam vs SGD Notes',
    subject: 'Machine Learning',
    documentId: 'doc-ml-101',
    durationMinutes: 30,
    scheduledDate: today,
    scheduledTime: '07:00 PM',
    priority: 'medium',
    completed: false,
    type: 'focus',
  },
  {
    id: 'task-4',
    title: 'Spaced Repetition: Krebs Cycle',
    subject: 'Biochemistry',
    documentId: 'doc-bio-105',
    durationMinutes: 15,
    scheduledDate: tomorrowDate,
    scheduledTime: '10:00 AM',
    priority: 'low',
    completed: false,
    type: 'review',
  },
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'attempt-1',
    documentId: 'doc-ml-101',
    documentTitle: 'Neural Networks & Backpropagation',
    score: 4,
    totalQuestions: 5,
    difficulty: 'intermediate',
    completedAt: new Date(Date.now() - 86400000).toISOString(),
    weakTopics: ['Adam Optimizer'],
  },
];
