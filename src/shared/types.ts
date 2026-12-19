// Shared TypeScript interfaces for Study With Prince (used by both client & server)

export type AppScreen =
  | 'splash'
  | 'welcome'
  | 'register'
  | 'login'
  | 'home'
  | 'semesters'
  | 'subjects'
  | 'chapters'
  | 'vvi'
  | 'pyq'
  | 'free-notes'
  | 'premium-notes'
  | 'premium-purchase'
  | 'payment-status'
  | 'pdf-viewer'
  | 'quiz-dashboard'
  | 'quiz-play'
  | 'mock-test'
  | 'quiz-result'
  | 'mind-maps'
  | 'diagrams'
  | 'anatomy-3d'
  | 'image-studio'
  | 'handwritten-notes'
  | 'study-tips'
  | 'books'
  | 'other-files'
  | 'flashcards'
  | 'doubts'
  | 'notifications'
  | 'profile'
  | 'bookmarks'
  | 'downloads'
  | 'privacy'
  | 'admin-login'
  | 'admin-dashboard'
  | 'admin-content'
  | 'admin-students'
  | 'admin-payments'
  | 'admin-settings';

export type BottomTab = 'home' | 'study' | 'quiz' | 'bookmarks' | 'profile';

export interface Chapter {
  id: string;
  title: string;
  summary: string;
  durationMinutes: number;
  topics: string[];
}

export interface Subject {
  id: string;
  semesterId: number;
  code: string;
  name: string;
  introduction: string;
  credits: string;
  chapters: Chapter[];
}

export interface Semester {
  id: number;
  name: string;
  tagline: string;
  universityNote: string;
  subjects: Subject[];
}

export type VviCategory =
  | 'Long Answer'
  | 'Short Answer'
  | 'Very Short Answer'
  | 'MCQ'
  | 'Definition'
  | 'Expected'
  | 'Diagram';

export interface VviQuestion {
  id: string;
  semesterId: number;
  subjectId: string;
  chapterId?: string;
  category: VviCategory;
  title: string;
  answer: string;
  marks: number;
  isImportant: boolean;
  isPremium: boolean;
  isSample?: boolean;
  attachmentUrl?: string;
  updatedAt: string;
}

export interface PyqPaper {
  id: string;
  title: string;
  semesterId: number;
  subjectId: string;
  year: number;
  university: string;
  paperType: 'Verified Official' | 'Unofficial Practice';
  repeatedTopics: string[];
  pdfContent: string; // Structured printable text/markdown content for in-app viewer & offline PDF download
  attachmentUrl?: string;
  isSample?: boolean;
  uploadedAt: string;
}

export type NoteCategory =
  | 'Chapter Notes'
  | 'Handwritten Notes'
  | 'Last Minute Revision'
  | 'Exam Strategy'
  | 'Answer Writing'
  | 'Important Definitions'
  | 'Expected Topics'
  | 'Quick Revision PDF';

