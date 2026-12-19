import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  Download,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiFetch, getAdminToken, setAdminToken } from '../lib/api.ts';
import { ANATOMY_MODELS } from '../shared/anatomyData.ts';
import type {
  ActivityLog,
  AnatomyModelOverride,
  AppSettings,
  CustomAnatomyQuizQuestion,
  DoubtItem,
  NotificationItem,
  PaymentTransaction,
  PyqPaper,
  QuizSet,
  Semester,
  StudentProfile,
  StudyNote,
  UploadedFileItem,
  VviQuestion,
} from '../shared/types.ts';
import { AdminFilesManager } from './AdminFilesManager.tsx';
import { BrandEmblem } from './BrandMark.tsx';

interface AdminOverview {
  metrics: {
    totalStudents: number;
    activeStudents: number;
    premiumStudents: number;
    totalNotes: number;
    totalPyqs: number;
    totalVvi: number;
    totalQuizzes: number;
    totalFiles?: number;
    openDoubts: number;
    verifiedRevenueInr: number;
  };
  students: StudentProfile[];
  transactions: PaymentTransaction[];
  doubts: DoubtItem[];
  activityLogs: ActivityLog[];
  settings: AppSettings;
  semesters: Semester[];
  vviQuestions: VviQuestion[];
  pyqPapers: PyqPaper[];
  notes: StudyNote[];
  quizzes: QuizSet[];
  notifications: NotificationItem[];
  anatomyOverrides?: AnatomyModelOverride[];
  anatomyQuizQuestions?: CustomAnatomyQuizQuestion[];
  uploadedFiles?: UploadedFileItem[];
  paymentAnalytics?: {
    totalOrders: number;
    verifiedCount: number;
    pendingCount: number;
    failedCount: number;
    refundedCount: number;
    verifiedRevenueInr: number;
    revenueByPlan: Array<{ planName: string; count: number; revenueInr: number }>;
  };
}

