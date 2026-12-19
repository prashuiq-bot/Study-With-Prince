import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  ChevronRight,
  Crown,
  FileQuestion,
  FileText,
  Flame,
  FolderOpen,
  GitBranch,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  PenTool,
  Search,
  Sparkles,
  Stethoscope,
  Timer,
  Wand2,
} from 'lucide-react';
import type { RecentNoteEntry } from '../lib/offlineStore.ts';
import type {
  AppScreen,
  AppSettings,
  NotificationItem,
  QuizAttempt,
  Semester,
  StudentProfile,
  StudyNote,
  UploadedFileItem,
} from '../shared/types.ts';
import { SafeImage } from './BrandMark.tsx';
import { DEFAULT_PROFILE_PHOTO } from './ProfileAndPremium.tsx';

interface HomeDashboardProps {
  settings: AppSettings;
  student: StudentProfile | null;
  selectedSemesterId: number;
  onSelectSemester: (id: number) => void;
  semesters: Semester[];
  notes: StudyNote[];
  notifications: NotificationItem[];
  recentNotes: RecentNoteEntry[];
  attempts: QuizAttempt[];
  streakDays: number;
  uploadedFiles?: UploadedFileItem[];
  onNavigate: (screen: AppScreen) => void;
  onOpenNote: (note: StudyNote) => void;
  onGlobalSearch: (query: string) => void;
}

