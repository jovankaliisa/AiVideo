export interface GeneratedAppFile {
  name: string;
  title: string;
  description: string;
  mimeType: string;
  content: string;
}

const SHARED_CSS = `* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  background: #0B1120;
  color: #F1F5F9;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  min-height: 100vh;
}
a { color: inherit; text-decoration: none; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  background: #0F172A;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}
.brand {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  white-space: nowrap;
  flex-shrink: 0;
}
.nav {
  display: flex;
  align-items: center;
  gap: 18px;
  overflow-x: auto;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 500;
  padding-bottom: 2px;
}
.nav a {
  color: #94A3B8;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
  transition: color 0.15s;
}
.nav a:hover { color: #F8FAFC; }
.nav a.active { color: #FFFFFF; border-bottom-color: #3B82F6; }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: #1E293B;
  color: #F8FAFC;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s;
}
.btn:hover { background: #334155; }
.btn.primary { background: #2563EB; border-color: #2563EB; color: #FFFFFF; }
.btn.primary:hover { background: #3B82F6; }
.btn.emerald { background: #059669; border-color: #059669; color: #FFFFFF; }
.btn.emerald:hover { background: #10B981; }
.btn.danger { color: #FDA4AF; border-color: rgba(244, 63, 94, 0.35); background: transparent; }
.btn.danger:hover { background: rgba(244, 63, 94, 0.12); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.container { max-width: 1080px; margin: 0 auto; padding: 32px 20px 68px; }
h1 { font-size: clamp(26px, 4vw, 38px); margin: 0 0 10px; line-height: 1.15; letter-spacing: -0.02em; }
h2 { font-size: 18px; margin: 0 0 8px; line-height: 1.3; }
.lead { color: #94A3B8; font-size: 15px; line-height: 1.6; max-width: 680px; margin: 0 0 28px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
.card {
  background: #0F172A;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 12px;
  padding: 20px;
}
.card p { font-size: 13px; color: #94A3B8; line-height: 1.55; margin: 0 0 16px; }
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
  padding-bottom: 10px;
  margin: 34px 0 18px;
}
.dropzone {
  border: 1.5px dashed rgba(96, 165, 250, 0.45);
  background: rgba(11, 17, 32, 0.72);
  border-radius: 12px;
  padding: 36px 20px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.dropzone:hover, .dropzone.drag { border-color: #3B82F6; background: rgba(37, 99, 235, 0.08); }
.slides-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
  gap: 12px;
  margin-top: 16px;
}
.slide-item {
  background: #0B1120;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.slide-item img { width: 100%; height: 180px; object-fit: cover; object-position: top; background: #020617; display: block; }
.slide-meta { padding: 8px 10px; display: flex; flex-direction: column; gap: 6px; }
.slide-name { font-size: 12px; color: #E2E8F0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.slide-btns { display: flex; gap: 4px; }
.slide-btns button {
  flex: 1;
  padding: 5px 4px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 6px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: #1E293B;
  color: #E2E8F0;
  cursor: pointer;
}
.slide-btns button:hover { background: #334155; }
.slide-btns button.del { color: #FDA4AF; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
.field label { font-size: 13px; font-weight: 600; color: #E2E8F0; }
.field input, .field textarea, .field select, .search-input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #0B1120;
  color: #F8FAFC;
  font: inherit;
  font-size: 14px;
}
.field input:focus, .field textarea:focus, .field select:focus, .search-input:focus {
  outline: none;
  border-color: #3B82F6;
}
.segmented {
  display: inline-flex;
  background: #0B1120;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  padding: 3px;
  gap: 4px;
  width: fit-content;
}
.segmented button {
  padding: 7px 14px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #94A3B8;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.segmented button.active { background: #1E293B; color: #FFFFFF; }
.options-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; margin-bottom: 20px; }
.progress-box {
  margin-top: 20px;
  padding: 16px;
  border-radius: 10px;
  background: #0B1120;
  border: 1px solid rgba(59, 130, 246, 0.45);
}
.bar { height: 8px; background: #1E293B; border-radius: 99px; overflow: hidden; margin-top: 10px; }
.bar-fill { height: 100%; width: 0%; background: #3B82F6; transition: width 0.15s; }
.result-box {
  margin-top: 24px;
  padding: 20px;
  border-radius: 12px;
  background: #0B1120;
  border: 1px solid rgba(16, 185, 129, 0.5);
}
.result-box video, .video-card video {
  width: 100%;
  max-height: 420px;
  background: #020617;
  border-radius: 8px;
  display: block;
}
.result-box video { margin-bottom: 12px; }
.video-card {
  background: #0F172A;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.video-title { font-size: 14px; font-weight: 600; color: #F8FAFC; word-break: break-word; }
.meta { font-size: 12px; color: #94A3B8; font-variant-numeric: tabular-nums; }
.row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.between { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.empty {
  text-align: center;
  padding: 48px 20px;
  color: #94A3B8;
  background: #0F172A;
  border: 1px dashed rgba(148, 163, 184, 0.25);
  border-radius: 12px;
}
.notice {
  font-size: 12px;
  color: #94A3B8;
  line-height: 1.55;
  padding: 12px 14px;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 10px;
  margin-top: 20px;
}
.err { color: #FDA4AF; font-size: 13px; }
@media (max-width: 600px) {
  .topbar { padding: 12px 14px; gap: 10px; }
  .topbar .btn-top { display: none; }
  .container { padding: 22px 14px 56px; }
}`;

