import type { SceneAudioEntry, StudioSettings, TutorialScene } from '../types';
import { getClipSignature } from './audioCache';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function imageUrlToDataUrl(url: string): Promise<string> {
  if (url.startsWith('data:')) return url;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('Could not load screenshot image.');
  const blob = await resp.blob();
  const buf = await blob.arrayBuffer();
  const mime = blob.type || 'image/jpeg';
  return `data:${mime};base64,${arrayBufferToBase64(buf)}`;
}

function escapeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface HtmlExportResult {
  blob: Blob;
  url: string;
  filename: string;
  sizeBytes: number;
}

/**
 * Build a complete, standalone single-file HTML tutorial player with:
 * - Embedded screenshots (data URLs)
 * - Embedded AI voiceover clips (base64 WAV)
 * - Smooth animated Canvas player (zoom, pan, scroll, cursor, ripples, captions)
 * - Speed selector (1.0x - 1.5x) & 9:16 / 16:9 switcher
 * - Built-in Download Video button (MediaRecorder) + Step-by-step Support Guide
 */
export async function exportStandaloneHtmlTutorial(options: {
  scenes: TutorialScene[];
  settings: StudioSettings;
  audioMap: Record<string, SceneAudioEntry>;
}): Promise<HtmlExportResult> {
  const { scenes, settings, audioMap } = options;

  const embeddedImages: Record<string, string> = {};
  for (const scene of scenes) {
    if (scene.imageUrl && !embeddedImages[scene.imageUrl]) {
      try {
        embeddedImages[scene.imageUrl] = await imageUrlToDataUrl(scene.imageUrl);
      } catch {
        // leave missing image graceful
      }
    }
  }

  const packedScenes = scenes.map((scene) => {
    const entry = audioMap[scene.id];
    const sig = getClipSignature(scene.narration, settings.voice, settings.tone);
    const hasFreshWav = entry?.status === 'ready' && entry.signature === sig && entry.wavBytes;
    return {
      id: scene.id,
      kind: scene.kind,
      title: scene.title,
      shortLabel: scene.shortLabel,
      narration: scene.narration,
      tips: scene.tips,
      transition: scene.transition,
      keyframes: scene.keyframes,
      imageDataUrl: scene.imageUrl ? embeddedImages[scene.imageUrl] ?? '' : '',
      audioBase64: hasFreshWav && entry.wavBytes ? arrayBufferToBase64(entry.wavBytes) : '',
      audioDuration: hasFreshWav && entry.duration ? entry.duration : 0,
    };
  });

  const safeTitle = escapeHtmlText(settings.projectTitle);
  const safeSubtitle = escapeHtmlText(settings.schoolSubtitle);

  const stepsHtml = scenes
    .filter((s) => s.kind === 'screenshot')
    .map(
      (s, i) => `
      <div class="step-row">
        <div class="step-num">${i + 1}</div>
        <div>
          <div class="step-title">${escapeHtmlText(s.title)}</div>
          <div class="step-desc">${escapeHtmlText(s.narration)}</div>
        </div>
      </div>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — ${safeSubtitle}</title>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #0B1120; color: #F1F5F9; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; min-height: 100vh; }
    .topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; background: #0F172A; border-bottom: 1px solid rgba(148,163,184,0.16); position: sticky; top: 0; z-index: 10; }
    .brand { font-weight: 700; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .actions { display: flex; align-items: center; gap: 8px; flex-wrap: nowrap; }
    button, select, a.btn { font: inherit; font-size: 12px; font-weight: 600; border: 1px solid rgba(148,163,184,0.22); background: #1E293B; color: #F8FAFC; padding: 8px 12px; border-radius: 8px; cursor: pointer; text-decoration: none; white-space: nowrap; }
    button:hover, a.btn:hover { background: #334155; }
    button.primary, a.btn.primary { background: #2563EB; border-color: #2563EB; color: #FFFFFF; }
    button.primary:hover, a.btn.primary:hover { background: #3B82F6; }
    button.emerald { background: #059669; border-color: #059669; color: #FFFFFF; }
    button:disabled { opacity: 0.55; cursor: not-allowed; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 24px 16px 56px; display: grid; grid-template-columns: 1fr 340px; gap: 24px; align-items: start; }
    @media (max-width: 900px) { .wrap { grid-template-columns: 1fr; } }
    .stage-card { background: #0F172A; border: 1px solid rgba(148,163,184,0.16); border-radius: 14px; overflow: hidden; }
    .canvas-box { display: flex; justify-content: center; align-items: center; padding: 18px; background: #080F1D; }
    canvas { max-width: 100%; max-height: 70vh; border-radius: 12px; box-shadow: 0 20px 50px rgba(0,0,0,0.65); cursor: pointer; background: #050E1E; }
    .controls { padding: 14px 16px; border-top: 1px solid rgba(148,163,184,0.14); display: flex; flex-direction: column; gap: 10px; }
    .bar-row { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: #94A3B8; gap: 12px; }
    .timeline { height: 10px; background: #1E293B; border-radius: 99px; overflow: hidden; cursor: pointer; }
    .timeline-fill { height: 100%; background: #3B82F6; width: 0%; }
    .btn-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .left-btns, .right-btns { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .status { display: none; padding: 10px 16px; background: #172554; border-bottom: 1px solid rgba(59,130,246,0.3); font-size: 12px; color: #DBEAFE; align-items: center; justify-content: space-between; gap: 10px; }
    .status.show { display: flex; }
    .guide-card { background: #0F172A; border: 1px solid rgba(148,163,184,0.16); border-radius: 14px; padding: 18px; max-height: 78vh; overflow-y: auto; }
    .guide-kicker { font-size: 12px; font-weight: 600; color: #93C5FD; margin-bottom: 4px; }
    .guide-heading { font-size: 18px; font-weight: 700; margin: 0 0 14px; }
    .step-row { display: flex; gap: 12px; padding: 10px 0; border-top: 1px solid rgba(148,163,184,0.12); }
    .step-num { width: 24px; height: 24px; border-radius: 99px; background: rgba(59,130,246,0.2); border: 1px solid rgba(96,165,250,0.45); color: #BFDBFE; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .step-title { font-size: 13px; font-weight: 600; color: #F8FAFC; }
    .step-desc { font-size: 12px; color: #94A3B8; margin-top: 3px; line-height: 1.5; }
    .export-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(148,163,184,0.14); }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="brand">${safeTitle} · ${safeSubtitle}</div>
    <div class="actions">
      <button id="btnDlVideo" class="primary">Download Video</button>
    </div>
  </div>

  <div class="wrap">
    <div class="stage-card">
      <div id="statusBar" class="status">
        <span id="statusText">Recording video...</span>
        <a id="downloadReadyLink" class="btn emerald" style="display:none">Save File</a>
      </div>
      <div class="canvas-box">
        <canvas id="stage" width="720" height="1280"></canvas>
      </div>
      <div class="controls">
        <div class="bar-row">
          <span id="stepLabel">Ready</span>
          <span id="timeLabel">00:00 / 00:00</span>
        </div>
        <div class="timeline" id="timeline"><div class="timeline-fill" id="timelineFill"></div></div>
        <div class="btn-row">
          <div class="left-btns">
            <button id="btnPlay" class="primary">Play</button>
            <button id="btnPrev">Prev</button>
            <button id="btnNext">Next</button>
            <button id="btnMute">Mute</button>
          </div>
          <div class="right-btns">
            <select id="selSpeed" aria-label="Speed">
              <option value="1">1.0×</option>
              <option value="1.15">1.15×</option>
              <option value="1.2">1.2×</option>
              <option value="1.35">1.35×</option>
              <option value="1.5">1.5×</option>
            </select>
            <select id="selRatio" aria-label="Aspect Ratio">
              <option value="9:16">9:16 Mobile</option>
              <option value="16:9">16:9 Desktop</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <aside class="guide-card">
      <div class="guide-kicker">${safeSubtitle}</div>
      <h1 class="guide-heading">${safeTitle}</h1>
      ${stepsHtml}
      <div class="export-row">
        <button id="btnDlSilent">Download Video Only (Silent)</button>
      </div>
    </aside>
  </div>

  <script>
    const DATA = ${escapeJsonForScript({
      settings: {
        aspectRatio: settings.aspectRatio,
        speed: settings.speed,
        pace: settings.pace,
        showCaptions: settings.showCaptions,
        showCursor: settings.showCursor,
        showSpotlights: settings.showSpotlights,
        showChapterOverlay: settings.showChapterOverlay,
        projectTitle: settings.projectTitle,
        schoolSubtitle: settings.schoolSubtitle,
      },
      scenes: packedScenes,
    })};

    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    const btnPlay = document.getElementById('btnPlay');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const btnMute = document.getElementById('btnMute');
    const btnDlVideo = document.getElementById('btnDlVideo');
    const btnDlSilent = document.getElementById('btnDlSilent');
    const selSpeed = document.getElementById('selSpeed');
    const selRatio = document.getElementById('selRatio');
    const timeline = document.getElementById('timeline');
    const timelineFill = document.getElementById('timelineFill');
    const stepLabel = document.getElementById('stepLabel');
    const timeLabel = document.getElementById('timeLabel');
    const statusBar = document.getElementById('statusBar');
    const statusText = document.getElementById('statusText');
    const downloadReadyLink = document.getElementById('downloadReadyLink');

    let ratio = DATA.settings.aspectRatio || '9:16';
    let speed = DATA.settings.speed || 1.2;
    let isMuted = false;
    let isPlaying = false;
    let isExporting = false;
    let currentTime = 0;
    let playStartPerf = 0;
    let playStartOffset = 0;
    let rafId = 0;
    let audioCtx = null;
    let gainNode = null;
    let activeSources = [];
    const decodedAudio = {};
    const images = {};

    selRatio.value = ratio;
    selSpeed.value = String(speed);

    function setCanvasSize() {
      canvas.width = ratio === '9:16' ? 720 : 1280;
      canvas.height = ratio === '9:16' ? 1280 : 720;
    }
    setCanvasSize();

    function fmt(sec) {
      const s = Math.max(0, Math.floor(sec));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }
    function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
    function rr(x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
    function wrap(text, maxW) {
      const words = (text || '').trim().split(/\\s+/).filter(Boolean);
      if (!words.length) return [];
      const lines = [];
      let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const cand = cur + ' ' + words[i];
        if (ctx.measureText(cand).width <= maxW) cur = cand;
        else { lines.push(cur); cur = words[i]; }
      }
      lines.push(cur);
      return lines;
    }

    function computeTimings() {
      const totalSteps = DATA.scenes.filter(s => s.kind === 'screenshot').length;
      const gap = DATA.settings.pace === 'fast' ? 0.1 : 0.35;
      let sc = 0, tc = 0;
      const list = DATA.scenes.map((scene, index) => {
        const words = (scene.narration || '').trim().split(/\\s+/).filter(Boolean).length;
        const est = Math.max(1.5, words / 3.2 + 0.25);
        const dur = scene.audioDuration ? (scene.audioDuration / speed + gap) : (est / speed);
        const stepNumber = scene.kind === 'screenshot' ? ++sc : null;
        const item = { scene, index, start: tc, end: tc + dur, duration: dur, stepNumber, totalSteps };
        tc += dur;
        return item;
      });
      return { list, total: tc };
    }

    DATA.scenes.forEach(s => {
      if (s.imageDataUrl && !images[s.id]) {
        const img = new Image();
        img.onload = () => renderFrame(currentTime);
        img.src = s.imageDataUrl;
        images[s.id] = img;
      }
    });

    async function ensureAudioDecoded() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
        gainNode = audioCtx.createGain();
        gainNode.gain.value = isMuted ? 0 : 1;
        gainNode.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      for (const s of DATA.scenes) {
        if (s.audioBase64 && !decodedAudio[s.id]) {
          try {
            const bin = atob(s.audioBase64);
            const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            decodedAudio[s.id] = await audioCtx.decodeAudioData(buf.buffer);
          } catch {}
        }
      }
    }

    function drawBg(W, H) {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#050E1E'); g.addColorStop(0.5, '#0B2145'); g.addColorStop(1, '#071429');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    function drawCaption(W, H, text, progress, isP) {
      const words = (text || '').trim().split(/\\s+/).filter(Boolean);
      if (!words.length) return;
      const cs = 10, tc = Math.ceil(words.length / cs);
      const idx = Math.min(tc - 1, Math.floor(clamp(progress / 0.94, 0, 0.999) * tc));
      const chunk = words.slice(idx * cs, (idx + 1) * cs).join(' ');
      const fs = isP ? 24 : 21;
      ctx.font = '500 ' + fs + 'px system-ui, sans-serif';
      const lines = wrap(chunk, isP ? W - 92 : Math.min(820, W - 120));
      const lh = fs * 1.38;
      const widest = Math.max(...lines.map(l => ctx.measureText(l).width));
      const bw = widest + 48, bh = lines.length * lh + 28;
      const bx = (W - bw) / 2, by = H - bh - (isP ? 50 : 32);
      ctx.save();
      rr(bx, by, bw, bh, 14);
      ctx.fillStyle = 'rgba(2,6,23,0.84)'; ctx.fill();
      ctx.fillStyle = '#F8FAFC'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((l, i) => ctx.fillText(l, W / 2, by + 14 + lh * (i + 0.5)));
      ctx.restore();
    }

    function interpKf(kfs, p) {
      if (!kfs || !kfs.length) return { x: 0.5, y: 0.5, zoom: 1, box: null, tap: null, acc: 'blue' };
      const sorted = [...kfs].sort((a, b) => a.at - b.at);
      let x = sorted[0].x, y = sorted[0].y, zoom = sorted[0].zoom || 1, box = sorted[0].box || null, acc = sorted[0].accent || 'blue', tap = null;
      if (p <= sorted[0].at) {
        const e = easeInOut(sorted[0].at > 0 ? clamp(p / sorted[0].at, 0, 1) : 1);
        x = lerp(0.5, sorted[0].x, e); y = lerp(0.52, sorted[0].y, e); zoom = lerp(1, sorted[0].zoom || 1, e);
      } else {
        for (let i = 0; i < sorted.length; i++) {
          const c = sorted[i], n = sorted[i + 1];
          if (!n || p <= n.at) {
            if (n && n.at > c.at) {
              const e = easeInOut(clamp((p - c.at) / ((n.at - c.at) * 0.78), 0, 1));
              x = lerp(c.x, n.x, e); y = lerp(c.y, n.y, e); zoom = lerp(c.zoom || 1, n.zoom || 1, e);
              box = e > 0.45 && n.box ? n.box : c.box || null;
              acc = n.accent || c.accent || 'blue';
            } else {
              x = c.x; y = c.y; zoom = c.zoom || 1; box = c.box || null; acc = c.accent || 'blue';
            }
            break;
          }
        }
      }
      for (const kf of sorted) {
        if (kf.type === 'tap' && p >= kf.at && p <= kf.at + 0.26) {
          tap = (p - kf.at) / 0.26; acc = kf.accent || 'blue';
          if (kf.box) box = kf.box;
        }
      }
      return { x, y, zoom, box, tap, acc };
    }

    function drawImageCover(img, sx, sy, sw, sh, zoom, fx, fy, ox, oy) {
      if (!img || !img.complete || !img.naturalWidth) return { dx: sx, dy: sy, dw: sw, dh: sh };
      const ia = img.naturalWidth / img.naturalHeight, fa = sw / sh;
      let dw = sw, dh = sh;
      if (ia > fa) { dh = sh; dw = sh * ia; } else { dw = sw; dh = sw / ia; }
      dw *= zoom; dh *= zoom;
      const dx = clamp(sx + sw / 2 - dw / 2 + (0.5 - fx) * sw * (zoom - 1) * 0.85, sx + sw - dw, sx) + (ox || 0);
      const dy = clamp(sy + sh / 2 - dh / 2 + (0.5 - fy) * sh * (zoom - 1) * 0.85, sy + sh - dh, sy) + (oy || 0);
      ctx.drawImage(img, dx, dy, dw, dh);
      return { dx, dy, dw, dh };
    }

    function renderFrame(t) {
      const W = canvas.width, H = canvas.height, isP = ratio === '9:16';
      const { list, total } = computeTimings();
      if (!list.length) return;
      const ct = clamp(t, 0, Math.max(0.01, total));
      const act = list.find(i => ct >= i.start && ct < i.end) || list[list.length - 1];
      const prev = act.index > 0 ? list[act.index - 1] : null;
      const el = clamp(ct - act.start, 0, act.duration);
      const prog = act.duration > 0 ? el / act.duration : 0;

      drawBg(W, H);
      const img = images[act.scene.id];

      if (act.scene.kind === 'intro') {
        const fi = easeOut(clamp(prog / 0.2, 0, 1));
        ctx.save(); ctx.globalAlpha = fi; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#93C5FD'; ctx.font = '600 ' + (isP ? 18 : 17) + 'px system-ui, sans-serif';
        ctx.fillText(DATA.settings.schoolSubtitle, W / 2, H / 2 - 70);
        ctx.fillStyle = '#F8FAFC'; ctx.font = '700 ' + (isP ? 46 : 52) + 'px system-ui, sans-serif';
        wrap(DATA.settings.projectTitle, isP ? W - 90 : 800).forEach((l, i) => ctx.fillText(l, W / 2, H / 2 - 12 + i * 56));
        ctx.restore();
        if (DATA.settings.showCaptions) drawCaption(W, H, act.scene.narration, prog, isP);
      } else if (act.scene.kind === 'outro') {
        const fi = easeOut(clamp(prog / 0.25, 0, 1));
        ctx.save(); ctx.globalAlpha = fi; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.beginPath(); ctx.arc(W / 2, H / 2 - 80, 40, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16,185,129,0.2)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#10B981'; ctx.stroke();
        ctx.fillStyle = '#F8FAFC'; ctx.font = '700 ' + (isP ? 44 : 48) + 'px system-ui, sans-serif';
        ctx.fillText('All Done!', W / 2, H / 2 + 8);
        ctx.fillStyle = '#93C5FD'; ctx.font = '600 18px system-ui, sans-serif';
        ctx.fillText(DATA.settings.schoolSubtitle, W / 2, H / 2 + 64);
        ctx.restore();
        if (DATA.settings.showCaptions) drawCaption(W, H, act.scene.narration, prog, isP);
      } else {
        const pa = 720 / 1611;
        let fw, fh, fx, fy;
        if (isP) {
          const topR = 120, botR = 148, mh = H - topR - botR, sh = mh - 20, sw = sh * pa;
          fw = sw + 18; fh = sh + 20; fx = (W - fw) / 2; fy = topR + (mh - fh) / 2;
          ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = '#93C5FD'; ctx.font = '600 16px system-ui, sans-serif';
          ctx.fillText('Step ' + act.stepNumber + ' of ' + act.totalSteps, W / 2, 42);
          ctx.fillStyle = '#F8FAFC'; ctx.font = '700 26px system-ui, sans-serif';
          ctx.fillText(act.scene.title, W / 2, 76, W - 60);
          ctx.restore();
        } else {
          const topR = 38, botR = 96, mh = H - topR - botR, sh = mh - 20, sw = sh * pa;
          fw = sw + 18; fh = sh + 20; fx = 110; fy = topR + (mh - fh) / 2;
          const px = fx + fw + 74;
          ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          ctx.fillStyle = '#93C5FD'; ctx.font = '600 16px system-ui, sans-serif';
          ctx.fillText('Step ' + act.stepNumber + ' of ' + act.totalSteps + ' · ' + DATA.settings.projectTitle, px, 150, W - px - 60);
          ctx.fillStyle = '#F8FAFC'; ctx.font = '700 38px system-ui, sans-serif';
          wrap(act.scene.title, W - px - 60).forEach((l, i) => ctx.fillText(l, px, 186 + i * 46));
          let ty = 290;
          (act.scene.tips || []).slice(0, 3).forEach((tip, i) => {
            ctx.fillStyle = '#E2E8F0'; ctx.font = '500 20px system-ui, sans-serif';
            ctx.fillText((i + 1) + '. ' + tip, px, ty, W - px - 60); ty += 36;
          });
          ctx.restore();
        }
        const sx = fx + 9, sy = fy + 10, sw = fw - 18, sh = fh - 20;
        ctx.save(); rr(fx, fy, fw, fh, 30); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(148,163,184,0.34)'; ctx.stroke(); ctx.restore();
        ctx.save(); rr(sx, sy, sw, sh, 22); ctx.clip();
        const anim = interpKf(act.scene.keyframes, prog);
        const transSec = DATA.settings.pace === 'fast' ? 0.25 : 0.4;
        const pImg = prev ? images[prev.scene.id] : null;
        let map = { dx: sx, dy: sy, dw: sw, dh: sh };
        if (prev && prev.scene.kind === 'screenshot' && el < transSec && pImg) {
          const tt = easeInOut(clamp(el / transSec, 0, 1));
          if (act.scene.transition === 'scroll-up') {
            drawImageCover(pImg, sx, sy, sw, sh, 1, 0.5, 0.5, 0, -sh * tt);
            map = drawImageCover(img, sx, sy, sw, sh, anim.zoom, anim.x, anim.y, 0, sh * (1 - tt));
          } else {
            drawImageCover(pImg, sx, sy, sw, sh, 1, 0.5, 0.5, -sw * tt, 0);
            map = drawImageCover(img, sx, sy, sw, sh, anim.zoom, anim.x, anim.y, sw * (1 - tt), 0);
          }
        } else {
          map = drawImageCover(img, sx, sy, sw, sh, anim.zoom, anim.x, anim.y, 0, 0);
          if (DATA.settings.showSpotlights && anim.box) {
            const bx = map.dx + anim.box.x * map.dw, by = map.dy + anim.box.y * map.dh;
            const bw = anim.box.w * map.dw, bh = anim.box.h * map.dh;
            rr(bx - 3, by - 3, bw + 6, bh + 6, 10);
            ctx.lineWidth = 3; ctx.strokeStyle = anim.acc === 'emerald' ? '#10B981' : '#3B82F6'; ctx.stroke();
          }
          const cx = map.dx + anim.x * map.dw, cy = map.dy + anim.y * map.dh;
          if (anim.tap !== null) {
            const r = lerp(8, 44, easeOut(anim.tap));
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.lineWidth = 3; ctx.strokeStyle = anim.acc === 'emerald' ? 'rgba(16,185,129,' + (1 - anim.tap) + ')' : 'rgba(59,130,246,' + (1 - anim.tap) + ')'; ctx.stroke();
          }
          if (DATA.settings.showCursor) {
            ctx.save(); ctx.translate(cx, cy);
            ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,26); ctx.lineTo(7,20); ctx.lineTo(12,30); ctx.lineTo(17,27); ctx.lineTo(12,18); ctx.lineTo(20,17); ctx.closePath();
            ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#0F172A'; ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
        if (DATA.settings.showCaptions) drawCaption(W, H, act.scene.narration, prog, isP);
      }

      ctx.fillStyle = 'rgba(148,163,184,0.2)'; ctx.fillRect(0, H - 4, W, 4);
      ctx.fillStyle = '#3B82F6'; ctx.fillRect(0, H - 4, W * clamp(ct / Math.max(0.01, total), 0, 1), 4);
      timelineFill.style.width = (clamp(ct / Math.max(0.01, total), 0, 1) * 100) + '%';
      stepLabel.textContent = act.stepNumber ? ('Step ' + act.stepNumber + ' · ' + act.scene.title) : act.scene.title;
      timeLabel.textContent = fmt(ct) + ' / ' + fmt(total);
    }

    function stopAudio() {
      activeSources.forEach(s => { try { s.stop(); } catch {} });
      activeSources = [];
    }

    async function startPlay(offset) {
      await ensureAudioDecoded();
      stopAudio();
      const { list, total } = computeTimings();
      const startSec = offset >= total - 0.1 ? 0 : Math.max(0, offset);
      const t0 = audioCtx.currentTime + 0.04;
      for (const item of list) {
        const buf = decodedAudio[item.scene.id];
        if (!buf || item.end <= startSec) continue;
        const src = audioCtx.createBufferSource();
        src.buffer = buf; src.playbackRate.value = speed; src.connect(gainNode);
        if (item.start < startSec) {
          const bo = (startSec - item.start) * speed;
          if (bo < buf.duration) { src.start(t0, bo); activeSources.push(src); }
        } else { src.start(t0 + (item.start - startSec)); activeSources.push(src); }
      }
      playStartPerf = performance.now(); playStartOffset = startSec; isPlaying = true; btnPlay.textContent = 'Pause';
      const loop = () => {
        if (!isPlaying) return;
        const el = playStartOffset + (performance.now() - playStartPerf) / 1000;
        if (el >= total) { renderFrame(total); currentTime = total; isPlaying = false; stopAudio(); btnPlay.textContent = 'Play'; return; }
        currentTime = el; renderFrame(el); rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    function pause() { isPlaying = false; cancelAnimationFrame(rafId); stopAudio(); btnPlay.textContent = 'Play'; }
    btnPlay.onclick = () => { if (isExporting) return; if (isPlaying) pause(); else startPlay(currentTime); };
    canvas.onclick = () => { if (!isExporting) btnPlay.click(); };
    btnMute.onclick = () => { isMuted = !isMuted; if (gainNode) gainNode.gain.value = isMuted ? 0 : 1; btnMute.textContent = isMuted ? 'Unmute' : 'Mute'; };
    btnPrev.onclick = () => { const { list } = computeTimings(); const i = Math.max(0, list.findIndex(x => currentTime >= x.start && currentTime < x.end) - 1); currentTime = list[i].start; if (isPlaying) startPlay(currentTime); else renderFrame(currentTime); };
    btnNext.onclick = () => { const { list } = computeTimings(); const i = Math.min(list.length - 1, Math.max(0, list.findIndex(x => currentTime >= x.start && currentTime < x.end)) + 1); currentTime = list[i].start; if (isPlaying) startPlay(currentTime); else renderFrame(currentTime); };
    selRatio.onchange = () => { ratio = selRatio.value; setCanvasSize(); renderFrame(currentTime); };
    selSpeed.onchange = () => { speed = Number(selSpeed.value); if (isPlaying) startPlay(currentTime); else renderFrame(currentTime); };
    timeline.onclick = (e) => { const r = timeline.getBoundingClientRect(); const { total } = computeTimings(); currentTime = clamp((e.clientX - r.left) / r.width, 0, 1) * total; if (isPlaying) startPlay(currentTime); else renderFrame(currentTime); };

    async function recordVideo(withAudio) {
      if (isExporting) return;
      pause();
      isExporting = true;
      btnDlVideo.disabled = true; btnDlSilent.disabled = true;
      downloadReadyLink.style.display = 'none';
      statusBar.classList.add('show');
      statusText.textContent = 'Preparing video export...';

      const { list, total } = computeTimings();
      const vs = canvas.captureStream(30);
      let stream = new MediaStream([...vs.getVideoTracks()]);
      let recCtx = null, srcs = [];
      if (withAudio) {
        await ensureAudioDecoded();
        const AC = window.AudioContext || window.webkitAudioContext;
        recCtx = new AC(); await recCtx.resume();
        const dest = recCtx.createMediaStreamDestination();
        const t0 = recCtx.currentTime + 0.08;
        for (const item of list) {
          const buf = decodedAudio[item.scene.id];
          if (!buf) continue;
          const src = recCtx.createBufferSource();
          src.buffer = buf; src.playbackRate.value = speed; src.connect(dest);
          src.start(t0 + item.start); srcs.push(src);
        }
        stream = new MediaStream([...vs.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      }
      const cands = withAudio
        ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
        : ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
      const mime = cands.find(m => MediaRecorder.isTypeSupported(m)) || 'video/webm';
      const ext = mime.includes('mp4') ? 'mp4' : 'webm';
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3600000 });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      renderFrame(0);
      rec.start(250);
      const sp = performance.now() + 80;
      await new Promise(resolve => {
        const tick = () => {
          const el = Math.max(0, (performance.now() - sp) / 1000);
          renderFrame(el);
          statusText.textContent = 'Recording video... ' + Math.round(clamp(el / Math.max(0.1, total), 0, 1) * 100) + '%';
          if (el >= total + 0.12) { rec.stop(); resolve(); return; }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await new Promise(r => { rec.onstop = r; });
      if (recCtx) await recCtx.close();
      const blob = new Blob(chunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const fname = '${safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tutorial'}' + (withAudio ? '' : '-video-only') + '.' + ext;
      downloadReadyLink.href = url;
      downloadReadyLink.download = fname;
      downloadReadyLink.style.display = 'inline-block';
      statusText.textContent = 'Video ready (' + Math.round(blob.size / 1024) + ' KB)';
      downloadReadyLink.click();
      isExporting = false; btnDlVideo.disabled = false; btnDlSilent.disabled = false;
    }

    btnDlVideo.onclick = () => recordVideo(true);
    btnDlSilent.onclick = () => recordVideo(false);
    renderFrame(0);
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const safeName =
    settings.projectTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'access-ug-tutorial';

  return {
    blob,
    url: URL.createObjectURL(blob),
    filename: `${safeName}-tutorial.html`,
    sizeBytes: blob.size,
  };
}
