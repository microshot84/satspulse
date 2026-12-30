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

function spCanvasFont(weight, size, mono) {
  const family = mono
    ? '"JetBrains Mono", "Inter", ui-monospace, SFMono-Regular, Menlo, monospace'
    : '"Inter", "Pretendard Variable", "Pretendard", "Noto Sans JP", "Noto Sans SC", -apple-system, BlinkMacSystemFont, sans-serif';
  return `${weight} ${size}px ${family}`;
}

function spFitText(ctx, text, maxW, maxSize, minSize, weight, mono) {
  let str = String(text == null ? '' : text);
  let sz = maxSize;
  ctx.font = spCanvasFont(weight, sz, mono);
  while (sz > minSize && ctx.measureText(str).width > maxW) {
    sz -= 2;
    ctx.font = spCanvasFont(weight, sz, mono);
  }
  if (ctx.measureText(str).width > maxW) {
    while (str.length > 3 && ctx.measureText(str + '…').width > maxW) {
      str = str.slice(0, -1);
    }
    str = str + '…';
  }
  return { text: str, size: sz };
}

function spDrawBrandSymbol(ctx, x, y, size) {
  // Pure vector SatsPulse emblem: orange gradient badge + heartbeat pulse + spark
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, '#FB923C');
  grad.addColorStop(0.55, '#F7931A');
  grad.addColorStop(1, '#D97706');
  spCanvasRoundRect(ctx, x, y, size, size, size * 0.28);
  ctx.fillStyle = grad;
  ctx.fill();

  // Inner subtle highlight ring
  ctx.save();
  spCanvasRoundRect(ctx, x + 1.5, y + 1.5, size - 3, size - 3, size * 0.25);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // White pulse wave
  ctx.beginPath();
  ctx.moveTo(x + size * 0.16, y + size * 0.56);
  ctx.lineTo(x + size * 0.34, y + size * 0.56);
  ctx.lineTo(x + size * 0.44, y + size * 0.28);
  ctx.lineTo(x + size * 0.57, y + size * 0.74);
  ctx.lineTo(x + size * 0.68, y + size * 0.45);
  ctx.lineTo(x + size * 0.84, y + size * 0.45);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2.6, size * 0.085);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Small top-right Bitcoin gold dot
  ctx.beginPath();
  ctx.arc(x + size * 0.77, y + size * 0.24, size * 0.065, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.restore();
}

