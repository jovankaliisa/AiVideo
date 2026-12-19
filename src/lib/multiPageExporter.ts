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
button { font: inherit; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 13px 18px;
  background: #0F172A;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}
.brand {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
  white-space: nowrap;
  flex-shrink: 0;
  background: none;
  border: 0;
  color: #F8FAFC;
  padding: 0;
  cursor: pointer;
}
.nav {
  display: flex;
  align-items: center;
  gap: 16px;
  overflow-x: auto;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 500;
}
.nav a, .nav button {
  background: none;
  border: 0;
  color: #94A3B8;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: color 0.15s;
}
.nav a:hover, .nav button:hover { color: #F8FAFC; }
.nav a.active, .nav button.active { color: #FFFFFF; border-bottom-color: #3B82F6; }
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
}
.btn:hover { background: #334155; }
.btn.primary { background: #2563EB; border-color: #2563EB; color: #FFFFFF; }
.btn.primary:hover { background: #3B82F6; }
.btn.emerald { background: #059669; border-color: #059669; color: #FFFFFF; }
.btn.emerald:hover { background: #10B981; }
.btn.danger { color: #FDA4AF; border-color: rgba(244, 63, 94, 0.35); background: transparent; }
.btn.danger:hover { background: rgba(244, 63, 94, 0.12); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.container { max-width: 1080px; margin: 0 auto; padding: 28px 18px 64px; }
h1 { font-size: clamp(24px, 4vw, 36px); margin: 0 0 10px; line-height: 1.15; letter-spacing: -0.02em; }
h2 { font-size: 18px; margin: 0 0 8px; line-height: 1.3; }
.lead { color: #94A3B8; font-size: 14px; line-height: 1.6; max-width: 680px; margin: 0 0 24px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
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
  margin: 30px 0 16px;
}
.dropzone {
  border: 1.5px dashed rgba(96, 165, 250, 0.45);
  background: rgba(11, 17, 32, 0.72);
  border-radius: 12px;
  padding: 34px 18px;
  text-align: center;
  cursor: pointer;
}
.dropzone:hover, .dropzone.drag { border-color: #3B82F6; background: rgba(37, 99, 235, 0.08); }
.slides-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  margin-top: 14px;
}
.slide-item {
  background: #0B1120;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.slide-item img { width: 100%; height: 170px; object-fit: cover; object-position: top; background: #020617; display: block; }
.slide-meta { padding: 8px; display: flex; flex-direction: column; gap: 6px; }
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
.slide-btns button.del { color: #FDA4AF; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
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
.options-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 12px; margin-bottom: 18px; }
.progress-box {
  margin-top: 18px;
  padding: 16px;
  border-radius: 10px;
  background: #0B1120;
  border: 1px solid rgba(59, 130, 246, 0.45);
}
.bar { height: 8px; background: #1E293B; border-radius: 99px; overflow: hidden; margin-top: 10px; }
.bar-fill { height: 100%; width: 0%; background: #3B82F6; transition: width 0.15s; }
.result-box {
  margin-top: 20px;
  padding: 18px;
  border-radius: 12px;
  background: #0B1120;
  border: 1px solid rgba(16, 185, 129, 0.5);
}
.result-box video, .video-card video {
  width: 100%;
  max-height: 400px;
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
  padding: 40px 18px;
  color: #94A3B8;
  background: #0F172A;
  border: 1px dashed rgba(148, 163, 184, 0.25);
  border-radius: 12px;
}
.editor-grid { display: grid; grid-template-columns: 280px 1fr 300px; gap: 16px; align-items: start; }
.scene-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.14);
  background: #0B1120;
  cursor: pointer;
  margin-bottom: 8px;
}
.scene-row.active { border-color: #3B82F6; background: rgba(37, 99, 235, 0.12); }
.scene-thumb { width: 42px; height: 64px; border-radius: 6px; object-fit: cover; object-position: top; background: #020617; flex-shrink: 0; }
.preview-canvas { width: 100%; max-height: 520px; background: #020617; border-radius: 12px; border: 1px solid rgba(148,163,184,0.2); display: block; object-fit: contain; }
.err { color: #FDA4AF; font-size: 13px; }
.hidden { display: none !important; }
@media (max-width: 960px) {
  .editor-grid { grid-template-columns: 1fr; }
}
@media (max-width: 620px) {
  .topbar .btn-top { display: none; }
  .container { padding: 20px 14px 54px; }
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

function drawTutorialFrame(ctx, W, H, t, { title, slides, imgs, command, mode, pace, totalSec, introSec, perSlide }) {
  const isP = H > W;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#050E1E');
  g.addColorStop(0.5, '#0B2145');
  g.addColorStop(1, '#071429');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (!slides.length) {
    ctx.fillStyle = '#93C5FD';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Access UG Tutorial Editor', W / 2, H / 2 - 20);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '400 16px system-ui, sans-serif';
    ctx.fillText('Add screenshots to preview and export your video.', W / 2, H / 2 + 16);
    return;
  }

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
    const text = slides[idx].narration || buildAutoNarration(slides[idx].name, idx, slides.length, command, mode);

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
      wrapText(ctx, slides[idx].title || title, W - px - 52).forEach((l, i) => ctx.fillText(l, px, 210 + i * 42));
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
}

async function renderAndRecordTutorial({ title, slides, command, mode, ratio, pace, useVoice, onProgress }) {
  if (!window.MediaRecorder) {
    throw new Error('Video recording is not supported in this browser. Try Chrome, Edge, or Firefox.');
  }
  const W = ratio === '9:16' ? 720 : 1280;
  const H = ratio === '9:16' ? 1280 : 720;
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

  const cfg = { title, slides, imgs, command, mode, pace, totalSec, introSec, perSlide };
  drawTutorialFrame(ctx, W, H, 0, cfg);
  rec.start(250);
  const start = performance.now();

  let lastSpokenIdx = -1;
  if (useVoice && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }

  await new Promise((resolve) => {
    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      drawTutorialFrame(ctx, W, H, elapsed, cfg);
      if (useVoice && 'speechSynthesis' in window && elapsed >= introSec) {
        const idx = Math.floor((elapsed - introSec) / perSlide);
        if (idx >= 0 && idx < slides.length && idx !== lastSpokenIdx) {
          lastSpokenIdx = idx;
          try {
            const text = slides[idx].narration || buildAutoNarration(slides[idx].name, idx, slides.length, command, mode);
            const utter = new SpeechSynthesisUtterance(text);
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
  } catch (e) {}
  return record;
}`;

const ALL_IN_ONE_INDEX_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Access UG Tutorial Studio</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <header class="topbar">
    <button type="button" class="brand" data-go="home">Access UG Studio</button>
    <nav class="nav">
      <button type="button" class="active" data-go="home">Home</button>
      <button type="button" data-go="create">Create Video</button>
      <button type="button" data-go="library">Library (<span id="navCount">0</span>)</button>
      <a href="editor.html">Editor</a>
    </nav>
    <button type="button" class="btn primary btn-top" data-go="create">+ Create Video</button>
  </header>

  <main class="container">
    <section id="view-home">
      <h1>Turn Screenshots into Tutorial Videos</h1>
      <p class="lead">
        Upload screenshots from your system, pick Auto or enter a command, and generate smooth scrolling tutorial videos saved right inside your Library. Everything works in this file on GitHub Pages.
      </p>

      <div class="grid-3">
        <div class="card">
          <h2>Create New Video</h2>
          <p>Upload screenshots in order, type what to explain (or leave on Auto), and click Start Making Video.</p>
          <button type="button" class="btn primary" data-go="create">Open Video Creator</button>
        </div>
        <div class="card">
          <h2>Video Library</h2>
          <p>Watch, search, manage, and download every generated video saved in this browser.</p>
          <button type="button" class="btn" data-go="library">Open Library (<span id="libCount">0</span>)</button>
        </div>
        <div class="card">
          <h2>Scene Editor</h2>
          <p>Edit step titles, customize every caption, preview the animated tutorial, and export anytime.</p>
          <a class="btn" href="editor.html">Open Editor</a>
        </div>
      </div>

      <div class="section-head">
        <h2>Recent Videos</h2>
        <button type="button" style="color:#60A5FA; background:none; border:0; cursor:pointer; font-size:13px;" data-go="library">View all →</button>
      </div>
      <div id="recentGrid"></div>
    </section>

    <section id="view-create" class="hidden">
      <h1>Create New Video</h1>
      <p class="lead">
        Add your screenshots in order, choose Auto or type a command explaining what the video should show, then click Start Making Video.
      </p>

      <div class="card">
        <div class="field">
          <label>1. Screenshots (<span id="slideCount">0</span>)</label>
          <input id="fileInput" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden />
          <div id="dropzone" class="dropzone" role="button" tabindex="0">
            <div style="font-weight:600; font-size:15px; margin-bottom:6px;">Tap or drag screenshots here</div>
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

        <div id="progressBox" class="progress-box hidden">
          <div class="between">
            <span id="progressLabel" style="font-size:13px; color:#BFDBFE;">Processing screenshots...</span>
            <span id="progressPct" class="meta" style="color:#BFDBFE;">0%</span>
          </div>
          <div class="bar"><div id="progressFill" class="bar-fill"></div></div>
        </div>

        <div id="resultBox" class="result-box hidden">
          <h2 style="color:#6EE7B7;">Video Ready & Saved to Library</h2>
          <video id="resultVideo" controls playsinline></video>
          <div class="between">
            <span id="resultMeta" class="meta"></span>
            <div class="row">
              <a id="downloadBtn" class="btn emerald">Download Video</a>
              <button type="button" class="btn" data-go="library">Open Library</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="view-library" class="hidden">
      <div class="between" style="margin-bottom:20px;">
        <div>
          <h1>Video Library</h1>
          <p class="lead" style="margin-bottom:0;">Watch, search, download, or delete every video you created in this browser.</p>
        </div>
        <button type="button" class="btn primary" data-go="create">+ Create New Video</button>
      </div>

      <div style="margin-bottom:18px;">
        <input id="searchInput" class="search-input" type="search" placeholder="Search saved videos by title..." />
      </div>

      <div id="libraryGrid"></div>
    </section>
  </main>

  <script>
${SHARED_DB_JS}

${SHARED_RENDERER_JS}

let allVideos = [];
let slides = [];
let mode = 'auto';
let activeUrls = [];

function clearUrls() {
  activeUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
  activeUrls = [];
}

function goPage(page) {
  ['home', 'create', 'library'].forEach(p => {
    const sec = document.getElementById('view-' + p);
    if (sec) sec.classList.toggle('hidden', p !== page);
  });
  document.querySelectorAll('.nav [data-go]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-go') === page);
  });
  if (page === 'home' || page === 'library') {
    void refreshLibrary();
  }
  window.scrollTo(0, 0);
}

document.querySelectorAll('[data-go]').forEach(el => {
  el.addEventListener('click', () => goPage(el.getAttribute('data-go')));
});

function buildVideoCard(item, showDelete) {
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
    (showDelete ? '<button type="button" class="btn danger">Delete</button>' : '') +
    '</div>';
  if (showDelete) {
    card.querySelector('button.danger').onclick = async () => {
      try { await removeVideoRecord(item.id); } catch (e) {}
      allVideos = allVideos.filter(v => v.id !== item.id);
      renderLists();
    };
  }
  return card;
}

function renderLists() {
  clearUrls();
  document.getElementById('navCount').textContent = String(allVideos.length);
  document.getElementById('libCount').textContent = String(allVideos.length);

  const recentGrid = document.getElementById('recentGrid');
  if (!allVideos.length) {
    recentGrid.className = '';
    recentGrid.innerHTML = '<div class="empty"><p style="margin:0 0 14px;">No videos created yet.</p><button type="button" class="btn primary" id="emptyCreateBtn">Create Your First Video</button></div>';
    const b = document.getElementById('emptyCreateBtn');
    if (b) b.onclick = () => goPage('create');
  } else {
    recentGrid.className = 'grid-3';
    recentGrid.innerHTML = '';
    allVideos.slice(0, 3).forEach(v => recentGrid.appendChild(buildVideoCard(v, false)));
  }

  const libGrid = document.getElementById('libraryGrid');
  const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
  const filtered = q ? allVideos.filter(v => String(v.title || '').toLowerCase().includes(q)) : allVideos;
  if (!allVideos.length) {
    libGrid.className = '';
    libGrid.innerHTML = '<div class="empty"><p style="margin:0 0 14px;">Your Library is empty.</p><button type="button" class="btn primary" id="libEmptyBtn">Create Your First Video</button></div>';
    const b = document.getElementById('libEmptyBtn');
    if (b) b.onclick = () => goPage('create');
  } else if (!filtered.length) {
    libGrid.className = '';
    libGrid.innerHTML = '<div class="empty"><p style="margin:0;">No videos match your search.</p></div>';
  } else {
    libGrid.className = 'grid-3';
    libGrid.innerHTML = '';
    filtered.forEach(v => libGrid.appendChild(buildVideoCard(v, true)));
  }
}

async function refreshLibrary() {
  allVideos = await loadVideoRecords();
  renderLists();
}

document.getElementById('searchInput').oninput = renderLists;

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
  resultBox.classList.add('hidden');
  progressBox.classList.remove('hidden');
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
    progressBox.classList.add('hidden');
    resultBox.classList.remove('hidden');
    allVideos = [record, ...allVideos.filter(v => v.id !== record.id)];
    document.getElementById('navCount').textContent = String(allVideos.length);
    document.getElementById('libCount').textContent = String(allVideos.length);
  } catch (err) {
    errText.textContent = err && err.message ? err.message : 'Could not create video.';
    progressBox.classList.add('hidden');
  } finally {
    btnStart.disabled = false;
  }
};

void refreshLibrary();
  </script>
</body>
</html>
`;

const STANDALONE_CREATE_HTML = `<!doctype html>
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
      <a href="editor.html">Editor</a>
    </nav>
    <a class="btn btn-top" href="library.html">Open Library</a>
  </header>
  <main class="container">
    <h1>Create New Video</h1>
    <p class="lead">Add screenshots in order, choose Auto or Command mode, and click Start Making Video.</p>
    <div class="card">
      <div class="field">
        <label>1. Screenshots (<span id="slideCount">0</span>)</label>
        <input id="fileInput" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden />
        <div id="dropzone" class="dropzone" role="button" tabindex="0">
          <div style="font-weight:600; font-size:15px; margin-bottom:6px;">Tap or drag screenshots here</div>
          <div style="color:#94A3B8; font-size:13px;">JPEG, PNG, or WebP</div>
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
        <textarea id="commandInput" rows="3" placeholder="Optional in Auto mode, or enter a command..."></textarea>
      </div>
      <div class="options-row">
        <div class="field" style="margin-bottom:0;">
          <label for="selRatio">Format</label>
          <select id="selRatio"><option value="9:16">9:16 Mobile</option><option value="16:9">16:9 Desktop</option></select>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label for="selPace">Speed</label>
          <select id="selPace"><option value="fast">Fast (~15–20s)</option><option value="detailed">Detailed</option></select>
        </div>
        <div class="field" style="margin-bottom:0;">
          <label for="selAudio">Audio</label>
          <select id="selAudio"><option value="silent">Video Only</option><option value="voice">Speak Live While Recording</option></select>
        </div>
      </div>
      <div class="row">
        <button id="btnStart" type="button" class="btn primary" style="padding:12px 24px;">Start Making Video</button>
        <span id="errText" class="err"></span>
      </div>
      <div id="progressBox" class="progress-box hidden">
        <div class="between"><span id="progressLabel" style="font-size:13px; color:#BFDBFE;">Making video...</span><span id="progressPct" class="meta" style="color:#BFDBFE;">0%</span></div>
        <div class="bar"><div id="progressFill" class="bar-fill"></div></div>
      </div>
      <div id="resultBox" class="result-box hidden">
        <h2 style="color:#6EE7B7;">Video Ready & Saved to Library</h2>
        <video id="resultVideo" controls playsinline></video>
        <div class="between"><span id="resultMeta" class="meta"></span><div class="row"><a id="downloadBtn" class="btn emerald">Download Video</a><a class="btn" href="library.html">Open Library</a></div></div>
      </div>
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
const progressPct = document.getElementById('progressPct');
const progressFill = document.getElementById('progressFill');
const resultBox = document.getElementById('resultBox');
const resultVideo = document.getElementById('resultVideo');
const resultMeta = document.getElementById('resultMeta');
const downloadBtn = document.getElementById('downloadBtn');
modeAuto.onclick = () => { mode = 'auto'; modeAuto.classList.add('active'); modeCmd.classList.remove('active'); };
modeCmd.onclick = () => { mode = 'command'; modeCmd.classList.add('active'); modeAuto.classList.remove('active'); };
dropzone.onclick = () => fileInput.click();
dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add('drag'); };
dropzone.ondragleave = () => dropzone.classList.remove('drag');
dropzone.ondrop = (e) => { e.preventDefault(); dropzone.classList.remove('drag'); handleFiles(e.dataTransfer.files); };
fileInput.onchange = (e) => { handleFiles(e.target.files); fileInput.value = ''; };
function handleFiles(fileList) {
  Array.from(fileList || []).sort((a, b) => a.name.localeCompare(b.name)).forEach(file => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
    const r = new FileReader();
    r.onload = () => { slides.push({ name: file.name, dataUrl: r.result }); renderSlides(); };
    r.readAsDataURL(file);
  });
}
function renderSlides() {
  slideCount.textContent = String(slides.length);
  slidesList.innerHTML = '';
  slides.forEach((s, idx) => {
    const el = document.createElement('div');
    el.className = 'slide-item';
    el.innerHTML = '<img src="' + escHtml(s.dataUrl) + '" alt="Slide" /><div class="slide-meta"><div class="slide-name">' + (idx + 1) + '. ' + escHtml(s.name) + '</div><div class="slide-btns"><button type="button" data-act="up">Prev</button><button type="button" data-act="down">Next</button><button type="button" class="del" data-act="del">Del</button></div></div>';
    el.querySelector('[data-act="up"]').onclick = () => { if (idx > 0) { slides.splice(idx - 1, 0, slides.splice(idx, 1)[0]); renderSlides(); } };
    el.querySelector('[data-act="down"]').onclick = () => { if (idx < slides.length - 1) { slides.splice(idx + 1, 0, slides.splice(idx, 1)[0]); renderSlides(); } };
    el.querySelector('[data-act="del"]').onclick = () => { slides.splice(idx, 1); renderSlides(); };
    slidesList.appendChild(el);
  });
}
btnStart.onclick = async () => {
  errText.textContent = '';
  if (!slides.length) { errText.textContent = 'Please upload at least one screenshot first.'; return; }
  btnStart.disabled = true; resultBox.classList.add('hidden'); progressBox.classList.remove('hidden');
  try {
    const title = titleInput.value.trim() || (commandInput.value.trim().slice(0, 44) || 'Access UG Tutorial');
    const record = await renderAndRecordTutorial({
      title, slides, command: commandInput.value.trim(), mode,
      ratio: selRatio.value, pace: selPace.value, useVoice: selAudio.value === 'voice',
      onProgress: (p) => { const pct = Math.round(p * 100); progressFill.style.width = pct + '%'; progressPct.textContent = pct + '%'; }
    });
    const url = URL.createObjectURL(record.blob);
    resultVideo.src = url;
    resultMeta.textContent = record.filename + ' · ' + record.aspectRatio + ' · ' + record.duration + 's · ' + fmtSize(record.sizeBytes);
    downloadBtn.href = url; downloadBtn.download = record.filename;
    progressBox.classList.add('hidden'); resultBox.classList.remove('hidden');
  } catch (err) {
    errText.textContent = err && err.message ? err.message : 'Could not create video.';
    progressBox.classList.add('hidden');
  } finally { btnStart.disabled = false; }
};
  </script>
</body>
</html>
`;

const STANDALONE_LIBRARY_HTML = `<!doctype html>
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
      <a href="editor.html">Editor</a>
    </nav>
    <a class="btn primary btn-top" href="create-video.html">+ Create Video</a>
  </header>
  <main class="container">
    <div class="between" style="margin-bottom:20px;">
      <div>
        <h1>Video Library</h1>
        <p class="lead" style="margin-bottom:0;">Watch, search, download, or delete every video saved in this browser.</p>
      </div>
      <a class="btn primary" href="create-video.html">+ Create New Video</a>
    </div>
    <div style="margin-bottom:18px;"><input id="searchInput" class="search-input" type="search" placeholder="Search saved videos..." /></div>
    <div id="libraryGrid"></div>
  </main>
  <script>
${SHARED_DB_JS}
const grid = document.getElementById('libraryGrid');
const searchInput = document.getElementById('searchInput');
let allVideos = [];
let activeUrls = [];
function draw() {
  activeUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} }); activeUrls = [];
  const q = (searchInput.value || '').trim().toLowerCase();
  const list = q ? allVideos.filter(v => String(v.title || '').toLowerCase().includes(q)) : allVideos;
  if (!allVideos.length) {
    grid.className = '';
    grid.innerHTML = '<div class="empty"><p style="margin:0 0 14px;">No videos in your Library yet.</p><a class="btn primary" href="create-video.html">Create Your First Video</a></div>';
    return;
  }
  if (!list.length) { grid.className = ''; grid.innerHTML = '<div class="empty"><p style="margin:0;">No matches found.</p></div>'; return; }
  grid.className = 'grid-3'; grid.innerHTML = '';
  list.forEach(item => {
    const url = URL.createObjectURL(item.blob); activeUrls.push(url);
    const card = document.createElement('div'); card.className = 'video-card';
    card.innerHTML = '<video controls playsinline src="' + url + '"></video><div class="video-title">' + escHtml(item.title) + '</div><div class="meta">' + escHtml(item.aspectRatio) + ' · ' + escHtml(item.duration) + 's · ' + escHtml(fmtSize(item.sizeBytes)) + '</div><div class="row" style="margin-top:4px;"><a class="btn emerald" style="flex:1;" href="' + url + '" download="' + escHtml(item.filename) + '">Download Video</a><button type="button" class="btn danger">Delete</button></div>';
    card.querySelector('button.danger').onclick = async () => { try { await removeVideoRecord(item.id); } catch (e) {} allVideos = allVideos.filter(v => v.id !== item.id); draw(); };
    grid.appendChild(card);
  });
}
searchInput.oninput = draw;
loadVideoRecords().then(list => { allVideos = list; draw(); });
  </script>
</body>
</html>
`;

const STANDALONE_EDITOR_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tutorial Editor — Access UG Studio</title>
  <style>${SHARED_CSS}</style>
</head>
<body>
  <header class="topbar">
    <a class="brand" href="index.html">Access UG Studio</a>
    <nav class="nav">
      <a href="index.html">Home</a>
      <a href="create-video.html">Create Video</a>
      <a href="library.html">Library</a>
      <a class="active" href="editor.html">Editor</a>
    </nav>
    <button id="exportBtn" type="button" class="btn emerald btn-top">Export Video</button>
  </header>

  <main class="container" style="max-width:1240px;">
    <div class="between" style="margin-bottom:18px;">
      <div>
        <h1>Tutorial Scene Editor</h1>
        <p class="lead" style="margin-bottom:0;">Add screenshots, edit every step caption and title, preview live, and export to your Library.</p>
      </div>
      <div class="row">
        <button id="addSlideBtn" type="button" class="btn primary">+ Add Screenshots</button>
        <input id="fileInput" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden />
      </div>
    </div>

    <div class="editor-grid">
      <div class="card">
        <h2 style="margin-bottom:12px;">Scenes (<span id="sceneCount">0</span>)</h2>
        <div id="sceneList"></div>
      </div>

      <div class="card" style="text-align:center;">
        <canvas id="stageCanvas" width="720" height="1280" class="preview-canvas"></canvas>
        <div class="row" style="justify-content:center; margin-top:14px;">
          <button id="playBtn" type="button" class="btn primary">Play Preview</button>
          <select id="ratioSel" style="padding:9px 10px; border-radius:8px; background:#0B1120; color:#F8FAFC; border:1px solid rgba(148,163,184,0.25);">
            <option value="9:16">9:16 Mobile</option>
            <option value="16:9">16:9 Desktop</option>
          </select>
          <select id="paceSel" style="padding:9px 10px; border-radius:8px; background:#0B1120; color:#F8FAFC; border:1px solid rgba(148,163,184,0.25);">
            <option value="fast">Fast</option>
            <option value="detailed">Detailed</option>
          </select>
          <button id="exportBtn2" type="button" class="btn emerald">Export & Save</button>
        </div>
        <div id="progressBox" class="progress-box hidden" style="text-align:left;">
          <div class="between"><span id="progLbl" class="meta" style="color:#BFDBFE;">Exporting video...</span><span id="progPct" class="meta" style="color:#BFDBFE;">0%</span></div>
          <div class="bar"><div id="progFill" class="bar-fill"></div></div>
        </div>
        <div id="resultBox" class="result-box hidden" style="text-align:left;">
          <div class="between">
            <span style="color:#6EE7B7; font-size:13px; font-weight:600;">Saved to Library!</span>
            <div class="row"><a id="dlLink" class="btn emerald">Download</a><a class="btn" href="library.html">Open Library</a></div>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 style="margin-bottom:12px;">Script & Title</h2>
        <div class="field">
          <label for="projTitle">Video Title</label>
          <input id="projTitle" type="text" value="Access UG Tutorial" />
        </div>
        <div class="field">
          <label for="sceneTitle">Selected Step Title</label>
          <input id="sceneTitle" type="text" placeholder="Add a screenshot first" />
        </div>
        <div class="field">
          <label for="sceneNarration">Caption / Narration</label>
          <textarea id="sceneNarration" rows="4" placeholder="Write what viewers should do on this step..."></textarea>
        </div>
        <div class="row">
          <button id="moveUpBtn" type="button" class="btn">Move Up</button>
          <button id="moveDownBtn" type="button" class="btn">Move Down</button>
          <button id="delSceneBtn" type="button" class="btn danger">Delete</button>
        </div>
        <p id="errText" class="err" style="margin-top:12px;"></p>
      </div>
    </div>
  </main>

  <script>
${SHARED_DB_JS}
${SHARED_RENDERER_JS}

let slides = [];
let imgs = [];
let selectedIdx = 0;
let isPlaying = false;
let raf = 0;
let playStart = 0;

const canvas = document.getElementById('stageCanvas');
const ctx = canvas.getContext('2d');
const fileInput = document.getElementById('fileInput');
const sceneList = document.getElementById('sceneList');
const sceneCount = document.getElementById('sceneCount');
const projTitle = document.getElementById('projTitle');
const sceneTitle = document.getElementById('sceneTitle');
const sceneNarration = document.getElementById('sceneNarration');
const ratioSel = document.getElementById('ratioSel');
const paceSel = document.getElementById('paceSel');
const playBtn = document.getElementById('playBtn');
const errText = document.getElementById('errText');

function getCfg() {
  const ratio = ratioSel.value;
  const pace = paceSel.value;
  const perSlide = pace === 'fast' ? 2.4 : 4.2;
  const introSec = 1.9;
  const totalSec = introSec + slides.length * perSlide + 1.8;
  return { title: projTitle.value.trim() || 'Access UG Tutorial', slides, imgs, command: '', mode: 'auto', ratio, pace, introSec, perSlide, totalSec };
}

function redraw(t) {
  const cfg = getCfg();
  const W = cfg.ratio === '9:16' ? 720 : 1280;
  const H = cfg.ratio === '9:16' ? 1280 : 720;
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  drawTutorialFrame(ctx, W, H, t, cfg);
}

function syncInspector() {
  const s = slides[selectedIdx];
  sceneTitle.value = s ? (s.title || '') : '';
  sceneNarration.value = s ? (s.narration || '') : '';
  sceneTitle.disabled = !s;
  sceneNarration.disabled = !s;
}

function renderList() {
  sceneCount.textContent = String(slides.length);
  sceneList.innerHTML = '';
  if (!slides.length) {
    sceneList.innerHTML = '<div class="empty" style="padding:20px 12px; font-size:12px;">Tap + Add Screenshots above to start editing scenes.</div>';
    syncInspector();
    redraw(0);
    return;
  }
  slides.forEach((s, idx) => {
    const row = document.createElement('div');
    row.className = 'scene-row' + (idx === selectedIdx ? ' active' : '');
    row.innerHTML = '<img class="scene-thumb" src="' + escHtml(s.dataUrl) + '" alt="Step" /><div style="min-width:0;"><div class="slide-name" style="font-weight:600;">' + (idx + 1) + '. ' + escHtml(s.title || s.name) + '</div><div class="meta" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + escHtml(s.narration || 'No caption yet') + '</div></div>';
    row.onclick = () => {
      stopPlay();
      selectedIdx = idx;
      renderList();
      const cfg = getCfg();
      redraw(cfg.introSec + idx * cfg.perSlide + cfg.perSlide * 0.45);
    };
    sceneList.appendChild(row);
  });
  syncInspector();
  const cfg = getCfg();
  redraw(cfg.introSec + selectedIdx * cfg.perSlide + cfg.perSlide * 0.45);
}

function stopPlay() {
  isPlaying = false;
  cancelAnimationFrame(raf);
  playBtn.textContent = 'Play Preview';
}

playBtn.onclick = () => {
  if (!slides.length) { errText.textContent = 'Add at least one screenshot to play.'; return; }
  errText.textContent = '';
  if (isPlaying) { stopPlay(); return; }
  isPlaying = true;
  playBtn.textContent = 'Pause Preview';
  playStart = performance.now();
  const tick = () => {
    if (!isPlaying) return;
    const cfg = getCfg();
    const elapsed = (performance.now() - playStart) / 1000;
    redraw(Math.min(cfg.totalSec, elapsed));
    if (elapsed >= cfg.totalSec) { stopPlay(); return; }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
};

document.getElementById('addSlideBtn').onclick = () => fileInput.click();
fileInput.onchange = async (e) => {
  const files = Array.from(e.target.files || []).sort((a, b) => a.name.localeCompare(b.name));
  for (const file of files) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) continue;
    const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); });
    const img = await loadImg(dataUrl);
    slides.push({ name: file.name, title: 'Step ' + (slides.length + 1), narration: 'Review the highlighted area and continue.', dataUrl });
    imgs.push(img);
  }
  e.target.value = '';
  selectedIdx = Math.max(0, slides.length - 1);
  renderList();
};

projTitle.oninput = () => redraw(0);
sceneTitle.oninput = () => { if (slides[selectedIdx]) { slides[selectedIdx].title = sceneTitle.value; renderList(); } };
sceneNarration.oninput = () => { if (slides[selectedIdx]) { slides[selectedIdx].narration = sceneNarration.value; const cfg = getCfg(); redraw(cfg.introSec + selectedIdx * cfg.perSlide + cfg.perSlide * 0.45); } };
ratioSel.onchange = () => { stopPlay(); renderList(); };
paceSel.onchange = () => { stopPlay(); renderList(); };

document.getElementById('moveUpBtn').onclick = () => {
  if (selectedIdx <= 0) return;
  slides.splice(selectedIdx - 1, 0, slides.splice(selectedIdx, 1)[0]);
  imgs.splice(selectedIdx - 1, 0, imgs.splice(selectedIdx, 1)[0]);
  selectedIdx -= 1; renderList();
};
document.getElementById('moveDownBtn').onclick = () => {
  if (selectedIdx >= slides.length - 1) return;
  slides.splice(selectedIdx + 1, 0, slides.splice(selectedIdx, 1)[0]);
  imgs.splice(selectedIdx + 1, 0, imgs.splice(selectedIdx, 1)[0]);
  selectedIdx += 1; renderList();
};
document.getElementById('delSceneBtn').onclick = () => {
  if (!slides.length) return;
  slides.splice(selectedIdx, 1); imgs.splice(selectedIdx, 1);
  selectedIdx = Math.max(0, selectedIdx - 1); renderList();
};

async function runExport() {
  errText.textContent = '';
  if (!slides.length) { errText.textContent = 'Add at least one screenshot before exporting.'; return; }
  stopPlay();
  document.getElementById('progressBox').classList.remove('hidden');
  document.getElementById('resultBox').classList.add('hidden');
  try {
    const rec = await renderAndRecordTutorial({
      title: projTitle.value.trim() || 'Access UG Tutorial',
      slides,
      command: '',
      mode: 'auto',
      ratio: ratioSel.value,
      pace: paceSel.value,
      useVoice: false,
      onProgress: (p) => {
        const pct = Math.round(p * 100);
        document.getElementById('progFill').style.width = pct + '%';
        document.getElementById('progPct').textContent = pct + '%';
      }
    });
    const url = URL.createObjectURL(rec.blob);
    const dl = document.getElementById('dlLink');
    dl.href = url; dl.download = rec.filename;
    document.getElementById('progressBox').classList.add('hidden');
    document.getElementById('resultBox').classList.remove('hidden');
  } catch (err) {
    errText.textContent = err && err.message ? err.message : 'Export failed.';
    document.getElementById('progressBox').classList.add('hidden');
  }
}

document.getElementById('exportBtn').onclick = runExport;
document.getElementById('exportBtn2').onclick = runExport;

renderList();
  </script>
</body>
</html>
`;

export function getMultiPageAppFiles(): GeneratedAppFile[] {
  return [
    {
      name: 'index.html',
      title: 'Home & All-in-One App',
      description:
        'Complete self-contained Home, Create Video, and Library inside one file (CSS + JS included). Upload just this file and your site works immediately.',
      mimeType: 'text/html;charset=utf-8',
      content: ALL_IN_ONE_INDEX_HTML,
    },
    {
      name: 'create-video.html',
      title: 'Create New Video',
      description:
        'Complete self-contained screenshot-to-video maker with Auto/Command mode, progress bar, Library save, and Video Download.',
      mimeType: 'text/html;charset=utf-8',
      content: STANDALONE_CREATE_HTML,
    },
    {
      name: 'library.html',
      title: 'Video Library',
      description:
        'Complete self-contained Library page to search, play, download, and delete every saved tutorial video.',
      mimeType: 'text/html;charset=utf-8',
      content: STANDALONE_LIBRARY_HTML,
    },
    {
      name: 'editor.html',
      title: 'Tutorial Scene Editor',
      description:
        'Complete self-contained Editor with scene ordering, custom step titles and captions, live Canvas preview, and video export.',
      mimeType: 'text/html;charset=utf-8',
      content: STANDALONE_EDITOR_HTML,
    },
  ];
}