const SHARED_DB_JS = `const VIDEO_DB = 'access_ug_studio_library_v1';
const VIDEO_STORE = 'videos';

function escHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtSize(bytes) {
  const n = Number(bytes) || 0;
  return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
}

function fmtDate(ts) {
  try {
    return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '';
  }
}

function openVideoDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB not supported in this browser.'));
      return;
    }
    const req = window.indexedDB.open(VIDEO_DB, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(VIDEO_STORE)) {
        req.result.createObjectStore(VIDEO_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Could not open Library storage.'));
  });
}

async function saveVideoRecord(record) {
  const db = await openVideoDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readwrite');
      tx.objectStore(VIDEO_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function loadVideoRecords() {
  try {
    const db = await openVideoDb();
    try {
      const list = await new Promise((resolve, reject) => {
        const tx = db.transaction(VIDEO_STORE, 'readonly');
        const req = tx.objectStore(VIDEO_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => reject(req.error);
      });
      return list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } finally {
      db.close();
    }
  } catch (e) {
    return [];
  }
}

async function removeVideoRecord(id) {
  const db = await openVideoDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readwrite');
      tx.objectStore(VIDEO_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}`;

const SHARED_RENDERER_JS = `function buildAutoNarration(slideName, idx, total, command, mode) {
  const clean = (slideName || '').replace(/\\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (idx === 0) {
    return mode === 'command' && command
      ? 'Welcome! ' + command + '.'
      : 'Welcome! Start on this screen and follow along.';
  }
  if (idx === total - 1) {
    return mode === 'command' && command
      ? 'Finally, review and save to finish.'
      : 'Complete this final step and save. All done!';
  }
  if (mode === 'command' && command) {
    return 'Step ' + (idx + 1) + ': ' + command.slice(0, 72) + '.';
  }
  return clean && !/^screenshot/i.test(clean)
    ? 'Step ' + (idx + 1) + ': ' + clean + '.'
    : 'Step ' + (idx + 1) + ': Follow the highlighted area and continue.';
}

function wrapText(ctx, text, maxWidth) {
  const words = (text || '').trim().split(/\\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const cand = cur + ' ' + words[i];
    if (ctx.measureText(cand).width <= maxWidth) cur = cand;
    else { lines.push(cur); cur = words[i]; }
  }
  lines.push(cur);
  return lines;
}

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderAndRecordTutorial({ title, slides, command, mode, ratio, pace, useVoice, onProgress }) {
  if (!window.MediaRecorder) {
    throw new Error('Video recording is not supported in this browser. Try Chrome, Edge, or Firefox.');
  }
  const W = ratio === '9:16' ? 720 : 1280;
  const H = ratio === '9:16' ? 1280 : 720;
  const isP = ratio === '9:16';
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const imgs = await Promise.all(slides.map(s => loadImg(s.dataUrl)));
  const perSlide = pace === 'fast' ? 2.4 : 4.2;
  const introSec = 1.9;
  const outroSec = 1.8;
  const totalSec = introSec + slides.length * perSlide + outroSec;

  const stream = canvas.captureStream(30);
  const mimes = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const mime = mimes.find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
  const options = mime ? { mimeType: mime, videoBitsPerSecond: 3600000 } : { videoBitsPerSecond: 3600000 };
  const rec = new MediaRecorder(stream, options);
  const actualMime = rec.mimeType || mime || 'video/webm';
  const ext = actualMime.includes('mp4') ? 'mp4' : 'webm';
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };

  const drawFrame = (t) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#050E1E');
    g.addColorStop(0.5, '#0B2145');
    g.addColorStop(1, '#071429');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (t < introSec) {
      ctx.fillStyle = '#93C5FD';
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Access UG Tutorial', W / 2, H / 2 - 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 ' + (isP ? 40 : 48) + 'px system-ui, sans-serif';
      wrapText(ctx, title, isP ? W - 90 : 860).forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + 8 + i * 50));
    } else if (t >= introSec + slides.length * perSlide) {
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(W / 2, H / 2 - 64, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(W / 2 - 14, H / 2 - 64);
      ctx.lineTo(W / 2 - 3, H / 2 - 52);
      ctx.lineTo(W / 2 + 16, H / 2 - 76);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 38px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('All Done!', W / 2, H / 2 + 24);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 20px system-ui, sans-serif';
      ctx.fillText(title, W / 2, H / 2 + 64, W - 80);
    } else {
      const st = t - introSec;
      const idx = Math.min(slides.length - 1, Math.floor(st / perSlide));
      const p = (st % perSlide) / perSlide;
      const img = imgs[idx];
      const text = buildAutoNarration(slides[idx].name, idx, slides.length, command, mode);

      const pa = img && img.naturalHeight ? Math.max(0.42, Math.min(1.6, img.naturalWidth / img.naturalHeight)) : (720 / 1611);
      const topR = isP ? 116 : 40;
      const botR = isP ? 152 : 104;
      const mh = H - topR - botR;
      const sh = mh - 20;
      let sw = sh * pa;
      if (isP && sw > W - 96) sw = W - 96;
      if (!isP && sw > 520) sw = 520;
      const fw = sw + 18;
      const fh = sh + 20;
      const fx = isP ? (W - fw) / 2 : 96;
      const fy = topR + (mh - fh) / 2;

      if (isP) {
        ctx.fillStyle = '#93C5FD';
        ctx.font = '600 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Step ' + (idx + 1) + ' of ' + slides.length, W / 2, 46);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 24px system-ui, sans-serif';
        ctx.fillText(title, W / 2, 78, W - 64);
      } else {
        const px = fx + fw + 60;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#93C5FD';
        ctx.font = '600 16px system-ui, sans-serif';
        ctx.fillText('Step ' + (idx + 1) + ' of ' + slides.length, px, 170);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 34px system-ui, sans-serif';
        wrapText(ctx, title, W - px - 52).forEach((l, i) => ctx.fillText(l, px, 210 + i * 42));
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '400 20px system-ui, sans-serif';
        wrapText(ctx, text, W - px - 52).forEach((l, i) => ctx.fillText(l, px, 326 + i * 28));
      }

      ctx.save();
      rr(ctx, fx, fy, fw, fh, 26);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(148,163,184,0.34)';
      ctx.stroke();
      ctx.restore();

      const sx = fx + 9;
      const sy = fy + 10;
      ctx.save();
      rr(ctx, sx, sy, sw, sh, 18);
      ctx.clip();
      ctx.fillStyle = '#020617';
      ctx.fillRect(sx, sy, sw, sh);
      if (img) {
        const zoom = 1 + Math.sin(p * Math.PI) * 0.08;
        const ia = img.naturalWidth / img.naturalHeight;
        let dw = sw, dh = sh;
        if (ia > sw / sh) { dh = sh; dw = sh * ia; } else { dw = sw; dh = sw / ia; }
        dw *= zoom;
        dh *= zoom;
        const panY = (p - 0.5) * (dh - sh) * 0.4;
        ctx.drawImage(img, sx + (sw - dw) / 2, sy + (sh - dh) / 2 - panY, dw, dh);
      }
      // Spotlight pulse + animated cursor
      const cx = sx + sw * (0.35 + p * 0.25);
      const cy = sy + sh * (0.30 + p * 0.36);
      ctx.beginPath();
      ctx.arc(cx, cy, 18 + Math.sin(p * Math.PI * 2) * 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(59,130,246,0.32)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.restore();

      // Caption bar
      ctx.font = '500 ' + (isP ? 22 : 19) + 'px system-ui, sans-serif';
      const clines = wrapText(ctx, text, isP ? W - 84 : 840);
      const lh = isP ? 30 : 26;
      const bw = Math.min(W - 40, Math.max(...clines.map(l => ctx.measureText(l).width)) + 40);
      const bh = clines.length * lh + 22;
      const bx = (W - bw) / 2;
      const by = H - bh - (isP ? 46 : 28);
      rr(ctx, bx, by, bw, bh, 12);
      ctx.fillStyle = 'rgba(2,6,23,0.88)';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      clines.forEach((l, i) => ctx.fillText(l, W / 2, by + 11 + lh * (i + 0.5)));
    }

    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(0, H - 4, W * Math.min(1, t / totalSec), 4);
  };

  drawFrame(0);
  rec.start(250);
  const start = performance.now();

  let lastSpokenIdx = -1;
  if (useVoice && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }

  await new Promise((resolve) => {
    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      drawFrame(elapsed);
      if (useVoice && 'speechSynthesis' in window && elapsed >= introSec) {
        const idx = Math.floor((elapsed - introSec) / perSlide);
        if (idx >= 0 && idx < slides.length && idx !== lastSpokenIdx) {
          lastSpokenIdx = idx;
          try {
            const utter = new SpeechSynthesisUtterance(
              buildAutoNarration(slides[idx].name, idx, slides.length, command, mode)
            );
            utter.rate = pace === 'fast' ? 1.18 : 1.0;
            window.speechSynthesis.speak(utter);
          } catch (e) {}
        }
      }
      if (onProgress) onProgress(Math.min(1, elapsed / totalSec));
      if (elapsed >= totalSec + 0.12) { rec.stop(); resolve(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  await new Promise(r => { rec.onstop = r; });
  const blob = new Blob(chunks, { type: actualMime });
  const slug = (title || 'tutorial').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tutorial';
  const filename = slug + '-' + ratio.replace(':', 'x') + '.' + ext;

  const record = {
    id: 'vid-' + Date.now(),
    title: title || 'Tutorial Video',
    filename,
    aspectRatio: ratio,
    duration: Math.round(totalSec),
    sizeBytes: blob.size,
    createdAt: Date.now(),
    blob,
  };
  try {
    await saveVideoRecord(record);
  } catch (e) {
    // Still return the video for immediate download even if storage is unavailable
  }
  return record;
}`;

