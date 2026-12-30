/**
 * Guide #03: Bitcoin DCA vs. Lump-Sum Strategy Deep-Dive (ko / en / ja / zh)
 */
export const guide03Dca = {
  id: '03',
  slug: 'dca-backtest-strategy',
  category: 'strategy',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 7,
  heroImage: '/assets/guides/guide-03-dca.webp',
  relatedTool: { href: '/tools/dca/' },
  i18n: {
    ko: {
      title: '비트코인 적립식(DCA) vs 거치식(Lump-Sum) — 조화평균 원리와 변동성 장세 백테스트 전략',
      shortTitle: 'DCA 적립식 vs 거치식 백테스트',
      description: '정액 분할 매수가 왜 산술평균보다 낮은 조화평균 단가를 만드는지 수리적 원리부터 강세장·하락 반등장·박스권 비교표, 주기 선택·수수료·김프 회피 실전 체크리스트까지 정리합니다.',
      categoryLabel: '단위·전략',
      eyebrow: 'SatsPulse 심층 가이드 #03',
      heroAlt: '변동성 장세에서 정기 적립식(DCA) 매수가 평균 매입 단가를 낮추는 곡선을 시각화한 SatsPulse DCA 전략 대표 일러스트',
      heroCaption: '적립식(DCA)은 시장 타이밍 예측을 포기하는 대신 변동성을 조화평균 단가 절감의 아군으로 전환하는 규율 전략입니다.',
      summaryBullets: [
        '매 회차 동일한 금액을 투입하는 DCA의 실제 평균 매입 단가는 단순 산술평균이 아니라 항상 더 낮거나 같은 조화평균(Harmonic Mean)으로 수렴합니다.',
        '일방적 강세장에서는 초기 거치식(Lump-Sum)이 수익률이 높지만, 30~70% 급락과 반등이 반복되는 비트코인 변동성 장세에서는 DCA가 심리적 이탈과 최대 낙폭(MDD)을 크게 낮춥니다.',
        '일간·주간·격주·월간 주기의 장기 기대 수익 차이는 크지 않으므로 본인 급여일과 거래소 수수료 효율에 맞는 자동화 주기가 핵심입니다.',
        '국내 원화 투자자는 정기 매수일에 김치프리미엄이 +5% 이상 급등한 경우만 회차를 분할해 불필요한 고점 추격 비용을 줄일 수 있습니다.',
      ],
      formula: {
        label: '조화평균(Harmonic Mean) 매입 단가 공식',
        expr: 'DCA 평균 매입 단가 = 총 투자금액 ÷ 총 매수 수량 = n ÷ (1/P₁ + 1/P₂ + … + 1/Pₙ)',
        note: '수학적 부등식: 조화평균(DCA 단가) ≤ 산술평균(단순 평균 시세) — 변동성이 클수록 단가 절감 폭 확대',
      },
      sections: [
        {
          id: 'harmonic-mean-mechanics',
          heading: '1. 적립식(DCA)이 변동성을 아군으로 만드는 조화평균 원리',
          paragraphs: [
            '적립식 분할 매수(Dollar-Cost Averaging, DCA)는 시세가 오르든 내리든 정해진 주기에 동일한 금액을 기계적으로 매수하는 전략입니다. 많은 투자자가 DCA를 단순한 심리 안정 장치로만 여기지만, 실제로는 명확한 수학적 우위인 ‘조화평균 효과(Harmonic Mean Advantage)’가 작동합니다.',
            '매 회차 정액(예: 100만 원)을 투입하면 가격이 비쌀 때는 적은 수량(Sats)이 매수되고, 가격이 하락할 때는 같은 돈으로 훨씬 많은 수량이 자동으로 매수됩니다. 그 결과 누적 보유 수량에 가중치가 자연스럽게 저가 구간에 실리며, 최종 평균 매입 단가는 해당 기간의 단순 평균 가격(산술평균)보다 항상 낮거나 같아집니다.',
            '예를 들어 비트코인 가격이 1억 원 → 5,000만 원 → 1억 원으로 V자 변동 후 원점으로 돌아왔다고 가정해 봅시다. 거치식으로 300만 원을 첫날 넣었다면 수익률은 0%입니다. 반면 매 구간 100만 원씩 DCA로 투입했다면 0.01 + 0.02 + 0.01 = 0.04 BTC를 확보해 평가액은 400만 원(+33.3%)이 됩니다. 가격이 제자리로 돌아왔는데도 변동성 자체에서 수익이 발생하는 구조입니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '하락·반등장(V자 변동)에서 DCA 조화평균 단가 절감 메커니즘',
            subtitle: '회차당 100만 원씩 총 300만 원 분할 투입 시 가격 변동별 수량 확보 예시',
            cols: 4,
            steps: [
              { badge: '1회차 · 기준가', title: '1억 원 구간', value: '0.010 BTC', desc: '100만 원 투입 → 1,000,000 Sats 확보. 고점 진입 시에도 전체 예산의 1/3만 노출됩니다.' },
              { badge: '2회차 · 50% 급락', title: '5,000만 원 구간', value: '0.020 BTC', desc: '동일한 100만 원으로 1회차 대비 정확히 2배인 2,000,000 Sats를 자동 매수합니다.' },
              { badge: '3회차 · 원점 회복', title: '1억 원 복귀', value: '0.010 BTC', desc: '100만 원 추가 투입 → 누적 보유량 0.040 BTC (4,000,000 Sats) 완성.' },
              { badge: '최종 결과', title: '평균 단가 7,500만 원', value: '+33.3% 수익', desc: '산술평균(8,333만 원)보다 10% 낮은 조화평균 단가 달성. 시세는 원점이지만 +100만 원 평가익.' },
            ],
            caption: '※ 실제 수수료와 세금을 제외한 원리 설명용 예시이며, 하락 후 회복이 전제될 때 조화평균 효과가 실현됩니다.',
          },
        },
        {
          id: 'dca-vs-lump-sum-regimes',
          heading: '2. 시장 국면별 DCA vs 거치식(Lump-Sum) 성과 비교',
          paragraphs: [
            '역사적 백테스트 데이터를 객관적으로 보면 “DCA가 언제나 거치식을 이긴다”는 말은 사실이 아닙니다. 이미 목돈을 보유한 상태에서 시장이 우상향 추세를 바로 시작한다면, 자본을 첫날 전액 투입해 시장 노출 기간(Time in the Market)을 극대화하는 거치식이 통계적으로 약 60~68%의 구간에서 더 높은 절대 수익을 기록합니다.',
            '그럼에도 비트코인 시장에서 개인 투자자에게 DCA가 핵심 표준 전략으로 자리 잡은 이유는 두 가지입니다. 첫째, 대부분의 직장인·사업자는 한 번에 목돈을 넣는 대신 매월 발생하는 근로·사업 현금흐름을 투자합니다. 둘째, 비트코인은 사이클마다 50~75% 수준의 깊은 조정을 동반하므로 고점 거치식 진입 시 발생하는 극심한 최대 낙폭(MDD)을 견디지 못하고 저점에서 손절할 행동 리스크가 매우 크기 때문입니다.',
          ],
          table: {
            headers: ['시장 국면', 'DCA (정기 적립식)', 'Lump-Sum (거치식)', '적합한 투자자 유형'],
            rows: [
              ['일방적 강세장 (우상향)', '평균 단가가 점진 상승해 수익률은 거치식 대비 다소 낮음', '초기 저점 전액 노출로 절대 수익률 최대화', '이미 저평가 구간에서 목돈을 준비한 고위험 감내형'],
              ['고점 진입 후 하락·반등장', '하락 구간 대량 매집으로 본전 회복 시점이 훨씬 빠름', '원점 회복 전까지 장기간 깊은 평가손실(-40~70%) 노출', '변동성 스트레스를 줄이며 장기 보유하려는 대다수 개인'],
              ['장기 횡보·박스권 장세', '등락 반복 속 조화평균 효과로 완만한 단가 개선', '진입 시점에 따라 수익률 정체(0% 부근 머무름)', '방향성 예측 없이 꾸준한 사토시 적립 목표'],
              ['지속 하락장 (미회복)', '손실 폭은 거치식보다 완만하나 원금 손실은 동일하게 발생', '초기 투입분 전체가 하락폭에 그대로 노출', '반드시 여유 자금·장기 시계(4년+ 사이클) 전제 필요'],
            ],
          },
          callout: {
            tone: 'info',
            title: '하이브리드 대안: 목돈 보유 시 분할 거치(Accelerated DCA)',
            body: '갑자기 목돈이 생겼다면 전액 일괄 매수나 3년 초장기 분할 대신, 3~6개월에 걸쳐 6~12회로 나누어 진입하는 ‘단기 분할 거치’가 상승 소외감과 고점 물림 리스크를 동시에 완화합니다.',
          },
        },
        {
          id: 'cadence-and-execution',
          heading: '3. 매수 주기(일간·주간·월간) 선택과 수수료·자동화 원칙',
          paragraphs: [
            '백테스트에서 자주 나오는 질문 중 하나는 “매일 사는 게 유리한가, 매주 또는 매월 사는 게 유리한가?”입니다. 3년 이상의 장기 구간으로 비트코인 일간·주간·월간 DCA를 비교해 보면 최종 수익률 격차는 대부분 ±1~3% 이내로 미미하며, 특정 주기가 모든 사이클에서 압도적 우위를 보이지 않습니다.',
            '오히려 실전 수익률을 가르는 변수는 주기 자체가 아니라 ‘실행 지속성’과 ‘거래 수수료 구조’입니다. 일부 거래소의 간편 자동구매 기능은 일반 지정가·시장가 주문(0.05%~0.1%)보다 훨씬 높은 스프레드나 수수료(0.5%~1.5%)를 부과하는 경우가 있습니다. 수수료가 1%만 높아져도 4년 장기 적립 시 복리 수익의 상당 부분이 잠식되므로 반드시 일반 오더북 기준 수수료율을 점검해야 합니다.',
          ],
          bullets: [
            '월간(Monthly): 급여일 직후 고정 이체와 연동하기 가장 간편하며, 거래 횟수와 세무·장부 관리 부담이 가장 적습니다.',
            '주간(Weekly): 비트코인의 주중·주말 변동성을 고르게 분산하면서도 체결 관리가 수월해 실전 선호도가 가장 높습니다.',
            '일간(Daily): 단기 급락일을 놓치지 않는 심리적 장점이 있으나, 소액 주문 시 최소 주문금액 제한과 호가 스프레드를 확인해야 합니다.',
          ],
        },
        {
          id: 'smart-dca-checklist',
          heading: '4. 한국 투자자를 위한 스마트 DCA(가중 적립)와 출구 체크리스트',
          paragraphs: [
            '기계적 DCA를 기본 뼈대로 삼되, 한국 원화 투자자라면 두 가지 보조 필터를 얹어 효율을 한 단계 높일 수 있습니다. 첫째는 김치프리미엄 필터이고, 둘째는 공포·탐욕 지수 가중치입니다.',
            '예를 들어 매주 10만 원을 기본 적립하되, 매수일에 김치프리미엄이 +5% 이상 과열되어 있다면 해당 주에는 5만 원만 매수하고 나머지 5만 원은 대기 원화로 모아두었다가 역프리미엄이나 공포 구간(지수 25 이하)에 투입하는 방식입니다. 단, 필터 규칙이 너무 복잡해지면 결국 ‘타이밍 예측’으로 변질되어 매수를 거르게 되므로 규칙은 2개 이내로 단순하게 고정해야 합니다.',
            '또한 진입만큼 중요한 것이 장기 보유 이후의 출구(리밸런싱) 계획입니다. 목표 보유 기간(최소 반감기 1사이클, 약 4년)과 포트폴리오 내 최대 비중 상한선을 미리 정해두면 강세장 정점에서 탐욕에 휩쓸려 원칙을 깨는 실수를 예방할 수 있습니다.',
          ],
          callout: {
            tone: 'warn',
            title: 'DCA가 실패하는 가장 흔한 이유: 하락장 중단',
            body: '적립식 전략의 조화평균 수익은 대부분 ‘가장 공포스러운 하락장 구간에서 산 물량’에서 나옵니다. 가격이 40% 빠졌을 때 두려워 매수를 중단하면 고점 물량만 남아 DCA의 핵심 이점이 완전히 사라집니다.',
          },
        },
      ],
      faqs: [
        {
          q: '비트코인 DCA는 최소 몇 년 이상 유지해야 효과가 나타나나요?',
          a: '비트코인은 약 4년 주기의 반감기와 거시 유동성 사이클에 따라 큰 등락을 반복합니다. 단기 3~6개월은 진입 시점 운에 크게 좌우되지만, 역사적으로 3~4년 이상 꾸준히 적립을 유지한 구간에서는 하락장 매집 물량이 평균 단가를 크게 낮추는 효과가 뚜렷하게 나타났습니다.',
        },
        {
          q: '일간·주간·월간 중 백테스트 수익률이 가장 높은 주기는 무엇인가요?',
          a: '특정 주기가 항상 우세하지 않으며 장기 누적 수익률 차이는 보통 1~3% 내외입니다. 수익률 차이보다 급여 주기와 일치해 하락장에서도 거르지 않고 실행할 수 있는 주간 또는 월간 주기를 선택하는 것이 훨씬 중요합니다.',
        },
        {
          q: '하락장에서 DCA를 멈추지 않으려면 적정 투자 금액을 어떻게 정해야 하나요?',
          a: '생활비·비상금·단기 예정 지출을 모두 제외한 순수 여유 현금흐름의 10~20% 이내로 설정하는 것이 안전합니다. 평가액이 50% 하락해도 일상생활에 전혀 지장이 없는 금액이어야 공포 구간에서 매수를 지속할 수 있습니다.',
        },
        {
          q: '적립식 매수 시 지정가와 시장가 중 무엇이 유리한가요?',
          a: '유동성이 매우 깊은 업비트·바이낸스 BTC 현물 마켓에서는 소액 적립 시 시장가와 최우선 호가 지정가의 체결가 차이가 미미합니다. 다만 거래소별 Maker(지정가) 수수료 할인 혜택이 크다면 지정가 주문을 활용하는 편이 장기 비용 절감에 유리합니다.',
        },
      ],
      cta: {
        title: '실제 역사적 비트코인 시세로 나의 DCA 수익률을 검증해 보세요',
        desc: '매수 기간, 투자 주기, 회차당 금액을 입력해 총 보유 Sats, 조화평균 매입 단가, 거치식 대비 수익률을 즉시 시뮬레이션합니다.',
        btnLabel: 'DCA 적립식 백테스트 열기 →',
      },
      relatedCards: [
        { tag: '실시간 도구', title: 'DCA 적립식 백테스트', desc: '실제 역사적 시세 기반 적립식 수익률·평균매수가 시뮬레이션', href: '/tools/dca/' },
        { tag: '단위·전략', title: '사토시(Sats) 단위와 소액 적립', desc: '단위 편향 극복과 10만~1,000만 Sats 마일스톤 설계', href: '/guides/satoshi-unit-guide/' },
        { tag: '지표·심리', title: '공포·탐욕 지수 해석과 역발상 전략', desc: '극단적 공포 구간 분할 가중치와 과열 경계 기준', href: '/guides/fear-greed-index-guide/' },
        { tag: '단위·전략', title: '비트코인 MDD와 리밸런싱 전략', desc: '역대 사이클 최대 낙폭 완화 추이와 정기·밴드형 리밸런싱 방어법', href: '/guides/bitcoin-mdd-risk-rebalancing/' },
      ],
    },
    en: {
      title: 'Bitcoin DCA vs. Lump-Sum — Harmonic Mean & Backtest Strategy',
      shortTitle: 'Bitcoin DCA vs. Lump-Sum',
      description: 'See why Dollar-Cost Averaging (DCA) mathematically achieves a harmonic-mean cost basis, how it compares to lump-sum across cycles, and how to cut fee drag.',
      categoryLabel: 'Units & Strategy',
      eyebrow: 'SatsPulse Deep-Dive #03',
      heroAlt: 'SatsPulse illustration depicting how recurring Dollar-Cost Averaging smooths average entry price across Bitcoin volatility',
      heroCaption: 'Dollar-Cost Averaging (DCA) replaces market-timing guesswork with a mathematical harmonic-mean edge across volatile Bitcoin cycles.',
      summaryBullets: [
        'Fixed-amount Dollar-Cost Averaging (DCA) yields a harmonic mean purchase price, which is mathematically always lower than or equal to the simple arithmetic average price.',
        'Lump-sum investing often outperforms in immediate bull markets, but DCA meaningfully lowers Maximum Drawdown (MDD) anxiety and capitulation risk across 30%–70% Bitcoin corrections.',
        'Long-term return differences among daily, weekly, and monthly cadences are minor; execution consistency and low exchange fees matter far more.',
        'Pairing scheduled DCA with a simple overheating filter (such as elevated Kimchi Premium or Extreme Greed) reduces top-chasing drag without breaking discipline.',
      ],
      formula: {
        label: 'Harmonic Mean Cost Basis Formula',
        expr: 'DCA Average Cost = Total Invested ÷ Total BTC Acquired = n ÷ (1/P₁ + 1/P₂ + … + 1/Pₙ)',
        note: 'Mathematical rule: Harmonic Mean (DCA Cost) ≤ Arithmetic Mean (Simple Average Price) — wider volatility amplifies the discount',
      },
      sections: [
        {
          id: 'harmonic-mean-mechanics',
          heading: '1. Why DCA Turns Volatility Into an Ally: The Harmonic Mean',
          paragraphs: [
            'Dollar-Cost Averaging (DCA) allocates a fixed fiat amount at regular intervals regardless of market headlines. Often praised purely as a behavioral habit, fixed-amount buying actually embeds a built-in mathematical edge known as the harmonic mean advantage.',
            'Because each tranche deploys the same currency amount, you automatically acquire fewer satoshis when prices spike and far more satoshis when prices drop. Your accumulated balance naturally tilts toward lower price levels, ensuring your realized average cost is always less than or equal to the simple arithmetic mean of the period’s prices.',
            'Consider a V-shaped path where Bitcoin moves $100k → $50k → $100k. A $3,000 lump sum on day one finishes flat at 0%. Investing $1,000 at each step acquires 0.01 + 0.02 + 0.01 = 0.04 BTC, worth $4,000 (+33.3%) at the exact same ending price.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'How DCA Lowers Average Cost Across a V-Shaped Drawdown',
            subtitle: 'Illustrative $1,000 recurring tranches ($3,000 total) across a 50% dip and recovery',
            cols: 4,
            steps: [
              { badge: 'Tranche 1 · Entry', title: '$100,000 BTC', value: '0.010 BTC', desc: '$1,000 buys 1,000,000 Sats. Only one-third of capital is exposed at the initial peak.' },
              { badge: 'Tranche 2 · -50% Dip', title: '$50,000 BTC', value: '0.020 BTC', desc: 'The same $1,000 automatically buys double the stack: 2,000,000 Sats.' },
              { badge: 'Tranche 3 · Recovery', title: '$100,000 BTC', value: '0.010 BTC', desc: 'Final $1,000 brings total holdings to 0.040 BTC (4,000,000 Sats).' },
              { badge: 'Net Outcome', title: '$75,000 Avg Cost', value: '+33.3% Return', desc: 'Harmonic average sits 10% below the $83,333 arithmetic mean, yielding +$1,000 profit at flat price.' },
            ],
            caption: 'Illustrative example excluding fees and taxes; harmonic gains require eventual price recovery.',
          },
        },
        {
          id: 'dca-vs-lump-sum-regimes',
          heading: '2. DCA vs. Lump-Sum Across Four Market Regimes',
          paragraphs: [
            'Historical backtests reveal an important nuance: if you already hold idle cash and enter right before a sustained uptrend, lump-sum investing wins roughly 60%–68% of the time because it maximizes time in the market.',
            'Yet Dollar-Cost Averaging (DCA) remains the practical standard for Bitcoin accumulators for two reasons: most savers build positions from recurring salary cash flow rather than windfalls, and Bitcoin’s recurring 50%–75% cycle drawdowns make lump-sum top entries psychologically punishing—often triggering panic selling near cycle lows.',
          ],
          table: {
            headers: ['Market Regime', 'Dollar-Cost Averaging (DCA)', 'Lump-Sum Investing', 'Best-Fit Profile'],
            rows: [
              ['Sustained Bull Trend', 'Average cost rises gradually; trails day-one lump-sum', 'Captures full upside from day one', 'High-conviction cash holders entering early cycle'],
              ['Peak Entry → Dip & Recovery', 'Heavy dip accumulation reaches breakeven much faster', 'Endures prolonged -40% to -70% unrealized drawdowns', 'Most retail investors prioritizing staying power'],
              ['Extended Sideways Chop', 'Harmonic mean gently trims cost basis across swings', 'Stagnates near 0% until breakout arrives', 'Investors accumulating sats without calling breakouts'],
              ['Prolonged Unrecovered Bear', 'Softens drawdown slope, though capital still declines', 'Full principal absorbs entire drop immediately', 'Requires disposable cash and a 4+ year horizon'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'Hybrid Option: Accelerated DCA for Windfalls',
            body: 'If you receive a lump sum, splitting deployment into 6–12 tranches over 3–6 months balances upside participation against immediate peak-timing regret.',
          },
        },
        {
          id: 'cadence-and-execution',
          heading: '3. Choosing Daily, Weekly, or Monthly Cadence Without Fee Drag',
          paragraphs: [
            'Across multi-year Bitcoin backtests, daily, weekly, and monthly DCA typically finish within ±1%–3% of each other. No single interval dominates every cycle.',
            'What meaningfully shapes net wealth is fee efficiency and uninterrupted execution. Many one-click “instant recurring buy” apps hide 0.5%–1.5% spreads compared to 0.05%–0.1% spot order-book fees. Over a 4-year cycle, eliminating high-spread auto-buy fees compounds far more than debating Tuesday vs. Friday purchases.',
          ],
          bullets: [
            'Monthly: Aligns cleanly with paycheck dates and keeps tax and record-keeping simple.',
            'Weekly: Smooths intra-month volatility spikes while staying easy to automate.',
            'Daily: Maximizes dip coverage psychologically, provided order-book fees and minimum order sizes remain low.',
          ],
        },
        {
          id: 'smart-dca-checklist',
          heading: '4. Smart DCA Enhancements and Avoiding the Capitulation Trap',
          paragraphs: [
            'Once a core DCA schedule is running, disciplined investors can optionally add one or two lightweight guardrails—such as trimming a tranche when local premiums overheat above +5% or deploying reserved dry powder when the Fear & Greed Index drops into Extreme Fear (<25).',
            'Keep rules minimal: overly complex conditions quickly morph back into discretionary market timing, causing missed buys during recoveries. Above all, define your target cycle horizon (4+ years) and portfolio allocation cap in advance.',
          ],
          callout: {
            tone: 'warn',
            title: 'The #1 Reason DCA Fails: Pausing During Bear Markets',
            body: 'Most of DCA’s long-term outperformance comes from the satoshis accumulated during painful -40% to -60% drawdowns. Stopping buys when fear peaks leaves you holding only your highest-cost tranches.',
          },
        },
      ],
      faqs: [
        {
          q: 'How long should a Bitcoin DCA horizon be to see meaningful results?',
          a: 'Bitcoin follows roughly 4-year halving and global liquidity cycles. Short 3–6 month windows are heavily sensitive to entry timing, whereas 3–4+ year horizons historically allow bear-market tranches to lower average cost dramatically.',
        },
        {
          q: 'Which DCA interval—daily, weekly, or monthly—performs best in backtests?',
          a: 'Over multi-year horizons, the gap between daily, weekly, and monthly DCA is usually just 1%–3%. Picking a weekly or monthly cadence that aligns with your paycheck and keeps fees low is far more impactful.',
        },
        {
          q: 'How should I size my recurring DCA amount so I never quit in a crash?',
          a: 'Limit recurring buys to 10%–20% of true disposable cash flow after emergency reserves and near-term obligations. If a 50% drawdown disrupts your sleep or bills, the tranche size is too large.',
        },
        {
          q: 'Are limit orders or market orders better for recurring Bitcoin buys?',
          a: 'On deep spot books like Upbit or Binance, slippage on small market orders is negligible. However, if your exchange offers lower Maker fees, placing limit orders near the top of the book saves steady compounding basis points.',
        },
      ],
      cta: {
        title: 'Backtest Your Own Bitcoin DCA Strategy on Historical Data',
        desc: 'Simulate total satoshis stacked, harmonic average entry price, and return vs. lump-sum across custom dates and cadences.',
        btnLabel: 'Open DCA Backtest Simulator →',
      },
      relatedCards: [
        { tag: 'Live Tool', title: 'DCA Backtest Simulator', desc: 'Historical Dollar-Cost Averaging (DCA) returns and harmonic average cost', href: '/tools/dca/' },
        { tag: 'Units & Strategy', title: 'Satoshi (Sats) Units & Stacking', desc: 'Overcoming unit bias with 100k–10M Sat accumulation milestones', href: '/guides/satoshi-unit-guide/' },
        { tag: 'Indicators & Sentiment', title: 'Fear & Greed Index Strategy', desc: 'Using extreme fear zones to weight long-term accumulation', href: '/guides/fear-greed-index-guide/' },
        { tag: 'Units & Strategy', title: 'Bitcoin MDD & Rebalancing', desc: 'Navigate -30% to -75% drawdowns with disciplined portfolio rebalancing', href: '/guides/bitcoin-mdd-risk-rebalancing/' },
      ],
    },
    ja: {
      title: 'ビットコインのドルコスト平均法 (DCA) vs 一括投資 — 調和平均と検証戦略',
      shortTitle: 'ドルコスト平均法 (DCA) vs 一括投資',
      description: 'ドルコスト平均法 (DCA) がなぜ算術平均より低い調和平均単価を実現するのか。強気相場・急落反発・レンジ相場の比較表、買付周期・手数料・過熱回避チェックリストまで実戦解説します。',
      categoryLabel: '単位・戦略',
      eyebrow: 'SatsPulse 深掘りガイド #03',
      heroAlt: '変動相場においてドルコスト平均法 (DCA) が平均取得単価を低減させるメカニズムを示すSatsPulse代表イラスト',
      heroCaption: 'ドルコスト平均法 (DCA) は相場予測を手放す代わりに、激しいボラティリティを調和平均の単価低減効果へと変える規律戦略です。',
      summaryBullets: [
        '毎回同額を投じるドルコスト平均法 (DCA) の平均取得単価は単純平均ではなく、常にそれ以下となる「調和平均（Harmonic Mean）」に収束します。',
        '一本調子の上昇相場では一括投資が有利ですが、30〜70%の急落を伴うビットコイン相場ではDCAが最大ドローダウン (MDD) と途中離脱リスクを大きく抑えます。',
        '毎日・毎週・毎月の長期リターン差は±1〜3%程度に収まりやすく、継続性と取引所手数料の低さが成績を左右します。',
        '買付日に過熱シグナル（極端な強欲や高キムチプレミアム）が点灯した際だけ分割調整する簡易ルールで高値掴みを軽減できます。',
      ],
      formula: {
        label: '調和平均（Harmonic Mean）取得単価式',
        expr: 'DCA平均単価 = 総投資額 ÷ 総取得BTC = n ÷ (1/P₁ + 1/P₂ + … + 1/Pₙ)',
        note: '数学的性質：調和平均（DCA単価）≤ 算術平均（単純平均価格）— 価格変動が大きいほど低減幅が拡大',
      },
      sections: [
        {
          id: 'harmonic-mean-mechanics',
          heading: '1. ドルコスト平均法 (DCA) がボラティリティを味方にする調和平均の仕組み',
          paragraphs: [
            'ドルコスト平均法 (DCA) は価格の上下に関わらず一定周期で同額を買い続ける手法です。単なるメンタル安定策と思われがちですが、背景には「調和平均」という明確な数学的優位性が働いています。',
            '価格が高い局面では少ない数量しか買わず、急落局面では同じ資金で多くのサトシ (Sats) を自動取得するため、保有数量の重みが安値圏へ偏ります。たとえば1,000万円→500万円→1,000万円とV字推移した相場では、初日一括投資の損益は0%ですが、各局面で同額を投じたDCAは平均単価750万円となり、元の価格に戻っただけで+33.3%の含み益が生まれます。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'V字急落・反発相場におけるDCA調和平均の単価低減例',
            subtitle: '毎回10万円ずつ計30万円を分割投資した場合の取得数量と損益',
            cols: 4,
            steps: [
              { badge: '1回目・基準値', title: '1,000万円', value: '0.010 BTC', desc: '10万円で100万Sats取得。高値掴みになっても資金の1/3しか晒されません。' },
              { badge: '2回目・50%急落', title: '500万円', value: '0.020 BTC', desc: '同じ10万円で1回目のちょうど2倍となる200万Satsを自動取得します。' },
              { badge: '3回目・元の水準', title: '1,000万円回復', value: '0.010 BTC', desc: '追加10万円で累計保有量は0.040 BTC（400万Sats）へ到達します。' },
              { badge: '最終結果', title: '平均単価 750万円', value: '+33.3% 収益', desc: '算術平均（833万円）より10%低い単価を実現し、横ばい回帰でも+10万円の評価益となります。' },
            ],
            caption: '※手数料・税金を除いた原理説明例です。最終的な価格回復が前提となります。',
          },
        },
        {
          id: 'dca-vs-lump-sum-regimes',
          heading: '2. 相場局面別：ドルコスト平均法 (DCA) vs 一括投資（Lump-Sum）の比較',
          paragraphs: [
            '過去のバックテストを冷静に見ると、まとまった余剰資金がある状態で直後に強い上昇トレンドが始まる場合、初日に全額投下する一括投資が約60〜68%の期間で絶対リターンを上回ります。',
            'それでもビットコインでドルコスト平均法 (DCA) が標準戦略とされるのは、多くの個人が毎月の給与キャッシュフローから投資する現実と、サイクルごとに50〜75%下落する局面で一括投資の含み損に耐えきれず底値で手放す行動リスクを大幅に抑えられるためです。',
          ],
          table: {
            headers: ['相場局面', 'ドルコスト平均法 (DCA)', '一括投資（Lump-Sum）', '向いている投資家'],
            rows: [
              ['一本調子の上昇相場', '平均単価が徐々に上がり、一括より収益率はやや控えめ', '初日安値からフル参加でき絶対リターン最大化', '底値圏でまとまった資金を投じられる高リスク許容層'],
              ['高値圏突入→急落反発', '下落局面の大量買付で損益分岐点への回復が速い', '元の高値まで長期の大幅含み損（-40〜70%）を抱える', '心理負荷を抑えて長期保有したい大多数の個人'],
              ['長期レンジ・往来相場', '上下動の中で調和平均が効き単価がじわじわ改善', '開始価格付近でリターンが停滞しやすい', '相場観に頼らず着実にSatsを積み上げたい層'],
              ['回復しない下落相場', '下落傾斜は緩和されるが元本割れは同様に発生', '初日投下資金が下落率をそのまま受ける', '必ず余剰資金・4年以上の長期視座が必須'],
            ],
          },
          callout: {
            tone: 'info',
            title: '折衷案：まとまった資金の短期分割投入（3〜6か月DCA）',
            body: 'ボーナスや退職金などのまとまった資金を投じる場合は、全額一括でも超長期分割でもなく、3〜6か月・6〜12回に分けて投入すると機会損失と高値掴みのバランスが取れます。',
          },
        },
        {
          id: 'cadence-and-execution',
          heading: '3. 買付周期（毎日・毎週・毎月）の選び方と手数料管理',
          paragraphs: [
            '3年以上の長期バックテストでは、毎日・毎週・毎月の最終リターン差は概ね±1〜3%以内に収束します。周期選びよりもはるかに重要なのは「下落相場で止めない自動化」と「隠れスプレッドの回避」です。',
            '販売所形式のかんたん積立は板取引（0.05〜0.1%）に比べ数%のスプレッドが乗る場合があるため、必ず板取引ベースの手数料水準を確認してください。',
          ],
          bullets: [
            '毎月（Monthly）：給料日直後の自動振替と連動しやすく、管理と税務記録が最もシンプルです。',
            '毎週（Weekly）：月内の急騰・急落を均しつつ自動化もしやすい最も人気のバランス周期です。',
            '毎日（Daily）：急落日を逃さない心理的安心感がある一方、最低注文額や手数料体系の確認が必要です。',
          ],
        },
        {
          id: 'smart-dca-checklist',
          heading: '4. スマートDCAの応用ルールと下落相場で止めないための鉄則',
          paragraphs: [
            '基本のドルコスト平均法 (DCA) を軸に、恐怖・強欲指数が25以下の極端な恐怖圏では待機資金を少し厚めに投じ、過熱圏では通常枠のみに留める「軽量スマートDCA」は実戦的です。ただし条件を複雑にしすぎると結局タイミング予想に戻ってしまうため、ルールは1〜2個に絞るのが鉄則です。',
          ],
          callout: {
            tone: 'warn',
            title: 'DCAが失敗する最大の要因：暴落時の継続停止',
            body: 'DCAの長期リターンの大部分は「最も恐怖が強い下落相場で仕込んだ数量」から生まれます。価格が40%下がった時に怖くなって買付を止めると、高値圏の玉だけが残り優位性が失われます。',
          },
        },
      ],
      faqs: [
        {
          q: 'ビットコインのドルコスト平均法 (DCA) は何年以上続けると効果が出やすいですか？',
          a: 'ビットコインは約4年周期の半減期と流動性サイクルで大きく上下します。3〜6か月の短期は開始時期の運に左右されますが、歴史的には3〜4年以上継続することで下落時の買増し効果が明確に表れています。',
        },
        {
          q: '毎日・毎週・毎月のうちバックテスト成績が最も良いのはどれですか？',
          a: 'どの周期も長期では1〜3%程度の差に収まります。最も重要なのは手数料の低さと、自分のキャッシュフローに合って暴落時でも止めずに続けられる周期を選ぶことです。',
        },
        {
          q: '暴落時でも買付を止めないための適正金額は？',
          a: '生活防衛資金を除いた余剰キャッシュフローの10〜20%以内が目安です。評価額が一時的に半減しても生活やメンタルに支障が出ない金額に抑えることが継続の鍵です。',
        },
        {
          q: '定期買付は指値と成行のどちらが有利ですか？',
          a: '流動性の厚い主要現物板であれば少額の成行と最良指値の差はわずかです。ただしMaker（指値）手数料優遇が大きい取引所では指値注文の方が長期コストを抑えられます。',
        },
      ],
      cta: {
        title: '過去のビットコイン実勢データで自分のDCA戦略を検証',
        desc: '期間・周期・投資額を入力し、累計取得Sats、調和平均取得単価、一括投資との収益比較を今すぐシミュレートできます。',
        btnLabel: 'DCAバックテストを開く →',
      },
      relatedCards: [
        { tag: 'ライブツール', title: 'ドルコスト平均法 (DCA) バックテスト', desc: '過去の実勢価格に基づくDCAリターン・調和平均取得単価シミュレーション', href: '/tools/dca/' },
        { tag: '単位・戦略', title: 'サトシ (Sats) 単位と少額積立', desc: '単位バイアス克服と10万〜1,000万Satsの段階目標設計', href: '/guides/satoshi-unit-guide/' },
        { tag: '指標・心理', title: '恐怖・強欲指数と逆張り戦略', desc: '極端な恐怖圏での買付加重と過熱警戒ラインの活用', href: '/guides/fear-greed-index-guide/' },
        { tag: '単位・戦略', title: 'ビットコイン最大ドローダウン (MDD) とリバランス', desc: '歴代最大ドローダウン推移と定期・バンド型リバランス防御法', href: '/guides/bitcoin-mdd-risk-rebalancing/' },
      ],
    },
    zh: {
      title: '比特币定投 (DCA) vs 单笔投入 — 调和平均原理与高波动回测策略',
      shortTitle: '比特币定投 (DCA) vs 单笔回测',
      description: '深入解析定投 (DCA) 为何能在数学上获得低于算术均价的调和平均成本，对比牛市、急跌反弹与震荡市表现，并提供周期选择、手续费与溢价过滤实战清单。',
      categoryLabel: '单位与策略',
      eyebrow: 'SatsPulse 深度指南 #03',
      heroAlt: '展示高波动行情下定投 (DCA) 平滑持仓均价曲线的 SatsPulse 定投策略主图',
      heroCaption: '定投 (DCA) 放弃精准择时幻想，通过调和平均机制将剧烈波动转化为长期摊低成本的盟友。',
      summaryBullets: [
        '每期投入固定金额的定投 (DCA)，最终平均买入成本遵循调和平均数（Harmonic Mean），在数学上必然小于或等于简单算术均价。',
        '单边大牛市中首日单笔投入收益更高，但在伴随 30%~70% 回撤的比特币周期里，定投 (DCA) 能显著降低最大回撤 (MDD) 焦虑与割肉概率。',
        '日投、周投、月投的长期收益差异通常仅在 ±1%~3% 之内，坚持执行与低手续费远比纠结频率重要。',
        '结合极端溢价或恐惧贪婪指数做轻量权重调节，可在不破坏定投纪律的前提下减少追高损耗。',
      ],
      formula: {
        label: '调和平均（Harmonic Mean）买入均价公式',
        expr: 'DCA 平均成本 = 总投入金额 ÷ 总购入 BTC = n ÷ (1/P₁ + 1/P₂ + … + 1/Pₙ)',
        note: '数学不等式：调和平均（DCA 成本）≤ 算术平均（简单均价）— 波动越大，摊低成本优势越明显',
      },
      sections: [
        {
          id: 'harmonic-mean-mechanics',
          heading: '1. 定投 (DCA) 化波动为盟友的调和平均原理',
          paragraphs: [
            '定投 (DCA，Dollar-Cost Averaging) 指不论市场涨跌，在固定周期投入相同法币金额买入比特币。它并非单纯的心理安慰，背后存在坚实的数学优势——调和平均效应。',
            '因为每期投入金额固定，高价时买入的聪 (Sats) 更少，大跌时同样资金自动买入更多聪，持仓权重自然向低价区倾斜。举例而言，若 BTC 经历 $100k → $50k → $100k 的 V 形走势，首日单笔投入 $3,000 最终收益为 0%；而分三期各投 $1,000 的定投 (DCA) 共购得 0.04 BTC，币价回到原点时账面已盈利 +33.3%。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'V 形急跌反弹行情下 DCA 调和平均降本演示',
            subtitle: '每期定投 $1,000（共 $3,000）经历腰斩并回到原点时的份额变化',
            cols: 4,
            steps: [
              { badge: '第1期 · 起始价', title: '$100,000 区间', value: '0.010 BTC', desc: '投入 $1,000 购入 1,000,000 Sats，即使买在高点也仅暴露 1/3 本金。' },
              { badge: '第2期 · 回调 50%', title: '$50,000 区间', value: '0.020 BTC', desc: '同样 $1,000 自动买到首期两倍的筹码（2,000,000 Sats）。' },
              { badge: '第3期 · 回到原点', title: '$100,000 回归', value: '0.010 BTC', desc: '再投 $1,000，累计持仓达到 0.040 BTC（4,000,000 Sats）。' },
              { badge: '最终结果', title: '均价 $75,000', value: '+33.3% 收益', desc: '调和均价较算术均价（$83,333）低 10%，币价归零波动却净赚 $1,000。' },
            ],
            caption: '※ 演示未计入手续费与税费，调和平均盈利以标的最终修复价格为前提。',
          },
        },
        {
          id: 'dca-vs-lump-sum-regimes',
          heading: '2. 不同行情下定投 (DCA) 与单笔投入（Lump-Sum）客观对比',
          paragraphs: [
            '客观回测数据显示，如果你手头已有大笔闲置资金且市场随即进入单边上涨，首日单笔满仓在约 60%~68% 的统计窗口中收益高于分批定投，因为资金更早享受到复利暴露。',
            '但对大多数比特币投资者而言，定投 (DCA) 依然是核心策略：一是绝大多数人依靠月度工资等持续现金流投资，二是比特币周期常伴随 50%~75% 深度回调，高位单笔重仓极易因承受不住剧烈浮亏而在底部恐慌离场。',
          ],
          table: {
            headers: ['市场行情', '定投 (DCA)', '单笔投入（Lump-Sum）', '适用人群'],
            rows: [
              ['单边主升牛市', '均价随行情上移，绝对收益略逊于首日满仓', '第一时间吃满涨幅，收益弹性最大', '低估区手握充裕现金且能承受剧烈波动者'],
              ['高位入场后急跌反弹', '低位大量吸筹，回本与翻正速度远快于单笔', '长期承受 -40%~-70% 深度浮亏煎熬', '追求心态稳健、长期持币的大多数个人'],
              ['长期宽幅震荡市', '反复低吸摊薄成本，调和平均效应持续累积', '若买在箱体中上沿，收益长期停滞', '不预测突破时点、专注囤聪的投资者'],
              ['持续阴跌未修复', '跌幅斜率更缓，但同样面临本金浮亏', '全部本金直接承受完整下跌幅度', '必须使用闲钱并具备 4 年以上周期视角'],
            ],
          },
          callout: {
            tone: 'info',
            title: '折中方案：大额资金的 3~6 个月加速定投',
            body: '若突然获得一笔闲置资金，可将其拆分为 6~12 份在 3~6 个月内分批投入，兼顾踏空保护与高位回撤缓冲。',
          },
        },
        {
          id: 'cadence-and-execution',
          heading: '3. 日投、周投、月投周期选择与手续费避坑',
          paragraphs: [
            '跨度 3 年以上的历史回测表明，日投、周投、月投的最终收益差距多在 ±1%~3% 之间。真正拉开长期收益差距的是“持续执行率”和“交易费率”。',
            '部分平台的一键自动定投隐藏着 0.5%~1.5% 的高点差，远高于现货挂单/吃单（0.05%~0.1%）。在长达 4 年的周期里，省下 1% 的隐性手续费比纠结周二还是周五买入重要得多。',
          ],
          bullets: [
            '月投（Monthly）：与发薪日无缝衔接，转账与记账最省心。',
            '周投（Weekly）：兼顾平滑月内剧烈波动与操作便利性，是实战中最受欢迎的频率。',
            '日投（Daily）：心理上不错过单日急跌，但需确认平台最低下单额与现货费率。',
          ],
        },
        {
          id: 'smart-dca-checklist',
          heading: '4. 轻量智能定投与避免熊市断供的铁律',
          paragraphs: [
            '在固定定投基础上，可叠加 1~2 条极简规则：例如在恐惧贪婪指数低于 25 时适度加码预留资金，或在本地溢价超过 +5% 时拆分当期买入。但切忌规则过于复杂，否则又会退化为主观择时。',
          ],
          callout: {
            tone: 'warn',
            title: '定投失败的头号原因：在熊市恐慌停扣',
            body: '定投的绝大部分长期超额收益，恰恰来自暴跌 -40%~-60% 时买到的廉价筹码。若在最恐慌的底部停止定投，账户只剩高位筹码，定投的核心优势便荡然无存。',
          },
        },
      ],
      faqs: [
        {
          q: '比特币定投至少需要坚持多久才能显现效果？',
          a: '比特币大约以 4 年减半与宏观流动性为周期。3~6 个月短期定投受入场时点影响较大，历史数据显示坚持 3~4 年以上才能充分兑现熊市低吸拉低均价的复利威力。',
        },
        {
          q: '日投、周投、月投哪种历史回测收益最高？',
          a: '跨周期来看三者差异仅约 1%~3%，没有永远胜出的单一频率。选择契合自己发薪节奏、费率低且能在暴跌中坚持下来的周投或月投最为务实。',
        },
        {
          q: '如何设定每期定投金额才能在大跌时不停扣？',
          a: '建议控制在扣除生活费与应急储备后的纯闲置现金流的 10%~20% 以内，确保即便账面腰斩也不影响正常生活与心态。',
        },
        {
          q: '定投下单用限价单还是市价单更划算？',
          a: '在 Upbit、Binance 等深度现货盘口，小额市价单滑点极小；若交易所对挂单（Maker）提供更低费率，使用贴近盘口的限价单长期下来更省成本。',
        },
      ],
      cta: {
        title: '用真实历史行情回测你的比特币定投策略',
        desc: '自定义起止日期、定投频率与每期金额，一键测算累计聪数、调和平均成本及对比单笔投入的收益表现。',
        btnLabel: '打开定投 (DCA) 回测 →',
      },
      relatedCards: [
        { tag: '实时工具', title: '定投 (DCA) 回测计算器', desc: '基于历史行情测算定投 (DCA) 收益与调和平均成本', href: '/tools/dca/' },
        { tag: '单位与策略', title: '聪 (Sats) 单位与小额囤币', desc: '克服单位偏见与 10万~1,000万 Sats 阶段目标', href: '/guides/satoshi-unit-guide/' },
        { tag: '指标与情绪', title: '恐惧与贪婪指数逆向策略', desc: '结合极端恐惧区间优化长期定投权重', href: '/guides/fear-greed-index-guide/' },
        { tag: '单位与策略', title: '比特币最大回撤 (MDD) 与再平衡策略', desc: '掌握历代周期最大回撤规律与定期/带宽再平衡风控纪律', href: '/guides/bitcoin-mdd-risk-rebalancing/' },
      ],
    },
  },
};
