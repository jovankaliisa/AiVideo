import React, { useMemo, useState } from 'react';
import { Download, Eye, FileCode2, X } from 'lucide-react';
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

export const GitHubFilesView: React.FC<GitHubFilesViewProps> = ({
  onDownloadStandaloneHtml,
  isBusy,
}) => {
  const files = useMemo(() => getMultiPageAppFiles(), []);
  const [previewFile, setPreviewFile] = useState<GeneratedAppFile | null>(null);

  const handleDownloadAll = () => {
    files.forEach((file, idx) => {
      setTimeout(() => downloadSingleFile(file), idx * 240);
    });
  };

  return (
    <div className="flex-1 overflow-y-auto overscroll-contain bg-[#0B1120]">
      <div className="max-w-5xl mx-auto px-5 py-8 pb-16 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              GitHub & HTML App Files
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Download the multi-page static app (<span className="text-slate-200">index.html</span>, <span className="text-slate-200">create-video.html</span>, <span className="text-slate-200">library.html</span>, <span className="text-slate-200">styles.css</span>, <span className="text-slate-200">studio.js</span>, and <span className="text-slate-200">README.md</span>) ready to upload directly to GitHub Pages.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadAll}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download All 6 Files
          </button>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
          {files.map((file) => {
            const isHtml = file.name.endsWith('.html');
            return (
              <div
                key={file.name}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 px-5 py-4 hover:bg-slate-800/35 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-blue-400 shrink-0" />
                    <span className="text-sm font-semibold font-mono-tabular text-slate-100">
                      {file.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{file.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isHtml && (
                    <button
                      type="button"
                      onClick={() => setPreviewFile(file)}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                  )}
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

        <section className="text-xs text-slate-400 space-y-2 leading-relaxed">
          <p className="font-semibold text-slate-200">How to upload to GitHub Pages</p>
          <p>
            1. Create a new repository on GitHub and upload all 6 files above to the root folder. 2. Open Settings → Pages, pick your main branch, and click Save. 3. Static HTML files run fully in the browser and never contain private API keys; to keep cloud AI screenshot analysis and studio-grade AI voiceover, sync the full server-backed app to GitHub instead.
          </p>
        </section>
      </div>

      {/* Live Preview Modal */}
      {previewFile && (() => {
        const htmlPages = files.filter((f) => f.name.endsWith('.html'));
        const cssContent = files.find((f) => f.name === 'styles.css')?.content ?? '';
        const jsContent = (files.find((f) => f.name === 'studio.js')?.content ?? '').replace(/<\/script/gi, '<\\/script');
        const inlinedDoc = previewFile.content
          .replace('<link rel="stylesheet" href="styles.css" />', () => `<style>${cssContent}</style>`)
          .replace('<script src="studio.js"></script>', () => `<script>${jsContent}</script>`);
        return (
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
                  {htmlPages.map((page) => (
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
                srcDoc={inlinedDoc}
                className="flex-1 w-full bg-[#0B1120] border-0"
                sandbox="allow-scripts allow-downloads allow-same-origin"
              />
            </div>
          </div>
        );
      })()}
    </div>
  );
};
