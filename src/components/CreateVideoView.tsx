import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  Play,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AspectRatio, PaceMode, VoiceId } from '../types';
import { VOICE_OPTIONS } from '../data/accessUgTutorial';
import type { UploadedDraftSlide } from './TutorialsModal';
import type { SavedVideoRecord } from '../lib/videoStore';
import { formatBytes } from '../lib/videoExporter';
import { formatTimecode } from '../lib/audioCache';

export interface AutoBuildPayload {
  title: string;
  subtitle: string;
  mode: 'auto' | 'command';
  command: string;
  pace: PaceMode;
  aspectRatio: AspectRatio;
  includeAudio: boolean;
  voice: VoiceId;
  slides: UploadedDraftSlide[];
}

interface CreateVideoViewProps {
  isBuilding: boolean;
  buildStep: string;
  buildProgress: number;
  buildError: string | null;
  lastBuiltVideo: SavedVideoRecord | null;
  onStartAutoBuild: (payload: AutoBuildPayload) => Promise<void>;
  onOpenLibrary: () => void;
  onOpenEditor: () => void;
  onClearError: () => void;
}

export const CreateVideoView: React.FC<CreateVideoViewProps> = ({
  isBuilding,
  buildStep,
  buildProgress,
  buildError,
  lastBuiltVideo,
  onStartAutoBuild,
  onOpenLibrary,
  onOpenEditor,
  onClearError,
}) => {
  const [slides, setSlides] = useState<UploadedDraftSlide[]>([]);
  const [mode, setMode] = useState<'auto' | 'command'>('auto');
  const [command, setCommand] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('Access UG · Support Guide');
  const [pace, setPace] = useState<PaceMode>('fast');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [includeAudio, setIncludeAudio] = useState(true);
  const [voice, setVoice] = useState<VoiceId>('Kore');
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!lastBuiltVideo) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(lastBuiltVideo.blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [lastBuiltVideo]);

  const ingestFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const sorted = Array.from(files).sort((a, b) => a.name.localeCompare(b.name));
    void Promise.all(
      sorted.map(
        (file) =>
          new Promise<UploadedDraftSlide | null>((resolve) => {
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
              resolve(null);
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                resolve({
                  id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                  name: file.name,
                  dataUrl: reader.result,
                  mimeType: file.type,
                });
              } else {
                resolve(null);
              }
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((loaded) => {
      const valid = loaded.filter(Boolean) as UploadedDraftSlide[];
      if (valid.length > 0) {
        setSlides((prev) => [...prev, ...valid]);
        setLocalError(null);
        onClearError();
      }
    });
  };

  const moveSlide = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removeSlide = (id: string) => {
    setSlides((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (slides.length === 0) {
      setLocalError('Upload at least one screenshot to start making your video.');
      return;
    }
    if (mode === 'command' && !command.trim()) {
      setLocalError('Enter a command describing what the video should explain, or switch to Auto.');
      return;
    }
    setLocalError(null);
    onClearError();

    await onStartAutoBuild({
      title: title.trim(),
      subtitle: subtitle.trim() || 'Access UG · Support Guide',
      mode,
      command: command.trim(),
      pace,
      aspectRatio,
      includeAudio,
      voice,
      slides,
    });
  };

  const shownError = localError || buildError;

  return (
    <div className="flex-1 overflow-y-auto overscroll-contain bg-[#0B1120]">
      <div className="max-w-4xl mx-auto px-5 py-8 pb-16 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            Create New Video
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Upload your screenshots in order, choose Auto or type a command, and click Start Making Video. AI analyzes the screens, records the voiceover, and saves the finished video straight to your Library.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
          {/* 1. Screenshots Dropzone */}
          <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold text-slate-100">
                1. Screenshots ({slides.length})
              </h2>
              {slides.length > 0 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBuilding}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer disabled:opacity-50"
                >
                  + Add more
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                ingestFiles(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />

            <div
              onClick={() => !isBuilding && fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (!isBuilding) ingestFiles(e.dataTransfer.files);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !isBuilding) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`border border-dashed rounded-xl px-5 py-8 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-700 hover:border-blue-500/70 bg-slate-900/50'
              }`}
            >
              <Upload className="w-6 h-6 mx-auto text-blue-400 mb-2" />
              <p className="text-sm font-medium text-slate-100">
                Drop your screenshots here or click to browse
              </p>
              <p className="text-xs text-slate-400 mt-1">
                JPEG, PNG, or WebP · Pick multiple screens at once in step order
              </p>
            </div>

            {slides.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                {slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="flex flex-col bg-slate-900 border border-slate-800 rounded-lg overflow-hidden"
                  >
                    <div className="relative h-36 bg-slate-950">
                      <img
                        src={slide.dataUrl}
                        alt={slide.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                      <span className="absolute top-2 left-2 w-6 h-6 rounded-md bg-slate-950/85 border border-slate-700 text-[11px] font-mono-tabular font-semibold text-white flex items-center justify-center">
                        {idx + 1}
                      </span>
                    </div>
                    <div className="p-2 space-y-2">
                      <p className="text-[11px] text-slate-300 truncate">{slide.name}</p>
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0 || isBuilding}
                            onClick={() => moveSlide(idx, -1)}
                            aria-label="Move earlier"
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === slides.length - 1 || isBuilding}
                            onClick={() => moveSlide(idx, 1)}
                            aria-label="Move later"
                            className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={isBuilding}
                          onClick={() => removeSlide(slide.id)}
                          aria-label="Remove screenshot"
                          className="p-1 text-slate-400 hover:text-rose-400 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. Command or Auto Box */}
          <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-100">2. Command or Auto</h2>
              <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('auto')}
                  disabled={isBuilding}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'auto'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Auto
                </button>
                <button
                  type="button"
                  onClick={() => setMode('command')}
                  disabled={isBuilding}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    mode === 'command'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Command
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              value={command}
              disabled={isBuilding}
              onChange={(e) => setCommand(e.target.value)}
              placeholder={
                mode === 'auto'
                  ? 'Optional note — or leave blank and AI will inspect your screenshots and decide the title, steps, and welcoming narration automatically.'
                  : 'Tell AI what to do, e.g. "Welcome school admins and quickly explain how to add a student and create parent logins in 15 seconds."'
              }
              className="w-full px-3.5 py-2.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="cv-title" className="block text-xs font-medium text-slate-300">
                  Video Title (Optional)
                </label>
                <input
                  id="cv-title"
                  type="text"
                  value={title}
                  disabled={isBuilding}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Auto-named by AI if left blank"
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="cv-subtitle" className="block text-xs font-medium text-slate-300">
                  System or Course Name
                </label>
                <input
                  id="cv-subtitle"
                  type="text"
                  value={subtitle}
                  disabled={isBuilding}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Access UG · Staff Support"
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </section>

          {/* 3. Video Options & Start Making Video */}
          <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="cv-pace" className="block text-xs font-medium text-slate-400">
                  Length
                </label>
                <select
                  id="cv-pace"
                  value={pace}
                  disabled={isBuilding}
                  onChange={(e) => setPace(e.target.value as PaceMode)}
                  className="w-full px-3 py-2 text-xs text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="fast">Fast (~15–20s)</option>
                  <option value="detailed">Detailed</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cv-ratio" className="block text-xs font-medium text-slate-400">
                  Format
                </label>
                <select
                  id="cv-ratio"
                  value={aspectRatio}
                  disabled={isBuilding}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  className="w-full px-3 py-2 text-xs text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="9:16">9:16 Mobile</option>
                  <option value="16:9">16:9 Desktop</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cv-audio" className="block text-xs font-medium text-slate-400">
                  Audio
                </label>
                <select
                  id="cv-audio"
                  value={includeAudio ? 'voice' : 'silent'}
                  disabled={isBuilding}
                  onChange={(e) => setIncludeAudio(e.target.value === 'voice')}
                  className="w-full px-3 py-2 text-xs text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="voice">AI Voiceover</option>
                  <option value="silent">Video Only (Silent)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cv-voice" className="block text-xs font-medium text-slate-400">
                  Voice
                </label>
                <select
                  id="cv-voice"
                  value={voice}
                  disabled={isBuilding || !includeAudio}
                  onChange={(e) => setVoice(e.target.value as VoiceId)}
                  className="w-full px-3 py-2 text-xs text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {shownError && (
              <p className="text-xs text-rose-400 leading-relaxed">{shownError}</p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isBuilding}
                className="flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {isBuilding ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {isBuilding ? 'Making Video...' : 'Start Making Video'}
              </button>

              <button
                type="button"
                onClick={onOpenEditor}
                className="px-4 py-3 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Open Studio Editor
              </button>
            </div>

            {isBuilding && (
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs text-blue-200">
                  <span>{buildStep || 'Processing screenshots...'}</span>
                  <span className="font-mono-tabular">{Math.round(buildProgress * 100)}%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-[width] duration-150"
                    style={{ width: `${Math.round(buildProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </section>
        </form>

        {/* Finished Video Result right below the form */}
        {lastBuiltVideo && previewUrl && !isBuilding && (
          <section className="bg-[#0F172A] border border-emerald-500/45 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <h2 className="text-sm font-semibold">
                Video Ready & Saved to Library
              </h2>
            </div>

            <video
              src={previewUrl}
              controls
              playsInline
              className="w-full max-h-[420px] rounded-lg bg-black border border-slate-800"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400 font-mono-tabular">
                {lastBuiltVideo.filename} · {lastBuiltVideo.aspectRatio} ·{' '}
                {formatTimecode(lastBuiltVideo.duration)} · {formatBytes(lastBuiltVideo.sizeBytes)}
              </span>

              <div className="flex items-center gap-2">
                <a
                  href={previewUrl}
                  download={lastBuiltVideo.filename}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Video
                </a>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
                >
                  Open Library
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
