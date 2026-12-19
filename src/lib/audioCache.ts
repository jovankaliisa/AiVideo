import type { ToneOption, VoiceId, VoiceToneId } from '../types';
import { TONE_OPTIONS } from '../data/accessUgTutorial';

const DB_NAME = 'access_ug_tutorial_audio_v1';
const STORE_NAME = 'clips';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function getClipSignature(text: string, voice: VoiceId, tone: VoiceToneId): string {
  return `${voice}::${tone}::${text.trim()}`;
}

export function getToneInstruction(tone: VoiceToneId): string {
  const found: ToneOption | undefined = TONE_OPTIONS.find((t) => t.id === tone);
  return found?.instruction ?? TONE_OPTIONS[0].instruction;
}

export async function saveCachedWav(signature: string, wavBytes: ArrayBuffer): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(wavBytes.slice(0), signature);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Cache failure should not block playback
  }
}

export async function loadCachedWav(signature: string): Promise<ArrayBuffer | null> {
  try {
    const db = await openDb();
    const result = await new Promise<ArrayBuffer | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(signature);
      req.onsuccess = () => {
        const val = req.result;
        resolve(val instanceof ArrayBuffer ? val : null);
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function decodeWavBuffer(
  audioCtx: AudioContext,
  wavBytes: ArrayBuffer
): Promise<AudioBuffer> {
  return audioCtx.decodeAudioData(wavBytes.slice(0));
}

export function estimateNarrationDuration(
  narration: string,
  kind: 'intro' | 'screenshot' | 'outro',
  pace: 'fast' | 'detailed' = 'fast',
  speed = 1.2
): number {
  const words = narration.trim().split(/\s+/).filter(Boolean).length;
  const wordsPerSec = pace === 'fast' ? 3.2 : 2.55;
  const minDur = pace === 'fast' ? (kind === 'outro' ? 1.5 : 1.7) : kind === 'intro' ? 3.6 : 3.2;
  const pad = pace === 'fast' ? 0.25 : 0.65;
  const raw = Math.max(minDur, words / wordsPerSec + pad);
  return Number((raw / Math.max(0.8, speed)).toFixed(2));
}

export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