export interface StudyNote {
  id: string;
  title: string;
  semesterId: number;
  subjectId: string;
  chapterId?: string;
  category: NoteCategory;
  isPremium: boolean;
  noteType: 'PDF' | 'Text';
  summary: string;
  body: string; // Full study notes text rendered inside the in-app viewer
  author: string;
  readMinutes: number;
  sizeLabel: string;
  attachmentUrl?: string;
  isSample?: boolean;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizSet {
  id: string;
  title: string;
  description: string;
  quizType: 'Daily Quiz' | 'Semester Quiz' | 'Subject MCQ' | 'Mock Examination';
  semesterId: number;
  subjectId?: string;
  durationMinutes: number;
  isPublished: boolean;
  questions: QuizQuestion[];
  isSample?: boolean;
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  semesterId: number;
  score: number;
  total: number;
  percentage: number;
  durationSeconds: number;
  answers: number[];
  completedAt: string;
}

export interface Flashcard {
  id: string;
  semesterId: number;
  subjectId: string;
  category: 'Terminology' | 'Definition' | 'Normal Value' | 'Nursing Concept';
  front: string;
  back: string;
  isSample?: boolean;
}

export interface DiagramPin {
  id: string;
  label: string;
  detail: string;
  xPercent: number;
  yPercent: number;
}

export interface NursingDiagram {
  id: string;
  title: string;
  semesterId: number;
  subjectId: string;
  category: 'Anatomy' | 'Physiology' | 'Nursing Procedure';
  imageUrl?: string;
  svgKey?: 'vital-signs-chart' | 'injection-sites' | 'hand-hygiene' | 'ecg-waveform';
  description: string;
  clinicalNotes: string;
  pins: DiagramPin[];
  isPremium: boolean;
  isSample?: boolean;
}

export interface MindMapBranch {
  id: string;
  label: string;
  color: string;
  items: string[];
}

export interface MindMap {
  id: string;
  title: string;
  centerTopic: string;
  semesterId: number;
  subjectId: string;
  description: string;
  isPremium: boolean;
  branches: MindMapBranch[];
  isSample?: boolean;
}

export interface DoubtItem {
  id: string;
  studentId: string;
  studentName: string;
  semesterId: number;
  subjectName: string;
  question: string;
  imageUrl?: string;
  status: 'Open' | 'Answered';
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'Announcement' | 'New Notes' | 'New PYQ' | 'New Quiz' | 'Premium';
  createdAt: string;
  isPinned?: boolean;
}

export interface PremiumPlan {
  id: string;
  name: string;
  durationLabel: string;
  durationDays: number;
  priceInr: number;
  originalPriceInr: number;
  features: string[];
  isPopular?: boolean;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  paymentId?: string;
  studentId: string;
  studentName: string;
  studentMobile: string;
  planId: string;
  planName: string;
  amountInr: number;
  currency: 'INR';
  method: 'UPI' | 'Razorpay Checkout' | 'Card / Netbanking' | 'Admin Grant';
  status: 'pending' | 'verified' | 'failed' | 'refunded';
  verifiedByServer: boolean;
  gatewayMode: 'live-razorpay' | 'sandbox-verification';
  upiUri?: string;
  qrImageUrl?: string;
  qrId?: string;
  note?: string;
  createdAt: string;
  purchasedAt?: string;
  verifiedAt?: string;
  expiresAt?: string;
  refundId?: string;
  refundedAt?: string;
  refundReason?: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  mobile: string;
  college: string;
  semesterId: number;
  photoUrl: string;
  isPremium: boolean;
  premiumPlanId?: string;
  premiumPlanName?: string;
  premiumPurchasedAt?: string;
  premiumExpiresAt?: string;
  isBlocked: boolean;
  consentAcceptedAt: string;
  createdAt: string;
  lastActiveAt: string;
  streakDays: number;
  dailyGoalMinutes: number;
  minutesStudiedToday: number;
  notificationPrefs: {
    newNotes: boolean;
    newPyqs: boolean;
    dailyQuiz: boolean;
    announcements: boolean;
  };
  privacyPrefs: {
    showCollegeOnDoubts: boolean;
    saveSearchHistory: boolean;
  };
}

export interface AppSettings {
  appName: string;
  tagline: string;
  founder: string;
  whatsappNumber: string;
  whatsappMessage: string;
  announcementBanner: string;
  dailyMotivation: string;
  featuredNoteId: string;
  homeSections: {
    vvi: boolean;
    pyq: boolean;
    freeNotes: boolean;
    premiumNotes: boolean;
    quizzes: boolean;
    mockTests: boolean;
    mindMaps: boolean;
    diagrams: boolean;
    flashcards: boolean;
    doubts: boolean;
  };
  premiumPlans: PremiumPlan[];
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface BookmarkEntry {
  key: string; // e.g. "note:note-1" | "vvi:vvi-1" | "pyq:pyq-1"
  itemType: 'note' | 'vvi' | 'pyq' | 'diagram' | 'mindmap';
  itemId: string;
  title: string;
  subtitle: string;
  semesterId: number;
  savedAt: string;
}

export interface AnatomyModelOverride {
  modelId: string;
  glbUrl?: string;
  isPremium?: boolean;
  summary?: string;
  customNote?: string;
  updatedAt: string;
}

export interface CustomAnatomyQuizQuestion {
  id: string;
  modelId: string;
  targetPartId: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type FileSectionId =
  | 'handwritten-notes'
  | 'study-materials'
  | 'books'
  | 'important-questions'
  | 'study-tips'
  | 'other';

export interface FileSectionOption {
  id: FileSectionId;
  label: string;
  description: string;
}

export const FILE_SECTIONS: FileSectionOption[] = [
  { id: 'handwritten-notes', label: 'Handwritten Notes', description: 'Scanned notes, flowcharts & PDF sheets' },
  { id: 'study-materials', label: 'Study Materials', description: 'Chapter handouts, slides & free notes' },
  { id: 'books', label: 'Books', description: 'Reference textbooks, manuals & guides' },
  { id: 'important-questions', label: 'Important Questions', description: 'VVI banks, model answers & exam sets' },
  { id: 'study-tips', label: 'Study Tips', description: 'Revision schedules, blueprints & tips' },
  { id: 'other', label: 'Other Sections', description: 'Circulars, syllabus copies & general files' },
];

export type UploadedFileKind = 'pdf' | 'doc' | 'image';

export interface UploadedFileItem {
  id: string;
  displayName: string;
  originalName: string;
  section: FileSectionId;
  mimeType: string;
  ext: string;
  kind: UploadedFileKind;
  sizeBytes: number;
  uploadedAt: string;
  updatedAt: string;
  downloadUrl: string;
}

export interface PublicAppPayload {
  settings: AppSettings;
  semesters: Semester[];
  vviQuestions: VviQuestion[];
  pyqPapers: PyqPaper[];
  notes: StudyNote[];
  quizzes: QuizSet[];
  flashcards: Flashcard[];
  diagrams: NursingDiagram[];
  mindMaps: MindMap[];
  notifications: NotificationItem[];
  anatomyOverrides?: AnatomyModelOverride[];
  anatomyQuizQuestions?: CustomAnatomyQuizQuestion[];
  uploadedFiles?: UploadedFileItem[];
}