const INDEX_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Access UG Tutorial Studio</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <header class="topbar">
    <a class="brand" href="index.html">Access UG Studio</a>
    <nav class="nav">
      <a class="active" href="index.html">Home</a>
      <a href="create-video.html">Create Video</a>
      <a href="library.html">Library (<span id="navCount">0</span>)</a>
    </nav>
    <a class="btn primary btn-top" href="create-video.html">Create New Video</a>
  </header>

  <main class="container">
    <h1>Turn Screenshots into Tutorial Videos</h1>
    <p class="lead">
      Upload screenshots from your system, pick Auto or enter a command, and generate smooth scrolling tutorial videos ready to download and share. Everything saves directly inside your browser Library.
    </p>

    <div class="grid-2">
      <div class="card">
        <h2>Create New Video</h2>
        <p>Upload one or more screenshots in order, enter your command (or leave on Auto), and click Start Making Video.</p>
        <a class="btn primary" href="create-video.html">Open Video Creator</a>
      </div>
      <div class="card">
        <h2>Video Library</h2>
        <p>Watch, manage, and download every tutorial video you have generated to post in Access UG support pages.</p>
        <a class="btn" href="library.html">Open Library (<span id="libCount">0</span>)</a>
      </div>
    </div>

    <div class="section-head">
      <h2>Recent Videos</h2>
      <a class="meta" href="library.html" style="color:#60A5FA;">View all →</a>
    </div>
    <div id="recentGrid"></div>

    <div class="notice">
      All styles and code are built right into this file so it loads cleanly on GitHub Pages with zero missing files.
    </div>
  </main>

  <script>