export function AdminLoginScreen({
  onAuthenticated,
  onBack,
}: {
  onAuthenticated: () => void;
  onBack: () => void;
}) {
  const [status, setStatus] = useState<{ needsSetup: boolean; envConfigured: boolean } | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch<{ needsSetup: boolean; envConfigured: boolean }>('/api/admin/status')
      .then(setStatus)
      .catch((err) => {
        setStatus({ needsSetup: false, envConfigured: false });
        setError(err instanceof Error ? err.message : 'Unable to reach the server right now.');
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (status?.needsSetup && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = status?.needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await apiFetch<{ token: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setAdminToken(res.token);
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8FE] dark:bg-[#071426] flex items-center justify-center p-5">
      <div className="w-full max-w-md space-y-4 animate-fade-up">
        <button onClick={onBack} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 dark:text-blue-100/90 min-h-[40px]">
          <ChevronLeft className="w-4 h-4" />
          Back to App
        </button>

        <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-7 space-y-5">
          <div className="flex items-center gap-3">
            <BrandEmblem size={40} />
            <div>
              <h1 className="font-display text-xl font-bold text-[#0D2B52] dark:text-white">
                {status?.needsSetup ? 'Set Up Admin Password' : 'Admin Panel Sign In'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {status?.needsSetup
                  ? 'First-run owner claim: create a strong password (min 8 chars).'
                  : 'Authorized Study With Prince administrator access.'}
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-blue-100/90 mb-1.5">
                {status?.needsSetup ? 'New Strong Admin Password' : 'Administrator Password'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={status?.needsSetup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] pl-3.5 pr-11 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-[#1565C0] dark:hover:text-[#42A5F5] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {status?.needsSetup && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-blue-100/90 mb-1.5">
                  Confirm Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] pl-3.5 pr-11 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-[#1565C0] dark:hover:text-[#42A5F5] transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
            <button
              type="submit"
              disabled={loading || !status}
              className="w-full min-h-[46px] rounded-xl bg-[#0D2B52] hover:bg-[#1565C0] text-white text-sm font-semibold disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying…
                </>
              ) : status?.needsSetup ? (
                'Claim Admin Access & Enter'
              ) : (
                'Sign In to Admin Panel'
              )}
            </button>
          </form>

          <div className="pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#1565C0] shrink-0" />
            <span>Password is verified securely on the server with salted scrypt hashing.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

type AdminTab = 'overview' | 'files' | 'content' | 'anatomy' | 'students' | 'payments' | 'settings';

export function AdminPanel({
  onExit,
  onDataChanged,
  onToast,
}: {
  onExit: () => void;
  onDataChanged: () => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Content forms
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSem, setNoteSem] = useState(1);
  const [notePremium, setNotePremium] = useState(false);
  const [noteBody, setNoteBody] = useState('');

  const [vviTitle, setVviTitle] = useState('');
  const [vviAnswer, setVviAnswer] = useState('');
  const [vviSem, setVviSem] = useState(1);
  const [vviMarks, setVviMarks] = useState(10);

  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [studentSearch, setStudentSearch] = useState('');
  const [studentFilter, setStudentFilter] = useState<'all' | 'premium'>('all');
  const [expiryDrafts, setExpiryDrafts] = useState<Record<string, string>>({});
  const [txFilter, setTxFilter] = useState<'all' | 'verified' | 'pending' | 'failed' | 'refunded'>('all');
  const [refundConfirmId, setRefundConfirmId] = useState<string | null>(null);
  const [refundingId, setRefundingId] = useState<string | null>(null);
  const [savingPlans, setSavingPlans] = useState(false);

  // Settings drafts
  const [settingsDraft, setSettingsDraft] = useState<AppSettings | null>(null);
  const [plansDraft, setPlansDraft] = useState<AppSettings['premiumPlans']>([]);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectSem, setNewSubjectSem] = useState(1);

  // Admin password change drafts
  const [currAdminPass, setCurrAdminPass] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [confirmAdminPass, setConfirmAdminPass] = useState('');
  const [showCurrPass, setShowCurrPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [savingAdminPass, setSavingAdminPass] = useState(false);

  // 3D Anatomy manager drafts
  const [anatModelId, setAnatModelId] = useState<string>(ANATOMY_MODELS[0].id);
  const [anatGlbUrl, setAnatGlbUrl] = useState('');
  const [anatPremium, setAnatPremium] = useState(false);
  const [anatSummary, setAnatSummary] = useState('');
  const [anatNote, setAnatNote] = useState('');

  const [aqModelId, setAqModelId] = useState<string>(ANATOMY_MODELS[0].id);
  const [aqPartId, setAqPartId] = useState<string>(ANATOMY_MODELS[0].parts[0]?.id || '');
  const [aqPrompt, setAqPrompt] = useState('');
  const [aqOpt0, setAqOpt0] = useState('');
  const [aqOpt1, setAqOpt1] = useState('');
  const [aqOpt2, setAqOpt2] = useState('');
  const [aqOpt3, setAqOpt3] = useState('');
  const [aqCorrect, setAqCorrect] = useState(0);
  const [aqExplain, setAqExplain] = useState('');

  const loadOverview = async () => {
    if (!getAdminToken()) {
      onExit();
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<AdminOverview>('/api/admin/overview', { auth: 'admin' });
      setData(res);
      setSettingsDraft(res.settings);
      setPlansDraft(res.settings.premiumPlans.map((p) => ({ ...p, features: [...p.features] })));
      const nextExpiries: Record<string, string> = {};
      res.students.forEach((s) => {
        if (s.premiumExpiresAt) {
          nextExpiries[s.id] = s.premiumExpiresAt.slice(0, 10);
        }
      });
      setExpiryDrafts(nextExpiries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const base = ANATOMY_MODELS.find((m) => m.id === anatModelId);
    const ov = data?.anatomyOverrides?.find((o) => o.modelId === anatModelId);
    setAnatGlbUrl(ov?.glbUrl || '');
    setAnatPremium(typeof ov?.isPremium === 'boolean' ? ov.isPremium : Boolean(base?.isPremium));
    setAnatSummary(ov?.summary || '');
    setAnatNote(ov?.customNote || '');
  }, [anatModelId, data?.anatomyOverrides]);

  const handleSaveAnatomyModel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch(`/api/admin/anatomy/models/${anatModelId}`, {
        method: 'PUT',
        auth: 'admin',
        body: JSON.stringify({
          glbUrl: anatGlbUrl,
          isPremium: anatPremium,
          summary: anatSummary,
          customNote: anatNote,
        }),
      });
      onToast('3D model configuration saved.');
      onDataChanged();
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save 3D model config.');
    }
  };

  const handleResetAnatomyModel = async () => {
    await apiFetch(`/api/admin/anatomy/models/${anatModelId}`, {
      method: 'DELETE',
      auth: 'admin',
    });
    onToast('3D model reset to default.');
    onDataChanged();
    await loadOverview();
  };

  const handleAddAnatomyQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/anatomy/quiz', {
        method: 'POST',
        auth: 'admin',
        body: JSON.stringify({
          modelId: aqModelId,
          targetPartId: aqPartId,
          prompt: aqPrompt,
          options: [aqOpt0, aqOpt1, aqOpt2, aqOpt3],
          correctIndex: aqCorrect,
          explanation: aqExplain,
        }),
      });
      setAqPrompt('');
      setAqOpt0('');
      setAqOpt1('');
      setAqOpt2('');
      setAqOpt3('');
      setAqExplain('');
      onToast('3D Anatomy Quiz question added.');
      onDataChanged();
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to add quiz question.');
    }
  };

  const handleDeleteAnatomyQuiz = async (id: string) => {
    await apiFetch(`/api/admin/anatomy/quiz/${id}`, { method: 'DELETE', auth: 'admin' });
    onToast('3D Quiz question removed.');
    onDataChanged();
    await loadOverview();
  };

  useEffect(() => {
    void loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/notes', {
        method: 'POST',
        auth: 'admin',
        body: JSON.stringify({
          title: noteTitle,
          semesterId: noteSem,
          isPremium: notePremium,
          body: noteBody,
          noteType: 'PDF',
        }),
      });
      setNoteTitle('');
      setNoteBody('');
      onToast('Study note published.');
      onDataChanged();
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to publish note.');
    }
  };

  const handleDeleteNote = async (id: string) => {
    await apiFetch(`/api/admin/notes/${id}`, { method: 'DELETE', auth: 'admin' });
    onToast('Note deleted.');
    onDataChanged();
    await loadOverview();
  };

  const handleAddVvi = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/vvi', {
        method: 'POST',
        auth: 'admin',
        body: JSON.stringify({
          title: vviTitle,
          answer: vviAnswer,
          semesterId: vviSem,
          marks: vviMarks,
          isImportant: true,
          category: 'Long Answer',
        }),
      });
      setVviTitle('');
      setVviAnswer('');
      onToast('VVI Question added.');
      onDataChanged();
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to add question.');
    }
  };

  const handleSendNotif = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/notifications', {
        method: 'POST',
        auth: 'admin',
        body: JSON.stringify({ title: notifTitle, message: notifMsg, category: 'Announcement' }),
      });
      setNotifTitle('');
      setNotifMsg('');
      onToast('Announcement sent.');
      onDataChanged();
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to send announcement.');
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    await apiFetch(`/api/admin/semesters/${newSubjectSem}/subjects`, {
      method: 'POST',
      auth: 'admin',
      body: JSON.stringify({ name: newSubjectName.trim() }),
    });
    setNewSubjectName('');
    onToast('Subject added to syllabus.');
    onDataChanged();
    await loadOverview();
  };

  const handleReplyDoubt = async (id: string) => {
    const reply = (replyDrafts[id] || '').trim();
    if (!reply) return;
    await apiFetch(`/api/admin/doubts/${id}/reply`, {
      method: 'POST',
      auth: 'admin',
      body: JSON.stringify({ reply }),
    });
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
    onToast('Doubt answered.');
    await loadOverview();
  };

  const handleUpdateStudent = async (id: string, patch: Record<string, unknown>) => {
    await apiFetch(`/api/admin/students/${id}`, {
      method: 'PATCH',
      auth: 'admin',
      body: JSON.stringify(patch),
    });
    onToast('Student updated.');
    await loadOverview();
  };

  const handleRefundTx = async (id: string) => {
    setRefundingId(id);
    try {
      await apiFetch(`/api/admin/transactions/${id}/refund`, {
        method: 'POST',
        auth: 'admin',
        body: JSON.stringify({ reason: 'Admin refund initiated' }),
      });
      setRefundConfirmId(null);
      onToast('Refund processed and membership revoked.');
      onDataChanged();
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Refund failed.');
    } finally {
      setRefundingId(null);
    }
  };

  const handleSavePlans = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPlans(true);
    try {
      await apiFetch('/api/admin/plans', {
        method: 'PUT',
        auth: 'admin',
        body: JSON.stringify({ plans: plansDraft }),
      });
      onToast('Premium plans updated across the app.');
      onDataChanged();
      await loadOverview();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save premium plans.');
    } finally {
      setSavingPlans(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      auth: 'admin',
      body: JSON.stringify({ settings: settingsDraft }),
    });
    onToast('App settings saved.');
    onDataChanged();
    await loadOverview();
  };

  const handleExportBackup = async () => {
    const res = await apiFetch<{ backup: unknown; exportedAt: string }>('/api/admin/backup', {
      auth: 'admin',
    });
    const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-with-prince-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Backup snapshot downloaded.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { backup?: unknown };
      await apiFetch('/api/admin/restore', {
        method: 'POST',
        auth: 'admin',
        body: JSON.stringify({ backup: parsed.backup || parsed }),
      });
      onToast('Backup restored successfully.');
      onDataChanged();
      await loadOverview();
    } catch {
      onToast('Invalid backup JSON file.');
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-[#F4F8FE] dark:bg-[#071426] flex items-center justify-center text-sm text-slate-500">
        Loading Admin Dashboard…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8FE] dark:bg-[#071426] text-[#0D2B52] dark:text-slate-100">
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0D1F38]/95 backdrop-blur border-b border-[#D6E6F9] dark:border-[#1E3A5F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandEmblem size={30} />
            <span className="font-display text-base font-bold whitespace-nowrap">
              Admin Panel
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => void loadOverview()}
              className="min-h-[38px] min-w-[38px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] flex items-center justify-center"
              aria-label="Refresh dashboard"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setAdminToken('');
                onExit();
              }}
              className="min-h-[38px] px-3.5 rounded-xl bg-slate-100 dark:bg-[#132B4C] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {([
            { id: 'overview', label: 'Dashboard' },
            { id: 'files', label: `Upload File (${data?.uploadedFiles?.length || 0})` },
            { id: 'content', label: 'Content & Doubts' },
            { id: 'anatomy', label: 'Anatomy 3D' },
            { id: 'students', label: 'Students' },
            { id: 'payments', label: 'Payments' },
            { id: 'settings', label: 'App Settings & Backup' },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'bg-[#1565C0] text-white'
                  : 'bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {data && tab === 'files' && (
          <AdminFilesManager
            files={data.uploadedFiles || []}
            onFilesChanged={() => {
              void loadOverview();
              onDataChanged();
            }}
            onToast={onToast}
          />
        )}

        {data && tab === 'overview' && (
          <div className="space-y-6">
            <div className="rounded-2xl blue-hero-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
              <div>
                <h2 className="font-display text-lg font-bold">Quick File Upload</h2>
                <p className="text-xs text-blue-100/90 mt-0.5">
                  Upload PDF, DOC, DOCX, or image files directly into Handwritten Notes, Study Materials, Books, Important Questions, Study Tips, or Other Sections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('files')}
                className="min-h-[44px] px-5 rounded-xl bg-white text-[#0D2B52] hover:bg-[#EAF3FF] text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0"
              >
                <Upload className="w-4 h-4" />
                Upload File
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Students', val: data.metrics.totalStudents },
                { label: 'Premium Students', val: data.metrics.premiumStudents },
                { label: 'Uploaded Files', val: data.metrics.totalFiles ?? (data.uploadedFiles?.length || 0) },
                { label: 'Total Notes', val: data.metrics.totalNotes },
                { label: 'VVI Questions', val: data.metrics.totalVvi },
                { label: 'PYQ Papers', val: data.metrics.totalPyqs },
                { label: 'Quizzes', val: data.metrics.totalQuizzes },
                { label: 'Open Doubts', val: data.metrics.openDoubts },
                { label: 'Verified Revenue', val: `₹${data.metrics.verifiedRevenueInr}` },
              ].map((m) => (
                <div key={m.label} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.label}</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums">{m.val}</p>
                </div>
              ))}
            </div>

            <section className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5">
              <h2 className="font-display text-base font-bold mb-3">Recent Activity Logs</h2>
              <div className="divide-y divide-blue-100/80 dark:divide-[#1E3A5F] text-xs">
                {data.activityLogs.slice(0, 12).map((log) => (
                  <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                    <span>
                      <strong>{log.actor}</strong> · {log.action} · {log.target}
                    </span>
                    <span className="text-slate-400 shrink-0 tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {data && tab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Add Note */}
            <form onSubmit={handleAddNote} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3">
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#1565C0]" />
                Add Free / Premium Note
              </h2>
              <input
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title"
                className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
              />
              <div className="flex gap-3">
                <select
                  value={noteSem}
                  onChange={(e) => setNoteSem(Number(e.target.value))}
                  className="min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                >
                  {data.semesters.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input type="checkbox" checked={notePremium} onChange={(e) => setNotePremium(e.target.checked)} />
                  Premium Only
                </label>
              </div>
              <textarea
                required
                rows={4}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write structured study note content…"
                className="w-full rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] p-3 text-sm"
              />
              <button type="submit" className="min-h-[42px] px-5 rounded-xl bg-[#1565C0] text-white text-xs font-semibold">
                Publish Note
              </button>
              <div className="pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] space-y-2 max-h-48 overflow-auto">
                {data.notes.map((n) => (
                  <div key={n.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate">Sem {n.semesterId} · {n.isPremium ? '[Pro] ' : ''}{n.title}</span>
                    <button type="button" onClick={() => void handleDeleteNote(n.id)} className="text-red-500 p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </form>

            {/* Add VVI Question */}
            <form onSubmit={handleAddVvi} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3">
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#1565C0]" />
                Add VVI Question
              </h2>
              <input
                required
                value={vviTitle}
                onChange={(e) => setVviTitle(e.target.value)}
                placeholder="Question text"
                className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
              />
              <div className="flex gap-3">
                <select
                  value={vviSem}
                  onChange={(e) => setVviSem(Number(e.target.value))}
                  className="min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                >
                  {data.semesters.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  value={vviMarks}
                  onChange={(e) => setVviMarks(Number(e.target.value))}
                  className="w-24 min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                />
              </div>
              <textarea
                required
                rows={4}
                value={vviAnswer}
                onChange={(e) => setVviAnswer(e.target.value)}
                placeholder="Detailed structured model answer…"
                className="w-full rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] p-3 text-sm"
              />
              <button type="submit" className="min-h-[42px] px-5 rounded-xl bg-[#1565C0] text-white text-xs font-semibold">
                Save VVI Question
              </button>
            </form>

            {/* Add Subject & Send Notification */}
            <div className="space-y-5">
              <form onSubmit={handleAddSubject} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3">
                <h2 className="font-display text-base font-bold">Add Subject to Syllabus</h2>
                <div className="flex gap-2">
                  <select
                    value={newSubjectSem}
                    onChange={(e) => setNewSubjectSem(Number(e.target.value))}
                    className="min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                  >
                    {data.semesters.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <input
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="e.g., Community Health Nursing"
                    className="flex-1 min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                  />
                </div>
                <button type="submit" className="min-h-[40px] px-4 rounded-xl bg-[#0D2B52] text-white text-xs font-semibold">
                  Add Subject
                </button>
              </form>

              <form onSubmit={handleSendNotif} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3">
                <h2 className="font-display text-base font-bold">Broadcast Announcement</h2>
                <input
                  required
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="Announcement title"
                  className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  value={notifMsg}
                  onChange={(e) => setNotifMsg(e.target.value)}
                  placeholder="Alert message for students…"
                  className="w-full rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] p-3 text-sm"
                />
                <button type="submit" className="min-h-[40px] px-4 rounded-xl bg-[#1565C0] text-white text-xs font-semibold">
                  Send Notification
                </button>
              </form>
            </div>

            {/* Reply to Doubts */}
            <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3">
              <h2 className="font-display text-base font-bold">Student Doubts ({data.doubts.length})</h2>
              <div className="space-y-3 max-h-96 overflow-auto">
                {data.doubts.map((d) => (
                  <div key={d.id} className="rounded-xl border border-[#D6E6F9] dark:border-[#1E3A5F] p-3 space-y-2 text-xs">
                    <p className="font-semibold">{d.studentName} · {d.subjectName} · {d.status}</p>
                    <p className="text-slate-600 dark:text-blue-100/90">{d.question}</p>
                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[d.id] || ''}
                        onChange={(e) => setReplyDrafts((p) => ({ ...p, [d.id]: e.target.value }))}
                        placeholder="Write reply…"
                        className="flex-1 min-h-[36px] rounded-lg border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-2.5"
                      />
                      <button
                        type="button"
                        onClick={() => void handleReplyDoubt(d.id)}
                        className="px-3 rounded-lg bg-[#1565C0] text-white font-semibold"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {data && tab === 'anatomy' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form onSubmit={handleSaveAnatomyModel} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3">
              <h2 className="font-display text-base font-bold">Manage 3D Model (GLB / Premium / Note)</h2>
              <p className="text-xs text-slate-500">
                Link licensed external <code className="text-[#42A5F5]">.glb/.gltf</code> models or override descriptions and Free/Premium access for any of the 20 built-in anatomical models.
              </p>
              <select
                value={anatModelId}
                onChange={(e) => setAnatModelId(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
              >
                {ANATOMY_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    #{String(m.number).padStart(2, '0')} · {m.name}
                  </option>
                ))}
              </select>
              <input
                value={anatGlbUrl}
                onChange={(e) => setAnatGlbUrl(e.target.value)}
                placeholder="Optional .glb / .gltf asset URL (https://… or /assets/…)"
                className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={anatPremium}
                  onChange={(e) => setAnatPremium(e.target.checked)}
                />
                Premium Membership Required
              </label>
              <input
                value={anatSummary}
                onChange={(e) => setAnatSummary(e.target.value)}
                placeholder="Optional custom model summary"
                className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
              />
              <textarea
                rows={3}
                value={anatNote}
                onChange={(e) => setAnatNote(e.target.value)}
                placeholder="Faculty clinical note displayed inside Inspector…"
                className="w-full rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] p-3 text-sm"
              />
              <div className="flex gap-2">
                <button type="submit" className="min-h-[42px] px-5 rounded-xl bg-[#1565C0] text-white text-xs font-semibold">
                  Save Model Settings
                </button>
                <button
                  type="button"
                  onClick={() => void handleResetAnatomyModel()}
                  className="min-h-[42px] px-4 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold"
                >
                  Reset Default
                </button>
              </div>
            </form>

            <form onSubmit={handleAddAnatomyQuiz} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3">
              <h2 className="font-display text-base font-bold">Add 3D Anatomy Quiz Question</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={aqModelId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setAqModelId(nextId);
                    const found = ANATOMY_MODELS.find((m) => m.id === nextId);
                    setAqPartId(found?.parts[0]?.id || '');
                  }}
                  className="min-h-[40px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-xs"
                >
                  {ANATOMY_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
                <select
                  value={aqPartId}
                  onChange={(e) => setAqPartId(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-xs"
                >
                  {(ANATOMY_MODELS.find((m) => m.id === aqModelId)?.parts || []).map((p) => (
                    <option key={p.id} value={p.id}>{p.commonName}</option>
                  ))}
                </select>
              </div>
              <input
                required
                value={aqPrompt}
                onChange={(e) => setAqPrompt(e.target.value)}
                placeholder="Question prompt referencing highlighted 3D structure…"
                className="w-full min-h-[40px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input required value={aqOpt0} onChange={(e) => setAqOpt0(e.target.value)} placeholder="Option 1" className="min-h-[38px] rounded-lg border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-2.5 text-xs" />
                <input required value={aqOpt1} onChange={(e) => setAqOpt1(e.target.value)} placeholder="Option 2" className="min-h-[38px] rounded-lg border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-2.5 text-xs" />
                <input required value={aqOpt2} onChange={(e) => setAqOpt2(e.target.value)} placeholder="Option 3" className="min-h-[38px] rounded-lg border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-2.5 text-xs" />
                <input required value={aqOpt3} onChange={(e) => setAqOpt3(e.target.value)} placeholder="Option 4" className="min-h-[38px] rounded-lg border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-2.5 text-xs" />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span>Correct option:</span>
                <select
                  value={aqCorrect}
                  onChange={(e) => setAqCorrect(Number(e.target.value))}
                  className="min-h-[36px] rounded-lg border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-2"
                >
                  <option value={0}>Option 1</option>
                  <option value={1}>Option 2</option>
                  <option value={2}>Option 3</option>
                  <option value={3}>Option 4</option>
                </select>
              </div>
              <input
                value={aqExplain}
                onChange={(e) => setAqExplain(e.target.value)}
                placeholder="Short explanation shown after answering…"
                className="w-full min-h-[40px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-xs"
              />
              <button type="submit" className="min-h-[42px] px-5 rounded-xl bg-[#1565C0] text-white text-xs font-semibold">
                Publish 3D Quiz Question
              </button>

              {(data.anatomyQuizQuestions?.length || 0) > 0 && (
                <div className="pt-3 border-t border-blue-100/80 dark:border-[#1E3A5F] space-y-2 max-h-40 overflow-auto text-xs">
                  {data.anatomyQuizQuestions!.map((q) => (
                    <div key={q.id} className="flex items-center justify-between gap-2">
                      <span className="truncate">{q.prompt}</span>
                      <button type="button" onClick={() => void handleDeleteAnatomyQuiz(q.id)} className="text-red-500 p-1">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}

        {data && tab === 'students' && (
          <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search students by name or mobile…"
                className="w-full max-w-md min-h-[42px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3.5 text-sm"
              />
              <div className="flex items-center gap-1.5 bg-[#EAF3FF] dark:bg-[#0A192D] p-1 rounded-xl">
                {([
                  { id: 'all', label: `All (${data.students.length})` },
                  { id: 'premium', label: `Premium (${data.students.filter((s) => s.isPremium).length})` },
                ] as const).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setStudentFilter(f.id)}
                    className={`min-h-[34px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                      studentFilter === f.id
                        ? 'bg-[#1565C0] text-white'
                        : 'text-[#0D2B52] dark:text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {data.students.length === 0 ? (
              <p className="text-sm text-slate-500">No students registered yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-blue-100 dark:border-[#1E3A5F] text-slate-500">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Mobile</th>
                      <th className="py-2 pr-4">Semester</th>
                      <th className="py-2 pr-4">Membership</th>
                      <th className="py-2 pr-4">Expiry Date</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50 dark:divide-[#1E3A5F]">
                    {data.students
                      .filter((s) => (studentFilter === 'premium' ? s.isPremium : true))
                      .filter((s) => `${s.fullName} ${s.mobile}`.toLowerCase().includes(studentSearch.toLowerCase()))
                      .map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 pr-4 font-semibold">{s.fullName}</td>
                          <td className="py-3 pr-4 tabular-nums">{s.mobile}</td>
                          <td className="py-3 pr-4">Sem {s.semesterId}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${
                                s.isBlocked
                                  ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                  : s.isPremium
                                    ? 'bg-[#EAF3FF] text-[#1565C0] dark:bg-[#0D2B52] dark:text-[#42A5F5]'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              {s.isBlocked ? 'Blocked' : s.isPremium ? s.premiumPlanName || 'Premium' : 'Free'}
                            </span>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="date"
                                value={expiryDrafts[s.id] || ''}
                                onChange={(e) => setExpiryDrafts((prev) => ({ ...prev, [s.id]: e.target.value }))}
                                className="min-h-[32px] rounded-lg border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-2 text-xs tabular-nums"
                              />
                              <button
                                onClick={() => {
                                  const dateVal = expiryDrafts[s.id];
                                  if (!dateVal) return;
                                  void handleUpdateStudent(s.id, {
                                    isPremium: true,
                                    premiumExpiresAt: new Date(`${dateVal}T23:59:59.000Z`).toISOString(),
                                  });
                                }}
                                className="px-2 py-1.5 rounded-lg bg-[#0D2B52] text-white text-xs font-semibold"
                              >
                                Save
                              </button>
                            </div>
                          </td>
                          <td className="py-3 flex gap-2">
                            <button
                              onClick={() => void handleUpdateStudent(s.id, { isPremium: !s.isPremium })}
                              className="px-2.5 py-1.5 rounded-lg bg-[#EAF3FF] dark:bg-[#0D2B52] text-[#1565C0] dark:text-[#42A5F5] text-xs font-semibold whitespace-nowrap"
                            >
                              {s.isPremium ? 'Revoke Pro' : 'Grant Pro'}
                            </button>
                            <button
                              onClick={() => void handleUpdateStudent(s.id, { isBlocked: !s.isBlocked })}
                              className="px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-[#27466E] text-xs font-semibold"
                            >
                              {s.isBlocked ? 'Unblock' : 'Block'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {data && tab === 'payments' && (
          <div className="space-y-6">
            {/* Payment Analytics */}
            <section className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Verified Revenue', val: `₹${data.paymentAnalytics?.verifiedRevenueInr ?? data.metrics.verifiedRevenueInr}`, accent: true },
                  { label: 'Total Orders', val: data.paymentAnalytics?.totalOrders ?? data.transactions.length },
                  { label: 'Verified', val: data.paymentAnalytics?.verifiedCount ?? data.transactions.filter((t) => t.status === 'verified').length },
                  { label: 'Pending', val: data.paymentAnalytics?.pendingCount ?? data.transactions.filter((t) => t.status === 'pending').length },
                  { label: 'Failed', val: data.paymentAnalytics?.failedCount ?? data.transactions.filter((t) => t.status === 'failed').length },
                  { label: 'Refunded', val: data.paymentAnalytics?.refundedCount ?? data.transactions.filter((t) => t.status === 'refunded').length },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`rounded-2xl p-4 border ${
                      stat.accent
                        ? 'bg-[#0D2B52] border-[#0D2B52] text-white'
                        : 'bg-white dark:bg-[#0D1F38] border-blue-100 dark:border-[#1E3A5F]'
                    }`}
                  >
                    <p className={`text-xs ${stat.accent ? 'text-blue-200' : 'text-slate-500 dark:text-slate-400'}`}>
                      {stat.label}
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold tabular-nums">{stat.val}</p>
                  </div>
                ))}
              </div>

              {(data.paymentAnalytics?.revenueByPlan?.length || 0) > 0 && (
                <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-4 flex flex-wrap items-center gap-4">
                  <span className="text-xs font-semibold text-[#0D2B52] dark:text-blue-200 uppercase tracking-wide">
                    Revenue by Plan
                  </span>
                  {data.paymentAnalytics!.revenueByPlan.map((row) => (
                    <div key={row.planName} className="px-3 py-1.5 rounded-xl bg-[#EAF3FF] dark:bg-[#0A192D] text-xs font-medium text-[#0D2B52] dark:text-slate-100 tabular-nums">
                      {row.planName}: <strong>₹{row.revenueInr}</strong> ({row.count})
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Configure 3 Premium Plans */}
            <form onSubmit={handleSavePlans} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                    Configure Premium Plans (3 Plans)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Changes immediately apply to dynamic UPI QR order amounts, validity durations, and benefits.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingPlans}
                  className="min-h-[40px] px-5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold disabled:opacity-60 transition-colors"
                >
                  {savingPlans ? 'Saving Plans…' : 'Save All 3 Plans'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {plansDraft.map((plan, idx) => (
                  <div key={plan.id} className="rounded-2xl border border-blue-100 dark:border-[#1E3A5F] bg-[#F4F8FE] dark:bg-[#0A192D] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1565C0] dark:text-[#42A5F5] uppercase tracking-wider">
                        Plan {idx + 1}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="popularPlan"
                          checked={Boolean(plan.isPopular)}
                          onChange={() =>
                            setPlansDraft((prev) =>
                              prev.map((p, i) => ({ ...p, isPopular: i === idx }))
                            )
                          }
                        />
                        Most Popular
                      </label>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Plan Name</label>
                      <input
                        required
                        value={plan.name}
                        onChange={(e) =>
                          setPlansDraft((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, name: e.target.value } : p))
                          )
                        }
                        className="w-full min-h-[38px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0D1F38] px-3 text-sm font-semibold"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Price (₹)</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={plan.priceInr}
                          onChange={(e) =>
                            setPlansDraft((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, priceInr: Number(e.target.value) } : p))
                            )
                          }
                          className="w-full min-h-[38px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0D1F38] px-3 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">MRP Strike (₹)</label>
                        <input
                          type="number"
                          min={1}
                          value={plan.originalPriceInr}
                          onChange={(e) =>
                            setPlansDraft((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, originalPriceInr: Number(e.target.value) } : p))
                            )
                          }
                          className="w-full min-h-[38px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0D1F38] px-3 text-sm tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Validity (Days)</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={plan.durationDays}
                          onChange={(e) =>
                            setPlansDraft((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, durationDays: Number(e.target.value) } : p))
                            )
                          }
                          className="w-full min-h-[38px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0D1F38] px-3 text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Duration Label</label>
                        <input
                          required
                          value={plan.durationLabel}
                          onChange={(e) =>
                            setPlansDraft((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, durationLabel: e.target.value } : p))
                            )
                          }
                          placeholder="e.g., 30 Days"
                          className="w-full min-h-[38px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0D1F38] px-3 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">
                        Included Benefits (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={plan.features.join('\n')}
                        onChange={(e) =>
                          setPlansDraft((prev) =>
                            prev.map((p, i) =>
                              i === idx
                                ? { ...p, features: e.target.value.split('\n').filter((line) => line.length > 0) }
                                : p
                            )
                          )
                        }
                        className="w-full rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0D1F38] p-2.5 text-xs leading-relaxed"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </form>

            {/* Payment Transactions & Refunds */}
            <section className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                  UPI Payment Transactions
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'verified', 'pending', 'failed', 'refunded'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setTxFilter(status)}
                      className={`min-h-[32px] px-3 rounded-lg text-xs font-semibold capitalize transition-colors ${
                        txFilter === status
                          ? 'bg-[#1565C0] text-white'
                          : 'bg-[#EAF3FF] dark:bg-[#0A192D] text-[#0D2B52] dark:text-slate-300'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {data.transactions.filter((t) => (txFilter === 'all' ? true : t.status === txFilter)).length === 0 ? (
                <p className="text-sm text-slate-500">No transactions match this filter.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-blue-100 dark:border-[#1E3A5F] text-slate-500">
                        <th className="py-2 pr-4">Student & Plan</th>
                        <th className="py-2 pr-4">Amount</th>
                        <th className="py-2 pr-4">Order / Payment ID</th>
                        <th className="py-2 pr-4">Dates</th>
                        <th className="py-2 pr-4">Status</th>
                        <th className="py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blue-50 dark:divide-[#1E3A5F]">
                      {data.transactions
                        .filter((t) => (txFilter === 'all' ? true : t.status === txFilter))
                        .map((tx) => (
                          <tr key={tx.id}>
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-[#0D2B52] dark:text-white">{tx.studentName}</p>
                              <p className="text-slate-500">{tx.planName} · {tx.gatewayMode}</p>
                            </td>
                            <td className="py-3 pr-4 font-bold tabular-nums">₹{tx.amountInr}</td>
                            <td className="py-3 pr-4 font-mono text-[11px] space-y-0.5">
                              <p>{tx.orderId}</p>
                              {tx.paymentId && <p className="text-[#1565C0] dark:text-[#42A5F5]">TXN: {tx.paymentId}</p>}
                              {tx.refundId && <p className="text-red-500">REF: {tx.refundId}</p>}
                            </td>
                            <td className="py-3 pr-4 text-[11px] text-slate-500 tabular-nums space-y-0.5">
                              <p>Created: {new Date(tx.createdAt).toLocaleDateString('en-IN')}</p>
                              {tx.expiresAt && <p>Expires: {new Date(tx.expiresAt).toLocaleDateString('en-IN')}</p>}
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-md font-semibold uppercase text-[10px] ${
                                  tx.status === 'verified'
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : tx.status === 'refunded'
                                      ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                      : tx.status === 'failed'
                                        ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                }`}
                              >
                                {tx.status}
                              </span>
                            </td>
                            <td className="py-3">
                              {tx.status === 'verified' ? (
                                refundConfirmId === tx.id ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      disabled={refundingId === tx.id}
                                      onClick={() => void handleRefundTx(tx.id)}
                                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white font-semibold disabled:opacity-60"
                                    >
                                      {refundingId === tx.id ? 'Processing…' : 'Confirm Refund'}
                                    </button>
                                    <button
                                      onClick={() => setRefundConfirmId(null)}
                                      className="px-2 py-1.5 rounded-lg border border-blue-200 dark:border-[#27466E]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setRefundConfirmId(tx.id)}
                                    className="px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 font-semibold whitespace-nowrap"
                                  >
                                    Process Refund
                                  </button>
                                )
                              ) : (
                                <span className="text-[11px] text-slate-400">
                                  {tx.status === 'pending' ? 'Awaiting gateway' : '—'}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                Manual transaction approval is disabled for payment security. Premium access activates strictly after server-side gateway/webhook verification.
              </p>
            </section>
          </div>
        )}

        {settingsDraft && tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <form onSubmit={handleSaveSettings} className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-4">
              <h2 className="font-display text-base font-bold">Branding & WhatsApp Configuration</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">App Name</label>
                  <input
                    value={settingsDraft.appName}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, appName: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">WhatsApp Number</label>
                  <input
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                    className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Tagline</label>
                <input
                  value={settingsDraft.tagline}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })}
                  className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Daily Motivation Message</label>
                <textarea
                  rows={2}
                  value={settingsDraft.dailyMotivation}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, dailyMotivation: e.target.value })}
                  className="w-full rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] p-3 text-sm"
                />
              </div>
              <button type="submit" className="min-h-[44px] px-6 rounded-xl bg-[#1565C0] text-white text-sm font-semibold">
                Save App Settings
              </button>
            </form>

            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-4">
                <h2 className="font-display text-base font-bold">Database Backup & Restore</h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Export all syllabus content, notes, VVI questions, PYQs, quizzes, and settings as a portable JSON snapshot.
                </p>
                <button
                  onClick={() => void handleExportBackup()}
                  className="w-full min-h-[44px] rounded-xl bg-[#0D2B52] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export JSON Backup
                </button>
                <label className="w-full cursor-pointer min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold inline-flex items-center justify-center gap-2">
                  <Upload className="w-4 h-4" />
                  Restore From Backup JSON
                  <input type="file" accept="application/json" className="hidden" onChange={handleRestoreFile} />
                </label>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (newAdminPass !== confirmAdminPass) {
                    onToast('New passwords do not match.');
                    return;
                  }
                  setSavingAdminPass(true);
                  try {
                    await apiFetch('/api/admin/change-password', {
                      method: 'POST',
                      auth: 'admin',
                      body: JSON.stringify({ currentPassword: currAdminPass, newPassword: newAdminPass }),
                    });
                    setCurrAdminPass('');
                    setNewAdminPass('');
                    setConfirmAdminPass('');
                    onToast('Admin password updated securely.');
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'Unable to change admin password.');
                  } finally {
                    setSavingAdminPass(false);
                  }
                }}
                className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 space-y-3"
              >
                <h2 className="font-display text-base font-bold">Change Admin Password</h2>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrPass ? 'text' : 'password'}
                      required
                      value={currAdminPass}
                      onChange={(e) => setCurrAdminPass(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] pl-3 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrPass((v) => !v)}
                      aria-label={showCurrPass ? 'Hide current password' : 'Show current password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-500 hover:text-[#1565C0]"
                    >
                      {showCurrPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">New Password (min 8 chars)</label>
                  <div className="relative">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={newAdminPass}
                      onChange={(e) => setNewAdminPass(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] pl-3 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((v) => !v)}
                      aria-label={showNewPass ? 'Hide new password' : 'Show new password'}
                      className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-500 hover:text-[#1565C0]"
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Confirm New Password</label>
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmAdminPass}
                    onChange={(e) => setConfirmAdminPass(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAdminPass}
                  className="w-full min-h-[44px] rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
                >
                  {savingAdminPass ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Updating…
                    </>
                  ) : (
                    'Update Admin Password'
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
