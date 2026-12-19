import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  FileText,
  Lock,
  Search,
} from 'lucide-react';
import type {
  AppScreen,
  BookmarkEntry,
  PyqPaper,
  Semester,
  StudyNote,
  Subject,
  UploadedFileItem,
  VviQuestion,
} from '../shared/types.ts';
import { UploadedFilesList } from './UploadedFilesSection.tsx';

export function SemestersScreen({
  semesters,
  onSelectSemester,
  onBack,
}: {
  semesters: Semester[];
  onSelectSemester: (semesterId: number) => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
          >
            <ChevronLeft className="w-4 h-4" />
            Home
          </button>
          <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
            B.Sc. Nursing Semesters
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configurable INC-aligned curriculum across all eight semesters. Sample syllabus is Admin-editable.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {semesters.map((sem) => (
          <button
            key={sem.id}
            onClick={() => onSelectSemester(sem.id)}
            className="text-left rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 blue-soft-hover flex flex-col justify-between min-h-[164px]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-bold text-[#1565C0] dark:text-[#42A5F5] tabular-nums">
                  0{sem.id}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
              <h2 className="mt-2 font-display text-base font-bold text-[#0D2B52] dark:text-white">
                {sem.name}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                {sem.tagline}
              </p>
            </div>
            <p className="mt-4 pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {sem.subjects.length} {sem.subjects.length === 1 ? 'subject' : 'subjects'}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SubjectsScreen({
  semester,
  onSelectSubject,
  onBack,
}: {
  semester: Semester;
  onSelectSubject: (subject: Subject) => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
        >
          <ChevronLeft className="w-4 h-4" />
          All Semesters
        </button>
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          {semester.name}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {semester.universityNote}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {semester.subjects.map((sub) => (
          <button
            key={sub.id}
            onClick={() => onSelectSubject(sub)}
            className="text-left rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 blue-soft-hover"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {sub.code} · {sub.credits}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#0D2B52] dark:text-white">
                  {sub.name}
                </h2>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0 mt-1" />
            </div>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed line-clamp-2">
              {sub.introduction}
            </p>
            <p className="mt-4 pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {sub.chapters.length} {sub.chapters.length === 1 ? 'chapter' : 'chapters'} · Notes, VVI, MCQs & PYQs
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChaptersScreen({
  semester,
  subject,
  notes,
  vviQuestions,
  pyqPapers,
  onOpenNote,
  onNavigate,
  onBack,
}: {
  semester: Semester;
  subject: Subject;
  notes: StudyNote[];
  vviQuestions: VviQuestion[];
  pyqPapers: PyqPaper[];
  onOpenNote: (note: StudyNote) => void;
  onNavigate: (screen: AppScreen) => void;
  onBack: () => void;
}) {
  const subjectNotes = notes.filter((n) => n.subjectId === subject.id);
  const subjectVvi = vviQuestions.filter((q) => q.subjectId === subject.id);
  const subjectPyq = pyqPapers.filter((p) => p.subjectId === subject.id);

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
        >
          <ChevronLeft className="w-4 h-4" />
          {semester.name} Subjects
        </button>
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
          {semester.name} · {subject.code} · {subject.credits}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          {subject.name}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed max-w-3xl">
          {subject.introduction}
        </p>
      </div>

      {/* Quick Subject Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => onNavigate('free-notes')}
          className="rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-4 py-3 text-left blue-soft-hover"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Study Notes</div>
          <div className="font-display text-lg font-bold text-[#0D2B52] dark:text-white tabular-nums">
            {subjectNotes.length}
          </div>
        </button>
        <button
          onClick={() => onNavigate('vvi')}
          className="rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-4 py-3 text-left blue-soft-hover"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">VVI Questions</div>
          <div className="font-display text-lg font-bold text-[#0D2B52] dark:text-white tabular-nums">
            {subjectVvi.length}
          </div>
        </button>
        <button
          onClick={() => onNavigate('pyq')}
          className="rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-4 py-3 text-left blue-soft-hover"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Related PYQs</div>
          <div className="font-display text-lg font-bold text-[#0D2B52] dark:text-white tabular-nums">
            {subjectPyq.length}
          </div>
        </button>
        <button
          onClick={() => onNavigate('quiz-dashboard')}
          className="rounded-xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-4 py-3 text-left blue-soft-hover"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Practice MCQs</div>
          <div className="font-display text-lg font-bold text-[#1565C0] dark:text-[#42A5F5]">
            Open
          </div>
        </button>
      </div>

      {/* Chapters */}
      <section>
        <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white mb-3">
          Chapter List
        </h2>
        <div className="space-y-3">
          {subject.chapters.map((ch, idx) => {
            const chapterNotes = subjectNotes.filter((n) => n.chapterId === ch.id);
            return (
              <div
                key={ch.id}
                className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#1565C0] dark:text-[#42A5F5]">
                      Chapter {idx + 1} · {ch.durationMinutes} min study
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#0D2B52] dark:text-white">
                      {ch.title}
                    </h3>
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
                  {ch.summary}
                </p>
                <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                  Topics: {ch.topics.join(' · ')}
                </p>
                {chapterNotes.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] flex flex-wrap gap-2">
                    {chapterNotes.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => onOpenNote(n)}
                        className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EAF3FF] dark:bg-[#0D2B52] text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5] hover:bg-[#1565C0]/20 dark:hover:bg-[#31161C] transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {n.isPremium ? `Premium: ${n.title}` : n.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function NotesLibraryScreen({
  mode,
  semesters,
  notes,
  isPremiumUser,
  bookmarks,
  uploadedFiles = [],
  initialQuery = '',
  onToggleBookmark,
  onOpenNote,
  onSaveOffline,
  onUpgrade,
  onBack,
}: {
  mode: 'free' | 'premium';
  semesters: Semester[];
  notes: StudyNote[];
  isPremiumUser: boolean;
  bookmarks: BookmarkEntry[];
  uploadedFiles?: UploadedFileItem[];
  initialQuery?: string;
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onOpenNote: (note: StudyNote) => void;
  onSaveOffline: (note: StudyNote) => void;
  onUpgrade: () => void;
  onBack: () => void;
}) {
  const [semFilter, setSemFilter] = useState<number>(0);
  const [query, setQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'PDF' | 'Text'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (mode === 'free' && n.isPremium) return false;
      if (mode === 'premium' && !n.isPremium) return false;
      if (semFilter !== 0 && n.semesterId !== semFilter) return false;
      if (typeFilter !== 'ALL' && n.noteType !== typeFilter) return false;
      if (q && !`${n.title} ${n.summary} ${n.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [notes, mode, semFilter, query, typeFilter]);

  return (
    <div className="space-y-6 pb-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#1565C0] mb-1 min-h-[36px]"
          >
            <ChevronLeft className="w-4 h-4" />
            Home
          </button>
          <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white flex items-center gap-2">
            {mode === 'premium' && <Crown className="w-6 h-6 text-[#42A5F5]" />}
            {mode === 'premium' ? 'Premium Notes & Revision Packs' : 'Free Notes Library'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'premium'
              ? 'Handwritten notes, exam strategy, answer writing templates, and high-yield quick revision PDFs.'
              : 'Read chapter-wise study notes online or save copies for offline reading across all 8 semesters.'}
          </p>
        </div>

        {mode === 'premium' && !isPremiumUser && (
          <button
            onClick={onUpgrade}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            Unlock Premium Membership
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by chapter, topic, or category…"
            className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] pl-10 pr-3.5 text-sm text-[#0D2B52] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
          />
        </div>
        <select
          value={semFilter}
          onChange={(e) => setSemFilter(Number(e.target.value))}
          className="md:col-span-3 min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white dark:bg-[#0D1F38] px-3.5 text-sm text-[#0D2B52] dark:text-slate-100"
        >
          <option value={0}>All Semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <div className="md:col-span-3 flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#132B4C]/80">
          {(['ALL', 'PDF', 'Text'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`flex-1 min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                typeFilter === t
                  ? 'bg-white dark:bg-[#0D1F38] text-[#0D2B52] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-blue-100/90'
              }`}
            >
              {t === 'ALL' ? 'All' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Note List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-10 text-center">
          <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#0D2B52] dark:text-white">No notes match your filters.</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Try clearing the search query or selecting All Semesters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((note) => {
            const locked = note.isPremium && !isPremiumUser;
            const bmKey = `note:${note.id}`;
            const isSaved = bookmarks.some((b) => b.key === bmKey);
            return (
              <article
                key={note.id}
                className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Semester {note.semesterId} · {note.category} · {note.noteType}
                      {note.isSample ? ' · Sample' : ''}
                    </p>
                    <button
                      onClick={() =>
                        onToggleBookmark({
                          key: bmKey,
                          itemType: 'note',
                          itemId: note.id,
                          title: note.title,
                          subtitle: `${note.category} · Sem ${note.semesterId}`,
                          semesterId: note.semesterId,
                        })
                      }
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark note'}
                      className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center transition-colors ${
                        isSaved
                          ? 'text-[#1565C0] bg-[#EAF3FF] dark:bg-[#0D2B52] dark:text-[#42A5F5]'
                          : 'text-slate-400 hover:text-[#1565C0]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <h2 className="mt-1.5 font-display text-base font-bold text-[#0D2B52] dark:text-white leading-snug">
                    {note.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed line-clamp-2">
                    {note.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {note.readMinutes} min read · {note.sizeLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    {!locked && (
                      <button
                        onClick={() => onSaveOffline(note)}
                        className="min-h-[40px] px-3 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-medium text-[#0D2B52] dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-[#132B4C] inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Save
                      </button>
                    )}
                    <button
                      onClick={() => (locked ? onUpgrade() : onOpenNote(note))}
                      className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                        locked
                          ? 'bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow'
                          : 'bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow'
                      }`}
                    >
                      {locked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Unlock
                        </>
                      ) : (
                        'Read Now'
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {mode === 'free' && (
        <UploadedFilesList
          files={uploadedFiles}
          title="Uploaded Study Materials"
          subtitle="PDF, DOC, DOCX, and reference image handouts uploaded by Admin."
        />
      )}
    </div>
  );
}
