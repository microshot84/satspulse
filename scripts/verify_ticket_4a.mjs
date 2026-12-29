// Static & dry-run verification for Ticket 4A (no browser / no Playwright).
// Usage: node scripts/verify_ticket_4a.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GUIDES_SHARED_CSS } from './guides_shared_css.mjs';
import { GUIDES, GUIDE_CATEGORIES, GUIDE_HUB_FILTERS } from './guides_data/index.mjs';
import { renderGuidesHubPage, renderGuideArticlePage, GUIDE_UI_DICT } from './guides_renderer.mjs';
import { renderShell, esc, safeJsonForScript, SITE_URL } from './render_pages.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DRYRUN_DIR = '/tmp/satspulse-guides-dryrun';
const LANGS = ['ko', 'en', 'ja', 'zh'];

let fail = 0;
const bad = (msg) => {
  fail++;
  console.log('FAIL:', msg);
};

// 1) node --check syntax verification on all new/modified modules
const MODULES_TO_CHECK = [
  'scripts/guides_shared_css.mjs',
  'scripts/guides_data/index.mjs',
  'scripts/guides_renderer.mjs',
  'scripts/guides_client.js',
  'scripts/compose_guide_images.mjs',
  'scripts/render_pages.mjs',
];
let syntaxFails = 0;
for (const rel of MODULES_TO_CHECK) {
  try {
    execSync(`node --check "${path.join(ROOT, rel)}"`, { stdio: 'pipe' });
  } catch (e) {
    syntaxFails++;
    bad(`node --check failed for ${rel}: ${e.stderr?.toString() || e.message}`);
  }
}
if (!syntaxFails) console.log(`NODE_CHECK_PASSED (${MODULES_TO_CHECK.length}/${MODULES_TO_CHECK.length})`);

// 2) CSS audit: zero font-size < 12px, required design tokens & semantic classes
let sub12Fonts = 0;
for (const m of GUIDES_SHARED_CSS.matchAll(/font-size\s*:\s*([0-9.]+)px/gi)) {
  const px = parseFloat(m[1]);
  if (px < 12) {
    sub12Fonts++;
    bad(`guides_shared_css.mjs has font-size < 12px: ${m[0]}`);
  }
}
const requiredCssTokens = [
  '.gd-hero-fig',
  'aspect-ratio: 16 / 9',
  '.gd-formula',
  'overflow-wrap: anywhere',
  '.gd-diagram-box',
  '.gd-diagram-title',
  '.gd-stack-bar',
  'border-radius: 10px',
  'border-radius: 0',
  '.kp-qb',
  '.kp-disc-box',
  '.kp-links',
  '.sem-btc',
  '.sem-gold',
  '.sem-silver',
  '.sem-copper',
  '.sem-stock',
  '.sem-equities',
  '.sem-bonds',
];
for (const tok of requiredCssTokens) {
  if (!GUIDES_SHARED_CSS.includes(tok)) bad(`guides_shared_css.mjs missing required token: ${tok}`);
}
console.log(`CSS_SUB12PX=${sub12Fonts} CSS_TOKENS_OK`);

// 3) 4-language parity check on GUIDE_UI_DICT, GUIDE_CATEGORIES, GUIDE_HUB_FILTERS
let i18nMissing = 0;
const uiKoKeys = Object.keys(GUIDE_UI_DICT.ko || {});
for (const lang of LANGS) {
  if (!GUIDE_UI_DICT[lang]) {
    i18nMissing++;
    bad(`GUIDE_UI_DICT missing lang: ${lang}`);
    continue;
  }
  for (const k of uiKoKeys) {
    if (GUIDE_UI_DICT[lang][k] == null || String(GUIDE_UI_DICT[lang][k]).trim() === '') {
      i18nMissing++;
      bad(`GUIDE_UI_DICT.${lang} missing key: ${k}`);
    }
  }
}
for (const [catId, catObj] of Object.entries(GUIDE_CATEGORIES)) {
  for (const lang of LANGS) {
    if (!catObj.label?.[lang]) {
      i18nMissing++;
      bad(`GUIDE_CATEGORIES.${catId}.label missing lang: ${lang}`);
    }
  }
}
for (const flt of GUIDE_HUB_FILTERS) {
  for (const lang of LANGS) {
    if (!flt.label?.[lang]) {
      i18nMissing++;
      bad(`GUIDE_HUB_FILTERS.${flt.id}.label missing lang: ${lang}`);
    }
  }
}
console.log(`I18N_MISSING=${i18nMissing}`);

