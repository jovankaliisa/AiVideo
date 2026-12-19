import React, { useRef } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { SceneAudioEntry, StudioSettings, TutorialScene } from '../types';
import type { SceneTiming } from '../lib/videoRenderer';
import { formatTimecode, getClipSignature } from '../lib/audioCache';

interface StoryboardPanelProps {
  scenes: TutorialScene[];
  timings: SceneTiming[];
  totalDuration: number;
  selectedSceneId: string;
  audioMap: Record<string, SceneAudioEntry>;
  settings: StudioSettings;
  onSelectScene: (sceneId: string) => void;
  onMoveScene: (sceneId: string, direction: -1 | 1) => void;
  onDeleteScene: (sceneId: string) => void;
  onAddScreenshot: (file: File) => void;
}

export const StoryboardPanel: React.FC<StoryboardPanelProps> = ({
  scenes,
  timings,
  totalDuration,
  selectedSceneId,
  audioMap,
  settings,
  onSelectScene,
  onMoveScene,
  onDeleteScene,
  onAddScreenshot,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const readyCount = scenes.filter((s) => {
    const a = audioMap[s.id];
    const sig = getClipSignature(s.narration, settings.voice, settings.tone);
    return a?.status === 'ready' && a.signature === sig;
  }).length;

  const handleFileChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (file) {
      onAddScreenshot(file);
    }
    ev.target.value = '';
  };

  return (
    <aside className="flex flex-col h-full bg-[#0F172A] border-r border-slate-800/80 min-h-0">
      <div className="px-4 py-3.5 border-b border-slate-800/80 flex items-baseline justify-between gap-2 shrink-0">
        <h2 className="text-sm font-semibold text-slate-100">Storyboard</h2>
        <span className="text-xs text-slate-400 font-mono-tabular whitespace-nowrap shrink-0">
          {scenes.length} clips · {formatTimecode(totalDuration)}
        </span>
      </div>

      <div className="px-4 py-2 border-b border-slate-800/50 text-xs text-slate-400 shrink-0">
        Voiceover ready: <span className="text-slate-200 font-mono-tabular">{readyCount}/{scenes.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-slate-800/60 pb-4 min-h-0">
        {scenes.map((scene, index) => {
          const isSelected = scene.id === selectedSceneId;
          const timing = timings[index];
          const audio = audioMap[scene.id];
          const expectedSig = getClipSignature(scene.narration, settings.voice, settings.tone);
          const isFreshReady = audio?.status === 'ready' && audio.signature === expectedSig;
          const stepLabel =
            scene.kind === 'intro'
              ? 'Intro'
              : scene.kind === 'outro'
                ? 'Outro'
                : timing?.stepNumber
                  ? `Step ${timing.stepNumber}`
                  : `Scene ${index}`;

          const statusText = isFreshReady
            ? 'Voiced'
            : audio?.status === 'generating'
              ? 'Voicing...'
              : audio?.status === 'error'
                ? 'Retry voice'
                : 'Unvoiced';

          const statusColor = isFreshReady
            ? 'text-emerald-400'
            : audio?.status === 'generating'
              ? 'text-amber-400'
              : audio?.status === 'error'
                ? 'text-rose-400'
                : 'text-slate-500';

          return (
            <div
              key={scene.id}
              onClick={() => onSelectScene(scene.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectScene(scene.id);
                }
              }}
              role="button"
              tabIndex={0}
              className={`group flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
                isSelected ? 'bg-blue-600/12' : 'hover:bg-slate-800/45'
              }`}
            >
              <div className="relative w-11 h-20 rounded-md overflow-hidden bg-slate-900 border border-slate-700/70 shrink-0">
                {scene.imageUrl ? (
                  <img
                    src={scene.imageUrl}
                    alt={scene.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-top ${
                      scene.kind !== 'screenshot' ? 'opacity-35' : ''
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-slate-400">
                    Card
                  </div>
                )}
                {scene.kind !== 'screenshot' && (
                  <div className="absolute inset-0 flex items-center justify-center text-[9px] font-semibold text-blue-200 tracking-wide">
                    {scene.kind === 'intro' ? 'TITLE' : 'END'}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-medium ${isSelected ? 'text-blue-400' : 'text-slate-400'}`}>
                    {stepLabel}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-slate-400">
                    {timing ? formatTimecode(timing.duration) : '00:00'}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-100 truncate mt-0.5">
                  {scene.title}
                </p>

                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {scene.narration}
                </p>

                <div className="flex items-center justify-between mt-2">
                  <span className={`text-[11px] font-medium ${statusColor}`}>{statusText}</span>

                  {scene.kind === 'screenshot' && (
                    <div
                      className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onMoveScene(scene.id, -1)}
                        disabled={index <= 1}
                        aria-label="Move step up"
                        className="p-1 text-slate-400 hover:text-slate-100 disabled:opacity-30 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveScene(scene.id, 1)}
                        disabled={index >= scenes.length - 2}
                        aria-label="Move step down"
                        className="p-1 text-slate-400 hover:text-slate-100 disabled:opacity-30 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScene(scene.id)}
                        aria-label="Remove step"
                        className="p-1 text-slate-400 hover:text-rose-400 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-slate-800/80 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Screenshot
        </button>
      </div>
    </aside>
  );
};
