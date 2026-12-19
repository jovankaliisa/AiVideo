import type { StudioSettings, ToneOption, TutorialProject, TutorialScene, VoiceOption } from '../types';

export const VOICE_OPTIONS: VoiceOption[] = [
  { id: 'Kore', name: 'Kore', description: 'Warm, clear female presenter' },
  { id: 'Zephyr', name: 'Zephyr', description: 'Bright, approachable guide' },
  { id: 'Puck', name: 'Puck', description: 'Friendly, energetic male host' },
  { id: 'Charon', name: 'Charon', description: 'Calm, authoritative narrator' },
  { id: 'Fenrir', name: 'Fenrir', description: 'Steady, instructional voice' },
];

export const TONE_OPTIONS: ToneOption[] = [
  {
    id: 'fast',
    label: 'Fast & Welcoming',
    instruction:
      'Warm, welcoming, crisp, and brisk tutorial narrator speaking naturally at a quick, lively pace with zero long pauses.',
  },
  {
    id: 'warm',
    label: 'Warm & Relaxed',
    instruction:
      'Warm, welcoming, clear, and encouraging school software tutorial guide speaking at a relaxed, easy-to-follow pace.',
  },
  {
    id: 'direct',
    label: 'Clear & Direct',
    instruction:
      'Crisp, calm, step-by-step instructional narrator with clear enunciation.',
  },
];

export const SPEED_OPTIONS = [1.0, 1.15, 1.25, 1.4, 1.5];

export const DEFAULT_SETTINGS: StudioSettings = {
  aspectRatio: '9:16',
  voice: 'Kore',
  tone: 'fast',
  pace: 'fast',
  speed: 1.2,
  showCaptions: true,
  showCursor: true,
  showSpotlights: true,
  showChapterOverlay: true,
  projectTitle: 'How to Add a Student',
  schoolSubtitle: 'Access UG · Kalaso Secondary School',
};

const screenshotAsset = (filename: string) =>
  `${import.meta.env.BASE_URL}assets/aistudio/${filename}`;

/** Snappy ~16-20 second narration scripts (welcoming + concise) */
export const FAST_NARRATIONS: Record<string, string> = {
  intro: 'Welcome to Access UG! Watch how to add a student fast.',
  'step-1-dashboard': 'Tap the menu button at top left.',
  'step-2-menu': 'Under People, choose Students.',
  'step-3-students-top': 'Scroll down the Students page.',
  'step-4-add-button': 'Tap Add Student.',
  'step-5-student-details': 'Enter student details, generate password, and pick class.',
  'step-6-parent-details': 'Scroll down for parent name and username.',
  'step-7-save': 'Add phone, tap Generate Code, then Save Student!',
  outro: 'Done! Both logins are ready.',
};

/** Richer ~45-55 second detailed walkthrough scripts */
export const DETAILED_NARRATIONS: Record<string, string> = {
  intro:
    'Welcome to Access UG, your School Control Portal! In this guide, I will walk you through adding a new student and creating both student and parent logins.',
  'step-1-dashboard':
    'Starting from your Kalaso Secondary School dashboard, tap the menu button at the top left corner.',
  'step-2-menu':
    'In the side menu, look under People and Directory, and tap Students to open learner records.',
  'step-3-students-top':
    'Here you can export records to Excel, search learners, or filter by class. Scroll down to find the registration button.',
  'step-4-add-button':
    'Right below the Refresh button, tap Add Student to open the enrollment form.',
  'step-5-student-details':
    'Fill in first name, last name, username, and login email. Tap Generate for a strong password, verify the school, and pick their class or stream.',
  'step-6-parent-details':
    'Scroll down to add gender, date of birth, and address. Next, fill in the parent or guardian name, username, and optional email.',
  'step-7-save':
    'Finally, enter the parent phone number and confirm SchoolPay. Tap Generate Code, then click Save Student and Create Logins.',
  outro:
    'And that is it! The new student, parent login account, and payment code are now ready in Access UG.',
};