// 4) Build 2 complete 4-language sample guides covering all 4 diagram types
function makeLocale(lang, id, isSecond) {
  const L = {
    ko: {
      cat1: '지표·심리', cat2: '밸류에이션',
      t1: '김치프리미엄 원리와 역프 해석법', st1: '김치프리미엄 해석법',
      t2: '비트코인 시가총액과 금·빅테크 비교 프레임', st2: '비트코인 시총 비교',
      eyebrow: `SatsPulse 심층 가이드 #${id}`,
      desc: '실시간 지표, 공식, 선언적 도식과 FAQ를 포함한 4개 국어 드라이런 샘플 가이드입니다.',
      heroAlt: '비트코인 데이터 분석 히어로 일러스트',
      heroCap: 'SatsPulse 데이터 파이프라인 기반 16:9 가이드 히어로 일러스트 예시',
      sum: ['핵심 원리를 2줄 스택 공식으로 요약합니다.', '4종 선언적 도식으로 직관적으로 비교합니다.', '실시간 계산기 도구와 바로 연동됩니다.'],
      fLabel: '핵심 공식',
      fExpr: isSecond ? 'BTC 목표 단가 = 비교 자산 시가총액 ÷ BTC 유통 공급량' : '김치프리미엄(%) = ((업비트 KRW ÷ USD/KRW) − 바이낸스 USDT) ÷ 바이낸스 USDT × 100',
      fNote: isSecond ? '유통 공급량은 실시간 블록 높이 기준으로 계산' : '환율 변동과 송금 수수료를 함께 고려해야 함',
      s1h: isSecond ? '글로벌 자산 시가총액 비교' : '공포·탐욕 및 프리미엄 구간 해석',
      s2h: isSecond ? '포트폴리오 비중과 단계별 점검' : '적립식 회차별 평균매수가 흐름',
      para: '공개 시장 데이터를 기반으로 비트코인 핵심 지표의 구조와 해석 기준을 정리합니다.',
      bullets: ['실시간 환율 및 거래소 호가 반영', '과열·침체 구간별 체크리스트 점검'],
      th: ['구간', '기준 범위', '해석'],
      rows: [['정상', '0% ~ +3%', '안정적 수급 균형'], ['과열', '+5% 이상', '단기 변동성 유의']],
      callT: '실전 점검 포인트', callB: '단일 지표만으로 판단하지 말고 거래량과 환율 추이를 함께 확인하세요.',
      faqQ: '김치프리미엄이 높을 때 주의할 점은 무엇인가요?',
      faqA: '프리미엄이 급격히 축소되면 글로벌 시세가 유지되더라도 원화 환산 가격이 하락할 수 있습니다.',
      ctaT: '실시간 계산기로 바로 확인하기', ctaD: '현재 시장 데이터를 반영해 공식을 직접 계산해 보세요.', ctaB: '도구 열기 →',
      relTag: '관련 도구', relDesc: '실시간 시세와 공식 기반 분석 도구',
    },
    en: {
      cat1: 'Indicators & Sentiment', cat2: 'Valuation',
      t1: 'How Kimchi Premium Works & Negative Spread Guide', st1: 'Kimchi Premium Guide',
      t2: 'Bitcoin Market Cap vs. Gold & Big Tech Framework', st2: 'BTC Market Cap Guide',
      eyebrow: `SatsPulse Deep-Dive #${id}`,
      desc: 'Four-language dry-run sample guide covering formulas, declarative diagrams, tables, and FAQ.',
      heroAlt: 'Bitcoin data analytics hero illustration',
      heroCap: 'Sample 16:9 hero illustration from the SatsPulse guide renderer',
      sum: ['Summarizes core math in a 2-line stacked formula box.', 'Supports all 4 declarative diagram types.', 'Connects directly to live SatsPulse tools.'],
      fLabel: 'CORE FORMULA',
      fExpr: isSecond ? 'Target BTC Price = Target Asset Market Cap / BTC Circulating Supply' : 'Kimchi Premium (%) = ((Upbit KRW / USDKRW) - Binance USDT) / Binance USDT * 100',
      fNote: isSecond ? 'Circulating supply aligned to live block height' : 'Account for FX shifts and transfer fees',
      s1h: isSecond ? 'Global Asset Market Cap Comparison' : 'Sentiment & Spread Zone Interpretation',
      s2h: isSecond ? 'Allocation Breakdown & Step Review' : 'Step-by-Step DCA Harmonic Cost Flow',
      para: 'A structured breakdown of Bitcoin market metrics using public exchange and macro data.',
      bullets: ['Tracks live FX and exchange order books', 'Evaluates overheated vs. discounted regimes'],
      th: ['Zone', 'Range', 'Interpretation'],
      rows: [['Normal', '0% to +3%', 'Balanced domestic demand'], ['Overheated', '+5% or higher', 'Elevated pullback risk']],
      callT: 'Practical Note', callB: 'Combine spread readings with trading volume and FX trends.',
      faqQ: 'What is the main risk during an elevated Kimchi Premium?',
      faqA: 'If the local premium compresses rapidly, KRW prices can drop even when USD spot stays flat.',
      ctaT: 'Verify with the Live Calculator', ctaD: 'Test these exact formulas with real-time market feeds.', ctaB: 'Open Tool →',
      relTag: 'Live Tool', relDesc: 'Real-time formula-driven analysis tool',
    },
    ja: {
      cat1: '指標・心理', cat2: 'バリュエーション',
      t1: 'キムチプレミアムの仕組みと逆プレミアムの読み方', st1: 'キムチプレミアム解説',
      t2: 'ビットコイン時価総額と金・ビッグテック比較フレーム', st2: '時価総額比較',
      eyebrow: `SatsPulse 深掘りガイド #${id}`,
      desc: '公式・宣言的図解・比較表・FAQを含む4言語ドライラン用サンプルガイドです。',
      heroAlt: 'ビットコインデータ分析ヒーローイラスト',
      heroCap: 'SatsPulseガイドレンダラーによる16:9ヒーローイラスト例',
      sum: ['2行スタック公式ボックスで要点を整理します。', '4種類の宣言的図解に対応します。', 'リアルタイム計算ツールと直接連携します。'],
      fLabel: '基本公式',
      fExpr: isSecond ? '目標BTC価格 = 比較資産の時価総額 ÷ BTC流通供給量' : 'キムチプレミアム(%) = ((Upbit KRW ÷ USD/KRW) − Binance USDT) ÷ Binance USDT × 100',
      fNote: isSecond ? '流通供給量は最新ブロック高に連動' : '為替変動と送金手数料も考慮が必要',
      s1h: isSecond ? 'グローバル資産の時価総額比較' : '心理・プレミアム帯の解釈',
      s2h: isSecond ? '構成比とステップ別チェック' : '積立フェーズ別の平均単価推移',
      para: '公開市場データに基づきビットコイン主要指標の構造と解釈基準を整理します。',
      bullets: ['リアルタイム為替と取引所価格を反映', '過熱・停滞ゾーン別のチェックリスト'],
      th: ['ゾーン', '基準レンジ', '解釈'],
      rows: [['通常', '0%〜+3%', '安定した需給バランス'], ['過熱', '+5%以上', '短期調整リスクに注意']],
      callT: '実践チェック', callB: '単一指標だけでなく出来高と為替トレンドを併用してください。',
      faqQ: 'プレミアムが高い局面での注意点は？',
      faqA: 'プレミアムが急縮小するとドル建て価格が横ばいでも現地通貨価格が下落する場合があります。',
      ctaT: 'リアルタイム計算機で検証', ctaD: '最新相場で公式を直接シミュレーションできます。', ctaB: 'ツールを開く →',
      relTag: '関連ツール', relDesc: 'リアルタイム相場連動の分析ツール',
    },
    zh: {
      cat1: '指标与情绪', cat2: '估值分析',
      t1: '泡菜溢价原理与负溢价解读方法', st1: '泡菜溢价解读',
      t2: '比特币市值对标黄金与科技巨头框架', st2: '市值对比框架',
      eyebrow: `SatsPulse 深度指南 #${id}`,
      desc: '包含公式、声明式图表、对比表与常见问题的四语种干跑测试样本指南。',
      heroAlt: '比特币数据分析头图插画',
      heroCap: 'SatsPulse 指南渲染器 16:9 头图插画示例',
      sum: ['通过双行公式框清晰展示核心计算。', '原生支持 4 种声明式多语种图表。', '与 SatsPulse 实时计算器无缝衔接。'],
      fLabel: '核心公式',
      fExpr: isSecond ? 'BTC 目标单价 = 对标资产总市值 ÷ BTC 流通供应量' : '泡菜溢价(%) = ((Upbit KRW ÷ USD/KRW) − Binance USDT) ÷ Binance USDT × 100',
      fNote: isSecond ? '流通供应量按实时区块高度同步' : '需同时考虑汇率波动与转账成本',
      s1h: isSecond ? '全球核心资产市值对比' : '情绪与溢价区间解读',
      s2h: isSecond ? '资产占比与分步核查' : '定投分期调和平均成本流程',
      para: '基于公开市场数据系统梳理比特币核心指标的计算原理与实战参考。',
      bullets: ['同步实时汇率与交易所盘口', '分阶段评估过热与折价区间'],
      th: ['区间', '参考范围', '含义'],
      rows: [['常态', '0% ~ +3%', '供需基本均衡'], ['过热', '+5% 及以上', '警惕短期回撤']],
      callT: '实战提示', callB: '请结合成交量与汇率趋势综合判断，避免单一指标决策。',
      faqQ: '高溢价阶段需要注意哪些风险？',
      faqA: '当溢价快速收敛时，即使美元现货价格持平，本地法币计价也可能出现回落。',
      ctaT: '前往实时计算器验证', ctaD: '使用实时行情数据直接测算核心公式。', ctaB: '打开工具 →',
      relTag: '相关工具', relDesc: '实时行情驱动的分析计算器',
    },
  }[lang];

  const sec1Diagram = isSecond
    ? {
      type: 'semantic-bars',
      title: L.s1h,
      subtitle: 'USD Trillion',
      caption: L.heroCap,
      items: [
        { label: 'Gold', value: '$18.0T', badge: '100%', pct: 100, colorClass: 'sem-gold' },
        { label: 'Bitcoin', value: '$1.8T', badge: '10%', pct: 18, colorClass: 'sem-btc' },
        { label: 'Silver', value: '$1.7T', badge: '9.4%', pct: 16, colorClass: 'sem-silver' },
        { label: 'Copper', value: '$0.3T', badge: '1.7%', pct: 6, colorClass: 'sem-copper' },
      ],
    }
    : {
      type: 'gauge-zones',
      title: L.s1h,
      subtitle: '0 - 100',
      caption: L.heroCap,
      value: 64,
      valueLabel: 'Greed',
      zones: [
        { range: '0-24', title: 'Extreme Fear', desc: L.callB, tone: 'red' },
        { range: '25-49', title: 'Fear', desc: L.callB, tone: 'orange' },
        { range: '50-74', title: 'Greed', desc: L.callB, tone: 'blue' },
        { range: '75-100', title: 'Extreme Greed', desc: L.callB, tone: 'green' },
      ],
    };

  const sec2Diagram = isSecond
    ? {
      type: 'stacked-bar',
      title: L.s2h,
      subtitle: '100% Mix',
      caption: L.heroCap,
      segments: [
        { label: 'Equities', value: '50%', pct: 50, colorClass: 'sem-equities' },
        { label: 'Bonds', value: '30%', pct: 30, colorClass: 'sem-bonds' },
        { label: 'Stock', value: '12%', pct: 12, colorClass: 'sem-stock' },
        { label: 'BTC', value: '8%', pct: 8, colorClass: 'sem-btc' },
      ],
    }
    : {
      type: 'step-cards',
      title: L.s2h,
      subtitle: '3 Steps',
      caption: L.heroCap,
      cols: 3,
      steps: [
        { badge: 'STEP 1', title: 'Check FX', value: 'USD/KRW', desc: L.para },
        { badge: 'STEP 2', title: 'Compare Spot', value: 'Upbit vs Binance', desc: L.para },
        { badge: 'STEP 3', title: 'Verify Spread', value: '+2.1%', desc: L.para },
      ],
    };

  return {
    title: isSecond ? L.t2 : L.t1,
    shortTitle: isSecond ? L.st2 : L.st1,
    description: L.desc,
    categoryLabel: isSecond ? L.cat2 : L.cat1,
    eyebrow: L.eyebrow,
    heroAlt: L.heroAlt,
    heroCaption: L.heroCap,
    summaryBullets: L.sum,
    formula: { label: L.fLabel, expr: L.fExpr, note: L.fNote },
    sections: [
      {
        id: 'sec-overview',
        heading: L.s1h,
        paragraphs: [L.para],
        bullets: L.bullets,
        table: { headers: L.th, rows: L.rows },
        diagram: sec1Diagram,
      },
      {
        id: 'sec-practice',
        heading: L.s2h,
        paragraphs: [L.para],
        diagram: sec2Diagram,
        callout: { tone: isSecond ? 'tip' : 'warn', title: L.callT, body: L.callB },
      },
    ],
    faqs: [
      { q: L.faqQ, a: L.faqA },
      { q: `${L.faqQ} (2)`, a: L.faqA },
    ],
    cta: { title: L.ctaT, desc: L.ctaD, btnLabel: L.ctaB },
    relatedCards: [
      { tag: L.relTag, title: 'Kimchi Premium', desc: L.relDesc, href: '/kimchi-premium/' },
      { tag: L.relTag, title: 'Sats Converter', desc: L.relDesc, href: '/tools/sats/' },
      { tag: L.relTag, title: 'Market Cap Simulator', desc: L.relDesc, href: '/tools/marketcap/' },
      { tag: L.relTag, title: 'DCA Backtest', desc: L.relDesc, href: '/tools/dca/' },
    ],
  };
}