${SHARED_DB_JS}

async function renderHome() {
  const list = await loadVideoRecords();
  const navCount = document.getElementById('navCount');
  const libCount = document.getElementById('libCount');
  if (navCount) navCount.textContent = String(list.length);
  if (libCount) libCount.textContent = String(list.length);

  const grid = document.getElementById('recentGrid');
  if (!grid) return;
  if (!list.length) {
    grid.className = '';
    grid.innerHTML = '<div class="empty"><p style="margin:0 0 14px;">No videos created yet. Start by uploading your screenshots.</p><a class="btn primary" href="create-video.html">Create Your First Video</a></div>';
    return;
  }
  grid.className = 'grid-3';
  grid.innerHTML = '';
  list.slice(0, 3).forEach(item => {
    const url = URL.createObjectURL(item.blob);
    const card = document.createElement('div');
    card.className = 'video-card';
    card.innerHTML =
      '<video controls playsinline src="' + url + '"></video>' +
      '<div class="video-title">' + escHtml(item.title) + '</div>' +
      '<div class="meta">' + escHtml(item.aspectRatio) + ' · ' + escHtml(item.duration) + 's · ' + escHtml(fmtSize(item.sizeBytes)) + '</div>' +
      '<div class="row">' +
      '<a class="btn emerald" style="flex:1;" href="' + url + '" download="' + escHtml(item.filename) + '">Download Video</a>' +
      '</div>';
    grid.appendChild(card);
  });
}
renderHome();
  </script>
