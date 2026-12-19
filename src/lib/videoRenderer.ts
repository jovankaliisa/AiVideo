import type {
  ActionKeyframe,
  AspectRatio,
  HighlightBox,
  StudioSettings,
  TutorialScene,
} from '../types';

export interface SceneTiming {
  scene: TutorialScene;
  index: number;
  start: number;
  end: number;
  duration: number;
  stepNumber: number | null;
  totalSteps: number;
}

export function getCanvasDimensions(aspectRatio: AspectRatio): { width: number; height: number } {
  return aspectRatio === '9:16' ? { width: 720, height: 1280 } : { width: 1280, height: 720 };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function getCaptionChunk(narration: string, progress: number): string {
  const words = narration.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const chunkSize = 10;
  const totalChunks = Math.ceil(words.length / chunkSize);
  const effectiveProgress = clamp(progress / 0.94, 0, 0.999);
  const chunkIdx = Math.min(totalChunks - 1, Math.floor(effectiveProgress * totalChunks));
  return words.slice(chunkIdx * chunkSize, (chunkIdx + 1) * chunkSize).join(' ');
}

interface InterpolatedCursor {
  x: number;
  y: number;
  zoom: number;
  activeBox: HighlightBox | null;
  activeBoxAlpha: number;
  accent: 'blue' | 'emerald';
  tapPulse: number | null; // 0..1 when tap ripple is animating
  pressScale: number;
  isScrolling: boolean;
}

function interpolateKeyframes(
  keyframes: ActionKeyframe[],
  progress: number
): InterpolatedCursor {
  if (keyframes.length === 0) {
    return {
      x: 0.5,
      y: 0.5,
      zoom: 1,
      activeBox: null,
      activeBoxAlpha: 0,
      accent: 'blue',
      tapPulse: null,
      pressScale: 1,
      isScrolling: false,
    };
  }

  const sorted = [...keyframes].sort((a, b) => a.at - b.at);
  let x = sorted[0].x;
  let y = sorted[0].y;
  let zoom = sorted[0].zoom ?? 1;
  let activeBox: HighlightBox | null = null;
  let activeBoxAlpha = 0;
  let accent: 'blue' | 'emerald' = sorted[0].accent ?? 'blue';
  let tapPulse: number | null = null;
  let pressScale = 1;
  let isScrolling = false;

  if (progress <= sorted[0].at) {
    const enterT = sorted[0].at > 0 ? clamp(progress / sorted[0].at, 0, 1) : 1;
    const e = easeInOutCubic(enterT);
    x = lerp(0.5, sorted[0].x, e);
    y = lerp(0.52, sorted[0].y, e);
    zoom = lerp(1.0, sorted[0].zoom ?? 1, e);
    if (sorted[0].box) {
      activeBox = sorted[0].box;
      activeBoxAlpha = e;
    }
  } else {
    for (let i = 0; i < sorted.length; i += 1) {
      const curr = sorted[i];
      const next = sorted[i + 1];
      if (!next || progress <= next.at) {
        if (next && next.at > curr.at) {
          const span = (progress - curr.at) / (next.at - curr.at);
          const travelWindow = curr.type === 'scroll' || next.type === 'scroll' ? 0.92 : 0.7;
          const moveT = easeInOutCubic(clamp(span / travelWindow, 0, 1));
          x = lerp(curr.x, next.x, moveT);
          y = lerp(curr.y, next.y, moveT);
          zoom = lerp(curr.zoom ?? 1, next.zoom ?? 1, moveT);
          if (curr.type === 'scroll' || next.type === 'scroll') {
            isScrolling = span < 0.92;
          }
          if (next.box && span > 0.35) {
            activeBox = next.box;
            activeBoxAlpha = easeOutCubic(clamp((span - 0.35) / 0.35, 0, 1));
            accent = next.accent ?? 'blue';
          } else if (curr.box) {
            activeBox = curr.box;
            activeBoxAlpha = next.box ? clamp(1 - span / 0.35, 0, 1) : 1;
            accent = curr.accent ?? 'blue';
          }
        } else {
          x = curr.x;
          y = curr.y;
          zoom = curr.zoom ?? 1;
          if (curr.box) {
            activeBox = curr.box;
            activeBoxAlpha = 1;
            accent = curr.accent ?? 'blue';
          }
        }
        break;
      }
    }
  }

  for (const kf of sorted) {
    if (kf.type === 'tap') {
      const dt = progress - kf.at;
      if (dt >= 0 && dt <= 0.28) {
        tapPulse = dt / 0.28;
        accent = kf.accent ?? 'blue';
        if (dt < 0.06) {
          pressScale = lerp(1, 0.82, dt / 0.06);
        } else if (dt < 0.14) {
          pressScale = lerp(0.82, 1, (dt - 0.06) / 0.08);
        }
        if (kf.box) {
          activeBox = kf.box;
          activeBoxAlpha = 1;
        }
      }
    }
  }

  return { x, y, zoom, activeBox, activeBoxAlpha, accent, tapPulse, pressScale, isScrolling };
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number
): void {
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#050E1E');
  grad.addColorStop(0.5, '#0B2145');
  grad.addColorStop(1, '#071429');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft ambient cobalt glow
  const glowX = width * (0.45 + Math.sin(time * 0.35) * 0.04);
  const glowY = height * (0.38 + Math.cos(time * 0.25) * 0.03);
  const radial = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(width, height) * 0.55);
  radial.addColorStop(0, 'rgba(37, 99, 235, 0.24)');
  radial.addColorStop(0.55, 'rgba(14, 116, 144, 0.07)');
  radial.addColorStop(1, 'rgba(6, 19, 38, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric dot grid
  ctx.fillStyle = 'rgba(148, 163, 184, 0.06)';
  const spacing = 36;
  for (let gx = spacing / 2; gx < width; gx += spacing) {
    for (let gy = spacing / 2; gy < height; gy += spacing) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
}

function drawPhoneScreenImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  zoom: number,
  focusX: number,
  focusY: number,
  offsetY = 0,
  offsetX = 0,
  alpha = 1
): void {
  if (!img || !img.complete || img.naturalWidth === 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.globalAlpha = alpha;

  const safeZoom = Math.max(1, Math.min(1.3, zoom));
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const frameAspect = sw / sh;
  let drawW = sw;
  let drawH = sh;
  if (imgAspect > frameAspect) {
    drawH = sh;
    drawW = sh * imgAspect;
  } else {
    drawW = sw;
    drawH = sw / imgAspect;
  }

  drawW *= safeZoom;
  drawH *= safeZoom;

  const baseCenterX = sx + sw / 2;
  const baseCenterY = sy + sh / 2;

  const targetOffsetX = (0.5 - focusX) * sw * (safeZoom - 1) * 0.85;
  const targetOffsetY = (0.5 - focusY) * sh * (safeZoom - 1) * 0.85;

  const dx = clamp(baseCenterX - drawW / 2 + targetOffsetX, sx + sw - drawW, sx) + offsetX;
  const dy = clamp(baseCenterY - drawH / 2 + targetOffsetY, sy + sh - drawH, sy) + offsetY;

  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function mapNormalizedToScreen(
  nx: number,
  ny: number,
  img: HTMLImageElement | undefined,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  zoom: number,
  focusX: number,
  focusY: number
): { px: number; py: number; scaleX: number; scaleY: number } {
  const safeZoom = Math.max(1, Math.min(1.3, zoom));
  const imgAspect = img && img.naturalWidth > 0 ? img.naturalWidth / img.naturalHeight : 720 / 1611;
  const frameAspect = sw / sh;
  let drawW = sw;
  let drawH = sh;
  if (imgAspect > frameAspect) {
    drawH = sh;
    drawW = sh * imgAspect;
  } else {
    drawW = sw;
    drawH = sw / imgAspect;
  }
  drawW *= safeZoom;
  drawH *= safeZoom;

  const targetOffsetX = (0.5 - focusX) * sw * (safeZoom - 1) * 0.85;
  const targetOffsetY = (0.5 - focusY) * sh * (safeZoom - 1) * 0.85;

  const dx = clamp(sx + sw / 2 - drawW / 2 + targetOffsetX, sx + sw - drawW, sx);
  const dy = clamp(sy + sh / 2 - drawH / 2 + targetOffsetY, sy + sh - drawH, sy);

  return {
    px: dx + nx * drawW,
    py: dy + ny * drawH,
    scaleX: drawW,
    scaleY: drawH,
  };
}

function drawCursorArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.shadowColor = 'rgba(2, 6, 23, 0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 28);
  ctx.lineTo(7.5, 22);
  ctx.lineTo(13, 32);
  ctx.lineTo(18, 29.5);
  ctx.lineTo(12.5, 19.5);
  ctx.lineTo(22, 18.5);
  ctx.closePath();

  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#0F172A';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

function drawTouchDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
}

function drawHighlightSpotlight(
  ctx: CanvasRenderingContext2D,
  box: HighlightBox,
  img: HTMLImageElement | undefined,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  zoom: number,
  focusX: number,
  focusY: number,
  alpha: number,
  accent: 'blue' | 'emerald'
): void {
  if (alpha <= 0.01) return;
  const topLeft = mapNormalizedToScreen(box.x, box.y, img, sx, sy, sw, sh, zoom, focusX, focusY);
  const bw = box.w * topLeft.scaleX;
  const bh = box.h * topLeft.scaleY;
  const bx = topLeft.px;
  const by = topLeft.py;

  const primary = accent === 'emerald' ? 'rgba(16, 185, 129, 1)' : 'rgba(59, 130, 246, 1)';
  const glow = accent === 'emerald' ? 'rgba(16, 185, 129, 0.32)' : 'rgba(59, 130, 246, 0.34)';

  ctx.save();
  ctx.globalAlpha = alpha;

  // Soft outer glow
  ctx.shadowColor = glow;
  ctx.shadowBlur = 18;
  drawRoundedRect(ctx, bx - 3, by - 3, bw + 6, bh + 6, 11);
  ctx.lineWidth = 3;
  ctx.strokeStyle = primary;
  ctx.stroke();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = accent === 'emerald' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(59, 130, 246, 0.11)';
  ctx.fill();

  if (box.label) {
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    const textW = ctx.measureText(box.label).width;
    const pillW = textW + 18;
    const pillH = 24;
    const pillX = clamp(bx + bw / 2 - pillW / 2, sx + 8, sx + sw - pillW - 8);
    const pillY = by - pillH - 8 > sy + 8 ? by - pillH - 8 : by + bh + 8;

    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 6);
    ctx.fillStyle = accent === 'emerald' ? '#059669' : '#1D4ED8';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(box.label, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
  }

  ctx.restore();
}

function drawTapRipple(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pulse: number,
  accent: 'blue' | 'emerald'
): void {
  const rgb = accent === 'emerald' ? '16, 185, 129' : '59, 130, 246';
  for (let i = 0; i < 2; i += 1) {
    const delayed = clamp((pulse - i * 0.18) / 0.82, 0, 1);
    if (delayed <= 0) continue;
    const r = lerp(8, i === 0 ? 48 : 34, easeOutCubic(delayed));
    const a = (1 - delayed) * (i === 0 ? 0.78 : 0.9);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.lineWidth = i === 0 ? 3 : 2;
    ctx.strokeStyle = `rgba(${rgb}, ${a})`;
    ctx.stroke();
    ctx.restore();
  }
}

function drawIntroCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isPortrait: boolean,
  settings: StudioSettings,
  scene: TutorialScene,
  progress: number,
  img: HTMLImageElement | undefined
): void {
  const fadeIn = easeOutCubic(clamp(progress / 0.18, 0, 1));
  const fadeOut = progress > 0.9 ? 1 - easeInOutCubic((progress - 0.9) / 0.1) : 1;
  const alpha = fadeIn * fadeOut;

  // Faint atmospheric dashboard teaser behind scrim
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.14 * fadeIn;
    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight) * (1.03 + progress * 0.04);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
    ctx.restore();
  }

  ctx.save();
  ctx.fillStyle = 'rgba(5, 14, 30, 0.72)';
  ctx.fillRect(0, 0, width, height);

  ctx.globalAlpha = alpha;
  const slideY = (1 - fadeIn) * 28;
  ctx.translate(0, slideY);

  const cx = width / 2;
  const cy = height / 2 - (isPortrait ? 40 : 20);

  // Emblem icon tile
  const iconSize = isPortrait ? 86 : 78;
  drawRoundedRect(ctx, cx - iconSize / 2, cy - iconSize - 64, iconSize, iconSize, 22);
  const iconGrad = ctx.createLinearGradient(cx - iconSize / 2, cy - iconSize - 64, cx + iconSize / 2, cy - 64);
  iconGrad.addColorStop(0, '#2563EB');
  iconGrad.addColorStop(1, '#0EA5E9');
  ctx.fillStyle = iconGrad;
  ctx.shadowColor = 'rgba(37, 99, 235, 0.45)';
  ctx.shadowBlur = 32;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Crisp graduation-cap / portal vector icon
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const icx = cx;
  const icy = cy - iconSize / 2 - 64;
  ctx.beginPath();
  ctx.moveTo(icx, icy - 14);
  ctx.lineTo(icx + 22, icy - 3);
  ctx.lineTo(icx, icy + 8);
  ctx.lineTo(icx - 22, icy - 3);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(icx - 13, icy + 3);
  ctx.lineTo(icx - 13, icy + 13);
  ctx.quadraticCurveTo(icx, icy + 21, icx + 13, icy + 13);
  ctx.lineTo(icx + 13, icy + 3);
  ctx.stroke();

  // Quiet subtitle kicker
  ctx.fillStyle = '#93C5FD';
  ctx.font = `600 ${isPortrait ? 18 : 17}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(settings.schoolSubtitle, cx, cy - 22);

  // Main headline
  const titleFontSize = isPortrait ? 52 : 58;
  ctx.font = `700 ${titleFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#F8FAFC';
  const titleLines = wrapText(ctx, settings.projectTitle, isPortrait ? width - 100 : 820);
  const lineH = titleFontSize * 1.15;
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, cx, cy + 34 + idx * lineH);
  });

  // Descriptor
  const descY = cy + 34 + titleLines.length * lineH + 22;
  ctx.font = `400 ${isPortrait ? 23 : 22}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText('Step-by-step walkthrough with student & parent logins', cx, descY);

  // Clean subtle accent divider bar
  const barW = 92;
  drawRoundedRect(ctx, cx - barW / 2, descY + 42, barW, 4, 2);
  ctx.fillStyle = '#3B82F6';
  ctx.fill();

  ctx.restore();

  if (settings.showCaptions) {
    drawCaptionBar(ctx, width, height, scene.narration, progress, isPortrait);
  }
}

function drawOutroCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isPortrait: boolean,
  settings: StudioSettings,
  scene: TutorialScene,
  progress: number
): void {
  const fadeIn = easeOutCubic(clamp(progress / 0.22, 0, 1));
  const cx = width / 2;
  const cy = height / 2 - 20;

  ctx.save();
  ctx.globalAlpha = fadeIn;
  ctx.translate(0, (1 - fadeIn) * 24);

  // Emerald completion circle
  const r = isPortrait ? 48 : 44;
  ctx.beginPath();
  ctx.arc(cx, cy - 105, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#10B981';
  ctx.stroke();

  // Checkmark
  ctx.beginPath();
  ctx.moveTo(cx - 17, cy - 104);
  ctx.lineTo(cx - 5, cy - 91);
  ctx.lineTo(cx + 19, cy - 117);
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#34D399';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 ${isPortrait ? 46 : 52}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('Student Enrolled', cx, cy - 10);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `400 ${isPortrait ? 22 : 21}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const lines = wrapText(
    ctx,
    'Student login, parent account & payment code are ready.',
    isPortrait ? width - 110 : 720
  );
  lines.forEach((line, i) => {
    ctx.fillText(line, cx, cy + 46 + i * 32);
  });

  ctx.fillStyle = '#93C5FD';
  ctx.font = `600 ${isPortrait ? 18 : 17}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(settings.schoolSubtitle, cx, cy + 46 + lines.length * 32 + 40);

  ctx.restore();

  if (settings.showCaptions) {
    drawCaptionBar(ctx, width, height, scene.narration, progress, isPortrait);
  }
}

function drawCaptionBar(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  narration: string,
  progress: number,
  isPortrait: boolean
): void {
  const chunk = getCaptionChunk(narration, progress);
  if (!chunk) return;

  ctx.save();
  const fontSize = isPortrait ? 24 : 21;
  ctx.font = `500 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const maxTextW = isPortrait ? width - 92 : Math.min(820, width - 120);
  const lines = wrapText(ctx, chunk, maxTextW);
  const lineH = fontSize * 1.38;
  const padX = 24;
  const padY = 14;
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const boxW = widest + padX * 2;
  const boxH = lines.length * lineH + padY * 2;
  const boxX = (width - boxW) / 2;
  const boxY = height - boxH - (isPortrait ? 52 : 34);

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 14);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, boxY + padY + lineH * (idx + 0.5));
  });
  ctx.restore();
}

