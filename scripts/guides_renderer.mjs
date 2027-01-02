import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES_SHARED_CSS } from './guides_shared_css.mjs';
import { GUIDE_CATEGORIES, GUIDE_HUB_FILTERS } from './guides_data/index.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SITE_URL = 'https://satspulse.net';

function defaultEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatWbrText(raw, escFn = defaultEsc) {
  const str = String(raw == null ? '' : raw);
  const parts = str.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, idx) => {
    const escaped = escFn(part);
    if (idx % 2 === 1) return escaped;
    return escaped
      .replace(/([^\s(])\((?=[^()\n]{6,}\))/g, '$1<wbr>(')
      .replace(/·(?=\S)/g, '·<wbr>')
      .replace(/([^\s\d])\/(?=\S)/g, '$1/<wbr>')
      .replace(/(\d)\/(?=[^\s\d])/g, '$1/<wbr>')
      .replace(/([A-Za-z]{2,})-(?=[A-Za-z]{2,})/g, '$1-<wbr>');
  }).join('');
}

function defaultSafeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function clamp(n, min, max) {
  const v = Number(n);
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function toThumbPath(heroImage) {
  const base = path.posix.basename(String(heroImage || ''));
  return base ? `/assets/guides/thumbs/${base}` : String(heroImage || '');
}

const SIM_SSR_META = {
  'sim-fear-greed': {
    badge: '공식 시뮬레이터',
    title: '공포·탐욕 역발상 분할 진단기',
    sub: '지수 구간에 따른 역발상 분할 적립 배수와 조정 적립액을 즉시 시뮬레이션합니다.',
  },
  'sim-halving': {
    badge: '공식 시뮬레이터',
    title: '반감기 공급 충격 & 연간 발행 인플레이션 시뮬레이터',
    sub: '반감기 시대별 블록 보상·일일 채굴 규모·연간 인플레이션율(vs 금 ~1.7%)을 비교합니다.',
  },
  'sim-exchange-cost': {
    badge: '공식 시뮬레이터',
    title: '업비트 vs 바이낸스 실질 매수 단가·괴리 계산기',
    sub: '글로벌 시세·환율·김치프리미엄·매수 금액에 따른 수수료·슬리피지 반영 실질 단가와 확보 Sats 차이를 계산합니다.',
  },
  'sim-btc-dominance': {
    badge: '공식 시뮬레이터',
    title: 'BTC.D 자금 순환 국면 시뮬레이터',
    sub: 'BTC 가격 추세·도미넌스·스테이블코인(8.5%) 보정 여부에 따른 크립토 자금 로테이션 국면을 진단합니다.',
  },
  'sim-etf-flows': {
    badge: '공식 시뮬레이터',
    title: '미국 현물 ETF 기관 수급 흡수 배수 시뮬레이터',
    sub: '일일 ETF 순유입·BTC 시세·CME 베이시스 트레이드 헤지 비중을 반영해 일일 신규 채굴량(450 BTC) 대비 실질 흡수 배수를 산출합니다.',
  },
  'sim-onchain-mvrv': {
    badge: '공식 시뮬레이터',
    title: '온체인 MVRV · NUPL · 거래소 유출입 시뮬레이터',
    sub: '현물 시세와 실현 가격(Realized Price), 30일 거래소 순유출입 및 ETF 수탁 지갑 보정을 결합해 밸류에이션 국면을 판독합니다.',
  },
  'sim-self-custody': {
    badge: '공식 시뮬레이터',
    title: '셀프 커스터디 보안 진단 & 권장 분산 비중 시뮬레이터',
    sub: '보유 평가액·거래 빈도·보안 위생 4항목을 기반으로 보안 준비도 점수와 거래소·핫월렛·콜드월렛 100% 권장 분산 비중을 산출합니다.',
  },
  'sim-sessions-cme': {
    badge: '공식 시뮬레이터',
    title: '24시간 글로벌 세션 탐색기 & CME 주말 갭 계산기',
    sub: 'KST·UTC·EST 실시간 활성 세션 유동성과 금요일 CME 종가 대비 월요일 시가 갭 크기·등급을 즉시 계산합니다.',
  },
  'sim-mempool-utxo': {
    badge: '공식 시뮬레이터',
    title: '온체인 수수료(sat/vB)·UTXO 통합 절감 시뮬레이터',
    sub: '주소 형식·UTXO 개수·수수료율에 따른 트랜잭션 크기(vB)와 100 sat/vB 급등기 직송금 대비 5 sat/vB 사전 통합 절감액을 계산합니다.',
  },
  'sim-macro-liquidity': {
    badge: '공식 시뮬레이터',
    title: '실질 금리·글로벌 M2·DXY 거시 유동성 국면 시뮬레이터',
    sub: '미 국채 10년물·기대 인플레이션(BEI)·글로벌 M2 YoY·DXY를 결합해 실질 금리와 8~12주 시차 거시 유동성 스코어를 진단합니다.',
  },
  'sim-mdd-rebalancing': {
    badge: '공식 시뮬레이터',
    title: '손실 비대칭성·레버리지 청산 & 포트폴리오 리밸런싱 시뮬레이터',
    sub: '하락폭·레버리지 배수에 따른 청산 위험과 원금 회복 필요 수익률, 목표 BTC 비중별 포트폴리오 MDD 방어 효과를 시뮬레이션합니다.',
  },
};

export const GUIDE_UI_DICT = {
  ko: {
    hubCrumb: '가이드',
    pageTitle: '비트코인 심층 가이드 아카이브 | SatsPulse',
    pageDesc: '김치프리미엄, 사토시 단위, 시가총액 밸류에이션, DCA 적립식 전략, 거시경제와 보안까지 데이터와 도식으로 정리한 SatsPulse 비트코인 심층 가이드 아카이브.',
    hubH1: '비트코인 심층 가이드 아카이브',
    hubSub: '지표 해석, 단위·전략, 밸류에이션·거시, 실전 보안까지 SatsPulse 실시간 도구와 바로 연결되는 심층 가이드 모음입니다.',
    readMinTpl: '약 {m}분 읽기',
    readCta: '읽기 →',
    emptyFilter: '선택한 카테고리에 등록된 가이드가 아직 없습니다.',
    searchPlaceholder: '가이드 제목·키워드 검색 (예: 김프, ETF, 반감기, UTXO)...',
    searchAria: '가이드 키워드 검색',
    searchClearAria: '검색어 지우기',
    simToggleLabel: '시뮬레이터 탑재',
    resultCountTpl: '{total}편 중 {shown}편 표시',
    emptySearchTitle: '조건에 맞는 가이드가 없습니다.',
    emptySearchSub: '다른 키워드로 검색하거나 카테고리·시뮬레이터 필터를 초기화해 보세요.',
    resetFiltersBtn: '필터 초기화',
    readProgressAria: '읽기 진행률',
    backToTopLabel: '맨 위로 이동',
    toolsSecH: '실시간 비트코인 분석 도구 바로가기',
    toolsSecSub: '가이드에서 다룬 핵심 지표와 공식을 SatsPulse 실시간 계산기로 직접 검증해 보세요.',
    tool1Tag: '김프·환율',
    tool1T: '김치프리미엄 계산기',
    tool1D: '업비트·바이낸스 실시간 괴리율과 환율 반영 순차익 계산',
    tool2Tag: '단위 변환',
    tool2T: '사토시(Sats) 변환기',
    tool2D: 'KRW·USD·JPY 법정화폐와 Sats·BTC 실시간 양방향 환산',
    tool3Tag: '밸류에이션',
    tool3T: '시총 비교 시뮬레이터',
    tool3D: '금·은·빅테크 대비 비트코인 목표 시가총액 및 단가 시뮬레이션',
    tool4Tag: '적립식 전략',
    tool4T: 'DCA 적립식 백테스트',
    tool4D: '실제 역사적 시세 기반 적립식 매수 수익률·평균매수가 시뮬레이션',
    summaryTitle: '핵심 요약',
    tocTitle: '목차',
    pubLabel: '발행',
    updLabel: '업데이트',
    faqH: '자주 묻는 질문 (FAQ)',
    relH: '관련 가이드 및 도구',
    disc: '본 가이드는 공개 시장 데이터와 온체인·거시경제 원리를 바탕으로 작성된 정보 제공용 교육 콘텐츠입니다. 특정 자산의 매수·매도를 권유하거나 투자 수익을 보장하지 않으며, 모든 투자 판단과 책임은 이용자 본인에게 있습니다.',
  },
  en: {
    hubCrumb: 'Guides',
    pageTitle: 'Bitcoin Deep-Dive Guides Archive | SatsPulse',
    pageDesc: 'Data-driven Bitcoin guides covering Kimchi Premium, Satoshi (Sats), market cap valuation, DCA strategy, macroeconomics, and Self-Custody.',
    hubH1: 'Bitcoin Deep-Dive Guides',
    hubSub: 'Structured guides on market indicators, units & strategy, valuation & macro, and practical security — linked directly to SatsPulse live tools.',
    readMinTpl: '{m} min read',
    readCta: 'Read →',
    emptyFilter: 'No guides are published in this category yet.',
    searchPlaceholder: 'Search guides by title or keyword (e.g. ETF, Halving, UTXO)...',
    searchAria: 'Search Bitcoin guides',
    searchClearAria: 'Clear search',
    simToggleLabel: 'With Simulator',
    resultCountTpl: 'Showing {shown} of {total} guides',
    emptySearchTitle: 'No matching guides found.',
    emptySearchSub: 'Try another keyword or reset the category and simulator filters.',
    resetFiltersBtn: 'Reset Filters',
    readProgressAria: 'Reading progress',
    backToTopLabel: 'Back to top',
    toolsSecH: 'Open SatsPulse Live Tools',
    toolsSecSub: 'Test the formulas and indicators covered in these guides with live market calculators.',
    tool1Tag: 'Spread & FX',
    tool1T: 'Kimchi Premium Calculator',
    tool1D: 'Live Upbit vs. Binance spread and FX-adjusted arbitrage breakdown',
    tool2Tag: 'Unit Conversion',
    tool2T: 'Sats Converter',
    tool2D: 'Instant two-way KRW, USD, JPY, Sats, and BTC conversion',
    tool3Tag: 'Valuation',
    tool3T: 'Market Cap Simulator',
    tool3D: 'Simulate BTC price against Gold, Silver, and major global assets',
    tool4Tag: 'DCA Strategy',
    tool4T: 'DCA Backtest Simulator',
    tool4D: 'Historical Dollar-Cost Averaging (DCA) return and harmonic average cost',
    summaryTitle: 'Key Takeaways',
    tocTitle: 'Table of Contents',
    pubLabel: 'Published',
    updLabel: 'Updated',
    faqH: 'Frequently Asked Questions',
    relH: 'Related Guides & Tools',
    disc: 'This guide is provided for educational and informational purposes only based on public market data and economic principles. Nothing here constitutes financial or investment advice; all investment decisions remain solely your responsibility.',
  },
  ja: {
    hubCrumb: 'ガイド',
    pageTitle: 'ビットコイン深掘りガイド一覧 | SatsPulse',
    pageDesc: 'キムチプレミアム、サトシ (Sats)、時価総額バリュエーション、ドルコスト平均法 (DCA)、マクロ経済、セルフカストディを図解とデータで解説するSatsPulseガイドアーカイブです。',
    hubH1: 'ビットコイン深掘りガイド一覧',
    hubSub: '指標解釈・単位と戦略・バリュエーションとマクロ・実践セキュリティまで、SatsPulseのリアルタイム計算ツールと連動して学べます。',
    readMinTpl: '約{m}分',
    readCta: '読む →',
    emptyFilter: 'このカテゴリにはまだガイドが登録されていません。',
    searchPlaceholder: 'ガイドを検索（例：キムチプレミアム、ETF、半減期、UTXO）...',
    searchAria: 'ビットコインガイドを検索',
    searchClearAria: '検索キーワードをクリア',
    simToggleLabel: 'シミュレーター付',
    resultCountTpl: '{total}件中 {shown}件を表示',
    emptySearchTitle: '条件に一致するガイドが見つかりませんでした。',
    emptySearchSub: '別のキーワードで検索するか、カテゴリ・シミュレーター絞り込みをリセットしてください。',
    resetFiltersBtn: 'フィルターをリセット',
    readProgressAria: '読書進捗',
    backToTopLabel: 'ページ上部へ戻る',
    toolsSecH: 'リアルタイム分析ツールを開く',
    toolsSecSub: 'ガイドで解説した指標や計算式をSatsPulseのライブツールで直接検証できます。',
    tool1Tag: '乖離・為替',
    tool1T: 'キムチプレミアム計算機',
    tool1D: 'UpbitとBinanceのリアルタイム乖離率と為替反映差額を算出',
    tool2Tag: '単位換算',
    tool2T: 'Sats換算ツール',
    tool2D: 'KRW・USD・JPY法定通貨とSats・BTCの双方向リアルタイム換算',
    tool3Tag: '時価総額',
    tool3T: '時価総額シミュレーター',
    tool3D: '金・銀・主要企業と比較したビットコイン目標価格シミュレーション',
    tool4Tag: 'DCA戦略',
    tool4T: 'DCAバックテスト',
    tool4D: '過去データに基づくドルコスト平均法 (DCA) のリターン・平均取得単価検証',
    summaryTitle: '重要ポイント',
    tocTitle: '目次',
    pubLabel: '公開',
    updLabel: '更新',
    faqH: 'よくある質問 (FAQ)',
    relH: '関連ガイド・ツール',
    disc: '本ガイドは公開市場データと経済原理に基づく情報提供・教育目的のコンテンツです。特定資産の売買推奨や投資助言ではなく、最終的な投資判断はご自身の責任で行ってください。',
  },
  zh: {
    hubCrumb: '指南',
    pageTitle: '比特币深度指南归档 | SatsPulse',
    pageDesc: '涵盖泡菜溢价、聪 (Sats) 单位、市值估值、定投 (DCA) 策略、宏观经济与自托管安全实践的 SatsPulse 比特币深度图解指南归档。',
    hubH1: '比特币深度指南归档',
    hubSub: '从市场指标、单位策略、估值宏观到实务安全，每篇指南均与 SatsPulse 实时分析工具直接联动。',
    readMinTpl: '约 {m} 分钟',
    readCta: '阅读 →',
    emptyFilter: '该分类下暂无已发布的指南。',
    searchPlaceholder: '搜索指南标题或关键词（如 泡菜溢价、ETF、减半、UTXO）...',
    searchAria: '搜索比特币指南',
    searchClearAria: '清除搜索词',
    simToggleLabel: '含模拟器',
    resultCountTpl: '共 {total} 篇，显示 {shown} 篇',
    emptySearchTitle: '未找到符合条件的指南。',
    emptySearchSub: '请尝试其他关键词，或重置分类与模拟器筛选条件。',
    resetFiltersBtn: '重置筛选',
    readProgressAria: '阅读进度',
    backToTopLabel: '返回顶部',
    toolsSecH: '直达 SatsPulse 实时分析工具',
    toolsSecSub: '在实时计算器中亲手验证指南中介绍的核心公式与市场指标。',
    tool1Tag: '溢价与汇率',
    tool1T: '泡菜溢价计算器',
    tool1D: '实时追踪 Upbit 与 Binance 价差及汇率折算净差',
    tool2Tag: '单位换算',
    tool2T: 'Sats 单位换算器',
    tool2D: 'KRW、USD、JPY 法币与 Sats、BTC 实时双向换算',
    tool3Tag: '市值估值',
    tool3T: '市值对比模拟器',
    tool3D: '对标黄金、白银与全球核心资产模拟比特币目标单价',
    tool4Tag: '定投策略',
    tool4T: '定投 (DCA) 回测',
    tool4D: '基于历史行情测算定投 (DCA) 收益与调和平均成本',
    summaryTitle: '核心摘要',
    tocTitle: '目录',
    pubLabel: '发布',
    updLabel: '更新',
    faqH: '常见问题 (FAQ)',
    relH: '相关指南与工具',
    disc: '本指南基于公开市场数据与经济学原理编写，仅供信息参考与学习交流，不构成任何投资建议或收益承诺。投资决策及相应风险由用户自行承担。',
  },
};

export function renderDiagramHtml(diagram, esc = defaultEsc) {
  if (!diagram || !diagram.type) return '';
  const headHtml = `
    <div class="gd-diagram-head">
      <h3 class="gd-diagram-title">${esc(diagram.title || '')}</h3>
      ${diagram.subtitle ? `<p class="gd-diagram-sub">${esc(diagram.subtitle)}</p>` : ''}
    </div>`;
  const capHtml = diagram.caption ? `<p class="gd-diagram-caption">${esc(diagram.caption)}</p>` : '';
  let inner = '';

  if (diagram.type === 'semantic-bars') {
    const items = Array.isArray(diagram.items) ? diagram.items : [];
    inner = `<div class="gd-bars">${items.map((it) => {
      const pct = clamp(it.pct, 0, 100);
      const colorCls = it.colorClass || 'sem-btc';
      return `
        <div class="gd-bar-row">
          <div class="gd-bar-head">
            <span>${esc(it.label)}</span>
            <span class="gd-bar-meta">
              ${it.badge ? `<span class="gd-bar-badge">${esc(it.badge)}</span>` : ''}
              <span>${esc(it.value)}</span>
            </span>
          </div>
          <div class="gd-bar-track"><div class="gd-bar-fill ${esc(colorCls)}" style="width:${pct}%;"></div></div>
        </div>`;
    }).join('')}</div>`;
  } else if (diagram.type === 'stacked-bar') {
    const segs = Array.isArray(diagram.segments) ? diagram.segments : [];
    const barHtml = `<div class="gd-stack-bar" role="img" aria-label="${esc(diagram.title || '')}">${segs.map((seg) => {
      const pct = clamp(seg.pct, 0, 100);
      const colorCls = seg.colorClass || 'sem-btc';
      return `<div class="gd-stack-seg ${esc(colorCls)}" style="width:${pct}%;" title="${esc(`${seg.label} ${seg.value}`)}"></div>`;
    }).join('')}</div>`;
    const legendHtml = `<div class="gd-stack-legend">${segs.map((seg) => {
      const colorCls = seg.colorClass || 'sem-btc';
      return `<div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch ${esc(colorCls)}" aria-hidden="true"></span><span>${esc(seg.label)}</span></span><span class="gd-legend-val">${esc(seg.value)}</span></div>`;
    }).join('')}</div>`;
    inner = barHtml + legendHtml;
  } else if (diagram.type === 'gauge-zones') {
    const val = clamp(diagram.value, 0, 100);
    const theta = Math.PI * (1 - val / 100);
    const dotX = (120 + 88 * Math.cos(theta)).toFixed(1);
    const dotY = (112 - 88 * Math.sin(theta)).toFixed(1);
    const tipX = (120 + 66 * Math.cos(theta)).toFixed(1);
    const tipY = (112 - 66 * Math.sin(theta)).toFixed(1);
    const zones = Array.isArray(diagram.zones) ? diagram.zones : [];
    const gradId = `gd-gauge-grad-${Math.round(val)}-${zones.length || 4}`;
    const toneHex = { red: '#EF4444', orange: '#F97316', amber: '#EAB308', blue: '#3B82F6', green: '#22C55E', emerald: '#10B981' };
    const stopColors = zones.length >= 2
      ? zones.map((z) => toneHex[z.tone] || '#F97316')
      : ['#EF4444', '#F97316', '#EAB308', '#10B981'];
    const stopsHtml = stopColors.map((hex, i) => {
      const pct = Math.round((i / Math.max(1, stopColors.length - 1)) * 100);
      return `<stop offset="${pct}%" stop-color="${hex}"/>`;
    }).join('');
    const svgHtml = `
      <div class="gd-gauge-wrap">
        <svg class="gd-gauge-svg" viewBox="0 0 240 130" role="img" aria-label="${esc(`${diagram.title || ''}: ${val}`)}">
          <defs>
            <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
              ${stopsHtml}
            </linearGradient>
          </defs>
          <path d="M 32 112 A 88 88 0 0 1 208 112" fill="none" stroke="var(--border)" stroke-width="18" stroke-linecap="round"/>
          <path d="M 32 112 A 88 88 0 0 1 208 112" fill="none" stroke="url(#${gradId})" stroke-width="14" stroke-linecap="round" opacity="0.92"/>
          <line x1="120" y1="112" x2="${tipX}" y2="${tipY}" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>
          <circle cx="120" cy="112" r="6" fill="var(--text)"/>
          <circle cx="${dotX}" cy="${dotY}" r="7" fill="#F7931A" stroke="var(--bg-card)" stroke-width="2.5"/>
        </svg>
        <div class="gd-gauge-readout">
          <span class="gd-gauge-val">${esc(String(val))}</span>
          ${diagram.valueLabel ? `<span class="gd-gauge-label">${esc(diagram.valueLabel)}</span>` : ''}
        </div>
      </div>`;
    const zonesCls = zones.length === 5 ? 'gd-gauge-zones is-count-5' : 'gd-gauge-zones';
    const zonesHtml = `<div class="${zonesCls}">${zones.map((z) => {
      const tone = z.tone ? `is-${z.tone}` : 'is-orange';
      return `<div class="gd-zone-card ${esc(tone)}"><div class="gd-zone-head"><span>${esc(z.title)}</span><span class="gd-zone-range">${esc(z.range)}</span></div><p class="gd-zone-desc">${esc(z.desc)}</p></div>`;
    }).join('')}</div>`;
    inner = svgHtml + zonesHtml;
  } else if (diagram.type === 'step-cards') {
    const steps = Array.isArray(diagram.steps) ? diagram.steps : [];
    const colsCls = diagram.cols === 4 ? ' is-cols-4' : (diagram.cols === 2 ? ' is-cols-2' : '');
    inner = `<div class="gd-steps-grid${colsCls}">${steps.map((st) => `
      <div class="gd-step-card">
        ${st.badge ? `<span class="gd-step-badge">${esc(st.badge)}</span>` : ''}
        <h4 class="gd-step-title">${esc(st.title)}</h4>
        ${st.value ? `<div class="gd-step-val">${esc(st.value)}</div>` : ''}
        <p class="gd-step-desc">${esc(st.desc)}</p>
      </div>`).join('')}</div>`;
  }

  return `<div class="gd-diagram-box">${headHtml}${inner}${capHtml}</div>`;
}

function renderSimulatorSsrHtml(simCfg, esc = defaultEsc) {
  if (!simCfg || !simCfg.id) return '';
  const meta = SIM_SSR_META[simCfg.id] || { badge: '공식 시뮬레이터', title: '인터랙티브 시뮬레이터', sub: '' };
  return `<section class="card gd-section gd-sim-card" id="gd-simulator" data-sim-id="${esc(simCfg.id)}" style="scroll-margin-top:84px;">
      <div class="gd-sim-head">
        <span class="pill pill-orange">${esc(meta.badge)}</span>
        <h2 class="gd-sim-title">${esc(meta.title)}</h2>
        <p class="gd-sim-sub">${esc(meta.sub)}</p>
      </div>
    </section>`;
}

function loadClientScript(payload, safeJsonForScript, includeSimulators = false) {
  const tpl = fs.readFileSync(path.join(HERE, 'guides_client.js'), 'utf8');
  const clientCode = tpl.replace('__GUIDES_PAYLOAD__', () => safeJsonForScript(payload));
  if (!includeSimulators) return clientCode;
  const simCode = fs.readFileSync(path.join(HERE, 'guides_simulators.js'), 'utf8');
  return `${simCode}\n${clientCode}`;
}

function buildGuideSearchText(g) {
  const catMeta = GUIDE_CATEGORIES[g.category] || {};
  const chunks = [
    g.slug || '',
    g.category || '',
    g.simulator && g.simulator.id ? g.simulator.id : '',
  ];
  for (const lang of ['ko', 'en', 'ja', 'zh']) {
    const l = g.i18n?.[lang];
    if (!l) continue;
    chunks.push(
      l.title || '',
      l.shortTitle || '',
      l.description || '',
      l.categoryLabel || catMeta.label?.[lang] || '',
      l.eyebrow || ''
    );
    if ((lang === 'ko' || lang === 'en') && Array.isArray(l.sections)) {
      for (const sec of l.sections) {
        if (sec && sec.heading) chunks.push(sec.heading);
      }
    }
  }
  return chunks.join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function renderGuidesHubPage(guides, opts = {}) {
  const {
    renderShell,
    esc = defaultEsc,
    safeJsonForScript = defaultSafeJsonForScript,
    SITE_URL = DEFAULT_SITE_URL,
    ROOT_DIR,
    outDir,
    hasGuides = true,
  } = opts;
  if (typeof renderShell !== 'function') throw new Error('renderGuidesHubPage requires renderShell');

  const list = Array.isArray(guides) ? guides : [];
  const ko = GUIDE_UI_DICT.ko;
  const canonicalPath = '/guides/';
  const url = `${SITE_URL}${canonicalPath}`;
  const simCount = list.filter((g) => Boolean(g.simulator && g.simulator.id)).length;

  const filtersHtml = GUIDE_HUB_FILTERS.map((f, idx) => {
    const cnt = f.id === 'all'
      ? list.length
      : list.filter((g) => f.categories.includes(g.category)).length;
    const isAct = idx === 0;
    return `<button type="button" class="gd-filter-btn${isAct ? ' active' : ''}" data-filter="${esc(f.id)}" aria-pressed="${isAct ? 'true' : 'false'}"><span>${esc(f.label.ko)}</span><span class="gd-filter-count">${cnt}</span></button>`;
  }).join('');

  const cardsHtml = list.length
    ? list.map((g, idx) => {
      const loc = g.i18n?.ko || {};
      const catMeta = GUIDE_CATEGORIES[g.category] || { pillClass: 'pill-orange' };
      const readText = ko.readMinTpl.replace('{m}', String(g.readMinutes || 5));
      const thumbImg = toThumbPath(g.heroImage);
      const loadingAttr = idx < 2 ? 'fetchpriority="high"' : 'loading="lazy"';
      const hasSim = Boolean(g.simulator && g.simulator.id);
      const searchText = buildGuideSearchText(g);
      return `
        <a class="gd-hub-card" href="/guides/${esc(g.slug)}/" data-category="${esc(g.category)}" data-has-sim="${hasSim ? 'true' : 'false'}" data-search="${esc(searchText)}">
          <div class="gd-hub-thumb">
            <img src="${esc(thumbImg)}" alt="${esc(loc.heroAlt || loc.title || '')}" width="800" height="450" ${loadingAttr} decoding="async" />
          </div>
          <div class="gd-hub-body">
            <div>
              <div class="gd-hub-meta">
                <span class="pill ${esc(catMeta.pillClass)}">${esc(loc.categoryLabel || '')}</span>
                <span class="gd-hub-read">${esc(readText)}</span>
              </div>
              <h2 class="gd-hub-title">${esc(loc.title || '')}</h2>
              <p class="gd-hub-desc">${esc(loc.description || '')}</p>
            </div>
            <div class="gd-hub-foot">
              <span class="gd-hub-date">${esc(g.updatedAt || g.publishedAt || '')}</span>
              <span class="gd-card-cta">${esc(ko.readCta)}</span>
            </div>
          </div>
        </a>`;
    }).join('')
    : `<div class="gd-empty">${esc(ko.emptyFilter)}</div>`;

  const initialCountText = ko.resultCountTpl
    .replace('{total}', String(list.length))
    .replace('{shown}', String(list.length));

  const bodyHtml = `
    <nav class="breadcrumb"><a href="/">SatsPulse</a><span>/</span><span data-gd-ui="hubCrumb">${esc(ko.hubCrumb)}</span></nav>

    <div class="card">
      <h1 style="margin:0 0 8px;" data-gd-ui="hubH1">${esc(ko.hubH1)}</h1>
      <p class="subtitle" style="margin:0;" data-gd-ui="hubSub">${esc(ko.hubSub)}</p>
      <div class="gd-hub-controls">
        <div class="gd-search-row">
          <div class="gd-search-wrap">
            <svg class="gd-search-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path stroke-linecap="round" d="M20 20l-3.5-3.5"></path>
            </svg>
            <input type="search" id="gd-hub-search" class="gd-search-input" placeholder="${esc(ko.searchPlaceholder)}" aria-label="${esc(ko.searchAria)}" autocomplete="off" spellcheck="false" />
            <button type="button" id="gd-hub-search-clear" class="gd-search-clear" aria-label="${esc(ko.searchClearAria)}" hidden>×</button>
          </div>
          <button type="button" id="gd-hub-sim-toggle" class="gd-sim-toggle" aria-pressed="false">
            <span class="gd-sim-dot" aria-hidden="true"></span>
            <span id="gd-hub-sim-label">${esc(ko.simToggleLabel)} (${simCount})</span>
          </button>
        </div>
        <div class="gd-filters" id="gd-filters" role="group" aria-label="Guide Categories">${filtersHtml}</div>
        <div class="gd-hub-status" id="gd-hub-count" role="status" aria-live="polite">${esc(initialCountText)}</div>
      </div>
    </div>

    <div class="gd-hub-grid" id="gd-hub-grid">${cardsHtml}</div>

    <section class="card gd-section" id="guide-tools">
      <h2 data-gd-ui="toolsSecH">${esc(ko.toolsSecH)}</h2>
      <p class="gd-body-p" data-gd-ui="toolsSecSub">${esc(ko.toolsSecSub)}</p>
      <div class="kp-links">
        <a class="kp-link" href="/kimchi-premium/"><span><span class="kp-link-tag" data-gd-ui="tool1Tag">${esc(ko.tool1Tag)}</span><span class="kp-link-t" data-gd-ui="tool1T">${esc(ko.tool1T)}</span><span class="kp-link-d" data-gd-ui="tool1D">${esc(ko.tool1D)}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/sats/"><span><span class="kp-link-tag" data-gd-ui="tool2Tag">${esc(ko.tool2Tag)}</span><span class="kp-link-t" data-gd-ui="tool2T">${esc(ko.tool2T)}</span><span class="kp-link-d" data-gd-ui="tool2D">${esc(ko.tool2D)}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/marketcap/"><span><span class="kp-link-tag" data-gd-ui="tool3Tag">${esc(ko.tool3Tag)}</span><span class="kp-link-t" data-gd-ui="tool3T">${esc(ko.tool3T)}</span><span class="kp-link-d" data-gd-ui="tool3D">${esc(ko.tool3D)}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
        <a class="kp-link" href="/tools/dca/"><span><span class="kp-link-tag" data-gd-ui="tool4Tag">${esc(ko.tool4Tag)}</span><span class="kp-link-t" data-gd-ui="tool4T">${esc(ko.tool4T)}</span><span class="kp-link-d" data-gd-ui="tool4D">${esc(ko.tool4D)}</span></span><span class="kp-link-arrow" aria-hidden="true">→</span></a>
      </div>
    </section>

    <div class="kp-disc-box" role="note">
      <p data-gd-ui="disc">${esc(ko.disc)}</p>
    </div>
  `;

  const jsonLdList = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: ko.pageTitle,
      description: ko.pageDesc,
      url,
      inLanguage: ['ko', 'en', 'ja', 'zh'],
      isPartOf: { '@type': 'WebSite', name: 'SatsPulse', url: `${SITE_URL}/` },
      publisher: { '@type': 'Organization', name: 'SatsPulse', url: SITE_URL },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: list.map((g, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: g.i18n?.ko?.title || g.slug,
          url: `${SITE_URL}/guides/${g.slug}/`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SatsPulse', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: ko.hubCrumb, item: url },
      ],
    },
  ];

  const compactGuides = list.map((g) => {
    const catMeta = GUIDE_CATEGORIES[g.category] || { pillClass: 'pill-orange' };
    const compactI18n = {};
    for (const lang of ['ko', 'en', 'ja', 'zh']) {
      const l = g.i18n?.[lang] || g.i18n?.ko || {};
      compactI18n[lang] = {
        title: l.title || '',
        description: l.description || '',
        categoryLabel: l.categoryLabel || (catMeta.label?.[lang] || ''),
        heroAlt: l.heroAlt || l.title || '',
      };
    }
    return {
      id: g.id,
      slug: g.slug,
      category: g.category,
      pillClass: catMeta.pillClass,
      hasSim: Boolean(g.simulator && g.simulator.id),
      searchText: buildGuideSearchText(g),
      publishedAt: g.publishedAt,
      updatedAt: g.updatedAt,
      readMinutes: g.readMinutes,
      heroImage: g.heroImage,
      thumbImage: toThumbPath(g.heroImage),
      i18n: compactI18n,
    };
  });

  const clientScript = loadClientScript({
    mode: 'hub',
    ui: GUIDE_UI_DICT,
    filters: GUIDE_HUB_FILTERS,
    guides: compactGuides,
  }, safeJsonForScript, false);

  const html = renderShell({
    title: ko.pageTitle,
    description: ko.pageDesc,
    canonicalPath,
    robots: 'index, follow',
    jsonLdList,
    bodyHtml,
    clientScript,
    extraCss: GUIDES_SHARED_CSS,
    hasGuides,
  });

  const targetDir = outDir || (ROOT_DIR ? path.join(ROOT_DIR, 'guides') : null);
  if (targetDir) {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
  }
  return html;
}

export function renderGuideArticlePage(guide, allGuides, opts = {}) {
  const {
    renderShell,
    esc = defaultEsc,
    safeJsonForScript = defaultSafeJsonForScript,
    SITE_URL = DEFAULT_SITE_URL,
    ROOT_DIR,
    outDir,
    hasGuides = true,
  } = opts;
  if (typeof renderShell !== 'function') throw new Error('renderGuideArticlePage requires renderShell');
  if (!guide || !guide.slug || !guide.i18n?.ko) throw new Error('Invalid guide object');

  const uiKo = GUIDE_UI_DICT.ko;
  const ko = guide.i18n.ko;
  const catMeta = GUIDE_CATEGORIES[guide.category] || { pillClass: 'pill-orange' };
  const canonicalPath = `/guides/${guide.slug}/`;
  const url = `${SITE_URL}${canonicalPath}`;
  const ogImage = `${SITE_URL}${guide.heroImage}`;
  const pageTitle = `${ko.title} | SatsPulse`;
  const readText = uiKo.readMinTpl.replace('{m}', String(guide.readMinutes || 5));
  const simCfg = guide.simulator && guide.simulator.id ? guide.simulator : null;

  const wbr = (s) => formatWbrText(s, esc);

  const summaryHtml = Array.isArray(ko.summaryBullets) && ko.summaryBullets.length
    ? `<div class="gd-summary">
        <div class="gd-summary-title" data-gd-ui="summaryTitle">${esc(uiKo.summaryTitle)}</div>
        <ul id="gd-summary-list">${ko.summaryBullets.map((b) => `<li>${wbr(b)}</li>`).join('')}</ul>
      </div>`
    : '';

  const inlineTocHtml = Array.isArray(ko.sections) && ko.sections.length
    ? `<nav class="gd-toc gd-toc-inline" aria-label="Table of Contents">
        <div class="gd-toc-title" data-gd-ui="tocTitle">${esc(uiKo.tocTitle)}</div>
        <ol class="gd-toc-list" id="gd-toc-list">${ko.sections.map((s) => `<li><a class="gd-toc-link" href="#${esc(s.id)}">${esc(s.heading)}</a></li>`).join('')}</ol>
      </nav>`
    : '';

  const asideTocHtml = Array.isArray(ko.sections) && ko.sections.length
    ? `<nav class="gd-aside-box" aria-label="Table of Contents">
        <div class="gd-aside-title" data-gd-ui="tocTitle">${esc(uiKo.tocTitle)}</div>
        <ol class="gd-aside-list" id="gd-aside-toc-list">
          ${ko.sections.map((s, idx) => `<li><a class="gd-aside-link${idx === 0 ? ' active' : ''}" href="#${esc(s.id)}" data-toc-id="${esc(s.id)}">${esc(s.heading)}</a></li>`).join('')}
          ${Array.isArray(ko.faqs) && ko.faqs.length ? `<li><a class="gd-aside-link" href="#faq" data-toc-id="faq" data-gd-ui="faqH">${esc(uiKo.faqH)}</a></li>` : ''}
        </ol>
      </nav>`
    : '';

  const ctaHref = guide.relatedTool?.href || '/tools/';
  const asideCtaHtml = ko.cta
    ? `<div class="gd-aside-cta">
        <div class="gd-aside-cta-title" id="gd-aside-cta-title">${esc(ko.cta.title)}</div>
        <a class="gd-aside-cta-btn" id="gd-aside-cta-btn" href="${esc(ctaHref)}">${esc(ko.cta.btnLabel)}</a>
      </div>`
    : '';

  const formulaHtml = ko.formula
    ? `<div class="gd-formula">
        <span class="gd-formula-label" id="gd-formula-label">${esc(ko.formula.label)}</span>
        <code class="gd-formula-expr" id="gd-formula-expr">${esc(ko.formula.expr)}</code>
        ${ko.formula.note ? `<span class="gd-formula-note" id="gd-formula-note">${esc(ko.formula.note)}</span>` : '<span class="gd-formula-note" id="gd-formula-note" style="display:none;"></span>'}
      </div>`
    : '';

  const sectionsHtml = (ko.sections || []).map((sec, idx) => {
    const pHtml = (sec.paragraphs || []).map((p) => `<p>${wbr(p)}</p>`).join('');
    const bHtml = Array.isArray(sec.bullets) && sec.bullets.length
      ? `<ul class="gd-bullets">${sec.bullets.map((b) => `<li>${wbr(b)}</li>`).join('')}</ul>`
      : '';
    let tHtml = '';
    if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows)) {
      const cols = sec.table.headers.length;
      const colsCls = cols >= 5 ? 'is-cols-5' : (cols === 4 ? 'is-cols-4' : (cols === 3 ? 'is-cols-3' : ''));
      const colRoles = sec.table.headers.map((_, ci) => {
        const lens = sec.table.rows.map((r) => String(r[ci] == null ? '' : r[ci]).length);
        const maxCellLen = lens.length ? Math.max(...lens) : 0;
        const hasNewline = sec.table.rows.some((r) => String(r[ci] == null ? '' : r[ci]).includes('\n'));
        if ((ci === cols - 1 && cols >= 3) || maxCellLen >= 22) return 'is-desc-col';
        if (!hasNewline && maxCellLen <= 16) return 'is-nowrap';
        return 'is-mid-col';
      });
      const thHtml = sec.table.headers.map((h, ci) => {
        const hs = String(h == null ? '' : h);
        const role = colRoles[ci];
        const clsList = [];
        if (hs.includes('\n')) clsList.push('is-preline');
        if (role === 'is-desc-col') clsList.push('is-desc-col');
        else if (role === 'is-mid-col') clsList.push('is-mid-col');
        else if (role === 'is-nowrap' && !hs.includes('\n') && hs.length <= 16) clsList.push('is-nowrap');
        const cls = clsList.length ? ` class="${clsList.join(' ')}"` : '';
        return `<th${cls}>${esc(hs)}</th>`;
      }).join('');
      const tbHtml = sec.table.rows.map((r) => `<tr>${r.map((c, ci) => {
        const cs = String(c == null ? '' : c);
        const role = colRoles[ci];
        const clsList = [];
        if (cs.includes('\n')) clsList.push('is-preline');
        else if (role) clsList.push(role);
        const cls = clsList.length ? ` class="${clsList.join(' ')}"` : '';
        return `<td${cls}>${esc(cs)}</td>`;
      }).join('')}</tr>`).join('');
      tHtml = `<div class="sp-table-hint" aria-hidden="true" data-shell-i18n="tableSwipeHint">↔ 좌우로 스크롤</div><div class="gd-table-wrap table-wrap"><table class="gd-table${colsCls ? ' ' + colsCls : ''}"><thead><tr>${thHtml}</tr></thead><tbody>${tbHtml}</tbody></table></div>${sec.table.note ? `<p class="gd-table-note">${wbr(sec.table.note)}</p>` : ''}`;
    }
    const dHtml = sec.diagram ? renderDiagramHtml(sec.diagram, esc) : '';
    const cHtml = sec.callout
      ? `<div class="gd-callout${sec.callout.tone === 'warn' ? ' is-warn' : (sec.callout.tone === 'tip' ? ' is-tip' : '')}">
          <div class="gd-callout-title">${esc(sec.callout.title)}</div>
          <p>${wbr(sec.callout.body)}</p>
        </div>`
      : '';
    const secBlock = `<section class="card gd-section" id="${esc(sec.id)}" style="scroll-margin-top:84px;">
      <h2>${esc(sec.heading)}</h2>
      ${pHtml}${bHtml}${tHtml}${dHtml}${cHtml}
    </section>`;
    const simBlock = simCfg && simCfg.afterSectionIndex === idx ? renderSimulatorSsrHtml(simCfg, esc) : '';
    return secBlock + simBlock;
  }).join('');

  const ctaHtml = ko.cta
    ? `<aside class="gd-cta">
        <div class="gd-cta-text">
          <h2 class="gd-cta-title" id="gd-cta-title">${esc(ko.cta.title)}</h2>
          <p class="gd-cta-desc" id="gd-cta-desc">${wbr(ko.cta.desc)}</p>
        </div>
        <a class="gd-cta-btn" id="gd-cta-btn" href="${esc(ctaHref)}">${esc(ko.cta.btnLabel)}</a>
      </aside>`
    : '';

  const faqsHtml = Array.isArray(ko.faqs) && ko.faqs.length
    ? `<section class="card gd-section" id="faq" style="scroll-margin-top:84px;">
        <h2 data-gd-ui="faqH">${esc(uiKo.faqH)}</h2>
        <div id="gd-faq-list">${ko.faqs.map((f) => `
          <div class="kp-faq-item">
            <div class="kp-faq-q"><span class="kp-qb" aria-hidden="true">Q.</span><span>${wbr(f.q)}</span></div>
            <p class="kp-faq-a">${wbr(f.a)}</p>
          </div>`).join('')}</div>
      </section>`
    : '';

  const relatedCards = Array.isArray(ko.relatedCards) && ko.relatedCards.length
    ? ko.relatedCards
    : (Array.isArray(allGuides) ? allGuides.filter((g) => g.slug !== guide.slug).slice(0, 4).map((g) => ({
      tag: g.i18n?.ko?.categoryLabel || uiKo.hubCrumb,
      title: g.i18n?.ko?.shortTitle || g.i18n?.ko?.title || g.slug,
      desc: g.i18n?.ko?.description || '',
      href: `/guides/${g.slug}/`,
    })) : []);

  const relatedHtml = relatedCards.length
    ? `<section class="card gd-section" id="related">
        <h2 data-gd-ui="relH">${esc(uiKo.relH)}</h2>
        <div class="kp-links" id="gd-related-links">${relatedCards.map((c) => `
          <a class="kp-link" href="${esc(c.href)}">
            <span>
              <span class="kp-link-tag">${esc(c.tag)}</span>
              <span class="kp-link-t">${esc(c.title)}</span>
              <span class="kp-link-d">${esc(c.desc)}</span>
            </span>
            <span class="kp-link-arrow" aria-hidden="true">→</span>
          </a>`).join('')}</div>
      </section>`
    : '';

  const bodyHtml = `
    <div id="gd-read-progress" class="gd-read-progress" role="progressbar" aria-label="${esc(uiKo.readProgressAria)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <div class="gd-read-progress-fill" id="gd-read-progress-fill"></div>
    </div>

    <nav class="breadcrumb">
      <a href="/">SatsPulse</a><span>/</span>
      <a href="/guides/" data-gd-ui="hubCrumb">${esc(uiKo.hubCrumb)}</a><span>/</span>
      <span id="gd-crumb-current">${esc(ko.shortTitle || ko.title)}</span>
    </nav>

    <div class="gd-layout">
      <div class="gd-main">
        <article class="card">
          <div class="gd-eyebrow">
            <span class="pill ${esc(catMeta.pillClass)}" id="gd-cat-pill">${esc(ko.categoryLabel)}</span>
            <span class="pill pill-gray" id="gd-eyebrow">${esc(ko.eyebrow)}</span>
          </div>
          <h1 id="gd-h1" style="margin:0 0 8px;">${esc(ko.title)}</h1>
          <p class="subtitle" id="gd-sub" style="margin:0;">${wbr(ko.description)}</p>
          <div class="gd-meta">
            <span class="gd-meta-item"><span data-gd-ui="pubLabel">${esc(uiKo.pubLabel)}</span> <time datetime="${esc(guide.publishedAt)}">${esc(guide.publishedAt)}</time></span>
            <span class="gd-meta-item"><span data-gd-ui="updLabel">${esc(uiKo.updLabel)}</span> <time datetime="${esc(guide.updatedAt || guide.publishedAt)}">${esc(guide.updatedAt || guide.publishedAt)}</time></span>
            <span class="gd-meta-item" id="gd-read-time">${esc(readText)}</span>
          </div>

          <figure class="gd-hero-fig">
            <div class="gd-hero-frame">
              <img id="gd-hero-img" src="${esc(guide.heroImage)}" alt="${esc(ko.heroAlt || ko.title)}" width="1600" height="900" fetchpriority="high" decoding="async" />
            </div>
            <figcaption id="gd-hero-cap">${esc(ko.heroCaption)}</figcaption>
          </figure>

          ${summaryHtml}
          ${inlineTocHtml}
          ${formulaHtml}
        </article>

        <div id="gd-sections">${sectionsHtml}</div>
        ${ctaHtml}
        ${faqsHtml}
        ${relatedHtml}

        <div class="kp-disc-box" role="note">
          <p data-gd-ui="disc">${esc(uiKo.disc)}</p>
        </div>
      </div>

      <aside class="gd-aside" aria-label="On this page">
        ${asideTocHtml}
        ${asideCtaHtml}
      </aside>
    </div>

    <button type="button" id="gd-back-to-top" class="gd-back-to-top" aria-label="${esc(uiKo.backToTopLabel)}" title="${esc(uiKo.backToTopLabel)}">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 19V5"></path>
        <path d="M5 12l7-7 7 7"></path>
      </svg>
    </button>
  `;

  const jsonLdList = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: ko.title,
      description: ko.description,
      image: [ogImage],
      datePublished: guide.publishedAt,
      dateModified: guide.updatedAt || guide.publishedAt,
      inLanguage: 'ko',
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: { '@type': 'Organization', name: 'SatsPulse', url: SITE_URL },
      publisher: {
        '@type': 'Organization',
        name: 'SatsPulse',
        url: SITE_URL,
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/brand-icon-dark.png` },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SatsPulse', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: uiKo.hubCrumb, item: `${SITE_URL}/guides/` },
        { '@type': 'ListItem', position: 3, name: ko.shortTitle || ko.title, item: url },
      ],
    },
  ];

  if (Array.isArray(ko.faqs) && ko.faqs.length) {
    jsonLdList.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: ko.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  const clientScript = loadClientScript({
    mode: 'article',
    slug: guide.slug,
    readMinutes: guide.readMinutes,
    simulator: simCfg,
    ui: GUIDE_UI_DICT,
    i18n: guide.i18n,
  }, safeJsonForScript, Boolean(simCfg));

  const html = renderShell({
    title: pageTitle,
    description: ko.description,
    canonicalPath,
    robots: 'index, follow',
    ogImage,
    ogImageWidth: 1600,
    ogImageHeight: 900,
    jsonLdList,
    bodyHtml,
    clientScript,
    extraCss: GUIDES_SHARED_CSS,
    hasGuides,
  });

  const targetDir = outDir || (ROOT_DIR ? path.join(ROOT_DIR, 'guides', guide.slug) : null);
  if (targetDir) {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
  }
  return html;
}