</body>
</html>
`;

const CREATE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Create New Video — Access UG Studio</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <header class="topbar">
    <a class="brand" href="index.html">Access UG Studio</a>
    <nav class="nav">
      <a href="index.html">Home</a>
      <a class="active" href="create-video.html">Create Video</a>
      <a href="library.html">Library</a>
    </nav>
    <a class="btn btn-top" href="library.html">Open Library</a>
  </header>

  <main class="container">
    <h1>Create New Video</h1>
    <p class="lead">
      Add your screenshots in order, choose Auto or type a command explaining what the video should show, then click Start Making Video.
    </p>

    <div class="card">
      <div class="field">
        <label>1. Screenshots (<span id="slideCount">0</span>)</label>
        <input id="fileInput" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden />
        <div id="dropzone" class="dropzone" role="button" tabindex="0">
          <div style="font-weight:600; font-size:15px; margin-bottom:6px;">Click or drag screenshots here</div>
          <div style="color:#94A3B8; font-size:13px;">JPEG, PNG, or WebP · Pick multiple screenshots at once</div>
        </div>
        <div id="slidesList" class="slides-list"></div>
      </div>

      <div class="field">
        <label>2. Command or Auto Mode</label>
        <div class="segmented" style="margin-bottom:6px;">
          <button id="modeAuto" type="button" class="active">Auto</button>
          <button id="modeCmd" type="button">Command</button>
        </div>
        <input id="titleInput" type="text" placeholder="Video title (e.g. How to Add a Student)" />
        <textarea id="commandInput" rows="3" placeholder="Optional in Auto mode, or enter a command (e.g. Explain how to add a student and create parent logins)..."></textarea>
      </div>

      <div class="options-row">
        <div class="field" style="margin-bottom:0;">
          <label for="selRatio">Format</label>
          <select id="selRatio">
            <option value="9:16">9:16 Mobile</option>
            <option value="16:9">16:9 Desktop</option>
          </select>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label for="selPace">Length / Speed</label>
          <select id="selPace">
            <option value="fast">Fast (~15–20s)</option>
            <option value="detailed">Detailed</option>
          </select>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label for="selAudio">Audio</label>
          <select id="selAudio">
            <option value="silent">Video Only (Clean File)</option>
            <option value="voice">Speak Live While Recording</option>
          </select>
        </div>
      </div>

      <div class="row">
        <button id="btnStart" type="button" class="btn primary" style="padding:12px 24px; font-size:14px;">Start Making Video</button>
        <span id="errText" class="err"></span>
      </div>

      <div id="progressBox" class="progress-box" style="display:none;">
        <div class="between">
          <span id="progressLabel" style="font-size:13px; color:#BFDBFE;">Processing screenshots...</span>
          <span id="progressPct" class="meta" style="color:#BFDBFE;">0%</span>
        </div>
        <div class="bar"><div id="progressFill" class="bar-fill"></div></div>
      </div>

      <div id="resultBox" class="result-box" style="display:none;">
        <h2 style="color:#6EE7B7;">Video Ready & Saved to Library</h2>
        <video id="resultVideo" controls playsinline></video>
        <div class="between">
          <span id="resultMeta" class="meta"></span>
          <div class="row">
            <a id="downloadBtn" class="btn emerald">Download Video</a>
            <a class="btn" href="library.html">Open Library</a>
          </div>
        </div>
      </div>
    </div>

    <div class="notice">
      Self-contained page with built-in CSS, IndexedDB Library, and video renderer. Works directly on GitHub Pages without external files or private API keys.
    </div>
  </main>

  <script>
${SHARED_DB_JS}

${SHARED_RENDERER_JS}

let slides = [];
let mode = 'auto';

const fileInput = document.getElementById('fileInput');
const dropzone = document.getElementById('dropzone');
const slidesList = document.getElementById('slidesList');
const slideCount = document.getElementById('slideCount');
const modeAuto = document.getElementById('modeAuto');
const modeCmd = document.getElementById('modeCmd');
const titleInput = document.getElementById('titleInput');
const commandInput = document.getElementById('commandInput');
const selRatio = document.getElementById('selRatio');
const selPace = document.getElementById('selPace');
const selAudio = document.getElementById('selAudio');
const btnStart = document.getElementById('btnStart');
const errText = document.getElementById('errText');
const progressBox = document.getElementById('progressBox');
const progressLabel = document.getElementById('progressLabel');
const progressPct = document.getElementById('progressPct');
const progressFill = document.getElementById('progressFill');
const resultBox = document.getElementById('resultBox');
const resultVideo = document.getElementById('resultVideo');
const resultMeta = document.getElementById('resultMeta');
const downloadBtn = document.getElementById('downloadBtn');

modeAuto.onclick = () => { mode = 'auto'; modeAuto.classList.add('active'); modeCmd.classList.remove('active'); };
modeCmd.onclick = () => { mode = 'command'; modeCmd.classList.add('active'); modeAuto.classList.remove('active'); };

dropzone.onclick = () => fileInput.click();
dropzone.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } };
dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add('drag'); };
dropzone.ondragleave = () => dropzone.classList.remove('drag');
dropzone.ondrop = (e) => { e.preventDefault(); dropzone.classList.remove('drag'); handleFiles(e.dataTransfer.files); };
fileInput.onchange = (e) => { handleFiles(e.target.files); fileInput.value = ''; };

function handleFiles(fileList) {
  const arr = Array.from(fileList || []).sort((a, b) => a.name.localeCompare(b.name));
  arr.forEach(file => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
    const r = new FileReader();
    r.onload = () => {
      slides.push({ name: file.name, dataUrl: r.result });
      renderSlides();
    };
    r.readAsDataURL(file);
  });
}

function renderSlides() {
  slideCount.textContent = String(slides.length);
  slidesList.innerHTML = '';
  slides.forEach((s, idx) => {
    const el = document.createElement('div');
    el.className = 'slide-item';
    el.innerHTML =
      '<img src="' + escHtml(s.dataUrl) + '" alt="Screenshot ' + (idx + 1) + '" />' +
      '<div class="slide-meta">' +
      '<div class="slide-name">' + (idx + 1) + '. ' + escHtml(s.name) + '</div>' +
      '<div class="slide-btns">' +
      '<button type="button" data-act="up">Prev</button>' +
      '<button type="button" data-act="down">Next</button>' +
      '<button type="button" class="del" data-act="del">Del</button>' +
      '</div></div>';
    el.querySelector('[data-act="up"]').onclick = () => {
      if (idx > 0) { const x = slides.splice(idx, 1)[0]; slides.splice(idx - 1, 0, x); renderSlides(); }
    };
    el.querySelector('[data-act="down"]').onclick = () => {
      if (idx < slides.length - 1) { const x = slides.splice(idx, 1)[0]; slides.splice(idx + 1, 0, x); renderSlides(); }
    };
    el.querySelector('[data-act="del"]').onclick = () => {
      slides.splice(idx, 1);
      renderSlides();
    };
    slidesList.appendChild(el);
  });
}

btnStart.onclick = async () => {
  errText.textContent = '';
  if (!slides.length) {
    errText.textContent = 'Please upload at least one screenshot first.';
    return;
  }
  if (mode === 'command' && !commandInput.value.trim()) {
    errText.textContent = 'Enter a command describing what the video should explain, or switch to Auto.';
    return;
  }
  btnStart.disabled = true;
  resultBox.style.display = 'none';
  progressBox.style.display = 'block';
  progressFill.style.width = '0%';
  progressPct.textContent = '0%';
  progressLabel.textContent = 'Making video...';

  try {
    const title = titleInput.value.trim() || (commandInput.value.trim().slice(0, 44) || 'Access UG Tutorial');
    const record = await renderAndRecordTutorial({
      title,
      slides,
      command: commandInput.value.trim(),
      mode,
      ratio: selRatio.value,
      pace: selPace.value,
      useVoice: selAudio.value === 'voice',
      onProgress: (p) => {
        const pct = Math.round(p * 100);
        progressFill.style.width = pct + '%';
        progressPct.textContent = pct + '%';
      }
    });
    const url = URL.createObjectURL(record.blob);
    resultVideo.src = url;
    resultMeta.textContent = record.filename + ' · ' + record.aspectRatio + ' · ' + record.duration + 's · ' + fmtSize(record.sizeBytes);
    downloadBtn.href = url;
    downloadBtn.download = record.filename;
    progressBox.style.display = 'none';
    resultBox.style.display = 'block';
  } catch (err) {
    errText.textContent = err && err.message ? err.message : 'Could not create video.';
    progressBox.style.display = 'none';
  } finally {
    btnStart.disabled = false;
  }
};
  </script>
</body>
</html>
`;

