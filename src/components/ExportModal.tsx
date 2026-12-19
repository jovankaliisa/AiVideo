import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, Film, Volume2, VolumeX, X } from 'lucide-react';
import type { AspectRatio, ExportMode, StudioSettings, TutorialScene } from '../types';
import { formatTimecode } from '../lib/audioCache';

interface ExportModalProps {
  isOpen: boolean;
  settings: StudioSettings;
  scenes: TutorialScene[];
  totalDuration: number;
  readyVoiceCount: number;
  onClose: () => void;
  onChangeAspect: (ratio: AspectRatio) => void;
  onStartExport: (mode: ExportMode) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  settings,
  scenes,
  totalDuration,
  readyVoiceCount,
  onClose,
  onChangeAspect,
  onStartExport,
}) => {
  const [selectedMode, setSelectedMode] = useState<ExportMode>('video-with-audio');
  const [copiedGuide, setCopiedGuide] = useState(false);

  if (!isOpen) return null;

  const buildSupportText = () => {
    const lines = [settings.projectTitle, settings.schoolSubtitle, ''];
    let stepNum = 0;
    for (const s of scenes) {
      if (s.kind === 'screenshot') {
        stepNum += 1;
        lines.push(`${stepNum}. ${s.title} — ${s.narration}`);
      }
    }
    return lines.join('\n');
  };

  const handleCopyGuide = async () => {
    try {
      await navigator.clipboard.writeText(buildSupportText());
      setCopiedGuide(true);
      setTimeout(() => setCopiedGuide(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  const primaryLabel =
    selectedMode === 'video-only'
      ? 'Download Video Only'
      : selectedMode === 'audio-only'
        ? 'Download Audio (.wav)'
        : selectedMode === 'html'
          ? 'Download HTML App'
          : 'Download Video';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export tutorial video"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] flex flex-col bg-[#0F172A] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-base font-semibold text-slate-100">Export & Download</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export menu"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-4 min-h-0">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-300">Choose what to download</span>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSelectedMode('video-with-audio')}
                className={`w-full flex items-start gap-3 p-3.5 text-left rounded-lg border transition-colors cursor-pointer ${
                  selectedMode === 'video-with-audio'
                    ? 'bg-blue-600/12 border-blue-500/70'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <Film className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">Video with AI Voiceover</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Save the finished narrated video to post in Access UG Tutorials, WhatsApp, or courses.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('video-only')}
                className={`w-full flex items-start gap-3 p-3.5 text-left rounded-lg border transition-colors cursor-pointer ${
                  selectedMode === 'video-only'
                    ? 'bg-blue-600/12 border-blue-500/70'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <VolumeX className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">Video Only (No Audio)</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Silent animated walkthrough with captions and highlights—ideal for looping support embeds.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('html')}
                className={`w-full flex items-start gap-3 p-3.5 text-left rounded-lg border transition-colors cursor-pointer ${
                  selectedMode === 'html'
                    ? 'bg-blue-600/12 border-blue-500/70'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <FileCode2 className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">Standalone HTML App (.html)</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Single offline file with your screenshots, AI voiceover, interactive player, step guide, and video downloader built in.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('audio-only')}
                className={`w-full flex items-start gap-3 p-3.5 text-left rounded-lg border transition-colors cursor-pointer ${
                  selectedMode === 'audio-only'
                    ? 'bg-blue-600/12 border-blue-500/70'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <Volume2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-100">Voiceover Audio Only (.wav)</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Download the combined AI narration track ({readyVoiceCount}/{scenes.length} clips ready).
                  </p>
                </div>
              </button>
            </div>
          </div>

          {selectedMode !== 'audio-only' && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div>
                <p className="text-xs font-medium text-slate-300">Video Size</p>
                <p className="text-[11px] text-slate-400 font-mono-tabular mt-0.5">
                  Length ~{formatTimecode(totalDuration)} · Speed {settings.speed}×
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                {(['9:16', '16:9'] as AspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => onChangeAspect(ratio)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      settings.aspectRatio === ratio
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {ratio === '9:16' ? '9:16 Mobile' : '16:9 Desktop'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-800 bg-[#0F172A] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopyGuide()}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
          >
            {copiedGuide ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Support text copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy support steps
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onStartExport(selectedMode);
            }}
            className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