export function HomeDashboard({
  settings,
  student,
  selectedSemesterId,
  onSelectSemester,
  semesters,
  notes,
  notifications,
  recentNotes,
  attempts,
  streakDays,
  uploadedFiles = [],
  onNavigate,
  onOpenNote,
  onGlobalSearch,
}: HomeDashboardProps) {
  const [searchInput, setSearchInput] = useState('');

  const greetingName = student ? student.fullName : 'Nursing Student';
  const currentSemester = semesters.find((s) => s.id === selectedSemesterId) || semesters[0];
  const latestNotice = notifications[0];

  const recentAddedNotes = useMemo(() => {
    const semMatches = notes.filter((n) => n.semesterId === selectedSemesterId);
    return (semMatches.length > 0 ? semMatches : notes).slice(0, 4);
  }, [notes, selectedSemesterId]);

  const avgQuizPct = useMemo(() => {
    if (attempts.length === 0) return 0;
    return Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length);
  }, [attempts]);

  const quickAccessItems: Array<{
    key: keyof AppSettings['homeSections'];
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    screen: AppScreen;
    highlight?: boolean;
  }> = [
    { key: 'vvi', label: 'VVI Bank', icon: HelpCircle, screen: 'vvi' },
    { key: 'pyq', label: 'PYQ Papers', icon: FileQuestion, screen: 'pyq' },
    { key: 'freeNotes', label: 'Free Notes', icon: BookOpen, screen: 'free-notes' },
    { key: 'premiumNotes', label: 'Premium', icon: Crown, screen: 'premium-notes', highlight: true },
  ];

  const secondaryModules: Array<{
    key: keyof AppSettings['homeSections'];
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    screen: AppScreen;
  }> = [
    { key: 'quizzes', title: 'Online Quiz', subtitle: 'Daily & subject MCQs', icon: Sparkles, screen: 'quiz-dashboard' },
    { key: 'mockTests', title: 'Mock Tests', subtitle: 'Timed exam simulator', icon: Timer, screen: 'mock-test' },
    { key: 'mindMaps', title: 'Mind Maps', subtitle: 'Visual topic review', icon: GitBranch, screen: 'mind-maps' },
    { key: 'diagrams', title: '3D Anatomy', subtitle: '20 models · 360° lab', icon: ImageIcon, screen: 'anatomy-3d' },
    { key: 'flashcards', title: 'Flashcards', subtitle: 'Normal values & terms', icon: Layers, screen: 'flashcards' },
    { key: 'doubts', title: 'Ask Doubt', subtitle: 'Reply from Prince', icon: MessageSquare, screen: 'doubts' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onGlobalSearch(searchInput.trim());
    }
  };

  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good Morning,' : hour < 17 ? 'Good Afternoon,' : 'Good Evening,';

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      {/* Top Split inspired by Reference Screen 1 + Screen 2 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Avatar Greeting + Dim Blue Featured Highlight Card + Study Overview */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Greeting Row (Reference Screen 1) */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                onClick={() => onNavigate('profile')}
                className="w-12 h-12 rounded-full overflow-hidden bg-[#FAF8F4] border-2 border-[#1565C0]/45 flex items-center justify-center shrink-0 hover:scale-105 transition-transform p-0.5 shadow-sm"
                aria-label="Open student profile"
              >
                <img
                  src={student?.photoUrl || DEFAULT_PROFILE_PHOTO}
                  alt={student?.fullName || 'Student profile'}
                  className="w-full h-full object-contain rounded-full"
                />
              </button>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">{timeGreeting}</p>
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0D2B52] dark:text-white truncate">
                  {greetingName}
                </h1>
              </div>
            </div>
            <button
              onClick={() => onNavigate('notifications')}
              className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/60 flex items-center justify-center transition-colors shrink-0"
              aria-label="Open notifications"
            >
              <Bell className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5]" />
            </button>
          </div>

          {/* Signature Featured Highlight Card (Dim Blue Soft Glow) */}
          <div className="rounded-3xl blue-hero-surface border border-[#1565C0]/45 p-6 text-white relative overflow-hidden">
            <Stethoscope
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 -bottom-4 w-36 h-36 text-[#1565C0]/28 rotate-[-14deg]"
            />
            <div className="relative z-10 flex items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#90CAF9]">
                  <Calendar className="w-3.5 h-3.5" />
                  Active Study Focus
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-[26px] font-bold tracking-tight">
                  {currentSemester?.name || 'Semester 1'}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-blue-100/90 max-w-xs leading-snug">
                  {currentSemester?.tagline || 'Core subjects, VVI bank & revision notes'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('subjects')}
                aria-label="Open active semester subjects"
                className="w-11 h-11 rounded-full bg-white text-[#0D2B52] hover:bg-[#EAF3FF] flex items-center justify-center shrink-0 transition-all hover:scale-105"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Study Overview — 3-Column Metrics (Inspired by Reference "Health Overview") */}
          <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5">
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                Study Overview
              </h2>
              <button
                onClick={() => onNavigate('semesters')}
                className="text-xs font-medium text-[#1565C0] dark:text-[#42A5F5] hover:underline"
              >
                {currentSemester?.name}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-[#F4F8FE] dark:bg-[#132B4C] border border-[#D6E6F9]/70 dark:border-[#1E3A5F] p-3.5">
                <Flame className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
                <div className="font-display text-xl font-bold text-[#0D2B52] dark:text-white tabular-nums">
                  {streakDays}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  day streak
                </div>
              </div>
              <div className="rounded-2xl bg-[#F4F8FE] dark:bg-[#132B4C] border border-[#D6E6F9]/70 dark:border-[#1E3A5F] p-3.5">
                <BookOpen className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
                <div className="font-display text-xl font-bold text-[#0D2B52] dark:text-white tabular-nums">
                  {recentNotes.length}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  notes read
                </div>
              </div>
              <div className="rounded-2xl bg-[#F4F8FE] dark:bg-[#132B4C] border border-[#D6E6F9]/70 dark:border-[#1E3A5F] p-3.5">
                <Sparkles className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
                <div className="font-display text-xl font-bold text-[#0D2B52] dark:text-white tabular-nums">
                  {attempts.length > 0 ? `${avgQuizPct}%` : '—'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  quiz avg
                </div>
              </div>
            </div>
          </div>

          {/* Quick Access — 4-Column Tile Row (Inspired by Reference Screen 1) */}
          <div>
            <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white mb-3">
              Quick Access
            </h2>
            <div className="grid grid-cols-4 gap-2.5">
              {quickAccessItems
                .filter((q) => settings.homeSections[q.key])
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => onNavigate(item.screen)}
                      className={`blue-soft-hover rounded-2xl p-3 flex flex-col items-center justify-center gap-2 min-h-[86px] border ${
                        item.highlight
                          ? 'bg-[#0D2B52] border-[#1565C0]/55 text-[#EAF3FF]'
                          : 'bg-white dark:bg-[#0D1F38] border-[#D6E6F9] dark:border-[#1E3A5F] text-[#0D2B52] dark:text-zinc-200'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          item.highlight
                            ? 'bg-[#1565C0] text-white'
                            : 'bg-[#1565C0]/12 dark:bg-[#132B4C] text-[#1565C0] dark:text-[#42A5F5]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-medium text-center leading-tight whitespace-nowrap">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right Column: Discovery Showcase (Inspired by Reference Screen 2) */}
        <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] overflow-hidden flex flex-col">
          {/* Dim Blue search header */}
          <div className="blue-hero-surface p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">
              Find the Right Study Material
            </h2>
            <form onSubmit={handleSearch} className="mt-4 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#1565C0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search notes, VVI questions, PYQs…"
                  className="w-full min-h-[46px] rounded-2xl bg-white/95 border border-white/60 pl-10 pr-3.5 text-sm text-[#0D2B52] placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#4F94DC]"
                />
              </div>
              <button
                type="submit"
                className="min-h-[46px] px-4 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold shrink-0 transition-colors"
              >
                Search
              </button>
            </form>
          </div>

          {/* Asymmetric Featured Visual Grid (1 wide + 2 side-by-side) */}
          <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
            <button
              onClick={() => onNavigate('premium-notes')}
              className="group relative w-full h-44 sm:h-48 rounded-2xl overflow-hidden border border-[#D6E6F9] dark:border-[#1E3A5F] text-left blue-soft-hover"
            >
              <SafeImage
                src="/src/assets/images/premium_notes_showcase_1797686561275.jpg"
                alt="Handwritten B.Sc. Nursing revision notes and mind maps"
                fallbackTitle="Premium Notes & Revision"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/92 via-[#0D2B52]/45 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-3.5 flex items-end justify-between gap-3 text-white">
                <div>
                  <p className="font-display text-base font-bold leading-snug">
                    Handwritten & Revision Notes
                  </p>
                  <p className="text-xs text-blue-100/90">
                    Exam strategy, mind maps, expected VVI packs
                  </p>
                </div>
                <span className="w-9 h-9 rounded-full bg-white text-[#0D2B52] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onNavigate('anatomy-3d')}
                className="group relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-[#D6E6F9] dark:border-[#1E3A5F] text-left blue-soft-hover"
              >
                <SafeImage
                  src="/src/assets/images/diagram_human_heart_1797686562629.jpg"
                  alt="3D Human Anatomy Lab for B.Sc. Nursing"
                  fallbackTitle="3D Anatomy Lab"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/92 via-[#0D2B52]/35 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3 flex items-end justify-between gap-2 text-white">
                  <span className="font-display text-sm font-bold leading-tight">
                    3D Anatomy Lab
                  </span>
                  <span className="w-8 h-8 rounded-full bg-white text-[#0D2B52] flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>

              <button
                onClick={() => onNavigate('pyq')}
                className="group relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-[#D6E6F9] dark:border-[#1E3A5F] text-left blue-soft-hover"
              >
                <SafeImage
                  src="/src/assets/images/hero_nursing_study_1797686563247.jpg"
                  alt="PYQ and VVI question bank for nursing students"
                  fallbackTitle="PYQ & VVI Bank"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/92 via-[#0D2B52]/35 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3 flex items-end justify-between gap-2 text-white">
                  <span className="font-display text-sm font-bold leading-tight">
                    PYQ & VVI Papers
                  </span>
                  <span className="w-8 h-8 rounded-full bg-white text-[#0D2B52] flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </div>

            {/* Support Banner matching Reference "Talk to a Specialist" */}
            <button
              onClick={() => onNavigate('doubts')}
              className="w-full rounded-2xl bg-[#F4F8FE] dark:bg-[#132B4C] border border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/55 p-3.5 flex items-center justify-between gap-3 text-left transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#1565C0]/15 text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#0D2B52] dark:text-white">
                    Ask Your Doubt to Prince
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Submit nursing questions or diagram photos anytime
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* Subtle Announcement Row */}
      {settings.announcementBanner && (
        <button
          onClick={() => onNavigate('notifications')}
          className="w-full text-left rounded-2xl bg-[#0D2B52]/90 border border-[#1565C0]/40 px-4 py-3.5 flex items-center justify-between gap-4 hover:border-[#1565C0] transition-colors"
        >
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[#42A5F5]">Announcement</span>
            <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
            <span className="text-xs sm:text-sm text-[#F4F4F6]">
              {latestNotice ? latestNotice.title : settings.announcementBanner}
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#42A5F5] shrink-0" />
        </button>
      )}

      {/* Semester Selection Strip with Soft Blue Active Glow */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
            Select Semester
          </h2>
          <button
            onClick={() => onNavigate('semesters')}
            className="text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5] hover:underline min-h-[36px]"
          >
            All 8 Semesters
          </button>
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {semesters.map((sem) => {
            const active = sem.id === selectedSemesterId;
            return (
              <button
                key={sem.id}
                onClick={() => onSelectSemester(sem.id)}
                className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                  active
                    ? 'bg-[#1565C0] text-white blue-active-glow border border-[#0D47A1]'
                    : 'bg-white dark:bg-[#0D1F38] text-slate-700 dark:text-blue-100/90 border border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/55'
                }`}
              >
                {sem.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Secondary Learning Tools Grid */}
      <section>
        <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white mb-3">
          Interactive Practice Tools
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {secondaryModules
            .filter((m) => settings.homeSections[m.key])
            .map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.key}
                  onClick={() => onNavigate(mod.screen)}
                  className="blue-soft-hover text-left rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 min-h-[104px] flex flex-col justify-between"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#EAF3FF] dark:bg-[#0D2B52] text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="mt-3">
                    <div className="font-display text-sm font-semibold text-[#0D2B52] dark:text-white">
                      {mod.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {mod.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
        </div>

        {/* Dedicated Handwritten Notes & Study Tips Feature Row */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            onClick={() => onNavigate('handwritten-notes')}
            className="blue-soft-hover rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 sm:p-5 flex items-center justify-between gap-4 text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center shrink-0">
                <PenTool className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white leading-tight">
                  Handwritten Notes
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                  Ruled B.Sc. Nursing notes, interactive diagrams, flowcharts &amp; downloadable PDFs
                </p>
              </div>
            </div>
            <span className="w-9 h-9 rounded-full bg-[#1565C0] text-white flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          <button
            onClick={() => onNavigate('study-tips')}
            className="blue-soft-hover rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 sm:p-5 flex items-center justify-between gap-4 text-left"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white leading-tight">
                  Study Tips &amp; Exam Guide
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                  Active recall, mnemonics bank, time planner &amp; 7-day revision checklist
                </p>
              </div>
            </div>
            <span className="w-9 h-9 rounded-full bg-[#1565C0] text-white flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Dedicated Books & Other Resources Row (Admin Uploaded Files) */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            onClick={() => onNavigate('books')}
            className="blue-soft-hover rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-4 py-3.5 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#0D2B52] dark:text-white leading-tight">
                  Books &amp; Manuals
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                  {uploadedFiles.filter((f) => f.section === 'books').length} uploaded reference files
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0" />
          </button>

          <button
            onClick={() => onNavigate('other-files')}
            className="blue-soft-hover rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-4 py-3.5 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center shrink-0">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#0D2B52] dark:text-white leading-tight">
                  Other Resources
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                  {uploadedFiles.filter((f) => f.section === 'other').length} syllabus &amp; extra files
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] shrink-0" />
          </button>
        </div>

        <button
          onClick={() => onNavigate('image-studio')}
          className="mt-4 w-full rounded-2xl bg-gradient-to-r from-[#0D2B52] via-[#164B8A] to-[#1A5699] p-4 sm:p-5 flex items-center justify-between gap-4 text-left text-white border border-[#4F94DC]/35 blue-card-glow hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-white leading-tight">
                Free 2D & 3D Image Generator
              </p>
              <p className="text-xs text-blue-100/90 mt-0.5 truncate">
                Create nursing diagrams, illustrations & realistic 3D renders — free, no subscription
              </p>
            </div>
          </div>
          <span className="w-9 h-9 rounded-full bg-white text-[#0D2B52] flex items-center justify-center shrink-0">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </section>

      {/* Recently Added Notes & Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
              Recently Added Notes
            </h2>
            <button
              onClick={() => onNavigate('free-notes')}
              className="text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5] hover:underline min-h-[36px]"
            >
              View Library
            </button>
          </div>
          <div className="divide-y divide-blue-200/80 dark:divide-[#1E3A5F] rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] overflow-hidden">
            {recentAddedNotes.map((note) => (
              <button
                key={note.id}
                onClick={() => onOpenNote(note)}
                className="w-full text-left px-5 py-4 hover:bg-[#F4F8FE] dark:hover:bg-[#132B4C] transition-colors flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF3FF] dark:bg-[#0D2B52] text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0D2B52] dark:text-white line-clamp-1">
                      {note.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>Semester {note.semesterId}</span>
                      <span aria-hidden="true">·</span>
                      <span className={note.isPremium ? 'text-[#42A5F5] font-medium' : ''}>
                        {note.isPremium ? 'Premium' : 'Free'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{note.noteType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{note.readMinutes} min</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
              Daily Motivation
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {settings.dailyMotivation}
            </p>
            <div className="mt-5 pt-4 border-t border-[#D6E6F9]/80 dark:border-[#1E3A5F]">
              <h4 className="text-xs font-semibold text-slate-500 mb-2.5">Recent Activity</h4>
              {attempts.length === 0 && recentNotes.length === 0 ? (
                <p className="text-xs text-slate-500 leading-relaxed">
                  Open a note or attempt a quiz to see your study progress here.
                </p>
              ) : (
                <div className="space-y-2 text-xs">
                  {attempts.slice(0, 2).map((att) => (
                    <div key={att.id} className="flex items-center justify-between gap-2 text-slate-700 dark:text-blue-100/90">
                      <span className="truncate">{att.quizTitle}</span>
                      <span className="font-semibold text-[#42A5F5] tabular-nums shrink-0">
                        {att.percentage}%
                      </span>
                    </div>
                  ))}
                  {recentNotes.slice(0, 2).map((rn) => (
                    <div key={rn.id} className="flex items-center justify-between gap-2 text-slate-700 dark:text-blue-100/90">
                      <span className="truncate">Read: {rn.title}</span>
                      <span className="text-slate-500 shrink-0">Sem {rn.semesterId}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigate(student?.isPremium ? 'premium-notes' : 'premium-purchase')}
            className="mt-5 w-full min-h-[48px] px-4 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-sm font-semibold flex items-center justify-between transition-all"
          >
            <span>{student?.isPremium ? 'Open Premium Notes' : 'Upgrade to Premium'}</span>
            <span className="w-8 h-8 rounded-full bg-white text-[#0D2B52] flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