function spRenderShareCardPng(spec) {
  return new Promise((resolve) => {
    try {
      const W = 1200;
      const H = 675;
      const SCALE = 2;
      const canvas = document.createElement('canvas');
      canvas.width = W * SCALE;
      canvas.height = H * SCALE;
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve(false); return; }
      ctx.scale(SCALE, SCALE);

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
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

      // 2. Header: Brand symbol + Wordmark + Tool Title + Timestamp
      spDrawBrandSymbol(ctx, 60, 56, 46);
      ctx.textBaseline = 'middle';
      ctx.font = spCanvasFont(800, 26, false);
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
      const titleFit = spFitText(ctx, spec.toolTitle || 'SatsPulse Tool', 470, 20, 15, 700, false);
      ctx.font = spCanvasFont(700, titleFit.size, false);
      ctx.fillStyle = P.muted;
      ctx.fillText(titleFit.text, divX + 18, 79);

      // Timestamp pill on top right
      ctx.font = spCanvasFont(600, 13, true);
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
        ctx.font = spCanvasFont(700, 14, false);
        const tw = Math.min(ctx.measureText(txt).width, 320);
        const cw = tw + 28;
        if (chipX + cw > maxChipRight) break;
        spCanvasRoundRect(ctx, chipX, chipY, cw, chipH, 18);
        ctx.fillStyle = ch.accent ? P.btcTint : P.chipBg;
        ctx.fill();
        ctx.strokeStyle = ch.accent ? P.btcBorder : P.border;
        ctx.lineWidth = 1;
        ctx.stroke();
        const fit = spFitText(ctx, txt, cw - 24, 14, 12, 700, false);
        ctx.font = spCanvasFont(700, fit.size, false);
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
      ctx.font = spCanvasFont(700, 16, false);
      ctx.fillStyle = P.muted;
      ctx.fillText(String(spec.heroLabel || ''), heroX + 30, heroY + 24);

      // Optional right-side badge pill
      let badgeReserveW = 0;
      if (spec.heroBadge) {
        const bText = String(spec.heroBadge);
        ctx.font = spCanvasFont(800, 20, true);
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
        const bf = spFitText(ctx, bText, bw - 24, 20, 14, 800, true);
        ctx.font = spCanvasFont(800, bf.size, true);
        ctx.fillStyle = tone === 'green' ? P.green : (tone === 'red' ? P.red : P.btcDeep);
        ctx.textBaseline = 'middle';
        ctx.fillText(bf.text, bx + (bw - ctx.measureText(bf.text).width) / 2, by + bh / 2);
      }

      // Hero big value
      ctx.textBaseline = 'top';
      const valMaxW = heroW - 60 - badgeReserveW;
      const heroFit = spFitText(ctx, spec.heroValue || '--', valMaxW, 56, 28, 800, true);
      ctx.font = spCanvasFont(800, heroFit.size, true);
      ctx.fillStyle = P.text;
      ctx.fillText(heroFit.text, heroX + 30, heroY + 56);

      // Hero subline
      if (spec.heroSub) {
        const subFit = spFitText(ctx, spec.heroSub, heroW - 60, 18, 13, 600, false);
        ctx.font = spCanvasFont(600, subFit.size, false);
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
        const lFit = spFitText(ctx, c.label || '', cardW - 40, 14, 12, 700, false);
        ctx.font = spCanvasFont(700, lFit.size, false);
        ctx.fillStyle = P.muted;
        ctx.fillText(lFit.text, cx + 20, cardY + 20);

        const vFit = spFitText(ctx, c.value || '--', cardW - 40, 30, 18, 800, true);
        ctx.font = spCanvasFont(800, vFit.size, true);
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
            const sFit = spFitText(ctx, c.sub, cardW - 40, 14, 12, 600, false);
            ctx.font = spCanvasFont(600, sFit.size, false);
            ctx.fillStyle = P.muted;
            ctx.fillText(sFit.text, cx + 20, cardY + 124);
          }
        } else if (c.sub) {
          const sFit = spFitText(ctx, c.sub, cardW - 40, 14, 12, 600, false);
          ctx.font = spCanvasFont(600, sFit.size, false);
          ctx.fillStyle = P.muted;
          ctx.fillText(sFit.text, cx + 20, cardY + 106);
        }

        if (c.sub2) {
          const s2Fit = spFitText(ctx, c.sub2, cardW - 40, 13, 12, 600, true);
          ctx.font = spCanvasFont(600, s2Fit.size, true);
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
      ctx.font = spCanvasFont(700, 16, true);
      ctx.fillStyle = P.text;
      ctx.fillText(wmText, 82, 608);

      const discText = String(spec.disclaimer || 'Informational only · Not financial advice');
      const discFit = spFitText(ctx, discText, 640, 14, 12, 500, false);
      ctx.font = spCanvasFont(500, discFit.size, false);
      ctx.fillStyle = P.soft;
      const dw = ctx.measureText(discFit.text).width;
      ctx.fillText(discFit.text, W - 60 - dw, 608);

      const toolKey = String(spec.toolKey || 'tool').replace(/[^a-z0-9_-]/gi, '');
      const filename = `satspulse-${toolKey}-${dates.ymd}.png`;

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
        canvas.toBlob((blob) => {
          if (blob) {
            triggerDownload(URL.createObjectURL(blob), true);
          } else {
            try { triggerDownload(canvas.toDataURL('image/png'), false); } catch (e) { resolve(false); }
          }
        }, 'image/png');
      } else {
        triggerDownload(canvas.toDataURL('image/png'), false);
      }
    } catch (e) {
      resolve(false);
    }
  });
}
