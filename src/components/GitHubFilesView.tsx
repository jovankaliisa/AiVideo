import React, { useMemo, useRef, useState } from 'react';
import { Check, Code2, Copy, Download, Eye, FileCode2, Maximize2, X } from 'lucide-react';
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

async function copyTextReliable(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for iframe / mobile browsers
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export const GitHubFilesView: React.FC<GitHubFilesViewProps> = ({
  onDownloadStandaloneHtml,
  isBusy,
}) => {
  const files = useMemo(() => getMultiPageAppFiles(), []);
  const [activePreviewName, setActivePreviewName] = useState<string>('index.html');
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);
  const [openCodeName, setOpenCodeName] = useState<string>('');
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [copyFailedName, setCopyFailedName] = useState<string | null>(null);
  const codeTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activePreviewFile =
    files.find((f) => f.name === activePreviewName) ?? files[0];

  const handleDownloadAll = () => {
    files.forEach((file, idx) => {
      setTimeout(() => downloadSingleFile(file), idx * 350);
    });
  };

  const handleCopyCode = async (file: GeneratedAppFile) => {
    setCopyFailedName(null);
    const ok = await copyTextReliable(file.content);
    if (ok) {
      setCopiedName(file.name);
      setTimeout(() => setCopiedName((cur) => (cur === file.name ? null : cur)), 2500);
    } else {
      setCopyFailedName(file.name);
      setOpenCodeName(file.name);
    }
  };

  const handleSelectAll = () => {
    const ta = codeTextareaRef.current;
    if (!ta) return;
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
  };

  return (
    <div className="flex-1 overflow-y-auto overscroll-contain bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-5 py-8 pb-16 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Download Complete HTMLs for GitHub
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every page below is a complete, self-contained HTML file with all CSS and JavaScript built right inside it. Download, copy, or preview all 4 pages (<span className="text-slate-100 font-mono-tabular">index.html</span>, <span className="text-slate-100 font-mono-tabular">create-video.html</span>, <span className="text-slate-100 font-mono-tabular">library.html</span>, <span className="text-slate-100 font-mono-tabular">editor.html</span>) and push them to your GitHub repo.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadAll}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download All 4 HTMLs
          </button>
        </div>

        {/* All 4 Complete HTML Files */}
        <div className="space-y-3">
          {files.map((file, idx) => {
            const isCopied = copiedName === file.name;
            const isFailed = copyFailedName === file.name;
            const isCodeOpen = openCodeName === file.name;
            const isSelectedPreview = activePreviewName === file.name;

            return (
              <div
                key={file.name}
                className={`bg-[#0F172A] border rounded-xl overflow-hidden transition-colors ${
                  idx === 0 || isSelectedPreview ? 'border-blue-500/50' : 'border-slate-800'
                }`}
              >
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <FileCode2 className="w-4 h-4 text-blue-400 shrink-0" />
                      <span className="text-sm font-bold font-mono-tabular text-slate-100">
                        {file.name}
                      </span>
                      <span className="text-xs text-slate-300 font-medium">
                        {file.title}
                      </span>
                      <span className="text-xs text-slate-500 font-mono-tabular">
                        {formatFileSize(file.content)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{file.description}</p>
                    {isFailed && (
                      <p className="text-xs text-amber-300 pt-1">
                        Auto-copy was blocked by your browser. Tap Select All below and copy manually.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActivePreviewName(file.name)}
                      className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        isSelectedPreview
                          ? 'bg-blue-600/20 text-blue-200 border-blue-500/50'
                          : 'bg-slate-800 text-slate-200 border-slate-700/70 hover:bg-slate-700'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenCodeName(isCodeOpen ? '' : file.name)}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg transition-colors cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      {isCodeOpen ? 'Hide Code' : 'View Code'}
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
                      {isCopied ? 'Copied!' : 'Copy Code'}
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

                {isCodeOpen && (
                  <div className="border-t border-slate-800 bg-[#0B1120] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">
                        Complete <span className="text-slate-200 font-mono-tabular">{file.name}</span> code:
                      </span>
                      <button
                        type="button"
                        onClick={handleSelectAll}
                        className="px-2.5 py-1 text-[11px] font-semibold text-blue-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md cursor-pointer"
                      >
                        Select All
                      </button>
                    </div>
                    <textarea
                      ref={codeTextareaRef}
                      readOnly
                      value={file.content}
                      rows={11}
                      spellCheck={false}
                      className="w-full p-3 text-[11px] leading-relaxed font-mono-tabular text-slate-200 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live On-Page Preview with Quick Download Bar for Every HTML */}
        <section className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="text-xs font-semibold text-slate-400 whitespace-nowrap mr-1">
                Live Preview:
              </span>
              {files.map((page) => (
                <button
                  key={page.name}
                  type="button"
                  onClick={() => setActivePreviewName(page.name)}
                  className={`px-3 py-1.5 text-xs font-mono-tabular font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                    activePreviewFile.name === page.name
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
                onClick={() => downloadSingleFile(activePreviewFile)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download {activePreviewFile.name}
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreenPreview(true)}
                aria-label="Open full-screen preview"
                className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <iframe
            key={activePreviewFile.name}
            title={`Live preview of ${activePreviewFile.name}`}
            srcDoc={activePreviewFile.content}
            className="w-full h-[540px] bg-[#0B1120] border-0 block"
            sandbox="allow-scripts allow-downloads allow-same-origin"
          />
        </section>

        {/* Single-File Tutorial Export */}
        <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-sm font-semibold text-slate-100">
              Portable Tutorial Player (.html)
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Export just the currently loaded Access UG tutorial (with baked-in screenshots and AI voiceover audio) as one standalone player file.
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

        {/* Upload note */}
        <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 text-xs text-slate-300 space-y-2 leading-relaxed">
          <p className="font-semibold text-slate-100 text-sm">
            Upload to jovankaliisa.github.io/AiVideo/
          </p>
          <p className="text-slate-400">
            Upload <span className="text-slate-200 font-mono-tabular">index.html</span>, <span className="text-slate-200 font-mono-tabular">create-video.html</span>, <span className="text-slate-200 font-mono-tabular">library.html</span>, and <span className="text-slate-200 font-mono-tabular">editor.html</span> into the root folder of your <span className="text-slate-200 font-mono-tabular">AiVideo</span> repo. No CSS or JS files are needed.
          </p>
          <p className="text-slate-500">
            Static HTML files never contain private API keys; cloud AI screenshot analysis and studio-grade AI voiceover stay in the live server-backed studio.
          </p>
        </section>
      </div>

      {/* Fullscreen Preview Modal */}
      {isFullscreenPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen preview ${activePreviewFile.name}`}
          onClick={() => setIsFullscreenPreview(false)}
        >
          <div
            className="w-full h-full flex flex-col bg-[#0F172A] border border-slate-700 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 overflow-x-auto">
                {files.map((page) => (
                  <button
                    key={page.name}
                    type="button"
                    onClick={() => setActivePreviewName(page.name)}
                    className={`px-3 py-1.5 text-xs font-mono-tabular font-medium rounded-md whitespace-nowrap cursor-pointer ${
                      activePreviewFile.name === page.name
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
                  onClick={() => downloadSingleFile(activePreviewFile)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download {activePreviewFile.name}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreenPreview(false)}
                  aria-label="Close preview"
                  className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <iframe
              key={`fs-${activePreviewFile.name}`}
              title={`Fullscreen preview of ${activePreviewFile.name}`}
              srcDoc={activePreviewFile.content}
              className="flex-1 w-full bg-[#0B1120] border-0"
              sandbox="allow-scripts allow-downloads allow-same-origin"
            />
          </div>
        </div>
      )}
    </div>
  );
};
