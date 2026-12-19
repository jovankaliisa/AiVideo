export type AspectRatio = '9:16' | '16:9';

export type VoiceId = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';

export type VoiceToneId = 'fast' | 'warm' | 'direct';

export type PaceMode = 'fast' | 'detailed';

export type TransitionStyle = 'fade' | 'scroll-up' | 'slide-left';

export type SceneKind = 'intro' | 'screenshot' | 'outro';

export type ExportMode = 'video-with-audio' | 'video-only' | 'audio-only' | 'html';

export interface HighlightBox {
  x: number; // normalized 0..1 on the screenshot
  y: number;
  w: number;
  h: number;
  label?: string;
}

export interface ActionKeyframe {
  /** Normalized progress within the scene (0..1) */
  at: number;
  /** Target cursor coordinates (normalized 0..1 on screenshot) */
  x: number;
  y: number;
  /** Visual interaction type */
  type: 'move' | 'tap' | 'scroll' | 'highlight';
  /** Optional spotlight rectangle shown when reaching this keyframe */
  box?: HighlightBox;
  /** Optional zoom level toward target (1.0 = full frame) */
  zoom?: number;
  /** Accent color override for celebratory actions (e.g. final Save button) */
  accent?: 'blue' | 'emerald';
}

export interface TutorialScene {
  id: string;
  kind: SceneKind;
  title: string;
  shortLabel: string;
  narration: string;
  tips: string[];
  imageUrl?: string;
  transition: TransitionStyle;
  keyframes: ActionKeyframe[];
  /** Optional user-uploaded image stored as data URL for custom tutorials */
  isCustom?: boolean;
}

export type AudioStatus = 'idle' | 'generating' | 'ready' | 'error';

export interface SceneAudioEntry {
  status: AudioStatus;
  buffer?: AudioBuffer;
  wavBytes?: ArrayBuffer;
  duration?: number;
  error?: string;
  /** Cache signature matching narration + voice + tone */
  signature?: string;
}

export interface StudioSettings {
  aspectRatio: AspectRatio;
  voice: VoiceId;
  tone: VoiceToneId;
  pace: PaceMode;
  speed: number; // 1.0 | 1.15 | 1.25 | 1.4 | 1.5
  showCaptions: boolean;
  showCursor: boolean;
  showSpotlights: boolean;
  showChapterOverlay: boolean;
  projectTitle: string;
  schoolSubtitle: string;
}

export interface TutorialProject {
  id: string;
  title: string;
  subtitle: string;
  updatedAt: number;
  scenes: TutorialScene[];
  settings: StudioSettings;
  isDefault?: boolean;
}

export interface VoiceOption {
  id: VoiceId;
  name: string;
  description: string;
}

export interface ToneOption {
  id: VoiceToneId;
  label: string;
  instruction: string;
}