const LIBRARY_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Video Library — Access UG Studio</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <header class="topbar">
    <a class="brand" href="index.html">Access UG Studio</a>
    <nav class="nav">
      <a href="index.html">Home</a>
      <a href="create-video.html">Create Video</a>
      <a class="active" href="library.html">Library</a>
    </nav>
    <a class="btn primary btn-top" href="create-video.html">Create New Video</a>
  </header>

  <main class="container">
    <div class="between" style="margin-bottom:20px;">
      <div>
        <h1>Video Library</h1>
        <p class="lead" style="margin-bottom:0;">Watch, search, download, or delete every video you created in this browser.</p>
      </div>
      <a class="btn primary" href="create-video.html">+ Create New Video</a>
    </div>

    <div style="margin-bottom:20px;">
      <input id="searchInput" class="search-input" type="search" placeholder="Search saved videos by title..." />
    </div>

    <div id="libraryGrid"></div>

    <div class="notice">
      Self-contained page with built-in CSS and IndexedDB Library viewer. All videos stay private inside your browser until you download them to your device.
    </div>
  </main>

  <script>
${SHARED_DB_JS}

const grid = document.getElementById('libraryGrid');
const searchInput = document.getElementById('searchInput');
let allVideos = [];
let activeUrls = [];

function revokeActiveUrls() {
  activeUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
  activeUrls = [];
}

