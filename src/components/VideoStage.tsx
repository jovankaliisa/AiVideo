import React from 'react';
import {
  Download,
  Loader2,
  Mic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AspectRatio, SceneAudioEntry, StudioSettings } from '../types';
import { getCanvasDimensions, type SceneTiming } from '../lib/videoRenderer';
import { formatTimecode, getClipSignature } from '../lib/audioCache';
import { formatBytes, type ExportResult } from '../lib/videoExporter';
import { SPEED_OPTIONS } from '../data/accessUgTutorial';

interface VideoStageProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  settings: StudioSettings;
  timings: SceneTiming[];
  totalDuration: number;
  currentTime: number;
  isPlaying: boolean;
  isMuted: boolean;
  audioMap: Record<string, SceneAudioEntry>;
  isGeneratingVoices: boolean;
  voiceProgressLabel: string;
  isExporting: boolean;
  exportProgress: number;
  exportLabel: string;
  exportResult: ExportResult | null;
  errorBanner: string | null;
  onTogglePlay: () => void;
  onSeek: (timeSec: number) => void;
  onSkipPrev: () => void;
  onSkipNext: () => void;
  onToggleMute: () => void;
  onChangeAspect: (ratio: AspectRatio) => void;
  onChangeSpeed: (speed: number) => void;
  onGenerateAllVoices: () => void;
  onCancelExport: () => void;
  onDismissResult: () => void;
  onDismissError: () => void;
  onOpenDownloads: () => void;
}