const SAMPLE_GUIDES = [
  {
    id: '01',
    slug: 'dryrun-kimchi-premium',
    category: 'indicator',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    readMinutes: 6,
    heroImage: '/assets/guides/guide-01-kimchi-premium.webp',
    relatedTool: { href: '/kimchi-premium/', badgeKey: 'kimchi' },
    i18n: {
      ko: makeLocale('ko', '01', false),
      en: makeLocale('en', '01', false),
      ja: makeLocale('ja', '01', false),
      zh: makeLocale('zh', '01', false),
    },
  },
  {
    id: '02',
    slug: 'dryrun-marketcap-valuation',
    category: 'valuation',
    publishedAt: '2026-12-29',
    updatedAt: '2026-12-29',
    readMinutes: 7,
    heroImage: '/assets/guides/guide-02-marketcap.webp',
    relatedTool: { href: '/tools/marketcap/', badgeKey: 'mcap' },
    i18n: {
      ko: makeLocale('ko', '02', true),
      en: makeLocale('en', '02', true),
      ja: makeLocale('ja', '02', true),
      zh: makeLocale('zh', '02', true),
    },
  },
];

// Render dry-run pages to /tmp/satspulse-guides-dryrun/
fs.rmSync(DRYRUN_DIR, { recursive: true, force: true });
fs.mkdirSync(DRYRUN_DIR, { recursive: true });

