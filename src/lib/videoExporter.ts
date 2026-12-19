import type { SceneAudioEntry, StudioSettings } from '../types';
import {
  getCanvasDimensions,
  renderTutorialFrame,
  type SceneTiming,
} from './videoRenderer';

export interface ExportResult {
  blob: Blob;
  url: string;
  extension: 'mp4' | 'webm';
  mimeType: string;
  filename: string;
  sizeBytes: number;
  hasAudio: boolean;
}

export function getSupportedVideoMime(includeAudio: boolean): {
  mimeType: string;
  extension: 'mp4' | 'webm';
} {
  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = includeAudio
    ? [
        { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
        { mimeType: 'video/mp4', extension: 'mp4' },
        { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
        { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
        { mimeType: 'video/webm', extension: 'webm' },
      ]
    : [
        { mimeType: 'video/mp4;codecs=avc1.42E01E', extension: 'mp4' },
        { mimeType: 'video/mp4', extension: 'mp4' },
        { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
        { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
        { mimeType: 'video/webm', extension: 'webm' },
      ];

  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function exportTutorialVideo(options: {
  timings: SceneTiming[];
  totalDuration: number;
  settings: StudioSettings;
  images: Map<string, HTMLImageElement>;
  audioMap: Record<string, SceneAudioEntry>;
  includeAudio: boolean;
  onProgress: (fraction: number, currentLabel: string) => void;
  signal: AbortSignal;
}): Promise<ExportResult> {
  const {
    timings,
    totalDuration,
    settings,
    images,
    audioMap,
    includeAudio,
    onProgress,
    signal,
  } = options;

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser. Try Chrome, Edge, or Safari.');
  }

  const { width, height } = getCanvasDimensions(settings.aspectRatio);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize video canvas context.');
  }

  const videoStream = canvas.captureStream(30);
  let audioCtx: AudioContext | null = null;
  const audioSources: AudioBufferSourceNode[] = [];
  let silenceOsc: OscillatorNode | null = null;
  let combinedStream: MediaStream;

  if (includeAudio) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioCtx();
    await audioCtx.resume();
    const audioDest = audioCtx.createMediaStreamDestination();

    const silenceGain = audioCtx.createGain();
    silenceGain.gain.value = 0;
    silenceOsc = audioCtx.createOscillator();
    silenceOsc.connect(silenceGain);
    silenceGain.connect(audioDest);
    silenceOsc.start();

    combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const startAudioTime = audioCtx.currentTime + 0.08;
    const rate = Math.max(0.8, Math.min(1.6, settings.speed || 1));
    for (const timing of timings) {
      const entry = audioMap[timing.scene.id];
      if (entry?.buffer) {
        const src = audioCtx.createBufferSource();
        src.buffer = entry.buffer;
        src.playbackRate.value = rate;
        src.connect(audioDest);
        src.start(startAudioTime + timing.start);
        audioSources.push(src);
      }
    }
  } else {
    combinedStream = new MediaStream([...videoStream.getVideoTracks()]);
  }

  const { mimeType, extension } = getSupportedVideoMime(includeAudio);
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: settings.aspectRatio === '9:16' ? 3_800_000 : 4_200_000,
    ...(includeAudio ? { audioBitsPerSecond: 128_000 } : {}),
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  renderTutorialFrame(ctx, timings, totalDuration, 0, settings, images);

  const recordingFinished = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      if (signal.aborted) {
        reject(new Error('Export cancelled.'));
        return;
      }
      resolve(new Blob(chunks, { type: mimeType }));
    };
    recorder.onerror = () => {
      reject(new Error('Recording failed during video export.'));
    };
  });

  recorder.start(250);
  const startPerf = performance.now() + 80;

  await new Promise<void>((resolve, reject) => {
    let rafId = 0;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      for (const s of audioSources) {
        try {
          s.stop();
        } catch {
          // already stopped
        }
      }
      try {
        silenceOsc?.stop();
      } catch {
        // already stopped
      }
    };

    const onAbort = () => {
      cleanup();
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      reject(new Error('Export cancelled.'));
    };

    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });

    const tick = () => {
      if (signal.aborted) return;
      const elapsed = Math.max(0, (performance.now() - startPerf) / 1000);
      renderTutorialFrame(ctx, timings, totalDuration, elapsed, settings, images);

      const activeTiming =
        timings.find((t) => elapsed >= t.start && elapsed < t.end) ?? timings[timings.length - 1];
      onProgress(
        Math.min(1, elapsed / Math.max(0.1, totalDuration)),
        activeTiming?.scene.shortLabel ?? 'Finishing'
      );

      if (elapsed >= totalDuration + 0.12) {
        signal.removeEventListener('abort', onAbort);
        cleanup();
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
        resolve();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });

  const blob = await recordingFinished;
  if (audioCtx) {
    await audioCtx.close();
  }

  const safeName =
    settings.projectTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'access-ug-tutorial';
  const suffix = includeAudio ? '' : '-video-only';
  const filename = `${safeName}-${settings.aspectRatio.replace(':', 'x')}${suffix}.${extension}`;
  const url = URL.createObjectURL(blob);

  return {
    blob,
    url,
    extension,
    mimeType,
    filename,
    sizeBytes: blob.size,
    hasAudio: includeAudio,
  };
}

/** Merge all ready AudioBuffers (applying playbackRate) into a single downloadable WAV file. */
export async function exportCombinedVoiceoverWav(
  timings: SceneTiming[],
  totalDuration: number,
  audioMap: Record<string, SceneAudioEntry>,
  projectTitle: string,
  speed = 1
): Promise<{ url: string; filename: string; sizeBytes: number }> {
  const sampleRate = 24000;
  const totalSamples = Math.max(1, Math.ceil(totalDuration * sampleRate));
  const offline = new OfflineAudioContext(1, totalSamples, sampleRate);
  const rate = Math.max(0.8, Math.min(1.6, speed || 1));

  let anyAudio = false;
  for (const timing of timings) {
    const entry = audioMap[timing.scene.id];
    if (entry?.buffer) {
      anyAudio = true;
      const src = offline.createBufferSource();
      src.buffer = entry.buffer;
      src.playbackRate.value = rate;
      src.connect(offline.destination);
      src.start(timing.start);
    }
  }

  if (!anyAudio) {
    throw new Error('No AI voiceover clips are ready yet. Generate voiceover first.');
  }

  const rendered = await offline.startRendering();
  const wavBlob = audioBufferToWavBlob(rendered);
  const safeName =
    projectTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'access-ug-voiceover';

  return {
    url: URL.createObjectURL(wavBlob),
    filename: `${safeName}-voiceover.wav`,
    sizeBytes: wavBlob.size,
  };
}

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const byteLength = 44 + samples.length * 2;
  const arrayBuffer = new ArrayBuffer(byteLength);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}
