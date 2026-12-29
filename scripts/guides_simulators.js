    /* SatsPulse Official Guide Interactive Simulator Engine (Ticket 4E-1: 6 Simulators, 4 Languages) */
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
          + '<stop offset="0%" stop-color="#E11D48"/>'
          + '<stop offset="35%" stop-color="#F7931A"/>'
          + '<stop offset="68%" stop-color="#0284C7"/>'
          + '<stop offset="100%" stop-color="#059669"/>'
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
              { max: 55, name: '중립', tone: 'pill-blue', mult: 1.0, action: '1.0x 정액 유지', note: '시장 심리가 균형 상태입니다. 감정 개입 없이 사전에 정한 기준 적립액(1.0x)을 기계적으로 유지하는 구간입니다.' },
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
              { max: 55, name: 'Neutral', tone: 'pill-blue', mult: 1.0, action: '1.0x Baseline DCA', note: 'Balanced sentiment regime. Maintain your systematic 1.0x baseline schedule without discretionary tilt.' },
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
              { max: 44, name: '恐怖', tone: 'pill-orange', mult: 1.25, action: '1.25x 緩やか増額', note: '慎重姿勢が優勢な局面です。定期積立に25%上乗せすることで平均取得単価を抑えやすくなります。' },
              { max: 55, name: '中立', tone: 'pill-blue', mult: 1.0, action: '1.0x 基準維持', note: '市場心理が均衡しています。感情を排し、事前の基準額（1.0x）を淡々と継続する局面です。' },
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
              { max: 55, name: '中性', tone: 'pill-blue', mult: 1.0, action: '1.0x 基准执行', note: '多空情绪均衡。按既定纪律保持 1.0 倍基准定投，无需额外情绪干预。' },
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
            title: '米国現物ETF 機関需給・吸収倍率シミュレーター',
            sub: '日次ETF純流入・BTC価格・CMEベーシス取引ヘッジ比率から、日次新規採掘量（450 BTC）に対する実質吸収倍率を算出します。',
            lblFlow: '日次現物ETF純流入 (百万USD)',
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
            title: '美国现货 ETF 机构吸收倍数模拟器',
            sub: '结合日净流入、BTC 价格与 CME 基差套利对冲占比，测算相对日新增挖矿量（450 BTC）的真实方向性吸收倍数。',
            lblFlow: '日现货 ETF 净流入 (百万美元)',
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
      };

      function getDefaultState(simId, lang) {
        if (simId === 'sim-fear-greed') {
          const defaultAmt = lang === 'en' ? 1000 : (lang === 'ja' ? 150000 : (lang === 'zh' ? 7000 : 1000000));
          return { index: 28, amount: defaultAmt, amountLang: lang };
        }
        if (simId === 'sim-halving') return { epochId: 4, price: 95000 };
        if (simId === 'sim-exchange-cost') return { globalPrice: 95000, fx: 1440, kimp: 2.5, amtKrw: 10000000 };
        if (simId === 'sim-btc-dominance') return { trend: 'up', btcd: 58, adjStable: true };
        if (simId === 'sim-etf-flows') return { flowM: 350, price: 95000, basisPct: 20 };
        if (simId === 'sim-onchain-mvrv') return { spot: 95000, realized: 42000, netflow: -25000, etfFilter: true };
        return {};
      }

      function getState(simId, lang) {
        if (!SIM_STATE[simId]) {
          SIM_STATE[simId] = getDefaultState(simId, lang);
        }
        return SIM_STATE[simId];
      }

      function renderSimFearGreed(el, lang) {
        const t = SIM_I18N['sim-fear-greed'][lang] || SIM_I18N['sim-fear-greed'].ko;
        const st = getState('sim-fear-greed', lang);
        const idx = simClamp(st.index, 0, 100);
        const amt = Math.max(0, Number(st.amount) || 0);
        const zone = t.zones.find(function (z) { return idx <= z.max; }) || t.zones[t.zones.length - 1];
        const adjAmt = Math.round(amt * zone.mult);

        el.innerHTML = ''
          + '<div class="gd-sim-head">'
          + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
          + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
          + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
          + '</div>'
          + '<div class="gd-sim-controls">'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-fg-range">' + simEsc(t.lblIndex) + '</label><strong class="gd-sim-val">' + idx + '</strong></div>'
          + '    <input id="sim-fg-range" class="gd-sim-range" type="range" min="0" max="100" step="1" value="' + idx + '" />'
          + '    <div class="gd-sim-presets">' + t.presets.map(function (p) {
            return '<button type="button" class="gd-sim-chip' + (idx === p.val ? ' active' : '') + '" data-fg-val="' + p.val + '">' + simEsc(p.label) + '</button>';
          }).join('') + '</div>'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-fg-amt">' + simEsc(t.lblAmount) + '</label></div>'
          + '    <input id="sim-fg-amt" class="gd-sim-input" type="number" min="0" step="100" value="' + amt + '" inputmode="numeric" />'
          + '  </div>'
          + '</div>'
          + '<div class="gd-sim-output">'
          + '  <div class="gd-gauge-wrap">'
          +      renderGaugeSvg(idx, 'sim-fg-grad', t.title + ': ' + idx, '#F7931A')
          + '    <div class="gd-gauge-readout"><span class="gd-gauge-val">' + idx + '</span><span class="pill ' + simEsc(zone.tone) + '">' + simEsc(zone.name) + '</span></div>'
          + '  </div>'
          + '  <div class="gd-sim-kpis">'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiZone) + '</small><strong>' + simEsc(zone.name) + '</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMult) + '</small><strong class="is-accent">' + simEsc(zone.action) + '</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiAdj) + '</small><strong>' + simEsc(t.curPrefix + fmtNum(adjAmt, 0) + t.curSuffix) + '</strong></div>'
          + '  </div>'
          + '  <div class="gd-sim-note">' + simEsc(zone.note) + '</div>'
          + '  <p class="gd-sim-disc">' + simEsc(t.disc) + '</p>'
          + '</div>';

        const rEl = el.querySelector('#sim-fg-range');
        if (rEl) rEl.addEventListener('input', function () {
          st.index = Number(rEl.value);
          renderSimFearGreed(el, lang);
        });
        const aEl = el.querySelector('#sim-fg-amt');
        if (aEl) aEl.addEventListener('change', function () {
          st.amount = Math.max(0, Number(aEl.value) || 0);
          renderSimFearGreed(el, lang);
        });
        el.querySelectorAll('[data-fg-val]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            st.index = Number(btn.getAttribute('data-fg-val'));
            renderSimFearGreed(el, lang);
          });
        });
      }

      function renderSimHalving(el, lang) {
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

        el.innerHTML = ''
          + '<div class="gd-sim-head">'
          + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
          + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
          + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
          + '</div>'
          + '<div class="gd-sim-controls">'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblEpoch) + '</span><strong class="gd-sim-val">Block ' + simEsc(ep.block) + '</strong></div>'
          + '    <div class="gd-sim-presets">' + t.epochs.map(function (e) {
            return '<button type="button" class="gd-sim-chip' + (e.id === ep.id ? ' active' : '') + '" data-ep-id="' + e.id + '">' + simEsc(e.label) + '</button>';
          }).join('') + '</div>'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-hlv-price">' + simEsc(t.lblPrice) + '</label><strong class="gd-sim-val">$' + fmtNum(price, 0) + '</strong></div>'
          + '    <input id="sim-hlv-price" class="gd-sim-range" type="range" min="30000" max="250000" step="5000" value="' + price + '" />'
          + '  </div>'
          + '</div>'
          + '<div class="gd-sim-output">'
          + '  <div class="gd-sim-kpis is-4">'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiReward) + '</small><strong class="is-accent">' + ep.reward + ' BTC</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiDailyBtc) + '</small><strong>' + fmtNum(dailyBtc, 0) + ' BTC</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiDailyUsd) + '</small><strong>$' + fmtNum(dailyUsdM, 1) + 'M</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMined) + '</small><strong>' + fmtNum(ep.minedPct, 1) + '%</strong></div>'
          + '  </div>'
          + '  <div class="gd-sim-subbox">'
          + '    <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong><span class="pill ' + (inflationPct < goldPct ? 'pill-green' : 'pill-orange') + '">' + simEsc(statusMsg) + '</span></div>'
          + '    <div class="gd-bars">'
          + '      <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.barBtc) + '</span><span class="gd-bar-meta">' + fmtNum(inflationPct, 2) + '% / yr</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-btc" style="width:' + btcBarW.toFixed(1) + '%;"></div></div></div>'
          + '      <div class="gd-bar-row"><div class="gd-bar-head"><span>' + simEsc(t.barGold) + '</span><span class="gd-bar-meta">~' + fmtNum(goldPct, 1) + '% / yr</span></div><div class="gd-bar-track"><div class="gd-bar-fill sem-gold" style="width:' + goldBarW.toFixed(1) + '%;"></div></div></div>'
          + '    </div>'
          + '  </div>'
          + '</div>';

        el.querySelectorAll('[data-ep-id]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            st.epochId = Number(btn.getAttribute('data-ep-id'));
            renderSimHalving(el, lang);
          });
        });
        const pEl = el.querySelector('#sim-hlv-price');
        if (pEl) pEl.addEventListener('input', function () {
          st.price = Number(pEl.value);
          renderSimHalving(el, lang);
        });
      }

      function renderSimExchangeCost(el, lang) {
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

        el.innerHTML = ''
          + '<div class="gd-sim-head">'
          + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
          + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
          + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
          + '</div>'
          + '<div class="gd-sim-controls is-2col">'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-ex-global">' + simEsc(t.lblGlobal) + '</label><strong class="gd-sim-val">$' + fmtNum(globalPrice, 0) + '</strong></div>'
          + '    <input id="sim-ex-global" class="gd-sim-range" type="range" min="50000" max="200000" step="1000" value="' + globalPrice + '" />'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-ex-fx">' + simEsc(t.lblFx) + '</label><strong class="gd-sim-val">' + fmtNum(fx, 0) + ' KRW</strong></div>'
          + '    <input id="sim-ex-fx" class="gd-sim-range" type="range" min="1200" max="1600" step="5" value="' + fx + '" />'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-ex-kimp">' + simEsc(t.lblKimp) + '</label><strong class="gd-sim-val">' + fmtSigned(kimp, 1, '%') + '</strong></div>'
          + '    <input id="sim-ex-kimp" class="gd-sim-range" type="range" min="-5" max="15" step="0.5" value="' + kimp + '" />'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-ex-amt">' + simEsc(t.lblAmt) + '</label><strong class="gd-sim-val">₩' + fmtNum(amtKrw, 0) + ' (~$' + fmtNum(amtUsd, 0) + ')</strong></div>'
          + '    <input id="sim-ex-amt" class="gd-sim-range" type="range" min="1000000" max="50000000" step="1000000" value="' + amtKrw + '" />'
          + '  </div>'
          + '</div>'
          + '<div class="gd-sim-output">'
          + '  <div class="gd-sim-kpis is-4">'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiUpbit) + '</small><strong class="is-accent">₩' + fmtNum(Math.round(upbitEffKrw), 0) + '</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiGlobal) + '</small><strong>₩' + fmtNum(Math.round(globalEffKrw), 0) + '</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiSpread) + '</small><strong>' + fmtSigned(diffPct, 2, '%') + ' (' + fmtSigned(Math.round(diffKrw / 10000), 0, '만₩') + ')</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiSats) + '</small><strong>' + fmtSigned(satsDiff, 0, ' Sats') + '</strong></div>'
          + '  </div>'
          + '  <div class="gd-sim-note">' + simEsc(stratText) + '</div>'
          + '</div>';

        const bindRange = function (id, key) {
          const inp = el.querySelector(id);
          if (inp) inp.addEventListener('input', function () {
            st[key] = Number(inp.value);
            renderSimExchangeCost(el, lang);
          });
        };
        bindRange('#sim-ex-global', 'globalPrice');
        bindRange('#sim-ex-fx', 'fx');
        bindRange('#sim-ex-kimp', 'kimp');
        bindRange('#sim-ex-amt', 'amtKrw');
      }

      function renderSimBtcDominance(el, lang) {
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
          + '      <button type="button" class="gd-sim-chip' + (st.trend === 'up' ? ' active' : '') + '" data-btcd-trend="up">' + simEsc(t.trendUp) + '</button>'
          + '      <button type="button" class="gd-sim-chip' + (st.trend === 'down' ? ' active' : '') + '" data-btcd-trend="down">' + simEsc(t.trendDown) + '</button>'
          + '      <button type="button" class="gd-sim-chip' + (st.adjStable ? ' active' : '') + '" data-btcd-stable="toggle">' + simEsc(st.adjStable ? t.stableOn : t.stableOff) + '</button>'
          + '    </div>'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-btcd-range">' + simEsc(t.lblBtcd) + '</label><strong class="gd-sim-val">' + fmtNum(btcd, 1) + '%</strong></div>'
          + '    <input id="sim-btcd-range" class="gd-sim-range" type="range" min="35" max="72" step="0.5" value="' + btcd + '" />'
          + '  </div>'
          + '</div>'
          + '<div class="gd-sim-output">'
          + '  <div class="gd-gauge-wrap">'
          +      renderGaugeSvg(gaugePct, 'sim-btcd-grad', t.title + ': ' + fmtNum(effShare, 1) + '%', '#F7931A')
          + '    <div class="gd-gauge-readout"><span class="gd-gauge-val">' + fmtNum(effShare, 1) + '%</span><span class="pill ' + simEsc(phase.tone) + '">' + simEsc(phase.name) + '</span></div>'
          + '  </div>'
          + '  <div class="gd-sim-subbox">'
          + '    <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
          + '    <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
          + '      <div class="gd-stack-seg sem-btc" style="width:' + btcd.toFixed(1) + '%;"></div>'
          + '      <div class="gd-stack-seg sem-equities" style="width:' + altShare.toFixed(1) + '%;"></div>'
          + '      <div class="gd-stack-seg sem-silver" style="width:' + stableShare.toFixed(1) + '%;"></div>'
          + '    </div>'
          + '    <div class="gd-stack-legend">'
          + '      <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-btc"></span><span>' + simEsc(t.segBtc) + '</span></span><span class="gd-legend-val">' + fmtNum(btcd, 1) + '%</span></div>'
          + '      <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-equities"></span><span>' + simEsc(t.segAlt) + '</span></span><span class="gd-legend-val">' + fmtNum(altShare, 1) + '%</span></div>'
          + '      <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-silver"></span><span>' + simEsc(t.segStable) + '</span></span><span class="gd-legend-val">' + fmtNum(stableShare, 1) + '%</span></div>'
          + '    </div>'
          + '  </div>'
          + '  <div class="gd-sim-note">' + simEsc(phase.desc) + '</div>'
          + '</div>';

        el.querySelectorAll('[data-btcd-trend]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            st.trend = btn.getAttribute('data-btcd-trend');
            renderSimBtcDominance(el, lang);
          });
        });
        const stbBtn = el.querySelector('[data-btcd-stable]');
        if (stbBtn) stbBtn.addEventListener('click', function () {
          st.adjStable = !st.adjStable;
          renderSimBtcDominance(el, lang);
        });
        const rEl = el.querySelector('#sim-btcd-range');
        if (rEl) rEl.addEventListener('input', function () {
          st.btcd = Number(rEl.value);
          renderSimBtcDominance(el, lang);
        });
      }

      function renderSimEtfFlows(el, lang) {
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

        el.innerHTML = ''
          + '<div class="gd-sim-head">'
          + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
          + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
          + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
          + '</div>'
          + '<div class="gd-sim-controls">'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-etf-flow">' + simEsc(t.lblFlow) + '</label><strong class="gd-sim-val">' + (flowM >= 0 ? '+$' : '-$') + fmtNum(Math.abs(flowM), 0) + 'M</strong></div>'
          + '    <input id="sim-etf-flow" class="gd-sim-range" type="range" min="-500" max="1500" step="25" value="' + flowM + '" />'
          + '  </div>'
          + '  <div class="gd-sim-controls is-2col">'
          + '    <div class="gd-sim-field">'
          + '      <div class="gd-sim-label-row"><label for="sim-etf-price">' + simEsc(t.lblPrice) + '</label><strong class="gd-sim-val">$' + fmtNum(price, 0) + '</strong></div>'
          + '      <input id="sim-etf-price" class="gd-sim-range" type="range" min="50000" max="200000" step="1000" value="' + price + '" />'
          + '    </div>'
          + '    <div class="gd-sim-field">'
          + '      <div class="gd-sim-label-row"><label for="sim-etf-basis">' + simEsc(t.lblBasis) + '</label><strong class="gd-sim-val">' + basisPct + '%</strong></div>'
          + '      <input id="sim-etf-basis" class="gd-sim-range" type="range" min="0" max="50" step="5" value="' + basisPct + '" />'
          + '    </div>'
          + '  </div>'
          + '</div>'
          + '<div class="gd-sim-output">'
          + '  <div class="gd-sim-kpis">'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiNominal) + '</small><strong>' + fmtSigned(Math.round(nominalBtc), 0, ' BTC') + '</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiNet) + '</small><strong class="is-accent">' + fmtSigned(Math.round(dirBtc), 0, ' BTC') + '</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMult) + '</small><strong class="is-accent">' + fmtSigned(absorbMult, 1, 'x') + '</strong></div>'
          + '  </div>'
          + '  <div class="gd-sim-subbox">'
          + '    <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
          + '    <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
          + '      <div class="gd-stack-seg sem-btc" style="width:' + dirPct + '%;"></div>'
          + '      <div class="gd-stack-seg sem-bonds" style="width:' + basisPct + '%;"></div>'
          + '    </div>'
          + '    <div class="gd-stack-legend">'
          + '      <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-btc"></span><span>' + simEsc(t.segDir) + '</span></span><span class="gd-legend-val">' + dirPct + '%</span></div>'
          + '      <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-bonds"></span><span>' + simEsc(t.segHedge) + '</span></span><span class="gd-legend-val">' + basisPct + '%</span></div>'
          + '    </div>'
          + '  </div>'
          + '  <div class="gd-sim-note">' + simEsc(noteText) + '</div>'
          + '</div>';

        const bindR = function (id, key) {
          const inp = el.querySelector(id);
          if (inp) inp.addEventListener('input', function () {
            st[key] = Number(inp.value);
            renderSimEtfFlows(el, lang);
          });
        };
        bindR('#sim-etf-flow', 'flowM');
        bindR('#sim-etf-price', 'price');
        bindR('#sim-etf-basis', 'basisPct');
      }

      function renderSimOnchainMvrv(el, lang) {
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

        el.innerHTML = ''
          + '<div class="gd-sim-head">'
          + '  <span class="pill pill-orange">' + simEsc(t.badge) + '</span>'
          + '  <h2 class="gd-sim-title">' + simEsc(t.title) + '</h2>'
          + '  <p class="gd-sim-sub">' + simEsc(t.sub) + '</p>'
          + '</div>'
          + '<div class="gd-sim-controls is-2col">'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-oc-spot">' + simEsc(t.lblSpot) + '</label><strong class="gd-sim-val">$' + fmtNum(spot, 0) + '</strong></div>'
          + '    <input id="sim-oc-spot" class="gd-sim-range" type="range" min="30000" max="250000" step="1000" value="' + spot + '" />'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-oc-real">' + simEsc(t.lblRealized) + '</label><strong class="gd-sim-val">$' + fmtNum(realized, 0) + '</strong></div>'
          + '    <input id="sim-oc-real" class="gd-sim-range" type="range" min="20000" max="80000" step="1000" value="' + realized + '" />'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><label for="sim-oc-flow">' + simEsc(t.lblNetflow) + '</label><strong class="gd-sim-val">' + fmtSigned(rawFlow, 0, ' BTC') + '</strong></div>'
          + '    <input id="sim-oc-flow" class="gd-sim-range" type="range" min="-80000" max="80000" step="2500" value="' + rawFlow + '" />'
          + '  </div>'
          + '  <div class="gd-sim-field">'
          + '    <div class="gd-sim-label-row"><span>' + simEsc(t.lblFilter) + '</span></div>'
          + '    <button type="button" class="gd-sim-chip' + (st.etfFilter ? ' active' : '') + '" data-oc-filter="toggle">' + simEsc(st.etfFilter ? t.filterOn : t.filterOff) + '</button>'
          + '  </div>'
          + '</div>'
          + '<div class="gd-sim-output">'
          + '  <div class="gd-gauge-wrap">'
          +      renderGaugeSvg(gaugePct, 'sim-oc-grad', 'MVRV ' + fmtNum(mvrv, 2), '#F7931A')
          + '    <div class="gd-gauge-readout"><span class="gd-gauge-val">' + fmtNum(mvrv, 2) + 'x</span><span class="pill ' + simEsc(zone.tone) + '">' + simEsc(zone.name) + '</span></div>'
          + '  </div>'
          + '  <div class="gd-sim-kpis">'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiMvrv) + '</small><strong class="is-accent">' + fmtNum(mvrv, 2) + 'x</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiNupl) + '</small><strong>' + fmtSigned(nuplPct, 1, '%') + '</strong></div>'
          + '    <div class="gd-sim-kpi"><small>' + simEsc(t.kpiFlow) + '</small><strong>' + fmtSigned(adjFlow, 0, ' BTC') + '</strong></div>'
          + '  </div>'
          + '  <div class="gd-sim-subbox">'
          + '    <div class="gd-sim-subbox-head"><strong>' + simEsc(t.barTitle) + '</strong></div>'
          + '    <div class="gd-stack-bar" role="img" aria-label="' + simEsc(t.barTitle) + '">'
          + '      <div class="gd-stack-seg sem-equities" style="width:' + realShare.toFixed(1) + '%;"></div>'
          + '      <div class="gd-stack-seg ' + (isProfit ? 'sem-btc' : 'sem-copper') + '" style="width:' + diffShare.toFixed(1) + '%;"></div>'
          + '    </div>'
          + '    <div class="gd-stack-legend">'
          + '      <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch sem-equities"></span><span>' + simEsc(t.segReal) + '</span></span><span class="gd-legend-val">' + fmtNum(realShare, 1) + '%</span></div>'
          + '      <div class="gd-legend-item"><span class="gd-legend-left"><span class="gd-swatch ' + (isProfit ? 'sem-btc' : 'sem-copper') + '"></span><span>' + simEsc(isProfit ? t.segProfit : t.segLoss) + '</span></span><span class="gd-legend-val">' + fmtNum(diffShare, 1) + '%</span></div>'
          + '    </div>'
          + '  </div>'
          + '  <div class="gd-sim-note">' + simEsc(zone.desc) + '</div>'
          + '</div>';

        const bindR = function (id, key) {
          const inp = el.querySelector(id);
          if (inp) inp.addEventListener('input', function () {
            st[key] = Number(inp.value);
            renderSimOnchainMvrv(el, lang);
          });
        };
        bindR('#sim-oc-spot', 'spot');
        bindR('#sim-oc-real', 'realized');
        bindR('#sim-oc-flow', 'netflow');
        const fltBtn = el.querySelector('[data-oc-filter]');
        if (fltBtn) fltBtn.addEventListener('click', function () {
          st.etfFilter = !st.etfFilter;
          renderSimOnchainMvrv(el, lang);
        });
      }

      const RENDERERS = {
        'sim-fear-greed': renderSimFearGreed,
        'sim-halving': renderSimHalving,
        'sim-exchange-cost': renderSimExchangeCost,
        'sim-btc-dominance': renderSimBtcDominance,
        'sim-etf-flows': renderSimEtfFlows,
        'sim-onchain-mvrv': renderSimOnchainMvrv,
      };

      function mountAll(lang) {
        activeLang = lang || activeLang || 'ko';
        document.querySelectorAll('.gd-sim-card[data-sim-id]').forEach(function (el) {
          const simId = el.getAttribute('data-sim-id');
          const fn = RENDERERS[simId];
          if (fn) fn(el, activeLang);
        });
      }

      window.SatsPulseGuideSims = {
        mountAll: mountAll,
        ids: Object.keys(RENDERERS),
      };
    })();