export const INITIAL_SCENES: TutorialScene[] = [
  {
    id: 'intro',
    kind: 'intro',
    title: 'Welcome to Access UG',
    shortLabel: 'Intro',
    narration: FAST_NARRATIONS.intro,
    tips: [
      'School Control Portal quick guide',
      'Enroll learners and link parents fast',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110650_fdf83642.jpg'),
    transition: 'fade',
    keyframes: [],
  },
  {
    id: 'step-1-dashboard',
    kind: 'screenshot',
    title: 'Open the Menu',
    shortLabel: 'Dashboard',
    narration: FAST_NARRATIONS['step-1-dashboard'],
    tips: [
      'Start on the School Dashboard',
      'Tap the top-left menu icon',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110650_fdf83642.jpg'),
    transition: 'fade',
    keyframes: [
      {
        at: 0.12,
        x: 0.5,
        y: 0.34,
        type: 'highlight',
        zoom: 1.04,
        box: { x: 0.036, y: 0.145, w: 0.928, h: 0.365, label: 'Dashboard' },
      },
      {
        at: 0.5,
        x: 0.12,
        y: 0.086,
        type: 'move',
        zoom: 1.12,
      },
      {
        at: 0.68,
        x: 0.12,
        y: 0.086,
        type: 'tap',
        zoom: 1.18,
        box: { x: 0.068, y: 0.06, w: 0.104, h: 0.052, label: 'Menu' },
      },
    ],
  },
  {
    id: 'step-2-menu',
    kind: 'screenshot',
    title: 'Select Students',
    shortLabel: 'Students Menu',
    narration: FAST_NARRATIONS['step-2-menu'],
    tips: [
      'Find People & Directory',
      'Tap Students to open records',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110655_ec41a1e9.jpg'),
    transition: 'slide-left',
    keyframes: [
      {
        at: 0.18,
        x: 0.35,
        y: 0.48,
        type: 'move',
        zoom: 1.03,
      },
      {
        at: 0.56,
        x: 0.32,
        y: 0.602,
        type: 'tap',
        zoom: 1.14,
        box: { x: 0.035, y: 0.576, w: 0.665, h: 0.054, label: 'Students' },
      },
    ],
  },
  {
    id: 'step-3-students-top',
    kind: 'screenshot',
    title: 'Scroll Down',
    shortLabel: 'Students Page',
    narration: FAST_NARRATIONS['step-3-students-top'],
    tips: [
      'Export to Excel or filter by class',
      'Scroll down to enroll a new student',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110700_e23f7850.jpg'),
    transition: 'slide-left',
    keyframes: [
      {
        at: 0.12,
        x: 0.5,
        y: 0.72,
        type: 'scroll',
        zoom: 1.02,
      },
      {
        at: 0.85,
        x: 0.5,
        y: 0.24,
        type: 'scroll',
        zoom: 1.04,
      },
    ],
  },
  {
    id: 'step-4-add-button',
    kind: 'screenshot',
    title: 'Tap Add Student',
    shortLabel: 'Add Student',
    narration: FAST_NARRATIONS['step-4-add-button'],
    tips: [
      'Find Add Student below Refresh',
      'Tap to open enrollment form',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110705_43ab6559.jpg'),
    transition: 'scroll-up',
    keyframes: [
      {
        at: 0.22,
        x: 0.5,
        y: 0.471,
        type: 'move',
        zoom: 1.08,
      },
      {
        at: 0.54,
        x: 0.5,
        y: 0.471,
        type: 'tap',
        zoom: 1.16,
        box: { x: 0.075, y: 0.442, w: 0.85, h: 0.057, label: 'Add Student' },
      },
    ],
  },
  {
    id: 'step-5-student-details',
    kind: 'screenshot',
    title: 'Student Login Info',
    shortLabel: 'Student Info',
    narration: FAST_NARRATIONS['step-5-student-details'],
    tips: [
      'Fill name, username, and email',
      'Generate password & select class',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110710_f5204c78.jpg'),
    transition: 'fade',
    keyframes: [
      {
        at: 0.1,
        x: 0.45,
        y: 0.245,
        type: 'highlight',
        zoom: 1.06,
        box: { x: 0.09, y: 0.218, w: 0.82, h: 0.055, label: 'First Name *' },
      },
      {
        at: 0.42,
        x: 0.5,
        y: 0.725,
        type: 'tap',
        zoom: 1.12,
        box: { x: 0.09, y: 0.698, w: 0.82, h: 0.054, label: 'Generate' },
      },
      {
        at: 0.76,
        x: 0.48,
        y: 0.93,
        type: 'highlight',
        zoom: 1.1,
        box: { x: 0.09, y: 0.903, w: 0.82, h: 0.055, label: 'Class / Stream *' },
      },
    ],
  },
  {
    id: 'step-6-parent-details',
    kind: 'screenshot',
    title: 'Parent Information',
    shortLabel: 'Parent Info',
    narration: FAST_NARRATIONS['step-6-parent-details'],
    tips: [
      'Add profile details as needed',
      'Enter required Parent Name & Username',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110717_b50ec611.jpg'),
    transition: 'scroll-up',
    keyframes: [
      {
        at: 0.12,
        x: 0.48,
        y: 0.25,
        type: 'scroll',
        zoom: 1.04,
      },
      {
        at: 0.46,
        x: 0.46,
        y: 0.53,
        type: 'highlight',
        zoom: 1.1,
        box: { x: 0.09, y: 0.503, w: 0.82, h: 0.055, label: 'Parent Name *' },
      },
      {
        at: 0.78,
        x: 0.46,
        y: 0.635,
        type: 'highlight',
        zoom: 1.1,
        box: { x: 0.09, y: 0.608, w: 0.82, h: 0.055, label: 'Parent Username *' },
      },
    ],
  },
  {
    id: 'step-7-save',
    kind: 'screenshot',
    title: 'Generate Code & Save',
    shortLabel: 'Save & Finish',
    narration: FAST_NARRATIONS['step-7-save'],
    tips: [
      'Add phone & confirm SchoolPay',
      'Generate Code, then Save Student',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110721_6df6d987.jpg'),
    transition: 'scroll-up',
    keyframes: [
      {
        at: 0.12,
        x: 0.45,
        y: 0.506,
        type: 'highlight',
        zoom: 1.08,
        box: { x: 0.09, y: 0.478, w: 0.82, h: 0.055, label: 'Parent Phone *' },
      },
      {
        at: 0.44,
        x: 0.5,
        y: 0.775,
        type: 'tap',
        zoom: 1.12,
        box: { x: 0.09, y: 0.747, w: 0.82, h: 0.056, label: 'Generate Code' },
      },
      {
        at: 0.74,
        x: 0.602,
        y: 0.914,
        type: 'tap',
        zoom: 1.18,
        accent: 'emerald',
        box: { x: 0.296, y: 0.885, w: 0.614, h: 0.058, label: 'Save Student' },
      },
    ],
  },
  {
    id: 'outro',
    kind: 'outro',
    title: 'Student Enrolled',
    shortLabel: 'Outro',
    narration: FAST_NARRATIONS.outro,
    tips: [
      'Student & parent logins created',
      'Unique payment code assigned',
    ],
    imageUrl: screenshotAsset('Screenshot_20261219-110650_fdf83642.jpg'),
    transition: 'fade',
    keyframes: [],
  },
];

export const DEFAULT_PROJECT_ID = 'access-ug-add-student';

export function createDefaultProject(): TutorialProject {
  return {
    id: DEFAULT_PROJECT_ID,
    title: DEFAULT_SETTINGS.projectTitle,
    subtitle: DEFAULT_SETTINGS.schoolSubtitle,
    updatedAt: Date.now(),
    scenes: INITIAL_SCENES,
    settings: DEFAULT_SETTINGS,
    isDefault: true,
  };
}
