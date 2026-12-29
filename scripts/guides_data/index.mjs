/**
 * SatsPulse Deep-Dive Guides Data Registry & Schema
 *
 * Guide modules (01..15 across Batches 1–3) are imported and registered in `GUIDES`.
 */
import { guide01KimchiPremium } from './guide_01_kimchi_premium.mjs';
import { guide02Satoshi } from './guide_02_satoshi.mjs';
import { guide03Dca } from './guide_03_dca.mjs';
import { guide04FearGreed } from './guide_04_fear_greed.mjs';
import { guide05MarketCap } from './guide_05_marketcap.mjs';
import { guide06BitcoinHalving } from './guide_06_bitcoin_halving.mjs';
import { guide07UpbitVsBinance } from './guide_07_upbit_vs_binance.mjs';
import { guide08BtcDominance } from './guide_08_btc_dominance.mjs';
import { guide09SpotBitcoinEtf } from './guide_09_spot_bitcoin_etf.mjs';
import { guide10OnchainMetrics } from './guide_10_onchain_metrics.mjs';
import { guide11SelfCustody } from './guide_11_self_custody.mjs';
import { guide12GlobalSessionsCme } from './guide_12_global_sessions_cme.mjs';
import { guide13MempoolUtxoFees } from './guide_13_mempool_utxo_fees.mjs';
import { guide14MacroLiquidityM2 } from './guide_14_macro_liquidity_m2.mjs';
import { guide15MddRiskRebalancing } from './guide_15_mdd_risk_rebalancing.mjs';

/**
 * @typedef {'indicator' | 'strategy' | 'valuation' | 'macro' | 'security'} GuideCategoryId
 * @typedef {'all' | 'indicator' | 'strategy' | 'valuation_macro' | 'security'} GuideFilterGroupId
 * @typedef {'sem-btc' | 'sem-gold' | 'sem-silver' | 'sem-copper' | 'sem-stock' | 'sem-equities' | 'sem-bonds'} SemanticColorClass
 */

/**
 * @typedef {Object} GuideFormula
 * @property {string} label - Short uppercase label (e.g. "핵심 공식")
 * @property {string} expr - Primary formula expression (wraps cleanly with overflow-wrap: anywhere)
 * @property {string} [note] - Optional explanatory badge line below the formula
 */

/**
 * @typedef {Object} GuideTable
 * @property {string[]} headers - Table column headers
 * @property {string[][]} rows - 2D array of row cell strings
 */

/**
 * @typedef {Object} GuideCallout
 * @property {'info' | 'warn' | 'tip'} [tone]
 * @property {string} title
 * @property {string} body
 */

/**
 * Declarative diagram types supported by guides_renderer.mjs & guides_client.js:
 *
 * 1) `semantic-bars`:
 *    { type: 'semantic-bars', title, subtitle?, caption?,
 *      items: [{ label, value, badge?, pct, colorClass: SemanticColorClass }] }
 *
 * 2) `stacked-bar`:
 *    { type: 'stacked-bar', title, subtitle?, caption?,
 *      segments: [{ label, value, pct, colorClass: SemanticColorClass }] }
 *
 * 3) `gauge-zones`:
 *    { type: 'gauge-zones', title, subtitle?, caption?,
 *      value: number (0..100), valueLabel: string,
 *      zones: [{ range, title, desc, tone?: 'red'|'orange'|'blue'|'green' }] }
 *
 * 4) `step-cards`:
 *    { type: 'step-cards', title, subtitle?, caption?, cols?: 2|3|4,
 *      steps: [{ badge, title, value?, desc }] }
 *
 * @typedef {Object} GuideDiagram
 * @property {'semantic-bars' | 'stacked-bar' | 'gauge-zones' | 'step-cards'} type
 * @property {string} title
 * @property {string} [subtitle]
 * @property {string} [caption]
 * @property {Array<{label:string, value:string, badge?:string, pct:number, colorClass?:SemanticColorClass}>} [items]
 * @property {Array<{label:string, value:string, pct:number, colorClass?:SemanticColorClass}>} [segments]
 * @property {number} [value]
 * @property {string} [valueLabel]
 * @property {Array<{range:string, title:string, desc:string, tone?:'red'|'orange'|'blue'|'green'}>} [zones]
 * @property {2|3|4} [cols]
 * @property {Array<{badge:string, title:string, value?:string, desc:string}>} [steps]
 */

/**
 * @typedef {Object} GuideSection
 * @property {string} id - Anchor ID (unique within article, used by TOC)
 * @property {string} heading - H2 heading text
 * @property {string[]} paragraphs - Body paragraphs
 * @property {string[]} [bullets] - Optional bullet list
 * @property {GuideTable} [table] - Optional comparison table
 * @property {GuideDiagram} [diagram] - Optional declarative inline diagram
 * @property {GuideCallout} [callout] - Optional section callout
 */