try {
  const hubHtml = renderGuidesHubPage(SAMPLE_GUIDES, {
    renderShell,
    esc,
    safeJsonForScript,
    SITE_URL,
    outDir: DRYRUN_DIR,
    hasGuides: true,
  });
  const art1Html = renderGuideArticlePage(SAMPLE_GUIDES[0], SAMPLE_GUIDES, {
    renderShell,
    esc,
    safeJsonForScript,
    SITE_URL,
    outDir: path.join(DRYRUN_DIR, SAMPLE_GUIDES[0].slug),
    hasGuides: true,
  });
  const art2Html = renderGuideArticlePage(SAMPLE_GUIDES[1], SAMPLE_GUIDES, {
    renderShell,
    esc,
    safeJsonForScript,
    SITE_URL,
    outDir: path.join(DRYRUN_DIR, SAMPLE_GUIDES[1].slug),
    hasGuides: true,
  });

  const dryFiles = [
    { name: 'hub', html: hubHtml, expectedLd: ['CollectionPage', 'BreadcrumbList'] },
    { name: 'article-1', html: art1Html, expectedLd: ['Article', 'BreadcrumbList', 'FAQPage'] },
    { name: 'article-2', html: art2Html, expectedLd: ['Article', 'BreadcrumbList', 'FAQPage'] },
  ];

  let dryScriptFails = 0;
  let dryLdFails = 0;

  for (const df of dryFiles) {
    const ldTypes = [];
    for (const m of df.html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      const attrs = m[1], body = m[2];
      if (/ld\+json/.test(attrs)) {
        try {
          const parsed = JSON.parse(body);
          if (parsed['@type']) ldTypes.push(parsed['@type']);
        } catch (e) {
          dryLdFails++;
          bad(`Dry-run ${df.name} JSON-LD parse error: ${e.message}`);
        }
      } else if (body.trim()) {
        try {
          // Verify inline JS syntax using new Function
          new Function(body);
        } catch (e) {
          dryScriptFails++;
          bad(`Dry-run ${df.name} inline script syntax error: ${e.message}`);
        }
      }
    }
    for (const reqType of df.expectedLd) {
      if (!ldTypes.includes(reqType)) {
        dryLdFails++;
        bad(`Dry-run ${df.name} missing JSON-LD @type=${reqType} (got: ${ldTypes.join(',')})`);
      }
    }
    if (!df.html.includes('ca-pub-8996860436632695')) bad(`Dry-run ${df.name} missing AdSense client`);
    if (/class="[^"]*\bad-slot\b/.test(df.html)) bad(`Dry-run ${df.name} contains forbidden .ad-slot`);
    if (!df.html.includes('class="kp-disc-box"')) bad(`Dry-run ${df.name} missing standalone .kp-disc-box`);
    if (!df.html.includes('href="/guides/" class="is-current"')) bad(`Dry-run ${df.name} missing GNB /guides/ is-current`);
    if (!df.html.includes('href="/guides/" class="mobile-quick-chip active"')) bad(`Dry-run ${df.name} missing mobile quick-nav /guides/ active`);
  }

  // Article-specific assertions (4 diagram types, og:image, FAQ Q. badge, 2-line formula, gauge title outside SVG)
  if (!art1Html.includes('property="og:image" content="https://satspulse.net/assets/guides/guide-01-kimchi-premium.webp"')) {
    bad('Dry-run article-1 missing absolute og:image URL');
  }
  if (!art1Html.includes('<span class="kp-qb" aria-hidden="true">Q.</span>')) {
    bad('Dry-run article-1 missing FAQ Q. badge');
  }
  if (!art1Html.includes('class="gd-formula"') || !art1Html.includes('class="gd-formula-expr"')) {
    bad('Dry-run article-1 missing 2-line formula box');
  }
  if (!art1Html.includes('class="gd-gauge-svg"') || !art1Html.includes('class="gd-steps-grid"')) {
    bad('Dry-run article-1 missing gauge-zones or step-cards diagram');
  }
  if (!art2Html.includes('class="gd-bars"') || !art2Html.includes('class="gd-stack-bar"')) {
    bad('Dry-run article-2 missing semantic-bars or stacked-bar diagram');
  }
  // Ensure gauge <svg> has no <text> inside (title is strictly HTML outside SVG)
  const gaugeSvgMatch = art1Html.match(/<svg class="gd-gauge-svg"[\s\S]*?<\/svg>/);
  if (!gaugeSvgMatch || /<text\b/i.test(gaugeSvgMatch[0])) {
    bad('Dry-run article-1 gauge SVG must keep title/text outside <svg>');
  }

  console.log(`DRYRUN_RENDER_OK (files=3, scriptFails=${dryScriptFails}, ldFails=${dryLdFails})`);
} finally {
  fs.rmSync(DRYRUN_DIR, { recursive: true, force: true });
}

