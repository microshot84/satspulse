    /* SatsPulse Official Guide Interactive Simulator Engine (Ticket 4E-2: 11 Simulators, 4 Languages) */
    (function () {
      const SIM_STATE = {};
      let activeLang = 'ko';

      function simEsc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
      }

      function simClamp(n, min, max) {
        const v = Number(n);
        if (!Number.isFinite(v)) return min;
        return Math.max(min, Math.min(max, v));
      }

      function fmtNum(n, dec) {
        if (!Number.isFinite(n)) return '0';
        return n.toLocaleString('en-US', {
          minimumFractionDigits: dec || 0,
          maximumFractionDigits: dec || 0,
        });
      }

      function fmtSigned(n, dec, suffix) {
        const sign = n > 0 ? '+' : '';
        return sign + fmtNum(n, dec) + (suffix || '');
      }

      function fmtFiatFromUsd(usd, lang, dec) {
        const v = Number(usd) || 0;
        if (lang === 'ko') return '₩' + fmtNum(Math.round(v * 1440), 0);
        if (lang === 'ja') return '¥' + fmtNum(Math.round(v * 155), 0);
        if (lang === 'zh') return 'CN¥' + fmtNum(dec ? v * 7.25 : Math.round(v * 7.25), dec ? 1 : 0);
        return '$' + fmtNum(v, dec || 0);
      }

      function renderGaugeSvg(pct, gradId, ariaLabel, accentHex) {
        const val = simClamp(pct, 0, 100);
        const theta = Math.PI * (1 - val / 100);
        const dotX = (120 + 88 * Math.cos(theta)).toFixed(1);
        const dotY = (112 - 88 * Math.sin(theta)).toFixed(1);
        const tipX = (120 + 66 * Math.cos(theta)).toFixed(1);
        const tipY = (112 - 66 * Math.sin(theta)).toFixed(1);
        const dotFill = accentHex || '#F7931A';
        return '<svg class="gd-gauge-svg gd-sim-gauge-svg" viewBox="0 0 240 130" role="img" aria-label="' + simEsc(ariaLabel) + '">'
          + '<defs><linearGradient id="' + simEsc(gradId) + '" x1="0%" y1="0%" x2="100%" y2="0%">'
          + '<stop offset="0%" stop-color="#EF4444"/>'
          + '<stop offset="25%" stop-color="#F97316"/>'
          + '<stop offset="50%" stop-color="#EAB308"/>'
          + '<stop offset="75%" stop-color="#22C55E"/>'
          + '<stop offset="100%" stop-color="#10B981"/>'
          + '</linearGradient></defs>'
          + '<path d="M 32 112 A 88 88 0 0 1 208 112" fill="none" stroke="var(--border)" stroke-width="18" stroke-linecap="round"/>'
          + '<path d="M 32 112 A 88 88 0 0 1 208 112" fill="none" stroke="url(#' + simEsc(gradId) + ')" stroke-width="14" stroke-linecap="round" opacity="0.92"/>'
          + '<line x1="120" y1="112" x2="' + tipX + '" y2="' + tipY + '" stroke="var(--text)" stroke-width="3" stroke-linecap="round"/>'
          + '<circle cx="120" cy="112" r="6" fill="var(--text)"/>'
          + '<circle cx="' + dotX + '" cy="' + dotY + '" r="7" fill="' + simEsc(dotFill) + '" stroke="var(--bg-card)" stroke-width="2.5"/>'
          + '</svg>';
      }

      const SIM_I18N = {
        'sim-fear-greed': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '공포·탐욕 역발상 분할 진단기',
            sub: '지수 구간에 따른 역발상 분할 적립 배수와 조정 적립액을 즉시 시뮬레이션합니다.',
            lblIndex: '공포·탐욕 지수 (0~100)',
            lblAmount: '월 기준 적립액 (원)',
            curPrefix: '₩',
            curSuffix: '',
            presets: [
              { val: 15, label: '극단적 공포 15' },
              { val: 35, label: '공포 35' },
              { val: 50, label: '중립 50' },
              { val: 70, label: '탐욕 70' },
              { val: 88, label: '극단적 탐욕 88' },
            ],
            kpiZone: '심리 구간',
            kpiMult: '역발상 분할 배수',
            kpiAdj: '조정 월 적립액',
            zones: [
              { max: 24, name: '극단적 공포', tone: 'pill-red', mult: 1.5, action: '1.5x 분할 확대', note: '투매·비관론 극대화 구간입니다. 단발 몰빵 대신 3~5회 분할로 기준 적립액의 1.5배를 점진 배분하는 역발상 전략을 검토할 수 있습니다.' },
              { max: 44, name: '공포', tone: 'pill-orange', mult: 1.25, action: '1.25x 분할 우대', note: '보수적 관망세가 우세한 구간입니다. 정기 DCA에 25% 여유분을 더해 평균매수단가를 완만히 낮추는 전략이 유효합니다.' },
              { max: 54, name: '중립', tone: 'pill-blue', mult: 1.0, action: '1.0x 정액 유지', note: '시장 심리가 균형 상태입니다. 감정 개입 없이 사전에 정한 기준 적립액(1.0x)을 기계적으로 유지하는 구간입니다.' },
              { max: 74, name: '탐욕', tone: 'pill-green', mult: 0.75, action: '0.75x 속도 조절', note: '낙관론과 추격 매수가 늘어나는 구간입니다. 적립 비중을 0.75배로 낮추고 잔여 현금은 조정 대기 자금으로 유보하세요.' },
              { max: 100, name: '극단적 탐욕', tone: 'pill-red', mult: 0.5, action: '0.5x · 분할 리밸런싱 점검', note: '단기 과열 및 FOMO 경계 구간입니다. 신규 적립을 0.5배로 축소하고 목표 비중 초과분의 분할 리밸런싱을 점검하세요.' },
            ],
            disc: '※ 교육용 시뮬레이션이며 특정 매매 지시가 아닙니다.',
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'Fear & Greed Contrarian DCA Planner',
            sub: 'Simulate contrarian DCA multipliers and adjusted monthly allocations across sentiment regimes.',
            lblIndex: 'Fear & Greed Index (0–100)',
            lblAmount: 'Base Monthly Allocation ($)',
            curPrefix: '$',
            curSuffix: '',
            presets: [
              { val: 15, label: 'Extreme Fear 15' },
              { val: 35, label: 'Fear 35' },
              { val: 50, label: 'Neutral 50' },
              { val: 70, label: 'Greed 70' },
              { val: 88, label: 'Extreme Greed 88' },
            ],
            kpiZone: 'Sentiment Zone',
            kpiMult: 'Contrarian Multiplier',
            kpiAdj: 'Adjusted Monthly DCA',
            zones: [
              { max: 24, name: 'Extreme Fear', tone: 'pill-red', mult: 1.5, action: '1.5x Staged Scale-Up', note: 'Peak pessimism regime. Instead of lump-sum catching, splitting 1.5x of base allocation across 3–5 tranches helps manage falling-knife risk.' },
              { max: 44, name: 'Fear', tone: 'pill-orange', mult: 1.25, action: '1.25x Moderate Tilt', note: 'Cautious sentiment prevails. Adding +25% to scheduled DCA gradually improves long-term average cost.' },
              { max: 54, name: 'Neutral', tone: 'pill-blue', mult: 1.0, action: '1.0x Baseline DCA', note: 'Balanced sentiment regime. Maintain your systematic 1.0x baseline schedule without discretionary tilt.' },
              { max: 74, name: 'Greed', tone: 'pill-green', mult: 0.75, action: '0.75x Pace Control', note: 'Momentum chasing rises. Dialing DCA back to 0.75x preserves dry powder for inevitable volatility pullbacks.' },
              { max: 100, name: 'Extreme Greed', tone: 'pill-red', mult: 0.5, action: '0.5x · Rebalance Check', note: 'Overheated FOMO zone. Trim new buys to 0.5x and review target-weight rebalancing if BTC exceeds your cap.' },
            ],
            disc: 'Educational simulation only; not investment advice.',
          },
          ja: {
            badge: '公式シミュレーター',
            title: '恐怖・強欲 逆張り積立診断機',
            sub: 'センチメント指数に応じた逆張り積立倍率と調整後の月次積立額を即座に試算します。',
            lblIndex: '恐怖・強欲指数 (0〜100)',
            lblAmount: '基準の月次積立額 (円)',
            curPrefix: '¥',
            curSuffix: '',
            presets: [
              { val: 15, label: '極度の恐怖 15' },
              { val: 35, label: '恐怖 35' },
              { val: 50, label: '中立 50' },
              { val: 70, label: '強欲 70' },
              { val: 88, label: '極度の強欲 88' },
            ],
            kpiZone: '心理ゾーン',
            kpiMult: '逆張り積立倍率',
            kpiAdj: '調整後 月次積立額',
            zones: [
              { max: 24, name: '極度の恐怖', tone: 'pill-red', mult: 1.5, action: '1.5x 分割拡大', note: '悲観が極まる局面です。一括購入を避け、基準額の1.5倍を3〜5回に分けて段階的に配分する逆張り設計が有効です。' },
              { max: 44, name: '恐怖', tone: 'pill-orange', mult: 1.25, action: '1.25x 緩やか増額', note: '慎重姿勢が優勢な局面です。ドルコスト平均法 (DCA) に25%上乗せすることで平均取得単価を抑えやすくなります。' },
              { max: 54, name: '中立', tone: 'pill-blue', mult: 1.0, action: '1.0x 基準維持', note: '市場心理が均衡しています。感情を排し、事前の基準額（1.0x）を淡々と継続する局面です。' },
              { max: 74, name: '強欲', tone: 'pill-green', mult: 0.75, action: '0.75x ペース抑制', note: '楽観と追随買いが増える局面です。積立を0.75倍に抑え、余剰資金を押し目待機枠として温存します。' },
              { max: 100, name: '極度の強欲', tone: 'pill-red', mult: 0.5, action: '0.5x・リバランス点検', note: '過熱とFOMO警戒ゾーンです。新規積立を0.5倍に縮小し、目標比率を超えた分の分割リバランスを点検しましょう。' },
            ],
            disc: '※教育目的の試算であり、売買推奨ではありません。',
          },
          zh: {
            badge: '官方模拟器',
            title: '恐惧与贪婪逆向定投诊断器',
            sub: '根据市场情绪指数实时测算逆向分批定投倍数与调整后的月度定投金额。',
            lblIndex: '恐惧与贪婪指数 (0–100)',
            lblAmount: '基准月定投额 (CN¥)',
            curPrefix: 'CN¥',
            curSuffix: '',
            presets: [
              { val: 15, label: '极度恐惧 15' },
              { val: 35, label: '恐惧 35' },
              { val: 50, label: '中性 50' },
              { val: 70, label: '贪婪 70' },
              { val: 88, label: '极度贪婪 88' },
            ],
            kpiZone: '情绪区间',
            kpiMult: '逆向定投倍数',
            kpiAdj: '调整后月定投额',
            zones: [
              { max: 24, name: '极度恐惧', tone: 'pill-red', mult: 1.5, action: '1.5x 分批放大', note: '市场处于极度悲观区。避免单笔抄底，可将基准额的 1.5 倍拆分为 3–5 笔逐步分摊。' },
              { max: 44, name: '恐惧', tone: 'pill-orange', mult: 1.25, action: '1.25x 适度加码', note: '谨慎观望占主导。在常规定投基础上增加 25%，有助于平滑长期持仓成本。' },
              { max: 54, name: '中性', tone: 'pill-blue', mult: 1.0, action: '1.0x 基准执行', note: '多空情绪均衡。按既定纪律保持 1.0 倍基准定投，无需额外情绪干预。' },
              { max: 74, name: '贪婪', tone: 'pill-green', mult: 0.75, action: '0.75x 控速蓄水', note: '追涨情绪升温。将定投降至 0.75 倍，把剩余预算留作回调缓冲现金。' },
              { max: 100, name: '极度贪婪', tone: 'pill-red', mult: 0.5, action: '0.5x · 核查再平衡', note: '短期过热与 FOMO 警戒区。将新增定投压缩至 0.5 倍，并核查超配仓位的分批再平衡。' },
            ],
            disc: '※ 仅供教育演示，不构成任何投资建议。',
          },
        },

        'sim-halving': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '반감기 공급 충격 & 연간 발행 인플레이션 시뮬레이터',
            sub: '반감기 시대별 블록 보상·일일 채굴 규모·연간 인플레이션율(vs 금 ~1.7%)을 비교합니다.',
            lblEpoch: '반감기 시대 선택',
            lblPrice: 'BTC 시세 가정 (USD)',
            epochs: [
              { id: 1, label: '1차 2012', reward: 25, circ: 10500000, minedPct: 50.0, block: '210,000' },
              { id: 2, label: '2차 2016', reward: 12.5, circ: 15750000, minedPct: 75.0, block: '420,000' },
              { id: 3, label: '3차 2020', reward: 6.25, circ: 18375000, minedPct: 87.5, block: '630,000' },
              { id: 4, label: '4차 2024(현재)', reward: 3.125, circ: 19850000, minedPct: 94.5, block: '840,000' },
              { id: 5, label: '5차 2028', reward: 1.5625, circ: 20343750, minedPct: 96.9, block: '1,050,000' },
            ],
            kpiReward: '블록 보상',
            kpiDailyBtc: '일일 신규 채굴량',
            kpiDailyUsd: '일일 신규 공급(USD)',
            kpiMined: '누적 채굴 비중',
            barTitle: '연간 공급 인플레이션율 비교 (BTC vs 금)',
            barBtc: '비트코인 연간 발행률',
            barGold: '금(Gold) 연간 채굴 증가율',
            belowGold: '금(~1.7%)보다 낮은 초저인플레이션 구간',
            aboveGold: '금(~1.7%)보다 높은 초기 발행 구간',
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'Halving Supply Shock & Annual Issuance Simulator',
            sub: 'Compare block subsidy, daily mined USD supply, and annual issuance rate vs. Gold (~1.7%) across epochs.',
            lblEpoch: 'Select Halving Epoch',
            lblPrice: 'Assumed BTC Price (USD)',
            epochs: [
              { id: 1, label: '1st · 2012', reward: 25, circ: 10500000, minedPct: 50.0, block: '210,000' },
              { id: 2, label: '2nd · 2016', reward: 12.5, circ: 15750000, minedPct: 75.0, block: '420,000' },
              { id: 3, label: '3rd · 2020', reward: 6.25, circ: 18375000, minedPct: 87.5, block: '630,000' },
              { id: 4, label: '4th · 2024 (Now)', reward: 3.125, circ: 19850000, minedPct: 94.5, block: '840,000' },
              { id: 5, label: '5th · 2028', reward: 1.5625, circ: 20343750, minedPct: 96.9, block: '1,050,000' },
            ],
            kpiReward: 'Block Subsidy',
            kpiDailyBtc: 'Daily Mined BTC',
            kpiDailyUsd: 'Daily New Supply (USD)',
            kpiMined: 'Cumulative Mined %',
            barTitle: 'Annual Supply Inflation (BTC vs. Gold)',
            barBtc: 'Bitcoin Annual Issuance',
            barGold: 'Gold Annual Mining Growth',
            belowGold: 'Lower issuance than Gold (~1.7%)',
            aboveGold: 'Higher early-epoch issuance than Gold (~1.7%)',
          },
          ja: {
            badge: '公式シミュレーター',
            title: '半減期・供給ショック＆年率インフレ試算機',
            sub: '半減期エポック別のブロック報酬・日次新規採掘額・年率発行率（金 約1.7%比）を比較します。',
            lblEpoch: '半減期エポック選択',
            lblPrice: 'BTC価格の前提 (USD)',
            epochs: [
              { id: 1, label: '第1次 2012', reward: 25, circ: 10500000, minedPct: 50.0, block: '210,000' },
              { id: 2, label: '第2次 2016', reward: 12.5, circ: 15750000, minedPct: 75.0, block: '420,000' },
              { id: 3, label: '第3次 2020', reward: 6.25, circ: 18375000, minedPct: 87.5, block: '630,000' },
              { id: 4, label: '第4次 2024(現在)', reward: 3.125, circ: 19850000, minedPct: 94.5, block: '840,000' },
              { id: 5, label: '第5次 2028', reward: 1.5625, circ: 20343750, minedPct: 96.9, block: '1,050,000' },
            ],
            kpiReward: 'ブロック報酬',
            kpiDailyBtc: '日次新規採掘量',
            kpiDailyUsd: '日次新規供給額(USD)',
            kpiMined: '累計採掘比率',
            barTitle: '年率供給インフレ率比較 (BTC vs 金)',
            barBtc: 'ビットコイン年率発行率',
            barGold: '金(Gold) 年率採掘増加率',
            belowGold: '金（約1.7%）を下回る超低インフレ領域',
            aboveGold: '金（約1.7%）を上回る初期発行領域',
          },
          zh: {
            badge: '官方模拟器',
            title: '减半供应冲击与年化发行通胀模拟器',
            sub: '对比各减半周期的区块补贴、每日新增挖矿规模及年化通胀率（对标黄金约 1.7%）。',
            lblEpoch: '选择减半周期',
            lblPrice: '假设 BTC 价格 (USD)',
            epochs: [
              { id: 1, label: '第1次 2012', reward: 25, circ: 10500000, minedPct: 50.0, block: '210,000' },
              { id: 2, label: '第2次 2016', reward: 12.5, circ: 15750000, minedPct: 75.0, block: '420,000' },
              { id: 3, label: '第3次 2020', reward: 6.25, circ: 18375000, minedPct: 87.5, block: '630,000' },
              { id: 4, label: '第4次 2024(当前)', reward: 3.125, circ: 19850000, minedPct: 94.5, block: '840,000' },
              { id: 5, label: '第5次 2028', reward: 1.5625, circ: 20343750, minedPct: 96.9, block: '1,050,000' },
            ],
            kpiReward: '区块奖励',
            kpiDailyBtc: '每日新增挖矿',
            kpiDailyUsd: '日新增供应额(USD)',
            kpiMined: '累计已挖比例',
            barTitle: '年化供应通胀率对比 (BTC vs 黄金)',
            barBtc: '比特币年化发行率',
            barGold: '黄金年化开采增速',
            belowGold: '低于黄金（约 1.7%）的超低通胀阶段',
            aboveGold: '高于黄金（约 1.7%）的早期发行阶段',
          },
        },

        'sim-exchange-cost': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '업비트 vs 바이낸스 실질 매수 단가·괴리 계산기',
            sub: '글로벌 시세·환율·김치프리미엄·매수 금액에 따른 수수료·슬리피지 반영 실질 단가와 확보 Sats 차이를 계산합니다.',
            lblGlobal: '글로벌 BTC 시세 (USD)',
            lblFx: '원·달러 환율 (USD/KRW)',
            lblKimp: '김치프리미엄 (%)',
            lblAmt: '매수 금액 (원화)',
            kpiUpbit: '업비트 실질 단가 (수수료 0.05%+슬리피지)',
            kpiGlobal: '글로벌 환산 단가 (수수료 0.10%)',
            kpiSpread: '실질 단가 괴리 (원화 차액)',
            kpiSats: '확보 Sats 차이',
            stratNeg: '역프리미엄 구간: 업비트 원화 지정가 매수가 글로벌 환산 대비 유리합니다. 단발 시장가보다 호가창 분할 지정가로 슬리피지를 최소화하세요.',
            stratNorm: '정상 괴리 구간(0~+4%): 환전·송금 비용 대비 업비트 지정가 분할 매수가 실용적입니다. 대액 주문은 3~5회 분할 체결을 권장합니다.',
            stratHigh: '과열 괴리 구간(+4% 초과): 업비트 실질 단가가 글로벌 대비 크게 높습니다. 원화 추격 매수를 자제하고 프리미엄 축소 대기 또는 분할 분산 전략을 검토하세요.',
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'Upbit vs. Binance Effective Cost & Spread Calculator',
            sub: 'Compare Upbit effective fill price (0.05% fee + orderbook slippage) against Binance FX-converted cost (0.10% fee) and Sats difference.',
            lblGlobal: 'Global BTC Price (USD)',
            lblFx: 'USD/KRW Exchange Rate',
            lblKimp: 'Kimchi Premium (%)',
            lblAmt: 'Order Size (KRW)',
            kpiUpbit: 'Upbit Effective Price (0.05% + Slippage)',
            kpiGlobal: 'Global FX-Converted Price (0.10% Fee)',
            kpiSpread: 'Effective Spread (KRW Diff)',
            kpiSats: 'Sats Difference',
            stratNeg: 'Negative premium zone: Upbit KRW limit orders yield more Sats per KRW than global FX conversion. Split limit orders to minimize slippage.',
            stratNorm: 'Normal band (0% to +4%): Upbit limit fills are typically practical once FX/transfer friction is included. Split larger tickets into 3–5 tranches.',
            stratHigh: 'Overheated spread (>+4%): Effective KRW unit cost is materially above global benchmarks. Avoid market chasing and consider waiting for spread mean-reversion.',
          },
          ja: {
            badge: '公式シミュレーター',
            title: 'Upbit vs Binance 実質取得単価・乖離計算機',
            sub: 'グローバル価格・為替・キムチプレミアム・注文額から手数料とスリッページ込みの実質単価と獲得Sats差を試算します。',
            lblGlobal: 'グローバルBTC価格 (USD)',
            lblFx: 'USD/KRW 為替レート',
            lblKimp: 'キムチプレミアム (%)',
            lblAmt: '購入金額 (KRW)',
            kpiUpbit: 'Upbit実質単価 (0.05%+スリッページ)',
            kpiGlobal: 'グローバル換算単価 (手数料0.10%)',
            kpiSpread: '実質単価乖離 (KRW差額)',
            kpiSats: '獲得Sats差',
            stratNeg: '逆プレミアム圏：UpbitのKRW指値注文の方がグローバル換算より多くのSatsを確保できます。分割指値でスリッページを抑えましょう。',
            stratNorm: '通常圏（0〜+4%）：送金・両替コストを考慮するとUpbitの分割指値が実用的です。大口は3〜5回に分けて約定させるのが有効です。',
            stratHigh: '過熱圏（+4%超）：KRW実質単価がグローバル比で大きく割高です。成行追随を避け、乖離縮小の待機や分散執行を検討してください。',
          },
          zh: {
            badge: '官方模拟器',
            title: 'Upbit vs Binance 实际买入单价与价差计算器',
            sub: '综合全球市价、汇率、泡菜溢价与买入金额，测算含手续费与滑点的实际成交单价及到手 Sats 差额。',
            lblGlobal: '全球 BTC 价格 (USD)',
            lblFx: '美元/韩元汇率 (USD/KRW)',
            lblKimp: '泡菜溢价 (%)',
            lblAmt: '买入金额 (韩元 KRW)',
            kpiUpbit: 'Upbit 实际单价 (0.05%+滑点)',
            kpiGlobal: '全球折算单价 (0.10%手续费)',
            kpiSpread: '实际单价偏离 (韩元差额)',
            kpiSats: '到手 Sats 差额',
            stratNeg: '负溢价区间：Upbit 韩元限价买入较全球折算更具成本优势，建议分批挂单以压缩滑点。',
            stratNorm: '常规区间（0% 至 +4%）：计入换汇与跨境成本后，Upbit 分批限价成交具有较高实用性，大额订单建议拆分 3–5 笔。',
            stratHigh: '过热区间（超过 +4%）：韩元实际单价显著高于全球基准，宜避免市价追高，关注溢价收敛或分散执行。',
          },
        },

        'sim-btc-dominance': {
          ko: {
            badge: '공식 시뮬레이터',
            title: 'BTC.D 자금 순환 국면 시뮬레이터',
            sub: 'BTC 가격 추세·도미넌스·스테이블코인(8.5%) 보정 여부에 따른 크립토 자금 로테이션 국면을 진단합니다.',
            lblTrend: 'BTC 가격 추세',
            trendUp: '상승 추세',
            trendDown: '하락·조정',
            lblBtcd: '비트코인 도미넌스 BTC.D (%)',
            lblStable: '스테이블코인(8.5%) 시총 보정',
            stableOn: '보정 적용 (실질 점유율)',
            stableOff: '원시 BTC.D 기준',
            kpiEff: '실질 BTC 점유율',
            kpiPhase: '로테이션 진단 국면',
            barTitle: '전체 크립토 시가총액 구성 비중 (100%)',
            segBtc: '비트코인 (BTC)',
            segAlt: '알트코인 (Alts)',
            segStable: '스테이블코인',
            phases: {
              btcDom: { name: '1국면 · BTC 독주', tone: 'pill-orange', desc: 'BTC 상승과 높은 도미넌스가 결합된 기관·현물 주도 장세입니다. 알트 추격보다 BTC 중심 비중 유지가 안정적입니다.' },
              largeAlt: { name: '2국면 · 대형 알트 확산', tone: 'pill-blue', desc: 'BTC가 견조한 가운데 도미넌스가 완만히 하락하며 대형 알트(ETH·SOL 등)로 자금이 확산되는 순환 구간입니다.' },
              altHeat: { name: '3국면 · 알트 과열 경계', tone: 'pill-red', desc: '도미넌스가 낮아지며 중소형 알트로 투기 자금이 과도하게 쏠린 구간입니다. 변동성 확대와 수익 보호 리밸런싱을 점검하세요.' },
              riskOff: { name: '4국면 · 리스크오프 회귀', tone: 'pill-gray', desc: '하락·조정장에서 알트 자금이 BTC와 스테이블코인으로 대피하며 BTC.D가 방어적으로 상승하는 위험 회피 구간입니다.' },
              capitulation: { name: '조정·분산 약세 구간', tone: 'pill-red', desc: 'BTC 하락과 함께 도미넌스까지 밀리는 약세·혼조 구간입니다. 현금·스테이블 비중과 리스크 한도를 보수적으로 관리하세요.' },
            },
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'BTC.D Capital Rotation Phase Simulator',
            sub: 'Diagnose crypto capital rotation regimes using BTC price trend, BTC.D slider, and 8.5% stablecoin dilution adjustment.',
            lblTrend: 'BTC Price Trend',
            trendUp: 'Uptrend',
            trendDown: 'Pullback / Downtrend',
            lblBtcd: 'Bitcoin Dominance BTC.D (%)',
            lblStable: 'Stablecoin (8.5%) Cap Adjustment',
            stableOn: 'Adjusted (Ex-Stables)',
            stableOff: 'Raw BTC.D',
            kpiEff: 'Effective BTC Share',
            kpiPhase: 'Rotation Regime',
            barTitle: 'Total Crypto Market Cap Composition (100%)',
            segBtc: 'Bitcoin (BTC)',
            segAlt: 'Altcoins',
            segStable: 'Stablecoins',
            phases: {
              btcDom: { name: 'Phase 1 · BTC Leadership', tone: 'pill-orange', desc: 'Rising BTC alongside high dominance signals spot/institutional leadership. Core BTC weight typically outperforms alt chasing.' },
              largeAlt: { name: 'Phase 2 · Large-Cap Alt Rotation', tone: 'pill-blue', desc: 'Steady BTC with easing dominance indicates capital rotating into liquid large-cap altcoins.' },
              altHeat: { name: 'Phase 3 · Altcoin Overheating', tone: 'pill-red', desc: 'Depressed dominance reflects speculative small-cap crowding. Review volatility limits and profit-taking rebalancing.' },
              riskOff: { name: 'Phase 4 · Risk-Off Flight to BTC', tone: 'pill-gray', desc: 'During drawdowns, capital exits alts into BTC and stablecoins, pushing dominance defensively higher.' },
              capitulation: { name: 'Drawdown / Broad De-Risking', tone: 'pill-red', desc: 'Both BTC price and dominance are soft. Maintain conservative cash/stablecoin buffers and strict risk sizing.' },
            },
          },
          ja: {
            badge: '公式シミュレーター',
            title: 'BTC.D 資金循環フェーズ・シミュレーター',
            sub: 'BTC価格トレンド・BTC.D・ステーブルコイン（8.5%）補正の有無から暗号資産の資金循環局面を診断します。',
            lblTrend: 'BTC価格トレンド',
            trendUp: '上昇トレンド',
            trendDown: '下落・調整',
            lblBtcd: 'ビットコイン・ドミナンス BTC.D (%)',
            lblStable: 'ステーブルコイン(8.5%)時価総額補正',
            stableOn: '補正あり（実質占有率）',
            stableOff: '生データBTC.D基準',
            kpiEff: '実質BTC占有率',
            kpiPhase: '資金循環フェーズ',
            barTitle: '暗号資産全体の時価総額構成 (100%)',
            segBtc: 'ビットコイン (BTC)',
            segAlt: 'アルトコイン',
            segStable: 'ステーブルコイン',
            phases: {
              btcDom: { name: '第1局面・BTC独走', tone: 'pill-orange', desc: 'BTC上昇と高ドミナンスが重なる現物・機関主導相場です。アルト追随よりBTC中核配分が安定しやすい局面です。' },
              largeAlt: { name: '第2局面・大型アルト拡散', tone: 'pill-blue', desc: 'BTCが堅調なままドミナンスが緩やかに低下し、大型アルトへ資金が広がるローテーション局面です。' },
              altHeat: { name: '第3局面・アルト過熱警戒', tone: 'pill-red', desc: 'ドミナンス低下と中小型アルトへの投機集中が目立つ局面です。変動性拡大に備えたリバランスを点検しましょう。' },
              riskOff: { name: '第4局面・リスクオフ回帰', tone: 'pill-gray', desc: '調整局面でアルト資金がBTCとステーブルコインへ退避し、BTC.Dが防衛的に上昇する局面です。' },
              capitulation: { name: '調整・広範リスク縮小', tone: 'pill-red', desc: 'BTC価格とドミナンスがともに軟調な局面です。現金・ステーブル比率を保守的に管理しましょう。' },
            },
          },
          zh: {
            badge: '官方模拟器',
            title: 'BTC.D 资金轮动阶段模拟器',
            sub: '结合 BTC 价格趋势、市占率滑块与稳定币（8.5%）市值剔除开关，诊断加密资金轮动阶段。',
            lblTrend: 'BTC 价格趋势',
            trendUp: '上升趋势',
            trendDown: '回调 / 下跌',
            lblBtcd: '比特币市占率 BTC.D (%)',
            lblStable: '稳定币 (8.5%) 市值校正',
            stableOn: '剔除稳定币（真实占比）',
            stableOff: '原始 BTC.D 口径',
            kpiEff: '真实 BTC 占比',
            kpiPhase: '资金轮动诊断',
            barTitle: '加密总市值构成比例 (100%)',
            segBtc: '比特币 (BTC)',
            segAlt: '山寨币 (Alts)',
            segStable: '稳定币',
            phases: {
              btcDom: { name: '阶段1 · BTC 领涨主导', tone: 'pill-orange', desc: 'BTC 上涨叠加高市占率，属于现货与机构主导行情，核心仓位聚焦 BTC 通常更具稳健性。' },
              largeAlt: { name: '阶段2 · 大市值山寨扩散', tone: 'pill-blue', desc: 'BTC 走势稳健而市占率缓步回落，资金正有序轮动至主流大市值山寨币。' },
              altHeat: { name: '阶段3 · 山寨过热警戒', tone: 'pill-red', desc: '市占率偏低且投机资金高度拥挤于中小山寨，需防范剧烈波动并核查止盈再平衡。' },
              riskOff: { name: '阶段4 · 避险回流 BTC', tone: 'pill-gray', desc: '回调期资金从山寨撤离并回流 BTC 与稳定币，推动 BTC.D 呈现防御性走高。' },
              capitulation: { name: '弱势调整与去风险期', tone: 'pill-red', desc: 'BTC 价格与市占率同步走弱，宜保守控制仓位并保留充足现金/稳定币缓冲。' },
            },
          },
        },

        'sim-etf-flows': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '미국 현물 ETF 기관 수급 흡수 배수 시뮬레이터',
            sub: '일일 ETF 순유입·BTC 시세·CME 베이시스 트레이드 헤지 비중을 반영해 일일 신규 채굴량(450 BTC) 대비 실질 흡수 배수를 산출합니다.',
            lblFlow: '일일 현물 ETF 순유입 (USD 백만)',
            lblPrice: 'BTC 시세 가정 (USD)',
            lblBasis: '베이시스 트레이드(CME 숏 헤지) 비중 (%)',
            kpiNominal: '명목 유입 BTC',
            kpiNet: '실질 방향성 순매수',
            kpiMult: '일일 채굴(450 BTC) 흡수 배수',
            barTitle: '유입 자금 내 방향성 수요 vs 헤지 비중 (100%)',
            segDir: '방향성 현물 수요',
            segHedge: '베이시스 헤지(중립)',
            noteStrong: '강한 공급 흡수 구간: 실질 방향성 순매수만으로도 일일 신규 채굴량(450 BTC)의 여러 배를 흡수하여 유통 물량 압박이 커집니다.',
            noteMild: '완만한 순유입 구간: 일일 채굴 물량을 상회하는 기관 수요가 유입 중입니다. 5일·20일 이동 누적 추세와 함께 확인하세요.',
            noteFlat: '중립·소폭 수급 구간: 신규 채굴량 대비 흡수력이 제한적이므로 거시 금리·온체인 현물 수급을 병행 점검해야 합니다.',
            noteOut: '순유출 구간: ETF 환매 물량이 시장에 추가 공급으로 작용합니다. 단기 변동성에 유의하고 다일간 누적 유출 지속 여부를 확인하세요.',
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'US Spot Bitcoin ETF Supply Absorption Simulator',
            sub: 'Calculate real directional BTC demand and absorption multiple vs. 450 BTC/day issuance after deducting CME basis-trade hedge share.',
            lblFlow: 'Daily Spot ETF Net Flow ($M)',
            lblPrice: 'Assumed BTC Price (USD)',
            lblBasis: 'CME Basis-Trade Hedge Share (%)',
            kpiNominal: 'Nominal Flow (BTC)',
            kpiNet: 'Directional Net Demand',
            kpiMult: 'vs. 450 BTC Daily Issuance',
            barTitle: 'Directional Spot Demand vs. Hedge Share (100%)',
            segDir: 'Directional Demand',
            segHedge: 'Basis-Trade Hedge',
            noteStrong: 'Strong supply absorption: directional demand alone absorbs multiple times the 450 BTC daily issuance, tightening liquid float.',
            noteMild: 'Healthy net inflow: institutional demand exceeds daily mining output. Confirm persistence via 5-day and 20-day rolling sums.',
            noteFlat: 'Balanced flow: ETF absorption is modest relative to issuance; cross-check macro liquidity and native spot orderbooks.',
            noteOut: 'Net outflow regime: ETF redemptions add incremental sell pressure. Monitor multi-day cumulative flow persistence rather than single-day prints.',
          },
          ja: {
            badge: '公式シミュレーター',
            title: '米国現物ビットコインETF 機関需給・吸収倍率シミュレーター',
            sub: '日次ETF純流入・BTC価格・CMEベーシス取引ヘッジ比率から、日次新規採掘量（450 BTC）に対する実質吸収倍率を算出します。',
            lblFlow: '日次現物ビットコインETF純流入 (百万USD)',
            lblPrice: 'BTC価格の前提 (USD)',
            lblBasis: 'ベーシス取引(CMEショート)比率 (%)',
            kpiNominal: '名目流入BTC',
            kpiNet: '実質方向性純買い',
            kpiMult: '日次採掘(450 BTC)吸収倍率',
            barTitle: '流入資金の方向性需要 vs ヘッジ比率 (100%)',
            segDir: '方向性現物需要',
            segHedge: 'ベーシスヘッジ(中立)',
            noteStrong: '強い供給吸収局面：実質方向性需要のみで日次新規採掘量（450 BTC）の数倍を吸収し、需給が引き締まります。',
            noteMild: '堅調な純流入局面：日次採掘量を上回る機関需要が流入しています。5日・20日累積トレンドと併せて確認しましょう。',
            noteFlat: '中立・小幅需給：新規発行に対する吸収力は限定的です。マクロ金利や現物板の需給を並行確認してください。',
            noteOut: '純流出局面：ETF償還が市場の追加供給圧力となります。単日数値より数日間の連続流出有無を確認しましょう。',
          },
          zh: {
            badge: '官方模拟器',
            title: '美国比特币现货ETF机构吸收倍数模拟器',
            sub: '结合日净流入、BTC 价格与 CME 基差套利对冲占比，测算相对日新增挖矿量（450 BTC）的真实方向性吸收倍数。',
            lblFlow: '日比特币现货ETF净流入 (百万美元)',
            lblPrice: '假设 BTC 价格 (USD)',
            lblBasis: 'CME 基差对冲占比 (%)',
            kpiNominal: '名义流入 BTC',
            kpiNet: '真实方向性净买盘',
            kpiMult: '日产(450 BTC)吸收倍数',
            barTitle: '流入资金中方向性需求 vs 对冲占比 (100%)',
            segDir: '方向性现货需求',
            segHedge: '基差套利对冲',
            noteStrong: '强力吸筹区间：仅真实方向性买盘即可吸收日新增挖矿（450 BTC）的数倍供应，显著收紧流通筹码。',
            noteMild: '温和净流入区间：机构买盘高于日挖矿产出，建议结合 5 日及 20 日滚动累计流向验证持续性。',
            noteFlat: '中性偏平区间：ETF 吸收力度有限，需同步观察宏观流动性与加密原生现货盘口。',
            noteOut: '净流出区间：ETF 赎回带来额外抛压，应重点跟踪多日连续流出态势而非单日波动。',
          },
        },

        'sim-onchain-mvrv': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '온체인 MVRV · NUPL · 거래소 유출입 시뮬레이터',
            sub: '현물 시세와 실현 가격(Realized Price), 30일 거래소 순유출입 및 ETF 수탁 지갑 보정을 결합해 밸류에이션 국면을 판독합니다.',
            lblSpot: '현물 BTC 시세 (USD)',
            lblRealized: '실현 가격 Realized Price (USD)',
            lblNetflow: '30일 거래소 순유출입 (BTC)',
            lblFilter: 'ETF 수탁 지갑 이동 보정 (ETF Custody Filter)',
            filterOn: '보정 ON (수탁 이동 35% 노이즈 제외)',
            filterOff: '원시 거래소 유출입 기준',
            kpiMvrv: 'MVRV 배수',
            kpiNupl: 'NUPL (미실현 순손익률)',
            kpiFlow: '보정 거래소 순유출입',
            kpiZone: '온체인 심리 국면',
            barTitle: '시가총액 구성: 실현 가치(원가) vs 미실현 평가손익 (100%)',
            segReal: '실현 가치 (Realized Cap)',
            segProfit: '미실현 평가이익',
            segLoss: '미실현 평가손실 구간',
            zones: [
              { max: 1.0, name: '항복·저평가 (MVRV < 1.0)', tone: 'pill-green', desc: '시장 평균 매수단가(실현 가격) 이하 구간입니다. 역사적 장기 축적 존에 해당하나 변동성 지속에 대비한 분할 접근이 필요합니다.' },
              { max: 1.8, name: '회복·축적 (1.0 ~ 1.8)', tone: 'pill-blue', desc: '건전한 초기 상승 및 매집 구간입니다. 거래소 순유출이 동반되면 장기 보유자 축적 신호로 해석할 수 있습니다.' },
              { max: 2.6, name: '확장·낙관 (1.8 ~ 2.6)', tone: 'pill-orange', desc: '중기 강세 확장 구간입니다. 수익 실현 매물과 신규 유입이 교차하므로 추격 레버리지를 경계하세요.' },
              { max: 3.5, name: '과열·도취 (2.6 ~ 3.5)', tone: 'pill-red', desc: '미실현 이익 비중이 높아져 장기 보유자 차익 실현 압력이 커지는 구간입니다. 단계적 리밸런싱 점검이 유리합니다.' },
              { max: 99, name: '극단적 과열 (MVRV > 3.5)', tone: 'pill-red', desc: '역사적 사이클 고점 경고 구간입니다. 거래소 순유입 급증 여부와 함께 리스크 한도를 엄격히 점검하세요.' },
            ],
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'On-Chain MVRV · NUPL · Exchange Flow Simulator',
            sub: 'Combine Spot Price, Realized Price, 30-day exchange netflow, and ETF Custody Filter to inspect Bitcoin valuation regimes.',
            lblSpot: 'Spot BTC Price (USD)',
            lblRealized: 'Realized Price (USD)',
            lblNetflow: '30-Day Exchange Netflow (BTC)',
            lblFilter: 'ETF Custody Filter (Wallet Reshuffle Adj.)',
            filterOn: 'Filter ON (Removes ~35% Custody Noise)',
            filterOff: 'Raw Exchange Netflow',
            kpiMvrv: 'MVRV Ratio',
            kpiNupl: 'NUPL (%)',
            kpiFlow: 'Adjusted 30d Netflow',
            kpiZone: 'On-Chain Regime',
            barTitle: 'Market Cap Breakdown: Realized Value vs. Unrealized P/L (100%)',
            segReal: 'Realized Cap (Cost Basis)',
            segProfit: 'Unrealized Profit',
            segLoss: 'Underwater (Realized > Spot)',
            zones: [
              { max: 1.0, name: 'Capitulation / Deep Value (<1.0)', tone: 'pill-green', desc: 'Spot trades below aggregate cost basis. Historically aligns with deep value accumulation, though volatility remains elevated.' },
              { max: 1.8, name: 'Recovery / Accumulation (1.0–1.8)', tone: 'pill-blue', desc: 'Constructive early-cycle expansion. Persistent exchange outflows reinforce long-term holder conviction.' },
              { max: 2.6, name: 'Expansion / Optimism (1.8–2.6)', tone: 'pill-orange', desc: 'Mid-cycle bull expansion where fresh demand balances profit-taking. Avoid excessive leverage.' },
              { max: 3.5, name: 'Overheated / Euphoria (2.6–3.5)', tone: 'pill-red', desc: 'High unrealized profits increase long-term holder distribution risk. Review staged rebalancing rules.' },
              { max: 99, name: 'Extreme Overheat (>3.5)', tone: 'pill-red', desc: 'Historical cycle-top alert zone. Watch closely for spiking exchange inflows and enforce strict risk caps.' },
            ],
          },
          ja: {
            badge: '公式シミュレーター',
            title: 'オンチェーン MVRV・NUPL・取引所純流出入シミュレーター',
            sub: '現物価格・実現価格（Realized Price）・30日取引所純流出入とETFカストディ補正を組み合わせてバリュエーション局面を診断します。',
            lblSpot: '現物BTC価格 (USD)',
            lblRealized: '実現価格 Realized Price (USD)',
            lblNetflow: '30日取引所純流出入 (BTC)',
            lblFilter: 'ETFカストディ移動補正 (ETF Custody Filter)',
            filterOn: '補正ON（カストディ移動35%ノイズ除外）',
            filterOff: '生データ取引所純流出入',
            kpiMvrv: 'MVRV倍率',
            kpiNupl: 'NUPL（未実現純損益率）',
            kpiFlow: '補正後 30日純流出入',
            kpiZone: 'オンチェーン心理局面',
            barTitle: '時価総額の内訳：実現価値 vs 未実現評価損益 (100%)',
            segReal: '実現価値 (Realized Cap)',
            segProfit: '未実現評価益',
            segLoss: '未実現評価損（実現価格割れ）',
            zones: [
              { max: 1.0, name: '降伏・割安 (MVRV < 1.0)', tone: 'pill-green', desc: '市場平均取得単価を下回る歴史的割安圏です。変動性に備えつつ段階的な積立検討に適した領域です。' },
              { max: 1.8, name: '回復・蓄積 (1.0〜1.8)', tone: 'pill-blue', desc: '健全な初期上昇・蓄積フェーズです。取引所からの純流出が続けば長期保有層の買い集め裏付けとなります。' },
              { max: 2.6, name: '拡大・楽観 (1.8〜2.6)', tone: 'pill-orange', desc: '中期の強気拡大局面です。利確売りと新規流入が交錯するため過度なレバレッジを控えましょう。' },
              { max: 3.5, name: '過熱・陶酔 (2.6〜3.5)', tone: 'pill-red', desc: '未実現利益が膨らみ長期保有者の利益確定圧力が高まる局面です。段階的リバランスの点検が有効です。' },
              { max: 99, name: '極端な過熱 (MVRV > 3.5)', tone: 'pill-red', desc: '歴史的な天井警戒ゾーンです。取引所純流入の急増有無を確認し、リスク上限を厳格に管理しましょう。' },
            ],
          },
          zh: {
            badge: '官方模拟器',
            title: '链上 MVRV · NUPL · 交易所净流向模拟器',
            sub: '结合现货价格、已实现价格（Realized Price）、30 日交易所净流向与 ETF 托管钱包过滤，判读比特币估值周期。',
            lblSpot: 'BTC 现货价格 (USD)',
            lblRealized: '已实现价格 Realized Price (USD)',
            lblNetflow: '30 日交易所净流向 (BTC)',
            lblFilter: 'ETF 托管钱包迁移过滤 (ETF Custody Filter)',
            filterOn: '过滤开启（剔除约 35% 托管挪仓噪音）',
            filterOff: '原始交易所净流向口径',
            kpiMvrv: 'MVRV 倍数',
            kpiNupl: 'NUPL (未实现净盈亏率)',
            kpiFlow: '校正后 30 日净流向',
            kpiZone: '链上情绪阶段',
            barTitle: '市值构成：已实现成本 vs 未实现盈亏 (100%)',
            segReal: '已实现市值 (Realized Cap)',
            segProfit: '未实现浮盈',
            segLoss: '水面之下（低于全网成本）',
            zones: [
              { max: 1.0, name: '投降·低估 (MVRV < 1.0)', tone: 'pill-green', desc: '现货跌破全网平均持仓成本，历史上多对应长期底部价值区间，但仍需分批应对高波动。' },
              { max: 1.8, name: '复苏·吸筹 (1.0–1.8)', tone: 'pill-blue', desc: '健康的牛市初期与筹码累积区，若伴随交易所持续净流出则信号更具说服力。' },
              { max: 2.6, name: '扩张·乐观 (1.8–2.6)', tone: 'pill-orange', desc: '中期趋势扩张阶段，获利盘与增量买盘交织，宜避免盲目加杠杆追涨。' },
              { max: 3.5, name: '过热·亢奋 (2.6–3.5)', tone: 'pill-red', desc: '未实现浮盈比例偏高，长期持有者派发压力上升，建议核查分批再平衡计划。' },
              { max: 99, name: '极度过热 (MVRV > 3.5)', tone: 'pill-red', desc: '历史周期顶部高危警戒区，需密切留意交易所净流入激增并严格控制风险敞口。' },
            ],
          },
        },

        'sim-self-custody': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '셀프 커스터디 보안 진단 & 권장 분산 비중 시뮬레이터',
            sub: '보유 평가액·거래 빈도·보안 위생 4항목을 기반으로 보안 준비도 점수와 거래소·핫월렛·콜드월렛 100% 권장 분산 비중을 산출합니다.',
            lblValue: '보유 BTC 평가액 (현지 통화 환산)',
            lblFreq: '거래·출금 빈도',
            freqs: [
              { id: 'long', label: '장기 보유 (HODL)' },
              { id: 'monthly', label: '월간 적립 (DCA)' },
              { id: 'active', label: '빈번 거래 (주간+)' },
            ],
            lblHygiene: '보안 위생 체크 (4항목)',
            checks: [
              { id: 'tfa', label: '하드웨어 OTP / 2FA 적용' },
              { id: 'metal', label: '방화·방수 금속 시드 백업' },
              { id: 'test', label: '소액 테스트 출금 완료' },
              { id: 'phish', label: '피싱 차단·기기 액정 주소 대조' },
            ],
            kpiScore: '보안 준비도 점수',
            kpiTier: '권장 보안 등급',
            kpiCold: '콜드월렛 권장 비중',
            barTitle: '권장 보관 계층 분산 비중 (합계 100%)',
            segCex: '거래소 (CEX)',
            segHot: '모바일·PC 핫월렛',
            segCold: '하드웨어 콜드월렛',
            tiers: [
              { max: 35, name: '취약 · 수탁 의존 주의', tone: 'pill-red', advice: '보안 위생 점검 항목이 부족합니다. 거래소 2FA와 출금 화이트리스트를 즉시 설정하고, 소액 테스트 출금으로 개인 지갑 복구 연습을 시작하세요.' },
              { max: 65, name: '기초 자가보관 단계', tone: 'pill-orange', advice: '기본 위생은 갖추었으나 장기 핵심 물량 보호가 더 필요합니다. 0.01 BTC 이상 누적 시 오픈소스 하드웨어 월렛과 금속 시드 각인을 도입하세요.' },
              { max: 85, name: '표준 콜드월렛 보안', tone: 'pill-blue', advice: '장기 보유자 표준에 도달했습니다. 거래소 잔고는 단기 매매·적립 대기분만 유지하고, 연 1회 시드 백업 보관 상태와 상속 안내를 점검하세요.' },
              { max: 100, name: '기관급 분산 보안', tone: 'pill-green', advice: '최상위 셀프 커스터디 규율을 유지 중입니다. 고액 자산 구간에서는 패스프레이즈 분리 보관 또는 2-of-3 멀티시그와 출력 디스크립터 백업을 검토하세요.' },
            ],
            scoreSuffix: '점',
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'Self-Custody Security Diagnostic & Allocation Planner',
            sub: 'Score your custody readiness across portfolio size, trading cadence, and 4 hygiene checks to generate a 100% Exchange / Hot / Cold split.',
            lblValue: 'Estimated BTC Holdings (USD)',
            lblFreq: 'Trading / Withdrawal Cadence',
            freqs: [
              { id: 'long', label: 'Long-Term HODL' },
              { id: 'monthly', label: 'Monthly DCA' },
              { id: 'active', label: 'Active Trading' },
            ],
            lblHygiene: 'Security Hygiene Checklist (4 Items)',
            checks: [
              { id: 'tfa', label: 'Hardware OTP / 2FA Enabled' },
              { id: 'metal', label: 'Fireproof Metal Seed Backup' },
              { id: 'test', label: 'Small Test Withdrawal Verified' },
              { id: 'phish', label: 'Anti-Phishing & On-Device Verify' },
            ],
            kpiScore: 'Security Readiness Score',
            kpiTier: 'Recommended Security Tier',
            kpiCold: 'Target Cold Wallet Share',
            barTitle: 'Recommended Custody Split (Total 100%)',
            segCex: 'Exchange (CEX)',
            segHot: 'Hot Wallet',
            segCold: 'Hardware Cold Wallet',
            tiers: [
              { max: 35, name: 'Exposed · High CEX Reliance', tone: 'pill-red', advice: 'Critical hygiene gaps remain. Enable hardware 2FA and withdrawal whitelists immediately, then practice a small test transfer.' },
              { max: 65, name: 'Basic Self-Custody', tone: 'pill-orange', advice: 'Good foundational habits, but core holdings need stronger isolation. Move accumulated 0.01+ BTC tranches to a hardware wallet with metal backup.' },
              { max: 85, name: 'Standard Cold-Wallet Tier', tone: 'pill-blue', advice: 'Meets long-term holder standards. Keep only liquid/DCA balances on exchanges and audit physical seed backups and inheritance notes annually.' },
              { max: 100, name: 'Institutional-Grade Custody', tone: 'pill-green', advice: 'Top-tier operational security. For larger balances, consider a separate passphrase or 2-of-3 multisig with backed-up output descriptors.' },
            ],
            scoreSuffix: ' / 100',
          },
          ja: {
            badge: '公式シミュレーター',
            title: 'セルフカストディ保安診断＆推奨分散比率シミュレーター',
            sub: '保有評価額・取引頻度・セキュリティ衛生4項目から準備度スコアと取引所・ホット・コールド100%推奨分散比率を算出します。',
            lblValue: 'BTC保有評価額 (円換算)',
            lblFreq: '取引・出金頻度',
            freqs: [
              { id: 'long', label: '長期保有 (HODL)' },
              { id: 'monthly', label: '月次積立 (DCA)' },
              { id: 'active', label: '頻繁売買 (週次+)' },
            ],
            lblHygiene: 'セキュリティ衛生チェック (4項目)',
            checks: [
              { id: 'tfa', label: 'ハードウェアOTP / 2FA設定' },
              { id: 'metal', label: '耐火・防水メタルシード保管' },
              { id: 'test', label: '少額テスト出金を実施済み' },
              { id: 'phish', label: 'フィッシング対策・本体画面照合' },
            ],
            kpiScore: 'セキュリティ準備度',
            kpiTier: '推奨セキュリティ等級',
            kpiCold: 'コールド推奨比率',
            barTitle: '推奨保管レイヤー分散比率 (合計 100%)',
            segCex: '取引所 (CEX)',
            segHot: 'ホットウォレット',
            segCold: 'ハードウェア・コールド',
            tiers: [
              { max: 35, name: '脆弱・取引所依存注意', tone: 'pill-red', advice: '基本対策が不足しています。取引所2FAと出金アドレス制限を直ちに設定し、少額テスト送金から自己管理の練習を始めましょう。' },
              { max: 65, name: '基礎セルフカストディ', tone: 'pill-orange', advice: '基礎衛生は整っていますが長期資産の隔離強化が推奨されます。0.01 BTC以上貯まった段階でハードウェアウォレットと金属刻印を導入しましょう。' },
              { max: 85, name: '標準コールドウォレット水準', tone: 'pill-blue', advice: '長期保有者の標準基準を満たしています。取引所残高は短期待機分に抑え、年1回バックアップ状態と相続手順を点検してください。' },
              { max: 100, name: '機関級の分散セキュリティ', tone: 'pill-green', advice: '最高水準の管理規律です。高額帯ではパスフレーズ分離保管や2-of-3マルチシグとデスクリプタ控えの併用を検討してください。' },
            ],
            scoreSuffix: '点',
          },
          zh: {
            badge: '官方模拟器',
            title: '自托管安全诊断与推荐分散比例模拟器',
            sub: '综合持仓估值、交易频率与 4 项安全卫生检查，计算安全就绪评分及交易所/热钱包/冷钱包 100% 推荐分散比例。',
            lblValue: '持仓 BTC 估值 (CN¥ 折算)',
            lblFreq: '交易 / 提币频率',
            freqs: [
              { id: 'long', label: '长期屯币 (HODL)' },
              { id: 'monthly', label: '月度定投 (DCA)' },
              { id: 'active', label: '高频交易 (周度+)' },
            ],
            lblHygiene: '安全卫生自查 (4 项)',
            checks: [
              { id: 'tfa', label: '已启用硬件 OTP / 2FA' },
              { id: 'metal', label: '防火防水金属助记词备份' },
              { id: 'test', label: '已完成小额测试提币' },
              { id: 'phish', label: '防钓鱼与硬件屏幕核对地址' },
            ],
            kpiScore: '安全就绪评分',
            kpiTier: '推荐安全等级',
            kpiCold: '冷钱包推荐占比',
            barTitle: '推荐托管分层比例 (合计 100%)',
            segCex: '中心化交易所 (CEX)',
            segHot: '热钱包 (Hot)',
            segCold: '硬件冷钱包 (Cold)',
            tiers: [
              { max: 35, name: '薄弱 · 高度依赖交易所', tone: 'pill-red', advice: '基础安全项缺失较多。请立即开启硬件 2FA 与提币白名单，并用小额测试转账演练助记词恢复流程。' },
              { max: 65, name: '基础自托管阶段', tone: 'pill-orange', advice: '具备基本安全意识，但核心长期仓位仍需更强离线隔离。累积至 0.01 BTC 以上建议转入开源硬件钱包并搭配金属板备份。' },
              { max: 85, name: '标准冷钱包安全级', tone: 'pill-blue', advice: '达到长期持币者标准。交易所仅保留短期交易/定投待提余额，并每年核查一次金属备份与家人继承指引。' },
              { max: 100, name: '机构级分散托管', tone: 'pill-green', advice: '安全纪律处于顶尖水平。大额持仓可进一步结合独立密语（Passphrase）或 2-of-3 多签及输出描述符备份。' },
            ],
            scoreSuffix: '分',
          },
        },

        'sim-sessions-cme': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '24시간 글로벌 세션 탐색기 & CME 주말 갭 계산기',
            sub: 'KST·UTC·EST 실시간 활성 세션 유동성과 금요일 CME 종가 대비 월요일 시가 갭 크기·등급을 즉시 계산합니다.',
            partATitle: 'Part A · 24시간 글로벌 세션 탐색기',
            lblHour: '현재 시각 선택 (KST)',
            presets: [
              { val: 9, label: '서울 09:00' },
              { val: 16, label: '런던 16:00' },
              { val: 22.5, label: '뉴욕 22:30' },
              { val: 5, label: 'ETF 마감 05:00' },
            ],
            kpiKst: '서울 (KST · UTC+9)',
            kpiUtc: '국제표준 (UTC)',
            kpiEst: '뉴욕 (EST · UTC-5)',
            barTitle: '24시간 글로벌 유동성 타임라인 (KST 00:00 → 24:00)',
            segUsAm: '미국 야간/마감 (00~06)',
            segGap: '일봉 전환 (06~09)',
            segAsia: '아시아 (09~16)',
            segEu: '유럽 (16~22.5)',
            segUsPm: '뉴욕 개장 (22.5~24)',
            sessions: {
              asia: { name: '아시아 세션 (서울·도쿄)', tone: 'pill-green', note: 'UTC 00:00(09:00 KST) 일봉 마감 직후 방향성이 확인되며 한국 원화 수급과 김치프리미엄 변동이 활발한 시간대입니다.' },
              europe: { name: '유럽 세션 (런던 데스크)', tone: 'pill-blue', note: '유럽 기관 데스크와 ETP 마켓메이커가 합류해 아시아 장 단기 과열·과매도를 조정하고 미국 장 흐름을 선반영합니다.' },
              overlap: { name: '유럽·미국 교차 피크 (최대 유동성)', tone: 'pill-orange', note: '하루 중 호가창이 가장 두껍고 스프레드가 좁은 핵심 구간입니다. 미국 증시 개장·거시 지표 발표로 변동성도 극대화됩니다.' },
              usClose: { name: '미국 오후·현물 ETF 마감 (BRRNY)', tone: 'pill-orange', note: '미국 현물 ETF 기준가 산출 및 AP 설정·환매 헤지가 집중되는 시간대로, 장 마감 직전 굵은 체결 파동이 자주 발생합니다.' },
              quiet: { name: '미국 마감 후 전환 구간 (저유동성)', tone: 'pill-gray', note: '미국 기관 마감 후 아시아 개장 전 유동성이 일시적으로 얇아지는 구간입니다. 대량 시장가 주문을 피하고 지정가를 권장합니다.' },
            },
            partBTitle: 'Part B · CME 비트코인 선물 주말 갭 계산기',
            lblFri: '금요일 CME 선물 종가 (USD)',
            lblMon: '월요일 CME 선물 시가 (USD)',
            kpiDir: '갭 방향',
            kpiSize: '갭 크기 ($ / %)',
            kpiGrade: '갭 등급',
            dirUp: '상승 갭 (Up Gap)',
            dirDown: '하락 갭 (Down Gap)',
            dirFlat: '갭 없음 (중립)',
            gradeSmall: '미세 갭 (<1.0%)',
            gradeMid: '표준 갭 (1.0~3.0%)',
            gradeBig: '대형 이탈 갭 (>3.0%)',
            cmeNoteSmall: '주말 변동폭이 1% 미만으로 작아 월요일 개장 직후 일반 호가 변동 범위 안에서 자연스럽게 흡수될 가능성이 높습니다.',
            cmeNoteMid: '전형적인 주말 유동성 공백 갭입니다. 횡보장에서는 단기 되돌림 참조선으로 쓰이지만, 단독 역추세 레버리지 진입은 금물입니다.',
            cmeNoteBig: '3%를 초과하는 대형 갭입니다. 강한 호재·악재에 동반된 이탈 갭(Breakaway Gap)은 수개월간 메워지지 않을 수 있으므로 기계적 역베팅에 각별히 주의하세요.',
          },
          en: {
            badge: 'Interactive Simulator',
            title: '24/7 Global Session Explorer & CME Weekend Gap Calculator',
            sub: 'Inspect live KST/UTC/EST liquidity regimes across the 24-hour clock and quantify Monday CME futures gap size and risk tier.',
            partATitle: 'Part A · 24-Hour Global Session Explorer',
            lblHour: 'Select Time of Day (KST)',
            presets: [
              { val: 9, label: 'Seoul 09:00' },
              { val: 16, label: 'London 16:00' },
              { val: 22.5, label: 'New York 22:30' },
              { val: 5, label: 'ETF Close 05:00' },
            ],
            kpiKst: 'Seoul (KST · UTC+9)',
            kpiUtc: 'Global (UTC)',
            kpiEst: 'New York (EST · UTC-5)',
            barTitle: '24-Hour Global Liquidity Timeline (KST 00:00 → 24:00)',
            segUsAm: 'US Late/Close (00–06)',
            segGap: 'Transition (06–09)',
            segAsia: 'Asia (09–16)',
            segEu: 'Europe (16–22.5)',
            segUsPm: 'NY Open (22.5–24)',
            sessions: {
              asia: { name: 'Asia Session (Seoul · Tokyo)', tone: 'pill-green', note: 'Follows the 00:00 UTC daily candle close; KRW retail flows, Kimchi Premium shifts, and regional altcoin moves stand out.' },
              europe: { name: 'Europe Session (London Desk)', tone: 'pill-blue', note: 'European desks and ETP market makers deepen liquidity, often mean-reverting Asia swings ahead of US positioning.' },
              overlap: { name: 'EU / US Peak Overlap (Deepest Books)', tone: 'pill-orange', note: 'Deepest global order books and tightest spreads of the day, paired with peak macro-release and equity-open volatility.' },
              usClose: { name: 'US Afternoon & Spot Bitcoin ETF Cutoff', tone: 'pill-orange', note: 'Spot Bitcoin ETF reference-rate (BRRNY) pricing and AP creation/redemption hedging frequently produce sharp closing bursts.' },
              quiet: { name: 'Post-US Close Transition (Thinner)', tone: 'pill-gray', note: 'Liquidity temporarily thins between US close and Asia open; prefer limit orders over large market sweeps.' },
            },
            partBTitle: 'Part B · CME Bitcoin Futures Weekend Gap Calculator',
            lblFri: 'Friday CME Futures Close (USD)',
            lblMon: 'Monday CME Futures Open (USD)',
            kpiDir: 'Gap Direction',
            kpiSize: 'Gap Size ($ / %)',
            kpiGrade: 'Gap Classification',
            dirUp: 'Upward Gap',
            dirDown: 'Downward Gap',
            dirFlat: 'No Gap (Flat)',
            gradeSmall: 'Minor Gap (<1.0%)',
            gradeMid: 'Standard Gap (1.0–3.0%)',
            gradeBig: 'Large Breakaway Gap (>3.0%)',
            cmeNoteSmall: 'Sub-1% weekend move typically falls within normal Monday opening noise and tends to absorb quickly.',
            cmeNoteMid: 'Standard weekend liquidity gap. Useful as a reference support/resistance zone in ranges, but avoid blind counter-trend leverage.',
            cmeNoteBig: 'Large >3% gap. Breakaway gaps driven by major catalysts can stay unfilled for months—never short or long blindly expecting an instant fill.',
          },
          ja: {
            badge: '公式シミュレーター',
            title: '24時間グローバルセッション探索＆CME週末窓計算機',
            sub: 'KST/JST・UTC・ESTの活性セッション流動性と、CME金曜終値・月曜始値のギャップ規模と等級を即時試算します。',
            partATitle: 'Part A · 24時間グローバルセッション探索',
            lblHour: '現在時刻を選択 (KST/JST)',
            presets: [
              { val: 9, label: '東京/ソウル 09:00' },
              { val: 16, label: 'ロンドン 16:00' },
              { val: 22.5, label: 'NY 22:30' },
              { val: 5, label: 'ETF締切 05:00' },
            ],
            kpiKst: 'ソウル/東京 (UTC+9)',
            kpiUtc: '協定世界時 (UTC)',
            kpiEst: 'ニューヨーク (EST)',
            barTitle: '24時間グローバル流動性タイムライン (00:00 → 24:00)',
            segUsAm: '米国後半 (00〜06)',
            segGap: '転換帯 (06〜09)',
            segAsia: 'アジア (09〜16)',
            segEu: '欧州 (16〜22.5)',
            segUsPm: 'NY開場 (22.5〜24)',
            sessions: {
              asia: { name: 'アジアセッション (東京・ソウル)', tone: 'pill-green', note: 'UTC 00:00の日足確定直後に方向性を確認。韓国ウォン需給やキムチプレミアム変動が目立つ時間帯です。' },
              europe: { name: '欧州セッション (ロンドン)', tone: 'pill-blue', note: '欧州機関デスクとETPマーケットメイカーが合流し、アジア時間の偏りを調整しながら米国時間を先読みします。' },
              overlap: { name: '欧米重複ピーク (最大流動性)', tone: 'pill-orange', note: '1日で最も板が厚くスプレッドが狭い時間帯です。米経済指標と株開場により最大ボラティリティが発生します。' },
              usClose: { name: '米国後半・現物ビットコインETF決済帯', tone: 'pill-orange', note: '米国現物ビットコインETF基準価格算出とAPヘッジが集中し、引け前にまとまった約定波が出やすい時間帯です。' },
              quiet: { name: '米国終了後の転換帯 (薄板)', tone: 'pill-gray', note: '米国引けからアジア本格始動まで一時的に流動性が薄くなります。大口成行を避け指値執行が有利です。' },
            },
            partBTitle: 'Part B · CMEビットコイン先物 週末ギャップ計算機',
            lblFri: '金曜 CME先物終値 (USD)',
            lblMon: '月曜 CME先物始値 (USD)',
            kpiDir: 'ギャップ方向',
            kpiSize: 'ギャップ幅 ($ / %)',
            kpiGrade: 'ギャップ等級',
            dirUp: '上窓 (上昇ギャップ)',
            dirDown: '下窓 (下落ギャップ)',
            dirFlat: 'ギャップなし',
            gradeSmall: '微小ギャップ (<1.0%)',
            gradeMid: '標準ギャップ (1.0〜3.0%)',
            gradeBig: '大型ブレイク窓 (>3.0%)',
            cmeNoteSmall: '1%未満の小幅な窓であり、月曜寄付き直後の通常変動範囲で吸収されやすい水準です。',
            cmeNoteMid: '典型的な週末流動性ギャップです。レンジ相場では目安となりますが、単独の逆張りレバレッジは禁物です。',
            cmeNoteBig: '3%超の大型ギャップです。強い材料を伴うブレイクアウェイ窓は数か月埋まらないこともあるため、機械的な窓埋め狙いは極めて危険です。',
          },
          zh: {
            badge: '官方模拟器',
            title: '24小时全球时段探索器 & CME 周末缺口计算器',
            sub: '同步换算 KST/UTC/EST 活跃交易时段流动性，并即时测算周五 CME 收盘价与周一开盘价的跳空缺口规模与风险等级。',
            partATitle: 'Part A · 24 小时全球交易时段探索',
            lblHour: '选择时间 (KST / UTC+9)',
            presets: [
              { val: 9, label: '首尔 09:00' },
              { val: 16, label: '伦敦 16:00' },
              { val: 22.5, label: '纽约 22:30' },
              { val: 5, label: 'ETF 收盘 05:00' },
            ],
            kpiKst: '首尔 (KST · UTC+9)',
            kpiUtc: '世界标准时 (UTC)',
            kpiEst: '纽约 (EST · UTC-5)',
            barTitle: '24 小时全球流动性时间轴 (KST 00:00 → 24:00)',
            segUsAm: '美盘后段 (00–06)',
            segGap: '切换窗口 (06–09)',
            segAsia: '亚洲盘 (09–16)',
            segEu: '欧洲盘 (16–22.5)',
            segUsPm: '纽约开盘 (22.5–24)',
            sessions: {
              asia: { name: '亚洲时段 (首尔·东京)', tone: 'pill-green', note: '紧接 UTC 00:00 日线收盘，亚洲散户资金与韩国泡菜溢价波动最为活跃。' },
              europe: { name: '欧洲时段 (伦敦机构桌)', tone: 'pill-blue', note: '欧洲做市商与 ETP 机构入场，常对亚盘过度波动进行修正并提前定价美盘预期。' },
              overlap: { name: '欧美重叠峰值 (最大流动性)', tone: 'pill-orange', note: '全天盘口最深、点差最窄的核心时段，叠加美股开盘与宏观数据发布，波动率同步达到峰值。' },
              usClose: { name: '美盘尾盘与比特币现货ETF结算', tone: 'pill-orange', note: '美国比特币现货ETF基准价定价与做市商对冲集中，收盘前后常出现集中成交脉冲。' },
              quiet: { name: '美盘收盘后过渡时段 (流动性较薄)', tone: 'pill-gray', note: '美盘结束至亚盘全面启动前盘口暂时变薄，建议避免大额市价单并改用限价单。' },
            },
            partBTitle: 'Part B · CME 比特币期货周末缺口计算器',
            lblFri: '周五 CME 期货收盘价 (USD)',
            lblMon: '周一 CME 期货开盘价 (USD)',
            kpiDir: '缺口方向',
            kpiSize: '缺口幅度 ($ / %)',
            kpiGrade: '缺口分级',
            dirUp: '向上跳空缺口',
            dirDown: '向下跳空缺口',
            dirFlat: '无缺口 (平开)',
            gradeSmall: '微小缺口 (<1.0%)',
            gradeMid: '标准缺口 (1.0–3.0%)',
            gradeBig: '大型突破缺口 (>3.0%)',
            cmeNoteSmall: '幅度小于 1% 的微小缺口通常会在周一开盘后的常规波动中自然消化。',
            cmeNoteMid: '典型的周末流动性断层缺口，在震荡市可作支撑/阻力参考，但切忌仅凭缺口盲目逆势加杠杆。',
            cmeNoteBig: '超过 3% 的大型缺口往往伴随重大催化事件，突破型缺口可能数月不补，机械逆向押注补缺风险极高。',
          },
        },

        'sim-mempool-utxo': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '온체인 수수료(sat/vB)·UTXO 통합 절감 시뮬레이터',
            sub: '주소 형식·UTXO 개수·수수료율에 따른 트랜잭션 크기(vB)와 100 sat/vB 급등기 직송금 대비 5 sat/vB 사전 통합 절감액을 계산합니다.',
            lblAddr: '비트코인 주소 형식',
            addrs: [
              { id: 'legacy', label: 'Legacy 1...', inVb: 148, outVb: 34, ovh: 10 },
              { id: 'nested', label: 'Nested 3...', inVb: 91, outVb: 32, ovh: 10.5 },
              { id: 'segwit', label: 'Native SegWit bc1q', inVb: 68, outVb: 31, ovh: 10.5 },
              { id: 'taproot', label: 'Taproot bc1p', inVb: 57.5, outVb: 43, ovh: 10.5 },
            ],
            lblInputs: '입력 UTXO 개수',
            lblOutputs: '출력(Output) 개수',
            out1: '1개 (UTXO 통합·전액)',
            out2: '2개 (송금 + 잔돈)',
            lblRate: '수수료율 (sat/vB)',
            ratePresets: [
              { val: 5, label: '저혼잡 5' },
              { val: 20, label: '보통 20' },
              { val: 80, label: '혼잡 80' },
              { val: 150, label: '급등 150' },
            ],
            lblPrice: 'BTC 시세 가정 (USD)',
            kpiVb: '예상 트랜잭션 크기',
            kpiSats: '총 온체인 수수료',
            kpiFiat: '현지 통화 환산 비용',
            kpiSave: '5 sat/vB 사전 통합 시 절감액',
            barTitle: '트랜잭션 데이터(vB) 구성 비중 (100%)',
            segIn: '입력 UTXO 데이터',
            segOut: '출력(Output)',
            segOvh: '헤더 오버헤드',
            cmpTitle: '100 sat/vB 급등기 직송금 vs 5 sat/vB 사전 통합(+단일 송금) 비용 비교',
            cmpDirect: '급등기(100 sat/vB) 그대로 직송금',
            cmpConsol: '저혼잡기(5 sat/vB) 사전 통합 후 100 sat/vB 단일 송금',
            noteSaved: '사전 통합 절감 효과: 멤풀이 한산한 5 sat/vB 구간에 미리 UTXO를 하나로 합쳐두면, 추후 100 sat/vB 급등기에 송금할 때 총 수수료의 {pct}%를 절감할 수 있습니다.',
            noteSingle: '현재 단일 UTXO(1개) 구성으로 이미 최적화되어 있습니다. 거래소 출금 시 최소 0.01 BTC 단위로 모아 깔끔한 UTXO를 유지하세요.',
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'On-Chain Fee (sat/vB) & UTXO Consolidation Savings Simulator',
            sub: 'Calculate transaction virtual size (vB), total sats/fiat fee by address type, and savings from pre-consolidating at 5 sat/vB before a 100 sat/vB spike.',
            lblAddr: 'Bitcoin Address Format',
            addrs: [
              { id: 'legacy', label: 'Legacy 1...', inVb: 148, outVb: 34, ovh: 10 },
              { id: 'nested', label: 'Nested 3...', inVb: 91, outVb: 32, ovh: 10.5 },
              { id: 'segwit', label: 'Native SegWit bc1q', inVb: 68, outVb: 31, ovh: 10.5 },
              { id: 'taproot', label: 'Taproot bc1p', inVb: 57.5, outVb: 43, ovh: 10.5 },
            ],
            lblInputs: 'Input UTXO Count',
            lblOutputs: 'Output Count',
            out1: '1 Output (Consolidation)',
            out2: '2 Outputs (Spend + Change)',
            lblRate: 'Fee Rate (sat/vB)',
            ratePresets: [
              { val: 5, label: 'Quiet 5' },
              { val: 20, label: 'Normal 20' },
              { val: 80, label: 'Busy 80' },
              { val: 150, label: 'Spike 150' },
            ],
            lblPrice: 'Assumed BTC Price (USD)',
            kpiVb: 'Estimated Size (vB)',
            kpiSats: 'Total Fee (sats)',
            kpiFiat: 'Estimated Fiat Cost',
            kpiSave: '5 sat/vB Pre-Consolidation Savings',
            barTitle: 'Transaction Weight Breakdown (100% vB)',
            segIn: 'Input UTXOs',
            segOut: 'Outputs',
            segOvh: 'Tx Overhead',
            cmpTitle: '100 sat/vB Spike Direct Spend vs. 5 sat/vB Pre-Consolidate (+1-Input Spend)',
            cmpDirect: 'Direct spend during 100 sat/vB spike',
            cmpConsol: 'Pre-consolidate at 5 sat/vB + single spend at 100 sat/vB',
            noteSaved: 'Consolidation edge: Pre-merging UTXOs during a quiet 5 sat/vB weekend saves roughly {pct}% of total fees when you later spend during a 100 sat/vB fee spike.',
            noteSingle: 'Your 1-UTXO setup is already compact. Continue withdrawing in >= 0.01 BTC chunks to prevent future UTXO dust.',
          },
          ja: {
            badge: '公式シミュレーター',
            title: 'オンチェーン手数料(sat/vB)・UTXO統合節減シミュレーター',
            sub: 'アドレス形式・UTXO数・手数料率からサイズ(vB)と費用を算出し、100 sat/vB急騰時の直接送金 vs 5 sat/vB事前統合の節減額を比較します。',
            lblAddr: 'ビットコイン・アドレス形式',
            addrs: [
              { id: 'legacy', label: 'Legacy 1...', inVb: 148, outVb: 34, ovh: 10 },
              { id: 'nested', label: 'Nested 3...', inVb: 91, outVb: 32, ovh: 10.5 },
              { id: 'segwit', label: 'Native SegWit bc1q', inVb: 68, outVb: 31, ovh: 10.5 },
              { id: 'taproot', label: 'Taproot bc1p', inVb: 57.5, outVb: 43, ovh: 10.5 },
            ],
            lblInputs: '入力UTXO数',
            lblOutputs: '出力(Output)数',
            out1: '1件 (UTXO統合・全額)',
            out2: '2件 (送金＋お釣り)',
            lblRate: '手数料率 (sat/vB)',
            ratePresets: [
              { val: 5, label: '閑散 5' },
              { val: 20, label: '通常 20' },
              { val: 80, label: '混雑 80' },
              { val: 150, label: '急騰 150' },
            ],
            lblPrice: 'BTC価格の前提 (USD)',
            kpiVb: '推定トランザクションサイズ',
            kpiSats: '総手数料 (sats)',
            kpiFiat: '円換算コスト',
            kpiSave: '5 sat/vB事前統合の節減額',
            barTitle: 'トランザクションデータ(vB)内訳 (100%)',
            segIn: '入力UTXOデータ',
            segOut: '出力(Output)',
            segOvh: 'ヘッダ・オーバーヘッド',
            cmpTitle: '100 sat/vB急騰時直接送金 vs 5 sat/vB事前統合(+単一送金) 比較',
            cmpDirect: '急騰時(100 sat/vB)にそのまま直接送金',
            cmpConsol: '閑散時(5 sat/vB)事前統合＋100 sat/vB単一送金',
            noteSaved: '事前統合の節減効果：閑散な5 sat/vB時間帯にUTXOをまとめておくことで、将来の100 sat/vB急騰時送金コストを約{pct}%削減できます。',
            noteSingle: '現在は単一UTXO（1個）で既に最適化されています。取引所からの出金は0.01 BTC以上を目安にまとめましょう。',
          },
          zh: {
            badge: '官方模拟器',
            title: '链上手续费 (sat/vB) 与 UTXO 归集省费模拟器',
            sub: '按地址格式、输入 UTXO 数量与费率实时测算交易体积 (vB) 和法币费用，并对比 100 sat/vB 拥堵直发与 5 sat/vB 提前归集省费效果。',
            lblAddr: '比特币地址格式',
            addrs: [
              { id: 'legacy', label: 'Legacy 1...', inVb: 148, outVb: 34, ovh: 10 },
              { id: 'nested', label: 'Nested 3...', inVb: 91, outVb: 32, ovh: 10.5 },
              { id: 'segwit', label: 'Native SegWit bc1q', inVb: 68, outVb: 31, ovh: 10.5 },
              { id: 'taproot', label: 'Taproot bc1p', inVb: 57.5, outVb: 43, ovh: 10.5 },
            ],
            lblInputs: '输入 UTXO 数量',
            lblOutputs: '输出 (Output) 数量',
            out1: '1 个输出 (归集/全额)',
            out2: '2 个输出 (转账+找零)',
            lblRate: '费率 (sat/vB)',
            ratePresets: [
              { val: 5, label: '空闲 5' },
              { val: 20, label: '常规 20' },
              { val: 80, label: '拥堵 80' },
              { val: 150, label: '飙升 150' },
            ],
            lblPrice: '假设 BTC 价格 (USD)',
            kpiVb: '预计交易体积',
            kpiSats: '链上总手续费',
            kpiFiat: '折合人民币 (CN¥)',
            kpiSave: '5 sat/vB 提前归集可省',
            barTitle: '交易虚拟字节 (vB) 占比结构 (100%)',
            segIn: '输入 UTXO 数据',
            segOut: '输出 (Output)',
            segOvh: '交易头部开销',
            cmpTitle: '100 sat/vB 拥堵直发 vs 5 sat/vB 提前归集 (+单输入转账) 成本对比',
            cmpDirect: '高拥堵期 (100 sat/vB) 直接多输入发送',
            cmpConsol: '空闲期 (5 sat/vB) 提前归集 + 100 sat/vB 单输入发送',
            noteSaved: '提前归集省费显著：在内存池空闲的 5 sat/vB 时段将零碎 UTXO 合并为一个，未来在 100 sat/vB 高峰转账可节省约 {pct}% 的总手续费。',
            noteSingle: '当前仅 1 个 UTXO，交易体积已处于最优水平；建议日后从交易所提币保持单笔不低于 0.01 BTC 以防粉尘堆积。',
          },
        },

        'sim-macro-liquidity': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '실질 금리·글로벌 M2·DXY 거시 유동성 국면 시뮬레이터',
            sub: '미 국채 10년물·기대 인플레이션(BEI)·글로벌 M2 YoY·DXY를 결합해 실질 금리와 8~12주 시차 거시 유동성 스코어를 진단합니다.',
            lblPresets: '거시 시나리오 프리셋',
            presets: [
              { id: 'easing', label: '완화·확장기', nom: 3.6, bei: 2.4, m2: 9.5, dxy: 96.5 },
              { id: 'tight', label: '고금리 긴축', nom: 5.2, bei: 2.1, m2: -1.5, dxy: 109.5 },
              { id: 'stag', label: '스태그플레이션', nom: 4.8, bei: 3.4, m2: 2.0, dxy: 105.0 },
              { id: 'neutral', label: '중립 균형', nom: 4.2, bei: 2.3, m2: 5.0, dxy: 103.0 },
            ],
            lblNom: '미 국채 10년물 명목금리 (%)',
            lblBei: '기대 인플레이션 10Y BEI (%)',
            lblM2: '글로벌 M2 전년 대비 YoY (%)',
            lblDxy: '달러 인덱스 (DXY)',
            kpiReal: '실질 금리 (명목 − BEI)',
            kpiScore: '거시 유동성 스코어',
            kpiRegime: '8~12주 시차 국면',
            barTitle: '거시 유동성 순풍 vs 역풍 요인 균형 (100%)',
            segTail: '유동성 순풍 요인',
            segHead: '긴축·역풍 요인',
            regimes: [
              { max: 34, name: '유동성 긴축 · 역풍 우세', tone: 'pill-red', desc: '높은 실질 금리·강달러·M2 둔화가 겹친 역풍 국면입니다. 레버리지를 엄격히 배제하고 현금 완충력과 보수적 분할 적립(DCA)을 유지하세요.' },
              { max: 54, name: '혼조 · 중립 탐색 국면', tone: 'pill-orange', desc: '유동성 순풍과 긴축 압력이 엇갈리는 박스권 환경입니다. 단기 CPI·FOMC 발표 노이즈보다 3개월 실질 금리와 M2 추세 전환을 확인하세요.' },
              { max: 74, name: '완화 전환 · 순풍 확대', tone: 'pill-blue', desc: '글로벌 M2 반등과 실질 금리 안정이 맞물리는 건설적 환경입니다. 약 8~12주 시차를 두고 비트코인 등 유동성 민감 자산에 우호적 흐름이 확산되기 쉽습니다.' },
              { max: 100, name: '강한 유동성 확장기', tone: 'pill-green', desc: '저실질금리·약달러·강한 글로벌 M2 확장이 동조하는 최상위 순풍 국면입니다. 추세 보유를 유지하되 과열 구간에서는 목표 비중 리밸런싱 규칙을 점검하세요.' },
            ],
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'Real Yield, Global M2 & DXY Macro Liquidity Simulator',
            sub: 'Combine 10Y Treasury yield, 10Y BEI inflation expectations, Global M2 YoY, and DXY to score the 8–12 week lagged liquidity regime.',
            lblPresets: 'Macro Scenario Presets',
            presets: [
              { id: 'easing', label: 'Easing / Expansion', nom: 3.6, bei: 2.4, m2: 9.5, dxy: 96.5 },
              { id: 'tight', label: 'Tightening / High Rates', nom: 5.2, bei: 2.1, m2: -1.5, dxy: 109.5 },
              { id: 'stag', label: 'Stagflation Mix', nom: 4.8, bei: 3.4, m2: 2.0, dxy: 105.0 },
              { id: 'neutral', label: 'Neutral Balance', nom: 4.2, bei: 2.3, m2: 5.0, dxy: 103.0 },
            ],
            lblNom: 'US 10Y Nominal Yield (%)',
            lblBei: '10Y Breakeven Inflation BEI (%)',
            lblM2: 'Global M2 YoY Growth (%)',
            lblDxy: 'US Dollar Index (DXY)',
            kpiReal: 'Real Yield (Nominal − BEI)',
            kpiScore: 'Macro Liquidity Score',
            kpiRegime: '8–12 Week Lag Regime',
            barTitle: 'Macro Tailwind vs. Headwind Balance (100%)',
            segTail: 'Liquidity Tailwinds',
            segHead: 'Tightening Headwinds',
            regimes: [
              { max: 34, name: 'Tightening · Headwind Regime', tone: 'pill-red', desc: 'Elevated real yields, strong DXY, and sluggish M2 create macro headwinds. Avoid leverage and rely on cash buffers and steady DCA.' },
              { max: 54, name: 'Mixed · Neutral Range', tone: 'pill-orange', desc: 'Cross-currents dominate. Filter out 1-day CPI/FOMC whipsaws and track 3-month trends in real yields and Global M2.' },
              { max: 74, name: 'Constructive · Tailwind Building', tone: 'pill-blue', desc: 'Rebounding Global M2 and easing real yields build supportive conditions that historically transmit to Bitcoin over ~8–12 weeks.' },
              { max: 100, name: 'Strong Liquidity Expansion', tone: 'pill-green', desc: 'Low real yields, soft DXY, and strong M2 expansion align. Maintain core exposure while enforcing target-weight rebalancing in euphoria.' },
            ],
          },
          ja: {
            badge: '公式シミュレーター',
            title: '実質金利・世界M2・DXY マクロ流動性局面シミュレーター',
            sub: '米10年債利回り・期待インフレ(BEI)・世界M2前年比・DXYから実質金利と8〜12週ラグのマクロ流動性スコアを診断します。',
            lblPresets: 'マクロ・シナリオプリセット',
            presets: [
              { id: 'easing', label: '緩和・拡大期', nom: 3.6, bei: 2.4, m2: 9.5, dxy: 96.5 },
              { id: 'tight', label: '高金利・引締め', nom: 5.2, bei: 2.1, m2: -1.5, dxy: 109.5 },
              { id: 'stag', label: 'スタグフレーション', nom: 4.8, bei: 3.4, m2: 2.0, dxy: 105.0 },
              { id: 'neutral', label: '中立バランス', nom: 4.2, bei: 2.3, m2: 5.0, dxy: 103.0 },
            ],
            lblNom: '米10年国債 名目利回り (%)',
            lblBei: '期待インフレ率 10Y BEI (%)',
            lblM2: '世界M2 前年比 YoY (%)',
            lblDxy: '米ドル指数 (DXY)',
            kpiReal: '実質金利 (名目 − BEI)',
            kpiScore: 'マクロ流動性スコア',
            kpiRegime: '8〜12週ラグ局面診断',
            barTitle: 'マクロ追い風 vs 逆風バランス (100%)',
            segTail: '流動性の追い風',
            segHead: '引締め・逆風要因',
            regimes: [
              { max: 34, name: '流動性引締め・逆風優勢', tone: 'pill-red', desc: '高実質金利・ドル高・M2減速が重なる逆風環境です。レバレッジを排し、現金余力と慎重なDCA継続を優先しましょう。' },
              { max: 54, name: '中立・混在レンジ局面', tone: 'pill-orange', desc: '追い風と逆風が交錯しています。CPI・FOMC当日のノイズより3か月推移の実質金利とM2方向性を確認しましょう。' },
              { max: 74, name: '緩和転換・追い風拡大', tone: 'pill-blue', desc: '世界M2反発と実質金利低下が噛み合い始め、約8〜12週の時間差でビットコインへ好影響が波及しやすい環境です。' },
              { max: 100, name: '強い流動性拡大フェーズ', tone: 'pill-green', desc: '低実質金利・ドル安・M2拡大が同調する最上位の追い風局面です。コア保有を維持しつつ過熱帯のリバランス規律を確認してください。' },
            ],
          },
          zh: {
            badge: '官方模拟器',
            title: '实际利率 · 全球 M2 · DXY 宏观流动性模拟器',
            sub: '结合美债 10 年期名义收益率、10Y BEI 通胀预期、全球 M2 同比增速与美元指数，评估 8–12 周滞后周期下的宏观流动性状态。',
            lblPresets: '宏观情景预设',
            presets: [
              { id: 'easing', label: '宽松扩张期', nom: 3.6, bei: 2.4, m2: 9.5, dxy: 96.5 },
              { id: 'tight', label: '高利率紧缩', nom: 5.2, bei: 2.1, m2: -1.5, dxy: 109.5 },
              { id: 'stag', label: '滞胀组合', nom: 4.8, bei: 3.4, m2: 2.0, dxy: 105.0 },
              { id: 'neutral', label: '中性均衡', nom: 4.2, bei: 2.3, m2: 5.0, dxy: 103.0 },
            ],
            lblNom: '美债 10 年期名义收益率 (%)',
            lblBei: '10 年期通胀预期 BEI (%)',
            lblM2: '全球 M2 同比增速 YoY (%)',
            lblDxy: '美元指数 (DXY)',
            kpiReal: '实际利率 (名义 − BEI)',
            kpiScore: '宏观流动性评分',
            kpiRegime: '8–12 周滞后周期判读',
            barTitle: '宏观顺风 vs 逆风因子占比 (100%)',
            segTail: '流动性顺风因子',
            segHead: '紧缩逆风因子',
            regimes: [
              { max: 34, name: '流动性紧缩 · 逆风主导', tone: 'pill-red', desc: '高实际利率、强美元与 M2 放缓形成共振逆风。宜严禁杠杆，保持现金缓冲并坚持稳健定投。' },
              { max: 54, name: '多空交织 · 中性震荡', tone: 'pill-orange', desc: '宏观顺逆风拉锯。过滤单日 CPI/FOMC 噪音，重点跟踪 3 个月实际利率与全球 M2 趋势拐点。' },
              { max: 74, name: '边际转松 · 顺风累积', tone: 'pill-blue', desc: '全球 M2 回升叠加实际利率企稳，历史上常在约 8–12 周滞后期后逐步利好比特币等高弹性资产。' },
              { max: 100, name: '强流动性扩张顺风期', tone: 'pill-green', desc: '低实际利率、弱美元与强 M2 扩张全面共振。保持核心仓位的同时，需留意过热区的目标仓位再平衡。' },
            ],
          },
        },

        'sim-mdd-rebalancing': {
          ko: {
            badge: '공식 시뮬레이터',
            title: '손실 비대칭성·레버리지 청산 & 포트폴리오 리밸런싱 시뮬레이터',
            sub: '하락폭·레버리지 배수에 따른 청산 위험과 원금 회복 필요 수익률, 목표 BTC 비중별 포트폴리오 MDD 방어 효과를 시뮬레이션합니다.',
            partATitle: 'Part A · 손실 비대칭성 & 레버리지 청산 진단',
            lblDd: '비트코인 하락폭 (MDD)',
            lblCap: '투자 원금',
            lblLev: '레버리지 배수',
            levs: [
              { val: 1, label: '1x 현물' },
              { val: 2, label: '2x' },
              { val: 3, label: '3x' },
              { val: 5, label: '5x' },
            ],
            kpiRem: '하락 후 잔여 평가액',
            kpiStatus: '강제 청산 판정',
            kpiRec: '원금 회복 필요 수익률',
            stSpot: '현물 생존 (청산 없음)',
            stWarn: '고위험 마진 손실 구간',
            stLiq: '강제 청산 (−100% 퇴출)',
            recLiq: '회복 불가 (원금 소멸)',
            partBTitle: 'Part B · 포트폴리오 BTC 비중 & 리밸런싱 방어 시뮬레이터',
            lblWeight: '포트폴리오 내 목표 BTC 비중',
            lblMethod: '리밸런싱 방식',
            mCal: '정기형 (분기/반기)',
            mBand: '밴드형 (±5%p 이탈)',
            barTitle: 'BTC 단독 MDD vs 전체 포트폴리오 합산 MDD 방어 비교',
            barBtc: 'BTC 단독 투자 시 낙폭',
            barPort: '목표 비중 포트폴리오 합산 낙폭',
            kpiPortDd: '포트폴리오 합산 MDD',
            kpiAfterW: '급락 후 BTC 실제 비중',
            kpiRebalBuy: '목표 비중 복원 저가 매수 규모',
            noteLiq: '경고: {lev}x 레버리지는 -{liqPt}% 하락만으로 원금이 전액 청산됩니다. 비트코인은 강세장 중간에도 -25~-35% 조정이 빈번하므로 장기 자산은 반드시 1x 현물로 운용하세요.',
            noteRebal: '{method} 규칙 적용 시 BTC가 -{dd}% 하락해도 전체 포트폴리오 충격은 -{portDd}%로 방어됩니다. 하락으로 비중이 {afterW}%까지 낮아지면 현금 완충 자산에서 {buyAmt}을 투입해 저가 리밸런싱 매수를 실행할 수 있습니다.',
          },
          en: {
            badge: 'Interactive Simulator',
            title: 'Loss Asymmetry, Leverage Liquidation & Rebalancing Defense Simulator',
            sub: 'Simulate drawdown recovery math, leverage liquidation thresholds, and how target BTC weights with rebalancing cushion total portfolio MDD.',
            partATitle: 'Part A · Loss Asymmetry & Leverage Liquidation Check',
            lblDd: 'Bitcoin Drawdown (MDD)',
            lblCap: 'Initial Capital',
            lblLev: 'Leverage Multiple',
            levs: [
              { val: 1, label: '1x Spot' },
              { val: 2, label: '2x' },
              { val: 3, label: '3x' },
              { val: 5, label: '5x' },
            ],
            kpiRem: 'Remaining Equity',
            kpiStatus: 'Liquidation Status',
            kpiRec: 'Gain Needed to Break Even',
            stSpot: 'Spot Intact (No Liquidation)',
            stWarn: 'Severe Margin Drawdown',
            stLiq: 'Liquidated (−100% Wipeout)',
            recLiq: 'Unrecoverable (Liquidated)',
            partBTitle: 'Part B · Portfolio BTC Weight & Rebalancing MDD Defense',
            lblWeight: 'Target BTC Portfolio Weight',
            lblMethod: 'Rebalancing Method',
            mCal: 'Calendar (Quarterly)',
            mBand: 'Threshold Band (±5%p)',
            barTitle: 'Standalone BTC MDD vs. Total Portfolio MDD Defense',
            barBtc: 'Standalone 100% BTC Drawdown',
            barPort: 'Target-Weight Portfolio Drawdown',
            kpiPortDd: 'Total Portfolio MDD',
            kpiAfterW: 'Post-Drop BTC Weight',
            kpiRebalBuy: 'Dip-Buy Rebalance Ticket',
            noteLiq: 'Warning: {lev}x leverage faces total wipeout near a -{liqPt}% drop. Because -25% to -35% mid-cycle pullbacks are routine in Bitcoin, core holdings belong strictly in 1x spot.',
            noteRebal: 'With {method}, a -{dd}% BTC crash translates into just -{portDd}% at the total portfolio level. As BTC shrinks to {afterW}%, deploying {buyAmt} from cash buffers restores your target weight at depressed prices.',
          },
          ja: {
            badge: '公式シミュレーター',
            title: '損失非対称性・レバレッジ清算＆リバランス防御シミュレーター',
            sub: '下落率とレバレッジ倍率による清算判定・元本回復必要率、目標BTC比率別のポートフォリオMDD防御効果を試算します。',
            partATitle: 'Part A · 損失の非対称性＆レバレッジ清算診断',
            lblDd: 'ビットコイン下落幅 (MDD)',
            lblCap: '投資元本',
            lblLev: 'レバレッジ倍率',
            levs: [
              { val: 1, label: '1x 現物' },
              { val: 2, label: '2x' },
              { val: 3, label: '3x' },
              { val: 5, label: '5x' },
            ],
            kpiRem: '下落後の残存評価額',
            kpiStatus: '強制清算判定',
            kpiRec: '元本回復に必要な上昇率',
            stSpot: '現物生存（清算なし）',
            stWarn: '高リスク・マージン損失帯',
            stLiq: '強制清算（−100% 退場）',
            recLiq: '回復不能（元本消滅）',
            partBTitle: 'Part B · 目標BTC比率＆リバランスMDD防御',
            lblWeight: 'ポートフォリオ目標BTC比率',
            lblMethod: 'リバランス方式',
            mCal: '定期型（四半期/半年）',
            mBand: 'バンド型（±5%p逸脱）',
            barTitle: 'BTC単独MDD vs ポートフォリオ合算MDD防御比較',
            barBtc: 'BTC単独100%時の下落幅',
            barPort: '目標比率ポートフォリオ合算下落幅',
            kpiPortDd: 'ポートフォリオ合算MDD',
            kpiAfterW: '急落後のBTC実比率',
            kpiRebalBuy: '比率復元リバランス買付額',
            noteLiq: '警告：{lev}xレバレッジは-{liqPt}%の下落だけで元本が強制清算されます。強気相場でも-25〜-35%調整が頻発するため、長期資産は必ず1x現物で保有しましょう。',
            noteRebal: '{method}運用ならBTCが-{dd}%急落しても全体衝撃は-{portDd}%に抑えられます。比率が{afterW}%へ下がった局面で現金緩衝枠から{buyAmt}を押し目買いして比率を復元できます。',
          },
          zh: {
            badge: '官方模拟器',
            title: '亏损不对称性 · 杠杆爆仓与组合再平衡防御模拟器',
            sub: '测算跌幅与杠杆倍数下的爆仓判定和回本所需涨幅，并对比目标 BTC 仓位与再平衡规则对总组合 MDD 的防御效果。',
            partATitle: 'Part A · 亏损不对称性与杠杆爆仓诊断',
            lblDd: '比特币回撤幅度 (MDD)',
            lblCap: '投入本金 (CN¥)',
            lblLev: '杠杆倍数',
            levs: [
              { val: 1, label: '1x 现货' },
              { val: 2, label: '2x' },
              { val: 3, label: '3x' },
              { val: 5, label: '5x' },
            ],
            kpiRem: '回撤后剩余净值',
            kpiStatus: '强平爆仓判定',
            kpiRec: '回本所需涨幅',
            stSpot: '现货存活（无爆仓）',
            stWarn: '高危保证金深度回撤',
            stLiq: '强制平仓（−100% 出局）',
            recLiq: '无法回本（本金归零）',
            partBTitle: 'Part B · 组合目标 BTC 占比与再平衡防御',
            lblWeight: '组合目标 BTC 占比',
            lblMethod: '再平衡方式',
            mCal: '定期型（季度/半年度）',
            mBand: '区间型（±5%p 偏离触发）',
            barTitle: 'BTC 单独 MDD vs 总组合合算 MDD 防御对比',
            barBtc: '100% BTC 满仓回撤',
            barPort: '目标占比组合总回撤',
            kpiPortDd: '组合总回撤 (MDD)',
            kpiAfterW: '暴跌后 BTC 实际占比',
            kpiRebalBuy: '低位再平衡补仓规模',
            noteLiq: '警示：{lev}x 杠杆仅需下跌 -{liqPt}% 即触发爆仓清零。比特币牛市中途常现 -25%~-35% 回调，长期核心仓位务必采用 1x 无杠杆现货。',
            noteRebal: '在 {method} 规则下，即便 BTC 下跌 -{dd}%，组合总回撤仍被控制在 -{portDd}%。当 BTC 占比降至 {afterW}% 时，可从现金缓冲仓调拨 {buyAmt} 进行低位补仓复原目标比例。',
          },
        },
      };

      function getDefaultState(simId, lang) {
        if (simId === 'sim-fear-greed') {
          const defaultAmt = lang === 'en' ? 1000 : (lang === 'ja' ? 150000 : (lang === 'zh' ? 7000 : 1000000));
          return { index: 28, amount: defaultAmt, amountLang: lang, amountEdited: false };
        }
        if (simId === 'sim-halving') return { epochId: 4, price: 95000 };
        if (simId === 'sim-exchange-cost') return { globalPrice: 95000, fx: 1440, kimp: 2.5, amtKrw: 10000000 };
        if (simId === 'sim-btc-dominance') return { trend: 'up', btcd: 58, adjStable: true };
        if (simId === 'sim-etf-flows') return { flowM: 350, price: 95000, basisPct: 20 };
        if (simId === 'sim-onchain-mvrv') return { spot: 95000, realized: 42000, netflow: -25000, etfFilter: true };
        if (simId === 'sim-self-custody') return { usdVal: 35000, freq: 'monthly', checks: { tfa: true, metal: true, test: true, phish: false } };
        if (simId === 'sim-sessions-cme') return { hourKst: 22.5, friClose: 95000, monOpen: 97500 };
        if (simId === 'sim-mempool-utxo') return { addr: 'segwit', inputs: 10, outputs: 1, rate: 20, price: 95000 };
        if (simId === 'sim-macro-liquidity') return { nom: 4.2, bei: 2.3, m2: 5.0, dxy: 103.0 };
        if (simId === 'sim-mdd-rebalancing') return { dd: 50, capUsd: 10000, lev: 1, weight: 10, method: 'band' };
        return {};
      }

      function getState(simId, lang) {
        if (!SIM_STATE[simId]) {
          SIM_STATE[simId] = getDefaultState(simId, lang);
        } else if (simId === 'sim-fear-greed' && !SIM_STATE[simId].amountEdited && SIM_STATE[simId].amountLang !== lang) {
          SIM_STATE[simId].amount = lang === 'en' ? 1000 : (lang === 'ja' ? 150000 : (lang === 'zh' ? 7000 : 1000000));
          SIM_STATE[simId].amountLang = lang;
        }
        return SIM_STATE[simId];
      }

      function setValText(root, key, text) {
        const node = root.querySelector('[data-sim-val="' + key + '"]');
        if (node) node.textContent = text;
      }

      function syncRangeProgress(inp, explicitVal) {
        if (!inp) return;
        const min = Number(inp.min);
        const max = Number(inp.max);
        const v = Number(explicitVal != null ? explicitVal : inp.value);
        if (explicitVal != null && String(inp.value) !== String(v)) {
          inp.value = String(v);
        }
        const pct = (Number.isFinite(min) && Number.isFinite(max) && max > min)
          ? simClamp(((v - min) / (max - min)) * 100, 0, 100)
          : 0;
        if (inp.style && typeof inp.style.setProperty === 'function') {
          inp.style.setProperty('--val-pct', pct.toFixed(2) + '%');
        }
        if (typeof inp.setAttribute === 'function') {
          inp.setAttribute('aria-valuenow', String(v));
        }
      }

      function setActiveClass(btn, isOn) {
        if (!btn || !btn.classList) return;
        btn.classList.toggle('active', Boolean(isOn));
        btn.classList.toggle('is-active', Boolean(isOn));
      }

      function createSimFearGreed() {
        function update(el, lang) {
          const t = SIM_I18N['sim-fear-greed'][lang] || SIM_I18N['sim-fear-greed'].ko;
          const st = getState('sim-fear-greed', lang);
          const idx = simClamp(st.index, 0, 100);
          const amt = Math.max(0, Number(st.amount) || 0);
          const zone = t.zones.find(function (z) { return idx <= z.max; }) || t.zones[t.zones.length - 1];
          const adjAmt = Math.round(amt * zone.mult);

          setValText(el, 'index', String(idx));
          syncRangeProgress(el.querySelector('#sim-fg-range'));
          el.querySelectorAll('[data-fg-val]').forEach(function (btn) {
            setActiveClass(btn, idx === Number(btn.getAttribute('data-fg-val')));
          });

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-gauge-wrap">'
              +    renderGaugeSvg(idx, 'sim-fg-grad', t.title + ': ' + idx, '#F7931A')
              + '  <div class="gd-gauge-readout"><span class="gd-gauge-val">' + idx + '</span><span class="pill ' + simEsc(zone.tone) + '">' + simEsc(zone.name) + '</span></div>'
              + '</div>'
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiZone) + '</small><strong>' + simEsc(zone.name) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMult) + '</small><strong class="is-accent">' + simEsc(zone.action) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiAdj) + '</small><strong>' + simEsc(t.curPrefix + fmtNum(adjAmt, 0) + t.curSuffix) + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(zone.note) + '</div>'
              + '<p class="gd-sim-disc">' + simEsc(t.disc) + '</p>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-fear-greed'][lang] || SIM_I18N['sim-fear-greed'].ko;
          const st = getState('sim-fear-greed', lang);
          const idx = simClamp(st.index, 0, 100);
          const amt = Math.max(0, Number(st.amount) || 0);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-fg-range">' + simEsc(t.lblIndex) + '</label><strong class="gd-sim-val" data-sim-val="index">' + idx + '</strong></div>'
            + '    <input id="sim-fg-range" class="gd-sim-range" type="range" min="0" max="100" step="1" value="' + idx + '" />'
            + '    <div class="gd-sim-presets">' + t.presets.map(function (p) {
              return '<button type="button" class="gd-sim-chip' + (idx === p.val ? ' active is-active' : '') + '" data-fg-val="' + p.val + '">' + simEsc(p.label) + '</button>';
            }).join('') + '</div>'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-fg-amt">' + simEsc(t.lblAmount) + '</label></div>'
            + '    <input id="sim-fg-amt" class="gd-sim-input" type="number" min="0" step="100" value="' + amt + '" inputmode="numeric" />'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-fear-greed');
          el.setAttribute('data-sim-lang', lang);

          const rEl = el.querySelector('#sim-fg-range');
          if (rEl) rEl.addEventListener('input', function () {
            st.index = Number(rEl.value);
            update(el, lang);
          });
          const aEl = el.querySelector('#sim-fg-amt');
          if (aEl) {
            const onAmt = function () {
              st.amount = Math.max(0, Number(aEl.value) || 0);
              st.amountEdited = true;
              update(el, lang);
            };
            aEl.addEventListener('input', onAmt);
            aEl.addEventListener('change', onAmt);
          }
          el.querySelectorAll('[data-fg-val]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.index = Number(btn.getAttribute('data-fg-val'));
              syncRangeProgress(rEl, st.index);
              update(el, lang);
            });
          });

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimHalving() {
        function update(el, lang) {
          const t = SIM_I18N['sim-halving'][lang] || SIM_I18N['sim-halving'].ko;
          const st = getState('sim-halving', lang);
          const ep = t.epochs.find(function (e) { return e.id === st.epochId; }) || t.epochs[3];
          const price = simClamp(st.price, 30000, 250000);
          const dailyBtc = ep.reward * 144;
          const dailyUsdM = (dailyBtc * price) / 1e6;
          const annualBtc = dailyBtc * 365;
          const inflationPct = (annualBtc / ep.circ) * 100;
          const goldPct = 1.7;
          const maxBar = Math.max(inflationPct, goldPct, 2.5);
          const btcBarW = simClamp((inflationPct / maxBar) * 100, 4, 100);
          const goldBarW = simClamp((goldPct / maxBar) * 100, 4, 100);
          const statusMsg = inflationPct < goldPct ? t.belowGold : t.aboveGold;

          setValText(el, 'block', 'Block ' + ep.block);
          setValText(el, 'price', '$' + fmtNum(price, 0));
          syncRangeProgress(el.querySelector('#sim-hlv-price'));
          el.querySelectorAll('[data-ep-id]').forEach(function (btn) {
            setActiveClass(btn, Number(btn.getAttribute('data-ep-id')) === ep.id);
          });

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-sim-kpis is-4">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiReward) + '</small><strong class="is-accent">' + ep.reward + ' BTC</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiDailyBtc) + '</small><strong>' + fmtNum(dailyBtc, 0) + ' BTC</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiDailyUsd) + '</small><strong>$' + fmtNum(dailyUsdM, 1) + 'M</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMined) + '</small><strong>' + fmtNum(ep.minedPct, 1) + '%</strong></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong><span class="pill ' + (inflationPct < goldPct ? 'pill-green' : 'pill-orange') + '">' + simEsc(statusMsg) + '</span></div>'
              + '  <div class="gd-bars">'
              + '    <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.barBtc) + '</span><span class="gd-bar-meta">' + fmtNum(inflationPct, 2) + '% / yr</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-btc" style="width:' + btcBarW.toFixed(1) + '%;"></div></div></div>'
              + '    <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.barGold) + '</span><span class="gd-bar-meta">~' + fmtNum(goldPct, 1) + '% / yr</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-gold" style="width:' + goldBarW.toFixed(1) + '%;"></div></div></div>'
              + '  </div>'
              + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-halving'][lang] || SIM_I18N['sim-halving'].ko;
          const st = getState('sim-halving', lang);
          const ep = t.epochs.find(function (e) { return e.id === st.epochId; }) || t.epochs[3];
          const price = simClamp(st.price, 30000, 250000);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblEpoch) + '</span><strong class="gd-sim-val" data-sim-val="block">Block ' + simEsc(ep.block) + '</strong></div>'
            + '    <div class="gd-sim-presets">' + t.epochs.map(function (e) {
              return '<button type="button" class="gd-sim-chip' + (e.id === ep.id ? ' active is-active' : '') + '" data-ep-id="' + e.id + '">' + simEsc(e.label) + '</button>';
            }).join('') + '</div>'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-hlv-price">' + simEsc(t.lblPrice) + '</label><strong class="gd-sim-val" data-sim-val="price">$' + fmtNum(price, 0) + '</strong></div>'
            + '    <input id="sim-hlv-price" class="gd-sim-range" type="range" min="30000" max="250000" step="5000" value="' + price + '" />'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-halving');
          el.setAttribute('data-sim-lang', lang);

          el.querySelectorAll('[data-ep-id]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.epochId = Number(btn.getAttribute('data-ep-id'));
              update(el, lang);
            });
          });
          const pEl = el.querySelector('#sim-hlv-price');
          if (pEl) pEl.addEventListener('input', function () {
            st.price = Number(pEl.value);
            update(el, lang);
          });

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimExchangeCost() {
        function update(el, lang) {
          const t = SIM_I18N['sim-exchange-cost'][lang] || SIM_I18N['sim-exchange-cost'].ko;
          const st = getState('sim-exchange-cost', lang);
          const globalPrice = simClamp(st.globalPrice, 50000, 200000);
          const fx = simClamp(st.fx, 1200, 1600);
          const kimp = simClamp(st.kimp, -5, 15);
          const amtKrw = simClamp(st.amtKrw, 1000000, 50000000);

          const globalBaseKrw = globalPrice * fx;
          const globalEffKrw = globalBaseKrw * 1.001; // 0.10% Binance spot fee
          const slippageRate = 0.0002 + ((amtKrw / 1e7) * 0.0004); // modest KRW orderbook slippage
          const upbitEffKrw = globalBaseKrw * (1 + kimp / 100) * (1 + 0.0005 + slippageRate);
          const diffKrw = upbitEffKrw - globalEffKrw;
          const diffPct = (diffKrw / globalEffKrw) * 100;

          const upbitSats = Math.round((amtKrw / upbitEffKrw) * 1e8);
          const globalSats = Math.round((amtKrw / globalEffKrw) * 1e8);
          const satsDiff = upbitSats - globalSats;

          const stratText = kimp < 0 ? t.stratNeg : (kimp <= 4 ? t.stratNorm : t.stratHigh);
          const amtUsd = Math.round(amtKrw / fx);

          setValText(el, 'globalPrice', '$' + fmtNum(globalPrice, 0));
          setValText(el, 'fx', fmtNum(fx, 0) + ' KRW');
          setValText(el, 'kimp', fmtSigned(kimp, 1, '%'));
          setValText(el, 'amtKrw', '₩' + fmtNum(amtKrw, 0) + ' (~$' + fmtNum(amtUsd, 0) + ')');
          syncRangeProgress(el.querySelector('#sim-ex-global'));
          syncRangeProgress(el.querySelector('#sim-ex-fx'));
          syncRangeProgress(el.querySelector('#sim-ex-kimp'));
          syncRangeProgress(el.querySelector('#sim-ex-amt'));

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-sim-kpis is-4">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiUpbit) + '</small><strong class="is-accent">₩' + fmtNum(Math.round(upbitEffKrw), 0) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiGlobal) + '</small><strong>₩' + fmtNum(Math.round(globalEffKrw), 0) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiSpread) + '</small><strong>' + fmtSigned(diffPct, 2, '%') + ' (' + (diffKrw >= 0 ? '+₩' : '-₩') + fmtNum(Math.abs(Math.round(diffKrw)), 0) + ')</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiSats) + '</small><strong>' + fmtSigned(satsDiff, 0, ' Sats') + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(stratText) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-exchange-cost'][lang] || SIM_I18N['sim-exchange-cost'].ko;
          const st = getState('sim-exchange-cost', lang);
          const globalPrice = simClamp(st.globalPrice, 50000, 200000);
          const fx = simClamp(st.fx, 1200, 1600);
          const kimp = simClamp(st.kimp, -5, 15);
          const amtKrw = simClamp(st.amtKrw, 1000000, 50000000);
          const amtUsd = Math.round(amtKrw / fx);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls is-2col">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-ex-global">' + simEsc(t.lblGlobal) + '</label><strong class="gd-sim-val" data-sim-val="globalPrice">$' + fmtNum(globalPrice, 0) + '</strong></div>'
            + '    <input id="sim-ex-global" class="gd-sim-range" type="range" min="50000" max="200000" step="1000" value="' + globalPrice + '" />'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-ex-fx">' + simEsc(t.lblFx) + '</label><strong class="gd-sim-val" data-sim-val="fx">' + fmtNum(fx, 0) + ' KRW</strong></div>'
            + '    <input id="sim-ex-fx" class="gd-sim-range" type="range" min="1200" max="1600" step="5" value="' + fx + '" />'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-ex-kimp">' + simEsc(t.lblKimp) + '</label><strong class="gd-sim-val" data-sim-val="kimp">' + fmtSigned(kimp, 1, '%') + '</strong></div>'
            + '    <input id="sim-ex-kimp" class="gd-sim-range" type="range" min="-5" max="15" step="0.5" value="' + kimp + '" />'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-ex-amt">' + simEsc(t.lblAmt) + '</label><strong class="gd-sim-val" data-sim-val="amtKrw">₩' + fmtNum(amtKrw, 0) + ' (~$' + fmtNum(amtUsd, 0) + ')</strong></div>'
            + '    <input id="sim-ex-amt" class="gd-sim-range" type="range" min="1000000" max="50000000" step="1000000" value="' + amtKrw + '" />'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-exchange-cost');
          el.setAttribute('data-sim-lang', lang);

          const bindRange = function (id, key) {
            const inp = el.querySelector(id);
            if (inp) inp.addEventListener('input', function () {
              st[key] = Number(inp.value);
              update(el, lang);
            });
          };
          bindRange('#sim-ex-global', 'globalPrice');
          bindRange('#sim-ex-fx', 'fx');
          bindRange('#sim-ex-kimp', 'kimp');
          bindRange('#sim-ex-amt', 'amtKrw');

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimBtcDominance() {
        function update(el, lang) {
          const t = SIM_I18N['sim-btc-dominance'][lang] || SIM_I18N['sim-btc-dominance'].ko;
          const st = getState('sim-btc-dominance', lang);
          const btcd = simClamp(st.btcd, 35, 72);
          const stableShare = 8.5;
          const effShare = st.adjStable ? Math.min(99, (btcd / (100 - stableShare)) * 100) : btcd;
          const altShare = Math.max(0, 100 - btcd - stableShare);

          let phase;
          if (st.trend === 'up') {
            if (effShare >= 58) phase = t.phases.btcDom;
            else if (effShare >= 48) phase = t.phases.largeAlt;
            else phase = t.phases.altHeat;
          } else {
            if (effShare >= 55) phase = t.phases.riskOff;
            else phase = t.phases.capitulation;
          }

          const gaugePct = simClamp(((effShare - 35) / 40) * 100, 0, 100);

          setValText(el, 'btcd', fmtNum(btcd, 1) + '%');
          syncRangeProgress(el.querySelector('#sim-btcd-range'));
          el.querySelectorAll('[data-btcd-trend]').forEach(function (btn) {
            setActiveClass(btn, btn.getAttribute('data-btcd-trend') === st.trend);
          });
          const stbBtn = el.querySelector('[data-btcd-stable]');
          if (stbBtn) {
            setActiveClass(stbBtn, st.adjStable);
            stbBtn.textContent = st.adjStable ? t.stableOn : t.stableOff;
          }

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-gauge-wrap">'
              +    renderGaugeSvg(gaugePct, 'sim-btcd-grad', t.title + ': ' + fmtNum(effShare, 1) + '%', '#F7931A')
              + '  <div class="gd-gauge-readout"><span class="gd-gauge-val">' + fmtNum(effShare, 1) + '%</span><span class="pill ' + simEsc(phase.tone) + '">' + simEsc(phase.name) + '</span></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
              + '  <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
              + '    <div class="gd-stack-seg sem-btc" style="width:' + btcd.toFixed(1) + '%;"></div>'
              + '    <div class="gd-stack-seg sem-equities" style="width:' + altShare.toFixed(1) + '%;"></div>'
              + '    <div class="gd-stack-seg sem-silver" style="width:' + stableShare.toFixed(1) + '%;"></div>'
              + '  </div>'
              + '  <div class="gd-stack-legend">'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-btc"></span><span>' + simEsc(t.segBtc) + '</span></span><span class="gd-legend-val">' + fmtNum(btcd, 1) + '%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-equities"></span><span>' + simEsc(t.segAlt) + '</span></span><span class="gd-legend-val">' + fmtNum(altShare, 1) + '%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-silver"></span><span>' + simEsc(t.segStable) + '</span></span><span class="gd-legend-val">' + fmtNum(stableShare, 1) + '%</span></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(phase.desc) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-btc-dominance'][lang] || SIM_I18N['sim-btc-dominance'].ko;
          const st = getState('sim-btc-dominance', lang);
          const btcd = simClamp(st.btcd, 35, 72);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblTrend) + '</span></div>'
            + '    <div class="gd-sim-presets">'
            + '      <button type="button" class="gd-sim-chip' + (st.trend === 'up' ? ' active is-active' : '') + '" data-btcd-trend="up">' + simEsc(t.trendUp) + '</button>'
            + '      <button type="button" class="gd-sim-chip' + (st.trend === 'down' ? ' active is-active' : '') + '" data-btcd-trend="down">' + simEsc(t.trendDown) + '</button>'
            + '      <button type="button" class="gd-sim-chip' + (st.adjStable ? ' active is-active' : '') + '" data-btcd-stable="toggle">' + simEsc(st.adjStable ? t.stableOn : t.stableOff) + '</button>'
            + '    </div>'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-btcd-range">' + simEsc(t.lblBtcd) + '</label><strong class="gd-sim-val" data-sim-val="btcd">' + fmtNum(btcd, 1) + '%</strong></div>'
            + '    <input id="sim-btcd-range" class="gd-sim-range" type="range" min="35" max="72" step="0.5" value="' + btcd + '" />'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-btc-dominance');
          el.setAttribute('data-sim-lang', lang);

          el.querySelectorAll('[data-btcd-trend]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.trend = btn.getAttribute('data-btcd-trend');
              update(el, lang);
            });
          });
          const stbBtn = el.querySelector('[data-btcd-stable]');
          if (stbBtn) stbBtn.addEventListener('click', function () {
            st.adjStable = !st.adjStable;
            update(el, lang);
          });
          const rEl = el.querySelector('#sim-btcd-range');
          if (rEl) rEl.addEventListener('input', function () {
            st.btcd = Number(rEl.value);
            update(el, lang);
          });

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimEtfFlows() {
        function update(el, lang) {
          const t = SIM_I18N['sim-etf-flows'][lang] || SIM_I18N['sim-etf-flows'].ko;
          const st = getState('sim-etf-flows', lang);
          const flowM = simClamp(st.flowM, -500, 1500);
          const price = simClamp(st.price, 50000, 200000);
          const basisPct = simClamp(st.basisPct, 0, 50);

          const nominalBtc = (flowM * 1e6) / price;
          const dirPct = 100 - basisPct;
          const dirBtc = nominalBtc > 0 ? nominalBtc * (dirPct / 100) : nominalBtc;
          const absorbMult = dirBtc / 450;

          let noteText;
          if (flowM < 0) noteText = t.noteOut;
          else if (absorbMult >= 3) noteText = t.noteStrong;
          else if (absorbMult >= 1) noteText = t.noteMild;
          else noteText = t.noteFlat;

          setValText(el, 'flowM', (flowM >= 0 ? '+$' : '-$') + fmtNum(Math.abs(flowM), 0) + 'M');
          setValText(el, 'price', '$' + fmtNum(price, 0));
          setValText(el, 'basisPct', basisPct + '%');
          syncRangeProgress(el.querySelector('#sim-etf-flow'));
          syncRangeProgress(el.querySelector('#sim-etf-price'));
          syncRangeProgress(el.querySelector('#sim-etf-basis'));

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiNominal) + '</small><strong>' + fmtSigned(Math.round(nominalBtc), 0, ' BTC') + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiNet) + '</small><strong class="is-accent">' + fmtSigned(Math.round(dirBtc), 0, ' BTC') + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMult) + '</small><strong class="is-accent">' + fmtSigned(absorbMult, 1, 'x') + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
              + '  <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
              + '    <div class="gd-stack-seg sem-btc" style="width:' + dirPct + '%;"></div>'
              + '    <div class="gd-stack-seg sem-bonds" style="width:' + basisPct + '%;"></div>'
              + '  </div>'
              + '  <div class="gd-stack-legend">'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-btc"></span><span>' + simEsc(t.segDir) + '</span></span><span class="gd-legend-val">' + dirPct + '%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-bonds"></span><span>' + simEsc(t.segHedge) + '</span></span><span class="gd-legend-val">' + basisPct + '%</span></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(noteText) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-etf-flows'][lang] || SIM_I18N['sim-etf-flows'].ko;
          const st = getState('sim-etf-flows', lang);
          const flowM = simClamp(st.flowM, -500, 1500);
          const price = simClamp(st.price, 50000, 200000);
          const basisPct = simClamp(st.basisPct, 0, 50);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-etf-flow">' + simEsc(t.lblFlow) + '</label><strong class="gd-sim-val" data-sim-val="flowM">' + (flowM >= 0 ? '+$' : '-$') + fmtNum(Math.abs(flowM), 0) + 'M</strong></div>'
            + '    <input id="sim-etf-flow" class="gd-sim-range" type="range" min="-500" max="1500" step="25" value="' + flowM + '" />'
            + '  </div>'
            + '  <div class="gd-sim-controls is-2col">'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-etf-price">' + simEsc(t.lblPrice) + '</label><strong class="gd-sim-val" data-sim-val="price">$' + fmtNum(price, 0) + '</strong></div>'
            + '      <input id="sim-etf-price" class="gd-sim-range" type="range" min="50000" max="200000" step="1000" value="' + price + '" />'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-etf-basis">' + simEsc(t.lblBasis) + '</label><strong class="gd-sim-val" data-sim-val="basisPct">' + basisPct + '%</strong></div>'
            + '      <input id="sim-etf-basis" class="gd-sim-range" type="range" min="0" max="50" step="5" value="' + basisPct + '" />'
            + '    </div>'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-etf-flows');
          el.setAttribute('data-sim-lang', lang);

          const bindR = function (id, key) {
            const inp = el.querySelector(id);
            if (inp) inp.addEventListener('input', function () {
              st[key] = Number(inp.value);
              update(el, lang);
            });
          };
          bindR('#sim-etf-flow', 'flowM');
          bindR('#sim-etf-price', 'price');
          bindR('#sim-etf-basis', 'basisPct');

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimOnchainMvrv() {
        function update(el, lang) {
          const t = SIM_I18N['sim-onchain-mvrv'][lang] || SIM_I18N['sim-onchain-mvrv'].ko;
          const st = getState('sim-onchain-mvrv', lang);
          const spot = simClamp(st.spot, 30000, 250000);
          const realized = simClamp(st.realized, 20000, 80000);
          const rawFlow = simClamp(st.netflow, -80000, 80000);
          const adjFlow = st.etfFilter ? Math.round(rawFlow * 0.65) : rawFlow;

          const mvrv = spot / realized;
          const nuplPct = ((spot - realized) / spot) * 100;
          const zone = t.zones.find(function (z) { return mvrv <= z.max; }) || t.zones[t.zones.length - 1];
          const gaugePct = simClamp(((mvrv - 0.5) / 4.0) * 100, 0, 100);

          const isProfit = spot >= realized;
          const realShare = isProfit ? simClamp((realized / spot) * 100, 5, 100) : simClamp((spot / realized) * 100, 5, 100);
          const diffShare = Math.max(0, 100 - realShare);

          setValText(el, 'spot', '$' + fmtNum(spot, 0));
          setValText(el, 'realized', '$' + fmtNum(realized, 0));
          setValText(el, 'netflow', fmtSigned(rawFlow, 0, ' BTC'));
          syncRangeProgress(el.querySelector('#sim-oc-spot'));
          syncRangeProgress(el.querySelector('#sim-oc-real'));
          syncRangeProgress(el.querySelector('#sim-oc-flow'));
          const fltBtn = el.querySelector('[data-oc-filter]');
          if (fltBtn) {
            setActiveClass(fltBtn, st.etfFilter);
            fltBtn.textContent = st.etfFilter ? t.filterOn : t.filterOff;
          }

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-gauge-wrap">'
              +    renderGaugeSvg(gaugePct, 'sim-oc-grad', 'MVRV ' + fmtNum(mvrv, 2), '#F7931A')
              + '  <div class="gd-gauge-readout"><span class="gd-gauge-val">' + fmtNum(mvrv, 2) + 'x</span><span class="pill ' + simEsc(zone.tone) + '">' + simEsc(zone.name) + '</span></div>'
              + '</div>'
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMvrv) + '</small><strong class="is-accent">' + fmtNum(mvrv, 2) + 'x</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiNupl) + '</small><strong>' + fmtSigned(nuplPct, 1, '%') + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiFlow) + '</small><strong>' + fmtSigned(adjFlow, 0, ' BTC') + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
              + '  <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
              + '    <div class="gd-stack-seg sem-equities" style="width:' + realShare.toFixed(1) + '%;"></div>'
              + '    <div class="gd-stack-seg ' + (isProfit ? 'sem-btc' : 'sem-copper') + '" style="width:' + diffShare.toFixed(1) + '%;"></div>'
              + '  </div>'
              + '  <div class="gd-stack-legend">'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-equities"></span><span>' + simEsc(t.segReal) + '</span></span><span class="gd-legend-val">' + fmtNum(realShare, 1) + '%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch ' + (isProfit ? 'sem-btc' : 'sem-copper') + '"></span><span>' + simEsc(isProfit ? t.segProfit : t.segLoss) + '</span></span><span class="gd-legend-val">' + fmtNum(diffShare, 1) + '%</span></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(zone.desc) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-onchain-mvrv'][lang] || SIM_I18N['sim-onchain-mvrv'].ko;
          const st = getState('sim-onchain-mvrv', lang);
          const spot = simClamp(st.spot, 30000, 250000);
          const realized = simClamp(st.realized, 20000, 80000);
          const rawFlow = simClamp(st.netflow, -80000, 80000);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls is-2col">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-oc-spot">' + simEsc(t.lblSpot) + '</label><strong class="gd-sim-val" data-sim-val="spot">$' + fmtNum(spot, 0) + '</strong></div>'
            + '    <input id="sim-oc-spot" class="gd-sim-range" type="range" min="30000" max="250000" step="1000" value="' + spot + '" />'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-oc-real">' + simEsc(t.lblRealized) + '</label><strong class="gd-sim-val" data-sim-val="realized">$' + fmtNum(realized, 0) + '</strong></div>'
            + '    <input id="sim-oc-real" class="gd-sim-range" type="range" min="20000" max="80000" step="1000" value="' + realized + '" />'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-oc-flow">' + simEsc(t.lblNetflow) + '</label><strong class="gd-sim-val" data-sim-val="netflow">' + fmtSigned(rawFlow, 0, ' BTC') + '</strong></div>'
            + '    <input id="sim-oc-flow" class="gd-sim-range" type="range" min="-80000" max="80000" step="2500" value="' + rawFlow + '" />'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblFilter) + '</span></div>'
            + '    <button type="button" class="gd-sim-chip' + (st.etfFilter ? ' active is-active' : '') + '" data-oc-filter="toggle">' + simEsc(st.etfFilter ? t.filterOn : t.filterOff) + '</button>'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-onchain-mvrv');
          el.setAttribute('data-sim-lang', lang);

          const bindR = function (id, key) {
            const inp = el.querySelector(id);
            if (inp) inp.addEventListener('input', function () {
              st[key] = Number(inp.value);
              update(el, lang);
            });
          };
          bindR('#sim-oc-spot', 'spot');
          bindR('#sim-oc-real', 'realized');
          bindR('#sim-oc-flow', 'netflow');
          const fltBtn = el.querySelector('[data-oc-filter]');
          if (fltBtn) fltBtn.addEventListener('click', function () {
            st.etfFilter = !st.etfFilter;
            update(el, lang);
          });

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimSelfCustody() {
        function update(el, lang) {
          const t = SIM_I18N['sim-self-custody'][lang] || SIM_I18N['sim-self-custody'].ko;
          const st = getState('sim-self-custody', lang);
          const usdVal = simClamp(st.usdVal, 1000, 500000);
          const checks = st.checks || { tfa: true, metal: true, test: true, phish: false };
          let checkedCnt = 0;
          t.checks.forEach(function (c) { if (checks[c.id]) checkedCnt++; });

          const cadencePts = st.freq === 'long' ? 18 : (st.freq === 'monthly' ? 14 : 8);
          const bonusPts = (usdVal >= 20000 && checks.metal && checks.phish) ? 10 : (checks.tfa ? 6 : 0);
          const score = simClamp(checkedCnt * 18 + cadencePts + bonusPts, 0, 100);
          const tier = t.tiers.find(function (z) { return score <= z.max; }) || t.tiers[t.tiers.length - 1];

          let cex = 45, hot = 35, cold = 20;
          if (usdVal >= 100000) { cex = 5; hot = 5; cold = 90; }
          else if (usdVal >= 25000) { cex = 10; hot = 10; cold = 80; }
          else if (usdVal >= 5000) { cex = 20; hot = 20; cold = 60; }

          if (st.freq === 'active') {
            const shift = Math.min(cold, 20);
            cex += Math.round(shift * 0.75);
            hot += shift - Math.round(shift * 0.75);
            cold -= shift;
          } else if (st.freq === 'long') {
            const cDrop = Math.min(cex - 5, 5);
            const hDrop = Math.min(hot - 5, 5);
            cex -= Math.max(0, cDrop);
            hot -= Math.max(0, hDrop);
            cold = 100 - cex - hot;
          }

          setValText(el, 'usdVal', fmtFiatFromUsd(usdVal, lang, false));
          setValText(el, 'checkedCnt', checkedCnt + ' / 4');
          syncRangeProgress(el.querySelector('#sim-sc-val'));
          el.querySelectorAll('[data-sc-freq]').forEach(function (btn) {
            setActiveClass(btn, btn.getAttribute('data-sc-freq') === st.freq);
          });
          el.querySelectorAll('[data-sc-chk]').forEach(function (btn) {
            const cid = btn.getAttribute('data-sc-chk');
            const on = Boolean(checks[cid]);
            setActiveClass(btn, on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            const box = btn.querySelector('.gd-sim-check-box');
            if (box) box.textContent = on ? '✓' : '';
          });

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-gauge-wrap">'
              +    renderGaugeSvg(score, 'sim-sc-grad', t.title + ': ' + score, '#10B981')
              + '  <div class="gd-gauge-readout"><span class="gd-gauge-val">' + score + simEsc(t.scoreSuffix) + '</span><span class="pill ' + simEsc(tier.tone) + '">' + simEsc(tier.name) + '</span></div>'
              + '</div>'
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiScore) + '</small><strong class="is-accent">' + score + simEsc(t.scoreSuffix) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiTier) + '</small><strong>' + simEsc(tier.name) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiCold) + '</small><strong class="is-safe">' + cold + '%</strong></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
              + '  <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
              + '    <div class="gd-stack-seg sem-red" style="width:' + cex + '%;"></div>'
              + '    <div class="gd-stack-seg sem-blue" style="width:' + hot + '%;"></div>'
              + '    <div class="gd-stack-seg sem-emerald" style="width:' + cold + '%;"></div>'
              + '  </div>'
              + '  <div class="gd-stack-legend">'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-red"></span><span>' + simEsc(t.segCex) + '</span></span><span class="gd-legend-val">' + cex + '%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-blue"></span><span>' + simEsc(t.segHot) + '</span></span><span class="gd-legend-val">' + hot + '%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-emerald"></span><span>' + simEsc(t.segCold) + '</span></span><span class="gd-legend-val">' + cold + '%</span></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(tier.advice) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-self-custody'][lang] || SIM_I18N['sim-self-custody'].ko;
          const st = getState('sim-self-custody', lang);
          const usdVal = simClamp(st.usdVal, 1000, 500000);
          const checks = st.checks || { tfa: true, metal: true, test: true, phish: false };
          let checkedCnt = 0;
          t.checks.forEach(function (c) { if (checks[c.id]) checkedCnt++; });

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-sc-val">' + simEsc(t.lblValue) + '</label><strong class="gd-sim-val" data-sim-val="usdVal">' + simEsc(fmtFiatFromUsd(usdVal, lang, false)) + '</strong></div>'
            + '    <input id="sim-sc-val" class="gd-sim-range" type="range" min="1000" max="500000" step="1000" value="' + usdVal + '" />'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblFreq) + '</span></div>'
            + '    <div class="gd-sim-presets">' + t.freqs.map(function (f) {
              return '<button type="button" class="gd-sim-chip' + (st.freq === f.id ? ' active is-active' : '') + '" data-sc-freq="' + simEsc(f.id) + '">' + simEsc(f.label) + '</button>';
            }).join('') + '</div>'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblHygiene) + '</span><strong class="gd-sim-val" data-sim-val="checkedCnt">' + checkedCnt + ' / 4</strong></div>'
            + '    <div class="gd-sim-checks">' + t.checks.map(function (c) {
              const on = Boolean(checks[c.id]);
              return '<button type="button" class="gd-sim-check' + (on ? ' active is-active' : '') + '" data-sc-chk="' + simEsc(c.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">'
                + '<span class="gd-sim-check-box" aria-hidden="true">' + (on ? '✓' : '') + '</span>'
                + '<span>' + simEsc(c.label) + '</span></button>';
            }).join('') + '</div>'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-self-custody');
          el.setAttribute('data-sim-lang', lang);

          const vEl = el.querySelector('#sim-sc-val');
          if (vEl) vEl.addEventListener('input', function () {
            st.usdVal = Number(vEl.value);
            update(el, lang);
          });
          el.querySelectorAll('[data-sc-freq]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.freq = btn.getAttribute('data-sc-freq');
              update(el, lang);
            });
          });
          el.querySelectorAll('[data-sc-chk]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              const id = btn.getAttribute('data-sc-chk');
              st.checks[id] = !st.checks[id];
              update(el, lang);
            });
          });

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function fmtClock(h) {
        const norm = ((h % 24) + 24) % 24;
        const hh = Math.floor(norm);
        const mm = Math.round((norm - hh) * 60);
        return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
      }

      function createSimSessionsCme() {
        function update(el, lang) {
          const t = SIM_I18N['sim-sessions-cme'][lang] || SIM_I18N['sim-sessions-cme'].ko;
          const st = getState('sim-sessions-cme', lang);
          const hKst = simClamp(st.hourKst, 0, 23.5);
          const hUtc = (hKst - 9 + 24) % 24;
          const hEst = (hKst - 14 + 24) % 24;

          let sess;
          if (hKst >= 9 && hKst < 16) sess = t.sessions.asia;
          else if (hKst >= 16 && hKst < 22.5) sess = t.sessions.europe;
          else if (hKst >= 22.5 || hKst < 2) sess = t.sessions.overlap;
          else if (hKst >= 2 && hKst < 6) sess = t.sessions.usClose;
          else sess = t.sessions.quiet;

          const pinPct = ((hKst / 24) * 100).toFixed(1);

          const fri = simClamp(st.friClose, 50000, 150000);
          const mon = simClamp(st.monOpen, 50000, 150000);
          const gapUsd = mon - fri;
          const gapPct = (gapUsd / fri) * 100;
          const absPct = Math.abs(gapPct);

          const dirLabel = gapUsd > 0 ? t.dirUp : (gapUsd < 0 ? t.dirDown : t.dirFlat);
          const dirTone = gapUsd > 0 ? 'is-safe' : (gapUsd < 0 ? 'is-danger' : '');
          let gradeLabel = t.gradeSmall;
          let cmeNote = t.cmeNoteSmall;
          if (absPct > 3.0) { gradeLabel = t.gradeBig; cmeNote = t.cmeNoteBig; }
          else if (absPct >= 1.0) { gradeLabel = t.gradeMid; cmeNote = t.cmeNoteMid; }

          setValText(el, 'hourKst', fmtClock(hKst) + ' KST');
          setValText(el, 'friClose', '$' + fmtNum(fri, 0));
          setValText(el, 'monOpen', '$' + fmtNum(mon, 0));
          syncRangeProgress(el.querySelector('#sim-ses-hr'));
          syncRangeProgress(el.querySelector('#sim-cme-fri'));
          syncRangeProgress(el.querySelector('#sim-cme-mon'));
          el.querySelectorAll('[data-ses-hr]').forEach(function (btn) {
            setActiveClass(btn, Math.abs(hKst - Number(btn.getAttribute('data-ses-hr'))) < 0.01);
          });

          const outA = el.querySelector('[data-sim-output="a"]');
          if (outA) {
            outA.innerHTML = ''
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiKst) + '</small><strong class="is-accent">' + fmtClock(hKst) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiUtc) + '</small><strong>' + fmtClock(hUtc) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiEst) + '</small><strong>' + fmtClock(hEst) + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong><span class="pill ' + simEsc(sess.tone) + '">' + simEsc(sess.name) + '</span></div>'
              + '  <div class="gd-sim-timeline-wrap">'
              + '    <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
              + '      <div class="gd-stack-seg sem-purple" style="width:25%;"></div>'
              + '      <div class="gd-stack-seg sem-slate" style="width:12.5%;"></div>'
              + '      <div class="gd-stack-seg sem-emerald" style="width:29.2%;"></div>'
              + '      <div class="gd-stack-seg sem-blue" style="width:27.1%;"></div>'
              + '      <div class="gd-stack-seg sem-btc" style="width:6.2%;"></div>'
              + '    </div>'
              + '    <div class="gd-sim-timeline-pin" style="left:' + pinPct + '%;"></div>'
              + '    <div class="gd-sim-timeline-ticks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>'
              + '  </div>'
              + '  <div class="gd-stack-legend">'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-emerald"></span><span>' + simEsc(t.segAsia) + '</span></span><span class="gd-legend-val">21%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-blue"></span><span>' + simEsc(t.segEu) + '</span></span><span class="gd-legend-val">24%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-btc"></span><span>' + simEsc(t.segUsPm) + '</span></span><span class="gd-legend-val">Peak</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-purple"></span><span>' + simEsc(t.segUsAm) + '</span></span><span class="gd-legend-val">44% US</span></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(sess.note) + '</div>';
          }

          const outB = el.querySelector('[data-sim-output="b"]');
          if (outB) {
            outB.innerHTML = ''
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiDir) + '</small><strong class="' + dirTone + '">' + simEsc(dirLabel) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiSize) + '</small><strong class="is-accent">' + (gapUsd >= 0 ? '+$' : '-$') + fmtNum(Math.abs(gapUsd), 0) + ' (' + fmtSigned(gapPct, 2, '%') + ')</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiGrade) + '</small><strong>' + simEsc(gradeLabel) + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(cmeNote) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-sessions-cme'][lang] || SIM_I18N['sim-sessions-cme'].ko;
          const st = getState('sim-sessions-cme', lang);
          const hKst = simClamp(st.hourKst, 0, 23.5);
          const fri = simClamp(st.friClose, 50000, 150000);
          const mon = simClamp(st.monOpen, 50000, 150000);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<h3 class="gd-sim-part-title">' + simEsc(t.partATitle) + '</h3>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><label for="sim-ses-hr">' + simEsc(t.lblHour) + '</label><strong class="gd-sim-val" data-sim-val="hourKst">' + fmtClock(hKst) + ' KST</strong></div>'
            + '    <input id="sim-ses-hr" class="gd-sim-range" type="range" min="0" max="23.5" step="0.5" value="' + hKst + '" />'
            + '    <div class="gd-sim-presets">' + t.presets.map(function (p) {
              return '<button type="button" class="gd-sim-chip' + (Math.abs(hKst - p.val) < 0.01 ? ' active is-active' : '') + '" data-ses-hr="' + p.val + '">' + simEsc(p.label) + '</button>';
            }).join('') + '</div>'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output="a"></div>'
            + '<div class="gd-sim-divider">'
            + '  <h3 class="gd-sim-part-title">' + simEsc(t.partBTitle) + '</h3>'
            + '  <div class="gd-sim-controls is-2col">'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-cme-fri">' + simEsc(t.lblFri) + '</label><strong class="gd-sim-val" data-sim-val="friClose">$' + fmtNum(fri, 0) + '</strong></div>'
            + '      <input id="sim-cme-fri" class="gd-sim-range" type="range" min="50000" max="150000" step="500" value="' + fri + '" />'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-cme-mon">' + simEsc(t.lblMon) + '</label><strong class="gd-sim-val" data-sim-val="monOpen">$' + fmtNum(mon, 0) + '</strong></div>'
            + '      <input id="sim-cme-mon" class="gd-sim-range" type="range" min="50000" max="150000" step="500" value="' + mon + '" />'
            + '    </div>'
            + '  </div>'
            + '  <div class="gd-sim-output" data-sim-output="b"></div>'
            + '</div>';

          el.setAttribute('data-sim-mounted', 'sim-sessions-cme');
          el.setAttribute('data-sim-lang', lang);

          const hEl = el.querySelector('#sim-ses-hr');
          if (hEl) hEl.addEventListener('input', function () {
            st.hourKst = Number(hEl.value);
            update(el, lang);
          });
          el.querySelectorAll('[data-ses-hr]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.hourKst = Number(btn.getAttribute('data-ses-hr'));
              syncRangeProgress(hEl, st.hourKst);
              update(el, lang);
            });
          });
          const fEl = el.querySelector('#sim-cme-fri');
          if (fEl) fEl.addEventListener('input', function () {
            st.friClose = Number(fEl.value);
            update(el, lang);
          });
          const mEl = el.querySelector('#sim-cme-mon');
          if (mEl) mEl.addEventListener('input', function () {
            st.monOpen = Number(mEl.value);
            update(el, lang);
          });

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimMempoolUtxo() {
        function update(el, lang) {
          const t = SIM_I18N['sim-mempool-utxo'][lang] || SIM_I18N['sim-mempool-utxo'].ko;
          const st = getState('sim-mempool-utxo', lang);
          const addrObj = t.addrs.find(function (a) { return a.id === st.addr; }) || t.addrs[2];
          const inputs = simClamp(st.inputs, 1, 50);
          const outputs = st.outputs === 2 ? 2 : 1;
          const rate = simClamp(st.rate, 1, 150);
          const price = simClamp(st.price, 50000, 200000);

          const inVb = inputs * addrObj.inVb;
          const outVb = outputs * addrObj.outVb;
          const ovhVb = addrObj.ovh;
          const totalVb = Math.round(inVb + outVb + ovhVb);
          const feeSats = Math.round(totalVb * rate);
          const feeUsd = (feeSats / 1e8) * price;

          const inPct = (inVb / (inVb + outVb + ovhVb)) * 100;
          const outPct = (outVb / (inVb + outVb + ovhVb)) * 100;
          const ovhPct = Math.max(0, 100 - inPct - outPct);

          // Compare 100 sat/vB direct vs 5 sat/vB pre-consolidation + 100 sat/vB single spend
          const direct100Sats = totalVb * 100;
          let consolTotalSats = direct100Sats;
          if (inputs > 1) {
            const consolVb = Math.round(inputs * addrObj.inVb + addrObj.outVb + addrObj.ovh);
            const singleVb = Math.round(addrObj.inVb + outputs * addrObj.outVb + addrObj.ovh);
            consolTotalSats = consolVb * 5 + singleVb * 100;
          }
          const savedSats = Math.max(0, direct100Sats - consolTotalSats);
          const savedPct = direct100Sats > 0 ? Math.round((savedSats / direct100Sats) * 100) : 0;
          const savedUsd = (savedSats / 1e8) * price;
          const consolBarW = direct100Sats > 0 ? simClamp((consolTotalSats / direct100Sats) * 100, 6, 100) : 100;
          const noteMsg = inputs > 1 ? t.noteSaved.replace('{pct}', String(savedPct)) : t.noteSingle;

          setValText(el, 'inVb', addrObj.inVb + ' vB / in');
          setValText(el, 'inputs', inputs + ' UTXOs');
          setValText(el, 'rate', rate + ' sat/vB');
          setValText(el, 'price', '$' + fmtNum(price, 0));
          syncRangeProgress(el.querySelector('#sim-utxo-in'));
          syncRangeProgress(el.querySelector('#sim-utxo-rate'));
          syncRangeProgress(el.querySelector('#sim-utxo-price'));
          el.querySelectorAll('[data-utxo-addr]').forEach(function (btn) {
            setActiveClass(btn, btn.getAttribute('data-utxo-addr') === addrObj.id);
          });
          el.querySelectorAll('[data-utxo-out]').forEach(function (btn) {
            setActiveClass(btn, Number(btn.getAttribute('data-utxo-out')) === outputs);
          });
          el.querySelectorAll('[data-utxo-rate]').forEach(function (btn) {
            setActiveClass(btn, Number(btn.getAttribute('data-utxo-rate')) === rate);
          });

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-sim-kpis is-4">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiVb) + '</small><strong class="is-accent">' + fmtNum(totalVb, 0) + ' vB</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiSats) + '</small><strong>' + fmtNum(feeSats, 0) + ' sats</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiFiat) + '</small><strong>' + simEsc(fmtFiatFromUsd(feeUsd, lang, 2)) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiSave) + '</small><strong class="is-safe">' + fmtNum(savedSats, 0) + ' sats (' + simEsc(fmtFiatFromUsd(savedUsd, lang, 1)) + ')</strong></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
              + '  <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
              + '    <div class="gd-stack-seg sem-btc" style="width:' + inPct.toFixed(1) + '%;"></div>'
              + '    <div class="gd-stack-seg sem-blue" style="width:' + outPct.toFixed(1) + '%;"></div>'
              + '    <div class="gd-stack-seg sem-slate" style="width:' + ovhPct.toFixed(1) + '%;"></div>'
              + '  </div>'
              + '  <div class="gd-stack-legend">'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-btc"></span><span>' + simEsc(t.segIn) + '</span></span><span class="gd-legend-val">' + fmtNum(inVb, 1) + ' vB (' + fmtNum(inPct, 0) + '%)</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-blue"></span><span>' + simEsc(t.segOut) + '</span></span><span class="gd-legend-val">' + fmtNum(outVb, 0) + ' vB (' + fmtNum(outPct, 0) + '%)</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-slate"></span><span>' + simEsc(t.segOvh) + '</span></span><span class="gd-legend-val">' + fmtNum(ovhVb, 1) + ' vB</span></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.cmpTitle) + '</strong><span class="pill pill-green">-' + savedPct + '%</span></div>'
              + '  <div class="gd-bars">'
              + '    <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.cmpDirect) + '</span><span class="gd-bar-meta">' + fmtNum(direct100Sats, 0) + ' sats (' + simEsc(fmtFiatFromUsd((direct100Sats / 1e8) * price, lang, 1)) + ')</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-red" style="width:100%;"></div></div></div>'
              + '    <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.cmpConsol) + '</span><span class="gd-bar-meta">' + fmtNum(consolTotalSats, 0) + ' sats (' + simEsc(fmtFiatFromUsd((consolTotalSats / 1e8) * price, lang, 1)) + ')</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-emerald" style="width:' + consolBarW.toFixed(1) + '%;"></div></div></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(noteMsg) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-mempool-utxo'][lang] || SIM_I18N['sim-mempool-utxo'].ko;
          const st = getState('sim-mempool-utxo', lang);
          const addrObj = t.addrs.find(function (a) { return a.id === st.addr; }) || t.addrs[2];
          const inputs = simClamp(st.inputs, 1, 50);
          const outputs = st.outputs === 2 ? 2 : 1;
          const rate = simClamp(st.rate, 1, 150);
          const price = simClamp(st.price, 50000, 200000);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblAddr) + '</span><strong class="gd-sim-val" data-sim-val="inVb">' + addrObj.inVb + ' vB / in</strong></div>'
            + '    <div class="gd-sim-presets">' + t.addrs.map(function (a) {
              return '<button type="button" class="gd-sim-chip' + (a.id === addrObj.id ? ' active is-active' : '') + '" data-utxo-addr="' + simEsc(a.id) + '">' + simEsc(a.label) + '</button>';
            }).join('') + '</div>'
            + '  </div>'
            + '  <div class="gd-sim-controls is-2col">'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-utxo-in">' + simEsc(t.lblInputs) + '</label><strong class="gd-sim-val" data-sim-val="inputs">' + inputs + ' UTXOs</strong></div>'
            + '      <input id="sim-utxo-in" class="gd-sim-range" type="range" min="1" max="50" step="1" value="' + inputs + '" />'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><span>' + simEsc(t.lblOutputs) + '</span></div>'
            + '      <div class="gd-sim-presets">'
            + '        <button type="button" class="gd-sim-chip' + (outputs === 1 ? ' active is-active' : '') + '" data-utxo-out="1">' + simEsc(t.out1) + '</button>'
            + '        <button type="button" class="gd-sim-chip' + (outputs === 2 ? ' active is-active' : '') + '" data-utxo-out="2">' + simEsc(t.out2) + '</button>'
            + '      </div>'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-utxo-rate">' + simEsc(t.lblRate) + '</label><strong class="gd-sim-val" data-sim-val="rate">' + rate + ' sat/vB</strong></div>'
            + '      <input id="sim-utxo-rate" class="gd-sim-range" type="range" min="1" max="150" step="1" value="' + rate + '" />'
            + '      <div class="gd-sim-presets">' + t.ratePresets.map(function (p) {
              return '<button type="button" class="gd-sim-chip' + (rate === p.val ? ' active is-active' : '') + '" data-utxo-rate="' + p.val + '">' + simEsc(p.label) + '</button>';
            }).join('') + '</div>'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-utxo-price">' + simEsc(t.lblPrice) + '</label><strong class="gd-sim-val" data-sim-val="price">$' + fmtNum(price, 0) + '</strong></div>'
            + '      <input id="sim-utxo-price" class="gd-sim-range" type="range" min="50000" max="200000" step="1000" value="' + price + '" />'
            + '    </div>'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-mempool-utxo');
          el.setAttribute('data-sim-lang', lang);

          const rateInp = el.querySelector('#sim-utxo-rate');
          el.querySelectorAll('[data-utxo-addr]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.addr = btn.getAttribute('data-utxo-addr');
              update(el, lang);
            });
          });
          el.querySelectorAll('[data-utxo-out]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.outputs = Number(btn.getAttribute('data-utxo-out'));
              update(el, lang);
            });
          });
          el.querySelectorAll('[data-utxo-rate]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.rate = Number(btn.getAttribute('data-utxo-rate'));
              syncRangeProgress(rateInp, st.rate);
              update(el, lang);
            });
          });
          const bindR = function (id, key) {
            const inp = el.querySelector(id);
            if (inp) inp.addEventListener('input', function () {
              st[key] = Number(inp.value);
              update(el, lang);
            });
          };
          bindR('#sim-utxo-in', 'inputs');
          bindR('#sim-utxo-rate', 'rate');
          bindR('#sim-utxo-price', 'price');

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimMacroLiquidity() {
        function update(el, lang) {
          const t = SIM_I18N['sim-macro-liquidity'][lang] || SIM_I18N['sim-macro-liquidity'].ko;
          const st = getState('sim-macro-liquidity', lang);
          const nom = simClamp(st.nom, 2.0, 6.5);
          const bei = simClamp(st.bei, 1.5, 4.0);
          const m2 = simClamp(st.m2, -4.0, 14.0);
          const dxy = simClamp(st.dxy, 90, 115);

          const realYield = nom - bei;
          const sReal = simClamp(((3.5 - realYield) / 3.5) * 35, 0, 35);
          const sM2 = simClamp(((m2 + 4.0) / 18.0) * 40, 0, 40);
          const sDxy = simClamp(((115 - dxy) / 25.0) * 25, 0, 25);
          const score = Math.round(simClamp(sReal + sM2 + sDxy, 0, 100));
          const headPct = 100 - score;
          const regime = t.regimes.find(function (r) { return score <= r.max; }) || t.regimes[t.regimes.length - 1];

          setValText(el, 'nom', fmtNum(nom, 1) + '%');
          setValText(el, 'bei', fmtNum(bei, 1) + '%');
          setValText(el, 'm2', fmtSigned(m2, 1, '%'));
          setValText(el, 'dxy', fmtNum(dxy, 1));
          syncRangeProgress(el.querySelector('#sim-mac-nom'));
          syncRangeProgress(el.querySelector('#sim-mac-bei'));
          syncRangeProgress(el.querySelector('#sim-mac-m2'));
          syncRangeProgress(el.querySelector('#sim-mac-dxy'));
          el.querySelectorAll('[data-mac-pre]').forEach(function (btn) {
            const pid = btn.getAttribute('data-mac-pre');
            const p = t.presets.find(function (x) { return x.id === pid; });
            const act = Boolean(p) && Math.abs(nom - p.nom) < 0.05 && Math.abs(bei - p.bei) < 0.05 && Math.abs(m2 - p.m2) < 0.1 && Math.abs(dxy - p.dxy) < 0.1;
            setActiveClass(btn, act);
          });

          const out = el.querySelector('[data-sim-output]');
          if (out) {
            out.innerHTML = ''
              + '<div class="gd-gauge-wrap">'
              +    renderGaugeSvg(score, 'sim-mac-grad', t.title + ': ' + score, '#10B981')
              + '  <div class="gd-gauge-readout"><span class="gd-gauge-val">' + score + ' / 100</span><span class="pill ' + simEsc(regime.tone) + '">' + simEsc(regime.name) + '</span></div>'
              + '</div>'
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiReal) + '</small><strong class="' + (realYield <= 1.2 ? 'is-safe' : (realYield >= 2.2 ? 'is-danger' : 'is-accent')) + '">' + fmtSigned(realYield, 2, '%') + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiScore) + '</small><strong class="is-accent">' + score + ' / 100</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiRegime) + '</small><strong>' + simEsc(regime.name) + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
              + '  <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
              + '    <div class="gd-stack-seg sem-emerald" style="width:' + score + '%;"></div>'
              + '    <div class="gd-stack-seg sem-red" style="width:' + headPct + '%;"></div>'
              + '  </div>'
              + '  <div class="gd-stack-legend">'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-emerald"></span><span>' + simEsc(t.segTail) + '</span></span><span class="gd-legend-val">' + score + '%</span></div>'
              + '    <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-red"></span><span>' + simEsc(t.segHead) + '</span></span><span class="gd-legend-val">' + headPct + '%</span></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(regime.desc) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-macro-liquidity'][lang] || SIM_I18N['sim-macro-liquidity'].ko;
          const st = getState('sim-macro-liquidity', lang);
          const nom = simClamp(st.nom, 2.0, 6.5);
          const bei = simClamp(st.bei, 1.5, 4.0);
          const m2 = simClamp(st.m2, -4.0, 14.0);
          const dxy = simClamp(st.dxy, 90, 115);

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblPresets) + '</span></div>'
            + '    <div class="gd-sim-presets">' + t.presets.map(function (p) {
              const act = Math.abs(nom - p.nom) < 0.05 && Math.abs(bei - p.bei) < 0.05 && Math.abs(m2 - p.m2) < 0.1 && Math.abs(dxy - p.dxy) < 0.1;
              return '<button type="button" class="gd-sim-chip' + (act ? ' active is-active' : '') + '" data-mac-pre="' + simEsc(p.id) + '">' + simEsc(p.label) + '</button>';
            }).join('') + '</div>'
            + '  </div>'
            + '  <div class="gd-sim-controls is-2col">'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-mac-nom">' + simEsc(t.lblNom) + '</label><strong class="gd-sim-val" data-sim-val="nom">' + fmtNum(nom, 1) + '%</strong></div>'
            + '      <input id="sim-mac-nom" class="gd-sim-range" type="range" min="2.0" max="6.5" step="0.1" value="' + nom + '" />'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-mac-bei">' + simEsc(t.lblBei) + '</label><strong class="gd-sim-val" data-sim-val="bei">' + fmtNum(bei, 1) + '%</strong></div>'
            + '      <input id="sim-mac-bei" class="gd-sim-range" type="range" min="1.5" max="4.0" step="0.1" value="' + bei + '" />'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-mac-m2">' + simEsc(t.lblM2) + '</label><strong class="gd-sim-val" data-sim-val="m2">' + fmtSigned(m2, 1, '%') + '</strong></div>'
            + '      <input id="sim-mac-m2" class="gd-sim-range" type="range" min="-4" max="14" step="0.5" value="' + m2 + '" />'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-mac-dxy">' + simEsc(t.lblDxy) + '</label><strong class="gd-sim-val" data-sim-val="dxy">' + fmtNum(dxy, 1) + '</strong></div>'
            + '      <input id="sim-mac-dxy" class="gd-sim-range" type="range" min="90" max="115" step="0.5" value="' + dxy + '" />'
            + '    </div>'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output></div>';

          el.setAttribute('data-sim-mounted', 'sim-macro-liquidity');
          el.setAttribute('data-sim-lang', lang);

          const nomInp = el.querySelector('#sim-mac-nom');
          const beiInp = el.querySelector('#sim-mac-bei');
          const m2Inp = el.querySelector('#sim-mac-m2');
          const dxyInp = el.querySelector('#sim-mac-dxy');

          el.querySelectorAll('[data-mac-pre]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              const pid = btn.getAttribute('data-mac-pre');
              const p = t.presets.find(function (x) { return x.id === pid; });
              if (p) {
                st.nom = p.nom; st.bei = p.bei; st.m2 = p.m2; st.dxy = p.dxy;
                syncRangeProgress(nomInp, st.nom);
                syncRangeProgress(beiInp, st.bei);
                syncRangeProgress(m2Inp, st.m2);
                syncRangeProgress(dxyInp, st.dxy);
                update(el, lang);
              }
            });
          });
          const bindR = function (inp, key) {
            if (inp) inp.addEventListener('input', function () {
              st[key] = Number(inp.value);
              update(el, lang);
            });
          };
          bindR(nomInp, 'nom');
          bindR(beiInp, 'bei');
          bindR(m2Inp, 'm2');
          bindR(dxyInp, 'dxy');

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      function createSimMddRebalancing() {
        function update(el, lang) {
          const t = SIM_I18N['sim-mdd-rebalancing'][lang] || SIM_I18N['sim-mdd-rebalancing'].ko;
          const st = getState('sim-mdd-rebalancing', lang);
          const dd = simClamp(st.dd, 10, 85);
          const capUsd = simClamp(st.capUsd, 1000, 200000);
          const lev = [1, 2, 3, 5].indexOf(st.lev) !== -1 ? st.lev : 1;
          const weight = [5, 10, 20, 50].indexOf(st.weight) !== -1 ? st.weight : 10;
          const method = st.method === 'cal' ? 'cal' : 'band';

          const effLoss = lev === 1 ? dd : Math.min(100, dd * lev);
          const isLiq = lev > 1 && dd * lev >= 100;
          const remUsd = isLiq ? 0 : capUsd * (1 - effLoss / 100);
          const recPct = isLiq ? null : ((effLoss / 100) / (1 - effLoss / 100)) * 100;

          let stLabel = t.stSpot;
          let stTone = 'is-safe';
          if (isLiq) { stLabel = t.stLiq; stTone = 'is-danger'; }
          else if (lev > 1) { stLabel = t.stWarn; stTone = 'is-accent'; }

          // Part B: Portfolio defense & dip-buy rebalancing calculation (1x spot)
          const portDd = (weight / 100) * dd;
          const btcPost = capUsd * (weight / 100) * (1 - dd / 100);
          const cashPost = capUsd * (1 - weight / 100);
          const totalPost = btcPost + cashPost;
          const afterW = totalPost > 0 ? (btcPost / totalPost) * 100 : 0;
          const targetBtcPost = totalPost * (weight / 100);
          const rebalBuyUsd = Math.max(0, targetBtcPost - btcPost);

          const btcBarW = simClamp((dd / 85) * 100, 8, 100);
          const portBarW = simClamp((portDd / 85) * 100, 4, 100);
          const methodLabel = method === 'cal' ? t.mCal : t.mBand;
          const noteText = isLiq
            ? t.noteLiq.replace('{lev}', String(lev)).replace('{liqPt}', fmtNum(100 / lev, 0))
            : t.noteRebal
                .replace('{method}', methodLabel)
                .replace('{dd}', String(dd))
                .replace('{portDd}', fmtNum(portDd, 1))
                .replace('{afterW}', fmtNum(afterW, 1))
                .replace('{buyAmt}', fmtFiatFromUsd(rebalBuyUsd, lang, false));

          setValText(el, 'dd', '-' + dd + '%');
          setValText(el, 'capUsd', fmtFiatFromUsd(capUsd, lang, false));
          setValText(el, 'lev', lev + 'x');
          setValText(el, 'weight', weight + '%');
          syncRangeProgress(el.querySelector('#sim-mdd-dd'));
          syncRangeProgress(el.querySelector('#sim-mdd-cap'));
          el.querySelectorAll('[data-mdd-lev]').forEach(function (btn) {
            setActiveClass(btn, Number(btn.getAttribute('data-mdd-lev')) === lev);
          });
          el.querySelectorAll('[data-mdd-w]').forEach(function (btn) {
            setActiveClass(btn, Number(btn.getAttribute('data-mdd-w')) === weight);
          });
          el.querySelectorAll('[data-mdd-m]').forEach(function (btn) {
            setActiveClass(btn, btn.getAttribute('data-mdd-m') === method);
          });

          const outA = el.querySelector('[data-sim-output="a"]');
          if (outA) {
            outA.innerHTML = ''
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiRem) + '</small><strong class="' + (isLiq ? 'is-danger' : 'is-accent') + '">' + simEsc(fmtFiatFromUsd(remUsd, lang, false)) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiStatus) + '</small><strong class="' + stTone + '">' + simEsc(stLabel) + '</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiRec) + '</small><strong class="' + (isLiq ? 'is-danger' : '') + '">' + (isLiq ? simEsc(t.recLiq) : '+' + fmtNum(recPct, 1) + '%') + '</strong></div>'
              + '</div>';
          }

          const outB = el.querySelector('[data-sim-output="b"]');
          if (outB) {
            outB.innerHTML = ''
              + '<div class="gd-sim-subbox">'
              + '  <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
              + '  <div class="gd-bars">'
              + '    <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.barBtc) + '</span><span class="gd-bar-meta">-' + dd + '%</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-red" style="width:' + btcBarW.toFixed(1) + '%;"></div></div></div>'
              + '    <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.barPort) + ' (' + weight + '% BTC)</span><span class="gd-bar-meta">-' + fmtNum(portDd, 1) + '%</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-emerald" style="width:' + portBarW.toFixed(1) + '%;"></div></div></div>'
              + '  </div>'
              + '</div>'
              + '<div class="gd-sim-kpis">'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiPortDd) + '</small><strong class="is-safe">-' + fmtNum(portDd, 1) + '%</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiAfterW) + '</small><strong>' + fmtNum(afterW, 1) + '%</strong></div>'
              + '  <div class="gd-sim-kpi"><small>' + simEsc(t.kpiRebalBuy) + '</small><strong class="is-accent">' + simEsc(fmtFiatFromUsd(rebalBuyUsd, lang, false)) + '</strong></div>'
              + '</div>'
              + '<div class="gd-sim-note">' + simEsc(noteText) + '</div>';
          }
        }

        function mount(el, lang) {
          const t = SIM_I18N['sim-mdd-rebalancing'][lang] || SIM_I18N['sim-mdd-rebalancing'].ko;
          const st = getState('sim-mdd-rebalancing', lang);
          const dd = simClamp(st.dd, 10, 85);
          const capUsd = simClamp(st.capUsd, 1000, 200000);
          const lev = [1, 2, 3, 5].indexOf(st.lev) !== -1 ? st.lev : 1;
          const weight = [5, 10, 20, 50].indexOf(st.weight) !== -1 ? st.weight : 10;
          const method = st.method === 'cal' ? 'cal' : 'band';

          el.innerHTML = ''
            + '<div class="gd-sim-head">'
            + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
            + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
            + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
            + '</div>'
            + '<h3 class="gd-sim-part-title">' + simEsc(t.partATitle) + '</h3>'
            + '<div class="gd-sim-controls">'
            + '  <div class="gd-sim-controls is-2col">'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-mdd-dd">' + simEsc(t.lblDd) + '</label><strong class="gd-sim-val" data-sim-val="dd">-' + dd + '%</strong></div>'
            + '      <input id="sim-mdd-dd" class="gd-sim-range" type="range" min="10" max="85" step="5" value="' + dd + '" />'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><label for="sim-mdd-cap">' + simEsc(t.lblCap) + '</label><strong class="gd-sim-val" data-sim-val="capUsd">' + simEsc(fmtFiatFromUsd(capUsd, lang, false)) + '</strong></div>'
            + '      <input id="sim-mdd-cap" class="gd-sim-range" type="range" min="1000" max="200000" step="1000" value="' + capUsd + '" />'
            + '    </div>'
            + '  </div>'
            + '  <div class="gd-sim-field">'
            + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblLev) + '</span><strong class="gd-sim-val" data-sim-val="lev">' + lev + 'x</strong></div>'
            + '    <div class="gd-sim-presets">' + t.levs.map(function (lv) {
              return '<button type="button" class="gd-sim-chip' + (lev === lv.val ? ' active is-active' : '') + '" data-mdd-lev="' + lv.val + '">' + simEsc(lv.label) + '</button>';
            }).join('') + '</div>'
            + '  </div>'
            + '</div>'
            + '<div class="gd-sim-output" data-sim-output="a"></div>'
            + '<div class="gd-sim-divider">'
            + '  <h3 class="gd-sim-part-title">' + simEsc(t.partBTitle) + '</h3>'
            + '  <div class="gd-sim-controls is-2col">'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><span>' + simEsc(t.lblWeight) + '</span><strong class="gd-sim-val" data-sim-val="weight">' + weight + '%</strong></div>'
            + '      <div class="gd-sim-presets">' + [5, 10, 20, 50].map(function (w) {
              return '<button type="button" class="gd-sim-chip' + (weight === w ? ' active is-active' : '') + '" data-mdd-w="' + w + '">' + w + '%</button>';
            }).join('') + '</div>'
            + '    </div>'
            + '    <div class="gd-sim-field">'
            + '      <div class="gd-sim-label-row"><span>' + simEsc(t.lblMethod) + '</span></div>'
            + '      <div class="gd-sim-presets">'
            + '        <button type="button" class="gd-sim-chip' + (method === 'cal' ? ' active is-active' : '') + '" data-mdd-m="cal">' + simEsc(t.mCal) + '</button>'
            + '        <button type="button" class="gd-sim-chip' + (method === 'band' ? ' active is-active' : '') + '" data-mdd-m="band">' + simEsc(t.mBand) + '</button>'
            + '      </div>'
            + '    </div>'
            + '  </div>'
            + '  <div class="gd-sim-output" data-sim-output="b"></div>'
            + '</div>';

          el.setAttribute('data-sim-mounted', 'sim-mdd-rebalancing');
          el.setAttribute('data-sim-lang', lang);

          const ddEl = el.querySelector('#sim-mdd-dd');
          if (ddEl) ddEl.addEventListener('input', function () {
            st.dd = Number(ddEl.value);
            update(el, lang);
          });
          const capEl = el.querySelector('#sim-mdd-cap');
          if (capEl) capEl.addEventListener('input', function () {
            st.capUsd = Number(capEl.value);
            update(el, lang);
          });
          el.querySelectorAll('[data-mdd-lev]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.lev = Number(btn.getAttribute('data-mdd-lev'));
              update(el, lang);
            });
          });
          el.querySelectorAll('[data-mdd-w]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.weight = Number(btn.getAttribute('data-mdd-w'));
              update(el, lang);
            });
          });
          el.querySelectorAll('[data-mdd-m]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              st.method = btn.getAttribute('data-mdd-m');
              update(el, lang);
            });
          });

          update(el, lang);
        }

        return { mount: mount, update: update };
      }

      const SIMS = {
        'sim-fear-greed': createSimFearGreed(),
        'sim-halving': createSimHalving(),
        'sim-exchange-cost': createSimExchangeCost(),
        'sim-btc-dominance': createSimBtcDominance(),
        'sim-etf-flows': createSimEtfFlows(),
        'sim-onchain-mvrv': createSimOnchainMvrv(),
        'sim-self-custody': createSimSelfCustody(),
        'sim-sessions-cme': createSimSessionsCme(),
        'sim-mempool-utxo': createSimMempoolUtxo(),
        'sim-macro-liquidity': createSimMacroLiquidity(),
        'sim-mdd-rebalancing': createSimMddRebalancing(),
      };

      function mountAll(lang) {
        activeLang = lang || activeLang || 'ko';
        document.querySelectorAll('.gd-sim-card[data-sim-id]').forEach(function (el) {
          const simId = el.getAttribute('data-sim-id');
          const sim = SIMS[simId];
          if (!sim) return;
          if (el.getAttribute('data-sim-mounted') === simId && el.getAttribute('data-sim-lang') === activeLang) {
            sim.update(el, activeLang);
          } else {
            sim.mount(el, activeLang);
          }
        });
      }

      window.SatsPulseGuideSims = {
        mountAll: mountAll,
        ids: Object.keys(SIMS),
      };
    })();
