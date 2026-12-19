import React, { useState } from 'react';
import {
  ChevronLeft,
  Download,
  ExternalLink,
  Eye,
  FileImage,
  FileText,
  FolderOpen,
  X,
} from 'lucide-react';
import { formatFileSize, resolveApiUrl } from '../lib/api.ts';
import type { UploadedFileItem } from '../shared/types.ts';

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function FileTypeIcon({ kind }: { kind: UploadedFileItem['kind'] }) {
  if (kind === 'image') {
    return <FileImage className="w-5 h-5 text-teal-600 dark:text-teal-300" />;
  }
  if (kind === 'pdf') {
    return <FileText className="w-5 h-5 text-rose-700 dark:text-rose-300" />;
  }
  return <FileText className="w-5 h-5 text-[#1565C0] dark:text-[#42A5F5]" />;
}

export function FilePreviewModal({
  file,
  onClose,
}: {
  file: UploadedFileItem;
  onClose: () => void;
}) {
  const inlineUrl = `${resolveApiUrl(file.downloadUrl)}?mode=inline`;
  const downloadUrl = resolveApiUrl(file.downloadUrl);
  const fullName = file.displayName.toLowerCase().endsWith(`.${file.ext.toLowerCase()}`)
    ? file.displayName
    : `${file.displayName}.${file.ext}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${file.displayName}`}
    >
      <div className="w-full max-w-4xl max-h-[90vh] rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] flex flex-col overflow-hidden animate-scale-in">
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#D6E6F9] dark:border-[#1E3A5F] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-sm sm:text-base font-bold text-[#0D2B52] dark:text-white truncate">
              {file.displayName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {file.ext.toUpperCase()} · {formatFileSize(file.sizeBytes)} · {formatShortDate(file.uploadedAt)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={downloadUrl}
              download={fullName}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Download</span>
            </a>
            <button
              onClick={onClose}
              aria-label="Close preview"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 dark:bg-[#132B4C] text-slate-600 dark:text-blue-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#F4F8FE] dark:bg-[#071426] p-3 sm:p-5 flex items-center justify-center min-h-[260px]">
          {file.kind === 'image' ? (
            <img
              src={inlineUrl}
              alt={file.displayName}
              className="max-w-full max-h-[70vh] rounded-2xl object-contain shadow-sm"
            />
          ) : file.kind === 'pdf' ? (
            <div className="w-full h-[68vh] flex flex-col gap-2">
              <iframe
                src={inlineUrl}
                title={file.displayName}
                className="w-full flex-1 rounded-2xl border border-[#D6E6F9] dark:border-[#1E3A5F] bg-white"
              />
              <a
                href={inlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="self-end inline-flex items-center gap-1 text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open PDF in viewer
              </a>
            </div>
          ) : (
            <div className="text-center space-y-3 p-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] flex items-center justify-center">
                <FileText className="w-7 h-7 text-[#1565C0] dark:text-[#42A5F5]" />
              </div>
              <p className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
                {fullName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Word documents open best in your phone’s document app. Tap Download to save and read offline.
              </p>
              <a
                href={downloadUrl}
                download={fullName}
                className="inline-flex min-h-[44px] px-5 rounded-2xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download {file.ext.toUpperCase()}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function UploadedFilesList({
  files,
  title = 'Uploaded Files',
  subtitle = 'Files uploaded by Prince for your B.Sc. Nursing preparation.',
  showEmptyState = false,
}: {
  files: UploadedFileItem[];
  title?: string;
  subtitle?: string;
  showEmptyState?: boolean;
}) {
  const [previewFile, setPreviewFile] = useState<UploadedFileItem | null>(null);

  if (files.length === 0 && !showEmptyState) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0D2B52] dark:text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {files.length > 0 && (
          <span className="text-xs font-semibold text-[#1565C0] dark:text-[#42A5F5] shrink-0 tabular-nums">
            {files.length} {files.length === 1 ? 'file' : 'files'}
          </span>
        )}
      </div>

      {files.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-10 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EAF3FF] dark:bg-[#132B4C] flex items-center justify-center text-[#1565C0] dark:text-[#42A5F5]">
            <FolderOpen className="w-6 h-6" />
          </div>
          <p className="font-display text-base font-bold text-[#0D2B52] dark:text-white">
            No files uploaded here yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            New PDFs, documents, and reference images uploaded by Admin will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {files.map((file) => {
            const downloadUrl = resolveApiUrl(file.downloadUrl);
            const downloadName = file.displayName.toLowerCase().endsWith(`.${file.ext.toLowerCase()}`)
              ? file.displayName
              : `${file.displayName}.${file.ext}`;

            return (
              <div
                key={file.id}
                className="rounded-2xl bg-white dark:bg-[#0D1F38] border border-[#D6E6F9] dark:border-[#1E3A5F] p-4 flex flex-col justify-between gap-3 blue-soft-hover"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {file.kind === 'image' ? (
                    <img
                      src={`${downloadUrl}?mode=inline`}
                      alt={file.displayName}
                      className="w-12 h-12 rounded-xl object-cover border border-[#D6E6F9] dark:border-[#1E3A5F] shrink-0 bg-[#F4F8FE]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] flex items-center justify-center shrink-0">
                      <FileTypeIcon kind={file.kind} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-sm font-bold text-[#0D2B52] dark:text-white leading-snug break-words">
                      {file.displayName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {file.ext.toUpperCase()} · {formatFileSize(file.sizeBytes)} · {formatShortDate(file.uploadedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2.5 border-t border-[#D6E6F9]/75 dark:border-[#1E3A5F]">
                  <button
                    onClick={() => setPreviewFile(file)}
                    className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#EAF3FF] dark:bg-[#132B4C] hover:bg-[#D6E6F9] dark:hover:bg-[#1C3A62] text-[#0D2B52] dark:text-blue-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View
                  </button>
                  <a
                    href={downloadUrl}
                    download={downloadName}
                    className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {previewFile && (
        <FilePreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </section>
  );
}

export function UploadedFilesLibraryScreen({
  heading,
  description,
  files,
  onBack,
}: {
  heading: string;
  description: string;
  files: UploadedFileItem[];
  onBack: () => void;
}) {
  return (
    <div className="space-y-5 pb-10 animate-fade-up overflow-x-hidden">
      <div className="rounded-3xl blue-hero-surface p-5 sm:p-7 text-white space-y-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-100 hover:text-white min-h-[36px]"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Home
        </button>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {heading}
          </h1>
          <p className="mt-1.5 text-sm text-blue-100/90 max-w-2xl">
            {description}
          </p>
        </div>
      </div>

      <UploadedFilesList
        files={files}
        title="Available Downloads"
        subtitle="Tap View to preview PDFs and images, or Download to save files on your phone."
        showEmptyState
      />
    </div>
  );
}
