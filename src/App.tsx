/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Home,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { AdminLoginScreen, AdminPanel } from './components/AdminPanel.tsx';
import { AnatomyLabScreen } from './components/AnatomyLabScreen.tsx';
import { BrandEmblem } from './components/BrandMark.tsx';
import {
  ChaptersScreen,
  NotesLibraryScreen,
  SemestersScreen,
  SubjectsScreen,
} from './components/CurriculumScreens.tsx';
import { HandwrittenNotesScreen } from './components/HandwrittenNotesScreen.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { ImageStudioScreen } from './components/ImageStudioScreen.tsx';
import { StudyTipsScreen } from './components/StudyTipsScreen.tsx';
import { UploadedFilesLibraryScreen } from './components/UploadedFilesSection.tsx';
import {
  LoginScreen,
  RegisterScreen,
  SplashScreen,
  WelcomeScreen,
} from './components/OnboardingScreens.tsx';
import {
  PaymentStatusScreen,
  PremiumPurchaseScreen,
  ProfileScreen,
} from './components/ProfileAndPremium.tsx';
import { PyqLibraryScreen, VviQuestionsScreen } from './components/QuestionsAndPapers.tsx';
import {
  PdfReaderScreen,
  QuizDashboardScreen,
  QuizPlayScreen,
  QuizResultScreen,
  type ViewerDocument,
} from './components/ReaderAndQuiz.tsx';
import {
  BookmarksScreen,
  DoubtsScreen,
  DownloadsScreen,
  FlashcardsScreen,
  MindMapsScreen,
  NotificationsScreen,
  PrivacyPolicyScreen,
} from './components/VisualToolsAndSupport.tsx';
import { apiFetch, getStudentToken, setStudentToken } from './lib/api.ts';
import { offlineStore, type OfflineDownload, type RecentNoteEntry } from './lib/offlineStore.ts';
import {
  DEFAULT_SETTINGS,
  SEED_DOUBTS,
  SEED_FLASHCARDS,
  SEED_MINDMAPS,
  SEED_NOTES,
  SEED_NOTIFICATIONS,
  SEED_PYQ_PAPERS,
  SEED_QUIZZES,
  SEED_SEMESTERS,
  SEED_VVI_QUESTIONS,
} from './shared/seedData.ts';
import type {
  AnatomyModelOverride,
  AppScreen,
  AppSettings,
  BookmarkEntry,
  CustomAnatomyQuizQuestion,
  DoubtItem,
  Flashcard,
  MindMap,
  NotificationItem,
  PaymentTransaction,
  PublicAppPayload,
  PyqPaper,
  QuizAttempt,
  QuizSet,
  Semester,
  StudentProfile,
  StudyNote,
  Subject,
  UploadedFileItem,
  VviQuestion,
} from './shared/types.ts';

