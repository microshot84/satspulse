/**
 * Guide #01: Kimchi Premium Deep-Dive (ko / en / ja / zh)
 */
export const guide01KimchiPremium = {
  id: '01',
  slug: 'kimchi-premium-guide',
  category: 'indicator',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 7,
  heroImage: '/assets/guides/guide-01-kimchi-premium.webp',
  relatedTool: { href: '/kimchi-premium/' },
  i18n: {
    ko: {
      title: '김치프리미엄(김프) 완벽 해석 — 산출 공식·90일 밴드·환율 연동과 과열/역프 대응 전략',
      shortTitle: '김치프리미엄(김프) 해석과 대응',
      description: '업비트 KRW 시세와 바이낸스 USD 환산가의 괴리율 산출 원리부터 90일 밴드 5단계 구간별 대응, 원·달러 환율 착시와 차익거래 제약 구조까지 실전 데이터 관점으로 정리합니다.',
      categoryLabel: '지표·심리',
      eyebrow: 'SatsPulse 심층 가이드 #01',
      heroAlt: '한국 원화 거래소와 글로벌 달러 거래소 간 비트코인 가격 괴리율과 환율 연동을 시각화한 SatsPulse 김치프리미엄 대표 일러스트',
      heroCaption: '김치프리미엄은 단순 가격 차이가 아니라 국내 개인 수급 강도, 외환 규제, 원·달러 환율이 동시에 반영된 구조적 지표입니다.',
      summaryBullets: [
        '김치프리미엄은 업비트 KRW 가격을 글로벌 USD 가격×실시간 원·달러 환율로 나눈 백분율 괴리율입니다.',
        '0~2%는 정상 유동성 구간, 5% 이상은 국내 과열 경계, 음수(-)는 역프리미엄으로 저평가·자금 이탈 신호로 해석합니다.',
        '차익거래가 즉시 작동하지 않는 이유는 국내 외환거래법 송금 한도, 트래블룰(Travel Rule), 외국인 원화 마켓 접근 제한 때문입니다.',
        '원·달러 환율이 급등하면 글로벌 BTC가 횡보해도 원화 가격이 상승해 김프가 착시적으로 축소되므로 환율과 함께 봐야 합니다.',
      ],
      formula: {
        label: '핵심 산출 공식',
        expr: '김치프리미엄(%) = [ Upbit BTC(KRW) ÷ (Binance BTC(USD) × USD/KRW) − 1 ] × 100',
        note: '예시: 업비트 135,000,000원, 바이낸스 $92,000, 환율 1,420원 → 글로벌 환산가 130,640,000원 → 김프 +3.34%',
      },
      sections: [
        {
          id: 'what-is-kimchi-premium',
          heading: '1. 김치프리미엄의 산출 원리와 기준 거래소 선택',
          paragraphs: [
            '김치프리미엄(Kimchi Premium, 약칭 김프)은 한국 원화 마켓에서 거래되는 비트코인 가격과 해외 글로벌 달러(또는 USDT) 마켓 가격을 실시간 원·달러 환율로 환산한 값 사이의 백분율 괴리를 뜻합니다. 국내 현물 유동성이 가장 두터운 업비트(Upbit) KRW 마켓과 글로벌 현물 거래량 1위인 바이낸스(Binance) BTC/USDT 또는 코인베이스(Coinbase) BTC/USD를 비교 기준으로 삼는 것이 업계 표준입니다.',
            '이 지표가 단순한 호가 차이를 넘어 시장 분석 도구로 주목받는 이유는 한국 가상자산 시장의 독특한 참여자 구조 때문입니다. 국내 거래소는 개인 투자자 비중이 압도적으로 높고 24시간 원화 즉시 입출금이 가능해, 강세장 초입이나 뉴스 촉매가 발생하면 매수세가 글로벌 시장보다 훨씬 빠르게 집중되는 경향이 있습니다.',
            '반대로 급락장이나 거시 충격 구간에서는 원화 매도세가 글로벌 시세보다 먼저 쏟아지면서 국내 가격이 해외 환산가보다 낮아지는 역프리미엄(역프, 음수 구간)이 형성되기도 합니다. 따라서 김프는 국내 개인 심리의 온도계이자 단기 수급 불균형을 포착하는 보조 지표로 활용됩니다.',
          ],
          bullets: [
            'USDT 페어 vs USD 페어 차이: 바이낸스 BTC/USDT는 테더(USDT)의 달러 페그 미세 이탈(±0.1~0.3%)이 포함될 수 있어 정밀 비교 시 USD 환율과 USDT 프리미엄을 함께 확인해야 합니다.',
            '호가 체결 기준: 순간 체결가(Last Price)는 급변동 시 노이즈가 크므로 1분 이동평균 또는 매수·매도 최우선 호가 중간값(Mid-Price)으로 추세를 읽는 것이 안정적입니다.',
          ],
          callout: {
            tone: 'info',
            title: '실전 체크: 업비트 단독 상승 vs 글로벌 동반 상승',
            body: '업비트 원화 가격이 3% 올랐더라도 글로벌 USD 가격이 그대로이고 김프만 +2%에서 +5%로 벌어졌다면 이는 글로벌 추세 전환이 아닌 국내 단기 과열일 가능성이 높습니다.',
          },
        },
        {
          id: 'five-zones-and-90d-band',
          heading: '2. 5단계 구간 해석과 90일 이동 밴드 활용법',
          paragraphs: [
            '김치프리미엄은 절대 수치만 보는 것보다 최근 90일 평균과 표준편차 밴드 안에서 현재 위치를 파악할 때 해석 정확도가 크게 높아집니다. 예를 들어 강세장 사이클에서는 2~3% 수준의 프리미엄이 수주간 상시 유지될 수 있지만, 침체장에서는 2.5%만 넘어가도 단기 과열 신호로 작용할 수 있기 때문입니다.',
            '실무에서는 김프 수준을 크게 역프리미엄, 정상 유동성, 주의(확대), 과열, 극단적 과열의 5단계로 구분해 매수·분할 진입 강도와 환전 경로를 조절합니다. 아래 구간표는 역사적 한국 시장 사이클(2017~2018년, 2021년, 2024년 이후 현물 ETF 시대)의 평균 수렴 특성을 반영한 실전 기준입니다.',
          ],
          table: {
            headers: ['구간 단계', '김프 범위', '시장 수급 특징', '실전 대응 원칙'],
            rows: [
              ['1단계 · 역프리미엄', '0% 미만', '국내 투심 위축, 공포 매도 집중 또는 글로벌 급등 선반영', '장기 분할 매수(DCA) 우호 구간, 해외 송금 매수 메리트 소멸'],
              ['2단계 · 정상 유동성', '0% ~ +2.0%', '국내외 가격 균형, 일상적 거래소 스프레드 범위', '정상 적립식 매수 유지, 별도 김프 경계 불필요'],
              ['3단계 · 주의(확대)', '+2.0% ~ +5.0%', '국내 개인 자금 유입 가속, 단기 추격 매수 증가', '거치식 추격 매수 자제, 90일 평균 대비 이격도 점검'],
              ['4단계 · 과열 경계', '+5.0% ~ +10.0%', 'FOMO 확산, 알트코인 동반 급등 및 신용·대기 자금 유입', '신규 원화 추격 매수 중단, 분할 익절 또는 현금 비중 확대 검토'],
              ['5단계 · 극단적 과열', '+10.0% 이상', '역사적 사이클 정점 부근(2018·2021년 등), 급격한 되돌림 위험', '김프 축소만으로 10% 내외 손실 가능, 신규 진입 엄격 회피'],
            ],
          },
          diagram: {
            type: 'gauge-zones',
            title: '김치프리미엄 구간별 심리·과열 게이지 (정규화 0~100 기준)',
            subtitle: '역프(-2% 이하)에서 극단 과열(+10% 이상)까지 4대 핵심 대응 영역',
            value: 34,
            valueLabel: '정상~주의 경계 예시 (+1.8%)',
            zones: [
              { range: '< 0%', title: '역프리미엄 (할인)', desc: '국내 가격이 해외보다 저렴한 구간. 패닉 매도 직후 단기 저점과 겹치는 경우가 많습니다.', tone: 'green' },
              { range: '0% ~ +2%', title: '정상 유동성 밴드', desc: '국내외 수급이 균형을 이루는 구간으로 정기 적립(DCA) 집행에 부담이 적습니다.', tone: 'blue' },
              { range: '+2% ~ +5%', title: '수급 과열 주의', desc: '국내 매수세가 글로벌을 앞서기 시작합니다. 분할 간격을 넓히고 환율 변동을 확인하세요.', tone: 'orange' },
              { range: '+5% 이상', title: '과열 및 되돌림 위험', desc: '글로벌 시세가 횡보해도 김프 정상화만으로 원화 평가액이 급락할 수 있는 구간입니다.', tone: 'red' },
            ],
            caption: '※ 게이지 수치는 이해를 돕기 위한 예시이며, 실시간 업비트·바이낸스 괴리율은 SatsPulse 김치프리미엄 계산기에서 매분 갱신됩니다.',
          },
        },
        {
          id: 'why-arbitrage-fails',
          heading: '3. 차익거래(보따리)가 즉시 막히는 4가지 구조적 장벽',
          paragraphs: [
            '전통 금융시장이라면 동일한 자산이 서울과 뉴욕에서 5% 이상 차이 날 경우 기관 트레이더들이 싼 곳에서 사서 비싼 곳에 팔아 수 초 만에 가격 차이를 없애버립니다. 하지만 비트코인 김치프리미엄은 때로 수주 동안 5~10% 이상 유지되곤 합니다. 이는 시장이 비효율적이라기보다 자본 이동을 가로막는 명확한 제도적·물리적 마찰 비용이 존재하기 때문입니다.',
            '특히 2018년 이후 강화된 외국환거래법과 2022년 전면 시행된 가상자산 트래블룰(Travel Rule)은 대규모 차익거래 자금의 순환 속도를 크게 늦췄습니다. 개인이 소액으로 시도를 하더라도 실제 손익을 따져보면 환전 수수료, 거래소 입출금 수수료, 전송 대기 시간 동안의 가격 변동 리스크(슬리피지) 때문에 기대 수익이 빠르게 증발합니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '김치프리미엄 차익거래가 즉시 해소되지 않는 4대 구조적 장벽',
            subtitle: '가격 괴리가 발생해도 자본 순환이 지연되는 핵심 원인',
            cols: 4,
            steps: [
              { badge: '장벽 01', title: '외국환거래법 한도', value: '연간 $50,000 ~ $100,000', desc: '증빙 없는 개인 해외 송금 한도가 제한되어 대규모 자금의 반복 회전이 원천적으로 어렵습니다.' },
              { badge: '장벽 02', title: '외국인·법인 계좌 제한', value: '실명확인 입출금계정', desc: '국내 원화 거래소는 내국인 개인 실명계좌 중심으로 운영되어 글로벌 마켓메이커의 직접 차익 진입이 제한됩니다.' },
              { badge: '장벽 03', title: '트래블룰 및 입출금 지연', value: '10~40분+ 심사', desc: '100만 원 이상 전송 시 송·수신인 정보 검증이 필요하며, 급변동장에서는 입금 지연 중 시세가 급변합니다.' },
              { badge: '장벽 04', title: '복합 거래 비용', value: '약 1.0%~2.2%', desc: '은행 전신환 스프레드, 양 거래소 수수료, 네트워크 전송비, 호가 슬리피지를 합산하면 소폭 김프는 수익이 남지 않습니다.' },
            ],
            caption: '구조적 장벽 때문에 +1.5~2.0% 이내의 김프는 사실상 무차익 밴드(No-Arbitrage Band)로 작동합니다.',
          },
        },
        {
          id: 'fx-illusion-and-risk',
          heading: '4. 원·달러 환율 착시와 실전 리스크 관리 체크리스트',
          paragraphs: [
            '국내 투자자가 김치프리미엄을 해석할 때 가장 자주 빠지는 함정은 원·달러 환율 변동을 간과하는 것입니다. 원화 기준 비트코인 가격은 [글로벌 USD 가격 × 원·달러 환율 × (1 + 김프)]라는 세 변수의 곱으로 결정됩니다. 따라서 원·달러 환율이 1,350원에서 1,450원으로 7.4% 급등하면 글로벌 비트코인 가격이 제자리여도 업비트 원화 가격은 자연스럽게 상승합니다.',
            '반대로 글로벌 비트코인이 강하게 반등하는 날 원·달러 환율이 급락하면, 업비트 원화 가격 상승폭은 해외보다 둔화되고 김치프리미엄은 빠르게 축소됩니다. 특히 김프가 +7% 이상 벌어진 구간에서 일괄 매수에 나설 경우, 글로벌 BTC 가격이 5%만 조정받아도 동시에 김프가 +1%로 수렴하면서 원화 계좌에서는 단기간에 10%를 웃도는 이중 손실(Double Drawdown)이 발생할 수 있습니다.',
            '따라서 장기 적립식(DCA) 투자자라면 매수 예정일에 김프가 90일 평균 대비 과도하게 높을 경우(예: +5% 이상) 해당 회차 매수를 며칠 분산하거나 비중을 절반으로 줄여 진입 단가 왜곡을 방지하는 규칙을 세우는 것이 합리적입니다.',
          ],
          callout: {
            tone: 'warn',
            title: '이중 손실(Double Drawdown) 주의 구간',
            body: '고김프(+5% 이상) + 고환율 국면에서 원화 거치식 매수를 집행하면, 향후 BTC 조정·김프 축소·환율 하락이 동시에 겹칠 때 글로벌 투자자보다 훨씬 큰 낙폭을 겪을 수 있습니다.',
          },
        },
      ],
      faqs: [
        {
          q: '김치프리미엄이 높으면 반드시 비트코인 가격이 하락하나요?',
          a: '반드시 그렇지는 않습니다. 강한 글로벌 상승장 초입에는 국내 매수세가 먼저 반응하며 김프가 +3~6% 수준으로 수주간 유지된 채 가격이 추가 상승하는 사례도 많습니다. 다만 +7~10% 이상의 극단적 구간은 역사적으로 단기 조정이나 김프 정상화(축소) 압력이 매우 강하게 작용했으므로 추격 매수 리스크가 크게 높아집니다.',
        },
        {
          q: '업비트와 바이낸스(USDT) 비교 vs 코인베이스(USD) 비교 중 무엇이 더 정확한가요?',
          a: '현물 유동성과 국내 투자자의 실제 해외 거래소 이용 비중을 고려하면 바이낸스 BTC/USDT 기준이 가장 대중적입니다. 다만 테더(USDT) 자체가 달러 대비 소폭 프리미엄이나 디스카운트를 보일 때가 있으므로, 순수 달러 대비 괴리를 확인하려면 USD/KRW 공식 환율과 코인베이스 USD 시세를 함께 참고하는 것이 정확합니다.',
        },
        {
          q: '역프리미엄(마이너스 김프)이 발생하면 항상 저점 매수 기회인가요?',
          a: '역프리미엄은 국내 가격이 해외 환산가보다 싸다는 뜻이므로 같은 원화로 더 많은 사토시(Sats)를 확보할 수 있는 유리한 조건입니다. 그러나 대형 거래소 규제 이슈나 글로벌 급락 초기에는 역프가 며칠간 더 깊어질 수도 있으므로 단발성 몰빵보다는 분할 매수 비중을 점진적으로 높이는 용도로 활용하는 것이 안전합니다.',
        },
        {
          q: '해외 거래소에서 싸게 사서 업비트로 옮겨 팔면 쉽게 수익을 낼 수 있나요?',
          a: '이론상 가능해 보이지만 현실에서는 외국환거래법상 무증빙 해외 송금 한도, 은행 환전 스프레드, 양쪽 거래소 수수료, 트래블룰 검증 및 전송 대기 중 시세 변동 리스크가 겹칩니다. 특히 반복적 외환 송금을 통한 차익거래는 외환 규제 위반 소지가 있어 일반 개인에게 권장되지 않습니다.',
        },
      ],
      cta: {
        title: '실시간 김치프리미엄과 환율 반영 순차익을 지금 확인하세요',
        desc: '업비트 KRW와 바이낸스 USD 시세, 실시간 원·달러 환율을 연동해 현재 김프 구간과 송금·수수료 차감 후 순차익을 즉시 계산합니다.',
        btnLabel: '김치프리미엄 계산기 열기 →',
      },
      relatedCards: [
        { tag: '실시간 도구', title: '김치프리미엄 계산기', desc: '업비트·바이낸스 실시간 괴리율과 환율·수수료 반영 시뮬레이션', href: '/kimchi-premium/' },
        { tag: '지표·심리', title: '공포·탐욕 지수 해석과 역발상 전략', desc: '6대 구성 가중치와 5단계 심리 구간별 분할 대응 기준', href: '/guides/fear-greed-index-guide/' },
        { tag: '단위·전략', title: 'DCA 적립식 vs 거치식 백테스트', desc: '조화평균 원리와 변동성 장세에서의 평균 단가 절감 전략', href: '/guides/dca-backtest-strategy/' },
        { tag: '밸류에이션', title: '비트코인 시가총액 vs 금·빅테크', desc: '유통량 기준 목표가 산출과 자금 유입 승수 효과 분석', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
    en: {
      title: 'Kimchi Premium Explained — Formula, 90-Day Bands & FX Strategy',
      shortTitle: 'Kimchi Premium Guide & Strategy',
      description: 'Master the Kimchi Premium formula, 5 risk zones, 90-day bands, structural arbitrage barriers, and how USD/KRW moves impact KRW Bitcoin returns.',
      categoryLabel: 'Indicators & Sentiment',
      eyebrow: 'SatsPulse Deep-Dive #01',
      heroAlt: 'SatsPulse illustration depicting Bitcoin price spread between Korean KRW exchanges and global USD markets with FX linkage',
      heroCaption: 'The Kimchi Premium captures Korean retail demand intensity, cross-border capital friction, and USD/KRW FX dynamics in a single spread.',
      summaryBullets: [
        'Kimchi Premium measures the percentage gap between Upbit KRW Bitcoin prices and global USD prices multiplied by the live USD/KRW rate.',
        '0% to +2% represents normal liquidity, +5% and above signals local overheating, and negative readings (reverse premium) indicate local discount or capitulation.',
        'Instant arbitrage is constrained by Korean Foreign Exchange Transactions Act limits, Travel Rule checks, and restricted non-resident KRW market access.',
        'A sharp USD/KRW rally lifts KRW Bitcoin prices even when global BTC is flat, so FX trends must always be checked alongside the spread.',
      ],
      formula: {
        label: 'Core Formula',
        expr: 'Kimchi Premium (%) = [ Upbit BTC(KRW) ÷ (Binance BTC(USD) × USD/KRW) − 1 ] × 100',
        note: 'Example: Upbit ₩135,000,000, Binance $92,000, FX 1,420 KRW → Global parity ₩130,640,000 → Premium +3.34%',
      },
      sections: [
        {
          id: 'what-is-kimchi-premium',
          heading: '1. How the Kimchi Premium Is Calculated and Benchmarked',
          paragraphs: [
            'The Kimchi Premium is the percentage price spread between Bitcoin trading on South Korean won (KRW) exchanges and the global USD-denominated price converted at the live USD/KRW exchange rate. Industry benchmarks typically pair Upbit (Korea’s deepest KRW spot venue) against Binance BTC/USDT or Coinbase BTC/USD.',
            'Beyond raw arbitrage tracking, the indicator derives its signal from South Korea’s distinct market microstructure. Domestic crypto venues are overwhelmingly driven by retail participants with instant 24/7 KRW banking rails. During early bull expansions or major catalysts, Korean retail demand frequently accelerates faster than global spot markets, widening the premium.',
            'Conversely, during sharp macro sell-offs or domestic regulatory headlines, Korean order books can sell down faster than global venues, pushing the spread below zero into a reverse premium. Tracking this oscillation offers a clean window into local retail sentiment and short-term supply-demand imbalances.',
          ],
          bullets: [
            'USDT vs. USD benchmark nuance: Binance BTC/USDT includes minor Tether peg deviations (±0.1%–0.3%), so high-precision checks should compare both USD/KRW parity and USDT/USD pricing.',
            'Execution noise filtering: Single last-trade prints can spike during volatile minutes; reading a 1-minute moving average or mid-price spread avoids false overheating signals.',
          ],
          callout: {
            tone: 'info',
            title: 'Practical Check: Local Spike vs. Global Breakout',
            body: 'If Upbit KRW jumps 3% while global USD Bitcoin stays flat and the Kimchi Premium widens from +2% to +5%, the move reflects local retail froth rather than a confirmed global trend breakout.',
          },
        },
        {
          id: 'five-zones-and-90d-band',
          heading: '2. Reading the 5 Spread Zones and 90-Day Moving Bands',
          paragraphs: [
            'Absolute premium readings work best when framed against a rolling 90-day mean and standard-deviation band. In sustained bull cycles, a +2% to +3% spread can persist for weeks as baseline demand, whereas in choppy bear regimes even +2.5% can mark a local exhaustion top.',
            'For repeatable execution, traders and long-term accumulators divide the spread into five regimes—from reverse premium to extreme overheating—adjusting lump-sum restraint and Dollar-Cost Averaging (DCA) cadence accordingly.',
          ],
          table: {
            headers: ['Regime', 'Spread Range', 'Market Characteristics', 'Practical Response'],
            rows: [
              ['Stage 1 · Reverse Premium', 'Below 0%', 'Local capitulation, muted retail bids, or lagging KRW bounce', 'Favorable zone for scheduled DCA accumulation; local discount active'],
              ['Stage 2 · Normal Liquidity', '0% to +2.0%', 'Balanced order books within routine cross-border friction', 'Maintain standard DCA cadence with no spread penalty'],
              ['Stage 3 · Elevated Watch', '+2.0% to +5.0%', 'Accelerating retail inflows and momentum chasing', 'Avoid aggressive KRW lump-sum chasing; monitor 90-day deviation'],
              ['Stage 4 · Overheated', '+5.0% to +10.0%', 'Broad retail FOMO, altcoin rotation, stretched local bids', 'Pause opportunistic KRW entries; consider staged profit-taking'],
              ['Stage 5 · Extreme Froth', 'Above +10.0%', 'Historic cycle peaks (2018, 2021); severe mean-reversion risk', 'Avoid new KRW entries; spread compression alone can trigger 10%+ drawdown'],
            ],
          },
          diagram: {
            type: 'gauge-zones',
            title: 'Kimchi Premium Sentiment & Overheating Gauge (0–100 Scale)',
            subtitle: 'Four actionable regimes from local discount (<0%) to extreme froth (>+5%)',
            value: 34,
            valueLabel: 'Normal–Watch Border Example (+1.8%)',
            zones: [
              { range: '< 0%', title: 'Reverse Premium (Discount)', desc: 'Korean spot trades below global parity, often aligning with short-term panic lows.', tone: 'green' },
              { range: '0% – +2%', title: 'Normal Liquidity Band', desc: 'Balanced cross-border pricing suitable for routine Dollar-Cost Averaging (DCA).', tone: 'blue' },
              { range: '+2% – +5%', title: 'Elevated Demand Watch', desc: 'Domestic bids are outpacing global spot; space out entries and check USD/KRW.', tone: 'orange' },
              { range: '> +5%', title: 'Overheated Reversion Zone', desc: 'Even flat global BTC can inflict sharp KRW losses if the local spread compresses.', tone: 'red' },
            ],
            caption: 'Gauge reading is illustrative; check live Upbit vs. Binance spreads updated every minute in the SatsPulse Kimchi Premium Calculator.',
          },
        },
        {
          id: 'why-arbitrage-fails',
          heading: '3. Four Structural Barriers That Prevent Instant Arbitrage',
          paragraphs: [
            'In unconstrained traditional markets, a 5% price discrepancy between Seoul and New York would vanish within seconds as institutional desks buy cheap and sell expensive. In Korean crypto markets, wide premiums persist because cross-border capital movement faces strict regulatory and operational friction.',
            'South Korea’s Foreign Exchange Transactions Act caps unverified outbound remittances, domestic KRW exchanges restrict non-resident and corporate accounts, and Travel Rule compliance slows transfers between exchanges. Once FX spreads, trading fees, withdrawal fees, and in-transit price risk are factored in, modest premiums sit well inside a no-arbitrage band.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Four Structural Frictions Behind Persistent Kimchi Premiums',
            subtitle: 'Why cross-border capital cannot instantly close wide KRW spreads',
            cols: 4,
            steps: [
              { badge: 'Barrier 01', title: 'FX Remittance Caps', value: '$50k–$100k / yr', desc: 'Annual limits on undocumented outbound wire transfers restrict repeated high-volume arbitrage loops.' },
              { badge: 'Barrier 02', title: 'Real-Name KRW Rails', value: 'Domestic Retail Only', desc: 'Foreign institutional market makers cannot directly access Korean real-name bank-linked KRW books.' },
              { badge: 'Barrier 03', title: 'Travel Rule Latency', value: '10–40+ min Hold', desc: 'Transfers over ₩1M require originator/beneficiary verification, exposing capital to mid-flight volatility.' },
              { badge: 'Barrier 04', title: 'All-In Friction Cost', value: '~1.0%–2.2%', desc: 'Bank FX spreads, dual exchange fees, network costs, and order-book slippage erase thin spreads.' },
            ],
            caption: 'Because of these four frictions, spreads inside +1.5% to +2.0% naturally behave as a structural no-arbitrage band.',
          },
        },
        {
          id: 'fx-illusion-and-risk',
          heading: '4. The USD/KRW Illusion and Double-Drawdown Risk Management',
          paragraphs: [
            'A frequent mistake among KRW-based investors is evaluating the Kimchi Premium without isolating USD/KRW exchange-rate moves. The domestic Bitcoin price is the product of three variables: Global BTC (USD) × USD/KRW × (1 + Premium). When USD/KRW rallies from 1,350 to 1,450 (+7.4%), KRW Bitcoin rises automatically even if global BTC never moves.',
            'The real danger emerges when a KRW investor buys a lump sum during an overheated +7% premium and elevated USD/KRW regime. If global Bitcoin pulls back just 5% while the local premium compresses back to +1%, the investor suffers a sudden double drawdown exceeding 10% in KRW terms.',
            'Disciplined accumulators counter this by pairing scheduled DCA with a simple spread filter: when the Kimchi Premium exceeds +5% or sits far above its 90-day average, split the scheduled order across extra days or trim the tranche size until parity normalizes.',
          ],
          callout: {
            tone: 'warn',
            title: 'Beware the Double-Drawdown Trap',
            body: 'Entering a large KRW position above +5% premium exposes your portfolio to simultaneous global BTC correction, spread compression, and KRW appreciation.',
          },
        },
      ],
      faqs: [
        {
          q: 'Does a high Kimchi Premium always signal an immediate Bitcoin crash?',
          a: 'No. During strong early bull markets, Korean retail demand can hold the premium at +3% to +6% for weeks while global BTC keeps climbing. However, readings above +7% to +10% have historically coincided with steep short-term pullbacks or rapid spread compression.',
        },
        {
          q: 'Should I benchmark Upbit against Binance BTC/USDT or Coinbase BTC/USD?',
          a: 'Binance BTC/USDT is the standard liquidity benchmark used by most Korean traders. Because USDT can occasionally trade slightly off its $1.00 peg, cross-checking Coinbase BTC/USD with the official USD/KRW rate provides the cleanest pure-fiat parity check.',
        },
        {
          q: 'Is a reverse premium (negative Kimchi Premium) always a reliable market bottom?',
          a: 'A negative spread lets you acquire more satoshis per KRW than global parity, making it attractive for staged accumulation. Still, during acute macro panics or local regulatory shocks, a reverse premium can deepen for several days, so scaling in gradually remains safer than going all-in.',
        },
        {
          q: 'Can retail traders easily profit by buying BTC overseas and selling on Upbit?',
          a: 'In practice, bank FX spreads, exchange and withdrawal fees, Travel Rule delays, and price slippage during transfer absorb much of the theoretical edge. Repeated cross-border remittances for arbitrage can also trigger Korean Foreign Exchange Transactions Act compliance issues.',
        },
      ],
      cta: {
        title: 'Check Live Kimchi Premium & FX-Adjusted Net Spread Now',
        desc: 'Track real-time Upbit KRW vs. Binance USD spreads, USD/KRW parity, and fee-adjusted net arbitrage margins in one calculator.',
        btnLabel: 'Open Kimchi Premium Calculator →',
      },
      relatedCards: [
        { tag: 'Live Tool', title: 'Kimchi Premium Calculator', desc: 'Real-time Upbit vs. Binance spread and FX-adjusted margin simulator', href: '/kimchi-premium/' },
        { tag: 'Indicators & Sentiment', title: 'Fear & Greed Index Strategy', desc: '6-factor weights and contrarian execution rules across 5 sentiment zones', href: '/guides/fear-greed-index-guide/' },
        { tag: 'Units & Strategy', title: 'Bitcoin DCA vs. Lump-Sum', desc: 'Harmonic mean mechanics and backtested volatility strategies', href: '/guides/dca-backtest-strategy/' },
        { tag: 'Valuation', title: 'Bitcoin Market Cap vs. Gold & Tech', desc: 'Circulating-supply price targets and capital inflow multiplier effects', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
    ja: {
      title: 'キムチプレミアム完全解説 — 算出式・90日バンド・為替連動と過熱対策',
      shortTitle: 'キムチプレミアム解説と対応',
      description: 'UpbitのKRW価格とBinanceのUSD換算価格の乖離率の仕組みから、90日バンド・5段階ゾーン別の対応、為替錯覚、裁定取引が機能しにくい構造的要因まで実戦目線で解説します。',
      categoryLabel: '指標・心理',
      eyebrow: 'SatsPulse 深掘りガイド #01',
      heroAlt: '韓国KRW取引所とグローバルUSD市場のビットコイン価格乖離と為替連動を示すSatsPulseキムチプレミアム代表イラスト',
      heroCaption: 'キムチプレミアムは単なる価格差ではなく、韓国個人マネーの需給強度・外為規制・USD/KRW為替が同時に反映される構造指標です。',
      summaryBullets: [
        'キムチプレミアムはUpbitのKRW価格を「グローバルUSD価格×リアルタイムUSD/KRW為替」で割った乖離率（%）です。',
        '0〜+2%は正常流動性帯、+5%以上は国内過熱警戒、マイナス圏（逆プレミアム）は割安・投げ売りシグナルとして機能します。',
        '裁定取引が即座に解消されない背景には、韓国の外為送金上限・トラベルルール審査・非居住者のKRW市場制限があります。',
        'USD/KRWが急騰するとグローバルBTCが横ばいでもKRW建て価格が上昇するため、為替動向との併用分析が不可欠です。',
      ],
      formula: {
        label: 'コア算出式',
        expr: 'キムチプレミアム(%) = [ Upbit BTC(KRW) ÷ (Binance BTC(USD) × USD/KRW) − 1 ] × 100',
        note: '例：Upbit 135,000,000ウォン、Binance $92,000、為替 1,420ウォン → 換算価格 130,640,000ウォン → プレミアム +3.34%',
      },
      sections: [
        {
          id: 'what-is-kimchi-premium',
          heading: '1. キムチプレミアムの算出原理と基準取引所の選び方',
          paragraphs: [
            'キムチプレミアムとは、韓国ウォン（KRW）建て取引所でのビットコイン価格と、海外グローバルUSD（またはUSDT）市場の価格をリアルタイムのUSD/KRW為替レートで換算した値との乖離率を指します。国内最大の流動性を持つUpbit（KRW）と、世界最大級の現物出来高を誇るBinance（BTC/USDT）またはCoinbase（BTC/USD）を比較するのが標準です。',
            'この指標が単なるスプレッドを超えて重視される理由は、韓国市場特有の参加者構造にあります。韓国取引所は個人投資家比率が極めて高く、24時間即時ウォン入出金が可能なため、上昇相場の初動や材料発生時にグローバル市場よりも買い圧力が先行しやすい特性があります。',
            '逆に急落局面やマクロショック時には国内の投げ売りが先行し、海外換算価格を下回る「逆プレミアム（マイナス圏）」が出現します。つまりキムチプレミアムは、韓国個人マネーの温度計かつ短期需給の歪みを測る補助指標として活用できます。',
          ],
          bullets: [
            'USDT建てとUSD建ての差：BinanceのBTC/USDTにはテザー（USDT）のペグ微差（±0.1〜0.3%）が含まれるため、厳密比較ではUSD為替とUSDTプレミアムの両方を確認します。',
            'ノイズ除去：急変動時の瞬間約定値ではなく、1分移動平均や最良気配仲値（Mid-Price）でトレンドを把握するのが安定します。',
          ],
          callout: {
            tone: 'info',
            title: '実戦チェック：国内単独上昇 vs グローバル連動上昇',
            body: 'Upbit価格が3%上昇してもグローバルUSD価格が変わらずプレミアムだけが+2%から+5%へ拡大した場合、世界的なトレンド転換ではなく国内短期過熱の可能性が高まります。',
          },
        },
        {
          id: 'five-zones-and-90d-band',
          heading: '2. 5段階ゾーン解釈と90日移動バンドの実戦活用',
          paragraphs: [
            'キムチプレミアムは絶対値だけで判断するより、直近90日平均と標準偏差バンド内での相対位置を確認すると精度が大きく向上します。強気相場では+2〜3%が数週間定着する一方、調整相場では+2.5%でも短期天井の合図になり得るためです。',
            '実務では逆プレミアムから極端過熱まで5段階に区分し、ドルコスト平均法 (DCA) のペースや一括購入の抑制基準を明確化しておくと感情的な高値掴みを防げます。',
          ],
          table: {
            headers: ['ゾーン段階', 'プレミアム帯', '市場需給の特徴', '実戦対応ルール'],
            rows: [
              ['第1段階・逆プレミアム', '0%未満', '国内心理の冷え込み、投げ売り集中または海外急騰の織り込み遅延', 'ドルコスト平均法 (DCA) に有利な割安帯、段階的な買増し検討'],
              ['第2段階・正常流動性', '0% 〜 +2.0%', '国内外の価格均衡、通常のクロスボーダー摩擦範囲', '通常のドルコスト平均法 (DCA) を継続、過熱警戒は不要'],
              ['第3段階・注意（拡大）', '+2.0% 〜 +5.0%', '国内個人資金の流入加速、短期追随買いの増加', '一括の高値追いを控え、90日平均からの乖離を点検'],
              ['第4段階・過熱警戒', '+5.0% 〜 +10.0%', 'FOMO拡散、アルトコイン急騰と待機資金の集中', '新規KRW一括購入を停止し、分割利確や現金比率確保を検討'],
              ['第5段階・極端過熱', '+10.0%以上', '歴史的サイクル天井圏（2018・2021年等）、急反落リスク大', 'プレミアム縮小だけで10%前後の損失リスク、新規参入回避'],
            ],
          },
          diagram: {
            type: 'gauge-zones',
            title: 'キムチプレミアム心理・過熱ゲージ（0〜100正規化）',
            subtitle: '割安な逆プレミアム（<0%）から過熱警戒（>+5%）までの4大対応ゾーン',
            value: 34,
            valueLabel: '正常〜注意境界の例（+1.8%）',
            zones: [
              { range: '< 0%', title: '逆プレミアム（割安）', desc: '国内価格が海外換算を下回る帯域です。パニック売り直後の短期底と重なりやすい傾向があります。', tone: 'green' },
              { range: '0% 〜 +2%', title: '正常流動性バンド', desc: '国内外の需給が均衡しており、ドルコスト平均法 (DCA) を無理なく継続できる領域です。', tone: 'blue' },
              { range: '+2% 〜 +5%', title: '需給過熱の注意帯', desc: '国内の買いが先行し始めています。分割間隔を広げ、為替変動も併せて確認してください。', tone: 'orange' },
              { range: '+5%以上', title: '過熱・縮小反落リスク', desc: '海外BTCが横ばいでも、プレミアム正常化だけでKRW評価額が急落する危険帯です。', tone: 'red' },
            ],
            caption: '※ゲージ数値は解説用の例です。最新のUpbit・Binance乖離率はSatsPulseキムチプレミアム計算機で確認できます。',
          },
        },
        {
          id: 'why-arbitrage-fails',
          heading: '3. 裁定取引が即座に機能しない4つの構造的障壁',
          paragraphs: [
            '従来の金融市場であれば同一資産に5%の価格差が生じた瞬間、機関投資家の裁定取引によって数秒で解消されます。しかし韓国の暗号資産市場では、資本の国境移動を妨げる法規制と実務コストが存在するため、高いプレミアムが数週間続くことがあります。',
            '韓国の外国為替取引法による無証憑送金上限、国内実名口座の非居住者制限、トラベルルールによる送金審査、さらに為替スプレッドや両取引所手数料・送金中スリッページを合算すると、小幅な乖離では実益が残りません。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'キムチプレミアム裁定を阻む4大構造障壁',
            subtitle: '価格乖離が生じても資本回転が遅延する理由',
            cols: 4,
            steps: [
              { badge: '障壁 01', title: '外為送金上限', value: '年間 $50k〜$100k', desc: '証憑なしの個人海外送金枠が制限され、大口資金の反復回転が困難です。' },
              { badge: '障壁 02', title: '実名KRW口座制限', value: '国内個人中心', desc: '海外マーケットメイカーや法人の直接参入が制限され、板の即時裁定が働きにくくなります。' },
              { badge: '障壁 03', title: 'トラベルルール遅延', value: '10〜40分以上の確認', desc: '100万ウォン超の送金は情報照合が必要で、急変相場では着金待ちの間に価格が動きます。' },
              { badge: '障壁 04', title: '複合取引コスト', value: '約 1.0%〜2.2%', desc: '銀行為替スプレッド・両取引所手数料・送金手数料・スリッページが薄利を相殺します。' },
            ],
            caption: 'これら4つの摩擦により、+1.5〜2.0%前後の乖離は事実上の「無裁定バンド」として機能します。',
          },
        },
        {
          id: 'fx-illusion-and-risk',
          heading: '4. USD/KRW為替の錯覚と二重ドローダウンのリスク管理',
          paragraphs: [
            'キムチプレミアム分析で最も見落とされやすいのがUSD/KRW為替レートの影響です。国内BTC価格は「グローバルUSD価格 × USD/KRW × (1 + プレミアム)」の積で決まるため、為替が7%上昇すれば海外BTCが動かなくてもウォン建て価格は上昇します。',
            '高プレミアム（+7%超）とウォン安が重なった局面で一括購入すると、海外BTCが5%調整しただけでも同時にプレミアムが+1%へ剥落し、ウォン建て口座では10%を超える「二重ドローダウン」が発生します。',
            'ドルコスト平均法 (DCA) の実践者であれば、買付予定日にプレミアムが+5%以上へ急拡大している場合は買付日を分散するか投入額を一時的に抑えるルールを設けることで、平均取得単価の悪化を防げます。',
          ],
          callout: {
            tone: 'warn',
            title: '二重ドローダウン（Double Drawdown）に注意',
            body: '高プレミアム（+5%以上）＋高為替の局面で一括購入すると、BTC調整・乖離縮小・ウォン高が同時に重なった際に海外投資家以上の急落を被るリスクがあります。',
          },
        },
      ],
      faqs: [
        {
          q: 'キムチプレミアムが高いと必ずビットコインは下落しますか？',
          a: '必ず下落するわけではありません。強い上昇相場の初期には+3〜6%を維持したまま価格が伸び続ける例もあります。ただし+7〜10%以上の極端な領域は歴史的に短期調整やプレミアム急縮小のリスクが極めて高くなります。',
        },
        {
          q: 'Binance（USDT）比較とCoinbase（USD）比較のどちらが正確ですか？',
          a: '現物流動性の観点ではBinance BTC/USDTが最も一般的です。ただしUSDT自体がドルに対して微差を生む場合があるため、純粋なドル換算比較にはUSD/KRW公式為替とCoinbase USD価格の併用が有効です。',
        },
        {
          q: '逆プレミアム（マイナス）は常に買い場ですか？',
          a: '海外換算より割安にサトシ (Sats) を購入できる有利な条件ですが、急落初動や規制ニュース直後はマイナス幅が数日間さらに拡大することもあります。一括ではなく分割買いの増額シグナルとして使うのが堅実です。',
        },
        {
          q: '海外取引所で安く買ってUpbitで売れば簡単に稼げますか？',
          a: '銀行為替スプレッド、両取引所手数料、トラベルルール待機中の価格変動リスクが大きく、さらに反復的な海外送金は韓国の外為規制に抵触する恐れがあるため、一般個人には現実的な手法ではありません。',
        },
      ],
      cta: {
        title: 'リアルタイムのキムチプレミアムと為替反映差額を今すぐ確認',
        desc: 'Upbit KRWとBinance USD、最新USD/KRW為替を連動し、現在の過熱ゾーンと手数料控除後の実質差額を即時計算します。',
        btnLabel: 'キムチプレミアム計算機を開く →',
      },
      relatedCards: [
        { tag: 'ライブツール', title: 'キムチプレミアム計算機', desc: 'Upbit・Binanceリアルタイム乖離率と為替・手数料シミュレーション', href: '/kimchi-premium/' },
        { tag: '指標・心理', title: '恐怖・強欲指数と逆張り戦略', desc: '6大構成ウェイトと5段階心理ゾーン別の分割対応基準', href: '/guides/fear-greed-index-guide/' },
        { tag: '単位・戦略', title: 'ドルコスト平均法 (DCA) vs 一括投資', desc: '調和平均の原理と変動相場での平均取得単価低減戦略', href: '/guides/dca-backtest-strategy/' },
        { tag: 'バリュエーション', title: 'ビットコイン時価総額 vs 金・ビッグテック', desc: '流通量ベースの目標価格算出と資金流入乗数効果の分析', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
    zh: {
      title: '泡菜溢价深度解析 — 计算公式、90日区间、汇率联动与过热/负溢价应对策略',
      shortTitle: '泡菜溢价解析与策略',
      description: '从 Upbit 韩元价与 Binance 美元折算价的溢价计算原理，到90日区间5阶段应对规则、美元/韩元汇率错觉与套利受阻的结构性原因，全面拆解实战用法。',
      categoryLabel: '指标与情绪',
      eyebrow: 'SatsPulse 深度指南 #01',
      heroAlt: '展示韩国韩元交易所与全球美元市场比特币价差及汇率联动的 SatsPulse 泡菜溢价主图',
      heroCaption: '泡菜溢价不只是简单价差，而是韩国散户资金强度、外汇管制与美元/韩元汇率共同作用的结构性指标。',
      summaryBullets: [
        '泡菜溢价是 Upbit 韩元价格除以「全球美元价格 × 实时美元/韩元汇率」后得出的百分比价差。',
        '0%~+2% 属于正常流动性区间，+5% 以上提示韩国市场过热，负值（负溢价）常对应局部恐慌折价。',
        '跨市场套利无法瞬间抹平价差，源于韩国外汇汇款额度限制、旅行规则审查及非居民韩元账户准入门槛。',
        '当美元/韩元汇率急升时，即便全球 BTC 横盘，韩元标价也会上涨，必须结合汇率同步判读溢价。',
      ],
      formula: {
        label: '核心计算公式',
        expr: '泡菜溢价(%) = [ Upbit BTC(KRW) ÷ (Binance BTC(USD) × USD/KRW) − 1 ] × 100',
        note: '示例：Upbit 135,000,000 韩元，Binance $92,000，汇率 1,420 → 全球折算价 130,640,000 韩元 → 溢价 +3.34%',
      },
      sections: [
        {
          id: 'what-is-kimchi-premium',
          heading: '1. 泡菜溢价的计算原理与基准交易所选择',
          paragraphs: [
            '泡菜溢价（Kimchi Premium）是指韩国韩元（KRW）现货市场的比特币价格，与海外美元（或 USDT）市场价格按实时美元/韩元汇率折算后的百分比偏离度。行业通常以韩国流动性最深的 Upbit（KRW）对比全球现货成交量领先的 Binance（BTC/USDT）或 Coinbase（BTC/USD）。',
            '这一指标之所以具有独特分析价值，源于韩国加密市场的参与者结构。韩国本土交易所以个人投资者为主，且具备 24 小时韩元即时出入金通道；当牛市启动或重大利好出现时，韩国散户买盘往往比全球市场更快集中，迅速推高溢价。',
            '相反，在宏观急跌或本土监管消息冲击期间，韩国盘口可能率先出现恐慌抛压，使本土价格低于海外折算价，形成负溢价。因此，泡菜溢价既是韩国散户情绪温度计，也是观测短期供需失衡的实用工具。',
          ],
          bullets: [
            'USDT 与 USD 基准差异：Binance 的 BTC/USDT 会包含 USDT 对美元的微小锚定偏差（±0.1%~0.3%），精细测算时建议同步核对 USD/KRW 汇率与 USDT 溢价。',
            '过滤瞬时噪音：剧烈波动时单笔成交价易失真，建议观察 1 分钟均线或买卖一档中间价（Mid-Price）来判断趋势。',
          ],
          callout: {
            tone: 'info',
            title: '实战核查：本土单边拉升 vs 全球同步突破',
            body: '若 Upbit 韩元价上涨 3%，但全球美元价几乎未动且泡菜溢价从 +2% 扩至 +5%，这往往是本土短期追高情绪，而非全球趋势突破。',
          },
        },
        {
          id: 'five-zones-and-90d-band',
          heading: '2. 五阶段区间判读与 90 日移动带宽用法',
          paragraphs: [
            '单纯看溢价绝对值容易误判，将其放入近 90 日均值与标准差带宽中定位，准确度会显著提升。在持续牛市中，+2%~+3% 的溢价可能维持数周；而在震荡熊市里，+2.5% 就可能触发短期回落。',
            '实战中可将泡菜溢价划分为负溢价、正常流动性、警惕扩大、过热预警与极端过热五个阶段，以此动态调节定投 (DCA) 节奏与单笔追高纪律。',
          ],
          table: {
            headers: ['区间阶段', '溢价范围', '市场供需特征', '实战应对原则'],
            rows: [
              ['第1阶段 · 负溢价', '低于 0%', '本土情绪低迷、恐慌抛售集中或未及时跟涨海外', '长期定投 (DCA) 友好区间，同等韩元可换取更多聪 (Sats)'],
              ['第2阶段 · 正常流动性', '0% ~ +2.0%', '国内外盘口均衡，处于常规跨境摩擦范围内', '维持正常定投 (DCA) 节奏，无需额外规避溢价'],
              ['第3阶段 · 警惕扩大', '+2.0% ~ +5.0%', '韩国散户资金加速入场，短线追涨增多', '克制大额单笔追高，关注相对 90 日均值的偏离度'],
              ['第4阶段 · 过热预警', '+5.0% ~ +10.0%', 'FOMO 蔓延、山寨币共振上涨与场外资金涌入', '暂停韩元单笔追买，考虑分批止盈或保留现金仓位'],
              ['第5阶段 · 极端过热', '+10.0% 以上', '历史周期顶部区域（2018、2021年等），均值回归风险极高', '仅溢价回落即可造成约 10% 回撤，严格回避新仓追入'],
            ],
          },
          diagram: {
            type: 'gauge-zones',
            title: '泡菜溢价情绪与过热仪表盘（0~100 标准化刻度）',
            subtitle: '从本土折价（<0%）到极端过热（>+5%）的四大核心应对区间',
            value: 34,
            valueLabel: '正常~警惕边界示例 (+1.8%)',
            zones: [
              { range: '< 0%', title: '负溢价（折价区）', desc: '韩国现货低于全球折算价，常与短期恐慌低点重合，利于分批吸筹。', tone: 'green' },
              { range: '0% ~ +2%', title: '正常流动性带宽', desc: '国内外供需均衡，适合按既定计划执行定投 (DCA) 买入。', tone: 'blue' },
              { range: '+2% ~ +5%', title: '需求升温警惕区', desc: '本土买盘开始领先全球，建议拉长分批间隔并核对汇率变化。', tone: 'orange' },
              { range: '+5% 以上', title: '过热与回归风险区', desc: '即使全球 BTC 横盘，仅靠溢价收窄就可能引发韩元账户显著回撤。', tone: 'red' },
            ],
            caption: '※ 仪表盘数值为演示示例，实时 Upbit 与 Binance 价差请在 SatsPulse 泡菜溢价计算器查看。',
          },
        },
        {
          id: 'why-arbitrage-fails',
          heading: '3. 跨市场套利受阻的四大结构性壁垒',
          paragraphs: [
            '在无资本管制的传统市场中，同一资产在首尔与纽约出现 5% 价差时，机构会在数秒内通过套利将其抹平。但韩国加密市场的溢价常可持续数周，根本原因在于跨境资金流动存在制度与操作层面的刚性摩擦。',
            '韩国《外汇交易法》对无凭证个人汇出设限、本土实名制韩元账户限制非居民及海外机构直连、旅行规则（Travel Rule）延长跨所转账审核，再叠加银行汇兑点差与滑点，使得小幅溢价天然落在无套利区间之内。',
          ],
          diagram: {
            type: 'step-cards',
            title: '泡菜溢价套利难以即时闭合的四大结构壁垒',
            subtitle: '价差出现后跨境资金循环受限的核心原因',
            cols: 4,
            steps: [
              { badge: '壁垒 01', title: '外汇汇款额度', value: '年 $5万~$10万', desc: '无证明个人境外汇款受年度上限约束，大资金难以高频循环套利。' },
              { badge: '壁垒 02', title: '实名韩元通道限制', value: '本土个人为主', desc: '海外做市商与机构无法直接接入韩国实名银行绑定的韩元盘口。' },
              { badge: '壁垒 03', title: '旅行规则审核延迟', value: '10~40+ 分钟', desc: '超 100 万韩元转账需核验双方身份，急涨急跌中在途风险极高。' },
              { badge: '壁垒 04', title: '综合交易成本', value: '约 1.0%~2.2%', desc: '银行汇差、双边手续费、链上矿工费与盘口滑点会迅速吞噬薄利。' },
            ],
            caption: '受上述四大摩擦制约，+1.5%~+2.0% 以内的溢价在现实中构成结构性无套利带宽。',
          },
        },
        {
          id: 'fx-illusion-and-risk',
          heading: '4. 美元/韩元汇率错觉与双重回撤风控',
          paragraphs: [
            '解读泡菜溢价时最容易忽视的变量是美元/韩元汇率。韩元比特币价格等于「全球美元价 × USD/KRW × (1 + 溢价)」三者之积。当 USD/KRW 从 1,350 升至 1,450（+7.4%）时，即便全球 BTC 纹丝不动，Upbit 韩元价也会同步走高。',
            '真正的风险在于高溢价（+7% 以上）叠加高汇率阶段重仓追入：一旦全球 BTC 回调 5%，同时本土溢价回落至 +1%，韩元投资者将在短时间内承受超过 10% 的双重回撤（Double Drawdown）。',
            '稳健的长期定投者可设置简单过滤规则：当定投日泡菜溢价超过 +5% 或大幅偏离 90 日均值时，将该期资金拆分为多日小额买入或暂降仓位，避免在局部过热点拉高整体持仓成本。',
          ],
          callout: {
            tone: 'warn',
            title: '警惕高溢价与汇率共振的双重回撤',
            body: '在 +5% 以上溢价叠加汇率高位时单笔重仓，一旦遭遇全球 BTC 回调、溢价收敛与韩元走强三重共振，回撤幅度将远超全球基准。',
          },
        },
      ],
      faqs: [
        {
          q: '泡菜溢价走高就一定意味着比特币马上大跌吗？',
          a: '并不绝对。在强势牛市初期，韩国买盘常使溢价在 +3%~+6% 维持数周而币价继续攀升。但若突破 +7%~+10% 极端区间，历史上短期回调或溢价快速回撤的概率显著升高。',
        },
        {
          q: '对比 Binance BTC/USDT 与 Coinbase BTC/USD 哪个更准确？',
          a: '从现货流动性与韩国交易者实际习惯来看，Binance BTC/USDT 最具代表性。由于 USDT 偶有小幅脱锚，若需测算纯法币折算价差，建议结合官方 USD/KRW 汇率与 Coinbase USD 报价共同核对。',
        },
        {
          q: '出现负溢价是否一定是抄底机会？',
          a: '负溢价意味着韩国现货低于海外折算价，同等韩元可换得更多聪 (Sats)，对定投有利。但在急跌初期或本土政策冲击时，负溢价可能持续数日加深，因此分批加仓比单笔重仓更稳妥。',
        },
        {
          q: '普通个人能否通过海外低买、Upbit 高卖轻松套利？',
          a: '实际操作中，银行换汇点差、双边手续费、旅行规则延迟与在途波动会吞噬大部分名义价差，且高频跨境汇款易触碰韩国外汇监管红线，不建议普通个人尝试。',
        },
      ],
      cta: {
        title: '立即查看实时泡菜溢价与汇率折算净差',
        desc: '联动 Upbit 韩元价、Binance 美元价与实时美元/韩元汇率，一键测算当前过热区间与扣费后净价差。',
        btnLabel: '打开泡菜溢价计算器 →',
      },
      relatedCards: [
        { tag: '实时工具', title: '泡菜溢价计算器', desc: 'Upbit 与 Binance 实时价差及汇率、手续费折算模拟', href: '/kimchi-premium/' },
        { tag: '指标与情绪', title: '恐惧与贪婪指数逆向策略', desc: '六大构成权重与五阶段情绪区间的分批应对规则', href: '/guides/fear-greed-index-guide/' },
        { tag: '单位与策略', title: '比特币定投 (DCA) vs 单笔回测', desc: '调和平均成本原理与高波动行情下的定投纪律', href: '/guides/dca-backtest-strategy/' },
        { tag: '估值分析', title: '比特币市值 vs 黄金与科技巨头', desc: '流通量目标单价公式与资金流入乘数效应解析', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
  },
};