function drawVideos() {
  revokeActiveUrls();
  const q = (searchInput.value || '').trim().toLowerCase();
  const list = q ? allVideos.filter(v => String(v.title || '').toLowerCase().includes(q)) : allVideos;

  if (!allVideos.length) {
    grid.className = '';
    grid.innerHTML = '<div class="empty"><p style="margin:0 0 14px;">No videos in your Library yet.</p><a class="btn primary" href="create-video.html">Create Your First Video</a></div>';
    return;
  }
  if (!list.length) {
    grid.className = '';
    grid.innerHTML = '<div class="empty"><p style="margin:0;">No videos match your search.</p></div>';
    return;
  }
  grid.className = 'grid-3';
  grid.innerHTML = '';
  list.forEach(item => {
    const url = URL.createObjectURL(item.blob);
    activeUrls.push(url);
    const card = document.createElement('div');
    card.className = 'video-card';
    card.innerHTML =
      '<video controls playsinline src="' + url + '"></video>' +
      '<div class="video-title">' + escHtml(item.title) + '</div>' +
      '<div class="meta">' + escHtml(item.aspectRatio) + ' · ' + escHtml(item.duration) + 's · ' + escHtml(fmtSize(item.sizeBytes)) + (item.createdAt ? ' · ' + escHtml(fmtDate(item.createdAt)) : '') + '</div>' +
      '<div class="row" style="margin-top:4px;">' +
      '<a class="btn emerald" style="flex:1;" href="' + url + '" download="' + escHtml(item.filename) + '">Download Video</a>' +
      '<button type="button" class="btn danger">Delete</button>' +
      '</div>';
    card.querySelector('button.danger').onclick = async () => {
      try {
        await removeVideoRecord(item.id);
      } catch (e) {}
      allVideos = allVideos.filter(v => v.id !== item.id);
      drawVideos();
    };
    grid.appendChild(card);
  });
}

async function initLibrary() {
  allVideos = await loadVideoRecords();
  drawVideos();
}

searchInput.oninput = drawVideos;
initLibrary();
  </script>
</body>
</html>
`;

export function getMultiPageAppFiles(): GeneratedAppFile[] {
  return [
    {
      name: 'index.html',
      title: 'Home & Dashboard',
      description: 'Complete self-contained home page with embedded CSS/JS, menu links, Library count, and recent videos.',
      mimeType: 'text/html;charset=utf-8',
      content: INDEX_HTML,
    },
    {
      name: 'create-video.html',
      title: 'Create New Video',
      description: 'Complete self-contained video maker with embedded CSS/JS, screenshot uploader, Auto/Command box, and downloader.',
      mimeType: 'text/html;charset=utf-8',
      content: CREATE_HTML,
    },
    {
      name: 'library.html',
      title: 'Video Library',
      description: 'Complete self-contained Library with embedded CSS/JS to watch, search, download, and delete made videos.',
      mimeType: 'text/html;charset=utf-8',
      content: LIBRARY_HTML,
    },
  ];
}
