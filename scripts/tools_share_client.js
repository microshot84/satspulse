// Shared URL copy & Pure Canvas 2D PNG result card exporter for /tools/{dca,marketcap,sats}/
// Inlined into tool pages at build time — zero external dependencies, zero tainted-canvas risk.

function spShowShareToast(msg, isErr) {
  const el = document.getElementById('share-toast');
  if (!el) return;
  el.textContent = String(msg || '');
  el.classList.toggle('is-err', Boolean(isErr));
  clearTimeout(el._spTimer);
  el._spTimer = setTimeout(() => {
    if (el) el.textContent = '';
  }, 2800);
}

async function spCopyText(text) {
  const str = String(text || '');
  if (!str) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(str);
      return true;
    }
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, str.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch (e) {
    return false;
  }
}

function spFormatShareDates(nowDate) {
  const d = nowDate instanceof Date ? nowDate : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const utcY = d.getUTCFullYear();
  const utcM = pad(d.getUTCMonth() + 1);
  const utcD = pad(d.getUTCDate());
  const utcH = pad(d.getUTCHours());
  const utcMi = pad(d.getUTCMinutes());

  const kst = new Date(d.getTime() + 9 * 3600000);
  const kstY = kst.getUTCFullYear();
  const kstM = pad(kst.getUTCMonth() + 1);
  const kstD = pad(kst.getUTCDate());
  const kstH = pad(kst.getUTCHours());
  const kstMi = pad(kst.getUTCMinutes());

  return {
    ymd: `${kstY}${kstM}${kstD}`,
    display: `${kstY}-${kstM}-${kstD} ${kstH}:${kstMi} KST · ${utcH}:${utcMi} UTC`,
    utcIso: `${utcY}-${utcM}-${utcD} ${utcH}:${utcMi} UTC`,
  };
}

function spCanvasRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

const SP_CANVAS_FONT_FAMILY = 'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

function spCanvasFont(weight, size) {
  return `${weight} ${size}px ${SP_CANVAS_FONT_FAMILY}`;
}

function spFitText(ctx, text, maxW, maxSize, minSize, weight) {
  let str = String(text == null ? '' : text);
  let sz = maxSize;
  ctx.font = spCanvasFont(weight, sz);
  while (sz > minSize && ctx.measureText(str).width > maxW) {
    sz -= 2;
    ctx.font = spCanvasFont(weight, sz);
  }
  if (ctx.measureText(str).width > maxW) {
    while (str.length > 3 && ctx.measureText(str + '…').width > maxW) {
      str = str.slice(0, -1);
    }
    str = str + '…';
  }
  return { text: str, size: sz };
}

function spLoadSameOriginImage(src, timeoutMs) {
  const limit = typeof timeoutMs === 'number' && timeoutMs > 0 ? timeoutMs : 2200;
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    let settled = false;
    const finish = (img) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(img);
    };
    const timer = setTimeout(() => finish(null), limit);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        finish(w > 0 && h > 0 ? img : null);
      };
      img.onerror = () => finish(null);
      img.src = src;
    } catch (e) {
      finish(null);
    }
  });
}

function spDrawFallbackBtcEmblem(ctx, x, y, size) {
  // Official circular gold-orange Bitcoin ₿ emblem fallback (used only if brand-icon PNG fails or in headless mock)
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size / 2;

  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, '#FBBF24');
  grad.addColorStop(0.5, '#F7931A');
  grad.addColorStop(1, '#D97706');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = spCanvasFont(800, Math.round(size * 0.56));
  ctx.textBaseline = 'middle';
  const glyph = '₿';
  const gw = ctx.measureText(glyph).width;
  ctx.fillText(glyph, cx - gw / 2, cy + 1);
  ctx.restore();
}

function spDrawBrandBadge(ctx, brandImg, x, y, size, borderColor) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size / 2;
  if (brandImg && typeof ctx.drawImage === 'function') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(brandImg, x, y, size, size);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 0.75, 0, Math.PI * 2);
    ctx.strokeStyle = borderColor || 'rgba(247, 147, 26, 0.40)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  } else {
    spDrawFallbackBtcEmblem(ctx, x, y, size);
  }
}