/**
 * @typedef {Object} GuideLocaleContent
 * @property {string} title - Full H1 & SEO title
 * @property {string} shortTitle - Concise title for 2x2 related cards (avoid redundant suffixes)
 * @property {string} description - Meta description & hero subtitle
 * @property {string} categoryLabel - Localized category badge label
 * @property {string} eyebrow - Eyebrow label (e.g. "SatsPulse 심층 가이드 #01")
 * @property {string} heroAlt - Accessible alt text for hero 16:9 image
 * @property {string} heroCaption - Caption below hero 16:9 image
 * @property {string[]} summaryBullets - 3-4 key takeaways shown in top summary callout
 * @property {GuideFormula} [formula] - Optional 2-line stacked formula box
 * @property {GuideSection[]} sections - Ordered article sections
 * @property {Array<{q:string, a:string}>} faqs - FAQ items (rendered with Q. badge & FAQPage JSON-LD)
 * @property {{title:string, desc:string, btnLabel:string}} cta - Related tool CTA banner copy
 * @property {Array<{tag:string, title:string, desc:string, href:string}>} relatedCards - 4 equal 2x2 cards
 */

/**
 * @typedef {Object} GuideEntry
 * @property {string} id - Two-digit identifier ("01".."15")
 * @property {string} slug - URL slug (e.g. "kimchi-premium-guide")
 * @property {GuideCategoryId} category - Primary category key
 * @property {string} publishedAt - ISO date string (YYYY-MM-DD)
 * @property {string} updatedAt - ISO date string (YYYY-MM-DD)
 * @property {number} readMinutes - Estimated reading time in minutes
 * @property {string} heroImage - Root-relative dark WebP path (e.g. "/assets/guides/guide-01-kimchi-premium.webp")
 * @property {string} [heroImageLight] - Root-relative light WebP path (e.g. "/assets/guides/guide-01-kimchi-premium-light.webp")
 * @property {{href:string, badgeKey?:string}} relatedTool - Primary tool link for CTA banner
 * @property {Array<{href:string}>} [relatedLinks] - Optional metadata reference list
 * @property {{ko:GuideLocaleContent, en:GuideLocaleContent, ja:GuideLocaleContent, zh:GuideLocaleContent}} i18n
 */

export const GUIDE_CATEGORIES = {
  indicator: {
    id: 'indicator',
    filterGroup: 'indicator',
    pillClass: 'pill-orange',
    label: {
      ko: '지표·심리',
      en: 'Indicators & Sentiment',
      ja: '指標・心理',
      zh: '指标与情绪',
    },
  },
  strategy: {
    id: 'strategy',
    filterGroup: 'strategy',
    pillClass: 'pill-green',
    label: {
      ko: '단위·전략',
      en: 'Units & Strategy',
      ja: '単位・戦略',
      zh: '单位与策略',
    },
  },
  valuation: {
    id: 'valuation',
    filterGroup: 'valuation_macro',
    pillClass: 'pill-blue',
    label: {
      ko: '밸류에이션',
      en: 'Valuation',
      ja: 'バリュエーション',
      zh: '估值分析',
    },
  },
  macro: {
    id: 'macro',
    filterGroup: 'valuation_macro',
    pillClass: 'pill-blue',
    label: {
      ko: '거시경제',
      en: 'Macroeconomics',
      ja: 'マクロ経済',
      zh: '宏观经济',
    },
  },
  security: {
    id: 'security',
    filterGroup: 'security',
    pillClass: 'pill-gray',
    label: {
      ko: '보안·실전',
      en: 'Security & Practice',
      ja: 'セキュリティ・実践',
      zh: '安全与实务',
    },
  },
};

export const GUIDE_HUB_FILTERS = [
  {
    id: 'all',
    categories: ['indicator', 'strategy', 'valuation', 'macro', 'security'],
    label: { ko: '전체', en: 'All', ja: 'すべて', zh: '全部' },
  },
  {
    id: 'indicator',
    categories: ['indicator'],
    label: { ko: '지표·심리', en: 'Indicators & Sentiment', ja: '指標・心理', zh: '指标与情绪' },
  },
  {
    id: 'strategy',
    categories: ['strategy'],
    label: { ko: '단위·전략', en: 'Units & Strategy', ja: '単位・戦略', zh: '单位与策略' },
  },
  {
    id: 'valuation_macro',
    categories: ['valuation', 'macro'],
    label: { ko: '밸류에이션·거시', en: 'Valuation & Macro', ja: 'バリュエーション・マクロ', zh: '估值与宏观' },
  },
  {
    id: 'security',
    categories: ['security'],
    label: { ko: '보안·실전', en: 'Security & Practice', ja: 'セキュリティ・実践', zh: '安全与实务' },
  },
];

/** @type {GuideEntry[]} */
export const GUIDES = [
  guide01KimchiPremium,
  guide02Satoshi,
  guide03Dca,
  guide04FearGreed,
  guide05MarketCap,
  guide06BitcoinHalving,
  guide07UpbitVsBinance,
  guide08BtcDominance,
  guide09SpotBitcoinEtf,
  guide10OnchainMetrics,
  guide11SelfCustody,
  guide12GlobalSessionsCme,
  guide13MempoolUtxoFees,
  guide14MacroLiquidityM2,
  guide15MddRiskRebalancing,
];
