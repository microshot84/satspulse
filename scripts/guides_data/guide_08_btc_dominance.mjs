/**
 * Guide #08: Bitcoin Dominance (BTC.D) & Altcoin Capital Rotation (ko / en / ja / zh)
 */
export const guide08BtcDominance = {
  id: '08',
  slug: 'btc-dominance-rotation',
  category: 'indicator',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 7,
  heroImage: '/assets/guides/guide-08-btc-dominance.webp',
  simulator: { id: 'sim-btc-dominance', afterSectionIndex: 2 },
  relatedTool: { href: '/' },
  i18n: {
    ko: {
      title: '비트코인 도미넌스(BTC.D)와 알트코인 자금 순환(로테이션) 해석법',
      shortTitle: '비트코인 도미넌스와 자금 순환',
      description: 'BTC.D = (BTC 시총 ÷ 전체 크립토 시총) × 100 공식부터 도미넌스 4단계 구간, 자금 순환 4국면, BTC 가격 × BTC.D 4분면 시나리오 매트릭스, 스테이블코인 시총 왜곡 함정과 포트폴리오 리밸런싱 원칙까지 정리합니다.',
      categoryLabel: '지표·심리',
      eyebrow: 'SatsPulse 심층 가이드 #08',
      heroAlt: '비트코인 도미넌스(BTC.D) 게이지와 비트코인에서 대형·중소형 알트코인으로 이어지는 자금 순환 경로를 시각화한 SatsPulse 대표 일러스트',
      heroCaption: '비트코인 도미넌스는 크립토 시장의 위험 선호도를 보여주는 나침반이며, 반드시 비트코인 가격 방향과 함께 4분면으로 판독해야 합니다.',
      summaryBullets: [
        '비트코인 도미넌스(BTC.D)는 전체 암호화폐 시가총액에서 비트코인이 차지하는 백분율 비중이며, 시장 자금의 리스크 온·오프 흐름을 포착합니다.',
        'BTC.D 단독 방향만으로는 상승장인지 하락장인지 알 수 없으며, [BTC 가격 방향 × BTC.D 방향]의 4분면 매트릭스로 해석해야 정확합니다.',
        '전형적 자금 순환은 1단계 BTC 독주 → 2단계 대형 알트 확산 → 3단계 중소형 알트 과열 → 4단계 리스크오프 BTC·현금 회귀 순서로 전개됩니다.',
        'USDT·USDC 같은 스테이블코인 시가총액이 급증하면 분모가 커져 알트장이 아닌데도 BTC.D가 낮아 보이는 착시가 생기므로 함께 점검해야 합니다.',
      ],
      formula: {
        label: '비트코인 도미넌스(BTC.D) 산출 공식',
        expr: 'BTC.D (%) = (비트코인 시가총액 ÷ 전체 암호화폐 시가총액) × 100',
        note: '예시: BTC 시총 $1.90T ÷ 전체 크립토 시총 $3.25T × 100 = 58.46% (스테이블코인 포함 여부 기준 확인 필수)',
      },
      sections: [
        {
          id: 'what-is-btc-dominance',
          heading: '1. 비트코인 도미넌스(BTC.D)의 개념과 4단계 구간 해석',
          paragraphs: [
            '비트코인 도미넌스(Bitcoin Dominance, 약칭 BTC.D)는 전 세계 암호화폐 전체 시가총액 가운데 비트코인이 차지하는 점유율(%)을 의미합니다. 주식시장에서 대형 우량주 지수와 중소형 성장주 지수의 상대 강도를 비교해 위험 선호도를 읽는 것과 유사하게, 크립토 시장에서는 BTC.D가 자금의 안전 선호(Flight to Quality)와 고위험 투기 선호(Risk-On)를 가르는 핵심 온도계 역할을 합니다.',
            '시장에 거시 불확실성이 커지거나 하락장이 시작되면, 유동성이 얇은 알트코인에서 빠져나온 자금이 가장 유동성이 두텁고 기관 수요가 확실한 비트코인(또는 스테이블코인)으로 대피하면서 BTC.D가 상승하는 경향이 강합니다. 반대로 강세장 중후반에 비트코인이 전고점을 돌파하고 횡보·안정기에 접어들면, 수익을 낸 자금이 더 높은 베타(변동성)를 찾아 대형·중소형 알트코인으로 이동하며 BTC.D가 하락합니다.',
            '실전에서는 BTC.D 절대 수치를 40% 이하, 40~50%, 50~60%, 60% 이상의 4단계 구간으로 나누어 포트폴리오 내 비트코인 코어 비중과 알트코인 노출 한도를 조절합니다.',
          ],
          diagram: {
            type: 'gauge-zones',
            title: '비트코인 도미넌스(BTC.D) 4단계 구간별 시장 성격 게이지',
            subtitle: '40% 이하 알트 과열 구간부터 60%+ BTC 집중 구간까지의 위험 선호도 스펙트럼',
            value: 58,
            valueLabel: 'BTC 우위·기관 주도 예시 (58%)',
            zones: [
              { range: '40% 이하', title: '극단적 알트 시즌 · 과열 경계', desc: '투기 자금이 중소형 알트·밈코인까지 확산된 구간. 역사적으로 사이클 정점과 급락 위험이 컸습니다.', tone: 'red' },
              { range: '40% ~ 50%', title: '알트코인 확산 구간', desc: '이더리움·솔라나 등 대형 알트코인과 테마 섹터로 유동성이 활발히 순환하는 구간입니다.', tone: 'orange' },
              { range: '50% ~ 60%', title: 'BTC 우위 · 균형 구간', desc: '현물 ETF 등 기관 자금이 BTC에 우선 유입되며 시장 중심을 잡는 건강한 주도장 구간입니다.', tone: 'blue' },
              { range: '60% 이상', title: 'BTC 독주 · 리스크오프 방어', desc: '하락장 방어기 또는 강세장 극초입. 알트코인 대비 비트코인 상대 강도가 압도적인 구간입니다.', tone: 'green' },
            ],
            caption: '※ 현물 ETF 시대에는 기관 자금이 BTC에 구조적으로 머무르므로 과거 사이클보다 BTC.D 하단이 높아질 수 있습니다.',
          },
        },
        {
          id: 'capital-rotation-four-phases',
          heading: '2. 크립토 자금 순환(로테이션) 4국면 메커니즘',
          paragraphs: [
            '암호화폐 시장의 자금은 무작위로 움직이기보다 유동성이 가장 크고 신뢰도가 높은 자산에서 출발해 점차 시가총액이 작은 자산으로 흘러내리는 폭포수(Waterfall) 구조를 자주 보입니다. 이 흐름을 이해하면 "왜 비트코인이 먼저 오르고 알트코인이 뒤늦게 반응하는가"를 명확히 파악할 수 있습니다.',
            '다만 모든 사이클에서 4국면이 기계적으로 똑같이 반복되는 것은 아닙니다. 특히 미국 비트코인 현물 ETF가 자리 잡은 이후에는 전통 금융 계좌(401k·연기금·RIA)를 통해 유입된 자금이 온체인 알트코인으로 자유롭게 넘어가지 못하는 "ETF 자금 고립 효과"가 생겨나면서, 과거보다 1국면(BTC 독주)의 지속 기간이 길어지는 특징이 나타납니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '크립토 시장 자금 순환(로테이션) 4국면',
            subtitle: '유동성 유입에서 과열과 리스크오프 회귀까지의 전형적 경로',
            cols: 4,
            steps: [
              { badge: '1국면 · BTC 독주', title: '비트코인 선도 상승', value: 'BTC ↑ · BTC.D ↑', desc: '신규 법정화폐·ETF 자금이 BTC에 집중 유입됩니다. 알트코인은 소외되거나 BTC 대비 약세를 보입니다.' },
              { badge: '2국면 · 대형 알트', title: '메이저 레이어1 확산', value: 'BTC 횡보 · ETH/대형 ↑', desc: 'BTC가 고점에서 숨을 고르는 동안 수익 자금이 이더리움 등 시총 상위 메이저 알트로 이동합니다.' },
              { badge: '3국면 · 중소형 과열', title: '알트 시즌 · 고베타 랠리', value: 'BTC.D 급락 · 변동성 폭발', desc: '개인 FOMO가 극대화되며 중소형 알트·테마 코인이 단기 급등합니다. 리스크 관리가 가장 시급한 구간입니다.' },
              { badge: '4국면 · 리스크오프', title: 'BTC·현금 회귀', value: '시장 급락 · BTC.D 반등', desc: '거시 충격이나 레버리지 청산이 발생하면 알트코인이 급락하고 자금이 BTC와 달러/스테이블로 대피합니다.' },
            ],
            caption: '현물 ETF 시대의 기관 자금은 온체인 알트로 직접 이동하지 않으므로, 1국면이 과거보다 장기화될 수 있음을 염두에 두어야 합니다.',
          },
        },
        {
          id: 'four-quadrant-matrix',
          heading: '3. BTC 가격 × BTC.D 4분면 시나리오 매트릭스',
          paragraphs: [
            '초보 투자자가 가장 자주 범하는 실수는 "BTC.D가 오르면 무조건 좋다" 혹은 "BTC.D가 떨어지면 무조건 알트장이다"라고 단정 짓는 것입니다. 도미넌스는 비율 지표이므로 분자(BTC)와 분모(알트코인)가 동시에 오를 때와 동시에 떨어질 때의 의미가 정반대입니다.',
            '예를 들어 BTC 가격이 급락하는데 BTC.D가 급등한다면 이는 강세 신호가 아니라 "BTC도 떨어지지만 알트코인이 두 배로 폭락하고 있는 패닉 리스크오프"를 뜻합니다. 반드시 아래 4분면 매트릭스처럼 BTC 가격 추세와 교차해 판독해야 합니다.',
          ],
          table: {
            headers: ['시나리오 분면', 'BTC 가격 방향', 'BTC.D 방향', '시장 내부 수급 해석', '포트폴리오 대응 원칙'],
            rows: [
              ['1분면 · BTC 주도 강세장', '상승 (↑)', '상승 (↑)', '신규 자금·기관 ETF가 BTC에 집중 유입, 알트는 상대 약세', 'BTC 코어 비중 유지·확대, 성급한 알트 추격 자제'],
              ['2분면 · 본격 알트 로테이션', '상승 또는 횡보 (↑/→)', '하락 (↓)', 'BTC 안정 위에서 위험 선호 확산, 메이저·알트 초과 수익', '선별적 대형 알트 비중 허용, 단계별 익절 기준 설정'],
              ['3분면 · 패닉 리스크오프', '하락 (↓)', '상승 (↑)', '시장 전반 급락 속 알트코인 투매 가속, BTC로 방어 집중', '알트 손실 확대 경계, 현금·BTC 중심 방어 태세 전환'],
              ['4분면 · 디커플링·약세장 말기', '하락 (↓)', '하락 (↓)', 'BTC 조정 중 일부 알트 버팀 또는 스테이블 시총 급증 착시', '지속성 낮아 추세 확인 전 관망, 스테이블 비중 변화 점검'],
            ],
          },
          callout: {
            tone: 'info',
            title: '실전 판독 팁: ETH/BTC 및 TOTAL3 차트 병행',
            body: 'BTC.D 변화가 진짜 알트코인 강세인지 확인하려면 이더리움 대비 비트코인 비율(ETH/BTC)과 비트코인·이더리움을 제외한 시총 지수(TOTAL3)가 함께 상승 추세로 돌아섰는지 교차 확인하세요.',
          },
        },
        {
          id: 'stablecoin-trap-and-rebalancing',
          heading: '4. 스테이블코인 시총 확대 함정과 리밸런싱 원칙',
          paragraphs: [
            'BTC.D를 해석할 때 반드시 경계해야 할 구조적 함정이 하나 있습니다. 바로 USDT(테더)·USDC 등 스테이블코인 시가총액이 전체 크립토 시총(분모)에 포함된다는 점입니다. 만약 시장에 대기 매수 자금이 몰려 USDT·USDC가 수백억 달러 신규 발행되면, 알트코인 가격이 전혀 오르지 않았는데도 분모가 커지면서 BTC.D가 인위적으로 하락하게 됩니다.',
            '반대로 침체기에 투자자들이 비트코인을 팔아 스테이블코인으로 대피해도 분모 속 스테이블 비중이 유지되면서 BTC.D 상승폭이 둔화될 수 있습니다. 따라서 정밀한 로테이션 분석 시에는 스테이블코인 도미넌스(USDT.D + USDC.D)를 분리해서 함께 확인해야 오독을 피할 수 있습니다.',
            '장기 투자자 관점에서 BTC.D의 가장 실용적인 활용법은 감정적 갈아타기를 막는 리밸런싱 기준선으로 삼는 것입니다. 예컨대 비트코인 중심 포트폴리오(코어 70~90%)를 원칙으로 두고, BTC.D가 과열 알트 구간(45% 이하)으로 내려갈 때 오히려 알트 수익을 비트코인이나 현금으로 환원하는 역발상 규칙이 장기 복리 방어에 훨씬 유리합니다.',
          ],
          callout: {
            tone: 'warn',
            title: '스테이블코인 분모 착시와 신규 알트 발행(희석) 주의',
            body: '매년 수많은 신규 토큰이 상장되고 스테이블코인 공급이 늘어나면서 전체 크립토 시총(분모)이 구조적으로 커집니다. 따라서 10년 전 BTC.D 80%와 오늘날의 58%를 단순 수치 비교하지 말고 최근 1~2년 추세 범위 안에서 해석해야 합니다.',
          },
        },
      ],
      faqs: [
        {
          q: 'BTC.D가 60%를 넘어가면 곧바로 알트 시즌이 시작되나요?',
          a: '반드시 그렇지는 않습니다. BTC.D가 60%를 넘어서는 구간은 거시 불안으로 알트코인이 투매되는 하락장일 수도 있고, 현물 ETF 자금이 BTC에만 집중되는 강세장 초입일 수도 있습니다. 알트 로테이션은 BTC 가격이 먼저 안정화되고 BTC.D가 고점에서 꺾이며 하락 추세를 형성할 때 확인하는 것이 안전합니다.',
        },
        {
          q: '현물 ETF 때문에 앞으로는 예전 같은 대규모 알트 시즌이 오지 않을 수도 있나요?',
          a: '미국 비트코인 현물 ETF 자금은 전통 증권 계좌에 머무르므로 과거처럼 거래소 내부에서 BTC를 팔아 즉시 중소형 알트로 옮기는 순환 강도가 약해질 수 있습니다. 그 결과 전면적인 동반 폭등보다 유동성과 펀더멘털이 검증된 소수 대형 자산 위주의 선별적 순환이 강화되는 추세입니다.',
        },
        {
          q: 'BTC.D와 공포·탐욕 지수는 어떻게 함께 보면 좋은가요?',
          a: '공포·탐욕 지수가 극단적 공포(25 이하)이면서 BTC.D가 상승하는 구간은 시장이 리스크오프 바닥을 다지는 전형적 패턴입니다. 반대로 공포·탐욕 지수가 극단적 탐욕(75 이상)이면서 BTC.D가 급락하면 알트코인 투기 과열 정점이 가까웠다는 경고 신호로 활용할 수 있습니다.',
        },
        {
          q: 'SatsPulse에서 비트코인 도미넌스를 어디서 확인할 수 있나요?',
          a: 'SatsPulse 메인 대시보드 상단 핵심 지표 영역에서 실시간 비트코인 시가총액, 도미넌스(BTC.D), 공포·탐욕 지수, 김치프리미엄을 한 화면에서 통합 모니터링할 수 있습니다.',
        },
      ],
      cta: {
        title: '실시간 비트코인 도미넌스와 시장 심리를 대시보드에서 확인하세요',
        desc: 'SatsPulse 메인 대시보드에서 BTC 가격, 도미넌스(BTC.D), 공포·탐욕 지수, 김치프리미엄을 한눈에 교차 모니터링할 수 있습니다.',
        btnLabel: '실시간 대시보드 열기 →',
      },
      relatedCards: [
        { tag: '실시간 대시보드', title: 'SatsPulse 실시간 비트코인 대시보드', desc: 'BTC 시세·도미넌스·공포탐욕·글로벌 시총을 한 화면에서 확인', href: '/' },
        { tag: '지표·심리', title: '공포·탐욕 지수 해석과 역발상 전략', desc: 'BTC.D와 함께 보는 6대 시장 심리 지표와 구간별 대응', href: '/guides/fear-greed-index-guide/' },
        { tag: '밸류에이션', title: '미국 비트코인 현물 ETF 자금 흐름', desc: '기관 자금이 BTC 도미넌스 하단을 높이는 구조적 배경', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '지표·심리', title: '업비트 vs 바이낸스 가격·유동성 구조', desc: '국내 알트 수급과 글로벌 가격 발견 구조의 차이 분석', href: '/guides/upbit-vs-binance-liquidity/' },
      ],
    },
    en: {
      title: 'Bitcoin Dominance (BTC.D) & Altcoin Capital Rotation Explained',
      shortTitle: 'Bitcoin Dominance & Altcoin Rotation',
      description: 'Master the Bitcoin Dominance (BTC.D) formula, 4 zones, 4-phase rotation cycle, BTC price × BTC.D matrix, stablecoin denominator traps, and rebalancing.',
      categoryLabel: 'Indicators & Sentiment',
      eyebrow: 'SatsPulse Deep-Dive #08',
      heroAlt: 'SatsPulse illustration of Bitcoin Dominance gauge and capital rotation flow from BTC into large and small altcoins',
      heroCaption: 'Bitcoin Dominance is a risk-appetite compass that must always be read alongside Bitcoin’s price direction in a four-quadrant matrix.',
      summaryBullets: [
        'Bitcoin Dominance (BTC.D) measures Bitcoin’s percentage share of total crypto market capitalization, tracking risk-on vs. risk-off capital flows.',
        'BTC.D alone cannot tell you whether the market is bullish or bearish—always combine it with BTC price direction in a 4-quadrant matrix.',
        'Classic rotation flows through 4 phases: BTC leadership → large-cap alts → mid/small-cap alt froth → risk-off retreat back to BTC and cash.',
        'Expanding stablecoin supply (USDT/USDC) inflates the denominator and can artificially depress BTC.D even without an altcoin rally.',
      ],
      formula: {
        label: 'Bitcoin Dominance Formula',
        expr: 'BTC.D (%) = (Bitcoin Market Cap ÷ Total Crypto Market Cap) × 100',
        note: 'Example: $1.90T BTC ÷ $3.25T Total Crypto × 100 = 58.46% (check whether stablecoins are included in the denominator)',
      },
      sections: [
        {
          id: 'what-is-btc-dominance',
          heading: '1. Understanding BTC.D and Its Four Market Zones',
          paragraphs: [
            'Bitcoin Dominance (BTC.D) tracks Bitcoin’s share of total cryptocurrency market cap. Like comparing mega-cap blue chips to small-cap growth stocks, BTC.D reveals whether capital prefers liquidity and resilience (BTC) or higher-beta speculation (altcoins).',
            'During macro stress or early bull recoveries, capital concentrates in Bitcoin, lifting BTC.D. Later in expansions, profits often rotate down the risk curve into major and smaller altcoins, pulling BTC.D lower.',
          ],
          diagram: {
            type: 'gauge-zones',
            title: 'Bitcoin Dominance (BTC.D) Four-Zone Risk Spectrum',
            subtitle: 'From speculative altcoin froth (<40%) to defensive BTC leadership (>60%)',
            value: 58,
            valueLabel: 'BTC-Led Institutional Regime Example (58%)',
            zones: [
              { range: '≤ 40%', title: 'Extreme Alt Froth', desc: 'Speculative capital floods small caps and memes—historically near cycle tops.', tone: 'red' },
              { range: '40% – 50%', title: 'Altcoin Expansion', desc: 'Broad liquidity rotation into major Layer-1s and thematic sectors.', tone: 'orange' },
              { range: '50% – 60%', title: 'BTC-Led Balance', desc: 'Healthy BTC leadership backed by Spot Bitcoin ETF and institutional inflows.', tone: 'blue' },
              { range: '60%+', title: 'Bitcoin Dominance / Risk-Off', desc: 'Early bull accumulation or bear-market flight to quality in Bitcoin.', tone: 'green' },
            ],
            caption: 'Structural ETF inflows that stay locked in brokerage accounts may keep BTC.D higher than in pre-ETF cycles.',
          },
        },
        {
          id: 'capital-rotation-four-phases',
          heading: '2. The Four-Phase Crypto Capital Rotation Cycle',
          paragraphs: [
            'Liquidity typically enters through the deepest, most trusted asset—Bitcoin—before cascading into higher-beta assets. However, in the US Spot Bitcoin ETF era, institutional brokerage capital cannot seamlessly rotate into on-chain altcoins, often extending Phase 1 longer than historical norms.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Four Phases of Crypto Capital Rotation',
            subtitle: 'Typical progression from BTC leadership to altcoin froth and risk-off reset',
            cols: 4,
            steps: [
              { badge: 'Phase 1 · BTC Solo', title: 'Bitcoin Leads Rally', value: 'BTC ↑ · BTC.D ↑', desc: 'Fresh fiat and ETF inflows concentrate in BTC while altcoins lag in BTC pairs.' },
              { badge: 'Phase 2 · Majors', title: 'Large-Cap Rotation', value: 'BTC Flat · Majors ↑', desc: 'As BTC consolidates near highs, risk appetite spills into top-tier Layer-1 assets.' },
              { badge: 'Phase 3 · Alt Froth', title: 'Mid/Small-Cap Surge', value: 'BTC.D ↓ · High Vol', desc: 'Retail FOMO peaks across smaller tokens—highest risk of sharp mean reversion.' },
              { badge: 'Phase 4 · Risk-Off', title: 'Flight Back to BTC', value: 'Market ↓ · BTC.D ↑', desc: 'Macro shocks or leverage flushes hit altcoins hardest as capital retreats to BTC/cash.' },
            ],
            caption: 'Spot Bitcoin ETF capital stays inside traditional accounts, making selective rotation more likely than indiscriminate alt surges.',
          },
        },
        {
          id: 'four-quadrant-matrix',
          heading: '3. The BTC Price × BTC.D Four-Quadrant Scenario Matrix',
          paragraphs: [
            'Because BTC.D is a ratio, rising dominance can mean either a healthy BTC-led bull market or a painful altcoin capitulation. Always map BTC price direction against BTC.D direction.',
          ],
          table: {
            headers: ['Quadrant', 'BTC Price', 'BTC.D', 'Market Interpretation', 'Portfolio Action'],
            rows: [
              ['Q1 · BTC Bull Leadership', 'Up (↑)', 'Up (↑)', 'Fresh institutional/spot bids focused on BTC; alts lag', 'Maintain core BTC overweight; avoid premature alt chasing'],
              ['Q2 · Altcoin Rotation', 'Up / Flat (↑/→)', 'Down (↓)', 'Risk appetite expanding on a stable BTC base', 'Selective major-alt exposure with strict profit-taking rules'],
              ['Q3 · Panic Risk-Off', 'Down (↓)', 'Up (↑)', 'Broad sell-off where altcoins drop far faster than BTC', 'Reduce high-beta risk; prioritize BTC and cash defense'],
              ['Q4 · Decoupling / Late Bear', 'Down (↓)', 'Down (↓)', 'Local alt bounce or stablecoin denominator expansion', 'Wait for trend confirmation; check USDT.D/USDC.D'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'Cross-Check with ETH/BTC and TOTAL3',
            body: 'Confirm genuine altcoin rotation by verifying whether ETH/BTC and TOTAL3 (crypto market cap excluding BTC and ETH) are simultaneously breaking higher.',
          },
        },
        {
          id: 'stablecoin-trap-and-rebalancing',
          heading: '4. The Stablecoin Denominator Trap & Rebalancing Discipline',
          paragraphs: [
            'Because USDT and USDC market caps sit inside total crypto market cap, heavy stablecoin minting expands the denominator and lowers BTC.D even when altcoins are stagnant. Always monitor stablecoin dominance alongside BTC.D.',
            'For long-term investors, keeping a 70%–90% BTC core and systematically trimming altcoin windfalls back into BTC or cash whenever BTC.D approaches frothy lows protects compounding over full cycles.',
          ],
          callout: {
            tone: 'warn',
            title: 'Denominator Drift Over Time',
            body: 'Continuous new token launches and growing stablecoin supply permanently expand total market cap—compare BTC.D against its 1–2 year range rather than 2017 levels.',
          },
        },
      ],
      faqs: [
        {
          q: 'Does BTC.D crossing 60% automatically signal an upcoming altcoin season?',
          a: 'No. Rising dominance above 60% can reflect either early bull BTC leadership or bear-market flight to quality. Wait for BTC price stability and a clear downward turn in BTC.D before assuming altcoin rotation.',
        },
        {
          q: 'Have US Spot Bitcoin ETFs permanently changed altcoin rotation?',
          a: 'ETF inflows reside in traditional brokerage accounts that cannot directly buy on-chain altcoins, which tends to lengthen BTC leadership and favor selective liquidity over broad altcoin rallies.',
        },
        {
          q: 'How do BTC.D and the Fear & Greed Index complement each other?',
          a: 'Extreme Fear (<25) paired with rising BTC.D often signals defensive bottoming, while Extreme Greed (>75) paired with plunging BTC.D warns of late-cycle speculative froth.',
        },
        {
          q: 'Where can I track live Bitcoin Dominance (BTC.D) on SatsPulse?',
          a: 'SatsPulse displays live Bitcoin price, Bitcoin Dominance (BTC.D), Fear & Greed Index, and Kimchi Premium together on the main dashboard.',
        },
      ],
      cta: {
        title: 'Monitor Live Bitcoin Dominance & Market Sentiment Together',
        desc: 'Track real-time Bitcoin price, BTC.D, Fear & Greed Index, and Kimchi Premium in one dashboard on SatsPulse.',
        btnLabel: 'Open Live Dashboard →',
      },
      relatedCards: [
        { tag: 'Live Dashboard', title: 'SatsPulse Live Bitcoin Dashboard', desc: 'Track live BTC price, dominance, Fear & Greed, and global market cap', href: '/' },
        { tag: 'Indicators', title: 'Fear & Greed Index Strategy', desc: 'Combine BTC.D with 6 sentiment components for contrarian sizing', href: '/guides/fear-greed-index-guide/' },
        { tag: 'Valuation', title: 'US Spot Bitcoin ETF Flows Guide', desc: 'Why institutional ETF inflows structurally elevate Bitcoin Dominance', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: 'Indicators', title: 'Upbit vs. Binance Price & Liquidity', desc: 'Compare domestic altcoin retail flow with global USD price discovery', href: '/guides/upbit-vs-binance-liquidity/' },
      ],
    },
    ja: {
      title: 'ビットコイン・ドミナンス (BTC.D) とアルトコイン資金循環の読み方',
      shortTitle: 'ビットコイン・ドミナンスと資金循環',
      description: 'ビットコイン・ドミナンス (BTC.D) 計算式から4段階の市場レンジ、資金ローテーション4局面、BTC価格×BTC.Dの4象限マトリクス、ステーブルコイン時価総額による錯覚とリバランス原則まで体系的に解説します。',
      categoryLabel: '指標・心理',
      eyebrow: 'SatsPulse 深掘りガイド #08',
      heroAlt: 'ビットコイン・ドミナンスのゲージとBTCから大型・中小型アルトコインへの資金循環を描いたSatsPulse代表イラスト',
      heroCaption: 'ビットコイン・ドミナンス (BTC.D) は暗号資産市場のリスク選好度を測る羅針盤であり、必ずBTC価格の方向と組み合わせて4象限で読み解きます。',
      summaryBullets: [
        'ビットコイン・ドミナンス (BTC.D) は暗号資産全体の時価総額に占めるビットコインの比率であり、リスクオン・リスクオフの資金移動を捉えます。',
        'BTC.D単独では強気・弱気を判断できず、「BTC価格方向 × BTC.D方向」の4象限マトリクスで判定することが不可欠です。',
        '典型的な資金循環は、BTC独走 → 大型アルト → 中小型アルト過熱 → リスクオフ回帰の4局面をたどります。',
        'USDT・USDCなどステーブルコイン時価総額の急増は分母を膨らませ、アルト高騰なしにBTC.Dを押し下げる錯覚を生みます。',
      ],
      formula: {
        label: 'ビットコイン・ドミナンス (BTC.D) 計算式',
        expr: 'BTC.D (%) = (ビットコイン時価総額 ÷ 暗号資産全体の時価総額) × 100',
        note: '例: BTC時価総額 $1.90T ÷ 全体 $3.25T × 100 = 58.46%（ステーブルコイン含有有無の確認が重要）',
      },
      sections: [
        {
          id: 'what-is-btc-dominance',
          heading: '1. BTC.Dの基本概念と4段階レンジの読み方',
          paragraphs: [
            'ビットコイン・ドミナンス (BTC.D) は暗号資産市場全体に占めるBTCのシェアを示します。マクロ不安や下落局面では流動性の高いBTCへ資金が退避して上昇し、強気相場の後半ではより高いベータを求める資金がアルトコインへ流れて低下する傾向があります。',
          ],
          diagram: {
            type: 'gauge-zones',
            title: 'ビットコイン・ドミナンス (BTC.D) 4段階レンジゲージ',
            subtitle: '40%以下のアルト過熱圏から60%以上のBTC集中圏までのリスク選好スペクトル',
            value: 58,
            valueLabel: 'BTC主導・機関相場の例 (58%)',
            zones: [
              { range: '40% 以下', title: 'アルト過熱・天井警戒', desc: '中小型アルトやミームまで投機資金が拡散。急落リスクが最も高い領域です。', tone: 'red' },
              { range: '40% ~ 50%', title: 'アルトコイン拡散圏', desc: '主要レイヤー1やテーマ銘柄へ活発に資金が循環する局面です。', tone: 'orange' },
              { range: '50% ~ 60%', title: 'BTC優位・均衡圏', desc: '現物ビットコインETFなど機関資金がBTCを中心に市場を牽引する健全な領域です。', tone: 'blue' },
              { range: '60% 以上', title: 'BTC独走・防御圏', desc: '強気初動または下落局面の逃避先としてBTCが圧倒的優位を示す領域です。', tone: 'green' },
            ],
            caption: '※現物ビットコインETF時代は機関資金が証券口座内のBTCに滞留しやすく、過去より下限が切り上がる傾向があります。',
          },
        },
        {
          id: 'capital-rotation-four-phases',
          heading: '2. 資金循環（ローテーション）の4局面',
          paragraphs: [
            '市場資金は最も流動性が厚いBTCから入り、段階的に大型・中小型アルトへ波及します。ただし現物ビットコインETF経由の資金はオンチェーンアルトへ直接流れにくいため、第1局面（BTC独走）が過去より長期化しやすい点に留意が必要です。',
          ],
          diagram: {
            type: 'step-cards',
            title: '暗号資産市場の資金循環4局面',
            subtitle: 'BTC主導からアルト過熱、リスクオフ回帰までの典型フロー',
            cols: 4,
            steps: [
              { badge: '第1局面 · BTC独走', title: 'BTC先行上昇', value: 'BTC ↑ · BTC.D ↑', desc: '新規法定通貨とETF資金がBTCに集中し、アルトは対BTCで弱含みます。' },
              { badge: '第2局面 · 大型アルト', title: 'メジャー銘柄へ波及', value: 'BTC横ばい · 大型 ↑', desc: 'BTC高値圏での保ち合い中、利益確定資金が主要大型アルトへ移動します。' },
              { badge: '第3局面 · 中小型過熱', title: 'アルトシーズン', value: 'BTC.D急落 · 高変動', desc: '個人FOMOが最高潮に達し中小型銘柄が急騰。最もリスク管理が重要です。' },
              { badge: '第4局面 · リスクオフ', title: 'BTC・現金へ回帰', value: '相場下落 · BTC.D反発', desc: 'レバレッジ清算やマクロ悪化でアルトが急落し、資金がBTC・現金へ戻ります。' },
            ],
            caption: '現物ビットコインETF時代の資金構造により、全面高よりも選別的な循環が強まりやすい傾向があります。',
          },
        },
        {
          id: 'four-quadrant-matrix',
          heading: '3. BTC価格 × BTC.D 4象限シナリオマトリクス',
          paragraphs: [
            'BTC.Dは比率指標であるため、必ずBTC価格のトレンドと組み合わせて判断します。BTC下落＋BTC.D上昇は強気ではなく、アルトコインの急落を伴うパニック的なリスクオフを意味します。',
          ],
          table: {
            headers: ['シナリオ象限', 'BTC価格', 'BTC.D', '市場需給の解釈', 'ポートフォリオ対応'],
            rows: [
              ['第1象限 · BTC主導強気', '上昇 (↑)', '上昇 (↑)', '機関・ETF資金がBTCに集中、アルト出遅れ', 'BTCコア比率を維持、拙速なアルト追随を回避'],
              ['第2象限 · アルト循環', '上昇/横ばい (↑/→)', '下落 (↓)', 'BTC安定を土台にリスク選好が大型アルトへ波及', '選別的な大型アルト配分と段階的利確ルール'],
              ['第3象限 · パニック回避', '下落 (↓)', '上昇 (↑)', '全面安の中でアルト売りが加速しBTCへ退避', 'アルト比率縮小、BTC・現金中心の防御へ切替'],
              ['第4象限 · 弱気終盤/錯覚', '下落 (↓)', '下落 (↓)', '一部アルトの逆行高またはステーブル増加錯覚', '持続性が低くトレンド確認まで様子見'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'ETH/BTCとTOTAL3の併用確認',
            body: '本物のアルト循環かどうかは、ETH/BTCおよびBTC・ETH除外時価総額（TOTAL3）が同時に上昇転換しているかで裏付けられます。',
          },
        },
        {
          id: 'stablecoin-trap-and-rebalancing',
          heading: '4. ステーブルコイン分母の罠とリバランス原則',
          paragraphs: [
            'USDT・USDCの時価総額が拡大すると分母が大きくなり、アルトコインが上がっていなくてもBTC.Dが下がって見えます。ステーブルコイン比率と併せて確認し、過熱局面ではアルト利益をBTCコアへ戻す規律が長期資産を守ります。',
          ],
          callout: {
            tone: 'warn',
            title: '新規トークン発行による分母拡大に注意',
            body: '新規銘柄の上場とステーブルコイン増加で全体時価総額は構造的に拡大するため、10年前の水準ではなく直近1〜2年のレンジで比較してください。',
          },
        },
      ],
      faqs: [
        {
          q: 'BTC.Dが60%を超えたら必ずアルトシーズンが来ますか？',
          a: 'いいえ。弱気相場のリスクオフでも60%を超えます。BTC価格が安定し、BTC.Dが高値から明確に下降転換するまでは先走り禁物です。',
        },
        {
          q: '現物ビットコインETFの影響でアルト循環のパターンは変わりましたか？',
          a: 'はい。伝統証券口座に滞留するETF資金はオンチェーンアルトへ直接流れないため、BTC主導期が長くなり選別的な循環が強まっています。',
        },
        {
          q: '恐怖・強欲指数とはどう組み合わせるのが効果的ですか？',
          a: '極度の恐怖（25以下）×BTC.D上昇は底値圏の防御パターン、極度の強欲（75以上）×BTC.D急落は過熱天井の警戒シグナルとして機能します。',
        },
        {
          q: 'SatsPulseでビットコイン・ドミナンスはどこで確認できますか？',
          a: 'SatsPulseのメインダッシュボード上部でBTC価格・ビットコイン・ドミナンス・恐怖強欲指数・キムチプレミアムを一覧表示しています。',
        },
      ],
      cta: {
        title: 'リアルタイムのビットコイン・ドミナンスと市場心理を確認',
        desc: 'SatsPulseメインダッシュボードでBTC価格・BTC.D・恐怖強欲指数・キムチプレミアムを同時にチェックできます。',
        btnLabel: 'ライブダッシュボードを開く →',
      },
      relatedCards: [
        { tag: 'ライブダッシュボード', title: 'SatsPulse リアルタイムダッシュボード', desc: 'BTC価格・ビットコイン・ドミナンス・恐怖強欲・世界時価総額を一画面で確認', href: '/' },
        { tag: '指標・心理', title: '恐怖・強欲指数の解釈と逆張り戦略', desc: 'BTC.Dと併用する6大心理指標の活用法', href: '/guides/fear-greed-index-guide/' },
        { tag: 'バリュエーション', title: '米国現物ビットコインETF資金フロー', desc: '機関資金がビットコイン・ドミナンス下限を押し上げる構造', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '指標・心理', title: 'Upbit vs Binance 価格・流動性構造', desc: 'ローカル需給とグローバル価格発見の違いを比較', href: '/guides/upbit-vs-binance-liquidity/' },
      ],
    },
    zh: {
      title: '比特币市占率 (BTC.D) 与山寨币资金轮动解读指南',
      shortTitle: '比特币市占率与山寨资金轮动',
      description: '从比特币市占率 (BTC.D) 计算公式出发，系统拆解 4 阶段市占率区间、资金轮动 4 阶段、BTC 价格×BTC.D 四象限矩阵、稳定币市值分母陷阱及投资组合再平衡纪律。',
      categoryLabel: '指标与情绪',
      eyebrow: 'SatsPulse 深度指南 #08',
      heroAlt: '展示比特币市占率 (BTC.D) 仪表盘及资金从 BTC 向大盘与中小盘山寨币轮动路径的 SatsPulse 插画',
      heroCaption: '比特币市占率 (BTC.D) 是加密市场风险偏好的指南针，必须与比特币价格方向结合成四象限共同判读。',
      summaryBullets: [
        '比特币市占率 (BTC.D) 衡量 BTC 占整个加密市场总市值的百分比，直观反映风险偏好与避险资金流向。',
        '单看 BTC.D 涨跌无法区分牛熊，必须结合 [BTC 价格方向 × BTC.D 方向] 的四象限矩阵进行解读。',
        '经典资金轮动遵循：BTC 独涨 → 大盘山寨扩散 → 中小山寨过热 → 避险回流 BTC 与现金四个阶段。',
        'USDT、USDC 等稳定币增发会扩大总市值分母，可能在并无山寨牛市时人为拉低 BTC.D。',
      ],
      formula: {
        label: '比特币市占率 (BTC.D) 核心公式',
        expr: 'BTC.D (%) = (比特币总市值 ÷ 加密市场总市值) × 100',
        note: '示例：$1.90T BTC ÷ $3.25T 加密总市值 × 100 = 58.46%（需确认分母是否包含稳定币）',
      },
      sections: [
        {
          id: 'what-is-btc-dominance',
          heading: '1. BTC.D 核心逻辑与四阶段区间判读',
          paragraphs: [
            '比特币市占率 (BTC.D) 反映市场资金更偏好高流动性核心资产（BTC）还是高弹性投机标的（山寨币）。宏观承压或熊市初期，资金回流 BTC 推升 BTC.D；牛市中后期比特币企稳后，获利盘往往外溢至主流及中小山寨币，带动 BTC.D 回落。',
          ],
          diagram: {
            type: 'gauge-zones',
            title: '比特币市占率 (BTC.D) 四阶段风险偏好仪表盘',
            subtitle: '从 ≤40% 山寨过热区到 60%+ BTC 防御主导区的完整光谱',
            value: 58,
            valueLabel: 'BTC 机构主导示例 (58%)',
            zones: [
              { range: '40% 以下', title: '极端山寨过热', desc: '投机情绪扩散至中小盘与 Meme 币，历史上常临近周期见顶与大幅回撤。', tone: 'red' },
              { range: '40% – 50%', title: '山寨扩散区间', desc: '流动性向以太坊等主流公链与核心赛道活跃轮动。', tone: 'orange' },
              { range: '50% – 60%', title: 'BTC 主导均衡区', desc: '比特币现货ETF 等机构资金率先夯实 BTC 底座的健康主导阶段。', tone: 'blue' },
              { range: '60% 以上', title: 'BTC 独秀 / 避险区', desc: '牛市极初期或熊市避险期，BTC 相对山寨币保持压倒性强势。', tone: 'green' },
            ],
            caption: '※ 比特币现货ETF 时代机构资金沉淀在传统券商账户中，BTC.D 中枢可能高于历史周期。',
          },
        },
        {
          id: 'capital-rotation-four-phases',
          heading: '2. 加密市场资金轮动四阶段机制',
          paragraphs: [
            '增量资金通常从流动性最深的比特币进入，再逐级向下传导。但比特币现货ETF 资金停留在传统金融体系内无法直接切换至链上山寨币，因此第 1 阶段（BTC 独涨）往往比以往更持久。',
          ],
          diagram: {
            type: 'step-cards',
            title: '加密资金轮动（Rotation）四阶段路径',
            subtitle: '从 BTC 领涨到山寨过热再到避险回流的典型演进',
            cols: 4,
            steps: [
              { badge: '第1阶段 · BTC独涨', title: '比特币率先领涨', value: 'BTC ↑ · BTC.D ↑', desc: '新增法币与 ETF 买盘集中流入 BTC，山寨币相对汇率走弱。' },
              { badge: '第2阶段 · 主流大盘', title: '大盘公链承接轮动', value: 'BTC横盘 · 主流 ↑', desc: 'BTC 高位盘整期间，风险偏好外溢至以太坊等头部资产。' },
              { badge: '第3阶段 · 中小过热', title: '全面山寨季与高波动', value: 'BTC.D 急跌 · FOMO', desc: '散户情绪沸腾，中小盘短期暴涨，最需严守止盈与风控。' },
              { badge: '第4阶段 · 避险回流', title: '资金退守 BTC 与现金', value: '大盘下跌 · BTC.D 反弹', desc: '宏观冲击或杠杆清算触发山寨急跌，资金迅速撤回 BTC。' },
            ],
            caption: '在 ETF 结构下，全面普涨的概率下降，具备流动性与基本面的头部标的更易获得轮动青睐。',
          },
        },
        {
          id: 'four-quadrant-matrix',
          heading: '3. BTC 价格 × BTC.D 四象限情景矩阵',
          paragraphs: [
            '由于 BTC.D 是比值指标，上升既可能代表健康的 BTC 主升浪，也可能代表山寨币暴跌引发的避险恐慌。务必按下表四象限交叉判定。',
          ],
          table: {
            headers: ['情景象限', 'BTC 价格', 'BTC.D 方向', '市场供需解读', '仓位应对原则'],
            rows: [
              ['第一象限 · BTC 主导牛市', '上涨 (↑)', '上涨 (↑)', '增量与 ETF 资金集中买入 BTC，山寨跑输', '坚守 BTC 核心仓位，切忌过早追高弱势山寨'],
              ['第二象限 · 山寨轮动季', '上涨/横盘 (↑/→)', '下跌 (↓)', 'BTC 企稳托底，风险偏好向主流山寨扩散', '精选大盘标的参与，预设分批止盈线'],
              ['第三象限 · 恐慌避险期', '下跌 (↓)', '上涨 (↑)', '全市场普跌且山寨跌幅远大于 BTC', '果断降低高弹性仓位，退守 BTC 与现金'],
              ['第四象限 · 分化/熊末错觉', '下跌 (↓)', '下跌 (↓)', '局部山寨抗跌或稳定币增发稀释分母', '持续性弱，先核查稳定币占比再做决策'],
            ],
          },
          callout: {
            tone: 'info',
            title: '结合 ETH/BTC 与 TOTAL3 交叉验证',
            body: '判断轮动真伪时，建议同步观察 ETH/BTC 汇率以及剔除 BTC/ETH 后的总市值（TOTAL3）是否同步突破上行。',
          },
        },
        {
          id: 'stablecoin-trap-and-rebalancing',
          heading: '4. 稳定币分母陷阱与组合再平衡纪律',
          paragraphs: [
            'USDT 与 USDC 市值被计入加密总市值分母，当稳定币大规模增发时，即便山寨币毫无起色也会使 BTC.D 下降。长期投资者宜维持 70%–90% BTC 核心底仓，并在 BTC.D 跌入过热低位时将山寨超额收益分批转回 BTC 或现金。',
          ],
          callout: {
            tone: 'warn',
            title: '警惕分母长期扩容带来的历史不可比性',
            body: '新币持续发行与稳定币扩容会系统性做大分母，应以近 1–2 年区间而非 2017 年极值作为 BTC.D 参照。',
          },
        },
      ],
      faqs: [
        {
          q: 'BTC.D 突破 60% 就意味着山寨季马上到来吗？',
          a: '不一定。熊市避险或 ETF 单边吸筹同样会推高 BTC.D 超过 60%。需待 BTC 企稳且 BTC.D 明确高位拐头下行后，再确认轮动信号。',
        },
        {
          q: '美国比特币现货ETF 是否改变了传统的山寨轮动节奏？',
          a: '是的。传统券商账户中的 ETF 资金难以直接流向链上小盘山寨币，导致 BTC 主导周期拉长、山寨行情更趋分化。',
        },
        {
          q: 'BTC.D 如何与恐惧贪婪指数配合使用？',
          a: '极度恐惧（<25）叠加 BTC.D 走高常对应防御筑底；极度贪婪（>75）叠加 BTC.D 急跌则往往预警阶段性过热见顶。',
        },
        {
          q: '在 SatsPulse 哪里可以查看实时比特币市占率 (BTC.D)？',
          a: '在 SatsPulse 首页实时仪表盘顶部即可同屏查看 BTC 价格、比特币市占率 (BTC.D)、恐惧贪婪指数与泡菜溢价。',
        },
      ],
      cta: {
        title: '在 SatsPulse 仪表盘实时追踪比特币市占率与市场情绪',
        desc: '同屏监测比特币价格、BTC.D、恐惧贪婪指数与实时泡菜溢价，把握资金轮动节奏。',
        btnLabel: '打开实时仪表盘 →',
      },
      relatedCards: [
        { tag: '实时仪表盘', title: 'SatsPulse 比特币实时仪表盘', desc: '同屏查看 BTC 价格、市占率、恐惧贪婪与全球市值', href: '/' },
        { tag: '指标与情绪', title: '恐惧贪婪指数解读与逆向策略', desc: '结合 BTC.D 运用六大情绪维度进行仓位管理', href: '/guides/fear-greed-index-guide/' },
        { tag: '估值分析', title: '美国比特币现货ETF 资金流向', desc: '解析机构资金抬升比特币市占率中枢的结构动因', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '指标与情绪', title: 'Upbit vs Binance 价格与流动性', desc: '对比韩国本土散户与全球美元定价结构差异', href: '/guides/upbit-vs-binance-liquidity/' },
      ],
    },
  },
};