export const VideoStage: React.FC<VideoStageProps> = ({
  canvasRef,
  settings,
  timings,
  totalDuration,
  currentTime,
  isPlaying,
  isMuted,
  audioMap,
  isGeneratingVoices,
  voiceProgressLabel,
  isExporting,
  exportProgress,
  exportLabel,
  exportResult,
  errorBanner,
  onTogglePlay,
  onSeek,
  onSkipPrev,
  onSkipNext,
  onToggleMute,
  onChangeAspect,
  onChangeSpeed,
  onGenerateAllVoices,
  onCancelExport,
  onDismissResult,
  onDismissError,
  onOpenDownloads,
}) => {
  const { width, height } = getCanvasDimensions(settings.aspectRatio);
  const missingVoiceCount = timings.filter((t) => {
    const a = audioMap[t.scene.id];
    const sig = getClipSignature(t.scene.narration, settings.voice, settings.tone);
    return !(a?.status === 'ready' && a.signature === sig);
  }).length;
  const activeTiming =
    timings.find((t) => currentTime >= t.start && currentTime < t.end) ?? timings[timings.length - 1];

  const handleTimelineClick = (ev: React.MouseEvent<HTMLDivElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
    onSeek(frac * totalDuration);
  };

  return (
    <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#080F1D]">
      {/* Contextual inline banners (voice generation / export / error) */}
      {(errorBanner || exportResult || isExporting || isGeneratingVoices) && (
        <div className="px-5 py-2.5 border-b border-slate-800/80 bg-[#0E1729] shrink-0">
          {errorBanner && (
            <div className="flex items-center justify-between gap-3 text-xs text-rose-300">
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="p-1 text-rose-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {!errorBanner && isGeneratingVoices && (
            <div className="flex items-center gap-2.5 text-xs text-blue-200">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400 shrink-0" />
              <span>{voiceProgressLabel || 'Generating AI voiceover clips...'}</span>
            </div>
          )}

          {!errorBanner && isExporting && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-blue-200 shrink-0">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                <span>Recording {exportLabel}</span>
                <span className="font-mono-tabular text-slate-400">
                  {Math.round(exportProgress * 100)}%
                </span>
              </div>
              <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-[width] duration-150"
                  style={{ width: `${Math.round(exportProgress * 100)}%` }}
                />
              </div>
              <button
                type="button"
                onClick={onCancelExport}
                className="text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {!errorBanner && !isExporting && !isGeneratingVoices && exportResult && (
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs text-emerald-300 truncate">
                Video ready: <span className="text-slate-100 font-medium">{exportResult.filename}</span>
                <span className="text-slate-400 font-mono-tabular ml-2">
                  {formatBytes(exportResult.sizeBytes)}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={exportResult.url}
                  download={exportResult.filename}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-md transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={onDismissResult}
                  aria-label="Dismiss download bar"
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dominant centered canvas preview viewport */}
      <div className="flex-1 flex items-center justify-center p-5 min-h-0 overflow-hidden relative">
        <div
          className={`relative flex items-center justify-center max-h-full max-w-full ${
            settings.aspectRatio === '9:16' ? 'h-full aspect-[9/16]' : 'w-full max-w-[960px] aspect-[16/9]'
          }`}
        >
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            onClick={onTogglePlay}
            className="w-full h-full object-contain rounded-xl shadow-[0_24px_64px_rgba(2,6,23,0.75)] border border-slate-800/90 cursor-pointer bg-[#050E1E]"
          />

          {/* Subtle center prompt overlay only when paused at 0 and unvoiced */}
          {!isPlaying && !isExporting && !isGeneratingVoices && missingVoiceCount > 0 && currentTime < 0.05 && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 pointer-events-auto">
              <button
                type="button"
                onClick={onGenerateAllVoices}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5" />
                Generate AI Voiceover ({missingVoiceCount} {missingVoiceCount === 1 ? 'clip' : 'clips'})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Transport controls & segmented timeline */}
      <div className="px-5 py-3.5 bg-[#0F172A] border-t border-slate-800/80 shrink-0 space-y-3">
        {/* Segmented scene timeline */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="truncate font-medium text-slate-300">
              {activeTiming
                ? `${activeTiming.stepNumber ? `Step ${activeTiming.stepNumber}` : activeTiming.scene.shortLabel} · ${activeTiming.scene.title}`
                : 'Ready'}
            </span>
            <span className="font-mono-tabular whitespace-nowrap shrink-0 ml-3">
              {formatTimecode(currentTime)} / {formatTimecode(totalDuration)}
            </span>
          </div>

          <div
            onClick={handleTimelineClick}
            role="slider"
            aria-label="Video timeline"
            aria-valuemin={0}
            aria-valuemax={Math.round(totalDuration)}
            aria-valuenow={Math.round(currentTime)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') onSeek(Math.min(totalDuration, currentTime + 2));
              if (e.key === 'ArrowLeft') onSeek(Math.max(0, currentTime - 2));
            }}
            className="relative h-6 flex items-center gap-1 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
          >
            {timings.map((t) => {
              const widthPct = (t.duration / Math.max(0.1, totalDuration)) * 100;
              const entry = audioMap[t.scene.id];
              const sig = getClipSignature(t.scene.narration, settings.voice, settings.tone);
              const isVoiced = entry?.status === 'ready' && entry.signature === sig;
              const filled =
                currentTime >= t.end
                  ? 100
                  : currentTime <= t.start
                    ? 0
                    : ((currentTime - t.start) / Math.max(0.01, t.duration)) * 100;

              return (
                <div
                  key={t.scene.id}
                  style={{ width: `${widthPct}%` }}
                  title={`${t.scene.shortLabel} (${formatTimecode(t.duration)})`}
                  className={`relative h-2.5 rounded-sm overflow-hidden ${
                    isVoiced ? 'bg-slate-700' : 'bg-slate-800 border border-dashed border-slate-700/80'
                  }`}
                >
                  <div
                    className={`h-full ${isVoiced ? 'bg-blue-500' : 'bg-slate-500'}`}
                    style={{ width: `${filled}%` }}
                  />
                </div>
              );
            })}

            {/* Playhead needle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none"
              style={{ left: `${Math.min(100, (currentTime / Math.max(0.1, totalDuration)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Bottom control bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onSkipPrev}
              aria-label="Previous scene"
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              disabled={isExporting || isGeneratingVoices}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex items-center justify-center gap-2 h-9 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGeneratingVoices ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              {isGeneratingVoices ? 'Voicing...' : isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={onSkipNext}
              aria-label="Next scene"
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Video speed"
              value={settings.speed}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              className="h-8 px-2 text-xs font-mono-tabular text-slate-200 bg-slate-900 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {SPEED_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.toFixed(2).replace(/\.00$/, '.0').replace(/5$/, '5')}×
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-0.5 bg-slate-900 border border-slate-800 rounded-lg">
              {(['9:16', '16:9'] as AspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onChangeAspect(ratio)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.aspectRatio === ratio
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenDownloads}
              className="hidden sm:flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Downloads
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