function drawPortraitHeader(
  ctx: CanvasRenderingContext2D,
  width: number,
  timing: SceneTiming,
  sceneProgress: number
): void {
  const padX = 36;
  const y = 34;

  ctx.save();
  const label = timing.stepNumber
    ? `Step ${timing.stepNumber} of ${timing.totalSteps}`
    : timing.scene.shortLabel;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(label, width / 2, y + 8);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(timing.scene.title, width / 2, y + 44, width - padX * 2);

  // Subtle step progress line
  const barW = 140;
  const barX = (width - barW) / 2;
  const barY = y + 74;
  drawRoundedRect(ctx, barX, barY, barW, 3, 2);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.fill();
  drawRoundedRect(ctx, barX, barY, barW * clamp(sceneProgress, 0, 1), 3, 2);
  ctx.fillStyle = '#3B82F6';
  ctx.fill();
  ctx.restore();
}

function drawLandscapeSidePanel(
  ctx: CanvasRenderingContext2D,
  panelX: number,
  width: number,
  height: number,
  settings: StudioSettings,
  timing: SceneTiming,
  sceneProgress: number
): void {
  const maxW = width - panelX - 72;
  const startY = Math.max(130, height * 0.22);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const kicker = timing.stepNumber
    ? `Step ${timing.stepNumber} of ${timing.totalSteps}  ·  ${settings.projectTitle}`
    : settings.schoolSubtitle;

  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(kicker, panelX, startY, maxW);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 42px "Plus Jakarta Sans", system-ui, sans-serif';
  const titleLines = wrapText(ctx, timing.scene.title, maxW);
  const titleLH = 50;
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, panelX, startY + 34 + idx * titleLH);
  });

  // Subtle divider
  const divY = startY + 34 + titleLines.length * titleLH + 18;
  drawRoundedRect(ctx, panelX, divY, 72, 4, 2);
  ctx.fillStyle = '#3B82F6';
  ctx.fill();

  // Action tips list
  let tipY = divY + 30;
  timing.scene.tips.slice(0, 3).forEach((tip, i) => {
    // Crisp numeric circle
    ctx.beginPath();
    ctx.arc(panelX + 14, tipY + 13, 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#BFDBFE';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), panelX + 14, tipY + 14);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    const tLines = wrapText(ctx, tip, maxW - 44);
    tLines.forEach((tl, ti) => {
      ctx.fillText(tl, panelX + 42, tipY + 2 + ti * 26);
    });
    tipY += Math.max(44, tLines.length * 26 + 18);
  });

  // Step progress indicator
  const progY = tipY + 22;
  const progW = Math.min(340, maxW);
  drawRoundedRect(ctx, panelX, progY, progW, 5, 3);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.fill();
  drawRoundedRect(ctx, panelX, progY, progW * clamp(sceneProgress, 0, 1), 5, 3);
  ctx.fillStyle = '#3B82F6';
  ctx.fill();

  ctx.restore();
}