interface BootstrapResponse extends PublicAppPayload {
  razorpayConfigured?: boolean;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => offlineStore.getTheme());
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('home');

  // Dynamic server-backed catalog (seeded locally for instant first paint & offline mode)
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [semesters, setSemesters] = useState<Semester[]>(SEED_SEMESTERS);
  const [vviQuestions, setVviQuestions] = useState<VviQuestion[]>(SEED_VVI_QUESTIONS);
  const [pyqPapers, setPyqPapers] = useState<PyqPaper[]>(SEED_PYQ_PAPERS);
  const [notes, setNotes] = useState<StudyNote[]>(SEED_NOTES);
  const [quizzes, setQuizzes] = useState<QuizSet[]>(SEED_QUIZZES);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(SEED_FLASHCARDS);
  const [mindMaps, setMindMaps] = useState<MindMap[]>(SEED_MINDMAPS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [doubts, setDoubts] = useState<DoubtItem[]>(SEED_DOUBTS);
  const [anatomyOverrides, setAnatomyOverrides] = useState<AnatomyModelOverride[]>([]);
  const [anatomyQuizQuestions, setAnatomyQuizQuestions] = useState<CustomAnatomyQuizQuestion[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);

  // Student session & local-first state
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState<number>(() => offlineStore.getSelectedSemester());
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [viewerDoc, setViewerDoc] = useState<ViewerDocument | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<QuizSet | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);
  const [lastTransaction, setLastTransaction] = useState<PaymentTransaction | null>(null);
  const [searchSeed, setSearchSeed] = useState('');

  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>(() => offlineStore.getBookmarks());
  const [downloads, setDownloads] = useState<OfflineDownload[]>(() => offlineStore.getDownloads());
  const [recentNotes, setRecentNotes] = useState<RecentNoteEntry[]>(() => offlineStore.getRecentNotes());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => offlineStore.getLocalAttempts());
  const [streakDays, setStreakDays] = useState<number>(() => offlineStore.getStreak());
  const [toast, setToast] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 2800);
  }, []);

  // Apply light/dark theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    offlineStore.setTheme(theme);
  }, [theme]);

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await apiFetch<BootstrapResponse>('/api/bootstrap', { auth: 'student' });
      setSettings(data.settings);
      setSemesters(data.semesters);
      setVviQuestions(data.vviQuestions);
      setPyqPapers(data.pyqPapers);
      setNotes(data.notes);
      setQuizzes(data.quizzes);
      setFlashcards(data.flashcards);
      setMindMaps(data.mindMaps);
      setNotifications(data.notifications);
      setAnatomyOverrides(data.anatomyOverrides || []);
      setAnatomyQuizQuestions(data.anatomyQuizQuestions || []);
      setUploadedFiles(data.uploadedFiles || []);
      setRazorpayConfigured(Boolean(data.razorpayConfigured));
    } catch {
      // Offline mode continues using bundled sample data & saved local files
    }
    try {
      const doubtRes = await apiFetch<{ doubts: DoubtItem[] }>('/api/doubts', { auth: 'student' });
      setDoubts(doubtRes.doubts);
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  const refreshStudentProfile = useCallback(async () => {
    if (!getStudentToken()) return;
    try {
      const res = await apiFetch<{
        student: StudentProfile;
        attempts: QuizAttempt[];
        transactions: PaymentTransaction[];
        doubts: DoubtItem[];
      }>('/api/student/me', { auth: 'student' });
      setStudent(res.student);
      setSelectedSemesterId(res.student.semesterId);
      setTransactions(res.transactions);
      if (res.attempts.length > 0) setAttempts(res.attempts);
      setDoubts(res.doubts);
    } catch {
      // ignore
    }
  }, []);

  const navigate = useCallback(
    (next: AppScreen) => {
      setPreviousScreen(screen);
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [screen]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectSemester = (id: number) => {
    setSelectedSemesterId(id);
    offlineStore.setSelectedSemester(id);
  };

  const handleToggleBookmark = (entry: Omit<BookmarkEntry, 'savedAt'>) => {
    const next = offlineStore.toggleBookmark(entry);
    setBookmarks(next);
    const added = next.some((b) => b.key === entry.key);
    showToast(added ? 'Saved to bookmarks.' : 'Removed from bookmarks.');
  };

  const handleSaveNoteOffline = (note: StudyNote) => {
    const next = offlineStore.saveDownload({
      id: `note:${note.id}`,
      itemType: 'note',
      title: note.title,
      subtitle: `Semester ${note.semesterId} · ${note.category}`,
      semesterId: note.semesterId,
      content: note.body,
      sizeLabel: note.sizeLabel,
    });
    setDownloads(next);
    showToast('Saved for offline reading.');
  };

  const handleSavePaperOffline = (paper: PyqPaper) => {
    const next = offlineStore.saveDownload({
      id: `pyq:${paper.id}`,
      itemType: 'pyq',
      title: paper.title,
      subtitle: `${paper.year} · ${paper.paperType}`,
      semesterId: paper.semesterId,
      content: paper.pdfContent,
      sizeLabel: '480 KB',
    });
    setDownloads(next);
    showToast('PYQ paper saved offline.');
  };

  const handleOpenNote = async (note: StudyNote) => {
    let body = note.body;
    if (note.isPremium && student?.isPremium) {
      try {
        const res = await apiFetch<{ note: StudyNote }>(`/api/notes/${note.id}`, { auth: 'student' });
        body = res.note.body;
      } catch {
        // Fallback to already-fetched body
      }
    }
    const nextStreak = offlineStore.bumpStreak();
    setStreakDays(nextStreak);
    setRecentNotes(
      offlineStore.pushRecentNote({
        id: note.id,
        title: note.title,
        subjectId: note.subjectId,
        semesterId: note.semesterId,
      })
    );
    setViewerDoc({
      id: note.id,
      itemType: 'note',
      title: note.title,
      subtitle: `Semester ${note.semesterId} · ${note.category} · ${note.author}`,
      semesterId: note.semesterId,
      body,
      sizeLabel: note.sizeLabel,
      isSample: note.isSample,
    });
    navigate('pdf-viewer');
  };

  const handleOpenPaper = (paper: PyqPaper) => {
    setViewerDoc({
      id: paper.id,
      itemType: 'pyq',
      title: paper.title,
      subtitle: `${paper.year} · ${paper.university} · ${paper.paperType}`,
      semesterId: paper.semesterId,
      body: paper.pdfContent,
      sizeLabel: 'PYQ Sheet',
      isSample: paper.isSample,
    });
    navigate('pdf-viewer');
  };

  const handleAuthSuccess = async (profile: StudentProfile) => {
    setStudent(profile);
    setSelectedSemesterId(profile.semesterId);
    offlineStore.setOnboarded(true);
    await loadBootstrap();
    await refreshStudentProfile();
    showToast(`Welcome, ${profile.fullName}!`);
    navigate('home');
  };

  const currentSemester = semesters.find((s) => s.id === selectedSemesterId) || semesters[0];
  const isPremiumUser = Boolean(student?.isPremium);

  // Full-screen standalone routes (Splash, Welcome, Auth, Admin)
  if (screen === 'splash') {
    return (
      <SplashScreen
        settings={settings}
        onDone={() => {
          setScreen(offlineStore.hasOnboarded() ? 'home' : 'welcome');
        }}
      />
    );
  }
  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        settings={settings}
        onNavigate={navigate}
        onExploreGuest={() => {
          offlineStore.setOnboarded(true);
          navigate('home');
        }}
      />
    );
  }
  if (screen === 'register') {
    return (
      <RegisterScreen
        semesters={semesters}
        onSuccess={(s) => void handleAuthSuccess(s)}
        onNavigate={navigate}
      />
    );
  }
  if (screen === 'login') {
    return (
      <LoginScreen
        onSuccess={(s) => void handleAuthSuccess(s)}
        onNavigate={navigate}
      />
    );
  }
  if (screen === 'admin-login') {
    return (
      <AdminLoginScreen
        onAuthenticated={() => navigate('admin-dashboard')}
        onBack={() => navigate('home')}
      />
    );
  }
  if (
    screen === 'admin-dashboard' ||
    screen === 'admin-content' ||
    screen === 'admin-students' ||
    screen === 'admin-payments' ||
    screen === 'admin-settings'
  ) {
    return (
      <>
        <AdminPanel
          onExit={() => {
            void loadBootstrap();
            navigate('home');
          }}
          onDataChanged={() => {
            void loadBootstrap();
          }}
          onToast={showToast}
        />
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#0D2B52] border border-[#1565C0]/60 text-white px-4 py-2.5 text-xs font-semibold blue-card-glow">
            {toast}
          </div>
        )}
      </>
    );
  }

  const navItems: Array<{
    id: string;
    label: string;
    target: AppScreen;
    icon: React.ComponentType<{ className?: string }>;
    match: AppScreen[];
  }> = [
    { id: 'home', label: 'Home', target: 'home', icon: Home, match: ['home', 'notifications', 'doubts', 'privacy'] },
    {
      id: 'study',
      label: 'Study Material',
      target: 'semesters',
      icon: BookOpen,
      match: ['semesters', 'subjects', 'chapters', 'free-notes', 'premium-notes', 'handwritten-notes', 'study-tips', 'books', 'other-files', 'vvi', 'pyq', 'diagrams', 'anatomy-3d', 'mind-maps', 'flashcards', 'pdf-viewer'],
    },
    { id: 'quiz', label: 'Quiz', target: 'quiz-dashboard', icon: ClipboardCheck, match: ['quiz-dashboard', 'quiz-play', 'mock-test', 'quiz-result'] },
    { id: 'bookmarks', label: 'Bookmarks', target: 'bookmarks', icon: Bookmark, match: ['bookmarks', 'downloads'] },
    { id: 'profile', label: 'Profile', target: 'profile', icon: User, match: ['profile', 'premium-purchase', 'payment-status'] },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8FE] dark:bg-[#071426] text-[#0D2B52] dark:text-[#F4F4F6] flex flex-col">
      {/* 3-Zone Responsive Top Bar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0B1B30]/90 backdrop-blur-md border-b border-[#D6E6F9]/80 dark:border-[#1A3457]">
        <div className="max-w-7xl mx-auto h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
          >
            <BrandEmblem size={30} />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0D2B52] dark:text-white whitespace-nowrap">
              {settings.appName}
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {navItems.map((item) => {
              const active = item.match.includes(screen);
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.target)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-all border-b-2 ${
                    active
                      ? 'text-[#1565C0] dark:text-[#EAF3FF] border-[#1565C0] font-semibold'
                      : 'border-transparent hover:text-[#0D2B52] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (+ mobile theme trigger) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleToggleTheme}
              aria-label="Toggle dark mode"
              className="md:hidden min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-600 dark:text-blue-100/90"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => navigate(isPremiumUser ? 'premium-notes' : 'premium-purchase')}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
            >
              {isPremiumUser ? 'Premium Active' : 'Go Premium'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-12">
        {screen === 'home' && (
          <HomeDashboard
            settings={settings}
            student={student}
            selectedSemesterId={selectedSemesterId}
            onSelectSemester={handleSelectSemester}
            semesters={semesters}
            notes={notes}
            notifications={notifications}
            recentNotes={recentNotes}
            attempts={attempts}
            streakDays={streakDays}
            uploadedFiles={uploadedFiles}
            onNavigate={navigate}
            onOpenNote={(n) => void handleOpenNote(n)}
            onGlobalSearch={(q) => {
              setSearchSeed(q);
              navigate('free-notes');
            }}
          />
        )}

        {screen === 'semesters' && (
          <SemestersScreen
            semesters={semesters}
            onSelectSemester={(id) => {
              handleSelectSemester(id);
              navigate('subjects');
            }}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'subjects' && (
          <SubjectsScreen
            semester={currentSemester}
            onSelectSubject={(sub) => {
              setSelectedSubject(sub);
              navigate('chapters');
            }}
            onBack={() => navigate('semesters')}
          />
        )}

        {screen === 'chapters' && (
          <ChaptersScreen
            semester={currentSemester}
            subject={selectedSubject || currentSemester.subjects[0]}
            notes={notes}
            vviQuestions={vviQuestions}
            pyqPapers={pyqPapers}
            onOpenNote={(n) => void handleOpenNote(n)}
            onNavigate={navigate}
            onBack={() => navigate('subjects')}
          />
        )}

        {screen === 'free-notes' && (
          <NotesLibraryScreen
            mode="free"
            semesters={semesters}
            notes={notes}
            isPremiumUser={isPremiumUser}
            bookmarks={bookmarks}
            uploadedFiles={uploadedFiles.filter((f) => f.section === 'study-materials')}
            initialQuery={searchSeed}
            onToggleBookmark={handleToggleBookmark}
            onOpenNote={(n) => void handleOpenNote(n)}
            onSaveOffline={handleSaveNoteOffline}
            onUpgrade={() => navigate('premium-purchase')}
            onBack={() => {
              setSearchSeed('');
              navigate('home');
            }}
          />
        )}

        {screen === 'premium-notes' && (
          <NotesLibraryScreen
            mode="premium"
            semesters={semesters}
            notes={notes}
            isPremiumUser={isPremiumUser}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onOpenNote={(n) => void handleOpenNote(n)}
            onSaveOffline={handleSaveNoteOffline}
            onUpgrade={() => navigate('premium-purchase')}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'vvi' && (
          <VviQuestionsScreen
            semesters={semesters}
            questions={vviQuestions}
            isPremiumUser={isPremiumUser}
            bookmarks={bookmarks}
            uploadedFiles={uploadedFiles.filter((f) => f.section === 'important-questions')}
            onToggleBookmark={handleToggleBookmark}
            onUpgrade={() => navigate('premium-purchase')}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'pyq' && (
          <PyqLibraryScreen
            semesters={semesters}
            papers={pyqPapers}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onOpenPaper={handleOpenPaper}
            onSavePaperOffline={handleSavePaperOffline}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'pdf-viewer' && viewerDoc && (
          <PdfReaderScreen
            doc={viewerDoc}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onSaveOffline={(d) => {
              const next = offlineStore.saveDownload({
                id: `${d.itemType}:${d.id}`,
                itemType: d.itemType,
                title: d.title,
                subtitle: d.subtitle,
                semesterId: d.semesterId,
                content: d.body,
                sizeLabel: d.sizeLabel,
              });
              setDownloads(next);
              showToast('Saved for offline reading & downloaded.');
            }}
            onBack={() => navigate(previousScreen === 'pdf-viewer' ? 'home' : previousScreen)}
            onToast={showToast}
          />
        )}

        {(screen === 'quiz-dashboard' || screen === 'mock-test') && (
          <QuizDashboardScreen
            quizzes={quizzes}
            attempts={attempts}
            filterType={screen === 'mock-test' ? 'mock' : 'all'}
            onStartQuiz={(q) => {
              setActiveQuiz(q);
              navigate('quiz-play');
            }}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'quiz-play' && activeQuiz && (
          <QuizPlayScreen
            quiz={activeQuiz}
            student={student}
            onComplete={(att, qz) => {
              setLastAttempt(att);
              setActiveQuiz(qz);
              setAttempts(offlineStore.pushLocalAttempt(att));
              setStreakDays(offlineStore.bumpStreak());
              navigate('quiz-result');
            }}
            onCancel={() => navigate('quiz-dashboard')}
          />
        )}

        {screen === 'quiz-result' && lastAttempt && activeQuiz && (
          <QuizResultScreen
            attempt={lastAttempt}
            quiz={activeQuiz}
            onRetake={() => navigate('quiz-play')}
            onDone={() => navigate('quiz-dashboard')}
          />
        )}

        {screen === 'flashcards' && (
          <FlashcardsScreen flashcards={flashcards} onBack={() => navigate('home')} />
        )}

        {screen === 'diagrams' && (
          <AnatomyLabScreen
            isPremiumUser={isPremiumUser}
            overrides={anatomyOverrides}
            customQuizQuestions={anatomyQuizQuestions}
            onUpgrade={() => navigate('premium-purchase')}
            onToast={showToast}
            onBack={() => navigate('home')}
            initialTab="library"
          />
        )}

        {screen === 'anatomy-3d' && (
          <AnatomyLabScreen
            isPremiumUser={isPremiumUser}
            overrides={anatomyOverrides}
            customQuizQuestions={anatomyQuizQuestions}
            onUpgrade={() => navigate('premium-purchase')}
            onToast={showToast}
            onBack={() => navigate('home')}
            initialTab="models"
          />
        )}

        {screen === 'image-studio' && (
          <ImageStudioScreen
            onBack={() => navigate('home')}
            onToast={showToast}
          />
        )}

        {screen === 'handwritten-notes' && (
          <HandwrittenNotesScreen
            bookmarks={bookmarks}
            uploadedFiles={uploadedFiles.filter((f) => f.section === 'handwritten-notes')}
            onToggleBookmark={handleToggleBookmark}
            onSaveOffline={(payload) => {
              const next = offlineStore.saveDownload(payload);
              setDownloads(next);
              showToast('Handwritten note saved offline.');
            }}
            onToast={showToast}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'study-tips' && (
          <StudyTipsScreen
            uploadedFiles={uploadedFiles.filter((f) => f.section === 'study-tips')}
            onBack={() => navigate('home')}
            onToast={showToast}
          />
        )}

        {screen === 'books' && (
          <UploadedFilesLibraryScreen
            heading="B.Sc. Nursing Books & Manuals"
            description="Reference books, procedure manuals, and textbook PDFs uploaded by Admin for quick mobile reading and offline download."
            files={uploadedFiles.filter((f) => f.section === 'books')}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'other-files' && (
          <UploadedFilesLibraryScreen
            heading="Other Study Resources"
            description="Syllabus copies, circulars, timetables, and extra documents uploaded by Admin."
            files={uploadedFiles.filter((f) => f.section === 'other')}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'mind-maps' && (
          <MindMapsScreen
            mindMaps={mindMaps}
            isPremiumUser={isPremiumUser}
            onUpgrade={() => navigate('premium-purchase')}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'doubts' && (
          <DoubtsScreen
            student={student}
            semesters={semesters}
            doubts={doubts}
            onDoubtAdded={(d) => {
              setDoubts((prev) => [d, ...prev]);
              showToast('Your doubt has been submitted.');
            }}
            onRequireLogin={() => navigate('login')}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'notifications' && (
          <NotificationsScreen notifications={notifications} onBack={() => navigate('home')} />
        )}

        {screen === 'bookmarks' && (
          <BookmarksScreen
            bookmarks={bookmarks}
            onRemove={handleToggleBookmark}
            onOpenBookmark={(bm) => {
              if (bm.itemType === 'note') {
                if (bm.itemId.startsWith('hw-')) {
                  navigate('handwritten-notes');
                  return;
                }
                const found = notes.find((n) => n.id === bm.itemId);
                if (found) void handleOpenNote(found);
              } else if (bm.itemType === 'pyq') {
                const found = pyqPapers.find((p) => p.id === bm.itemId);
                if (found) handleOpenPaper(found);
              } else if (bm.itemType === 'vvi') {
                navigate('vvi');
              }
            }}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'downloads' && (
          <DownloadsScreen
            downloads={downloads}
            onOpenDownload={(item) => {
              setViewerDoc({
                id: item.id,
                itemType: item.itemType,
                title: item.title,
                subtitle: `${item.subtitle} · Offline Copy`,
                semesterId: item.semesterId,
                body: item.content,
                sizeLabel: item.sizeLabel,
              });
              navigate('pdf-viewer');
            }}
            onRemove={(id) => {
              setDownloads(offlineStore.removeDownload(id));
              showToast('Offline copy deleted.');
            }}
            onBack={() => navigate('profile')}
          />
        )}

        {screen === 'privacy' && (
          <PrivacyPolicyScreen onBack={() => navigate(previousScreen === 'privacy' ? 'home' : previousScreen)} />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            student={student}
            semesters={semesters}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            bookmarkCount={bookmarks.length}
            downloadCount={downloads.length}
            attempts={attempts}
            transactions={transactions}
            onStudentUpdated={(updated) => {
              setStudent(updated);
              setSelectedSemesterId(updated.semesterId);
            }}
            onLogout={() => {
              setStudentToken('');
              setStudent(null);
              setTransactions([]);
              showToast('Signed out.');
              navigate('welcome');
            }}
            onDeleted={() => {
              setStudentToken('');
              setStudent(null);
              setTransactions([]);
              showToast('Account deleted permanently.');
              navigate('welcome');
            }}
            onNavigate={navigate}
            onToast={showToast}
          />
        )}

        {screen === 'premium-purchase' && (
          <PremiumPurchaseScreen
            settings={settings}
            student={student}
            razorpayConfigured={razorpayConfigured}
            onRequireLogin={() => navigate('login')}
            onPaymentCompleted={(tx, updatedStudent) => {
              setLastTransaction(tx);
              setTransactions((prev) => [tx, ...prev.filter((t) => t.id !== tx.id)]);
              if (updatedStudent) {
                setStudent(updatedStudent);
                void loadBootstrap();
              }
              navigate('payment-status');
            }}
            onBack={() => navigate('home')}
          />
        )}

        {screen === 'payment-status' && lastTransaction && (
          <PaymentStatusScreen
            transaction={lastTransaction}
            onOpenPremium={() => navigate('premium-notes')}
            onRetry={() => navigate('premium-purchase')}
            onHome={() => navigate('home')}
          />
        )}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden md:block border-t border-[#D6E6F9]/80 dark:border-[#1A3457] py-5 px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span>
            © {new Date().getFullYear()} {settings.appName} · Founded by {settings.founder}
          </span>
          <div className="flex items-center gap-5">
            <button onClick={handleToggleTheme} className="hover:text-[#1565C0] dark:hover:text-[#42A5F5]">
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button onClick={() => navigate('privacy')} className="hover:text-[#1565C0] dark:hover:text-[#42A5F5]">
              Privacy & Terms
            </button>
            <button onClick={() => navigate('admin-login')} className="hover:text-[#1565C0] dark:hover:text-[#42A5F5]">
              Admin Panel
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Rounded Bottom Navigation Bar (Inspired by Reference Active Pill) */}
      <nav
        aria-label="Primary mobile navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-40 rounded-3xl bg-white/95 dark:bg-[#0D1F38]/95 backdrop-blur-md border border-[#D6E6F9] dark:border-[#1E3A5F] shadow-2xl shadow-black/40 pb-safe px-2 py-2"
      >
        <div className="grid grid-cols-5 items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.match.includes(screen);
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.target)}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-2xl transition-all duration-200 ${
                  active
                    ? 'bg-[#1565C0] text-white blue-active-glow'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#1565C0] dark:hover:text-[#42A5F5]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-semibold tracking-tight mt-0.5 whitespace-nowrap">
                  {item.id === 'study' ? 'Study' : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Non-intrusive Toast */}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#0D2B52] border border-[#1565C0]/60 text-white px-4 py-2.5 text-xs font-semibold blue-card-glow whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}
