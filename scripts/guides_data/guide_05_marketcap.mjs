/**
 * Guide #05: Bitcoin Market Cap Valuation vs. Gold & Big Tech Deep-Dive (ko / en / ja / zh)
 */
export const guide05MarketCap = {
  id: '05',
  slug: 'bitcoin-marketcap-valuation',
  category: 'valuation',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 7,
  heroImage: '/assets/guides/guide-05-marketcap.webp',
  heroImageLight: '/assets/guides/guide-05-marketcap-light.webp',
  relatedTool: { href: '/tools/marketcap/' },
  i18n: {
    ko: {
      title: '비트코인 시가총액 vs 금·빅테크 — 유통량 기준 목표가 산출과 자금 유입 승수 효과',
      shortTitle: '비트코인 시가총액 vs 금·빅테크',
      description: '예상 1 BTC 가격 = 목표 시가총액 ÷ 유통량 밸류에이션 공식부터 글로벌 주식·금·빅테크·은 대비 시총 계층 비교, 2,100만 BTC 공급 구조, 자금 유입 승수 효과와 현물 ETF 역할까지 정리합니다.',
      categoryLabel: '밸류에이션',
      eyebrow: 'SatsPulse 심층 가이드 #05',
      heroAlt: '글로벌 주식, 금, 빅테크, 은과 비트코인 시가총액 계층 및 2,100만 개 공급 한도를 시각화한 SatsPulse 시가총액 밸류에이션 대표 일러스트',
      heroCaption: '단가 착시에서 벗어나 시가총액과 유효 유통량 관점으로 바라보면 비트코인의 현실적 성장 여력과 글로벌 자산군 내 위상이 명확해집니다.',
      summaryBullets: [
        '비트코인 목표 단가는 “목표 시가총액 ÷ 현재 유통량(약 1,980만~2,000만 BTC)”으로 산출하며, 완전 희석 기준은 최대 2,100만 BTC입니다.',
        '글로벌 주식(~$120T), 금(~$20T+), 빅테크 1위(~$3.5T), 은(~$1.8T)과 비교해 시총 계층별 현실적 도달 시나리오를 점검할 수 있습니다.',
        '2,100만 BTC 중 약 94% 이상이 이미 채굴되었으며, 분실 추정 물량(약 300만~370만 BTC)과 장기 미이동 물량을 제외하면 실제 시장 유동 물량은 훨씬 적습니다.',
        '시가총액은 마지막 체결가 × 전체 수량이므로 현물 ETF 등으로 1달러의 순자금이 유입되면 시총이 수 달러 이상 확대되는 ‘자금 유입 승수 효과’가 작동합니다.',
      ],
      formula: {
        label: '시가총액 기반 목표가 산출 공식',
        expr: '예상 1 BTC 가격 = 목표 시가총액(USD) ÷ 유통량(BTC)   |   완전 희석 시총(FDV) = 현재가 × 21,000,000',
        note: '예시: 금 시가총액 $20T의 25%($5T) 도달 시 ÷ 1,985만 BTC ≈ 1 BTC당 약 $251,889 (금 50% 도달 시 약 $503,778)',
      },
      sections: [
        {
          id: 'marketcap-hierarchy',
          heading: '1. 글로벌 주요 자산군 시가총액 계층과 비트코인의 현재 위상',
          paragraphs: [
            '비트코인 가격이 10만 달러를 넘나든다는 뉴스만 접하면 “이미 너무 비싸서 더 오르기 어렵지 않을까?”라는 직관이 먼저 작동합니다. 하지만 기업이나 원자재의 규모를 비교할 때 주가 자체가 아니라 시가총액(Market Capitalization)을 기준으로 삼듯, 비트코인 역시 글로벌 가치저장·투자 자산군 전체 지도 안에서 시총 비중으로 평가해야 객관적인 밸류에이션이 가능합니다.',
            '글로벌 주식 시장 전체 시가총액은 약 120조 달러($120T) 규모이며, 인류 대표 가치저장 수단인 금(Gold)은 온스당 시세에 따라 약 18~22조 달러($20T 내외)의 시가총액을 형성하고 있습니다. 단일 기업 최상위권인 빅테크 1위 기업은 약 3.5조 달러, 은(Silver)은 약 1.8조 달러 수준입니다. 비트코인이 약 1.8~2.0조 달러 구간에 진입했다는 것은 이미 은(Silver)과 어깨를 나란히 하며 글로벌 톱 10 자산군에 안착했음을 뜻하는 동시에, 금 시총 대비로는 아직 10분의 1 안팎에 불과하다는 이중의 시사점을 줍니다.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '글로벌 주요 자산군 시가총액 계층 비교 (로그 스케일 시각화)',
            subtitle: 'SatsPulse 시맨틱 자산 컬러 기준 — 글로벌 주식·금·빅테크·은·비트코인 상대 규모',
            items: [
              { label: '글로벌 상장 주식 전체 (Global Equities)', value: '~$120T', badge: '글로벌 주식', pct: 100, colorClass: 'sem-equities' },
              { label: '금 (Gold · 추정 채굴 총량 기준)', value: '~$20T', badge: '가치저장 1위', pct: 74, colorClass: 'sem-gold' },
              { label: '글로벌 빅테크 1위 (Top Big Tech)', value: '~$3.5T', badge: '단일 기업', pct: 48, colorClass: 'sem-stock' },
              { label: '비트코인 (Bitcoin · 2,100만 한도)', value: '~$1.9T', badge: '디지털 금', pct: 39, colorClass: 'sem-btc' },
              { label: '은 (Silver · 산업·귀금속)', value: '~$1.8T', badge: '귀금속 2위', pct: 37, colorClass: 'sem-silver' },
            ],
            caption: '※ 글로벌 자산 시총은 시장 가격 변동에 따라 상시 변하는 대표 기준치이며, 바 길이는 계층 비교를 위해 로그 비례로 표현했습니다.',
          },
          table: {
            headers: ['목표 벤치마크 시나리오', '가정 시가총액', '유통량(1,985만 BTC) 기준 1 BTC 가격', '시사점'],
            rows: [
              ['은 (Silver) 동등 수준', '$1.8T', '약 $90,680', '디지털 귀금속 1차 안착 구간'],
              ['글로벌 빅테크 1위 수준', '$3.5T', '약 $176,320', '단일 혁신 플랫폼 기업급 글로벌 유동성 확보'],
              ['금 (Gold) 시총의 25%', '$5.0T', '약 $251,890', '기관·연기금·국부펀드 포트폴리오 1~2% 편입 시나리오'],
              ['금 (Gold) 시총의 50%', '$10.0T', '약 $503,780', '디지털 가치저장 수단으로서 금과 양대 축 형성'],
              ['금 (Gold) 시총 100% 패리티', '$20.0T', '약 $1,007,560', '1 Sat ≈ $0.01(1센트) 도달, 초장기 통화 자산 시나리오'],
            ],
          },
        },
        {
          id: 'supply-structure-21m',
          heading: '2. 2,100만 BTC 공급 구조와 실제 유동 유통량(Float)의 희소성',
          paragraphs: [
            '비트코인 밸류에이션이 금이나 주식과 근본적으로 다른 지점은 공급 탄력성이 완벽히 0에 수렴한다는 점입니다. 금 가격이 두 배로 오르면 광산 기업들이 채굴 설비를 늘려 신규 공급을 확대하고, 기업 주가가 급등하면 유상증자나 스톡옵션 행사로 발행 주식 수가 늘어납니다. 반면 비트코인은 가격이 10배 올라도 약 10분당 생성되는 블록 보상(반감기 이후 3.125 BTC)이 단 1사토시도 늘어나지 않습니다.',
            '더 중요한 사실은 명목 유통량(약 1,985만 BTC)이 전부 거래소 매도 물량으로 나오는 것이 아니라는 점입니다. 온체인 분석 기관들의 보수적 추정에 따르면 초기 채굴자 분실 키 및 영구 접근 불가 지갑에 잠긴 물량이 약 300만~370만 BTC(전체 한도의 약 15~17%)에 달합니다. 미채굴 잔여 물량(약 115만 BTC, ~5.5%)은 2140년까지 서서히 발행되므로, 실제 시장에서 거래 가능한 유효 유동 물량은 명목 유통량보다 훨씬 얇습니다.',
          ],
          diagram: {
            type: 'stacked-bar',
            title: '2,100만 BTC 최대 공급 한도 구조 분해 (추정 비중)',
            subtitle: '활성 유통·거래소·ETF 보유분 vs 분실 추정 및 장기 미이동 vs 미채굴 잔량',
            segments: [
              { label: '활성 유통·장기 보유 (Active & HODL)', value: '~77.5% (~1,628만)', pct: 77.5, colorClass: 'sem-btc' },
              { label: '분실 추정·영구 휴면 (Est. Lost)', value: '~17.0% (~357만)', pct: 17.0, colorClass: 'sem-silver' },
              { label: '미채굴 잔여 물량 (Unmined ~2140)', value: '~5.5% (~115만)', pct: 5.5, colorClass: 'sem-gold' },
            ],
            caption: '※ 분실 추정 물량은 초기 7년 이상 미이동 코인 등을 기반으로 한 온체인 추정치이며 확정 수치는 아닙니다.',
          },
        },
        {
          id: 'inflow-multiplier-and-etf',
          heading: '3. 자금 유입 승수 효과(Inflow Multiplier)와 현물 ETF의 구조적 역할',
          paragraphs: [
            '비트코인 시가총액이 2조 달러에서 4조 달러로 두 배가 되려면 시장에 2조 달러의 신규 현금이 그대로 들어와야 한다고 오해하는 경우가 많습니다. 하지만 금융시장에서 시가총액은 ‘모든 보유자가 한 번에 팔 수 있는 현금 총합’이 아니라 ‘가장 마지막에 체결된 한계 가격(Marginal Price) × 전체 유통 수량’으로 계산되는 회계적 지표입니다.',
            '전체 보유자의 70% 이상이 장기 보유(HODL) 상태로 매도 호가를 내놓지 않는 비탄력적 시장에서는, 상대적으로 적은 순유입 자금만으로도 호가창 상단의 매도 물량을 빠르게 소화하며 시가총액을 몇 배 이상 끌어올립니다. 이를 자금 유입 승수 효과(Fiat Inflow Multiplier)라 부르며, 실증 연구에서는 시장 유동성 환경에 따라 순유입 1달러당 시총이 2~5달러 이상 반응하는 구간이 자주 관측됩니다.',
            '2024년 이후 본격화된 미국 비트코인 현물 ETF는 바로 이 승수 효과를 기관 자금과 연결하는 핵심 파이프라인입니다. 매일 신규 채굴되는 비트코인이 약 450 BTC(약 4,000만~4,500만 달러 규모)에 불과한 상황에서, 글로벌 현물 ETF와 기업 트레저리의 일일 순유입이 신규 발행량을 지속적으로 초과하면 구조적 공급 압박(Supply Shock)이 형성됩니다.',
          ],
          callout: {
            tone: 'info',
            title: '승수 효과는 하락장에서도 양방향으로 작동합니다',
            body: '호가창이 얇을 때 적은 순유입으로 시총이 빠르게 불어나듯, 대규모 ETF 순유출이나 강제 청산이 몰릴 때는 반대 방향의 음(-)의 승수 효과로 시총이 단기간에 급감할 수 있다는 점을 반드시 함께 고려해야 합니다.',
          },
        },
        {
          id: 'valuation-limits-and-practice',
          heading: '4. 시가총액 비교 시 주의할 한계와 실전 포트폴리오 활용법',
          paragraphs: [
            '시가총액 밸류에이션은 “비트코인이 터무니없는 1억 달러가 될 수 있는가, 아니면 금 시총의 25~50%가 현실적인가?”처럼 비현실적 기대를 걸러내는 상식적 나침반 역할을 합니다. 다만 금은 중앙은행 외환보유고와 산업·장신구 수요라는 수천 년의 역사를 갖고 있고, 빅테크 기업은 매년 수백억 달러의 현금흐름과 배당·자사주 매입을 창출한다는 점에서 단순 1:1 대입은 경계해야 합니다.',
            '실전에서는 SatsPulse 시총 비교 시뮬레이터를 활용해 ① 보수적(은~빅테크 1위), ② 기본(금 25%), ③ 낙관적(금 50%+)의 3단계 목표 시나리오를 설정하고, 현재 시총이 어느 단계에 와 있는지 주기적으로 점검하면서 장기 적립(DCA)과 리밸런싱 비중을 조절하는 기준점으로 삼는 것이 가장 합리적입니다.',
          ],
          callout: {
            tone: 'warn',
            title: '단순 시총 대입의 함정 경계',
            body: '특정 자산의 시가총액을 대입해 산출한 목표가는 “그 수준에 도달했을 때의 수학적 가격”일 뿐, 도달 시점이나 달성 가능성을 보장하지 않습니다.',
          },
        },
      ],
      faqs: [
        {
          q: '시가총액 계산 시 현재 유통량(약 1,985만 BTC)과 최대 한도(2,100만 BTC) 중 무엇을 써야 하나요?',
          a: '현재 시장 규모를 파악할 때는 유통량 기준 시가총액을, 10년 이상 장기 희석 영향을 보수적으로 반영할 때는 최대 발행 한도 기준 완전 희석 시가총액(FDV, 2,100만 BTC)을 사용합니다. 비트코인은 이미 94% 이상 채굴되어 두 기준 간 격차가 약 5~6%로 매우 작습니다.',
        },
        {
          q: '분실된 비트코인이 많으면 실제 시가총액은 더 작은 것 아닌가요?',
          a: '맞습니다. 분실 추정 물량(약 300만~370만 BTC)을 제외한 ‘유효 유통 시가총액’은 명목 시총보다 약 15~17% 작습니다. 이 때문에 실제 매도 가능한 물량이 더 적어 가격 변동성과 자금 유입 승수 효과가 더욱 크게 나타납니다.',
        },
        {
          q: '비트코인이 금 시가총액을 추월하려면 어떤 조건이 필요한가요?',
          a: '단순 개인 투자자 유입만으로는 한계가 있으며, 글로벌 연기금·자산운용사의 표준 자산배분(1~5%) 편입, 기업 재무자산 채택, 나아가 일부 국가·중앙은행의 전략적 준비자산 논의 확산 등 기관·국가 단위의 장기 신뢰 축적이 필수적입니다.',
        },
        {
          q: '시가총액이 커질수록 비트코인의 향후 상승 배수는 줄어드나요?',
          a: '일반적으로 그렇습니다. 시총 100억 달러에서 10배가 되는 데 필요한 순자금과 시총 2조 달러에서 10배(20조 달러)가 되는 데 필요한 자금 규모는 차원이 다릅니다. 대신 시총이 커지고 기관 유동성이 두터워질수록 과거와 같은 극단적 변동폭은 점진적으로 완만해지는 성숙 과정을 거칩니다.',
        },
      ],
      cta: {
        title: '금·은·빅테크 대비 비트코인 목표 시가총액과 1 BTC 단가를 직접 시뮬레이션하세요',
        desc: '실시간 비트코인 시가총액을 글로벌 대표 자산군과 비교하고, 원하는 시총 점유율(%)에 따른 예상 1 BTC 가격을 즉시 계산합니다.',
        btnLabel: '시총 비교 시뮬레이터 열기 →',
      },
      relatedCards: [
        { tag: '실시간 도구', title: '시총 비교 시뮬레이터', desc: '금·은·빅테크 대비 비트코인 목표 시가총액 및 단가 시뮬레이션', href: '/tools/marketcap/' },
        { tag: '단위·전략', title: '사토시(Sats) 단위와 소액 적립', desc: '단가 착시(단위 편향) 극복과 1 Sat = 1센트 시나리오 이해', href: '/guides/satoshi-unit-guide/' },
        { tag: '단위·전략', title: 'DCA 적립식 vs 거치식 백테스트', desc: '장기 밸류에이션 관점에서 변동성을 이기는 정기 적립 전략', href: '/guides/dca-backtest-strategy/' },
        { tag: '거시경제', title: '거시 유동성(M2)·금리·DXY와 BTC', desc: '실질 금리와 글로벌 M2 유동성이 약 8~12주 시차로 비트코인에 미치는 영향', href: '/guides/macro-liquidity-m2-dxy-bitcoin/' },
      ],
    },
    en: {
      title: 'Bitcoin Market Cap vs. Gold & Big Tech — Supply Targets & Capital Inflow Multiplier',
      shortTitle: 'Bitcoin Market Cap vs. Gold & Tech',
      description: 'Calculate realistic Bitcoin price targets from circulating supply, compare BTC against Global Equities, Gold, Big Tech, and Silver, and understand the 21M supply float and ETF inflow multiplier.',
      categoryLabel: 'Valuation',
      eyebrow: 'SatsPulse Deep-Dive #05',
      heroAlt: 'SatsPulse illustration comparing Bitcoin market cap against Global Equities, Gold, Big Tech, and Silver alongside the 21M supply cap',
      heroCaption: 'Evaluating Bitcoin by market capitalization and liquid supply float replaces sticker-price illusions with clear global asset benchmarks.',
      summaryBullets: [
        'Implied BTC price equals Target Market Cap divided by Circulating Supply (~19.85M BTC), while Fully Diluted Valuation (FDV) uses the 21M hard cap.',
        'Benchmarking against Global Equities (~$120T), Gold (~$20T), Top Big Tech (~$3.5T), and Silver (~$1.8T) frames realistic long-term upside scenarios.',
        'Over 94% of the 21M cap is already mined, and ~3.0M–3.7M estimated lost coins shrink the true liquid float even further.',
        'Because market cap reflects marginal price × total supply, $1 of net ETF or institutional inflow can expand market cap by multiple dollars via the inflow multiplier.',
      ],
      formula: {
        label: 'Market-Cap Target Price Formula',
        expr: 'Implied 1 BTC Price = Target Market Cap (USD) ÷ Circulating Supply (BTC)   |   FDV = Price × 21,000,000',
        note: 'Example: Reaching 25% of Gold’s $20T cap ($5T) ÷ 19.85M BTC ≈ $251,889 per BTC (50% of Gold ≈ $503,778)',
      },
      sections: [
        {
          id: 'marketcap-hierarchy',
          heading: '1. Global Asset Market-Cap Hierarchy and Where Bitcoin Stands',
          paragraphs: [
            'Seeing a five- or six-figure Bitcoin price tag often triggers an instinctive reaction that it is “too expensive.” Just as equity analysts compare companies by market capitalization rather than share price, evaluating Bitcoin requires placing its total market cap beside global store-of-value and capital-market asset classes.',
            'Global public equities total roughly $120 trillion, Gold sits near $18–$22 trillion (~$20T), the largest single Big Tech leader approaches ~$3.5 trillion, and Silver stands near ~$1.8 trillion. Around ~$1.9 trillion, Bitcoin already rivals Silver among the world’s top assets—yet remains roughly one-tenth the monetary footprint of Gold.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'Global Asset Market-Cap Hierarchy (Log-Proportional Scale)',
            subtitle: 'SatsPulse semantic asset colors comparing Global Equities, Gold, Big Tech, Bitcoin, and Silver',
            items: [
              { label: 'Global Public Equities', value: '~$120T', badge: 'Equities', pct: 100, colorClass: 'sem-equities' },
              { label: 'Gold (Estimated Above-Ground Stock)', value: '~$20T', badge: '#1 Store of Value', pct: 74, colorClass: 'sem-gold' },
              { label: 'Top Global Big Tech Leader', value: '~$3.5T', badge: 'Single Equity', pct: 48, colorClass: 'sem-stock' },
              { label: 'Bitcoin (21M Hard Cap)', value: '~$1.9T', badge: 'Digital Gold', pct: 39, colorClass: 'sem-btc' },
              { label: 'Silver (Precious & Industrial)', value: '~$1.8T', badge: 'Precious Metal', pct: 37, colorClass: 'sem-silver' },
            ],
            caption: 'Representative global market-cap benchmarks shown on a log-proportional bar scale for cross-asset hierarchy clarity.',
          },
          table: {
            headers: ['Benchmark Scenario', 'Target Market Cap', 'Implied Price (19.85M BTC)', 'Strategic Context'],
            rows: [
              ['Silver Parity', '$1.8T', '~$90,680', 'Initial digital precious-metal tier'],
              ['Top Big Tech Parity', '$3.5T', '~$176,320', 'Mega-cap global liquidity equivalence'],
              ['25% of Gold Market Cap', '$5.0T', '~$251,890', 'Broad 1%–2% institutional & pension allocation'],
              ['50% of Gold Market Cap', '$10.0T', '~$503,780', 'Co-leader with Gold as global non-sovereign reserve'],
              ['100% Gold Parity', '$20.0T', '~$1,007,560', '1 Sat ≈ $0.01 parity; multi-decade monetary thesis'],
            ],
          },
        },
        {
          id: 'supply-structure-21m',
          heading: '2. Inside the 21 Million Supply Cap and True Liquid Float',
          paragraphs: [
            'Unlike Gold—where higher prices incentivize expanded mining—or equities that dilute via share issuance, Bitcoin’s supply elasticity is structurally zero. Even a 10× price surge cannot add a single satoshi above the protocol’s fixed block subsidy (~3.125 BTC per block).',
            'Moreover, circulating supply (~19.85M BTC) overstates tradable float. Conservative on-chain estimates suggest ~3.0M–3.7M BTC (roughly 15%–17% of the 21M cap) are permanently lost or untouched since Bitcoin’s earliest years, while only ~1.15M BTC (~5.5%) remain to be mined through 2140.',
          ],
          diagram: {
            type: 'stacked-bar',
            title: '21 Million BTC Supply Structure Breakdown (Estimated Shares)',
            subtitle: 'Active & long-term held supply vs. estimated lost coins vs. remaining unmined issuance',
            segments: [
              { label: 'Active & Long-Term Held (HODL)', value: '~77.5% (~16.28M)', pct: 77.5, colorClass: 'sem-btc' },
              { label: 'Estimated Lost / Dormant', value: '~17.0% (~3.57M)', pct: 17.0, colorClass: 'sem-silver' },
              { label: 'Unmined Remaining (~2140)', value: '~5.5% (~1.15M)', pct: 5.5, colorClass: 'sem-gold' },
            ],
            caption: 'Lost-coin estimates derive from long-dormant UTXO heuristics and represent approximations rather than exact counts.',
          },
        },
        {
          id: 'inflow-multiplier-and-etf',
          heading: '3. The Fiat Inflow Multiplier and Spot ETF Demand Dynamics',
          paragraphs: [
            'A common misconception is that doubling Bitcoin’s market cap from $2T to $4T requires $2T in fresh cash inflows. Because market cap equals the last marginal trade price multiplied by total supply, inelastic holder behavior creates a fiat inflow multiplier: $1 of net spot buying can expand total market cap by $2–$5+ during tight-float regimes.',
            'Spot Bitcoin ETFs connect institutional wealth channels directly to this thin float. With post-halving daily issuance near ~450 BTC, sustained ETF and corporate treasury inflows exceeding daily issuance create persistent upward supply-demand tension.',
          ],
          callout: {
            tone: 'info',
            title: 'Multipliers Cut Both Ways',
            body: 'Just as modest net inflows rapidly lift market cap in thin order books, clustered ETF outflows or forced liquidations trigger a negative multiplier that can erase hundreds of billions in market cap quickly.',
          },
        },
        {
          id: 'valuation-limits-and-practice',
          heading: '4. Valuation Guardrails and Practical Portfolio Framing',
          paragraphs: [
            'Market-cap benchmarking keeps expectations grounded, filtering out implausible targets while highlighting realistic multi-year pathways. Still, Gold benefits from central-bank reserves and millennia of trust, and Big Tech firms generate massive recurring cash flows—so direct 1:1 comparisons have clear structural limits.',
            'Use the SatsPulse Market Cap Simulator to map Conservative (Silver–Big Tech), Base (25% Gold), and Bull (50%+ Gold) milestones as calm rebalancing anchors rather than short-term price predictions.',
          ],
          callout: {
            tone: 'warn',
            title: 'Benchmark Math Is Not a Guarantee',
            body: 'An implied target price shows what 1 BTC would cost if a given market cap is achieved—never a promise of whether or when that milestone will occur.',
          },
        },
      ],
      faqs: [
        {
          q: 'Should I divide target market cap by circulating supply (~19.85M) or 21M FDV?',
          a: 'Use circulating supply for current market-cap comparisons and 21M FDV for conservative multi-decade modeling. Because over 94% of all BTC is already mined, the gap between the two is only ~5%–6%.',
        },
        {
          q: 'If millions of BTC are lost, is Bitcoin’s real market cap smaller?',
          a: 'Yes. Excluding ~3.0M–3.7M estimated lost coins lowers effective circulating market cap by roughly 15%–17%, tightening liquid float and amplifying both upside and downside inflow multipliers.',
        },
        {
          q: 'What would it take for Bitcoin to approach Gold’s market capitalization?',
          a: 'Reaching Gold parity would require sustained institutional and pension allocations (1%–5%), wider corporate treasury adoption, and broader sovereign reserve acceptance over multiple cycles.',
        },
        {
          q: 'Do percentage multiples naturally compress as Bitcoin’s market cap grows?',
          a: 'Generally yes. Growing 10× from $2T to $20T demands vastly more global capital than growing from $10B to $100B, though deeper institutional liquidity also tends to moderate extreme cycle volatility over time.',
        },
      ],
      cta: {
        title: 'Simulate Bitcoin Target Prices Against Gold, Silver & Big Tech Live',
        desc: 'Compare live Bitcoin market cap against major global asset classes and test custom market-cap share (%) scenarios instantly.',
        btnLabel: 'Open Market Cap Simulator →',
      },
      relatedCards: [
        { tag: 'Live Tool', title: 'Market Cap Simulator', desc: 'Simulate BTC price against Gold, Silver, and major global assets', href: '/tools/marketcap/' },
        { tag: 'Units & Strategy', title: 'Satoshi Units & Stacking Sats', desc: 'Beating unit bias and understanding 1 Sat = $0.01 parity math', href: '/guides/satoshi-unit-guide/' },
        { tag: 'Units & Strategy', title: 'Bitcoin DCA vs. Lump-Sum', desc: 'Accumulating systematically across multi-year valuation cycles', href: '/guides/dca-backtest-strategy/' },
        { tag: 'Macroeconomics', title: 'Global Liquidity (M2), Rates & BTC', desc: 'How Fed real yields, DXY, and Global M2 drive Bitcoin valuation cycles', href: '/guides/macro-liquidity-m2-dxy-bitcoin/' },
      ],
    },
    ja: {
      title: 'ビットコイン時価総額 vs 金・ビッグテック — 流通量基準の目標価格と資金流入乗数効果',
      shortTitle: 'ビットコイン時価総額 vs 金・ビッグテック',
      description: '「予想1 BTC価格＝目標時価総額÷流通量」の算出式から、世界株式・金・ビッグテック・銀との時価総額階層比較、2,100万BTC供給構造、資金流入乗数効果と現物ETFの役割まで解説します。',
      categoryLabel: 'バリュエーション',
      eyebrow: 'SatsPulse 深掘りガイド #05',
      heroAlt: '世界株式・金・ビッグテック・銀とビットコインの時価総額階層および2,100万枚供給上限を示すSatsPulse代表イラスト',
      heroCaption: '単価の錯覚を離れ時価総額と実質流通量で見ることで、ビットコインの現実的な成長余地と世界資産内での位置づけが明確になります。',
      summaryBullets: [
        '目標1 BTC価格は「目標時価総額 ÷ 現在の流通量（約1,985万BTC）」で算出し、完全希薄化（FDV）は上限2,100万BTC基準を用います。',
        '世界株式（約$120T）、金（約$20T）、ビッグテック首位（約$3.5T）、銀（約$1.8T）との比較で現実的な到達シナリオを点検できます。',
        '2,100万BTCの94%以上が採掘済みであり、紛失推定（約300万〜370万BTC）を除いた実質流通フロートはさらに希少です。',
        '時価総額は限界約定価格×総量で決まるため、現物ETF等の純流入1ドルが時価総額を数ドル押し上げる「資金流入乗数効果」が働きます。',
      ],
      formula: {
        label: '時価総額ベース目標価格式',
        expr: '予想1 BTC価格 = 目標時価総額(USD) ÷ 流通量(BTC)   |   完全希薄化時価総額(FDV) = 現在価格 × 21,000,000',
        note: '例：金時価総額$20Tの25%（$5T）到達時 ÷ 1,985万BTC ≈ 約$251,889（50%到達時 ≈ 約$503,778）',
      },
      sections: [
        {
          id: 'marketcap-hierarchy',
          heading: '1. グローバル主要資産の時価総額階層とビットコインの現在地',
          paragraphs: [
            '1 BTCが10万ドル前後という数字だけを見ると割高に感じがちですが、株式と同様に規模の本質は「時価総額」で測る必要があります。世界株式は約120兆ドル、金（ゴールド）は約20兆ドル、ビッグテック首位は約3.5兆ドル、銀は約1.8兆ドル規模です。',
            '約1.9兆ドル圏のビットコインはすでに銀と並ぶ世界トップクラス資産である一方、金の時価総額と比較すればまだ約10分の1にとどまるという両面が見えてきます。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '世界主要資産の時価総額階層比較（対数スケール視覚化）',
            subtitle: 'SatsPulseセマンティック資産カラー基準 — 世界株式・金・ビッグテック・BTC・銀',
            items: [
              { label: '世界株式全体 (Global Equities)', value: '~$120T', badge: '世界株式', pct: 100, colorClass: 'sem-equities' },
              { label: '金 (Gold・地上在庫推定)', value: '~$20T', badge: '価値保存1位', pct: 74, colorClass: 'sem-gold' },
              { label: '世界ビッグテック首位 (Top Big Tech)', value: '~$3.5T', badge: '単独企業', pct: 48, colorClass: 'sem-stock' },
              { label: 'ビットコイン (Bitcoin・2,100万上限)', value: '~$1.9T', badge: 'デジタル金', pct: 39, colorClass: 'sem-btc' },
              { label: '銀 (Silver・貴金属・産業)', value: '~$1.8T', badge: '貴金属2位', pct: 37, colorClass: 'sem-silver' },
            ],
            caption: '※各資産の時価総額は相場により変動する代表目安であり、階層比較のため対数比率で表示しています。',
          },
          table: {
            headers: ['目標ベンチマーク', '想定時価総額', '流通量（1,985万BTC）基準単価', 'シナリオの意味'],
            rows: [
              ['銀（Silver）同等', '$1.8T', '約 $90,680', 'デジタル貴金属としての基礎定着圏'],
              ['ビッグテック首位同等', '$3.5T', '約 $176,320', '世界最大級単独プラットフォーム級の流動性'],
              ['金（Gold）の25%', '$5.0T', '約 $251,890', '機関・年金ポートフォリオ1〜2%組入れ想定'],
              ['金（Gold）の50%', '$10.0T', '約 $503,780', '金と並ぶ非国家価値保存の二大軸形成'],
              ['金（Gold）100%同等', '$20.0T', '約 $1,007,560', '1 Sat ≈ $0.01到達の超長期通貨資産シナリオ'],
            ],
          },
        },
        {
          id: 'supply-structure-21m',
          heading: '2. 2,100万BTCの供給構造と実質流動フロートの希少性',
          paragraphs: [
            '金は価格高騰で採掘が増え、株式は増資で希薄化しますが、ビットコインは価格が何倍になっても新規発行ペース（ブロック報酬3.125 BTC）が一切増えない完全非弾力供給です。さらに全2,100万BTCのうち94%以上が採掘済みで、紛失推定（約300万〜370万BTC）を差し引いた実質流通フロートは名目以上にタイトです。',
          ],
          diagram: {
            type: 'stacked-bar',
            title: '2,100万BTC最大供給上限の構造内訳（推定比率）',
            subtitle: '流通・長期保有 vs 紛失推定・永久休眠 vs 未採掘残量',
            segments: [
              { label: '活性流通・長期保有 (Active & HODL)', value: '~77.5% (~1,628万)', pct: 77.5, colorClass: 'sem-btc' },
              { label: '紛失推定・長期休眠 (Est. Lost)', value: '~17.0% (~357万)', pct: 17.0, colorClass: 'sem-silver' },
              { label: '未採掘残量 (~2140年)', value: '~5.5% (~115万)', pct: 5.5, colorClass: 'sem-gold' },
            ],
            caption: '※紛失推定量はオンチェーン休眠データに基づく概算であり確定値ではありません。',
          },
        },
        {
          id: 'inflow-multiplier-and-etf',
          heading: '3. 資金流入乗数効果と現物ETFの需給インパクト',
          paragraphs: [
            '時価総額が2兆ドルから4兆ドルへ倍増するのに2兆ドルの現金流入が必要なわけではありません。時価総額は最終約定価格×総流通量で決まるため、長期保有者が売り板に出さない環境では純流入1ドルが時価総額を2〜5ドル以上動かす「資金流入乗数効果」が生じます。',
            '日次新規採掘が約450 BTCに絞られた現在、米国現物ETFや企業トレジャリーの純流入が新規供給を上回り続けると構造的な需給逼迫が生まれます。',
          ],
          callout: {
            tone: 'info',
            title: '乗数効果は下落局面でも双方向に作用',
            body: '薄い板で上昇が加速するのと同様、ETFの大規模純流出や強制清算が重なると負の乗数効果で時価総額が急速に縮小する点も併せて意識する必要があります。',
          },
        },
        {
          id: 'valuation-limits-and-practice',
          heading: '4. 時価総額比較の限界と実戦ポートフォリオへの落とし込み',
          paragraphs: [
            '金には中央銀行準備資産としての歴史があり、ビッグテック企業には毎年の営業キャッシュフローがあります。単純比較の限界を踏まえつつ、SatsPulse時価総額シミュレーターで保守・基本・楽観の3シナリオを把握しておくと、長期積立やリバランス判断の冷静な基準軸になります。',
          ],
          callout: {
            tone: 'warn',
            title: 'シミュレーション価格は達成保証ではない',
            body: 'ベンチマーク代入による試算価格は「その時価総額に到達した場合の算術価格」であり、到達時期や確実性を保証するものではありません。',
          },
        },
      ],
      faqs: [
        {
          q: '目標価格計算は流通量（約1,985万BTC）と上限2,100万BTCのどちらを使うべきですか？',
          a: '現在の市場規模比較には流通量、10年以上の超長期試算には完全希薄化（2,100万BTC）を用います。すでに94%以上が採掘済みのため両者の差は約5〜6%と極めて小さいのが特徴です。',
        },
        {
          q: '紛失BTCが多い場合、実質的な時価総額はより小さいのでしょうか？',
          a: 'はい。紛失推定分（約300万〜370万BTC）を除いた実質流通時価総額は名目より約15〜17%小さく、それが流通フロートの薄さと乗数効果の大きさにつながっています。',
        },
        {
          q: 'ビットコインが金の時価総額に近づくための条件は？',
          a: '個人投資家だけでなく、世界の年金・資産運用機関による1〜5%の標準組入れ、企業財務採用、さらに国家レベルの準備資産議論の進展など多層的な信頼蓄積が不可欠です。',
        },
        {
          q: '時価総額が大きくなるほど将来の倍率（リターン）は緩やかになりますか？',
          a: '一般的にはそうです。2兆ドルから10倍（20兆ドル）になるには莫大な資金が必要になる一方、機関流動性の厚みが増すことで極端なボラティリティも徐々に落ち着く傾向があります。',
        },
      ],
      cta: {
        title: '金・銀・ビッグテックと比較したビットコイン目標価格を今すぐ試算',
        desc: '最新ビットコイン時価総額を世界主要資産と比較し、任意のシェア（%）到達時の1 BTC価格をリアルタイム計算できます。',
        btnLabel: '時価総額シミュレーターを開く →',
      },
      relatedCards: [
        { tag: 'ライブツール', title: '時価総額シミュレーター', desc: '金・銀・ビッグテックと比較したビットコイン目標単価計算', href: '/tools/marketcap/' },
        { tag: '単位・戦略', title: 'サトシ（Sats）単位と少額積立', desc: '単位バイアス克服と1 Sat＝1セント水準の理解', href: '/guides/satoshi-unit-guide/' },
        { tag: '単位・戦略', title: 'DCA積立 vs 一括投資バックテスト', desc: '長期バリュエーション軸に基づく定期積立戦略', href: '/guides/dca-backtest-strategy/' },
        { tag: 'マクロ経済', title: 'マクロ流動性(M2)・金利・DXYとBTC', desc: '実質金利とグローバルM2が約8〜12週遅れでBTCへ波及する構造', href: '/guides/macro-liquidity-m2-dxy-bitcoin/' },
      ],
    },
    zh: {
      title: '比特币市值 vs 黄金与科技巨头 — 流通量目标单价公式与资金流入乘数效应',
      shortTitle: '比特币市值 vs 黄金与科技巨头',
      description: '从“预期 1 BTC 价格 = 目标市值 ÷ 流通量”核心公式出发，对比全球股市、黄金、科技巨头与白银的市值层级，拆解 2,100 万 BTC 供给结构及现货 ETF 资金乘数效应。',
      categoryLabel: '估值分析',
      eyebrow: 'SatsPulse 深度指南 #05',
      heroAlt: '对比全球股市、黄金、科技巨头、白银与比特币市值层级及 2,100 万供给上限的 SatsPulse 主图',
      heroCaption: '跳出单枚价格错觉，从总市值与有效流通盘视角审视，才能看清比特币在全球大类资产中的真实坐标与成长空间。',
      summaryBullets: [
        '比特币目标单价等于「目标市值 ÷ 当前流通量（约 1,985 万 BTC）」，完全稀释估值（FDV）按 2,100 万枚上限计算。',
        '通过对比全球股市（~$120T）、黄金（~$20T）、科技巨头榜首（~$3.5T）与白银（~$1.8T），可清晰锚定现实目标区间。',
        '2,100 万 BTC 中超 94% 已被挖出，扣除永久丢失估算（约 300~370 万 BTC）后，真实可交易流通盘远比账面更紧缺。',
        '市值由边际成交价乘以总供应量决定，现货 ETF 每 1 美元净流入可在紧缩流通盘中撬动数美元市值增长（资金流入乘数效应）。',
      ],
      formula: {
        label: '市值目标单价核心公式',
        expr: '预期 1 BTC 价格 = 目标市值(USD) ÷ 流通量(BTC)   |   完全稀释市值(FDV) = 现价 × 21,000,000',
        note: '示例：达到黄金 $20T 市值的 25%（$5T）÷ 1,985 万 BTC ≈ $251,889（达到 50% ≈ $503,778）',
      },
      sections: [
        {
          id: 'marketcap-hierarchy',
          heading: '1. 全球大类资产市值层级与比特币的当前坐标',
          paragraphs: [
            '仅看比特币数万甚至十万美元的单价，容易产生“已经太贵”的直觉误判。正如评估上市公司不能只看每股股价而必须看总市值，评估比特币也需要将其放入全球储值与资本市场资产版图中定位。',
            '全球上市股票总市值约 120 万亿美元，黄金地面存量总市值约 18~22 万亿美元（~$20T），单一科技巨头榜首约 3.5 万亿美元，白银约 1.8 万亿美元。处于约 1.9 万亿美元量级的比特币已跻身全球顶级资产、比肩白银，但相较黄金市值仍仅约十分之一。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '全球主要资产市值层级对比（对数比例可视化）',
            subtitle: '采用 SatsPulse 语义资产配色 — 全球股市、黄金、科技巨头、比特币与白银',
            items: [
              { label: '全球上市股票总市值 (Global Equities)', value: '~$120T', badge: '全球股市', pct: 100, colorClass: 'sem-equities' },
              { label: '黄金 (Gold · 地面存量估算)', value: '~$20T', badge: '储值榜首', pct: 74, colorClass: 'sem-gold' },
              { label: '全球科技巨头榜首 (Top Big Tech)', value: '~$3.5T', badge: '单一企业', pct: 48, colorClass: 'sem-stock' },
              { label: '比特币 (Bitcoin · 2,100万上限)', value: '~$1.9T', badge: '数字黄金', pct: 39, colorClass: 'sem-btc' },
              { label: '白银 (Silver · 贵金属/工业)', value: '~$1.8T', badge: '贵金属次席', pct: 37, colorClass: 'sem-silver' },
            ],
            caption: '※ 各资产市值为随行情浮动的代表基准，条形长度采用对数比例以清晰呈现跨量级层级。',
          },
          table: {
            headers: ['对标市值情景', '假设总市值', '按 1,985 万 BTC 折算单价', '战略背景含义'],
            rows: [
              ['追平白银 (Silver)', '$1.8T', '约 $90,680', '确立数字贵金属第一阶梯地位'],
              ['追平科技巨头榜首', '$3.5T', '约 $176,320', '比肩全球顶级单一科技资产流动性'],
              ['黄金市值的 25%', '$5.0T', '约 $251,890', '机构、养老金与主权基金配置 1%~2% 情景'],
              ['黄金市值的 50%', '$10.0T', '约 $503,780', '与黄金共同构成全球非主权储值双极'],
              ['黄金市值 100% 平价', '$20.0T', '约 $1,007,560', '1 Sat ≈ $0.01（1美分），超长期货币资产情景'],
            ],
          },
        },
        {
          id: 'supply-structure-21m',
          heading: '2. 2,100 万 BTC 供给结构与真实流通盘（Float）稀缺性',
          paragraphs: [
            '与金价大涨刺激矿企扩产、股价大涨引发增发不同，比特币供给弹性严格为零：即便价格上涨十倍，协议规定的区块产出（减半后 3.125 BTC）也不会多增加一聪。',
            '更关键的是，2,100 万枚总量中超 94% 已经挖出，而链上保守估算约有 300~370 万 BTC（占比约 15%~17%）因早期私钥丢失永久沉睡，剩余未挖出的约 115 万 BTC（~5.5%）要缓慢释放至 2140 年。真正活跃于盘口的流通筹码远比表面数据更稀薄。',
          ],
          diagram: {
            type: 'stacked-bar',
            title: '2,100 万 BTC 总供给上限结构拆解（估算占比）',
            subtitle: '活跃流通与长期持币 vs 永久丢失估算 vs 未来待挖余量',
            segments: [
              { label: '活跃流通与长期持币 (Active & HODL)', value: '~77.5% (~1,628万)', pct: 77.5, colorClass: 'sem-btc' },
              { label: '永久丢失与早期休眠估算 (Est. Lost)', value: '~17.0% (~357万)', pct: 17.0, colorClass: 'sem-silver' },
              { label: '未挖出剩余产量 (~2140年)', value: '~5.5% (~115万)', pct: 5.5, colorClass: 'sem-gold' },
            ],
            caption: '※ 丢失估算基于长期休眠 UTXO 链上统计模型，属参考近似值。',
          },
        },
        {
          id: 'inflow-multiplier-and-etf',
          heading: '3. 资金流入乘数效应与现货 ETF 的结构性推动',
          paragraphs: [
            '许多人误以为比特币市值从 2 万亿美元翻倍至 4 万亿美元必须净流入整整 2 万亿美元现金。实际上，市值等于“最后一笔边际成交价 × 总流通量”，在大量长期持币者锁仓惜售的环境下，1 美元净买盘往往能撬动 2~5 美元以上的市值增量，这就是资金流入乘数效应。',
            '在每日新增产币仅约 450 BTC 的背景下，美国现货 ETF 与企业财库只要维持稳定净流入并持续超过新增抛压，就会在紧缩流通盘上形成结构性供需紧平衡。',
          ],
          callout: {
            tone: 'info',
            title: '乘数效应在下跌时同样双向放大',
            body: '如同顺风期少量买盘即可快速推升市值，一旦出现集中 ETF 净流出或杠杆连环清算，负向乘数效应同样会在短期内迅速抹去数千亿美元市值。',
          },
        },
        {
          id: 'valuation-limits-and-practice',
          heading: '4. 市值对标的局限性与理性组合用法',
          paragraphs: [
            '黄金拥有数千年央行储备共识，科技巨头每年创造数百亿美元自由现金流，因此不能机械地将比特币与它们划等号。更务实的做法是借助 SatsPulse 市值对比模拟器，设定保守（白银~科技巨头）、基准（黄金 25%）与乐观（黄金 50%+）三档坐标，作为长期定投与再平衡的理性标尺。',
          ],
          callout: {
            tone: 'warn',
            title: '对标测算不等于价格承诺',
            body: '市值公式仅展示“达到特定市值时的数学单价”，并不保证该目标一定会实现或何时实现。',
          },
        },
      ],
      faqs: [
        {
          q: '测算目标单价时应该用当前流通量（约 1,985 万）还是 2,100 万总量？',
          a: '衡量当下规模用流通量，做十年以上保守测算用完全稀释总量（2,100 万 BTC）。由于超 94% 已挖出，两者差距仅约 5%~6%。',
        },
        {
          q: '如果大量比特币已永久丢失，真实市值是否更低？',
          a: '是的。扣除约 300~370 万枚估算丢失币后，有效流通市值比名义市值低约 15%~17%，这也解释了为何边际资金乘数效应如此显著。',
        },
        {
          q: '比特币要逼近黄金市值需要哪些关键条件？',
          a: '除散户需求外，还需全球养老金与资管机构将其纳入 1%~5% 标准资产配置、企业财库普及，以及更多主权储备层面的长期信任积累。',
        },
        {
          q: '市值变大后，比特币未来的上涨倍数会逐步收敛吗？',
          a: '通常会。从 2 万亿美元翻 10 倍至 20 万亿美元所需的全球资本体量远高于早期阶段；但与此同时，更深的机构流动性也会逐步缓和极端暴涨暴跌幅度。',
        },
      ],
      cta: {
        title: '立即对标黄金、白银与科技巨头模拟比特币目标单价',
        desc: '实时对比比特币与全球核心资产市值，自由输入目标市值占比（%）一键测算对应 1 BTC 价格。',
        btnLabel: '打开市值对比模拟器 →',
      },
      relatedCards: [
        { tag: '实时工具', title: '市值对比模拟器', desc: '对标黄金、白银与全球核心资产模拟比特币目标单价', href: '/tools/marketcap/' },
        { tag: '单位与策略', title: '聪（Sats）单位与小额囤币', desc: '消除单位偏见，理解 1 Sat = 1 美分背后的市值逻辑', href: '/guides/satoshi-unit-guide/' },
        { tag: '单位与策略', title: '比特币定投 DCA vs 单笔回测', desc: '以长期估值坐标为锚点执行跨周期定期定额', href: '/guides/dca-backtest-strategy/' },
        { tag: '宏观经济', title: '宏观流动性(M2)、利率与 BTC', desc: '解析美联储实际利率、DXY 与全球 M2 对比特币估值周期的传导', href: '/guides/macro-liquidity-m2-dxy-bitcoin/' },
      ],
    },
  },
};
