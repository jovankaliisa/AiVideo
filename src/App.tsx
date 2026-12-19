import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import {
  DEFAULT_PROJECT_ID,
  DEFAULT_SETTINGS,
  DETAILED_NARRATIONS,
  FAST_NARRATIONS,
  INITIAL_SCENES,
  createDefaultProject,
} from './data/accessUgTutorial';
import type {
  AspectRatio,
  ExportMode,
  PaceMode,
  SceneAudioEntry,
  StudioSettings,
  TutorialProject,
  TutorialScene,
} from './types';
import {
  base64ToArrayBuffer,
  decodeWavBuffer,
  estimateNarrationDuration,
  getClipSignature,
  getToneInstruction,
  loadCachedWav,
  saveCachedWav,
} from './lib/audioCache';
import {
  deleteProject as deleteStoredProject,
  getActiveProjectId,
  loadAllProjects,
  saveProject,
  setActiveProjectId,
} from './lib/projectStore';
import {
  renderTutorialFrame,
  type SceneTiming,
} from './lib/videoRenderer';
import {
  exportCombinedVoiceoverWav,
  exportTutorialVideo,
  type ExportResult,
} from './lib/videoExporter';
import {
  deleteExportedVideo,
  loadExportedVideos,
  saveExportedVideo,
  type SavedVideoRecord,
} from './lib/videoStore';
import { exportStandaloneHtmlTutorial } from './lib/htmlExporter';
import { apiUrl, readApiJson } from './lib/api';
import { StoryboardPanel } from './components/StoryboardPanel';
import { VideoStage } from './components/VideoStage';
import { InspectorPanel, type InspectorTab } from './components/InspectorPanel';
import { TutorialsModal, type UploadedDraftSlide } from './components/TutorialsModal';
import { ExportModal } from './components/ExportModal';
import { CreateVideoView, type AutoBuildPayload } from './components/CreateVideoView';
import { LibraryView } from './components/LibraryView';
import { GitHubFilesView } from './components/GitHubFilesView';

type MobilePane = 'storyboard' | 'preview' | 'inspector';
type AppPage = 'create' | 'library' | 'editor' | 'github';

