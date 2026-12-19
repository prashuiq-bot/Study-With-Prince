import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Crown,
  Download,
  ExternalLink,
  Loader2,
  LogOut,
  MessageCircle,
  Moon,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import { buildWhatsAppLink } from '../lib/offlineStore.ts';
import type {
  AppScreen,
  AppSettings,
  PaymentTransaction,
  PremiumPlan,
  QuizAttempt,
  Semester,
  StudentProfile,
} from '../shared/types.ts';

export const DEFAULT_PROFILE_PHOTO =
  '/assets/aistudio/file_000000007a9c82119bc158238f511009_8b303d52.png';

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ProfileScreen({
  student,
  semesters,
  theme,
  onToggleTheme,
  bookmarkCount,
  downloadCount,
  attempts,
  transactions,
  onStudentUpdated,
  onLogout,
  onDeleted,
  onNavigate,
  onToast,
}: {
  student: StudentProfile | null;
  semesters: Semester[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  bookmarkCount: number;
  downloadCount: number;
  attempts: QuizAttempt[];
  transactions: PaymentTransaction[];
  onStudentUpdated: (s: StudentProfile) => void;
  onLogout: () => void;
  onDeleted: () => void;
  onNavigate: (screen: AppScreen) => void;
  onToast: (msg: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(student?.fullName || '');
  const [college, setCollege] = useState(student?.college || '');
  const [semesterId, setSemesterId] = useState(student?.semesterId || 1);
  const [dailyGoal, setDailyGoal] = useState(student?.dailyGoalMinutes || 30);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!student) {
    return (
      <div className="max-w-xl mx-auto py-8 space-y-5 animate-fade-up">
        <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden bg-[#FAF8F4] border-2 border-[#1565C0]/30 blue-card-glow p-1">
            <img
              src={DEFAULT_PROFILE_PHOTO}
              alt="Profile photo"
              className="w-full h-full object-contain rounded-2xl"
            />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
            Student Profile
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Create an account or sign in to save your semester, quiz history, doubts, and Premium Membership.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('register')}
              className="min-h-[44px] px-6 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white blue-active-glow text-sm font-semibold transition-colors"
            >
              Register Now
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="min-h-[44px] px-6 rounded-xl border border-blue-200 dark:border-[#27466E] text-sm font-semibold text-[#0D2B52] dark:text-slate-100"
            >
              Log In
            </button>
          </div>
          <div className="pt-5 border-t border-blue-100 dark:border-[#1E3A5F] flex flex-wrap items-center justify-center gap-4 text-xs">
            <button onClick={onToggleTheme} className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-h-[36px]">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </button>
            <button onClick={() => onNavigate('image-studio')} className="text-[#1565C0] dark:text-[#42A5F5] font-semibold min-h-[36px]">
              Free 2D/3D Images
            </button>
            <button onClick={() => onNavigate('admin-login')} className="text-[#1565C0] dark:text-[#42A5F5] font-semibold min-h-[36px]">
              Admin Panel
            </button>
          </div>
        </div>
      </div>
    );
  }

  const latestVerifiedTx = transactions.find((t) => t.status === 'verified');
  const latestTx = transactions[0];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{ student: StudentProfile }>('/api/student/me', {
        method: 'PUT',
        auth: 'student',
        body: JSON.stringify({
          fullName,
          college,
          semesterId,
          dailyGoalMinutes: dailyGoal,
        }),
      });
      onStudentUpdated(res.student);
      setEditing(false);
      onToast('Profile updated.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 220_000) {
      onToast('Please choose an image smaller than 220 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        try {
          const res = await apiFetch<{ student: StudentProfile }>('/api/student/me', {
            method: 'PUT',
            auth: 'student',
            body: JSON.stringify({ photoUrl: reader.result }),
          });
          onStudentUpdated(res.student);
          onToast('Profile photo updated.');
        } catch {
          onToast('Failed to update photo.');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const togglePref = async (
    group: 'notificationPrefs' | 'privacyPrefs',
    key: string,
    nextVal: boolean
  ) => {
    const updatedGroup = { ...student[group], [key]: nextVal };
    try {
      const res = await apiFetch<{ student: StudentProfile }>('/api/student/me', {
        method: 'PUT',
        auth: 'student',
        body: JSON.stringify({ [group]: updatedGroup }),
      });
      onStudentUpdated(res.student);
    } catch {
      onToast('Could not update setting.');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await apiFetch('/api/student/me', { method: 'DELETE', auth: 'student' });
      onDeleted();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not delete account.');
    }
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-up">
      {/* Header Card */}
      <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl overflow-hidden bg-[#FAF8F4] border-2 border-[#1565C0]/30 blue-card-glow p-1 shrink-0">
            <img
              src={student.photoUrl || DEFAULT_PROFILE_PHOTO}
              alt={student.fullName}
              className="w-full h-full object-contain rounded-2xl"
            />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B52] dark:text-white">
              {student.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              {student.mobile} · Semester {student.semesterId}
              {student.college ? ` · ${student.college}` : ''}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5]">
              {student.isPremium
                ? `Premium Active (${student.premiumPlanName || 'Premium'})`
                : 'Free Membership'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="cursor-pointer min-h-[40px] px-3.5 rounded-xl border border-blue-200 dark:border-[#27466E] text-xs font-semibold text-[#0D2B52] dark:text-slate-200 inline-flex items-center gap-1.5 hover:bg-[#EAF3FF] dark:hover:bg-[#132B4C]">
            <Upload className="w-3.5 h-3.5" />
            Photo
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handlePhotoUpload} />
          </label>
          <button
            onClick={() => setEditing((v) => !v)}
            className="min-h-[40px] px-4 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5]"
          >
            {editing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">College Name</label>
            <input
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Current Semester</label>
            <select
              value={semesterId}
              onChange={(e) => setSemesterId(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
            >
              {semesters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Daily Study Goal (min)</label>
            <input
              type="number"
              min={10}
              max={360}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-blue-200 dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm tabular-nums"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-6 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-sm font-semibold"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {/* MY PREMIUM MEMBERSHIP DASHBOARD */}
      <section className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-blue-200 dark:border-[#1E3A5F] overflow-hidden shadow-sm">
        <div className="blue-hero-surface px-6 py-5 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">My Premium Membership</h2>
              <p className="text-xs text-[#EAF3FF]/90">
                {student.isPremium
                  ? 'Automatic access unlocked across included Premium resources'
                  : 'Upgrade with instant UPI QR verification to unlock Premium study material'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('premium-purchase')}
            className="min-h-[40px] px-5 rounded-xl bg-white text-[#0D2B52] hover:bg-[#EAF3FF] text-xs font-bold transition-colors"
          >
            {student.isPremium ? 'Renew / Upgrade Plan' : 'View Plans (From ₹49)'}
          </button>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] p-4">
            <p className="text-[11px] font-medium text-[#1565C0] dark:text-[#90CAF9]">Current Plan</p>
            <p className="mt-1 font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white">
              {student.isPremium ? student.premiumPlanName || 'Premium' : 'Free Plan'}
            </p>
          </div>
          <div className="rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] p-4">
            <p className="text-[11px] font-medium text-[#1565C0] dark:text-[#90CAF9]">Access Status</p>
            <p className={`mt-1 font-display text-sm sm:text-base font-bold ${student.isPremium ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#0D2B52] dark:text-white'}`}>
              {student.isPremium ? 'Active & Unlocked' : 'Locked'}
            </p>
          </div>
          <div className="rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] p-4">
            <p className="text-[11px] font-medium text-[#1565C0] dark:text-[#90CAF9]">Purchase Date</p>
            <p className="mt-1 font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white tabular-nums">
              {formatDate(student.premiumPurchasedAt || latestVerifiedTx?.purchasedAt || latestVerifiedTx?.verifiedAt)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] p-4">
            <p className="text-[11px] font-medium text-[#1565C0] dark:text-[#90CAF9]">Expiry Date</p>
            <p className="mt-1 font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white tabular-nums">
              {formatDate(student.premiumExpiresAt)}
            </p>
          </div>
        </div>

        <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300 border-t border-blue-100 dark:border-[#1E3A5F] pt-4">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5]" />
            Latest Payment Status:{' '}
            <strong className="text-[#0D2B52] dark:text-white uppercase">
              {latestTx ? latestTx.status : 'No transactions yet'}
            </strong>
          </span>
          {student.isPremium && (
            <button
              onClick={() => onNavigate('premium-notes')}
              className="font-semibold text-[#1565C0] dark:text-[#42A5F5] hover:underline"
            >
              Open Premium Study Material →
            </button>
          )}
        </div>
      </section>

      {/* Quick Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button onClick={() => onNavigate('bookmarks')} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-4 text-left blue-soft-hover">
          <Bookmark className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
          <div className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white tabular-nums">{bookmarkCount}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">My Bookmarks</div>
        </button>
        <button onClick={() => onNavigate('downloads')} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-4 text-left blue-soft-hover">
          <Download className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
          <div className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white tabular-nums">{downloadCount}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">My Downloads</div>
        </button>
        <button onClick={() => onNavigate('quiz-dashboard')} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-4 text-left blue-soft-hover">
          <CheckCircle2 className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
          <div className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white tabular-nums">{attempts.length}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Quiz Results</div>
        </button>
        <button onClick={() => onNavigate('anatomy-3d')} className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-4 text-left blue-soft-hover">
          <Calendar className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
          <div className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">20 Models</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">3D Anatomy Lab</div>
        </button>
      </div>

      {/* Transaction History */}
      <section className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-5">
        <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white mb-3">
          Transaction History
        </h2>
        {transactions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No membership payments yet. Verified UPI QR transactions and receipts appear here automatically.
          </p>
        ) : (
          <div className="divide-y divide-blue-50 dark:divide-[#1E3A5F] text-xs sm:text-sm">
            {transactions.map((tx) => (
              <div key={tx.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-semibold text-[#0D2B52] dark:text-white">{tx.planName}</p>
                  <p className="text-[11px] text-slate-500 font-mono tabular-nums break-all">
                    Order: {tx.orderId}
                    {tx.paymentId ? ` · Txn: ${tx.paymentId}` : ''}
                    {` · ${formatDate(tx.createdAt)}`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display font-bold tabular-nums text-[#0D2B52] dark:text-white block">
                    ₹{tx.amountInr}
                  </span>
                  <span
                    className={`text-[11px] font-bold uppercase ${
                      tx.status === 'verified'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : tx.status === 'refunded'
                          ? 'text-amber-600 dark:text-amber-400'
                          : tx.status === 'failed'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-[#1565C0] dark:text-[#42A5F5]'
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Settings & Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
            Notifications & Display
          </h2>
          <label className="flex items-center justify-between text-sm py-1">
            <span>New Notes Alerts</span>
            <input
              type="checkbox"
              checked={student.notificationPrefs.newNotes}
              onChange={(e) => void togglePref('notificationPrefs', 'newNotes', e.target.checked)}
              className="h-4 w-4 accent-[#1565C0]"
            />
          </label>
          <label className="flex items-center justify-between text-sm py-1">
            <span>Daily Quiz Reminders</span>
            <input
              type="checkbox"
              checked={student.notificationPrefs.dailyQuiz}
              onChange={(e) => void togglePref('notificationPrefs', 'dailyQuiz', e.target.checked)}
              className="h-4 w-4 accent-[#1565C0]"
            />
          </label>
          <button
            onClick={onToggleTheme}
            className="w-full min-h-[42px] px-4 rounded-xl border border-blue-200 dark:border-[#27466E] flex items-center justify-between text-sm font-medium"
          >
            <span>Appearance</span>
            <span className="inline-flex items-center gap-1.5 text-[#1565C0] dark:text-[#42A5F5]">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {theme === 'dark' ? 'Dark Navy' : 'Blue & White'}
            </span>
          </button>
        </section>

        <section className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-blue-100 dark:border-[#1E3A5F] p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
            Privacy & Account
          </h2>
          <button onClick={() => onNavigate('privacy')} className="w-full min-h-[42px] px-4 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] flex items-center justify-between text-sm text-[#0D2B52] dark:text-slate-100">
            <span>Privacy Policy & Terms</span>
            <ShieldCheck className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5]" />
          </button>
          <button onClick={() => onNavigate('admin-login')} className="w-full min-h-[42px] px-4 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] flex items-center justify-between text-sm text-[#0D2B52] dark:text-slate-100">
            <span>Open Admin Panel</span>
            <span className="text-xs text-[#1565C0] dark:text-[#42A5F5] font-semibold">Protected</span>
          </button>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={onLogout}
              className="flex-1 min-h-[42px] rounded-xl border border-blue-200 dark:border-[#27466E] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
            <button
              onClick={() => setConfirmDelete((v) => !v)}
              className="flex-1 min-h-[42px] rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              Delete Account
            </button>
          </div>
          {confirmDelete && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 p-3 flex items-center justify-between gap-2 text-xs text-red-700 dark:text-red-300">
              <span>Permanently delete account & doubts?</span>
              <button
                onClick={handleDeleteAccount}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold shrink-0"
              >
                Confirm
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

interface PendingOrderState {
  orderId: string;
  amountInr: number;
  planId: string;
  planName: string;
  durationLabel: string;
  gatewayMode: 'live-razorpay' | 'sandbox-verification';
  upiUri: string;
  qrImageUrl: string;
  sandboxChallenge?: string;
  createdAtMs: number;
}

export function PremiumPurchaseScreen({
  settings,
  student,
  razorpayConfigured,
  onRequireLogin,
  onPaymentCompleted,
  onBack,
}: {
  settings: AppSettings;
  student: StudentProfile | null;
  razorpayConfigured: boolean;
  onRequireLogin: () => void;
  onPaymentCompleted: (tx: PaymentTransaction, updatedStudent?: StudentProfile) => void;
  onBack: () => void;
}) {
  const [creatingForPlanId, setCreatingForPlanId] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PendingOrderState | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [pollStatusText, setPollStatusText] = useState('Waiting for UPI payment…');
  const [error, setError] = useState('');
  const pollRef = useRef<number | null>(null);

  const waUrl = buildWhatsAppLink(settings.whatsappNumber, settings.whatsappMessage);

  // Countdown timer for active QR order (15 minutes)
  useEffect(() => {
    if (!pendingOrder) return;
    setSecondsLeft(900);
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [pendingOrder]);

  // Automatic server-side status polling for dynamic UPI QR completion
  useEffect(() => {
    if (!pendingOrder) return;
    const poll = async () => {
      try {
        const res = await apiFetch<{
          status: string;
          verified: boolean;
          transaction: PaymentTransaction;
          student?: StudentProfile;
        }>(`/api/payments/status/${encodeURIComponent(pendingOrder.orderId)}`, {
          auth: 'student',
        });
        if (res.verified) {
          setPendingOrder(null);
          onPaymentCompleted(res.transaction, res.student);
        } else if (res.status === 'failed') {
          setPollStatusText('Payment failed or cancelled.');
        } else {
          setPollStatusText(
            pendingOrder.gatewayMode === 'live-razorpay'
              ? 'Verifying automatically with payment gateway…'
              : 'Dynamic QR ready — waiting for server-side verification…'
          );
        }
      } catch {
        // Keep silent during transient network retries
      }
    };
    pollRef.current = window.setInterval(() => void poll(), 3500);
    return () => {
      if (pollRef.current !== null) window.clearInterval(pollRef.current);
    };
  }, [pendingOrder, onPaymentCompleted]);

  const startOrder = async (plan: PremiumPlan) => {
    if (!student) {
      onRequireLogin();
      return;
    }
    setError('');
    setCreatingForPlanId(plan.id);
    try {
      const res = await apiFetch<{
        orderId: string;
        amountInr: number;
        gatewayMode: 'live-razorpay' | 'sandbox-verification';
        upiUri?: string;
        qrImageUrl?: string;
        sandboxChallenge?: string;
        transaction: PaymentTransaction;
      }>('/api/payments/create-order', {
        method: 'POST',
        auth: 'student',
        body: JSON.stringify({ planId: plan.id, method: 'UPI' }),
      });

      setPendingOrder({
        orderId: res.orderId,
        amountInr: res.amountInr || plan.priceInr,
        planId: plan.id,
        planName: plan.name,
        durationLabel: plan.durationLabel,
        gatewayMode: res.gatewayMode,
        upiUri: res.upiUri || '',
        qrImageUrl: res.qrImageUrl || '',
        sandboxChallenge: res.sandboxChallenge,
        createdAtMs: Date.now(),
      });
      setPollStatusText(
        res.gatewayMode === 'live-razorpay'
          ? 'Scan QR code using any UPI app — verifying automatically…'
          : 'Dynamic UPI QR generated (Preview Verification Mode).'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create secure payment order.');
    } finally {
      setCreatingForPlanId(null);
    }
  };

  const checkLiveStatusNow = async () => {
    if (!pendingOrder) return;
    setVerifying(true);
    setError('');
    try {
      const res = await apiFetch<{
        status: string;
        verified: boolean;
        transaction: PaymentTransaction;
        student?: StudentProfile;
      }>(`/api/payments/status/${encodeURIComponent(pendingOrder.orderId)}`, {
        auth: 'student',
      });
      if (res.verified) {
        setPendingOrder(null);
        onPaymentCompleted(res.transaction, res.student);
      } else {
        setPollStatusText(
          res.status === 'pending'
            ? 'Still awaiting confirmation from the payment gateway. Please complete the UPI scan.'
            : `Payment status: ${res.status.toUpperCase()}`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check payment status.');
    } finally {
      setVerifying(false);
    }
  };

  const verifySandbox = async (simulateFailure = false) => {
    if (!pendingOrder) return;
    setError('');
    setVerifying(true);
    try {
      const res = await apiFetch<{
        verified: boolean;
        transaction: PaymentTransaction;
        student?: StudentProfile;
      }>('/api/payments/verify', {
        method: 'POST',
        auth: 'student',
        body: JSON.stringify({
          orderId: pendingOrder.orderId,
          paymentId: `pay_swp_${Date.now()}`,
          signature: pendingOrder.sandboxChallenge || '',
          simulateFailure,
        }),
      });
      setPendingOrder(null);
      onPaymentCompleted(res.transaction, res.student);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment verification failed.';
      setError(msg);
      if (simulateFailure) {
        onPaymentCompleted({
          id: `tx-fail-${Date.now()}`,
          orderId: pendingOrder.orderId,
          studentId: student?.id || '',
          studentName: student?.fullName || '',
          studentMobile: student?.mobile || '',
          planId: pendingOrder.planId,
          planName: pendingOrder.planName,
          amountInr: pendingOrder.amountInr,
          currency: 'INR',
          method: 'UPI',
          status: 'failed',
          verifiedByServer: false,
          gatewayMode: 'sandbox-verification',
          note: msg,
          createdAt: new Date().toISOString(),
        });
        setPendingOrder(null);
      }
    } finally {
      setVerifying(false);
    }
  };

  const timerText = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  return (
    <div className="space-y-6 pb-10 animate-fade-up">
      {/* Header */}
      <div className="rounded-3xl blue-hero-surface text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <button
            onClick={pendingOrder ? () => setPendingOrder(null) : onBack}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#EAF3FF]/90 hover:text-white mb-2 min-h-[32px]"
          >
            <ChevronLeft className="w-4 h-4" />
            {pendingOrder ? 'Choose Different Plan' : 'Back'}
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Crown className="w-7 h-7 text-[#90CAF9]" />
            Study With Prince Premium
          </h1>
          <p className="mt-1.5 text-sm text-[#EAF3FF]/90 max-w-2xl">
            Instant server-verified UPI QR activation — unlock Premium Notes, VVI Bank, Mind Maps, Diagrams, 3D Anatomy Models, and Mock Tests automatically.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-2xl bg-white/12 border border-white/20 px-4 py-2 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#90CAF9]" />
          {razorpayConfigured ? 'Razorpay Live UPI QR' : 'Server-Verified Checkout'}
        </div>
      </div>

      {student?.isPremium && !pendingOrder && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900 p-4 flex items-center justify-between gap-4">
          <div className="text-sm text-emerald-800 dark:text-emerald-200">
            <span className="font-semibold">Premium Active:</span> {student.premiumPlanName}
            {student.premiumExpiresAt ? ` · Valid until ${formatDate(student.premiumExpiresAt)}` : ''}
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* ==================== DYNAMIC UPI QR PAYMENT SCREEN ==================== */}
      {pendingOrder ? (
        <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-[#0D1F38] border border-blue-200 dark:border-[#1E3A5F] shadow-xl shadow-[#0D2B52]/10 overflow-hidden animate-scale-in">
          <div className="bg-[#EAF3FF] dark:bg-[#132B4C] px-6 py-4 border-b border-blue-100 dark:border-[#1E3A5F] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <QrCode className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                  Scan & Pay via UPI
                </h2>
                <p className="text-xs text-[#1565C0] dark:text-[#90CAF9]">
                  {pendingOrder.planName} · {pendingOrder.durationLabel}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="font-display text-2xl font-extrabold text-[#0D2B52] dark:text-white tabular-nums">
                ₹{pendingOrder.amountInr}
              </span>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 justify-end w-full">
                <Clock className="w-3 h-3" /> {timerText}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col items-center text-center space-y-5">
            {/* Genuine Dynamic Scannable QR Image */}
            <div className="p-4 rounded-3xl bg-white border-2 border-[#1565C0]/25 shadow-md">
              {pendingOrder.qrImageUrl ? (
                <img
                  src={pendingOrder.qrImageUrl}
                  alt={`Dynamic UPI QR Code for ${pendingOrder.planName} ₹${pendingOrder.amountInr}`}
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center text-xs text-slate-500">
                  Generating QR code…
                </div>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#0D2B52] dark:text-white">
                Supported on PhonePe, Google Pay, Paytm, BHIM & all UPI apps
              </p>
              <p className="font-mono text-[11px] text-slate-500 break-all">
                Order ID: {pendingOrder.orderId}
              </p>
            </div>

            {/* UPI Intent Deep Link */}
            {pendingOrder.upiUri && (
              <a
                href={pendingOrder.upiUri}
                className="w-full max-w-sm min-h-[48px] px-5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                Open UPI App to Pay ₹{pendingOrder.amountInr}
              </a>
            )}

            {/* Verification Processing Indicator */}
            <div className="w-full max-w-md rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] border border-blue-200/80 dark:border-[#27466E] px-4 py-3 flex items-center justify-center gap-2.5 text-xs font-medium text-[#0D2B52] dark:text-[#EAF3FF]">
              <Loader2 className="w-4 h-4 text-[#1565C0] dark:text-[#42A5F5] animate-spin shrink-0" />
              <span>{pollStatusText}</span>
            </div>

            {/* Server Status Check / Sandbox Verification Controls */}
            {pendingOrder.gatewayMode === 'live-razorpay' ? (
              <button
                type="button"
                onClick={() => void checkLiveStatusNow()}
                disabled={verifying}
                className="min-h-[42px] px-5 rounded-xl border border-[#1565C0] text-[#1565C0] dark:text-[#42A5F5] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#EAF3FF] dark:hover:bg-[#132B4C] disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
                Check Payment Status
              </button>
            ) : (
              <div className="w-full max-w-md pt-3 border-t border-blue-100 dark:border-[#1E3A5F] space-y-2.5">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Preview mode: Razorpay keys are not set in environment secrets. Test the real server-side HMAC verification workflow below (never accepts manual UTRs or screenshots).
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => void verifySandbox(false)}
                    disabled={verifying}
                    className="flex-1 min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60"
                  >
                    {verifying ? 'Verifying…' : 'Complete Verified Test Payment'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void verifySandbox(true)}
                    disabled={verifying}
                    className="min-h-[42px] px-4 rounded-xl border border-red-300 dark:border-red-800 text-red-600 dark:text-red-300 text-xs font-semibold disabled:opacity-60"
                  >
                    Test Failure
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setPendingOrder(null)}
              className="text-xs font-medium text-slate-500 hover:text-[#1565C0]"
            >
              Cancel & Go Back
            </button>
          </div>
        </div>
      ) : (
        /* ==================== THREE PREMIUM BLUE & WHITE PLAN CARDS ==================== */
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {settings.premiumPlans.map((plan) => {
              const popular = Boolean(plan.isPopular);
              const isCreating = creatingForPlanId === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`rounded-3xl p-6 flex flex-col justify-between transition-all blue-soft-hover ${
                    popular
                      ? 'bg-[#0D2B52] text-white border-2 border-[#1565C0] shadow-xl shadow-[#1565C0]/20'
                      : 'bg-white dark:bg-[#0D1F38] text-[#0D2B52] dark:text-white border border-blue-200 dark:border-[#1E3A5F] shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold uppercase tracking-wide ${
                          popular ? 'text-[#90CAF9]' : 'text-[#1565C0] dark:text-[#42A5F5]'
                        }`}
                      >
                        {plan.durationLabel} Validity
                      </span>
                      {popular && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#1565C0] text-white text-[10px] font-bold">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 font-display text-xl font-bold">{plan.name}</h2>

                    <div className="mt-4 flex items-baseline gap-2.5">
                      <span className="font-display text-4xl font-extrabold tabular-nums">
                        ₹{plan.priceInr}
                      </span>
                      <span
                        className={`text-sm line-through tabular-nums ${
                          popular ? 'text-blue-200/70' : 'text-slate-400'
                        }`}
                      >
                        ₹{plan.originalPriceInr}
                      </span>
                    </div>

                    <ul
                      className={`mt-5 space-y-2.5 text-xs sm:text-sm ${
                        popular ? 'text-[#EAF3FF]' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              popular ? 'text-[#42A5F5]' : 'text-[#1565C0] dark:text-[#42A5F5]'
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => void startOrder(plan)}
                    disabled={creatingForPlanId !== null}
                    className={`mt-6 w-full min-h-[48px] rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-all disabled:opacity-60 ${
                      popular
                        ? 'bg-white text-[#0D2B52] hover:bg-[#EAF3FF]'
                        : 'bg-[#1565C0] text-white hover:bg-[#0D47A1] blue-active-glow'
                    }`}
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating QR…
                      </>
                    ) : (
                      <>
                        <QrCode className="w-4 h-4" />
                        Purchase Now · ₹{plan.priceInr}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Security Note + Support Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-3xl bg-[#EAF3FF] dark:bg-[#0D1F38] border border-blue-200 dark:border-[#1E3A5F] p-6 space-y-2.5">
              <h3 className="font-display text-base font-bold text-[#0D2B52] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5]" />
                100% Automated Server-Side Verification
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Every order creates a unique server-signed dynamic UPI QR code. Once your payment is confirmed by the payment gateway API or signed webhook, your selected Premium plan activates automatically — no manual Admin approval or screenshots required.
              </p>
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0D1F38] border border-blue-200 dark:border-[#1E3A5F] p-6 flex flex-col justify-between gap-4">
              <div>
                <MessageCircle className="w-7 h-7 text-[#1565C0] dark:text-[#42A5F5] mb-2" />
                <h3 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                  Need Billing Help?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Reach {settings.founder} on WhatsApp (+{settings.whatsappNumber}) for any syllabus or refund questions.
                </p>
              </div>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-[#052E16] font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                Support on WhatsApp
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function PaymentStatusScreen({
  transaction,
  onOpenPremium,
  onRetry,
  onHome,
}: {
  transaction: PaymentTransaction;
  onOpenPremium: () => void;
  onRetry: () => void;
  onHome: () => void;
}) {
  const ok = transaction.status === 'verified';
  return (
    <div className="max-w-lg mx-auto py-10 animate-fade-up">
      <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-blue-200 dark:border-[#1E3A5F] p-8 text-center space-y-4 shadow-lg shadow-[#0D2B52]/10">
        {ok ? (
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9 text-emerald-600" />
          </div>
        ) : (
          <div className="w-16 h-16 mx-auto rounded-full bg-red-100 dark:bg-red-950/60 flex items-center justify-center">
            <XCircle className="w-9 h-9 text-red-600" />
          </div>
        )}
        <h1 className="font-display text-2xl font-bold text-[#0D2B52] dark:text-white">
          {ok ? 'Premium Activated!' : 'Payment Failed'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {ok
            ? `${transaction.planName} is now active automatically. All included Premium Notes, VVI Questions, Mind Maps, Diagrams, and 3D Anatomy Models are unlocked.`
            : transaction.note || 'No amount was captured. You can retry with a fresh dynamic UPI QR code.'}
        </p>

        <div className="rounded-2xl bg-[#EAF3FF] dark:bg-[#0A192D] border border-blue-100 dark:border-[#1E3A5F] p-4 text-xs text-left space-y-2 font-mono tabular-nums">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Order ID</span>
            <span className="text-[#0D2B52] dark:text-white truncate">{transaction.orderId}</span>
          </div>
          {transaction.paymentId && (
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Transaction ID</span>
              <span className="text-[#0D2B52] dark:text-white truncate">{transaction.paymentId}</span>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Plan</span>
            <span className="text-[#0D2B52] dark:text-white">{transaction.planName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Amount</span>
            <span className="text-[#0D2B52] dark:text-white font-bold">₹{transaction.amountInr}</span>
          </div>
          {ok && (
            <>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Purchase Date</span>
                <span className="text-[#0D2B52] dark:text-white">{formatDate(transaction.purchasedAt || transaction.verifiedAt)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Expiry Date</span>
                <span className="text-[#0D2B52] dark:text-white">{formatDate(transaction.expiresAt)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between gap-2 pt-1 border-t border-blue-200/70 dark:border-[#1E3A5F]">
            <span className="text-slate-500">Server Verified</span>
            <span className={ok ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>
              {transaction.verifiedByServer ? 'YES' : 'NO'}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {ok ? (
            <button
              onClick={onOpenPremium}
              className="flex-1 min-h-[46px] rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-sm font-semibold blue-active-glow"
            >
              Open Premium Resources
            </button>
          ) : (
            <button
              onClick={onRetry}
              className="flex-1 min-h-[46px] rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-sm font-semibold"
            >
              Try Again
            </button>
          )}
          <button
            onClick={onHome}
            className="flex-1 min-h-[46px] rounded-xl border border-blue-200 dark:border-[#27466E] text-sm font-semibold text-[#0D2B52] dark:text-white"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
