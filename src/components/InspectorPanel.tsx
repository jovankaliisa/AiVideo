import React from 'react';
import {
  Download,
  Loader2,
  Mic,
  RotateCcw,
  Volume2,
  Wand2,
} from 'lucide-react';
import type {
  ExportMode,
  PaceMode,
  SceneAudioEntry,
  StudioSettings,
  TransitionStyle,
  TutorialScene,
  VoiceId,
  VoiceToneId,
} from '../types';
import { SPEED_OPTIONS, TONE_OPTIONS, VOICE_OPTIONS } from '../data/accessUgTutorial';
import { formatTimecode } from '../lib/audioCache';
import type { SavedVideoRecord } from '../lib/videoStore';
import { DownloadsPanel } from './DownloadsPanel';

export type InspectorTab = 'scene' | 'voice' | 'downloads';

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onChangeTab: (tab: InspectorTab) => void;
  scene: TutorialScene | null;
  audioEntry: SceneAudioEntry | undefined;
  settings: StudioSettings;
  savedVideos: SavedVideoRecord[];
  isExporting: boolean;
  isGeneratingVoices: boolean;
  isAnalyzingScene: boolean;
  onUpdateScene: (sceneId: string, patch: Partial<TutorialScene>) => void;
  onUpdateSettings: (patch: Partial<StudioSettings>) => void;
  onGenerateSceneVoice: (sceneId: string) => void;
  onGenerateAllVoices: () => void;
  onPreviewSceneAudio: (sceneId: string) => void;
  onAnalyzeSceneWithAI: (sceneId: string) => void;
  onDownloadVoiceoverWav: () => void;
  onStartExport: (mode: ExportMode) => void;
  onDeleteSavedVideo: (id: string) => void;
  onApplyPacePreset: (pace: PaceMode) => void;
  onResetProject: () => void;
  isDefaultProject: boolean;
  readyVoiceCount: number;
  totalScenes: number;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  activeTab,
  onChangeTab,
  scene,
  audioEntry,
  settings,
  savedVideos,
  isExporting,
  isGeneratingVoices,
  isAnalyzingScene,
  onUpdateScene,
  onUpdateSettings,
  onGenerateSceneVoice,
  onGenerateAllVoices,
  onPreviewSceneAudio,
  onAnalyzeSceneWithAI,
  onDownloadVoiceoverWav,
  onStartExport,
  onDeleteSavedVideo,
  onApplyPacePreset,
  onResetProject,
  isDefaultProject,
  readyVoiceCount,
  totalScenes,
}) => {
  const isSceneVoicing = audioEntry?.status === 'generating';

  return (
    <aside className="flex flex-col h-full bg-[#0F172A] border-l border-slate-800/80 min-h-0">
      {/* Clean segmented tab switcher */}
      <div className="px-4 py-2.5 border-b border-slate-800/80 shrink-0">
        <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800/80">
          <button
            type="button"
            onClick={() => onChangeTab('scene')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'scene'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Script
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('voice')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'voice'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Voice
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('downloads')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'downloads'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Downloads{savedVideos.length > 0 ? ` (${savedVideos.length})` : ''}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-8 space-y-5 min-h-0">
        {activeTab === 'downloads' && (
          <DownloadsPanel
            savedVideos={savedVideos}
            isExporting={isExporting}
            isGeneratingVoices={isGeneratingVoices}
            onStartExport={onStartExport}
            onDeleteSavedVideo={onDeleteSavedVideo}
          />
        )}
        {activeTab === 'scene' && scene && (
          <>
            <div className="space-y-2">
              <label htmlFor="scene-title" className="block text-xs font-medium text-slate-300">
                Step Title
              </label>
              <input
                id="scene-title"
                type="text"
                value={scene.title}
                onChange={(e) => onUpdateScene(scene.id, { title: e.target.value })}
                className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="scene-narration" className="text-xs font-medium text-slate-300">
                  AI Voiceover Narration
                </label>
                <span className="text-[11px] font-mono-tabular text-slate-400">
                  {scene.narration.trim().split(/\s+/).filter(Boolean).length} words
                </span>
              </div>
              <textarea
                id="scene-narration"
                rows={5}
                value={scene.narration}
                onChange={(e) => onUpdateScene(scene.id, { narration: e.target.value })}
                placeholder="Write what the narrator should say on this step..."
                className="w-full px-3 py-2.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onGenerateSceneVoice(scene.id)}
                  disabled={isSceneVoicing || isGeneratingVoices || !scene.narration.trim()}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isSceneVoicing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                  {audioEntry?.status === 'ready' ? 'Re-voice Clip' : 'Generate Voice'}
                </button>

                {audioEntry?.status === 'ready' && (
                  <button
                    type="button"
                    onClick={() => onPreviewSceneAudio(scene.id)}
                    aria-label="Play clip voiceover"
                    className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {audioEntry.duration ? formatTimecode(audioEntry.duration) : 'Play'}
                  </button>
                )}
              </div>

              {audioEntry?.status === 'error' && audioEntry.error && (
                <p className="text-xs text-rose-400 leading-relaxed">{audioEntry.error}</p>
              )}
            </div>

            {scene.kind === 'screenshot' && scene.imageUrl && (
              <div className="pt-4 border-t border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">Auto-script</span>
                  <button
                    type="button"
                    onClick={() => onAnalyzeSceneWithAI(scene.id)}
                    disabled={isAnalyzingScene}
                    className="flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 disabled:opacity-50 cursor-pointer"
                  >
                    {isAnalyzingScene ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="w-3.5 h-3.5" />
                    )}
                    Write from screenshot
                  </button>
                </div>

                <div className="space-y-2">
                  <label htmlFor="scene-transition" className="block text-xs font-medium text-slate-300">
                    Transition In
                  </label>
                  <select
                    id="scene-transition"
                    value={scene.transition}
                    onChange={(e) =>
                      onUpdateScene(scene.id, { transition: e.target.value as TransitionStyle })
                    }
                    className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="scroll-up">Smooth Scroll Up</option>
                    <option value="slide-left">Slide Left</option>
                    <option value="fade">Crossfade</option>
                  </select>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-800/80 space-y-2">
              <label htmlFor="scene-tips" className="block text-xs font-medium text-slate-300">
                On-Screen Bullet Notes (16:9 mode)
              </label>
              <textarea
                id="scene-tips"
                rows={3}
                value={scene.tips.join('\n')}
                onChange={(e) =>
                  onUpdateScene(scene.id, {
                    tips: e.target.value
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="One tip per line..."
                className="w-full px-3 py-2 text-xs text-slate-200 bg-slate-900 border border-slate-700/80 rounded-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </>
        )}

        {activeTab === 'voice' && (
          <>
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-200">AI Voiceover</h3>

              <div className="space-y-1.5">
                <label htmlFor="voice-select" className="block text-xs text-slate-400">
                  Narrator Voice
                </label>
                <select
                  id="voice-select"
                  value={settings.voice}
                  onChange={(e) => onUpdateSettings({ voice: e.target.value as VoiceId })}
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} — {v.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tone-select" className="block text-xs text-slate-400">
                  Delivery Tone
                </label>
                <select
                  id="tone-select"
                  value={settings.tone}
                  onChange={(e) => onUpdateSettings({ tone: e.target.value as VoiceToneId })}
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="speed-select" className="block text-xs text-slate-400">
                  Playback & Voice Speed
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                  {SPEED_OPTIONS.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onUpdateSettings({ speed: spd })}
                      className={`flex-1 py-1.5 text-[11px] font-mono-tabular font-medium rounded-md transition-colors cursor-pointer ${
                        settings.speed === spd
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              </div>

              {isDefaultProject && (
                <div className="space-y-1.5">
                  <span className="block text-xs text-slate-400">Tutorial Script Length</span>
                  <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                    <button
                      type="button"
                      onClick={() => onApplyPacePreset('fast')}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        settings.pace === 'fast'
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Fast (~18s)
                    </button>
                    <button
                      type="button"
                      onClick={() => onApplyPacePreset('detailed')}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        settings.pace === 'detailed'
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Detailed (~50s)
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={onGenerateAllVoices}
                  disabled={isGeneratingVoices}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                >
                  {isGeneratingVoices ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                  {isGeneratingVoices
                    ? 'Generating Voiceovers...'
                    : `Generate All Voices (${readyVoiceCount}/${totalScenes})`}
                </button>

                <button
                  type="button"
                  onClick={onDownloadVoiceoverWav}
                  disabled={readyVoiceCount === 0}
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700/70 rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Audio (.wav)
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 space-y-3">
              <h3 className="text-xs font-semibold text-slate-200">Title & School Details</h3>

              <div className="space-y-1.5">
                <label htmlFor="project-title" className="block text-xs text-slate-400">
                  Tutorial Title
                </label>
                <input
                  id="project-title"
                  type="text"
                  value={settings.projectTitle}
                  onChange={(e) => onUpdateSettings({ projectTitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="school-subtitle" className="block text-xs text-slate-400">
                  System / School Label
                </label>
                <input
                  id="school-subtitle"
                  type="text"
                  value={settings.schoolSubtitle}
                  onChange={(e) => onUpdateSettings({ schoolSubtitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 space-y-3">
              <h3 className="text-xs font-semibold text-slate-200">Video Overlays</h3>

              {[
                { key: 'showCaptions' as const, label: 'Burned-in captions' },
                { key: 'showCursor' as const, label: 'Animated cursor & taps' },
                { key: 'showSpotlights' as const, label: 'Button spotlight boxes' },
                { key: 'showChapterOverlay' as const, label: 'Top step title (9:16)' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-3 text-sm text-slate-300 cursor-pointer"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={(e) => onUpdateSettings({ [item.key]: e.target.checked })}
                    className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800/80">
              <button
                type="button"
                onClick={onResetProject}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Default Access UG Steps
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
