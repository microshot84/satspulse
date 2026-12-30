/**
 * Guide #04: Crypto Fear & Greed Index Deep-Dive (ko / en / ja / zh)
 */
export const guide04FearGreed = {
  id: '04',
  slug: 'fear-greed-index-guide',
  category: 'indicator',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 7,
  heroImage: '/assets/guides/guide-04-fear-greed.webp',
  simulator: { id: 'sim-fear-greed', afterSectionIndex: 1 },
  relatedTool: { href: '/' },
  i18n: {
    ko: {
      title: '크립토 공포·탐욕 지수 산출 원리와 역발상 분할 매수·익절 활용법',
      shortTitle: '공포·탐욕 지수 해석과 역발상 전략',
      description: '0~100 크립토 공포·탐욕 지수의 6대 구성 가중치(변동성·모멘텀·소셜·설문·도미넌스·트렌드)부터 5단계 심리 구간별 대응, 극단적 공포의 함정과 거시 지표 병행 분석법까지 정리합니다.',
      categoryLabel: '지표·심리',
      eyebrow: 'SatsPulse 심층 가이드 #04',
      heroAlt: '0에서 100까지 극단적 공포와 탐욕 심리 구간을 반원형 게이지와 데이터 지표로 시각화한 SatsPulse 공포·탐욕 지수 대표 일러스트',
      heroCaption: '공포·탐욕 지수는 군중 심리의 과열과 위축을 0~100으로 계량화해 감정적 추격 매수와 투매를 경계하게 해주는 역발상 온도계입니다.',
      summaryBullets: [
        '크립토 공포·탐욕 지수는 변동성(25%), 시장 모멘텀·거래량(25%), 소셜 미디어(15%), 설문(15%), BTC 도미넌스(10%), 검색 트렌드(10%)의 6대 요소로 산출됩니다.',
        '0~24(극단적 공포)는 과매도·분할 매집 관심 구간, 75~100(극단적 탐욕)은 레버리지 과열·리스크 축소 점검 구간으로 해석합니다.',
        '지수 15~20의 극단적 공포는 하락장 초입에도 수주간 지속될 수 있으므로 단발성 몰빵이 아닌 시간 분산 분할 매수 규칙이 필수입니다.',
        '심리 지표 단독 판단보다 김치프리미엄, 달러 인덱스(DXY), 현물 ETF 순유입 등 거시·수급 지표와 교차 검증할 때 신뢰도가 크게 높아집니다.',
      ],
      formula: {
        label: '가중 합산 산출 공식 (0~100)',
        expr: 'F&G 지수 = 변동성(25%) + 모멘텀·거래량(25%) + 소셜(15%) + 설문(15%) + 도미넌스(10%) + 검색 트렌드(10%)',
        note: '참고: 설문(15%) 집계가 일시 중단된 기간에는 나머지 5개 지표의 상대 비중으로 정규화되어 0~100 점수가 산출됩니다.',
      },
      sections: [
        {
          id: 'six-components-breakdown',
          heading: '1. 크립토 공포·탐욕 지수의 6대 구성 요소와 가중치 구조',
          paragraphs: [
            '크립토 공포·탐욕 지수(Crypto Fear & Greed Index)는 변동성이 극심한 비트코인 및 가상자산 시장의 집단 심리를 0(극단적 공포)에서 100(극단적 탐욕) 사이의 단일 점수로 요약한 대표적 센티멘트 지표입니다. 투자자들이 흔히 오해하는 것과 달리 단순 설문 조사가 아니라, 실제 가격 변동성과 거래량 데이터가 전체 비중의 절반(50%)을 차지하는 정량 중심 지표입니다.',
            '변동성(25%)은 최근 30일·90일 평균 대비 현재 가격 낙폭과 변동 폭을 측정해 비정상적 급락을 공포 신호로 반영합니다. 모멘텀·거래량(25%)은 상승일 거래량이 최근 평균을 크게 웃돌 때 탐욕 점수를 끌어올립니다. 여기에 소셜 미디어 감성(15%), 투자자 설문(15%), 비트코인 도미넌스 변화(10% — 공포 시 안전자산 선호로 BTC 도미넌스 상승), 구글 검색 트렌드(10% — 급락·폭락 검색어 급증 시 공포 반영)가 결합됩니다.',
          ],
          diagram: {
            type: 'stacked-bar',
            title: '크립토 공포·탐욕 지수 6대 구성 요소 가중치 (합계 100%)',
            subtitle: '가격·거래량 정량 데이터 50% + 군중 심리·수급 보조 지표 50% 구조',
            segments: [
              { label: '변동성 (30·90일 대비)', value: '25%', pct: 25, colorClass: 'sem-red' },
              { label: '모멘텀·거래량', value: '25%', pct: 25, colorClass: 'sem-blue' },
              { label: '소셜 미디어 감성', value: '15%', pct: 15, colorClass: 'sem-emerald' },
              { label: '시장 설문 조사', value: '15%', pct: 15, colorClass: 'sem-purple' },
              { label: 'BTC 도미넌스', value: '10%', pct: 10, colorClass: 'sem-btc' },
              { label: '구글 검색 트렌드', value: '10%', pct: 10, colorClass: 'sem-cyan' },
            ],
            caption: '※ 가격 변동성과 거래량이 절반을 차지하므로 단기 급등락 직후 지수가 하루 만에 15~20포인트 이상 급변할 수 있습니다.',
          },
        },
        {
          id: 'five-sentiment-zones',
          heading: '2. 5단계 심리 구간 해석과 역발상 대응 매트릭스',
          paragraphs: [
            '워런 버핏의 격언 “남들이 탐욕스러울 때 두려워하고, 남들이 두려워할 때 탐욕스러워라”를 비트코인 시장에 수치화해 적용할 때 가장 널리 쓰이는 기준이 바로 공포·탐욕 지수의 5단계 구간입니다. 다만 이 지표는 미래 가격을 예언하는 선행 지표가 아니라 ‘현재 군중의 포지션 쏠림과 감정 온도’를 보여주는 동행·역발상 지표라는 점을 명확히 인식해야 합니다.',
          ],
          diagram: {
            type: 'gauge-zones',
            title: '크립토 공포·탐욕 지수 심리 게이지 및 핵심 대응 영역',
            subtitle: '0(극단적 공포)에서 100(극단적 탐욕)까지 5단계 구간별 포지션 규율',
            value: 46,
            valueLabel: '중립 구간 예시 (46)',
            zones: [
              { range: '0 ~ 24', title: '극단적 공포 (Extreme Fear)', desc: '투매·강제청산이 집중되는 구간. 장기 분할 매수 비중을 점진 확대하되 추가 하락 여력을 반드시 남겨둡니다.', tone: 'red' },
              { range: '25 ~ 44', title: '공포 (Fear)', desc: '시장 경계심이 우세한 조정·횡보 구간. 정기 적립식(DCA)을 유지하며 저평가 매집을 이어갑니다.', tone: 'orange' },
              { range: '45 ~ 54', title: '중립 (Neutral)', desc: '방향성 탐색 및 수급 균형 구간. 성급한 베팅보다 거시 일정과 온체인 흐름을 관찰합니다.', tone: 'amber' },
              { range: '55 ~ 74', title: '탐욕 (Greed)', desc: '상승 추세 가속과 신규 개인 유입이 확대되는 구간. 기존 보유 추세는 유지하되 거치식 추격 매수를 경계합니다.', tone: 'green' },
              { range: '75 ~ 100', title: '극단적 탐욕 (Extreme Greed)', desc: 'FOMO와 고배율 레버리지 누적 구간. 신규 추격 매수를 중단하고 분할 익절·현금 확보를 점검합니다.', tone: 'emerald' },
            ],
            caption: '※ 실시간 공포·탐욕 지수와 30일 추이는 SatsPulse 메인 대시보드에서 매일 자동 업데이트됩니다.',
          },
          table: {
            headers: ['지수 구간', '심리 상태', '전형적 시장 현상', '권장 행동 원칙'],
            rows: [
              ['0 ~ 24', '극단적 공포', '대규모 롱 청산, 부정적 뉴스 도배, 거래소 공포 매도', '시간 분산 분할 매수(스마트 DCA 가중), 레버리지 엄금'],
              ['25 ~ 44', '공포', '반등 후 재하락 경계, 거래량 감소 및 관망세', '기본 정기 적립식 유지, 현금 비중 균형 관리'],
              ['45 ~ 54', '중립', '박스권 등락, 매수·매도 세력 힘겨루기', '기존 계획 유지, 추세 방향 확인 전 과도한 비중 변경 자제'],
              ['55 ~ 74', '탐욕', '상승 추세 가속, 신규 개인 유입 및 알트코인 순환매', '추세 추종 보유 유지, 신규 거치식 추격 매수 경계'],
              ['75 ~ 100', '극단적 탐욕', '펀딩비 급등, SNS 수익 인증 폭증, 단기 급락 위험 누적', '신규 추격 매수 중단, 목표 비중 초과분 단계적 리밸런싱'],
            ],
          },
        },
        {
          id: 'extreme-fear-trap',
          heading: '3. ‘극단적 공포’의 함정: 떨어지는 칼날과 지속 구간 대응법',
          paragraphs: [
            '초보 투자자가 공포·탐욕 지수를 활용하다 가장 크게 실수하는 장면은 지수가 20 아래로 떨어지자마자 “역발상 바닥이다”라며 준비한 현금을 단번에 투입하는 것입니다. 2022년 테라·루나 사태와 FTX 붕괴 국면에서는 공포·탐욕 지수가 무려 2개월 이상 10~20대 극단적 공포에 머물며 가격이 추가로 40~50% 더 하락한 바 있습니다.',
            '반대로 강세장 정점에서도 극단적 탐욕(80 이상) 상태가 수주간 이어지며 가격이 30% 이상 더 치솟는 경우가 흔합니다. 즉 공포·탐욕 지수는 ‘정확한 당일 변곡점’을 찍어주는 도구가 아니라, 매수·매도 강도를 서서히 조절하는 ‘기울기 조절 장치’로 써야 합니다.',
          ],
          callout: {
            tone: 'warn',
            title: '극단적 공포 구간 3원칙: 절대 일괄 매수 금지',
            body: '지수 25 이하 진입 시 대기 현금을 최소 5~8회 이상(주 단위)으로 쪼개어 투입하세요. 지수가 20 → 12 → 18로 바닥을 다지는 수주 동안 자금이 남아 있어야 진정한 저점 평균 단가를 확보할 수 있습니다.',
          },
        },
        {
          id: 'macro-and-cross-verification',
          heading: '4. 거시·온체인·김프 지표와의 교차 검증 프레임워크',
          paragraphs: [
            '공포·탐욕 지수의 노이즈를 걸러내려면 최소 2개 이상의 독립 지표와 함께 읽어야 합니다. 첫째, 국내 투자자라면 SatsPulse 김치프리미엄과 병행해 보세요. 글로벌 공포·탐욕 지수가 20 이하(극단적 공포)이면서 동시에 국내 김치프리미엄이 역프리미엄(음수)으로 내려앉았다면, 글로벌 투매와 국내 패닉이 겹친 고신뢰 분할 매집 구간일 가능성이 높습니다.',
            '둘째, 거시 유동성 지표(미국 10년물 국채 금리, 달러 인덱스 DXY, 미국 현물 비트코인 ETF 순유입 추이)를 확인하세요. 거시 유동성이 긴축으로 급변하는 초입의 공포는 장기화되기 쉽지만, 유동성 환경이 안정적인 상태에서 단기 레버리지 청산만으로 지수가 급락한 공포는 빠르게 V자 반등하는 경향이 강합니다.',
            '마지막으로 일일 수치의 급등락에 흔들리지 않도록 7일 이동평균과 30일 추세선을 함께 보며 “공포가 깊어지는 중인가, 아니면 극단적 공포에서 서서히 탈출(20 → 30 상향 돌파)하는 중인가”를 구분하는 습관이 실전 승률을 높여줍니다.',
          ],
          callout: {
            tone: 'tip',
            title: '고신뢰 역발상 조합 시그널',
            body: '① 공포·탐욕 지수 25 이하(7일 평균) + ② 김치프리미엄 0% 이하(역프) + ③ 선물 펀딩비 음수 전환이 동시에 나타나면 단기 과매도 해소 확률이 크게 높아집니다.',
          },
        },
      ],
      faqs: [
        {
          q: '크립토 공포·탐욕 지수는 하루에 몇 번 업데이트되나요?',
          a: '대표 원천 데이터(Alternative.me 기준)는 매일 UTC 00:00(한국시간 오전 9시)에 1회 갱신됩니다. 따라서 장중 급변동이 발생하면 다음 날 아침 갱신 시점에 점수가 크게 점프하거나 급락할 수 있습니다.',
        },
        {
          q: '비트코인 가격이 올랐는데도 공포·탐욕 지수가 여전히 ‘공포’인 이유는 무엇인가요?',
          a: '지수의 절반을 차지하는 변동성과 모멘텀 지표가 최근 30일·90일 평균과 비교해 산출되기 때문입니다. 큰 폭의 하락 이후 며칠 반등하더라도 30일 평균 변동성이 높고 소셜·검색 심리가 아직 위축되어 있으면 지수는 후행적으로 천천히 회복합니다.',
        },
        {
          q: '극단적 탐욕(80 이상)이 뜨면 보유 중인 비트코인을 전부 매도해야 하나요?',
          a: '전량 매도는 강한 강세장 후반부의 추가 상승을 놓칠 위험이 큽니다. 장기 적립식 투자자라면 전량 청산 대신 신규 추격 매수를 멈추고, 포트폴리오 목표 비중을 초과한 수익분 일부(예: 10~20%)만 단계적으로 리밸런싱하는 방식이 안정적입니다.',
        },
        {
          q: '공포·탐욕 지수는 알트코인에도 똑같이 적용되나요?',
          a: '이 지수는 주로 비트코인 가격 변동성, 거래량, 도미넌스를 중심으로 산출됩니다. 다만 알트코인 시장은 비트코인 심리에 훨씬 민감하게 반응하므로, 극단적 탐욕 구간에서는 알트코인 변동성 리스크가 비트코인보다 2~3배 더 커진다는 점을 유의해야 합니다.',
        },
      ],
      cta: {
        title: '오늘의 실시간 공포·탐욕 지수와 시장 브리핑을 대시보드에서 확인하세요',
        desc: '실시간 비트코인 시세, 공포·탐욕 지수, 김치프리미엄, 거시 지표와 6시간 AI 시황 브리핑을 한 화면에서 점검할 수 있습니다.',
        btnLabel: '실시간 대시보드 열기 →',
      },
      relatedCards: [
        { tag: '실시간 대시보드', title: 'SatsPulse 라이브 대시보드', desc: '실시간 비트코인 시세, 공포·탐욕 지수, 김프 및 거시 브리핑', href: '/' },
        { tag: '지표·심리', title: '김치프리미엄(김프) 해석과 대응', desc: '공포·탐욕 지수와 교차 검증하는 국내 수급 괴리율 분석', href: '/guides/kimchi-premium-guide/' },
        { tag: '단위·전략', title: 'DCA 적립식 vs 거치식 백테스트', desc: '공포 구간 가중치를 결합한 스마트 적립식 전략', href: '/guides/dca-backtest-strategy/' },
        { tag: '밸류에이션', title: '비트코인 시가총액 vs 금·빅테크', desc: '단기 심리를 넘어 장기 가치 기준점을 잡는 시총 분석', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
    en: {
      title: 'Crypto Fear & Greed Index — 6 Weights & Contrarian Strategy',
      shortTitle: 'Fear & Greed Index Strategy',
      description: 'Break down the 6 weighted inputs of the Crypto Fear & Greed Index, master the 5 sentiment zones, avoid prolonged-fear traps, and verify with macro data.',
      categoryLabel: 'Indicators & Sentiment',
      eyebrow: 'SatsPulse Deep-Dive #04',
      heroAlt: 'SatsPulse illustration visualizing the 0 to 100 Crypto Fear and Greed sentiment gauge and market psychology zones',
      heroCaption: 'Quantifying crowd emotion from 0 to 100 helps disciplined investors resist FOMO chasing and capitulation selling.',
      summaryBullets: [
        'The index blends six weighted inputs: Volatility (25%), Market Momentum/Volume (25%), Social Media (15%), Surveys (15%), Bitcoin Dominance (BTC.D, 10%), and Search Trends (10%).',
        'Readings of 0–24 (Extreme Fear) highlight oversold accumulation zones, while 75–100 (Extreme Greed) warn of crowded leverage and elevated pullback risk.',
        'Extreme Fear can persist for weeks during deep bear markets, so contrarian buyers must scale in gradually rather than deploying all cash at once.',
        'Cross-checking sentiment against Kimchi Premium, USD liquidity (DXY), and Spot Bitcoin ETF flows dramatically filters out false signals.',
      ],
      formula: {
        label: 'Weighted Composite Formula (0–100)',
        expr: 'F&G Score = Volatility (25%) + Momentum/Volume (25%) + Social (15%) + Surveys (15%) + Dominance (10%) + Trends (10%)',
        note: 'Note: Whenever weekly surveys are paused, the remaining five components are normalized proportionally to preserve the 0–100 scale.',
      },
      sections: [
        {
          id: 'six-components-breakdown',
          heading: '1. Inside the 6 Weighted Components of the Fear & Greed Index',
          paragraphs: [
            'The Crypto Fear & Greed Index compresses Bitcoin market psychology into a daily 0–100 score. Contrary to popular belief, it is not just a sentiment poll: hard market data—price volatility and trading volume—accounts for half (50%) of the entire calculation.',
            'Volatility (25%) compares current drawdowns against 30- and 90-day averages, flagging unusual downside spikes as fear. Momentum and volume (25%) measure buying pressure relative to recent norms. Social sentiment (15%), investor surveys (15%), Bitcoin Dominance (BTC.D) shifts (10%—capital rotating from altcoins into BTC signals defensive fear), and search query spikes (10%) round out the composite.',
          ],
          diagram: {
            type: 'stacked-bar',
            title: 'Crypto Fear & Greed Index 6-Component Weights (Total 100%)',
            subtitle: '50% quantitative price/volume telemetry + 50% crowd sentiment and market structure',
            segments: [
              { label: 'Volatility (30d/90d)', value: '25%', pct: 25, colorClass: 'sem-red' },
              { label: 'Momentum & Volume', value: '25%', pct: 25, colorClass: 'sem-blue' },
              { label: 'Social Sentiment', value: '15%', pct: 15, colorClass: 'sem-emerald' },
              { label: 'Market Surveys', value: '15%', pct: 15, colorClass: 'sem-purple' },
              { label: 'Bitcoin Dominance', value: '10%', pct: 10, colorClass: 'sem-btc' },
              { label: 'Search Trends', value: '10%', pct: 10, colorClass: 'sem-cyan' },
            ],
            caption: 'Because 50% tracks live volatility and volume, sharp daily candles can swing the index by 15–20 points overnight.',
          },
        },
        {
          id: 'five-sentiment-zones',
          heading: '2. Reading the 5 Sentiment Zones With Contrarian Discipline',
          paragraphs: [
            'The index operationalizes Warren Buffett’s classic maxim—“be fearful when others are greedy, and greedy when others are fearful.” Rather than predicting tomorrow’s exact candle, it gauges how crowded positioning and emotional bias have become.',
          ],
          diagram: {
            type: 'gauge-zones',
            title: 'Crypto Fear & Greed Sentiment Gauge & Action Zones',
            subtitle: 'Structured 5-zone risk discipline from 0 (Extreme Fear) to 100 (Extreme Greed)',
            value: 46,
            valueLabel: 'Neutral Example (46)',
            zones: [
              { range: '0 – 24', title: 'Extreme Fear', desc: 'Forced liquidations and panic headlines dominate. Gradually weight DCA buys while keeping dry powder for deeper dips.', tone: 'red' },
              { range: '25 – 44', title: 'Fear', desc: 'Cautious consolidation and muted retail appetite. Maintain steady recurring accumulation.', tone: 'orange' },
              { range: '45 – 54', title: 'Neutral', desc: 'Balanced sentiment awaiting a macro or technical catalyst. Stick to base allocation plans.', tone: 'amber' },
              { range: '55 – 74', title: 'Greed', desc: 'Strong uptrend with rising retail inflows and alt rotation. Let core trend run while avoiding oversized lump-sum chasing.', tone: 'green' },
              { range: '75 – 100', title: 'Extreme Greed', desc: 'FOMO and high funding rates build fragility. Halt chasing and review staged rebalancing.', tone: 'emerald' },
            ],
            caption: 'Check the live daily Fear & Greed Index and 30-day trend on the SatsPulse Live Dashboard.',
          },
          table: {
            headers: ['Score Range', 'Sentiment Regime', 'Typical Market Signature', 'Disciplined Action'],
            rows: [
              ['0 – 24', 'Extreme Fear', 'Cascading long liquidations, capitulation headlines', 'Scale in via multi-week DCA tranches; avoid leverage'],
              ['25 – 44', 'Fear', 'Skeptical bounces, declining spot volume', 'Maintain standard scheduled DCA cadence'],
              ['45 – 54', 'Neutral', 'Range-bound chop and balanced positioning', 'Hold base plan; avoid overtrading noise'],
              ['55 – 74', 'Greed', 'Strong uptrend, rising retail inflows and alt rotation', 'Let core trend run; avoid oversized lump-sum chasing'],
              ['75 – 100', 'Extreme Greed', 'Spiking funding rates, euphoric social feeds', 'Pause aggressive chasing; rebalance excess weight gradually'],
            ],
          },
        },
        {
          id: 'extreme-fear-trap',
          heading: '3. The Extreme Fear Trap: Why Falling Knives Last Longer Than Expected',
          paragraphs: [
            'The most expensive mistake with sentiment gauges is going all-in the very first day the index drops below 20. During the 2022 Terra/Luna and FTX unwinds, the index remained trapped in Extreme Fear (10–24) for over two months while Bitcoin fell another 40%–50%.',
            'Similarly, during parabolic bull runs, Extreme Greed (80+) can persist for weeks as prices climb another 30%+. Treat the index as a position-sizing dimmer switch—never as a single-day top/bottom trigger.',
          ],
          callout: {
            tone: 'warn',
            title: 'Never Deploy All Dry Powder on Day One of Extreme Fear',
            body: 'Split contrarian reserves into at least 5–8 weekly tranches once the index falls below 25 so you still have capital if panic deepens over several weeks.',
          },
        },
        {
          id: 'macro-and-cross-verification',
          heading: '4. Cross-Checking Sentiment With Macro, ETF Flows & Local Spreads',
          paragraphs: [
            'Sentiment readings become far more actionable when paired with independent structural metrics. Combining Extreme Fear (<25) with a negative Kimchi Premium (local discount) and negative perpetual funding rates often marks high-conviction washout zones.',
            'Macro liquidity context matters equally: fear triggered by a sudden leverage flush during stable liquidity tends to rebound quickly, whereas fear driven by tightening central bank liquidity can linger. Tracking a 7-day moving average helps distinguish worsening panic from early sentiment recovery.',
          ],
          callout: {
            tone: 'tip',
            title: 'High-Conviction Contrarian Confluence',
            body: 'When 7-day Fear & Greed < 25 aligns with a negative Kimchi Premium and negative futures funding rates, short-term oversold exhaustion probability rises sharply.',
          },
        },
      ],
      faqs: [
        {
          q: 'How often does the Crypto Fear & Greed Index update?',
          a: 'The benchmark index (Alternative.me) updates once daily at 00:00 UTC. Sharp intraday swings will reflect in the next daily refresh, occasionally causing 15–20 point jumps.',
        },
        {
          q: 'Why can the index stay in “Fear” even after Bitcoin bounces for two days?',
          a: 'Because volatility and momentum are benchmarked against 30- and 90-day baselines, sentiment recovers with a lag until realized volatility cools and volume breadth improves.',
        },
        {
          q: 'Should I sell 100% of my Bitcoin when Extreme Greed exceeds 80?',
          a: 'Full liquidation risks missing major bull-market extensions. Most long-term investors simply stop chasing new entries and trim only excess allocation (e.g., 10%–20%) back to target weights.',
        },
        {
          q: 'Does the Fear & Greed Index apply equally to altcoins?',
          a: 'The formula is anchored primarily to Bitcoin data. While altcoins correlate with broad sentiment, they typically experience 2×–3× sharper drawdowns once Extreme Greed unwinds.',
        },
      ],
      cta: {
        title: 'Track Today’s Live Fear & Greed Index on the SatsPulse Dashboard',
        desc: 'Monitor real-time BTC price, Fear & Greed score, Kimchi Premium, macro gauges, and 6-hour AI market briefings in one view.',
        btnLabel: 'Open Live Dashboard →',
      },
      relatedCards: [
        { tag: 'Live Dashboard', title: 'SatsPulse Live Dashboard', desc: 'Real-time Bitcoin price, Fear & Greed score, Kimchi Premium, and briefings', href: '/' },
        { tag: 'Indicators & Sentiment', title: 'Kimchi Premium Guide & Strategy', desc: 'Cross-checking local KRW spread overheating against global sentiment', href: '/guides/kimchi-premium-guide/' },
        { tag: 'Units & Strategy', title: 'Bitcoin DCA vs. Lump-Sum', desc: 'Integrating Extreme Fear weighting into recurring accumulation', href: '/guides/dca-backtest-strategy/' },
        { tag: 'Valuation', title: 'Bitcoin Market Cap vs. Gold & Tech', desc: 'Anchoring long-term valuation beyond short-term crowd emotions', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
    ja: {
      title: '暗号資産 恐怖・強欲指数の算出原理と逆張り分割買付・利確活用法',
      shortTitle: '恐怖・強欲指数と逆張り戦略',
      description: '0〜100の恐怖・強欲指数を構成する6大ウェイト（ボラティリティ・モメンタム・SNS・アンケート・ドミナンス・検索トレンド）から5段階ゾーン対応、極端な恐怖の罠とマクロ併用分析まで解説します。',
      categoryLabel: '指標・心理',
      eyebrow: 'SatsPulse 深掘りガイド #04',
      heroAlt: '0から100までの極端な恐怖と強欲ゾーンを半円ゲージで視覚化したSatsPulse恐怖・強欲指数代表イラスト',
      heroCaption: '恐怖・強欲指数は市場心理の偏りを0〜100で数値化し、高値追いやパニック売りを抑止する逆張り温度計です。',
      summaryBullets: [
        '恐怖・強欲指数はボラティリティ（25%）、モメンタム・出来高（25%）、SNS（15%）、アンケート（15%）、ビットコイン・ドミナンス（10%）、検索トレンド（10%）の6要素で構成されます。',
        '0〜24（極端な恐怖）は売られ過ぎ・分割仕込みの注目帯、75〜100（極端な強欲）は過熱・リバランス点検帯として機能します。',
        '極端な恐怖は弱気相場で数週間続くこともあるため、一括逆張りではなく時間分散の分割ルールが必須です。',
        'キムチプレミアムや米ドル指数（DXY）・現物ビットコインETFフローと併用することでダマシを大きく減らせます。',
      ],
      formula: {
        label: '加重平均算出式（0〜100）',
        expr: 'F&G指数 = ボラティリティ(25%) + モメンタム・出来高(25%) + SNS(15%) + 調査(15%) + ドミナンス(10%) + 検索(10%)',
        note: '※アンケート集計が一時停止している期間は、残り5指標の相対比率で0〜100へ正規化されます。',
      },
      sections: [
        {
          id: 'six-components-breakdown',
          heading: '1. 恐怖・強欲指数を構成する6大指標とウェイト構造',
          paragraphs: [
            '暗号資産の恐怖・強欲指数は、市場参加者の集団心理を0（極端な恐怖）〜100（極端な強欲）で示す代表的なセンチメント指標です。単なる人気投票ではなく、価格変動率（ボラティリティ）とモメンタム・出来高という定量データが全体の50%を占めています。',
            '残りの50%はSNSセンチメント、市場アンケート、ビットコイン・ドミナンス (BTC.D)（恐怖局面ではアルトからBTCへ資金が退避し上昇）、Google検索トレンドで構成され、定量と定性の両面から市場温度を測ります。',
          ],
          diagram: {
            type: 'stacked-bar',
            title: '暗号資産 恐怖・強欲指数 6大構成ウェイト（合計100%）',
            subtitle: '価格・出来高の定量データ50%＋群衆心理・需給構造50%',
            segments: [
              { label: 'ボラティリティ（30/90日比）', value: '25%', pct: 25, colorClass: 'sem-red' },
              { label: 'モメンタム・出来高', value: '25%', pct: 25, colorClass: 'sem-blue' },
              { label: 'SNSセンチメント', value: '15%', pct: 15, colorClass: 'sem-emerald' },
              { label: '市場アンケート', value: '15%', pct: 15, colorClass: 'sem-purple' },
              { label: 'ビットコイン・ドミナンス', value: '10%', pct: 10, colorClass: 'sem-btc' },
              { label: 'Google検索トレンド', value: '10%', pct: 10, colorClass: 'sem-cyan' },
            ],
            caption: '※価格と出来高が半分を占めるため、急騰落の翌日には指数が15〜20ポイント急変することがあります。',
          },
        },
        {
          id: 'five-sentiment-zones',
          heading: '2. 5段階心理ゾーンの読み方と逆張り対応マトリクス',
          paragraphs: [
            '指数は明日の価格を予言するものではなく「現在のポジションの偏りと感情の過熱度」を示します。5段階ごとの行動原則を事前に決めておくことで、相場急変時の衝動的な売買を防げます。',
          ],
          diagram: {
            type: 'gauge-zones',
            title: '恐怖・強欲指数 心理ゲージと対応ゾーン',
            subtitle: '0（極端な恐怖）から100（極端な強欲）までの5段階規律ルール',
            value: 46,
            valueLabel: '中立ゾーンの例（46）',
            zones: [
              { range: '0 〜 24', title: '極端な恐怖 (Extreme Fear)', desc: '強制ロスカットと悲観報道が集中。余力を残しつつ時間分散で買増しを検討します。', tone: 'red' },
              { range: '25 〜 44', title: '恐怖 (Fear)', desc: '警戒感が残る調整・保ち合い帯。通常のドルコスト平均法 (DCA) を淡々と継続します。', tone: 'orange' },
              { range: '45 〜 54', title: '中立 (Neutral)', desc: '需給均衡の方向感待ち。大きな比率変更は避け、マクロとオンチェーンを監視します。', tone: 'amber' },
              { range: '55 〜 74', title: '強欲 (Greed)', desc: '上昇トレンド加速と個人資金流入が拡大する局面。保有は維持しつつ大口一括の高値追いを警戒します。', tone: 'green' },
              { range: '75 〜 100', title: '極端な強欲 (Extreme Greed)', desc: 'FOMOとレバレッジ過熱帯。新規の高値追いを止め、段階的なリバランスを点検します。', tone: 'emerald' },
            ],
            caption: '※最新の恐怖・強欲指数と推移はSatsPulseメインダッシュボードで毎日自動更新されます。',
          },
          table: {
            headers: ['指数帯', '心理状態', '典型的な相場現象', '推奨アクション'],
            rows: [
              ['0 〜 24', '極端な恐怖', '大規模ロング清算、悲観ニュース集中、投げ売り', '複数週に分けた分割買増し、レバレッジ厳禁'],
              ['25 〜 44', '恐怖', '反発への懐疑、出来高低下と様子見', '基本のドルコスト平均法 (DCA) を維持、現金比率の均衡保持'],
              ['45 〜 54', '中立', 'レンジ推移、売り買い拮抗', '既存ルール継続、ノイズでの過剰売買を回避'],
              ['55 〜 74', '強欲', '上昇トレンド加速、個人流入とアルト循環', '保有維持しつつ大口一括の高値追いは警戒'],
              ['75 〜 100', '極端な強欲', '資金調達率急騰、SNS利益報告の急増', '追随買い停止、目標比率超過分の段階リバランス'],
            ],
          },
        },
        {
          id: 'extreme-fear-trap',
          heading: '3. 「極端な恐怖」の罠：落ちるナイフと長期停滞への備え',
          paragraphs: [
            '指数が20を割った初日に待機資金を全額投入してしまうのは最も多い失敗です。2022年の急落局面では2か月以上も極端な恐怖（10〜24）に張り付き、そこからさらに価格が半減しました。',
            '逆に強気相場では極端な強欲（80超）のまま数週間続伸することも珍しくありません。指数はピンポイントの天井・底当てではなく、買付・利確のペースを調整するダイヤルとして使うのが本質です。',
          ],
          callout: {
            tone: 'warn',
            title: '極端な恐怖でも初日一括買いは厳禁',
            body: '25以下へ突入したら、待機資金を最低5〜8回（週単位）に分割して投入してください。恐怖が数週間長引いても買い続けられる余力が平均単価を守ります。',
          },
        },
        {
          id: 'macro-and-cross-verification',
          heading: '4. マクロ指標・キムチプレミアムとの交差検証',
          paragraphs: [
            'センチメント指標の精度を高めるには独立した指標との併用が有効です。恐怖・強欲指数が25以下かつキムチプレミアムが逆プレミアム（マイナス）、さらに先物資金調達率がマイナスへ転じた局面は短期売られ過ぎの信頼度が高まります。',
            'あわせて米国債利回りやDXY（ドル指数）、現物ビットコインETFフローを確認し、7日移動平均で「恐怖が深化中か、底打ち反転中か」を見極める習慣をつけましょう。',
          ],
          callout: {
            tone: 'tip',
            title: '高信頼の逆張り複合シグナル',
            body: '①7日平均F&Gが25以下 ＋ ②キムチプレミアム0%未満 ＋ ③先物資金調達率マイナスが重なると、短期パニック一巡の確度が大きく高まります。',
          },
        },
      ],
      faqs: [
        {
          q: '恐怖・強欲指数は1日に何回更新されますか？',
          a: '代表的なAlternative.me基準では毎日UTC 00:00（日本時間午前9時）に1回更新されます。日中の急変動は翌朝の更新で大きく反映されます。',
        },
        {
          q: '価格が反発しているのに指数が「恐怖」のままなのはなぜですか？',
          a: 'ウェイトの50%を占めるボラティリティとモメンタムが過去30日・90日平均との比較で算出されるため、急落直後の短期反発では遅行して緩やかに回復します。',
        },
        {
          q: '極端な強欲（80以上）になったら全額売却すべきですか？',
          a: '全額売却は強気相場後半の伸びを取り逃がすリスクがあります。新規の高値追いを止め、ポートフォリオ目標比率を超えた利益分（10〜20%程度）だけ段階的にリバランスする方が堅実です。',
        },
        {
          q: 'アルトコイン投資にもそのまま使えますか？',
          a: '算出基盤はビットコイン中心ですが、市場全体の温度計として参考になります。ただし極端な強欲からの反落時はアルトコインの変動幅がBTCの2〜3倍になりやすい点に注意が必要です。',
        },
      ],
      cta: {
        title: '今日のリアルタイム恐怖・強欲指数と市況ブリーフィングを確認',
        desc: 'ビットコイン価格、恐怖・強欲指数、キムチプレミアム、マクロ指標と6時間AIブリーフィングを一画面でチェックできます。',
        btnLabel: 'ライブダッシュボードを開く →',
      },
      relatedCards: [
        { tag: 'ライブ画面', title: 'SatsPulse ライブダッシュボード', desc: 'リアルタイムBTC価格・恐怖強欲指数・キムチプレミアム・市況解説', href: '/' },
        { tag: '指標・心理', title: 'キムチプレミアム解説と対応', desc: 'グローバル心理と交差検証する韓国市場の需給乖離分析', href: '/guides/kimchi-premium-guide/' },
        { tag: '単位・戦略', title: 'ドルコスト平均法 (DCA) vs 一括投資', desc: '極端な恐怖帯での買増し加重を組み込んだDCA戦略', href: '/guides/dca-backtest-strategy/' },
        { tag: 'バリュエーション', title: 'ビットコイン時価総額 vs 金・ビッグテック', desc: '短期心理を超えて長期価値の基準軸を掴む時価総額分析', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
    zh: {
      title: '加密恐惧与贪婪指数原理解析 — 六大权重与逆向分批买卖实战法',
      shortTitle: '恐惧与贪婪指数逆向策略',
      description: '全面拆解 0~100 恐惧与贪婪指数的六大加权因子（波动率、动量成交量、社交、调查、市占率、搜索趋势），掌握五阶段情绪应对、极端恐惧陷阱与宏观交叉验证框架。',
      categoryLabel: '指标与情绪',
      eyebrow: 'SatsPulse 深度指南 #04',
      heroAlt: '以半圆仪表盘展示 0 至 100 极端恐惧与贪婪情绪区间的 SatsPulse 主图',
      heroCaption: '恐惧与贪婪指数将群体情绪量化为 0~100 分值，是帮助投资者克服追涨杀跌的逆向温度计。',
      summaryBullets: [
        '指数由六大因子加权构成：波动率（25%）、市场动量/成交量（25%）、社交媒体（15%）、调查（15%）、比特币市占率 (BTC.D，10%) 与搜索趋势（10%）。',
        '0~24（极端恐惧）对应超卖分批吸筹关注区，75~100（极端贪婪）提示杠杆拥挤与阶段再平衡窗口。',
        '深熊期间极端恐惧可能持续数周以上，逆向买入必须分批拉长时间，切忌首日满仓抄底。',
        '将情绪指数与泡菜溢价、美元指数（DXY）及比特币现货ETF 净流入交叉验证，可大幅过滤假信号。',
      ],
      formula: {
        label: '加权综合计算公式（0~100）',
        expr: 'F&G 指数 = 波动率(25%) + 动量成交量(25%) + 社交(15%) + 调查(15%) + 市占率(10%) + 搜索趋势(10%)',
        note: '注：当问卷调查暂停统计时，其余五项指标会按比例归一化，维持 0~100 满分区间。',
      },
      sections: [
        {
          id: 'six-components-breakdown',
          heading: '1. 恐惧与贪婪指数的六大构成因子与权重解析',
          paragraphs: [
            '加密恐惧与贪婪指数将高波动的比特币市场情绪浓缩为每日 0（极端恐惧）至 100（极端贪婪）的单一读数。与许多人的直觉相反，它并非简单的情绪投票——真实的价格波动率与成交量动量合计占据了整整 50% 的权重。',
            '其余 50% 融合了社交媒体情绪（15%）、投资者调查（15%）、比特币市占率 (BTC.D) 变化（10%——恐慌时资金从山寨币回流 BTC 会推升市占率）以及谷歌搜索趋势（10%），从量化与行为双维度刻画市场温度。',
          ],
          diagram: {
            type: 'stacked-bar',
            title: '加密恐惧与贪婪指数六大构成权重（合计 100%）',
            subtitle: '50% 价格与成交量量化数据 + 50% 群体情绪与资金结构',
            segments: [
              { label: '波动率（对比 30/90 日）', value: '25%', pct: 25, colorClass: 'sem-red' },
              { label: '动量与成交量', value: '25%', pct: 25, colorClass: 'sem-blue' },
              { label: '社交媒体情绪', value: '15%', pct: 15, colorClass: 'sem-emerald' },
              { label: '市场问卷调查', value: '15%', pct: 15, colorClass: 'sem-purple' },
              { label: '比特币市占率', value: '10%', pct: 10, colorClass: 'sem-btc' },
              { label: '谷歌搜索趋势', value: '10%', pct: 10, colorClass: 'sem-cyan' },
            ],
            caption: '※ 因 50% 权重来自实时波动与量能，单日剧烈涨跌后指数可能隔日跳变 15~20 分。',
          },
        },
        {
          id: 'five-sentiment-zones',
          heading: '2. 五阶段情绪区间判读与逆向行动矩阵',
          paragraphs: [
            '该指数并非预测明日涨跌的水晶球，而是衡量当下仓位拥挤度与情绪极端程度的标尺。提前为五个区间制定执行纪律，才能在剧烈波动中保持理性。',
          ],
          diagram: {
            type: 'gauge-zones',
            title: '恐惧与贪婪指数情绪仪表盘及应对区间',
            subtitle: '从 0（极端恐惧）到 100（极端贪婪）的五阶段仓位纪律框架',
            value: 46,
            valueLabel: '中性区间示例 (46)',
            zones: [
              { range: '0 ~ 24', title: '极端恐惧 (Extreme Fear)', desc: '爆仓与悲观头条集中。适合拉长周期分批加码定投，同时保留应对二次探底的现金。', tone: 'red' },
              { range: '25 ~ 44', title: '恐惧 (Fear)', desc: '市场谨慎观望与缩量盘整阶段。维持既定定投 (DCA) 买入节奏。', tone: 'orange' },
              { range: '45 ~ 54', title: '中性 (Neutral)', desc: '多空力量均衡，等待宏观或技术催化。维持基准配置，减少无效操作。', tone: 'amber' },
              { range: '55 ~ 74', title: '贪婪 (Greed)', desc: '上升趋势加速且场外资金与山寨轮动活跃。顺势持有核心仓位，克制大额追涨。', tone: 'green' },
              { range: '75 ~ 100', title: '极端贪婪 (Extreme Greed)', desc: 'FOMO 与高杠杆堆积。停止追高，评估将超配盈利部分分批再平衡。', tone: 'emerald' },
            ],
            caption: '※ 实时恐惧与贪婪指数及 30 日走势每日同步更新于 SatsPulse 实时仪表盘。',
          },
          table: {
            headers: ['分值区间', '情绪状态', '典型市场特征', '建议执行原则'],
            rows: [
              ['0 ~ 24', '极端恐惧', '多头连环清算、恐慌抛压集中', '多周分批吸筹（智能定投加权），严禁杠杆'],
              ['25 ~ 44', '恐惧', '反弹犹豫、成交缩量与观望情绪', '坚持常规周期定投 (DCA)，保持现金平衡'],
              ['45 ~ 54', '中性', '箱体震荡、多空博弈均衡', '按原计划持有，避免追逐短线噪音'],
              ['55 ~ 74', '贪婪', '趋势加速、场外资金与山寨轮动', '顺势持有核心仓位，克制大额追涨'],
              ['75 ~ 100', '极端贪婪', '资金费率飙升、社交晒单暴增', '暂停追买，对超出目标仓位部分分批减仓再平衡'],
            ],
          },
        },
        {
          id: 'extreme-fear-trap',
          heading: '3. “极端恐惧”的陷阱：如何避免空手接飞刀',
          paragraphs: [
            '使用情绪指数最常见的误区，是在读数刚跌破 20 的第一天就将全部现金梭哈抄底。2022 年 Terra 与 FTX 危机期间，指数连续两个多月滞留在 10~24 的极端恐惧区，币价又额外下跌了 40%~50%。',
            '同理，牛市主升浪中极端贪婪（80 以上）也可能维持数周并继续拉升 30%+。正确用法是把指数当作调节买卖力度的“旋钮”，而非单日精准逃顶抄底的开关。',
          ],
          callout: {
            tone: 'warn',
            title: '极端恐惧铁律：绝不单日满仓抄底',
            body: '当指数跌破 25 时，请将预留逆向资金至少拆分为 5~8 份按周分批投入，确保恐慌延续数周时仍有弹药拉低均价。',
          },
        },
        {
          id: 'macro-and-cross-verification',
          heading: '4. 结合宏观流动性与泡菜溢价做交叉验证',
          paragraphs: [
            '单一情绪指标容易受短期噪音干扰。若 7 日平均恐惧与贪婪指数低于 25，同时伴随韩国泡菜溢价转负以及永续合约资金费率转负，往往构成高胜率的短期超卖共振区。',
            '同时应结合美债收益率、美元指数（DXY）与比特币现货ETF 净流入方向判断宏观背景：流动性平稳下的去杠杆恐慌往往修复迅速，而紧缩周期初段的恐慌则需要更长耐心。',
          ],
          callout: {
            tone: 'tip',
            title: '高置信度逆向共振信号',
            body: '① 7 日平均 F&G < 25 + ② 泡菜溢价 < 0% + ③ 合约资金费率转负三者同时出现时，短期恐慌出清概率显著提高。',
          },
        },
      ],
      faqs: [
        {
          q: '加密恐惧与贪婪指数每天更新几次？',
          a: '主流基准（Alternative.me）每天在 UTC 00:00（北京时间早 8 点）更新一次，因此盘中剧烈波动会在次日刷新时集中体现。',
        },
        {
          q: '为什么比特币已经反弹两天，指数却还停留在“恐惧”区？',
          a: '因为占一半权重的波动率与动量是对比 30 日、90 日均线计算的，暴跌后的短期反弹存在一定滞后性，需待波动回落与量能修复后分数才会逐步走高。',
        },
        {
          q: '指数升破 80（极端贪婪）时应该清仓所有比特币吗？',
          a: '一次性清仓容易踏空牛市主升段。长期投资者更稳妥的做法是停止追高，并将超出目标配置比例的盈利部分（如 10%~20%）分批再平衡为现金。',
        },
        {
          q: '恐惧与贪婪指数同样适用于山寨币吗？',
          a: '指数核心权重锚定比特币，可作为整个加密市场的情绪风向标；但需注意当极端贪婪反转时，山寨币的回撤幅度往往是比特币的 2~3 倍。',
        },
      ],
      cta: {
        title: '在 SatsPulse 实时仪表盘查看今日恐惧与贪婪指数',
        desc: '一屏同步追踪实时比特币行情、恐惧与贪婪指数、泡菜溢价、宏观指标与每 6 小时 AI 市场简报。',
        btnLabel: '打开实时仪表盘 →',
      },
      relatedCards: [
        { tag: '实时仪表盘', title: 'SatsPulse 实时仪表盘', desc: '实时比特币价格、恐惧贪婪指数、泡菜溢价与 AI 市场简报', href: '/' },
        { tag: '指标与情绪', title: '泡菜溢价解析与策略', desc: '结合韩国本土溢价与全球情绪进行交叉验证', href: '/guides/kimchi-premium-guide/' },
        { tag: '单位与策略', title: '比特币定投 (DCA) vs 单笔回测', desc: '将极端恐惧加权规则融入长期定投 (DCA) 策略', href: '/guides/dca-backtest-strategy/' },
        { tag: '估值分析', title: '比特币市值 vs 黄金与科技巨头', desc: '超越短期情绪波动，锚定长期市值估值坐标', href: '/guides/bitcoin-marketcap-valuation/' },
      ],
    },
  },
};
