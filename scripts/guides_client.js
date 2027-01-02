    const GD_PAYLOAD = __GUIDES_PAYLOAD__;

    function gdEsc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));
    }

    function gdFormatWbr(raw) {
      const str = String(raw == null ? '' : raw);
      const parts = str.split(/(https?:\/\/[^\s]+)/g);
      return parts.map((part, idx) => {
        const escaped = gdEsc(part);
        if (idx % 2 === 1) return escaped;
        return escaped
          .replace(/([^\s(])\((?=[^()\n]{6,}\))/g, '$1<wbr>(')
          .replace(/·(?=\S)/g, '·<wbr>')
          .replace(/([^\s\d])\/(?=\S)/g, '$1/<wbr>')
          .replace(/(\d)\/(?=[^\s\d])/g, '$1/<wbr>')
          .replace(/([A-Za-z]{2,})-(?=[A-Za-z]{2,})/g, '$1-<wbr>');
      }).join('');
    }

    const GD_SWIPE_HINT = {
      ko: '↔ 좌우로 스크롤',
      en: '↔ Scroll horizontally',
      ja: '↔ 横スクロール',
      zh: '↔ 左右滑动',
    };

    function gdClamp(n, min, max) {
      const v = Number(n);
      if (!Number.isFinite(v)) return min;
      return Math.max(min, Math.min(max, v));
    }

    function gdRenderDiagram(diagram) {
      if (!diagram || !diagram.type) return '';
      const headHtml = '<div class="gd-diagram-head"><h3 class="gd-diagram-title">' + gdEsc(diagram.title || '') + '</h3>'
        + (diagram.subtitle ? '<p class="gd-diagram-sub">' + gdEsc(diagram.subtitle) + '</p>' : '')
        + '</div>';
      const capHtml = diagram.caption ? '<p class="gd-diagram-caption">' + gdEsc(diagram.caption) + '</p>' : '';
      let inner = '';

      if (diagram.type === 'semantic-bars') {
        const items = Array.isArray(diagram.items) ? diagram.items : [];
        inner = '<div class="gd-bars">' + items.map((it) => {
          const pct = gdClamp(it.pct, 0, 100);
          const colorCls = it.colorClass || 'sem-btc';
          return '<div class="gd-bar-row">'
            + '<div class="gd-bar-head"><span>' + gdEsc(it.label) + '</span>'
            + '<span class="gd-bar-meta">'
            + (it.badge ? '<span class="gd-bar-badge">' + gdEsc(it.badge) + '</span>' : '')
            + '<span>' + gdEsc(it.value) + '</span></span></div>'
            + '<div class="gd-bar-track"><div class="gd-bar-fill ' + gdEsc(colorCls) + '" style="width:' + pct + '%;"></div></div>'
            + '</div>';
        }).join('') + '</div>';
      } else if (diagram.type === 'stacked-bar') {
        const segs = Array.isArray(diagram.segments) ? diagram.segments : [];
        const barHtml = '<div class="gd-stack-bar" role="img" aria-label="' + gdEsc(diagram.title || '') + '">'
          + segs.map((seg) => {
            const pct = gdClamp(seg.pct, 0, 100);
            const colorCls = seg.colorClass || 'sem-btc';
            return '<div class="gd-stack-seg ' + gdEsc(colorCls) + '" style="width:' + pct + '%;" title="' + gdEsc(seg.label + ' ' + seg.value) + '"></div>';
          }).join('') + '</div>';
        const legendHtml = '<div class="gd-stack-legend">' + segs.map((seg) => {
          const colorCls = seg.colorClass || 'sem-btc';
          return '<div class="gd-legend-item"><span class="gd-legend-left">'
            + '<span class="gd-swatch ' + gdEsc(colorCls) + '" aria-hidden="true"></span>'
            + '<span>' + gdEsc(seg.label) + '</span></span>'
            + '<span class="gd-legend-val">' + gdEsc(seg.value) + '</span></div>';
        }).join('') + '</div>';
        inner = barHtml + legendHtml;
      } else if (diagram.type === 'gauge-zones') {
        const val = gdClamp(diagram.value, 0, 100);
        const theta = Math.PI * (1 - val / 100);
        const dotX = (120 + 88 * Math.cos(theta)).toFixed(1);
        const dotY = (112 - 88 * Math.sin(theta)).toFixed(1);
        const tipX = (120 + 66 * Math.cos(theta)).toFixed(1);
        const tipY = (112 - 66 * Math.sin(theta)).toFixed(1);
        const gradId = 'gd-gauge-grad-' + Math.round(val) + '-' + ((diagram.zones && diagram.zones.length) || 4);
        const toneHex = { red: '#EF4444', orange: '#F97316', amber: '#EAB308', blue: '#3B82F6', green: '#22C55E', emerald: '#10B981' };
        const zones = Array.isArray(diagram.zones) ? diagram.zones : [];
        const stopColors = zones.length >= 2
          ? zones.map((z) => toneHex[z.tone] || '#F97316')
          : ['#EF4444', '#F97316', '#EAB308', '#10B981'];
        const stopsHtml = stopColors.map((hex, i) => {
          const pct = Math.round((i / Math.max(1, stopColors.length - 1)) * 100);
          return '<stop offset="' + pct + '%" stop-color="' + hex + '"/>';
        }).join('');
        const svgHtml = '<div class="gd-gauge-wrap">'
          + '<svg class="gd-gauge-svg" viewBox="0 0 240 130" role="img" aria-label="' + gdEsc((diagram.title || '') + ': ' + val) + '">'
          + '<defs><linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="0%">'
          + stopsHtml
          + '</linearGradient></defs>'
          + '<path d="M 32 112 A 88 88 0 0 1 208 112" fill="none" stroke="var(--border)" stroke-width="18" stroke-linecap="round"/>'
          + '<path d="M 32 112 A 88 88 0 0 1 208 112" fill="none" stroke="url(#' + gradId + ')" stroke-width="14" stroke-linecap="round" opacity="0.92"/>'
          + '<line x1="120" y1="112" x2="' + tipX + '" y2="' + tipY + '" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>'
          + '<circle cx="120" cy="112" r="6" fill="var(--text)"/>'
          + '<circle cx="' + dotX + '" cy="' + dotY + '" r="7" fill="#F7931A" stroke="var(--bg-card)" stroke-width="2.5"/>'
          + '</svg>'
          + '<div class="gd-gauge-readout"><span class="gd-gauge-val">' + gdEsc(String(val)) + '</span>'
          + (diagram.valueLabel ? '<span class="gd-gauge-label">' + gdEsc(diagram.valueLabel) + '</span>' : '')
          + '</div></div>';
        const zonesCls = zones.length === 5 ? 'gd-gauge-zones is-count-5' : 'gd-gauge-zones';
        const zonesHtml = '<div class="' + zonesCls + '">' + zones.map((z) => {
          const tone = z.tone ? 'is-' + z.tone : 'is-orange';
          return '<div class="gd-zone-card ' + gdEsc(tone) + '">'
            + '<div class="gd-zone-head"><span>' + gdEsc(z.title) + '</span><span class="gd-zone-range">' + gdEsc(z.range) + '</span></div>'
            + '<p class="gd-zone-desc">' + gdEsc(z.desc) + '</p></div>';
        }).join('') + '</div>';
        inner = svgHtml + zonesHtml;
      } else if (diagram.type === 'step-cards') {
        const steps = Array.isArray(diagram.steps) ? diagram.steps : [];
        const colsCls = diagram.cols === 4 ? ' is-cols-4' : (diagram.cols === 2 ? ' is-cols-2' : '');
        inner = '<div class="gd-steps-grid' + colsCls + '">' + steps.map((st) => {
          return '<div class="gd-step-card">'
            + (st.badge ? '<span class="gd-step-badge">' + gdEsc(st.badge) + '</span>' : '')
            + '<h4 class="gd-step-title">' + gdEsc(st.title) + '</h4>'
            + (st.value ? '<div class="gd-step-val">' + gdEsc(st.value) + '</div>' : '')
            + '<p class="gd-step-desc">' + gdEsc(st.desc) + '</p>'
            + '</div>';
        }).join('') + '</div>';
      }

      return '<div class="gd-diagram-box">' + headHtml + inner + capHtml + '</div>';
    }

    if (GD_PAYLOAD.mode === 'hub') {
      let activeFilter = 'all';
      let simOnly = false;
      let searchQuery = '';

      function getFilteredGuides() {
        const allGuides = GD_PAYLOAD.guides || [];
        const filters = GD_PAYLOAD.filters || [];
        const filterObj = filters.find((f) => f.id === activeFilter) || filters[0];
        const allowedCats = filterObj ? filterObj.categories : [];
        const tokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
        return allGuides.filter((g) => {
          if (activeFilter !== 'all' && !allowedCats.includes(g.category)) return false;
          if (simOnly && !g.hasSim) return false;
          if (tokens.length) {
            const hay = String(g.searchText || '').toLowerCase();
            for (let i = 0; i < tokens.length; i++) {
              if (hay.indexOf(tokens[i]) === -1) return false;
            }
          }
          return true;
        });
      }

      function resetHubFilters() {
        activeFilter = 'all';
        simOnly = false;
        searchQuery = '';
        const searchEl = document.getElementById('gd-hub-search');
        if (searchEl) searchEl.value = '';
        renderHubCards(curLang);
      }

      function renderHubCards(lang) {
        const ui = (GD_PAYLOAD.ui && (GD_PAYLOAD.ui[lang] || GD_PAYLOAD.ui.ko)) || {};
        const allGuides = GD_PAYLOAD.guides || [];
        const filters = GD_PAYLOAD.filters || [];
        const items = getFilteredGuides();
        const simCount = allGuides.filter((g) => Boolean(g.hasSim)).length;

        const clearBtn = document.getElementById('gd-hub-search-clear');
        if (clearBtn) clearBtn.hidden = !searchQuery;

        const simBtn = document.getElementById('gd-hub-sim-toggle');
        if (simBtn) {
          simBtn.classList.toggle('active', simOnly);
          simBtn.setAttribute('aria-pressed', simOnly ? 'true' : 'false');
        }
        const simLbl = document.getElementById('gd-hub-sim-label');
        if (simLbl) {
          simLbl.textContent = (ui.simToggleLabel || '시뮬레이터 탑재') + ' (' + simCount + ')';
        }

        const countEl = document.getElementById('gd-hub-count');
        if (countEl) {
          const tpl = ui.resultCountTpl || '{total} / {shown}';
          countEl.textContent = tpl
            .replace('{total}', String(allGuides.length))
            .replace('{shown}', String(items.length));
        }

        const filterRow = document.getElementById('gd-filters');
        if (filterRow) {
          filterRow.innerHTML = filters.map((f) => {
            const cnt = f.id === 'all'
              ? allGuides.length
              : allGuides.filter((g) => f.categories.includes(g.category)).length;
            const isAct = f.id === activeFilter;
            const lbl = (f.label && (f.label[lang] || f.label.ko)) || f.id;
            return '<button type="button" class="gd-filter-btn' + (isAct ? ' active' : '') + '" data-filter="' + gdEsc(f.id) + '" aria-pressed="' + (isAct ? 'true' : 'false') + '">'
              + '<span>' + gdEsc(lbl) + '</span><span class="gd-filter-count">' + cnt + '</span></button>';
          }).join('');
          filterRow.querySelectorAll('.gd-filter-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              activeFilter = btn.getAttribute('data-filter') || 'all';
              renderHubCards(curLang);
            });
          });
        }

        const grid = document.getElementById('gd-hub-grid');
        if (!grid) return;
        if (!items.length) {
          grid.innerHTML = '<div class="gd-empty" id="gd-hub-empty">'
            + '<p class="gd-empty-title">' + gdEsc(ui.emptySearchTitle || ui.emptyFilter || '') + '</p>'
            + '<p class="gd-empty-sub">' + gdEsc(ui.emptySearchSub || '') + '</p>'
            + '<button type="button" class="gd-empty-reset" id="gd-hub-reset">' + gdEsc(ui.resetFiltersBtn || '필터 초기화') + '</button>'
            + '</div>';
          const resetBtn = document.getElementById('gd-hub-reset');
          if (resetBtn) resetBtn.addEventListener('click', resetHubFilters);
          return;
        }
        grid.innerHTML = items.map((g, idx) => {
          const loc = (g.i18n && (g.i18n[lang] || g.i18n.ko)) || {};
          const readText = (ui.readMinTpl || '{m} min').replace('{m}', String(g.readMinutes || 5));
          const thumbSrc = g.thumbImage || g.heroImage;
          const loadAttr = idx < 2 ? 'fetchpriority="high"' : 'loading="lazy"';
          return '<a class="gd-hub-card" href="/guides/' + gdEsc(g.slug) + '/" data-category="' + gdEsc(g.category || '') + '" data-has-sim="' + (g.hasSim ? 'true' : 'false') + '" data-search="' + gdEsc(g.searchText || '') + '">'
            + '<div class="gd-hub-thumb"><img src="' + gdEsc(thumbSrc) + '" alt="' + gdEsc(loc.heroAlt || loc.title || '') + '" width="800" height="450" ' + loadAttr + ' decoding="async" /></div>'
            + '<div class="gd-hub-body"><div>'
            + '<div class="gd-hub-meta"><span class="pill ' + gdEsc(g.pillClass || 'pill-orange') + '">' + gdEsc(loc.categoryLabel || '') + '</span>'
            + '<span class="gd-hub-read">' + gdEsc(readText) + '</span></div>'
            + '<h2 class="gd-hub-title">' + gdEsc(loc.title || '') + '</h2>'
            + '<p class="gd-hub-desc">' + gdEsc(loc.description || '') + '</p>'
            + '</div><div class="gd-hub-foot">'
            + '<span class="gd-hub-date">' + gdEsc(g.updatedAt || g.publishedAt || '') + '</span>'
            + '<span class="gd-card-cta">' + gdEsc(ui.readCta || '읽기 →') + '</span>'
            + '</div></div></a>';
        }).join('');
      }

      function applyGuideHubLang(lang) {
        if (!GD_PAYLOAD.ui || !GD_PAYLOAD.ui[lang]) lang = 'ko';
        curLang = lang;
        document.documentElement.lang = lang;
        safeSet('sp_lang', lang);
        syncShellNav(lang);
        const ui = GD_PAYLOAD.ui[lang] || GD_PAYLOAD.ui.ko;
        document.querySelectorAll('[data-gd-ui]').forEach((el) => {
          const k = el.getAttribute('data-gd-ui');
          if (ui[k] != null) el.textContent = ui[k];
        });
        const searchEl = document.getElementById('gd-hub-search');
        if (searchEl) {
          if (ui.searchPlaceholder) searchEl.setAttribute('placeholder', ui.searchPlaceholder);
          if (ui.searchAria) searchEl.setAttribute('aria-label', ui.searchAria);
        }
        const clearBtn = document.getElementById('gd-hub-search-clear');
        if (clearBtn && ui.searchClearAria) clearBtn.setAttribute('aria-label', ui.searchClearAria);
        if (ui.pageTitle) document.title = ui.pageTitle;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && ui.pageDesc) metaDesc.setAttribute('content', ui.pageDesc);
        renderHubCards(lang);
      }

      const searchEl = document.getElementById('gd-hub-search');
      if (searchEl) {
        searchEl.addEventListener('input', () => {
          searchQuery = searchEl.value || '';
          renderHubCards(curLang);
        });
      }
      const clearBtn = document.getElementById('gd-hub-search-clear');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          searchQuery = '';
          if (searchEl) {
            searchEl.value = '';
            if (typeof searchEl.focus === 'function') searchEl.focus();
          }
          renderHubCards(curLang);
        });
      }
      const simBtn = document.getElementById('gd-hub-sim-toggle');
      if (simBtn) {
        simBtn.addEventListener('click', () => {
          simOnly = !simOnly;
          renderHubCards(curLang);
        });
      }

      document.querySelectorAll('.lang-btn').forEach((b) => {
        b.addEventListener('click', () => applyGuideHubLang(b.getAttribute('data-lang')));
      });
      applyGuideHubLang(curLang);
    } else if (GD_PAYLOAD.mode === 'article') {
      let tocObserver = null;
      let scrollUxBound = false;

      function initArticleScrollUx() {
        if (scrollUxBound) return;
        scrollUxBound = true;
        const progressEl = document.getElementById('gd-read-progress');
        const fillEl = document.getElementById('gd-read-progress-fill');
        const topBtn = document.getElementById('gd-back-to-top');
        if (!progressEl && !topBtn) return;

        let rafId = 0;
        function updateScrollUx() {
          rafId = 0;
          const y = window.scrollY || window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || 0;
          if (progressEl && fillEl) {
            const docEl = document.documentElement;
            const maxScroll = Math.max(1, ((docEl && docEl.scrollHeight) || 0) - (window.innerHeight || 0));
            const ratio = gdClamp(y / maxScroll, 0, 1);
            fillEl.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
            progressEl.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
          }
          if (topBtn) {
            topBtn.classList.toggle('is-visible', y >= 360);
          }
        }

        function onScrollTick() {
          if (rafId) return;
          if (typeof window.requestAnimationFrame === 'function') {
            rafId = window.requestAnimationFrame(updateScrollUx);
          } else {
            updateScrollUx();
          }
        }

        window.addEventListener('scroll', onScrollTick, { passive: true });
        window.addEventListener('resize', onScrollTick, { passive: true });
        if (topBtn) {
          topBtn.addEventListener('click', () => {
            const reduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
            if (typeof window.scrollTo === 'function') {
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            }
          });
        }
        updateScrollUx();
      }

      function setActiveTocLink(id) {
        if (!id) return;
        document.querySelectorAll('#gd-aside-toc-list .gd-aside-link').forEach((a) => {
          a.classList.toggle('active', a.getAttribute('data-toc-id') === id);
        });
      }

      function initTocObserver() {
        if (tocObserver) {
          tocObserver.disconnect();
          tocObserver = null;
        }
        if (typeof IntersectionObserver === 'undefined') return;
        const targets = [];
        document.querySelectorAll('#gd-sections > section[id], #faq').forEach((el) => {
          if (el.id && el.id !== 'gd-simulator') targets.push(el);
        });
        if (!targets.length) return;
        tocObserver = new IntersectionObserver((entries) => {
          let best = null;
          for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              if (!best || entries[i].boundingClientRect.top < best.boundingClientRect.top) {
                best = entries[i];
              }
            }
          }
          if (best && best.target && best.target.id) {
            setActiveTocLink(best.target.id);
          }
        }, { rootMargin: '-88px 0px -55% 0px', threshold: 0.05 });
        targets.forEach((el) => tocObserver.observe(el));
      }

      function applyGuideArticleLang(lang) {
        const i18nMap = GD_PAYLOAD.i18n || {};
        if (!i18nMap[lang]) lang = 'ko';
        curLang = lang;
        document.documentElement.lang = lang;
        safeSet('sp_lang', lang);
        syncShellNav(lang);

        const ui = (GD_PAYLOAD.ui && (GD_PAYLOAD.ui[lang] || GD_PAYLOAD.ui.ko)) || {};
        const loc = i18nMap[lang] || i18nMap.ko;
        if (!loc) return;

        document.querySelectorAll('[data-gd-ui]').forEach((el) => {
          const k = el.getAttribute('data-gd-ui');
          if (ui[k] != null) el.textContent = ui[k];
        });

        const progressEl = document.getElementById('gd-read-progress');
        if (progressEl && ui.readProgressAria) progressEl.setAttribute('aria-label', ui.readProgressAria);
        const topBtn = document.getElementById('gd-back-to-top');
        if (topBtn && ui.backToTopLabel) {
          topBtn.setAttribute('aria-label', ui.backToTopLabel);
          topBtn.setAttribute('title', ui.backToTopLabel);
        }

        document.title = loc.title + ' | SatsPulse';
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && loc.description) metaDesc.setAttribute('content', loc.description);

        const setText = (id, val) => {
          const el = document.getElementById(id);
          if (el && val != null) el.textContent = val;
        };

        setText('gd-crumb-current', loc.shortTitle || loc.title);
        setText('gd-eyebrow', loc.eyebrow);
        setText('gd-cat-pill', loc.categoryLabel);
        setText('gd-h1', loc.title);
        const subEl = document.getElementById('gd-sub');
        if (subEl && loc.description != null) subEl.innerHTML = gdFormatWbr(loc.description);
        setText('gd-read-time', (ui.readMinTpl || '{m} min').replace('{m}', String(GD_PAYLOAD.readMinutes || 5)));

        const heroImg = document.getElementById('gd-hero-img');
        if (heroImg && loc.heroAlt) heroImg.setAttribute('alt', loc.heroAlt);
        setText('gd-hero-cap', loc.heroCaption);

        const sumList = document.getElementById('gd-summary-list');
        if (sumList && Array.isArray(loc.summaryBullets)) {
          sumList.innerHTML = loc.summaryBullets.map((b) => '<li>' + gdFormatWbr(b) + '</li>').join('');
        }

        const tocList = document.getElementById('gd-toc-list');
        if (tocList && Array.isArray(loc.sections)) {
          tocList.innerHTML = loc.sections.map((s) => (
            '<li><a class="gd-toc-link" href="#' + gdEsc(s.id) + '">' + gdEsc(s.heading) + '</a></li>'
          )).join('');
        }

        const asideToc = document.getElementById('gd-aside-toc-list');
        if (asideToc && Array.isArray(loc.sections)) {
          asideToc.innerHTML = loc.sections.map((s, idx) => (
            '<li><a class="gd-aside-link' + (idx === 0 ? ' active' : '') + '" href="#' + gdEsc(s.id) + '" data-toc-id="' + gdEsc(s.id) + '">' + gdEsc(s.heading) + '</a></li>'
          )).join('') + (Array.isArray(loc.faqs) && loc.faqs.length
            ? '<li><a class="gd-aside-link" href="#faq" data-toc-id="faq">' + gdEsc(ui.faqH || 'FAQ') + '</a></li>'
            : '');
        }

        if (loc.formula) {
          setText('gd-formula-label', loc.formula.label);
          setText('gd-formula-expr', loc.formula.expr);
          const noteEl = document.getElementById('gd-formula-note');
          if (noteEl) {
            noteEl.textContent = loc.formula.note || '';
            noteEl.style.display = loc.formula.note ? '' : 'none';
          }
        }

        const simCfg = GD_PAYLOAD.simulator || null;
        const secWrap = document.getElementById('gd-sections');
        if (secWrap && Array.isArray(loc.sections)) {
          const swipeHint = GD_SWIPE_HINT[lang] || GD_SWIPE_HINT.ko;
          secWrap.innerHTML = loc.sections.map((sec, idx) => {
            const pHtml = (sec.paragraphs || []).map((p) => '<p>' + gdFormatWbr(p) + '</p>').join('');
            const bHtml = Array.isArray(sec.bullets) && sec.bullets.length
              ? '<ul class="gd-bullets">' + sec.bullets.map((b) => '<li>' + gdFormatWbr(b) + '</li>').join('') + '</ul>'
              : '';
            let tHtml = '';
            if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows)) {
              const cols = sec.table.headers.length;
              const colsCls = cols >= 5 ? 'is-cols-5' : (cols === 4 ? 'is-cols-4' : (cols === 3 ? 'is-cols-3' : ''));
              const colRoles = sec.table.headers.map((_, ci) => {
                let maxCellLen = 0;
                let hasNewline = false;
                sec.table.rows.forEach((r) => {
                  const s = String(r[ci] == null ? '' : r[ci]);
                  if (s.length > maxCellLen) maxCellLen = s.length;
                  if (s.indexOf('\n') !== -1) hasNewline = true;
                });
                if ((ci === cols - 1 && cols >= 3) || maxCellLen >= 22) return 'is-desc-col';
                if (!hasNewline && maxCellLen <= 16) return 'is-nowrap';
                return 'is-mid-col';
              });
              tHtml = '<div class="sp-table-hint" aria-hidden="true" data-shell-i18n="tableSwipeHint">' + gdEsc(swipeHint) + '</div>'
                + '<div class="gd-table-wrap table-wrap"><table class="gd-table' + (colsCls ? ' ' + colsCls : '') + '"><thead><tr>'
                + sec.table.headers.map((h, ci) => {
                  const hs = String(h == null ? '' : h);
                  const role = colRoles[ci];
                  const clsList = [];
                  if (hs.indexOf('\n') !== -1) clsList.push('is-preline');
                  if (role === 'is-desc-col') clsList.push('is-desc-col');
                  else if (role === 'is-mid-col') clsList.push('is-mid-col');
                  else if (role === 'is-nowrap' && hs.indexOf('\n') === -1 && hs.length <= 16) clsList.push('is-nowrap');
                  const cls = clsList.length ? ' class="' + clsList.join(' ') + '"' : '';
                  return '<th' + cls + '>' + gdEsc(hs) + '</th>';
                }).join('')
                + '</tr></thead><tbody>'
                + sec.table.rows.map((r) => '<tr>' + r.map((c, ci) => {
                  const cs = String(c == null ? '' : c);
                  const role = colRoles[ci];
                  const clsList = [];
                  if (cs.indexOf('\n') !== -1) clsList.push('is-preline');
                  else if (role) clsList.push(role);
                  const cls = clsList.length ? ' class="' + clsList.join(' ') + '"' : '';
                  return '<td' + cls + '>' + gdEsc(cs) + '</td>';
                }).join('') + '</tr>').join('')
                + '</tbody></table></div>'
                + (sec.table.note ? '<p class="gd-table-note">' + gdFormatWbr(sec.table.note) + '</p>' : '');
            }
            const dHtml = sec.diagram ? gdRenderDiagram(sec.diagram) : '';
            const cHtml = sec.callout
              ? '<div class="gd-callout' + (sec.callout.tone === 'warn' ? ' is-warn' : (sec.callout.tone === 'tip' ? ' is-tip' : '')) + '">'
                + '<div class="gd-callout-title">' + gdEsc(sec.callout.title) + '</div>'
                + '<p>' + gdFormatWbr(sec.callout.body) + '</p></div>'
              : '';
            const secHtml = '<section class="card gd-section" id="' + gdEsc(sec.id) + '" style="scroll-margin-top:84px;">'
              + '<h2>' + gdEsc(sec.heading) + '</h2>' + pHtml + bHtml + tHtml + dHtml + cHtml + '</section>';
            const simHtml = simCfg && simCfg.id && simCfg.afterSectionIndex === idx
              ? '<section class="card gd-section gd-sim-card" id="gd-simulator" data-sim-id="' + gdEsc(simCfg.id) + '" style="scroll-margin-top:84px;"></section>'
              : '';
            return secHtml + simHtml;
          }).join('');
        }

        if (simCfg && simCfg.id && window.SatsPulseGuideSims && typeof window.SatsPulseGuideSims.mountAll === 'function') {
          window.SatsPulseGuideSims.mountAll(lang);
        }

        if (loc.cta) {
          setText('gd-cta-title', loc.cta.title);
          const ctaDescEl = document.getElementById('gd-cta-desc');
          if (ctaDescEl && loc.cta.desc != null) ctaDescEl.innerHTML = gdFormatWbr(loc.cta.desc);
          setText('gd-cta-btn', loc.cta.btnLabel);
          setText('gd-aside-cta-title', loc.cta.title);
          setText('gd-aside-cta-btn', loc.cta.btnLabel);
        }

        const faqWrap = document.getElementById('gd-faq-list');
        if (faqWrap && Array.isArray(loc.faqs)) {
          faqWrap.innerHTML = loc.faqs.map((f) => (
            '<div class="kp-faq-item">'
            + '<div class="kp-faq-q"><span class="kp-qb" aria-hidden="true">Q.</span><span>' + gdFormatWbr(f.q) + '</span></div>'
            + '<p class="kp-faq-a">' + gdFormatWbr(f.a) + '</p>'
            + '</div>'
          )).join('');
        }

        const relWrap = document.getElementById('gd-related-links');
        if (relWrap && Array.isArray(loc.relatedCards)) {
          relWrap.innerHTML = loc.relatedCards.map((c) => (
            '<a class="kp-link" href="' + gdEsc(c.href) + '">'
            + '<span><span class="kp-link-tag">' + gdEsc(c.tag) + '</span>'
            + '<span class="kp-link-t">' + gdEsc(c.title) + '</span>'
            + '<span class="kp-link-d">' + gdEsc(c.desc) + '</span></span>'
            + '<span class="kp-link-arrow" aria-hidden="true">→</span></a>'
          )).join('');
        }

        initTocObserver();
        initArticleScrollUx();
      }

      document.querySelectorAll('.lang-btn').forEach((b) => {
        b.addEventListener('click', () => applyGuideArticleLang(b.getAttribute('data-lang')));
      });
      applyGuideArticleLang(curLang);
    }
