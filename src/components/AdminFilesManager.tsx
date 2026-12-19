import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  FolderCheck,
  Loader2,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { apiFetch, formatFileSize, resolveApiUrl, uploadBinaryWithProgress } from '../lib/api.ts';
import { FILE_SECTIONS, type FileSectionId, type UploadedFileItem } from '../shared/types.ts';
import { FilePreviewModal } from './UploadedFilesSection.tsx';

const ACCEPTED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.webp', '.gif']);
const ACCEPT_ATTR = '.pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.gif';
const MAX_CLIENT_BYTES = 15 * 1024 * 1024;

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

function getBaseName(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getSectionLabel(sectionId: FileSectionId): string {
  return FILE_SECTIONS.find((s) => s.id === sectionId)?.label || 'Other Sections';
}

function validateSelectedFile(file: File): string | null {
  const ext = getFileExtension(file.name);
  if (!ACCEPTED_EXTENSIONS.has(ext)) {
    return 'Unsupported file format. Please choose a PDF, DOC, DOCX, PNG, JPG, JPEG, WEBP, or GIF file.';
  }
  if (file.size <= 0) {
    return 'The selected file is empty. Please choose another file.';
  }
  if (file.size > MAX_CLIENT_BYTES) {
    return `File is too large (${formatFileSize(file.size)}). Maximum allowed size is 15 MB.`;
  }
  return null;
}

export function AdminFilesManager({
  files,
  onFilesChanged,
  onToast,
}: {
  files: UploadedFileItem[];
  onFilesChanged: () => void;
  onToast: (msg: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [sectionFilter, setSectionFilter] = useState<'all' | FileSectionId>('all');
  const [dragging, setDragging] = useState(false);

  // Upload workflow state
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [selectedSection, setSelectedSection] = useState<FileSectionId>('study-materials');
  const [displayNameDraft, setDisplayNameDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  // Replace workflow state
  const [replaceTarget, setReplaceTarget] = useState<UploadedFileItem | null>(null);
  const [replacingId, setReplacingId] = useState('');
  const [replaceProgress, setReplaceProgress] = useState(0);

  // Rename / move modal state
  const [editingFile, setEditingFile] = useState<UploadedFileItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editSection, setEditSection] = useState<FileSectionId>('study-materials');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<UploadedFileItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Preview modal
  const [previewFile, setPreviewFile] = useState<UploadedFileItem | null>(null);

  const filteredFiles = useMemo(() => {
    if (sectionFilter === 'all') return files;
    return files.filter((f) => f.section === sectionFilter);
  }, [files, sectionFilter]);

  const handleFileChosen = (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    setSuccessNotice('');
    const err = validateSelectedFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    setPendingFile(file);
    setDisplayNameDraft(getBaseName(file.name));
    setSelectedSection(sectionFilter === 'all' ? 'handwritten-notes' : sectionFilter);
    setUploadProgress(0);
  };

  const handleConfirmUpload = async () => {
    if (!pendingFile) return;
    const cleanName = displayNameDraft.trim();
    if (!cleanName) {
      setUploadError('Please enter a file name.');
      return;
    }

    setUploading(true);
    setUploadError('');
    setUploadProgress(4);

    try {
      const res = await uploadBinaryWithProgress<{ file: UploadedFileItem }>(
        '/api/admin/files',
        'POST',
        pendingFile,
        {
          'X-File-Name': encodeURIComponent(pendingFile.name),
          'X-Display-Name': encodeURIComponent(cleanName),
          'X-File-Section': encodeURIComponent(selectedSection),
        },
        (pct) => setUploadProgress(pct)
      );
      const secLabel = getSectionLabel(res.file.section);
      setSuccessNotice(`"${res.file.displayName}.${res.file.ext}" uploaded successfully to ${secLabel}.`);
      setPendingFile(null);
      setDisplayNameDraft('');
      setUploadProgress(0);
      onToast(`Uploaded to ${secLabel}`);
      onFilesChanged();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleStartReplace = (file: UploadedFileItem) => {
    setReplaceTarget(file);
    if (replaceInputRef.current) {
      replaceInputRef.current.value = '';
      replaceInputRef.current.click();
    }
  };

  const handleReplaceFileChosen = async (file: File | undefined) => {
    const target = replaceTarget;
    setReplaceTarget(null);
    if (!file || !target) return;

    const err = validateSelectedFile(file);
    if (err) {
      setUploadError(err);
      return;
    }

    setReplacingId(target.id);
    setReplaceProgress(5);
    setUploadError('');
    setSuccessNotice('');

    try {
      const res = await uploadBinaryWithProgress<{ file: UploadedFileItem }>(
        `/api/admin/files/${encodeURIComponent(target.id)}/replace`,
        'PUT',
        file,
        { 'X-File-Name': encodeURIComponent(file.name) },
        (pct) => setReplaceProgress(pct)
      );
      setSuccessNotice(`Replaced "${res.file.displayName}.${res.file.ext}" (${formatFileSize(res.file.sizeBytes)}).`);
      onToast('File replaced successfully.');
      onFilesChanged();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not replace file.');
    } finally {
      setReplacingId('');
      setReplaceProgress(0);
    }
  };

  const openRenameModal = (file: UploadedFileItem) => {
    setEditingFile(file);
    setEditName(file.displayName);
    setEditSection(file.section);
    setUploadError('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFile) return;
    const trimmed = editName.trim();
    if (!trimmed) {
      setUploadError('Please enter a valid file name.');
      return;
    }
    setSavingEdit(true);
    setUploadError('');
    try {
      await apiFetch(`/api/admin/files/${encodeURIComponent(editingFile.id)}`, {
        method: 'PATCH',
        auth: 'admin',
        body: JSON.stringify({ displayName: trimmed, section: editSection }),
      });
      setSuccessNotice(`Updated "${trimmed}" in ${getSectionLabel(editSection)}.`);
      setEditingFile(null);
      onToast('File details updated.');
      onFilesChanged();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not update file details.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setUploadError('');
    try {
      await apiFetch(`/api/admin/files/${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
        auth: 'admin',
      });
      setSuccessNotice(`Deleted "${deleteTarget.displayName}.${deleteTarget.ext}".`);
      setDeleteTarget(null);
      onToast('File deleted permanently.');
      onFilesChanged();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not delete file.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5 overflow-x-hidden">
      {/* Hidden native pickers */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={(e) => {
          handleFileChosen(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        onChange={(e) => {
          void handleReplaceFileChosen(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Upload Dropzone & Primary Upload File Button */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFileChosen(e.dataTransfer.files?.[0]);
        }}
        className={`rounded-3xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
          dragging
            ? 'border-[#1565C0] bg-[#EAF3FF] dark:bg-[#132B4C]'
            : 'border-[#B6D4F5] dark:border-[#27466E] bg-white dark:bg-[#0D1F38]'
        }`}
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#1565C0] dark:text-[#42A5F5] flex items-center justify-center">
          <Upload className="w-7 h-7" />
        </div>
        <h2 className="mt-3 font-display text-lg font-bold text-[#0D2B52] dark:text-white">
          Upload Study File to Backend Storage
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          Supports PDF, DOC, DOCX, PNG, JPG, JPEG, WEBP, and GIF up to 15 MB. After picking a file, choose which section students should see it in.
        </p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 min-h-[46px] px-6 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload File
        </button>
      </div>

      {/* Inline Feedback Banners */}
      {uploadError && (
        <div className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300 flex items-start justify-between gap-3">
          <span>{uploadError}</span>
          <button
            onClick={() => setUploadError('')}
            aria-label="Dismiss error"
            className="shrink-0 text-red-600 dark:text-red-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successNotice && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {successNotice}
          </span>
          <button
            onClick={() => setSuccessNotice('')}
            aria-label="Dismiss notice"
            className="shrink-0 text-emerald-700 dark:text-emerald-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Section Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setSectionFilter('all')}
          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
            sectionFilter === 'all'
              ? 'bg-[#1565C0] text-white border-[#0D47A1]'
              : 'bg-white dark:bg-[#0D1F38] border-[#D6E6F9] dark:border-[#1E3A5F]'
          }`}
        >
          All Files ({files.length})
        </button>
        {FILE_SECTIONS.map((sec) => {
          const count = files.filter((f) => f.section === sec.id).length;
          return (
            <button
              key={sec.id}
              onClick={() => setSectionFilter(sec.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                sectionFilter === sec.id
                  ? 'bg-[#1565C0] text-white border-[#0D47A1]'
                  : 'bg-white dark:bg-[#0D1F38] border-[#D6E6F9] dark:border-[#1E3A5F]'
              }`}
            >
              {sec.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Managed Files List */}
      <section className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D6E6F9]/80 dark:border-[#1E3A5F] flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
            Uploaded Files Library
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filteredFiles.length} {filteredFiles.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        {filteredFiles.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No files in this section yet. Click <strong>Upload File</strong> above to add your first PDF, document, or image.
          </div>
        ) : (
          <div className="divide-y divide-[#D6E6F9]/75 dark:divide-[#1E3A5F]">
            {filteredFiles.map((file) => {
              const isReplacing = replacingId === file.id;
              const downloadUrl = resolveApiUrl(file.downloadUrl);
              const downloadName = file.displayName.toLowerCase().endsWith(`.${file.ext.toLowerCase()}`)
                ? file.displayName
                : `${file.displayName}.${file.ext}`;

              return (
                <div key={file.id} className="p-4 sm:px-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {file.kind === 'image' ? (
                        <img
                          src={`${downloadUrl}?mode=inline`}
                          alt={file.displayName}
                          className="w-11 h-11 rounded-xl object-cover border border-[#D6E6F9] dark:border-[#1E3A5F] shrink-0 bg-[#F4F8FE]"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] flex items-center justify-center shrink-0">
                          <FileText
                            className={`w-5 h-5 ${
                              file.kind === 'pdf' ? 'text-rose-600 dark:text-rose-300' : 'text-[#1565C0] dark:text-[#42A5F5]'
                            }`}
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#0D2B52] dark:text-white break-words">
                          {file.displayName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {getSectionLabel(file.section)} · {file.ext.toUpperCase()} · {formatFileSize(file.sizeBytes)} · {formatDate(file.uploadedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewFile(file)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] text-[#0D2B52] dark:text-blue-100 text-xs font-semibold inline-flex items-center gap-1"
                        title="Preview file"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                      <a
                        href={downloadUrl}
                        download={downloadName}
                        className="min-h-[38px] px-3 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold inline-flex items-center gap-1"
                        title="Download file"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Save
                      </a>
                      <button
                        type="button"
                        onClick={() => openRenameModal(file)}
                        className="min-h-[38px] px-3 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Rename
                      </button>
                      <button
                        type="button"
                        disabled={isReplacing}
                        onClick={() => handleStartReplace(file)}
                        className="min-h-[38px] px-3 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-60"
                      >
                        {isReplacing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(file)}
                        className="min-h-[38px] px-3 rounded-xl border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {isReplacing && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                        <span>Replacing file…</span>
                        <span className="tabular-nums">{replaceProgress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#EAF3FF] dark:bg-[#132B4C] overflow-hidden">
                        <div className="h-full bg-[#1565C0] transition-all" style={{ width: `${replaceProgress}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION SELECTION POPUP: "Where do you want to save this file?" */}
      {pendingFile && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Where do you want to save this file?"
        >
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-5 sm:p-6 space-y-5 animate-scale-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0D2B52] dark:text-white">
                  Where do you want to save this file?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-all">
                  Selected: <strong>{pendingFile.name}</strong> ({formatFileSize(pendingFile.size)})
                </p>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => setPendingFile(null)}
                aria-label="Cancel upload"
                className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-100 dark:bg-[#132B4C] flex items-center justify-center shrink-0 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Editable Display Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-blue-100 mb-1.5">
                File Display Name
              </label>
              <input
                type="text"
                value={displayNameDraft}
                disabled={uploading}
                onChange={(e) => setDisplayNameDraft(e.target.value)}
                placeholder="Enter a clear title for students"
                maxLength={140}
                className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3.5 text-sm text-[#0D2B52] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            {/* Section Selection Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FILE_SECTIONS.map((sec) => {
                const active = selectedSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    disabled={uploading}
                    onClick={() => setSelectedSection(sec.id)}
                    className={`min-h-[64px] text-left rounded-2xl border p-3.5 transition-all flex items-start gap-2.5 ${
                      active
                        ? 'bg-[#EAF3FF] dark:bg-[#132B4C] border-[#1565C0] ring-1 ring-[#1565C0]'
                        : 'bg-[#F8FBFF] dark:bg-[#0A192D] border-[#D6E6F9] dark:border-[#1E3A5F] hover:border-[#1565C0]/60'
                    }`}
                  >
                    <FolderCheck
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? 'text-[#1565C0] dark:text-[#42A5F5]' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-display text-xs sm:text-sm font-bold text-[#0D2B52] dark:text-white">
                        {sec.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                        {sec.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Upload Progress Bar */}
            {uploading && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5]">
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Uploading to {getSectionLabel(selectedSection)}…
                  </span>
                  <span className="tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#EAF3FF] dark:bg-[#132B4C] overflow-hidden">
                  <div
                    className="h-full bg-[#1565C0] dark:bg-[#42A5F5] transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => setPendingFile(null)}
                className="min-h-[46px] px-4 rounded-2xl border border-[#D6E6F9] dark:border-[#27466E] text-sm font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => void handleConfirmUpload()}
                className="flex-1 min-h-[46px] px-5 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] blue-active-glow text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Confirm &amp; Upload
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename / Move Section Modal */}
      {editingFile && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rename or move file"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 space-y-4 animate-scale-in"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                Rename / Move File
              </h3>
              <button
                type="button"
                onClick={() => setEditingFile(null)}
                aria-label="Close rename modal"
                className="min-h-[36px] min-w-[36px] rounded-xl bg-slate-100 dark:bg-[#132B4C] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">File Name</label>
              <input
                type="text"
                required
                maxLength={140}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Section</label>
              <select
                value={editSection}
                onChange={(e) => setEditSection(e.target.value as FileSectionId)}
                className="w-full min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] bg-white dark:bg-[#0A192D] px-3 text-sm"
              >
                {FILE_SECTIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingFile(null)}
                className="min-h-[44px] px-4 rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="flex-1 min-h-[44px] rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {savingEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm file deletion"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-6 space-y-4 animate-scale-in">
            <h3 className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
              Delete this file permanently?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>{deleteTarget.displayName}.{deleteTarget.ext}</strong> ({formatFileSize(deleteTarget.sizeBytes)}) will be removed from {getSectionLabel(deleteTarget.section)} and students will no longer be able to download it.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 min-h-[44px] rounded-xl border border-[#D6E6F9] dark:border-[#27466E] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="flex-1 min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                Delete File
              </button>
            </div>
          </div>
        </div>
      )}

      {previewFile && (
        <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}