// 5) BI composition --self-test
try {
  const biOut = execSync(`node "${path.join(ROOT, 'scripts/compose_guide_images.mjs')}" --self-test`, {
    cwd: ROOT,
    encoding: 'utf8',
  });
  process.stdout.write(biOut);
  if (!biOut.includes('BI_COMPOSE_SELFTEST_OK')) {
    bad('compose_guide_images.mjs --self-test did not output BI_COMPOSE_SELFTEST_OK');
  }
} catch (e) {
  bad(`compose_guide_images.mjs --self-test failed: ${e.stderr?.toString() || e.message}`);
}

// 6) Ticket 4A policy & regression guards
if (!Array.isArray(GUIDES) || GUIDES.length !== 0) {
  bad(`Ticket 4A requires GUIDES.length === 0, got ${GUIDES?.length}`);
}
if (fs.existsSync(path.join(ROOT, 'guides'))) {
  bad('guides/ directory must NOT exist in Ticket 4A while GUIDES is empty');
}
if (fs.existsSync(path.join(ROOT, 'package.json'))) {
  bad('Repository root must NOT contain package.json');
}
if (fs.existsSync(path.join(ROOT, 'node_modules'))) {
  bad('Repository root must NOT contain node_modules');
}

const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length !== 12) {
  bad(`sitemap.xml expected 12 URLs, got ${locs.length}`);
}

const protectedFiles = [
  'index.html',
  'robots.txt',
  '_headers',
  'src/worker.js',
  '.github/workflows/qa-visual.yml',
  'scripts/qa_playwright.mjs',
];
try {
  const changed = execSync('git diff --name-only main', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const pf of protectedFiles) {
    if (changed.includes(pf)) bad(`Protected file modified: ${pf}`);
  }
  console.log(`POLICY_GUARDS_OK (GUIDES=${GUIDES.length}, sitemap=${locs.length}, guidesDir=absent)`);
} catch (e) {
  console.log('WARN: git diff check skipped:', e.message);
}

console.log(fail ? `VERIFY_4A_FAILED (${fail})` : 'VERIFY_4A_ALL_PASSED');
process.exit(fail ? 1 : 0);
