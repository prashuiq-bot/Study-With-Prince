import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Download,
  Minus,
  Plus,
  Printer,
  Share2,
  Timer,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import { downloadPrintableSheet } from '../lib/offlineStore.ts';
import type { BookmarkEntry, QuizAttempt, QuizSet, StudentProfile } from '../shared/types.ts';

export interface ViewerDocument {
  id: string;
  itemType: 'note' | 'pyq';
  title: string;
  subtitle: string;
  semesterId: number;
  body: string;
  sizeLabel: string;
  isSample?: boolean;
}

export function PdfReaderScreen({
  doc,
  bookmarks,
  onToggleBookmark,
  onSaveOffline,
  onBack,
  onToast,
}: {
  doc: ViewerDocument;
  bookmarks: BookmarkEntry[];
  onToggleBookmark: (entry: Omit<BookmarkEntry, 'savedAt'>) => void;
  onSaveOffline: (doc: ViewerDocument) => void;
  onBack: () => void;
  onToast: (msg: string) => void;
}) {
  const [fontSize, setFontSize] = useState(15);
  const bmKey = `${doc.itemType}:${doc.id}`;
  const isSaved = bookmarks.some((b) => b.key === bmKey);

  const handleShare = async () => {
    const shareText = `${doc.title} — Study With Prince (${doc.subtitle})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: doc.title, text: shareText });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      onToast('Study reference copied to clipboard.');
    } catch {
      onToast('Share ready: copy title from top header.');
    }
  };

  return (
    <div className="space-y-4 pb-10 animate-fade-up">
      {/* Reader Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-3 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-sm font-medium text-[#0D2B52] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#132B4C]"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-slate-50 dark:bg-[#132B4C]">
            <button
              onClick={() => setFontSize((s) => Math.max(13, s - 1))}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-600 dark:text-zinc-200"
              aria-label="Decrease text size"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono px-1.5 text-slate-600 dark:text-blue-100/90 tabular-nums">
              {fontSize}
            </span>
            <button
              onClick={() => setFontSize((s) => Math.min(22, s + 1))}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-600 dark:text-zinc-200"
              aria-label="Increase text size"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={() =>
              onToggleBookmark({
                key: bmKey,
                itemType: doc.itemType,
                itemId: doc.id,
                title: doc.title,
                subtitle: doc.subtitle,
                semesterId: doc.semesterId,
              })
            }
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center text-[#1565C0] dark:text-[#42A5F5]"
            aria-label="Bookmark document"
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={handleShare}
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center text-slate-600 dark:text-zinc-200"
            aria-label="Share document"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => window.print()}
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center text-slate-600 dark:text-zinc-200"
            aria-label="Print as PDF"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              onSaveOffline(doc);
              downloadPrintableSheet(doc.title, `${doc.title}\n${doc.subtitle}\n\n${doc.body}`);
            }}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download Offline
          </button>
        </div>
      </div>

      {/* Paper Reading Surface */}
      <article className="max-w-4xl mx-auto rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 sm:p-10">
        <p className="text-xs font-medium text-[#1565C0] dark:text-[#42A5F5]">
          {doc.subtitle} · {doc.sizeLabel}
          {doc.isSample ? ' · Sample Content' : ''}
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0D2B52] dark:text-white leading-tight">
          {doc.title}
        </h1>
        <div className="my-6 h-px bg-slate-200 dark:bg-[#132B4C]" />
        <div
          className="text-[#0D2B52] dark:text-zinc-200 whitespace-pre-line leading-relaxed max-w-[72ch]"
          style={{ fontSize: `${fontSize}px`, lineHeight: 1.72 }}
        >
          {doc.body}
        </div>
      </article>
    </div>
  );
}

export function QuizDashboardScreen({
  quizzes,
  attempts,
  filterType = 'all',
  onStartQuiz,
  onBack,
}: {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  filterType?: 'all' | 'mock';
  onStartQuiz: (quiz: QuizSet) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<'all' | 'daily' | 'mock'>(filterType === 'mock' ? 'mock' : 'all');

  const filtered = quizzes.filter((q) => {
    if (tab === 'daily') return q.quizType === 'Daily Quiz';
    if (tab === 'mock') return q.quizType === 'Mock Examination';
    return true;
  });

  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
      : 0;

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
          <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
            {filterType === 'mock' ? 'Mock Examinations' : 'Online Quiz & Mock Tests'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Practice timed MCQs with instant results, answer explanations, and score tracking.
          </p>
        </div>

        <div className="flex items-center gap-6 rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] px-5 py-3 shrink-0">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Attempts</div>
            <div className="font-display text-xl font-bold text-[#0D2B52] dark:text-white tabular-nums">
              {attempts.length}
            </div>
          </div>
          <div className="w-px h-8 bg-slate-200 dark:bg-[#132B4C]" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Avg. Score</div>
            <div className="font-display text-xl font-bold text-[#1565C0] dark:text-[#42A5F5] tabular-nums">
              {avgScore}%
            </div>
          </div>
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#132B4C]/80">
        {([
          { id: 'all', label: 'All Tests' },
          { id: 'daily', label: 'Daily Quiz' },
          { id: 'mock', label: 'Mock Exams' },
        ] as const).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-white dark:bg-[#0D1F38] text-[#0D2B52] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-blue-100/90'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((quiz) => (
          <div
            key={quiz.id}
            className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs text-[#1565C0] dark:text-[#42A5F5] font-medium">
                {quiz.quizType} · Semester {quiz.semesterId}
                {quiz.isSample ? ' · Sample' : ''}
              </p>
              <h2 className="mt-1.5 font-display text-lg font-bold text-[#0D2B52] dark:text-white">
                {quiz.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-blue-100/90 leading-relaxed">
                {quiz.description}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {quiz.questions.length} Qs · {quiz.durationMinutes} min
              </span>
              <button
                onClick={() => onStartQuiz(quiz)}
                className="min-h-[40px] px-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-xs font-semibold"
              >
                Start Test
              </button>
            </div>
          </div>
        ))}
      </div>

      {attempts.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white mb-3">
            Score History
          </h2>
          <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] overflow-hidden divide-y divide-blue-100/80 dark:divide-[#1E3A5F]">
            {attempts.slice(0, 8).map((att) => (
              <div key={att.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <div className="font-semibold text-[#0D2B52] dark:text-white truncate">
                    {att.quizTitle}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(att.completedAt).toLocaleDateString()} · {att.score}/{att.total} correct
                  </div>
                </div>
                <span className="font-display font-bold text-[#1565C0] dark:text-[#42A5F5] tabular-nums">
                  {att.percentage}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function QuizPlayScreen({
  quiz,
  student,
  onComplete,
  onCancel,
}: {
  quiz: QuizSet;
  student: StudentProfile | null;
  onComplete: (attempt: QuizAttempt, quiz: QuizSet) => void;
  onCancel: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(() => quiz.questions.map(() => -1));
  const [secondsLeft, setSecondsLeft] = useState(quiz.durationMinutes * 60);
  const [submitting, setSubmitting] = useState(false);

  const finishQuiz = async (finalAnswers: number[]) => {
    if (submitting) return;
    setSubmitting(true);
    const elapsed = Math.max(1, quiz.durationMinutes * 60 - secondsLeft);
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (finalAnswers[i] === q.correctIndex) score += 1;
    });
    const localAttempt: QuizAttempt = {
      id: `local-${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      semesterId: quiz.semesterId,
      score,
      total: quiz.questions.length,
      percentage: Math.round((score / quiz.questions.length) * 100),
      durationSeconds: elapsed,
      answers: finalAnswers,
      completedAt: new Date().toISOString(),
    };
    if (student) {
      try {
        const res = await apiFetch<{ attempt: QuizAttempt }>('/api/quiz-attempts', {
          method: 'POST',
          auth: 'student',
          body: JSON.stringify({
            quizId: quiz.id,
            answers: finalAnswers,
            durationSeconds: elapsed,
          }),
        });
        onComplete(res.attempt, quiz);
        return;
      } catch {
        // Fallback offline attempt record
      }
    }
    onComplete(localAttempt, quiz);
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void finishQuiz(answers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = quiz.questions[index];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = Math.round(((index + 1) / quiz.questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 dark:text-blue-100/90 min-h-[44px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Exit
        </button>
        <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-[#0D2B52] dark:text-white tabular-nums">
          <Timer className="w-4 h-4 text-[#1565C0]" />
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
      </div>

      <div className="h-2 rounded-full bg-slate-200 dark:bg-[#132B4C] overflow-hidden">
        <div
          className="h-full bg-[#1565C0] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 sm:p-8">
        <p className="text-xs font-medium text-[#1565C0] dark:text-[#42A5F5] tabular-nums">
          Question {index + 1} of {quiz.questions.length} · {quiz.title}
        </p>
        <h2 className="mt-3 font-display text-lg sm:text-xl font-bold text-[#0D2B52] dark:text-white leading-snug">
          {current.question}
        </h2>

        <div className="mt-6 space-y-3">
          {current.options.map((opt, optIdx) => {
            const selected = answers[index] === optIdx;
            return (
              <button
                key={optIdx}
                onClick={() =>
                  setAnswers((prev) => {
                    const next = [...prev];
                    next[index] = optIdx;
                    return next;
                  })
                }
                className={`w-full text-left min-h-[52px] px-4 py-3 rounded-2xl border text-sm font-medium transition-colors flex items-center gap-3 ${
                  selected
                    ? 'border-[#1565C0] bg-[#EAF3FF] dark:bg-[#0D2B52] text-[#0D2B52] dark:text-white'
                    : 'border-[#D6E6F9] dark:border-[#1E3A5F] text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-[#132B4C]/60'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    selected
                      ? 'bg-[#1565C0] text-white'
                      : 'bg-slate-100 dark:bg-[#132B4C] text-slate-600 dark:text-blue-100/90'
                  }`}
                >
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className="min-h-[44px] px-5 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-sm font-semibold text-[#0D2B52] dark:text-zinc-200 disabled:opacity-40"
          >
            Previous
          </button>
          {index < quiz.questions.length - 1 ? (
            <button
              onClick={() => setIndex((i) => i + 1)}
              className="min-h-[44px] px-6 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-sm font-semibold"
            >
              Next Question
            </button>
          ) : (
            <button
              disabled={submitting}
              onClick={() => void finishQuiz(answers)}
              className="min-h-[44px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60"
            >
              {submitting ? 'Submitting…' : 'Submit Quiz'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function QuizResultScreen({
  attempt,
  quiz,
  onRetake,
  onDone,
}: {
  attempt: QuizAttempt;
  quiz: QuizSet;
  onRetake: () => void;
  onDone: () => void;
}) {
  const passed = attempt.percentage >= 50;
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10 animate-fade-up">
      <div className="rounded-3xl blue-hero-surface border border-[#1565C0]/45 text-white p-7 sm:p-8 text-center">
        <p className="text-xs font-medium text-[#90CAF9]">{quiz.title}</p>
        <div className="mt-3 font-display text-5xl font-bold tabular-nums">
          {attempt.percentage}%
        </div>
        <p className="mt-2 text-sm text-blue-100/90 tabular-nums">
          {attempt.score} out of {attempt.total} correct · {passed ? 'Strong Performance' : 'Keep Revising'}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={onRetake}
            className="min-h-[44px] px-5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold"
          >
            Retake Quiz
          </button>
          <button
            onClick={onDone}
            className="min-h-[44px] px-5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-sm font-semibold"
          >
            Back to Quizzes
          </button>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
          Answer Review & Explanations
        </h2>
        {quiz.questions.map((q, idx) => {
          const picked = attempt.answers[idx];
          const ok = picked === q.correctIndex;
          return (
            <div
              key={q.id}
              className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5"
            >
              <div className="flex items-start gap-3">
                {ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0D2B52] dark:text-white">
                    {idx + 1}. {q.question}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-blue-100/90">
                    Your answer:{' '}
                    <span className={ok ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-red-600 dark:text-red-400 font-semibold'}>
                      {picked >= 0 ? q.options[picked] : 'Not answered'}
                    </span>
                  </p>
                  {!ok && (
                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                      Correct answer: {q.options[q.correctIndex]}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