export default function App() {
  const [projects, setProjects] = useState<TutorialProject[]>(() => [createDefaultProject()]);
  const [activeProjectId, setActiveProjectIdState] = useState<string>(DEFAULT_PROJECT_ID);
  const [isHydrated, setIsHydrated] = useState(false);

  const [scenes, setScenes] = useState<TutorialScene[]>(INITIAL_SCENES);
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [activePage, setActivePage] = useState<AppPage>('create');
  const [selectedSceneId, setSelectedSceneId] = useState<string>(INITIAL_SCENES[0].id);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('scene');
  const [mobilePane, setMobilePane] = useState<MobilePane>('preview');

  const [isTutorialsOpen, setIsTutorialsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [creationStatus, setCreationStatus] = useState('');

  const [isAutoBuilding, setIsAutoBuilding] = useState(false);
  const [autoBuildStep, setAutoBuildStep] = useState('');
  const [autoBuildProgress, setAutoBuildProgress] = useState(0);
  const [autoBuildError, setAutoBuildError] = useState<string | null>(null);
  const [lastBuiltVideo, setLastBuiltVideo] = useState<SavedVideoRecord | null>(null);

  const [audioMap, setAudioMap] = useState<Record<string, SceneAudioEntry>>({});
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [isGeneratingVoices, setIsGeneratingVoices] = useState(false);
  const [voiceProgressLabel, setVoiceProgressLabel] = useState('');
  const [isAnalyzingScene, setIsAnalyzingScene] = useState(false);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportLabel, setExportLabel] = useState('');
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [savedVideos, setSavedVideos] = useState<SavedVideoRecord[]>([]);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeNodesRef = useRef<AudioBufferSourceNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);
  const playStartPerfRef = useRef<number>(0);
  const playStartOffsetRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const exportAbortRef = useRef<AbortController | null>(null);
  const currentTimeRef = useRef<number>(0);
  const [imagesVersion, setImagesVersion] = useState(0);

  currentTimeRef.current = currentTime;

  // Load saved tutorials from IndexedDB on mount
  useEffect(() => {
    let active = true;
    void loadAllProjects().then((loaded) => {
      if (!active) return;
      setProjects(loaded);
      const savedActiveId = getActiveProjectId();
      const target = loaded.find((p) => p.id === savedActiveId) ?? loaded[0];
      if (target) {
        setActiveProjectIdState(target.id);
        setScenes(target.scenes);
        setSettings({ ...DEFAULT_SETTINGS, ...target.settings });
        setSelectedSceneId(target.scenes[0]?.id ?? 'intro');
      }
      setIsHydrated(true);
    });
    void loadExportedVideos().then((videos) => {
      if (!active) return;
      setSavedVideos(videos);
    });
    return () => {
      active = false;
    };
  }, []);

  // Auto-save active project updates into IndexedDB
  useEffect(() => {
    if (!isHydrated) return;
    const existing = projects.find((p) => p.id === activeProjectId);
    const updated: TutorialProject = {
      id: activeProjectId,
      title: settings.projectTitle,
      subtitle: settings.schoolSubtitle,
      updatedAt: Date.now(),
      scenes,
      settings,
      isDefault: existing?.isDefault ?? activeProjectId === DEFAULT_PROJECT_ID,
    };
    setProjects((prev) =>
      prev.some((p) => p.id === updated.id)
        ? prev.map((p) => (p.id === updated.id ? updated : p))
        : [updated, ...prev]
    );
    void saveProject(updated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenes, settings, activeProjectId, isHydrated]);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = isMuted ? 0 : 1;
      gain.connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainNodeRef.current = gain;
    }
    return audioCtxRef.current;
  }, [isMuted]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 0 : 1;
    }
  }, [isMuted]);

  const computeTimingsFor = useCallback(
    (
      sceneList: TutorialScene[],
      map: Record<string, SceneAudioEntry>,
      cfg: StudioSettings
    ): { timings: SceneTiming[]; totalDuration: number } => {
      const screenshotTotal = sceneList.filter((s) => s.kind === 'screenshot').length;
      const speed = Math.max(0.8, Math.min(1.6, cfg.speed || 1));
      const gap = cfg.pace === 'fast' ? 0.1 : 0.35;
      let stepCursor = 0;
      let timeCursor = 0;

      const computed: SceneTiming[] = sceneList.map((scene, index) => {
        const audio = map[scene.id];
        const expectedSig = getClipSignature(scene.narration, cfg.voice, cfg.tone);
        const validAudioDur =
          audio?.status === 'ready' && audio.signature === expectedSig && audio.duration
            ? audio.duration / speed + gap
            : null;
        const duration =
          validAudioDur ??
          estimateNarrationDuration(scene.narration, scene.kind, cfg.pace, speed);
        const stepNumber = scene.kind === 'screenshot' ? ++stepCursor : null;
        const timing: SceneTiming = {
          scene,
          index,
          start: timeCursor,
          end: timeCursor + duration,
          duration,
          stepNumber,
          totalSteps: screenshotTotal,
        };
        timeCursor += duration;
        return timing;
      });
      return { timings: computed, totalDuration: timeCursor };
    },
    []
  );

  const { timings, totalDuration } = useMemo(
    () => computeTimingsFor(scenes, audioMap, settings),
    [scenes, audioMap, settings, computeTimingsFor]
  );

  // Preload all scene images cleanly
  useEffect(() => {
    let active = true;
    const uniqueUrls = new Set(scenes.map((s) => s.imageUrl).filter(Boolean) as string[]);
    for (const url of uniqueUrls) {
      if (imagesRef.current.has(url)) continue;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (!active) return;
        imagesRef.current.set(url, img);
        setImagesVersion((v) => v + 1);
      };
      img.src = url;
    }
    return () => {
      active = false;
    };
  }, [scenes]);

  // Hydrate cached Gemini WAV clips from IndexedDB
  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      const updates: Record<string, SceneAudioEntry> = {};
      for (const scene of scenes) {
        const sig = getClipSignature(scene.narration, settings.voice, settings.tone);
        const existing = audioMap[scene.id];
        if (existing?.status === 'ready' && existing.signature === sig) continue;
        const cachedBytes = await loadCachedWav(sig);
        if (cachedBytes && !cancelled) {
          try {
            const ctx = getAudioContext();
            const buffer = await decodeWavBuffer(ctx, cachedBytes);
            updates[scene.id] = {
              status: 'ready',
              buffer,
              wavBytes: cachedBytes,
              duration: buffer.duration,
              signature: sig,
            };
          } catch {
            // corrupted cache entry, ignore
          }
        }
      }
      if (!cancelled && Object.keys(updates).length > 0) {
        setAudioMap((prev) => ({ ...prev, ...updates }));
      }
    };
    void hydrate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.voice, settings.tone, scenes]);

  // Render current frame whenever idle state/settings/images change
  useEffect(() => {
    if (isPlaying) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderTutorialFrame(ctx, timings, totalDuration, currentTime, settings, imagesRef.current);
  }, [timings, totalDuration, currentTime, settings, isPlaying, imagesVersion]);

  const stopAudioNodes = useCallback(() => {
    for (const node of activeNodesRef.current) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // already stopped
      }
    }
    activeNodesRef.current = [];
  }, []);

  const pausePlayback = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    stopAudioNodes();
    setIsPlaying(false);
  }, [stopAudioNodes]);

  const generateVoiceForScene = useCallback(
    async (scene: TutorialScene): Promise<SceneAudioEntry> => {
      const sig = getClipSignature(scene.narration, settings.voice, settings.tone);

      setAudioMap((prev) => ({
        ...prev,
        [scene.id]: { ...prev[scene.id], status: 'generating', error: undefined },
      }));

      try {
        let wavBytes = await loadCachedWav(sig);
        if (!wavBytes) {
          const resp = await fetch(apiUrl('/api/tts'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: scene.narration,
              voice: settings.voice,
              style: getToneInstruction(settings.tone),
            }),
          });
          const data = await readApiJson<{ audioBase64?: string; error?: string }>(resp);
          if (!resp.ok || !data.audioBase64) {
            throw new Error(data.error || 'Voice generation failed.');
          }
          wavBytes = base64ToArrayBuffer(data.audioBase64);
          await saveCachedWav(sig, wavBytes);
        }

        const ctx = getAudioContext();
        const buffer = await decodeWavBuffer(ctx, wavBytes);
        const entry: SceneAudioEntry = {
          status: 'ready',
          buffer,
          wavBytes,
          duration: buffer.duration,
          signature: sig,
        };
        setAudioMap((prev) => ({ ...prev, [scene.id]: entry }));
        return entry;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to generate voiceover.';
        const entry: SceneAudioEntry = { status: 'error', error: message };
        setAudioMap((prev) => ({ ...prev, [scene.id]: entry }));
        throw err;
      }
    },
    [settings.voice, settings.tone, getAudioContext]
  );

  // Parallel batched TTS generator (3x faster!)
  const generateAllMissingVoices = useCallback(async (): Promise<Record<string, SceneAudioEntry> | null> => {
    const missing = scenes.filter((s) => {
      const sig = getClipSignature(s.narration, settings.voice, settings.tone);
      const entry = audioMap[s.id];
      return !(entry?.status === 'ready' && entry.signature === sig && entry.buffer);
    });

    if (missing.length === 0) {
      return audioMap;
    }

    setErrorBanner(null);
    setIsGeneratingVoices(true);
    const updatedMap: Record<string, SceneAudioEntry> = { ...audioMap };
    let completed = 0;

    try {
      const batchSize = 3;
      for (let i = 0; i < missing.length; i += batchSize) {
        const batch = missing.slice(i, i + batchSize);
        setVoiceProgressLabel(
          `Generating AI voiceover (${completed + 1}-${Math.min(missing.length, i + batchSize)} of ${missing.length})...`
        );
        const results = await Promise.all(batch.map((scene) => generateVoiceForScene(scene)));
        batch.forEach((scene, idx) => {
          updatedMap[scene.id] = results[idx];
        });
        completed += batch.length;
      }
      return updatedMap;
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Voice generation interrupted.');
      return null;
    } finally {
      setIsGeneratingVoices(false);
      setVoiceProgressLabel('');
    }
  }, [scenes, audioMap, settings.voice, settings.tone, generateVoiceForScene]);

  const startPlaybackFrom = useCallback(
    async (startSec: number, overrideAudioMap?: Record<string, SceneAudioEntry>) => {
      const mapToUse = overrideAudioMap ?? audioMap;
      const { timings: activeTimings, totalDuration: activeTotal } = computeTimingsFor(
        scenes,
        mapToUse,
        settings
      );
      const clampedStart = startSec >= activeTotal - 0.1 ? 0 : Math.max(0, startSec);
      stopAudioNodes();

      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // autoplay guard
        }
      }

      const audioBase = ctx.currentTime + 0.04;
      const gain = gainNodeRef.current;
      const rate = Math.max(0.8, Math.min(1.6, settings.speed || 1));

      if (gain) {
        for (const timing of activeTimings) {
          const entry = mapToUse[timing.scene.id];
          const expectedSig = getClipSignature(timing.scene.narration, settings.voice, settings.tone);
          if (entry?.status !== 'ready' || !entry.buffer || entry.signature !== expectedSig) continue;

          if (timing.end <= clampedStart) continue;
          const src = ctx.createBufferSource();
          src.buffer = entry.buffer;
          src.playbackRate.value = rate;
          src.connect(gain);

          if (timing.start < clampedStart) {
            const elapsedVideoSec = clampedStart - timing.start;
            const bufferOffsetSec = elapsedVideoSec * rate;
            if (bufferOffsetSec < entry.buffer.duration) {
              src.start(audioBase, bufferOffsetSec);
              activeNodesRef.current.push(src);
            }
          } else {
            src.start(audioBase + (timing.start - clampedStart));
            activeNodesRef.current.push(src);
          }
        }
      }

      playStartPerfRef.current = performance.now();
      playStartOffsetRef.current = clampedStart;
      setCurrentTime(clampedStart);
      setIsPlaying(true);
    },
    [audioMap, scenes, settings, computeTimingsFor, getAudioContext, stopAudioNodes]
  );

  // Smooth 60fps Canvas playback loop
  useEffect(() => {
    if (!isPlaying) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      const elapsed = playStartOffsetRef.current + (performance.now() - playStartPerfRef.current) / 1000;
      if (elapsed >= totalDuration) {
        renderTutorialFrame(ctx, timings, totalDuration, totalDuration, settings, imagesRef.current);
        setCurrentTime(totalDuration);
        stopAudioNodes();
        setIsPlaying(false);
        return;
      }

      renderTutorialFrame(ctx, timings, totalDuration, elapsed, settings, imagesRef.current);
      setCurrentTime(elapsed);

      const active = timings.find((t) => elapsed >= t.start && elapsed < t.end);
      if (active) {
        setSelectedSceneId((prev) => (prev === active.scene.id ? prev : active.scene.id));
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, timings, totalDuration, settings, stopAudioNodes]);

  // Auto-generate missing AI voiceover immediately when user presses Play!
  const handleTogglePlay = useCallback(() => {
    if (isExporting || isGeneratingVoices) return;
    if (isPlaying) {
      pausePlayback();
      return;
    }

    const startPlay = async () => {
      // Unlock AudioContext immediately on user gesture!
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // ignore
        }
      }

      const missingCount = scenes.filter((s) => {
        const sig = getClipSignature(s.narration, settings.voice, settings.tone);
        const e = audioMap[s.id];
        return !(e?.status === 'ready' && e.signature === sig && e.buffer);
      }).length;

      if (!isMuted && missingCount > 0) {
        const freshMap = await generateAllMissingVoices();
        if (freshMap) {
          await startPlaybackFrom(currentTimeRef.current, freshMap);
        }
        return;
      }

      await startPlaybackFrom(currentTimeRef.current);
    };

    void startPlay();
  }, [
    isExporting,
    isGeneratingVoices,
    isPlaying,
    pausePlayback,
    getAudioContext,
    scenes,
    settings.voice,
    settings.tone,
    audioMap,
    isMuted,
    generateAllMissingVoices,
    startPlaybackFrom,
  ]);

  // Space bar toggles Play/Pause in the Editor
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code !== 'Space') return;
      if (activePage !== 'editor') return;
      const tag = (ev.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (isTutorialsOpen || isExportOpen) return;
      ev.preventDefault();
      handleTogglePlay();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleTogglePlay, isTutorialsOpen, isExportOpen, activePage]);

  const handleSeek = useCallback(
    (timeSec: number) => {
      const clamped = Math.max(0, Math.min(totalDuration, timeSec));
      if (isPlaying) {
        void startPlaybackFrom(clamped);
      } else {
        setCurrentTime(clamped);
      }
      const match =
        timings.find((t) => clamped >= t.start && clamped < t.end) ?? timings[timings.length - 1];
      if (match) setSelectedSceneId(match.scene.id);
    },
    [isPlaying, startPlaybackFrom, totalDuration, timings]
  );

  const handleSelectScene = useCallback(
    (sceneId: string) => {
      setSelectedSceneId(sceneId);
      const timing = timings.find((t) => t.scene.id === sceneId);
      if (timing) {
        const targetTime = timing.start + Math.min(0.4, timing.duration * 0.15);
        if (isPlaying) {
          void startPlaybackFrom(timing.start);
        } else {
          setCurrentTime(targetTime);
        }
      }
    },
    [timings, isPlaying, startPlaybackFrom]
  );

  const handleSkipPrev = useCallback(() => {
    const activeIdx = timings.findIndex((t) => currentTime >= t.start && currentTime < t.end);
    const targetIdx = activeIdx > 0 ? activeIdx - 1 : 0;
    const target = timings[targetIdx];
    if (target) handleSeek(target.start);
  }, [timings, currentTime, handleSeek]);

  const handleSkipNext = useCallback(() => {
    const activeIdx = timings.findIndex((t) => currentTime >= t.start && currentTime < t.end);
    const targetIdx =
      activeIdx >= 0 && activeIdx < timings.length - 1 ? activeIdx + 1 : timings.length - 1;
    const target = timings[targetIdx];
    if (target) handleSeek(target.start);
  }, [timings, currentTime, handleSeek]);

  const handleGenerateSceneVoice = useCallback(
    async (sceneId: string) => {
      const scene = scenes.find((s) => s.id === sceneId);
      if (!scene) return;
      setErrorBanner(null);
      try {
        await generateVoiceForScene(scene);
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Could not generate clip voiceover.');
      }
    },
    [scenes, generateVoiceForScene]
  );

  const handlePreviewSceneAudio = useCallback(
    async (sceneId: string) => {
      const entry = audioMap[sceneId];
      if (!entry?.buffer) return;
      pausePlayback();
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') await ctx.resume();
      const src = ctx.createBufferSource();
      src.buffer = entry.buffer;
      src.playbackRate.value = Math.max(0.8, Math.min(1.6, settings.speed || 1));
      src.connect(gainNodeRef.current ?? ctx.destination);
      src.start();
      activeNodesRef.current = [src];
    },
    [audioMap, pausePlayback, getAudioContext, settings.speed]
  );

  const handleStartExport = useCallback(
    async (mode: ExportMode) => {
      if (isExporting || isGeneratingVoices) return;
      pausePlayback();
      setErrorBanner(null);

      if (mode === 'html') {
        let mapToUse = audioMap;
        if (!isMuted) {
          const fresh = await generateAllMissingVoices();
          if (fresh) mapToUse = fresh;
        }
        try {
          setExportLabel('Building HTML app');
          const htmlRes = await exportStandaloneHtmlTutorial({
            scenes,
            settings,
            audioMap: mapToUse,
          });
          const a = document.createElement('a');
          a.href = htmlRes.url;
          a.download = htmlRes.filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(htmlRes.url), 10000);
          setInspectorTab('downloads');
          setMobilePane('inspector');
        } catch (err) {
          setErrorBanner(err instanceof Error ? err.message : 'Could not build HTML download.');
        }
        return;
      }

      if (mode === 'audio-only') {
        const readyMap = await generateAllMissingVoices();
        if (!readyMap) return;
        const { timings: expTimings, totalDuration: expTotal } = computeTimingsFor(
          scenes,
          readyMap,
          settings
        );
        try {
          const wav = await exportCombinedVoiceoverWav(
            expTimings,
            expTotal,
            readyMap,
            settings.projectTitle,
            settings.speed
          );
          const a = document.createElement('a');
          a.href = wav.url;
          a.download = wav.filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(wav.url), 10000);
        } catch (err) {
          setErrorBanner(err instanceof Error ? err.message : 'Could not export voiceover audio.');
        }
        return;
      }

      const includeAudio = mode === 'video-with-audio';
      if (exportResult) {
        URL.revokeObjectURL(exportResult.url);
        setExportResult(null);
      }

      let mapToUse = audioMap;
      if (includeAudio) {
        const fresh = await generateAllMissingVoices();
        if (!fresh) return;
        mapToUse = fresh;
      }

      const { timings: exportTimings, totalDuration: exportTotal } = computeTimingsFor(
        scenes,
        mapToUse,
        settings
      );

      const controller = new AbortController();
      exportAbortRef.current = controller;
      setIsExporting(true);
      setExportProgress(0);
      setExportLabel('Starting');

      try {
        const result = await exportTutorialVideo({
          timings: exportTimings,
          totalDuration: exportTotal,
          settings,
          images: imagesRef.current,
          audioMap: mapToUse,
          includeAudio,
          onProgress: (frac, label) => {
            setExportProgress(frac);
            setExportLabel(label);
          },
          signal: controller.signal,
        });

        setExportResult(result);

        const videoRec: SavedVideoRecord = {
          id: `vid-${Date.now()}`,
          projectId: activeProjectId,
          title: settings.projectTitle,
          filename: result.filename,
          extension: result.extension,
          mimeType: result.mimeType,
          aspectRatio: settings.aspectRatio,
          hasAudio: includeAudio,
          sizeBytes: result.sizeBytes,
          duration: exportTotal,
          createdAt: Date.now(),
          blob: result.blob,
        };
        await saveExportedVideo(videoRec);
        setSavedVideos((prev) => [videoRec, ...prev]);
        setInspectorTab('downloads');

        const a = document.createElement('a');
        a.href = result.url;
        a.download = result.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorBanner(err instanceof Error ? err.message : 'Video export failed.');
        }
      } finally {
        setIsExporting(false);
        setExportProgress(0);
        setExportLabel('');
        exportAbortRef.current = null;
      }
    },
    [
      isExporting,
      isGeneratingVoices,
      pausePlayback,
      generateAllMissingVoices,
      computeTimingsFor,
      scenes,
      settings,
      exportResult,
      audioMap,
      isMuted,
      activeProjectId,
    ]
  );

  const handleDeleteSavedVideo = useCallback((id: string) => {
    void deleteExportedVideo(id);
    setSavedVideos((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const handleApplyPacePreset = useCallback(
    (pace: PaceMode) => {
      pausePlayback();
      const map = pace === 'fast' ? FAST_NARRATIONS : DETAILED_NARRATIONS;
      setScenes((prev) =>
        prev.map((s) => (map[s.id] ? { ...s, narration: map[s.id] } : s))
      );
      setSettings((prev) => ({
        ...prev,
        pace,
        tone: pace === 'fast' ? 'fast' : 'warm',
        speed: pace === 'fast' ? 1.2 : 1.0,
      }));
      setCurrentTime(0);
    },
    [pausePlayback]
  );

  const handleUpdateScene = useCallback((sceneId: string, patch: Partial<TutorialScene>) => {
    setScenes((prev) => prev.map((s) => (s.id === sceneId ? { ...s, ...patch } : s)));
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangeAspect = useCallback((ratio: AspectRatio) => {
    setSettings((prev) => ({ ...prev, aspectRatio: ratio }));
  }, []);

  const handleMoveScene = useCallback((sceneId: string, direction: -1 | 1) => {
    setScenes((prev) => {
      const idx = prev.findIndex((s) => s.id === sceneId);
      const target = idx + direction;
      if (idx <= 0 || target <= 0 || idx >= prev.length - 1 || target >= prev.length - 1) {
        return prev;
      }
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  }, []);

  const handleDeleteScene = useCallback(
    (sceneId: string) => {
      setScenes((prev) => {
        const next = prev.filter((s) => s.id !== sceneId);
        if (selectedSceneId === sceneId && next[0]) {
          setSelectedSceneId(next[0].id);
        }
        return next;
      });
    },
    [selectedSceneId]
  );

  const handleAddScreenshot = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!dataUrl) return;
        const newId = `custom-${Date.now()}`;
        const newScene: TutorialScene = {
          id: newId,
          kind: 'screenshot',
          title: 'New Step',
          shortLabel: 'New Step',
          narration: 'Review the screen and continue to the next step.',
          tips: ['Check the visible details', 'Tap to continue'],
          imageUrl: dataUrl,
          transition: 'scroll-up',
          keyframes: [
            { at: 0.28, x: 0.5, y: 0.45, type: 'move', zoom: 1.04 },
            {
              at: 0.65,
              x: 0.5,
              y: 0.55,
              type: 'highlight',
              zoom: 1.08,
              box: { x: 0.12, y: 0.46, w: 0.76, h: 0.14 },
            },
          ],
          isCustom: true,
        };
        setScenes((prev) => {
          const outroIdx = prev.findIndex((s) => s.kind === 'outro');
          if (outroIdx === -1) return [...prev, newScene];
          return [...prev.slice(0, outroIdx), newScene, ...prev.slice(outroIdx)];
        });
        setSelectedSceneId(newId);
        setInspectorTab('scene');
        setMobilePane('inspector');
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleAnalyzeSceneWithAI = useCallback(
    async (sceneId: string) => {
      const scene = scenes.find((s) => s.id === sceneId);
      if (!scene?.imageUrl) return;
      setIsAnalyzingScene(true);
      setErrorBanner(null);

      try {
        let base64 = '';
        let mimeType = 'image/jpeg';

        if (scene.imageUrl.startsWith('data:')) {
          const match = scene.imageUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            mimeType = match[1];
            base64 = match[2];
          }
        } else {
          const imgResp = await fetch(scene.imageUrl);
          const blob = await imgResp.blob();
          mimeType = blob.type || 'image/jpeg';
          const buf = await blob.arrayBuffer();
          const bytes = new Uint8Array(buf);
          let binary = '';
          for (let i = 0; i < bytes.byteLength; i += 1) {
            binary += String.fromCharCode(bytes[i]);
          }
          base64 = btoa(binary);
        }

        const resp = await fetch(apiUrl('/api/analyze-screenshot'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64,
            mimeType,
            pace: settings.pace,
            context: `${settings.projectTitle} — ${settings.schoolSubtitle}`,
          }),
        });
        const data = await readApiJson<{
          title?: string;
          narration?: string;
          tips?: string[];
          error?: string;
        }>(resp);
        if (!resp.ok || !data.narration) {
          throw new Error(data.error || 'Could not analyze screenshot.');
        }

        setScenes((prev) =>
          prev.map((s) =>
            s.id === sceneId
              ? {
                  ...s,
                  title: data.title || s.title,
                  shortLabel: (data.title || s.shortLabel).slice(0, 18),
                  narration: data.narration || s.narration,
                  tips: data.tips && data.tips.length > 0 ? data.tips : s.tips,
                }
              : s
          )
        );
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Auto-script generation failed.');
      } finally {
        setIsAnalyzingScene(false);
      }
    },
    [scenes, settings.pace, settings.projectTitle, settings.schoolSubtitle]
  );

  // Switch between saved tutorials
  const handleSelectProject = useCallback(
    (projectId: string) => {
      const target = projects.find((p) => p.id === projectId);
      if (!target) return;
      pausePlayback();
      setActiveProjectIdState(target.id);
      setActiveProjectId(target.id);
      setScenes(target.scenes);
      setSettings({ ...DEFAULT_SETTINGS, ...target.settings });
      setSelectedSceneId(target.scenes[0]?.id ?? 'intro');
      setCurrentTime(0);
      setAudioMap({});
      setErrorBanner(null);
    },
    [projects, pausePlayback]
  );

  const handleDeleteProject = useCallback(
    (projectId: string) => {
      void deleteStoredProject(projectId);
      setProjects((prev) => {
        const remaining = prev.filter((p) => p.id !== projectId);
        if (projectId === activeProjectId && remaining[0]) {
          handleSelectProject(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeProjectId, handleSelectProject]
  );

  const handleCreateProject = useCallback(
    async (payload: {
      title: string;
      subtitle: string;
      goal: string;
      pace: PaceMode;
      slides: UploadedDraftSlide[];
      autoScript: boolean;
      includeIntroOutro: boolean;
    }) => {
      setIsCreatingProject(true);
      setCreationStatus('Preparing screenshots...');
      setErrorBanner(null);

      try {
        let resolvedTitle = payload.title.trim();
        const firstThumb = payload.slides[0]?.dataUrl;

        const stepScenes: TutorialScene[] = payload.slides.map((slide, idx) => ({
          id: `step-${Date.now()}-${idx}`,
          kind: 'screenshot',
          title: `Step ${idx + 1}`,
          shortLabel: `Step ${idx + 1}`,
          narration: `Here is step ${idx + 1}. Check the highlighted area and continue.`,
          tips: ['Follow the highlighted area', 'Move to the next step'],
          imageUrl: slide.dataUrl,
          transition: idx === 0 ? 'fade' : 'scroll-up',
          keyframes: [
            { at: 0.25, x: 0.5, y: 0.42, type: 'move', zoom: 1.04 },
            {
              at: 0.65,
              x: 0.5,
              y: 0.52,
              type: 'tap',
              zoom: 1.1,
              box: { x: 0.1, y: 0.44, w: 0.8, h: 0.14 },
            },
          ],
          isCustom: true,
        }));

        if (payload.autoScript) {
          for (let i = 0; i < payload.slides.length; i += 2) {
            setCreationStatus(
              `Analyzing screens & writing AI script (${Math.min(i + 2, payload.slides.length)}/${payload.slides.length})...`
            );
            const batch = payload.slides.slice(i, i + 2);
            await Promise.all(
              batch.map(async (slide, bi) => {
                const sceneIdx = i + bi;
                const match = slide.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
                if (!match) return;
                try {
                  const resp = await fetch(apiUrl('/api/analyze-screenshot'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      imageBase64: match[2],
                      mimeType: match[1],
                      pace: payload.pace,
                      stepIndex: sceneIdx,
                      totalSteps: payload.slides.length,
                      context: payload.goal || resolvedTitle || payload.subtitle,
                    }),
                  });
                  const data = await readApiJson<{
                    tutorialTitle?: string;
                    title?: string;
                    narration?: string;
                    tips?: string[];
                    error?: string;
                  }>(resp);
                  if (!resp.ok) {
                    throw new Error(data.error || `Server error (${resp.status})`);
                  }
                  if (!resolvedTitle && data.tutorialTitle) {
                    resolvedTitle = data.tutorialTitle;
                  }
                  if (data.narration) {
                    stepScenes[sceneIdx] = {
                      ...stepScenes[sceneIdx],
                      title: data.title || stepScenes[sceneIdx].title,
                      shortLabel: (data.title || stepScenes[sceneIdx].shortLabel).slice(0, 18),
                      narration: data.narration,
                      tips:
                        data.tips && data.tips.length > 0
                          ? data.tips
                          : stepScenes[sceneIdx].tips,
                    };
                  }
                } catch {
                  // leave default step text if one screenshot fails analysis
                }
              })
            );
          }
        }

        if (!resolvedTitle) {
          resolvedTitle = payload.goal ? payload.goal.slice(0, 40) : 'New Tutorial';
        }

        const newScenes: TutorialScene[] = [];
        if (payload.includeIntroOutro) {
          newScenes.push({
            id: `intro-${Date.now()}`,
            kind: 'intro',
            title: resolvedTitle,
            shortLabel: 'Intro',
            narration:
              payload.pace === 'fast'
                ? `Welcome! Here is ${resolvedTitle.toLowerCase()}.`
                : `Welcome to ${payload.subtitle}! In this quick guide, I will walk you through ${resolvedTitle.toLowerCase()}.`,
            tips: [payload.subtitle, 'Step-by-step walkthrough'],
            imageUrl: firstThumb,
            transition: 'fade',
            keyframes: [],
          });
        }

        newScenes.push(...stepScenes);

        if (payload.includeIntroOutro) {
          newScenes.push({
            id: `outro-${Date.now()}`,
            kind: 'outro',
            title: 'All Done',
            shortLabel: 'Outro',
            narration:
              payload.pace === 'fast'
                ? 'All done! Thanks for watching.'
                : `You are all set! That completes ${resolvedTitle.toLowerCase()} in ${payload.subtitle}.`,
            tips: ['Process complete', payload.subtitle],
            imageUrl: firstThumb,
            transition: 'fade',
            keyframes: [],
          });
        }

        const newProject: TutorialProject = {
          id: `proj-${Date.now()}`,
          title: resolvedTitle,
          subtitle: payload.subtitle,
          updatedAt: Date.now(),
          scenes: newScenes,
          settings: {
            ...DEFAULT_SETTINGS,
            projectTitle: resolvedTitle,
            schoolSubtitle: payload.subtitle,
            pace: payload.pace,
            tone: payload.pace === 'fast' ? 'fast' : 'warm',
            speed: payload.pace === 'fast' ? 1.2 : 1.0,
          },
          isDefault: false,
        };

        await saveProject(newProject);
        pausePlayback();
        setProjects((prev) => [newProject, ...prev]);
        setActiveProjectIdState(newProject.id);
        setActiveProjectId(newProject.id);
        setScenes(newProject.scenes);
        setSettings(newProject.settings);
        setSelectedSceneId(newProject.scenes[0]?.id ?? '');
        setAudioMap({});
        setCurrentTime(0);
        setIsTutorialsOpen(false);
        setMobilePane('preview');
      } finally {
        setIsCreatingProject(false);
        setCreationStatus('');
      }
    },
    [pausePlayback]
  );

  const handleResetProject = useCallback(() => {
    pausePlayback();
    const def = createDefaultProject();
    setActiveProjectIdState(def.id);
    setActiveProjectId(def.id);
    setScenes(def.scenes);
    setSettings(def.settings);
    setSelectedSceneId(def.scenes[0].id);
    setCurrentTime(0);
    setErrorBanner(null);
    void saveProject(def);
  }, [pausePlayback]);

  const handleStartAutoBuild = useCallback(
    async (payload: AutoBuildPayload) => {
      pausePlayback();
      setIsAutoBuilding(true);
      setAutoBuildError(null);
      setLastBuiltVideo(null);
      setAutoBuildProgress(0.05);
      setAutoBuildStep('Preparing screenshots...');

      try {
        let resolvedTitle = payload.title.trim();
        const firstThumb = payload.slides[0]?.dataUrl;
        const ts = Date.now();

        const stepScenes: TutorialScene[] = payload.slides.map((slide, idx) => ({
          id: `step-${ts}-${idx}`,
          kind: 'screenshot',
          title: `Step ${idx + 1}`,
          shortLabel: `Step ${idx + 1}`,
          narration: `Here is step ${idx + 1}. Review the highlighted area and continue.`,
          tips: ['Follow the highlighted area', 'Move to the next step'],
          imageUrl: slide.dataUrl,
          transition: idx === 0 ? 'fade' : 'scroll-up',
          keyframes: [
            { at: 0.25, x: 0.5, y: 0.42, type: 'move', zoom: 1.04 },
            {
              at: 0.65,
              x: 0.5,
              y: 0.52,
              type: 'tap',
              zoom: 1.1,
              box: { x: 0.1, y: 0.44, w: 0.8, h: 0.14 },
            },
          ],
          isCustom: true,
        }));

        // 1. Analyze screenshots in parallel batches of 2
        let analyzedCount = 0;
        let lastAnalysisError = '';
        const userContext =
          payload.mode === 'command'
            ? payload.command
            : payload.command || resolvedTitle || payload.subtitle;

        for (let i = 0; i < payload.slides.length; i += 2) {
          const batchEnd = Math.min(i + 2, payload.slides.length);
          setAutoBuildStep(
            `AI analyzing screenshots (${i + 1}-${batchEnd} of ${payload.slides.length})...`
          );
          setAutoBuildProgress(0.06 + (i / payload.slides.length) * 0.28);

          const batch = payload.slides.slice(i, batchEnd);
          await Promise.all(
            batch.map(async (slide, bi) => {
              const sceneIdx = i + bi;
              const match = slide.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
              if (!match) return;
              try {
                const resp = await fetch(apiUrl('/api/analyze-screenshot'), {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    imageBase64: match[2],
                    mimeType: match[1],
                    pace: payload.pace,
                    stepIndex: sceneIdx,
                    totalSteps: payload.slides.length,
                    context: userContext,
                  }),
                });
                const data = await readApiJson<{
                  tutorialTitle?: string;
                  title?: string;
                  narration?: string;
                  tips?: string[];
                  error?: string;
                }>(resp);
                if (!resp.ok) {
                  lastAnalysisError = data.error || `Server error (${resp.status})`;
                  return;
                }
                if (!resolvedTitle && data.tutorialTitle) {
                  resolvedTitle = data.tutorialTitle;
                }
                if (data.narration) {
                  analyzedCount += 1;
                  stepScenes[sceneIdx] = {
                    ...stepScenes[sceneIdx],
                    title: data.title || stepScenes[sceneIdx].title,
                    shortLabel: (data.title || stepScenes[sceneIdx].shortLabel).slice(0, 18),
                    narration: data.narration,
                    tips:
                      data.tips && data.tips.length > 0
                        ? data.tips
                        : stepScenes[sceneIdx].tips,
                  };
                }
              } catch (err) {
                lastAnalysisError =
                  err instanceof Error ? err.message : 'Screenshot analysis request failed.';
              }
            })
          );
        }

        if (analyzedCount === 0 && lastAnalysisError) {
          throw new Error(`Could not analyze screenshots: ${lastAnalysisError}`);
        }

        if (!resolvedTitle) {
          resolvedTitle = payload.command ? payload.command.slice(0, 42) : 'New Tutorial';
        }

        const newScenes: TutorialScene[] = [
          {
            id: `intro-${ts}`,
            kind: 'intro',
            title: resolvedTitle,
            shortLabel: 'Intro',
            narration:
              payload.pace === 'fast'
                ? `Welcome! Here is ${resolvedTitle.toLowerCase()}.`
                : `Welcome to ${payload.subtitle}! In this quick guide, I will walk you through ${resolvedTitle.toLowerCase()}.`,
            tips: [payload.subtitle, 'Step-by-step walkthrough'],
            imageUrl: firstThumb,
            transition: 'fade',
            keyframes: [],
          },
          ...stepScenes,
          {
            id: `outro-${ts}`,
            kind: 'outro',
            title: 'All Done',
            shortLabel: 'Outro',
            narration:
              payload.pace === 'fast'
                ? 'All done! Thanks for watching.'
                : `You are all set! That completes ${resolvedTitle.toLowerCase()} in ${payload.subtitle}.`,
            tips: ['Process complete', payload.subtitle],
            imageUrl: firstThumb,
            transition: 'fade',
            keyframes: [],
          },
        ];

        const newSettings: StudioSettings = {
          ...DEFAULT_SETTINGS,
          aspectRatio: payload.aspectRatio,
          pace: payload.pace,
          voice: payload.voice,
          tone: payload.pace === 'fast' ? 'fast' : 'warm',
          speed: payload.pace === 'fast' ? 1.2 : 1.0,
          projectTitle: resolvedTitle,
          schoolSubtitle: payload.subtitle,
        };

        const newProject: TutorialProject = {
          id: `proj-${ts}`,
          title: resolvedTitle,
          subtitle: payload.subtitle,
          updatedAt: Date.now(),
          scenes: newScenes,
          settings: newSettings,
          isDefault: false,
        };

        await saveProject(newProject);
        setProjects((prev) => [newProject, ...prev]);
        setActiveProjectIdState(newProject.id);
        setActiveProjectId(newProject.id);
        setScenes(newScenes);
        setSettings(newSettings);
        setSelectedSceneId(newScenes[0]?.id ?? '');
        setCurrentTime(0);

        // 2. Generate AI voiceovers in parallel batches of 3 (if audio enabled)
        const freshAudioMap: Record<string, SceneAudioEntry> = {};
        if (payload.includeAudio) {
          const ctx = getAudioContext();
          const batchSize = 3;
          for (let i = 0; i < newScenes.length; i += batchSize) {
            const batch = newScenes.slice(i, i + batchSize);
            setAutoBuildStep(
              `Recording AI voiceover (${i + 1}-${Math.min(newScenes.length, i + batchSize)} of ${newScenes.length})...`
            );
            setAutoBuildProgress(0.36 + (i / newScenes.length) * 0.24);

            const entries = await Promise.all(
              batch.map(async (scene) => {
                const sig = getClipSignature(scene.narration, newSettings.voice, newSettings.tone);
                let wavBytes = await loadCachedWav(sig);
                if (!wavBytes) {
                  const resp = await fetch(apiUrl('/api/tts'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      text: scene.narration,
                      voice: newSettings.voice,
                      style: getToneInstruction(newSettings.tone),
                    }),
                  });
                  const data = await readApiJson<{ audioBase64?: string; error?: string }>(resp);
                  if (!resp.ok || !data.audioBase64) {
                    throw new Error(data.error || 'Voiceover generation failed.');
                  }
                  wavBytes = base64ToArrayBuffer(data.audioBase64);
                  await saveCachedWav(sig, wavBytes);
                }
                const buffer = await decodeWavBuffer(ctx, wavBytes);
                return {
                  id: scene.id,
                  entry: {
                    status: 'ready',
                    buffer,
                    wavBytes,
                    duration: buffer.duration,
                    signature: sig,
                  } as SceneAudioEntry,
                };
              })
            );
            entries.forEach(({ id, entry }) => {
              freshAudioMap[id] = entry;
            });
          }
          setAudioMap(freshAudioMap);
        } else {
          setAudioMap({});
        }

        // 3. Preload all scene images cleanly before rendering
        setAutoBuildStep('Preparing video frames...');
        setAutoBuildProgress(0.62);
        const localImages = new Map<string, HTMLImageElement>();
        const uniqueUrls = Array.from(
          new Set(newScenes.map((s) => s.imageUrl).filter(Boolean) as string[])
        );
        await Promise.all(
          uniqueUrls.map(
            (url) =>
              new Promise<void>((resolve) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                  localImages.set(url, img);
                  imagesRef.current.set(url, img);
                  resolve();
                };
                img.onerror = () => resolve();
                img.src = url;
              })
          )
        );
        setImagesVersion((v) => v + 1);

        // 4. Render & record the finished video
        const { timings: exportTimings, totalDuration: exportTotal } = computeTimingsFor(
          newScenes,
          freshAudioMap,
          newSettings
        );
        const controller = new AbortController();
        exportAbortRef.current = controller;
        const result = await exportTutorialVideo({
          timings: exportTimings,
          totalDuration: exportTotal,
          settings: newSettings,
          images: localImages,
          audioMap: freshAudioMap,
          includeAudio: payload.includeAudio,
          onProgress: (frac, label) => {
            setAutoBuildProgress(0.62 + frac * 0.36);
            setAutoBuildStep(label || 'Rendering video...');
          },
          signal: controller.signal,
        });
        exportAbortRef.current = null;

        // 5. Persist finished video in IndexedDB Library
        const videoRec: SavedVideoRecord = {
          id: `vid-${Date.now()}`,
          projectId: newProject.id,
          title: newSettings.projectTitle,
          filename: result.filename,
          extension: result.extension,
          mimeType: result.mimeType,
          aspectRatio: newSettings.aspectRatio,
          hasAudio: payload.includeAudio,
          sizeBytes: result.sizeBytes,
          duration: exportTotal,
          createdAt: Date.now(),
          blob: result.blob,
        };
        await saveExportedVideo(videoRec);
        setSavedVideos((prev) => [videoRec, ...prev]);
        setLastBuiltVideo(videoRec);
        setAutoBuildProgress(1);
        setAutoBuildStep('Done!');
      } catch (err) {
        setAutoBuildError(
          err instanceof Error ? err.message : 'Something went wrong while making the video.'
        );
      } finally {
        setIsAutoBuilding(false);
      }
    },
    [pausePlayback, getAudioContext, computeTimingsFor]
  );

  const navigateTo = useCallback(
    (page: AppPage) => {
      if (page !== 'editor') {
        pausePlayback();
      }
      setActivePage(page);
    },
    [pausePlayback]
  );

  const selectedScene = scenes.find((s) => s.id === selectedSceneId) ?? scenes[0] ?? null;
  const readyVoiceCount = scenes.filter((s) => {
    const sig = getClipSignature(s.narration, settings.voice, settings.tone);
    const e = audioMap[s.id];
    return e?.status === 'ready' && e.signature === sig;
  }).length;

  return (
    <div className="h-screen flex flex-col bg-[#0B1120] text-slate-100 overflow-hidden">
      {/* Top Bar Contract: 3 zones — Wordmark | Concise Nav Links (desktop) | 1 Primary CTA */}
      <header className="h-14 px-4 sm:px-5 flex items-center justify-between gap-4 sm:gap-6 border-b border-slate-800/80 bg-[#0F172A] shrink-0">
        <button
          type="button"
          onClick={() => navigateTo('create')}
          className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Access UG Studio
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium min-w-0 py-1">
          <button
            type="button"
            onClick={() => navigateTo('create')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'create'
                ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Video
          </button>
          <button
            type="button"
            onClick={() => navigateTo('library')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'library'
                ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Library{savedVideos.length > 0 ? ` (${savedVideos.length})` : ''}
          </button>
          <button
            type="button"
            onClick={() => navigateTo('editor')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'editor'
                ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => navigateTo('github')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'github'
                ? 'text-white underline underline-offset-8 decoration-blue-500 decoration-2'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Download HTMLs
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setIsExportOpen(true)}
          disabled={isExporting || isGeneratingVoices || isAutoBuilding}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isExporting || isGeneratingVoices || isAutoBuilding ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          {isExporting ? 'Exporting...' : isGeneratingVoices ? 'Voicing...' : isAutoBuilding ? 'Making...' : 'Export'}
        </button>
      </header>

      {/* Mobile Nav Row — all 4 tabs always visible with zero hidden overflow */}
      <nav className="md:hidden grid grid-cols-4 border-b border-slate-800/80 bg-[#0F172A] text-xs font-medium shrink-0">
        <button
          type="button"
          onClick={() => navigateTo('create')}
          className={`py-2.5 text-center transition-colors cursor-pointer ${
            activePage === 'create'
              ? 'text-white border-b-2 border-blue-500'
              : 'text-slate-400'
          }`}
        >
          Create
        </button>
        <button
          type="button"
          onClick={() => navigateTo('library')}
          className={`py-2.5 text-center transition-colors cursor-pointer ${
            activePage === 'library'
              ? 'text-white border-b-2 border-blue-500'
              : 'text-slate-400'
          }`}
        >
          Library{savedVideos.length > 0 ? ` (${savedVideos.length})` : ''}
        </button>
        <button
          type="button"
          onClick={() => navigateTo('editor')}
          className={`py-2.5 text-center transition-colors cursor-pointer ${
            activePage === 'editor'
              ? 'text-white border-b-2 border-blue-500'
              : 'text-slate-400'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => navigateTo('github')}
          className={`py-2.5 text-center transition-colors cursor-pointer ${
            activePage === 'github'
              ? 'text-white border-b-2 border-blue-500'
              : 'text-blue-300'
          }`}
        >
          HTMLs
        </button>
      </nav>

      {/* Main Page View */}
      {activePage === 'create' && (
        <CreateVideoView
          isBuilding={isAutoBuilding}
          buildStep={autoBuildStep}
          buildProgress={autoBuildProgress}
          buildError={autoBuildError}
          lastBuiltVideo={lastBuiltVideo}
          onStartAutoBuild={handleStartAutoBuild}
          onOpenLibrary={() => navigateTo('library')}
          onOpenEditor={() => navigateTo('editor')}
          onClearError={() => setAutoBuildError(null)}
        />
      )}

      {activePage === 'library' && (
        <LibraryView
          savedVideos={savedVideos}
          projects={projects}
          activeProjectId={activeProjectId}
          onCreateNew={() => navigateTo('create')}
          onDeleteVideo={handleDeleteSavedVideo}
          onOpenProject={(projId) => {
            handleSelectProject(projId);
            navigateTo('editor');
          }}
          onDeleteProject={handleDeleteProject}
        />
      )}

      {activePage === 'github' && (
        <GitHubFilesView
          onDownloadStandaloneHtml={() => void handleStartExport('html')}
          isBusy={isExporting || isGeneratingVoices || isAutoBuilding}
        />
      )}

      {activePage === 'editor' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Mobile pane tabs for the 3-column Editor */}
          <div className="lg:hidden flex items-center gap-4 px-4 py-2 border-b border-slate-800/80 bg-[#0F172A]/80 overflow-x-auto text-xs font-medium shrink-0">
            <button
              type="button"
              onClick={() => setMobilePane('storyboard')}
              className={`whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
                mobilePane === 'storyboard' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400'
              }`}
            >
              Scenes
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('preview')}
              className={`whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
                mobilePane === 'preview' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400'
              }`}
            >
              Preview
            </button>
            <button
              type="button"
              onClick={() => {
                setInspectorTab('scene');
                setMobilePane('inspector');
              }}
              className={`whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
                mobilePane === 'inspector' && inspectorTab === 'scene'
                  ? 'text-white border-b-2 border-blue-500'
                  : 'text-slate-400'
              }`}
            >
              Script
            </button>
            <button
              type="button"
              onClick={() => {
                setInspectorTab('voice');
                setMobilePane('inspector');
              }}
              className={`whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
                mobilePane === 'inspector' && inspectorTab === 'voice'
                  ? 'text-white border-b-2 border-blue-500'
                  : 'text-slate-400'
              }`}
            >
              Voice
            </button>
            <button
              type="button"
              onClick={() => {
                setInspectorTab('downloads');
                setMobilePane('inspector');
              }}
              className={`whitespace-nowrap shrink-0 pb-1 cursor-pointer ${
                mobilePane === 'inspector' && inspectorTab === 'downloads'
                  ? 'text-emerald-300 border-b-2 border-emerald-500'
                  : 'text-slate-400'
              }`}
            >
              Downloads
            </button>
          </div>

          <div className="flex-1 flex min-h-0 overflow-hidden">
        <div
          className={`${
            mobilePane === 'storyboard' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-72 xl:w-80 shrink-0 min-h-0`}
        >
          <div className="w-full h-full min-h-0">
            <StoryboardPanel
              scenes={scenes}
              timings={timings}
              totalDuration={totalDuration}
              selectedSceneId={selectedSceneId}
              audioMap={audioMap}
              settings={settings}
              onSelectScene={(id) => {
                handleSelectScene(id);
                setMobilePane('preview');
              }}
              onMoveScene={handleMoveScene}
              onDeleteScene={handleDeleteScene}
              onAddScreenshot={handleAddScreenshot}
            />
          </div>
        </div>

        <div
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-1 min-w-0 min-h-0`}
        >
          <VideoStage
            canvasRef={canvasRef}
            settings={settings}
            timings={timings}
            totalDuration={totalDuration}
            currentTime={currentTime}
            isPlaying={isPlaying}
            isMuted={isMuted}
            audioMap={audioMap}
            isGeneratingVoices={isGeneratingVoices}
            voiceProgressLabel={voiceProgressLabel}
            isExporting={isExporting}
            exportProgress={exportProgress}
            exportLabel={exportLabel}
            exportResult={exportResult}
            errorBanner={errorBanner}
            onTogglePlay={handleTogglePlay}
            onSeek={handleSeek}
            onSkipPrev={handleSkipPrev}
            onSkipNext={handleSkipNext}
            onToggleMute={() => setIsMuted((m) => !m)}
            onChangeAspect={handleChangeAspect}
            onChangeSpeed={(speed) => handleUpdateSettings({ speed })}
            onGenerateAllVoices={() => void generateAllMissingVoices()}
            onCancelExport={() => exportAbortRef.current?.abort()}
            onDismissResult={() => {
              if (exportResult) URL.revokeObjectURL(exportResult.url);
              setExportResult(null);
            }}
            onDismissError={() => setErrorBanner(null)}
            onOpenDownloads={() => {
              setInspectorTab('downloads');
              setMobilePane('inspector');
            }}
          />
        </div>

        <div
          className={`${
            mobilePane === 'inspector' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-80 xl:w-[340px] shrink-0 min-h-0`}
        >
          <div className="w-full h-full min-h-0">
            <InspectorPanel
              activeTab={inspectorTab}
              onChangeTab={setInspectorTab}
              scene={selectedScene}
              audioEntry={selectedScene ? audioMap[selectedScene.id] : undefined}
              settings={settings}
              savedVideos={savedVideos}
              isExporting={isExporting}
              isGeneratingVoices={isGeneratingVoices}
              isAnalyzingScene={isAnalyzingScene}
              onUpdateScene={handleUpdateScene}
              onUpdateSettings={handleUpdateSettings}
              onGenerateSceneVoice={(id) => void handleGenerateSceneVoice(id)}
              onGenerateAllVoices={() => void generateAllMissingVoices()}
              onPreviewSceneAudio={(id) => void handlePreviewSceneAudio(id)}
              onAnalyzeSceneWithAI={(id) => void handleAnalyzeSceneWithAI(id)}
              onDownloadVoiceoverWav={() => void handleStartExport('audio-only')}
              onStartExport={(mode) => void handleStartExport(mode)}
              onDeleteSavedVideo={handleDeleteSavedVideo}
              onApplyPacePreset={handleApplyPacePreset}
              onResetProject={handleResetProject}
              isDefaultProject={activeProjectId === DEFAULT_PROJECT_ID}
              readyVoiceCount={readyVoiceCount}
              totalScenes={scenes.length}
            />
          </div>
        </div>
          </div>
        </div>
      )}

      <TutorialsModal
        isOpen={isTutorialsOpen}
        projects={projects}
        activeProjectId={activeProjectId}
        isCreating={isCreatingProject}
        creationStatus={creationStatus}
        onClose={() => setIsTutorialsOpen(false)}
        onSelectProject={handleSelectProject}
        onDeleteProject={handleDeleteProject}
        onCreateProject={handleCreateProject}
      />

      <ExportModal
        isOpen={isExportOpen}
        settings={settings}
        scenes={scenes}
        totalDuration={totalDuration}
        readyVoiceCount={readyVoiceCount}
        onClose={() => setIsExportOpen(false)}
        onChangeAspect={handleChangeAspect}
        onStartExport={(mode) => void handleStartExport(mode)}
      />
    </div>
  );
}
