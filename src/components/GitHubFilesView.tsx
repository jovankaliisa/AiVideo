import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Eye, FileCode2, X } from 'lucide-react';
import { getMultiPageAppFiles, type GeneratedAppFile } from '../lib/multiPageExporter';

interface GitHubFilesViewProps {
  onDownloadStandaloneHtml: () => void;
  isBusy: boolean;
}

function downloadSingleFile(file: GeneratedAppFile) {
  const blob = new Blob([file.content], { type: file.mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function formatFileSize(text: string): string {
  const kb = new Blob([text]).size / 1024;
  return `${kb.toFixed(1)} KB`;
}

export const GitHubFilesView: React.FC<GitHubFilesViewProps> = ({
  onDownloadStandaloneHtml,
  isBusy,
}) => {
  const files = useMemo(() => getMultiPageAppFiles(), []);
  const [previewFile, setPreviewFile] = useState<GeneratedAppFile | null>(null);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const handleDownloadAll = () => {
    files.forEach((file, idx) => {
      setTimeout(() => downloadSingleFile(file), idx * 350);
    });
  };

  const handleCopyCode = async (file: GeneratedAppFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedName(file.name);
      setTimeout(() => setCopiedName((cur) => (cur === file.name ? null : cur)), 2000);
    } catch {
      // Clipboard fallback ignored if blocked by browser
    }
  };

  return (
    <div className="flex-1 overflow-y-auto overscroll-contain bg-[#0B1120]">
      <div className="max-w-5xl mx-auto px-5 py-8 pb-16 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              GitHub HTML Files (All-in-One)
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Just <span className="text-slate-100 font-medium">3 complete, self-contained HTML files</span> — each file already includes its own CSS and JavaScript inside it, so there are no separate CSS or JS files to upload and nothing breaks into a blank page on GitHub Pages.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadAll}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download All 3 HTML Files
          </button>
        </div>

        <div className="space-y-4">
          {files.map((file) => {
            const isCopied = copiedName === file.name;
            return (
              <div
                key={file.name}
                className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <FileCode2 className="w-4 h-4 text-blue-400 shrink-0" />
                    <span className="text-sm font-bold font-mono-tabular text-slate-100">
                      {file.name}
                    </span>
                    <span className="text-xs text-slate-500 font-mono-tabular">
                      {formatFileSize(file.content)} · CSS + JS included
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{file.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode(file)}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {isCopied ? 'Copied' : 'Copy Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadSingleFile(file)}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-sm font-semibold text-slate-100">
              Single-File Offline Tutorial Player (.html)
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Need just the currently loaded Access UG tutorial (with baked-in AI voiceover and screenshots) in one portable HTML file to embed or send? Download it here.
            </p>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onDownloadStandaloneHtml}
            className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download Tutorial (.html)
          </button>
        </section>

        <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <p className="font-semibold text-slate-100 text-sm">
            How to put these on GitHub Pages
          </p>
          <p className="text-slate-400">
            1. Open your GitHub repo (<span className="text-slate-200 font-mono-tabular">AiVideo</span>) and delete any old extra CSS/JS files.
          </p>
          <p className="text-slate-400">
            2. Upload or paste only these 3 complete HTML files into the root folder: <span className="text-slate-200 font-mono-tabular">index.html</span>, <span className="text-slate-200 font-mono-tabular">create-video.html</span>, and <span className="text-slate-200 font-mono-tabular">library.html</span>.
          </p>
          <p className="text-slate-400">
            3. Use <span className="text-slate-200">Copy Code</span> if you prefer clicking <span className="text-slate-200">Add file → Create new file</span> directly inside GitHub. After saving, wait 1–2 minutes and refresh your GitHub Pages link.
          </p>
          <p className="text-slate-500 pt-1">
            Static HTML files never include private API keys, so cloud AI screenshot analysis and studio-grade AI voiceover stay in the live server-backed studio above.
          </p>
        </section>
      </div>

      {/* Live Preview Modal — renders exact self-contained HTML */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewFile.name}`}
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="w-full max-w-5xl h-[85vh] flex flex-col bg-[#0F172A] border border-slate-700 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 overflow-x-auto">
                {files.map((page) => (
                  <button
                    key={page.name}
                    type="button"
                    onClick={() => setPreviewFile(page)}
                    className={`px-3 py-1.5 text-xs font-mono-tabular font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                      previewFile.name === page.name
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {page.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyCode(previewFile)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer"
                >
                  {copiedName === previewFile.name ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedName === previewFile.name ? 'Copied' : 'Copy Code'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadSingleFile(previewFile)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  aria-label="Close preview"
                  className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <iframe
              key={previewFile.name}
              title={previewFile.name}
              srcDoc={previewFile.content}
              className="flex-1 w-full bg-[#0B1120] border-0"
              sandbox="allow-scripts allow-downloads allow-same-origin"
            />
          </div>
        </div>
      )}
    </div>
  );
};