async function spRenderShareCardPng(spec) {
  try {
    const W = 1200;
    const H = 675;
    const SCALE = 2;
    const canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.scale(SCALE, SCALE);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const brandIconSrc = isDark ? '/brand-icon-dark.png' : '/brand-icon-light.png';
    const brandImg = await spLoadSameOriginImage(brandIconSrc, 2200);

    const P = isDark
      ? {
          bg: '#0B0E14',
          bgGradEnd: '#101622',
          glow: 'rgba(247, 147, 26, 0.16)',
          card: '#131822',
          subCard: '#1B2230',
          chipBg: '#1B2230',
          border: '#273244',
          divider: '#1F2937',
          text: '#F3F4F6',
          muted: '#9CA3AF',
          soft: '#6B7280',
          btc: '#F7931A',
          btcDeep: '#FB923C',
          btcTint: 'rgba(247, 147, 26, 0.16)',
          btcBorder: 'rgba(247, 147, 26, 0.40)',
          green: '#34D399',
          greenBg: 'rgba(52, 211, 153, 0.16)',
          red: '#FB7185',
          redBg: 'rgba(251, 113, 133, 0.16)',
          blue: '#38BDF8',
          track: '#273244',
        }
      : {
          bg: '#F8FAFC',
          bgGradEnd: '#F1F5F9',
          glow: 'rgba(247, 147, 26, 0.12)',
          card: '#FFFFFF',
          subCard: '#F3F4F6',
          chipBg: '#F3F4F6',
          border: '#E2E8F0',
          divider: '#E5E7EB',
          text: '#111827',
          muted: '#4B5563',
          soft: '#6B7280',
          btc: '#F7931A',
          btcDeep: '#D97706',
          btcTint: 'rgba(247, 147, 26, 0.10)',
          btcBorder: 'rgba(247, 147, 26, 0.34)',
          green: '#059669',
          greenBg: 'rgba(5, 150, 105, 0.12)',
          red: '#E11D48',
          redBg: 'rgba(225, 29, 72, 0.12)',
          blue: '#0284C7',
          track: '#DCE3EC',
        };

    // 1. Background + radial brand glow
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, P.bg);
    bgGrad.addColorStop(1, P.bgGradEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const radGlow = ctx.createRadialGradient(W - 140, 90, 20, W - 140, 90, 440);
    radGlow.addColorStop(0, P.glow);
    radGlow.addColorStop(1, 'rgba(247, 147, 26, 0)');
    ctx.fillStyle = radGlow;
    ctx.fillRect(0, 0, W, H);

    // Outer subtle frame
    spCanvasRoundRect(ctx, 24, 24, W - 48, H - 48, 24);
    ctx.fillStyle = P.card;
    ctx.fill();
    ctx.strokeStyle = P.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Top accent ribbon
    ctx.save();
    spCanvasRoundRect(ctx, 24, 24, W - 48, H - 48, 24);
    ctx.clip();
    const topBarGrad = ctx.createLinearGradient(24, 24, W - 24, 24);
    topBarGrad.addColorStop(0, '#F7931A');
    topBarGrad.addColorStop(0.55, '#FB923C');
    topBarGrad.addColorStop(1, '#38BDF8');
    ctx.fillStyle = topBarGrad;
    ctx.fillRect(24, 24, W - 48, 6);
    ctx.restore();

    const dates = spFormatShareDates(new Date());

    // 2. Header: Official same-origin circular brand icon + Wordmark + Tool Title + Timestamp
    spDrawBrandBadge(ctx, brandImg, 60, 56, 46, P.btcBorder);
    ctx.textBaseline = 'middle';
    ctx.font = spCanvasFont(800, 26);
    ctx.fillStyle = P.text;
    ctx.fillText('Sats', 120, 79);
    const satsW = ctx.measureText('Sats').width;
    ctx.fillStyle = P.btcDeep;
    ctx.fillText('Pulse', 120 + satsW, 79);
    const pulseW = ctx.measureText('Pulse').width;

    // Vertical divider
    const divX = 120 + satsW + pulseW + 18;
    ctx.strokeStyle = P.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(divX, 62);
    ctx.lineTo(divX, 96);
    ctx.stroke();

    // Tool title
    const titleFit = spFitText(ctx, spec.toolTitle || 'SatsPulse Tool', 470, 20, 15, 700);
    ctx.font = spCanvasFont(700, titleFit.size);
    ctx.fillStyle = P.muted;
    ctx.fillText(titleFit.text, divX + 18, 79);

    // Timestamp pill on top right
    ctx.font = spCanvasFont(600, 13);
    const tsText = dates.display;
    const tsW = ctx.measureText(tsText).width + 28;
    const tsX = W - 60 - tsW;
    spCanvasRoundRect(ctx, tsX, 62, tsW, 34, 17);
    ctx.fillStyle = P.subCard;
    ctx.fill();
    ctx.strokeStyle = P.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = P.muted;
    ctx.fillText(tsText, tsX + 14, 79);

    // 3. Condition chips strip
    const chips = Array.isArray(spec.chips) ? spec.chips.slice(0, 4) : [];
    let chipX = 60;
    const chipY = 124;
    const chipH = 36;
    const maxChipRight = W - 60;
    for (const ch of chips) {
      const txt = String(ch && ch.label ? ch.label : '');
      if (!txt) continue;
      ctx.font = spCanvasFont(700, 14);
      const tw = Math.min(ctx.measureText(txt).width, 320);
      const cw = tw + 28;
      if (chipX + cw > maxChipRight) break;
      spCanvasRoundRect(ctx, chipX, chipY, cw, chipH, 18);
      ctx.fillStyle = ch.accent ? P.btcTint : P.chipBg;
      ctx.fill();
      ctx.strokeStyle = ch.accent ? P.btcBorder : P.border;
      ctx.lineWidth = 1;
      ctx.stroke();
      const fit = spFitText(ctx, txt, cw - 24, 14, 12, 700);
      ctx.font = spCanvasFont(700, fit.size);
      ctx.fillStyle = ch.accent ? P.btcDeep : P.text;
      ctx.fillText(fit.text, chipX + 14, chipY + chipH / 2);
      chipX += cw + 10;
    }

    // 4. Hero Metric Panel
    const heroX = 60, heroY = 180, heroW = W - 120, heroH = 168;
    spCanvasRoundRect(ctx, heroX, heroY, heroW, heroH, 18);
    ctx.fillStyle = P.subCard;
    ctx.fill();
    ctx.strokeStyle = P.btcBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Left orange bar inside hero
    ctx.save();
    spCanvasRoundRect(ctx, heroX, heroY, heroW, heroH, 18);
    ctx.clip();
    ctx.fillStyle = P.btc;
    ctx.fillRect(heroX, heroY, 7, heroH);
    ctx.restore();

    // Hero label
    ctx.textBaseline = 'top';
    ctx.font = spCanvasFont(700, 16);
    ctx.fillStyle = P.muted;
    ctx.fillText(String(spec.heroLabel || ''), heroX + 30, heroY + 24);

    // Optional right-side badge pill
    let badgeReserveW = 0;
    if (spec.heroBadge) {
      const bText = String(spec.heroBadge);
      ctx.font = spCanvasFont(800, 20);
      const bw = Math.min(ctx.measureText(bText).width + 34, 340);
      badgeReserveW = bw + 28;
      const bx = heroX + heroW - 28 - bw;
      const by = heroY + 26;
      const bh = 42;
      spCanvasRoundRect(ctx, bx, by, bw, bh, 21);
      const tone = spec.heroTone || 'orange';
      ctx.fillStyle = tone === 'green' ? P.greenBg : (tone === 'red' ? P.redBg : P.btcTint);
      ctx.fill();
      ctx.strokeStyle = tone === 'green' ? P.green : (tone === 'red' ? P.red : P.btcBorder);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      const bf = spFitText(ctx, bText, bw - 24, 20, 14, 800);
      ctx.font = spCanvasFont(800, bf.size);
      ctx.fillStyle = tone === 'green' ? P.green : (tone === 'red' ? P.red : P.btcDeep);
      ctx.textBaseline = 'middle';
      ctx.fillText(bf.text, bx + (bw - ctx.measureText(bf.text).width) / 2, by + bh / 2);
    }

    // Hero big value
    ctx.textBaseline = 'top';
    const valMaxW = heroW - 60 - badgeReserveW;
    const heroFit = spFitText(ctx, spec.heroValue || '--', valMaxW, 56, 28, 800);
    ctx.font = spCanvasFont(800, heroFit.size);
    ctx.fillStyle = P.text;
    ctx.fillText(heroFit.text, heroX + 30, heroY + 56);

    // Hero subline
    if (spec.heroSub) {
      const subFit = spFitText(ctx, spec.heroSub, heroW - 60, 18, 13, 600);
      ctx.font = spCanvasFont(600, subFit.size);
      ctx.fillStyle = spec.heroSubTone === 'green' ? P.green : (spec.heroSubTone === 'red' ? P.red : P.btcDeep);
      ctx.fillText(subFit.text, heroX + 30, heroY + 126);
    }

    // 5. 3 Secondary KPI Cards
    const cards = Array.isArray(spec.cards) ? spec.cards.slice(0, 3) : [];
    const cardGap = 20;
    const cardY = 368;
    const cardH = 174;
    const cardW = (W - 120 - cardGap * 2) / 3;

    cards.forEach((c, idx) => {
      const cx = 60 + idx * (cardW + cardGap);
      spCanvasRoundRect(ctx, cx, cardY, cardW, cardH, 16);
      ctx.fillStyle = P.subCard;
      ctx.fill();
      ctx.strokeStyle = P.border;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.textBaseline = 'top';
      const lFit = spFitText(ctx, c.label || '', cardW - 40, 14, 12, 700);
      ctx.font = spCanvasFont(700, lFit.size);
      ctx.fillStyle = P.muted;
      ctx.fillText(lFit.text, cx + 20, cardY + 20);

      const vFit = spFitText(ctx, c.value || '--', cardW - 40, 30, 18, 800);
      ctx.font = spCanvasFont(800, vFit.size);
      ctx.fillStyle = c.tone === 'green' ? P.green : (c.tone === 'red' ? P.red : (c.tone === 'orange' ? P.btcDeep : P.text));
      ctx.fillText(vFit.text, cx + 20, cardY + 52);

      if (typeof c.progress === 'number' && Number.isFinite(c.progress)) {
        const trackX = cx + 20, trackY = cardY + 100, trackW = cardW - 40, trackH = 10;
        spCanvasRoundRect(ctx, trackX, trackY, trackW, trackH, 5);
        ctx.fillStyle = P.track;
        ctx.fill();
        const fillPct = Math.max(0, Math.min(100, c.progress));
        if (fillPct > 0) {
          spCanvasRoundRect(ctx, trackX, trackY, Math.max(10, trackW * (fillPct / 100)), trackH, 5);
          ctx.fillStyle = idx === 2 ? P.blue : P.btc;
          ctx.fill();
        }
        if (c.sub) {
          const sFit = spFitText(ctx, c.sub, cardW - 40, 14, 12, 600);
          ctx.font = spCanvasFont(600, sFit.size);
          ctx.fillStyle = P.muted;
          ctx.fillText(sFit.text, cx + 20, cardY + 124);
        }
      } else if (c.sub) {
        const sFit = spFitText(ctx, c.sub, cardW - 40, 14, 12, 600);
        ctx.font = spCanvasFont(600, sFit.size);
        ctx.fillStyle = P.muted;
        ctx.fillText(sFit.text, cx + 20, cardY + 106);
      }

      if (c.sub2) {
        const s2Fit = spFitText(ctx, c.sub2, cardW - 40, 13, 12, 600);
        ctx.font = spCanvasFont(600, s2Fit.size);
        ctx.fillStyle = P.soft;
        ctx.fillText(s2Fit.text, cx + 20, cardY + 134);
      }
    });

    // 6. Footer Watermark + Neutral Disclaimer
    ctx.strokeStyle = P.divider;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 574);
    ctx.lineTo(W - 60, 574);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(68, 608, 5, 0, Math.PI * 2);
    ctx.fillStyle = P.btc;
    ctx.fill();

    ctx.textBaseline = 'middle';
    const wmText = String(spec.watermarkUrl || 'satspulse.net');
    ctx.font = spCanvasFont(700, 16);
    ctx.fillStyle = P.text;
    ctx.fillText(wmText, 82, 608);

    const discText = String(spec.disclaimer || 'Informational only · Not financial advice');
    const discFit = spFitText(ctx, discText, 640, 14, 12, 500);
    ctx.font = spCanvasFont(500, discFit.size);
    ctx.fillStyle = P.soft;
    const dw = ctx.measureText(discFit.text).width;
    ctx.fillText(discFit.text, W - 60 - dw, 608);

    const toolKey = String(spec.toolKey || 'tool').replace(/[^a-z0-9_-]/gi, '');
    const filename = `satspulse-${toolKey}-${dates.ymd}.png`;

    return await new Promise((resolve) => {
      function triggerDownload(href, revoke) {
        const a = document.createElement('a');
        a.href = href;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        if (revoke) setTimeout(() => URL.revokeObjectURL(href), 1500);
        resolve(true);
      }

      if (typeof canvas.toBlob === 'function') {
        try {
          canvas.toBlob((blob) => {
            if (blob) {
              triggerDownload(URL.createObjectURL(blob), true);
            } else {
              try { triggerDownload(canvas.toDataURL('image/png'), false); } catch (e) { resolve(false); }
            }
          }, 'image/png');
        } catch (e) {
          try { triggerDownload(canvas.toDataURL('image/png'), false); } catch (e2) { resolve(false); }
        }
      } else {
        try { triggerDownload(canvas.toDataURL('image/png'), false); } catch (e) { resolve(false); }
      }
    });
  } catch (e) {
    return false;
  }
}