export function renderTutorialFrame(
  ctx: CanvasRenderingContext2D,
  timings: SceneTiming[],
  totalDuration: number,
  currentTime: number,
  settings: StudioSettings,
  images: Map<string, HTMLImageElement>
): void {
  const { width, height } = getCanvasDimensions(settings.aspectRatio);
  const isPortrait = settings.aspectRatio === '9:16';

  if (timings.length === 0) return;

  const clampedTime = clamp(currentTime, 0, Math.max(0.01, totalDuration));
  let active = timings[timings.length - 1];
  for (const t of timings) {
    if (clampedTime >= t.start && clampedTime < t.end) {
      active = t;
      break;
    }
  }
  const prev = active.index > 0 ? timings[active.index - 1] : null;
  const elapsedInScene = clamp(clampedTime - active.start, 0, active.duration);
  const progress = active.duration > 0 ? elapsedInScene / active.duration : 0;

  drawBackground(ctx, width, height, clampedTime);

  const activeImg = active.scene.imageUrl ? images.get(active.scene.imageUrl) : undefined;
  const prevImg = prev?.scene.imageUrl ? images.get(prev.scene.imageUrl) : undefined;

  if (active.scene.kind === 'intro') {
    drawIntroCard(ctx, width, height, isPortrait, settings, active.scene, progress, activeImg);
  } else if (active.scene.kind === 'outro') {
    drawOutroCard(ctx, width, height, isPortrait, settings, active.scene, progress);
  } else {
    // Compute realistic mobile phone bezel placement
    const phoneScreenAspect = 720 / 1611;
    let frameH: number;
    let frameW: number;
    let frameX: number;
    let frameY: number;

    if (isPortrait) {
      const topReserve = settings.showChapterOverlay ? 128 : 42;
      const bottomReserve = settings.showCaptions ? 156 : 50;
      const maxH = height - topReserve - bottomReserve;
      const screenH = maxH - 22;
      const screenW = screenH * phoneScreenAspect;
      frameW = screenW + 18;
      frameH = screenH + 22;
      frameX = (width - frameW) / 2;
      frameY = topReserve + (maxH - frameH) / 2;
    } else {
      const topReserve = 40;
      const bottomReserve = settings.showCaptions ? 102 : 46;
      const maxH = height - topReserve - bottomReserve;
      const screenH = maxH - 22;
      const screenW = screenH * phoneScreenAspect;
      frameW = screenW + 18;
      frameH = screenH + 22;
      frameX = 112;
      frameY = topReserve + (maxH - frameH) / 2;
    }

    const sx = frameX + 9;
    const sy = frameY + 11;
    const sw = frameW - 18;
    const sh = frameH - 22;

    if (isPortrait && settings.showChapterOverlay) {
      drawPortraitHeader(ctx, width, active, progress);
    } else if (!isPortrait) {
      drawLandscapeSidePanel(ctx, frameX + frameW + 76, width, height, settings, active, progress);
    }

    // Phone outer chassis & shadow
    ctx.save();
    ctx.shadowColor = 'rgba(2, 6, 23, 0.65)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 18;
    drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 32);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
    ctx.stroke();
    ctx.restore();

    // Inner clipped screen
    ctx.save();
    drawRoundedRect(ctx, sx, sy, sw, sh, 24);
    ctx.clip();

    const transSec = settings.pace === 'fast' ? 0.26 : 0.42;
    const isTransitioning = prev && prev.scene.kind === 'screenshot' && elapsedInScene < transSec;
    const transT = isTransitioning ? easeInOutCubic(clamp(elapsedInScene / transSec, 0, 1)) : 1;

    const anim = interpolateKeyframes(active.scene.keyframes, progress);

    if (isTransitioning && prevImg) {
      if (active.scene.transition === 'scroll-up') {
        drawPhoneScreenImage(ctx, prevImg, sx, sy, sw, sh, 1, 0.5, 0.5, -sh * transT, 0, 1);
        drawPhoneScreenImage(
          ctx,
          activeImg,
          sx,
          sy,
          sw,
          sh,
          anim.zoom,
          anim.x,
          anim.y,
          sh * (1 - transT),
          0,
          1
        );
      } else if (active.scene.transition === 'slide-left') {
        drawPhoneScreenImage(ctx, prevImg, sx, sy, sw, sh, 1, 0.5, 0.5, 0, -sw * transT, 1);
        drawPhoneScreenImage(
          ctx,
          activeImg,
          sx,
          sy,
          sw,
          sh,
          anim.zoom,
          anim.x,
          anim.y,
          0,
          sw * (1 - transT),
          1
        );
      } else {
        drawPhoneScreenImage(ctx, prevImg, sx, sy, sw, sh, 1, 0.5, 0.5, 0, 0, 1 - transT);
        drawPhoneScreenImage(
          ctx,
          activeImg,
          sx,
          sy,
          sw,
          sh,
          anim.zoom,
          anim.x,
          anim.y,
          0,
          0,
          transT
        );
      }
    } else {
      drawPhoneScreenImage(ctx, activeImg, sx, sy, sw, sh, anim.zoom, anim.x, anim.y, 0, 0, 1);
    }

    // Spotlights, ripples & cursor overlay
    if (!isTransitioning && active.scene.keyframes.length > 0) {
      if (settings.showSpotlights && anim.activeBox) {
        drawHighlightSpotlight(
          ctx,
          anim.activeBox,
          activeImg,
          sx,
          sy,
          sw,
          sh,
          anim.zoom,
          anim.x,
          anim.y,
          anim.activeBoxAlpha,
          anim.accent
        );
      }

      const cursorPos = mapNormalizedToScreen(
        anim.x,
        anim.y,
        activeImg,
        sx,
        sy,
        sw,
        sh,
        anim.zoom,
        anim.x,
        anim.y
      );

      if (anim.tapPulse !== null) {
        drawTapRipple(ctx, cursorPos.px, cursorPos.py, anim.tapPulse, anim.accent);
      }

      if (settings.showCursor) {
        if (anim.isScrolling) {
          drawTouchDot(ctx, cursorPos.px, cursorPos.py);
        } else {
          drawCursorArrow(ctx, cursorPos.px, cursorPos.py, anim.pressScale);
        }
      }
    }

    ctx.restore();

    // Subtle phone speaker notch gloss
    ctx.save();
    drawRoundedRect(ctx, frameX + frameW / 2 - 28, frameY + 4, 56, 4, 2);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fill();
    ctx.restore();

    if (settings.showCaptions) {
      drawCaptionBar(ctx, width, height, active.scene.narration, progress, isPortrait);
    }
  }

  // Razor-thin global progress bar at bottom edge
  const globalPct = totalDuration > 0 ? clamp(clampedTime / totalDuration, 0, 1) : 0;
  ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.fillRect(0, height - 4, width, 4);
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(0, height - 4, width * globalPct, 4);
}
