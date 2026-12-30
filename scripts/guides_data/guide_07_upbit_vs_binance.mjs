/**
 * Guide #07: Upbit vs. Binance Price Structure, FX & Liquidity (ko / en / ja / zh)
 */
export const guide07UpbitVsBinance = {
  id: '07',
  slug: 'upbit-vs-binance-liquidity',
  category: 'indicator',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 7,
  heroImage: '/assets/guides/guide-07-upbit-vs-binance.webp',
  simulator: { id: 'sim-exchange-cost', afterSectionIndex: 2 },
  relatedTool: { href: '/kimchi-premium/' },
  i18n: {
    ko: {
      title: '업비트 vs 바이낸스 가격 구조 — 원·달러 환율과 거래소 유동성 차이',
      shortTitle: '업비트 vs 바이낸스 가격·유동성 구조',
      description: '국내 최대 원화 거래소 업비트와 글로벌 최대 유동성 허브 바이낸스의 기축 통화·호가 깊이·슬리피지·원·달러 환율 연동 구조를 해부하고, 실질 매수 단가 공식과 분할 체결 실전 전략을 정리합니다.',
      categoryLabel: '지표·심리',
      eyebrow: 'SatsPulse 심층 가이드 #07',
      heroAlt: '업비트 KRW 원화 마켓과 바이낸스 글로벌 USDT 마켓의 호가 유동성, 환율 브릿지, 가격 발견 구조를 비교한 SatsPulse 대표 일러스트',
      heroCaption: '업비트와 바이낸스의 가격 차이는 단순한 거래소별 오차가 아니라 기축 통화, 참여자 구성, 호가 깊이, 환율이 결합된 구조적 결과입니다.',
      summaryBullets: [
        '국내 투자자의 실질 원화 매수 단가는 [글로벌 시세 × USD/KRW × (1 + 김프 + 수수료 + 슬리피지)]의 네 가지 변수가 합쳐져 결정됩니다.',
        '바이낸스(USDT·글로벌 기관/선물 연동)가 24시간 글로벌 가격 발견을 주도하며, 업비트(KRW·국내 개인 현물 중심)는 환율과 국내 수급을 덧입혀 따라갑니다.',
        '대규모 시장가 주문 시 호가창 깊이(Order-Book Depth) 차이에 따라 슬리피지 비용이 크게 벌어지므로 지정가 분할 체결이 필수입니다.',
        '원·달러 환율이 급등하면 글로벌 달러 BTC가 횡보해도 업비트 원화 시세가 상승하는 "환율 착시"가 발생하므로 반드시 USD 차트와 병행 점검해야 합니다.',
      ],
      formula: {
        label: '국내 투자자 실질 매수 단가 공식',
        expr: '실질 매수 단가(KRW) = 글로벌 BTC(USD) × USD/KRW 환율 × (1 + 김치프리미엄 + 거래 수수료 + 슬리피지)',
        note: '예시: $95,000 × 1,420원 × (1 + 0.025 + 0.0005 + 0.0010) ≈ 138,474,850원 (단순 환산가 대비 약 +2.65% 비용 반영)',
      },
      sections: [
        {
          id: 'three-structural-axes',
          heading: '1. 업비트와 바이낸스를 가르는 3대 가격 구조 축',
          paragraphs: [
            '같은 순간에 거래되는 동일한 1 BTC라도 업비트(Upbit) KRW 마켓과 바이낸스(Binance) BTC/USDT 마켓의 체결가와 호가 움직임은 미묘하게, 때로는 수 퍼센트 이상 다르게 움직입니다. 이 차이를 정확히 이해하려면 두 거래소가 서 있는 세 가지 구조적 축—기축 통화·결제망, 호가 깊이·슬리피지, 환율·프리미엄 브릿지—를 분리해서 살펴봐야 합니다.',
            '바이낸스는 전 세계 기관, 마켓메이커, 선물·옵션 차익거래 봇이 한데 모이는 글로벌 스테이블코인(USDT/FDUSD) 유동성 허브입니다. 반면 업비트는 한국 실명확인 입출금계정을 보유한 내국인 개인 투자자가 중심인 현물 전용 원화 마켓입니다. 참여자의 성격과 자본 이동 제약이 다르기 때문에, 글로벌 거시 지표(CPI·FOMC) 발표 직후의 1차 가격 반응은 바이낸스와 CME 선물에서 먼저 일어나고 업비트가 수 초에서 수 분 시차로 수렴하는 패턴이 반복됩니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '업비트 vs 바이낸스 가격 괴리를 만드는 3대 구조 축',
            subtitle: '기축 통화 · 호가 유동성 · 환율 브릿지 관점의 핵심 메커니즘',
            cols: 3,
            steps: [
              { badge: '구조 축 01', title: '기축 통화 · 결제망', value: 'KRW 실명계좌 vs USDT 글로벌망', desc: '업비트는 은행 실명계좌 기반 원화 입출금으로 내국인 현물 중심이며, 바이낸스는 글로벌 24시간 스테이블코인 정산망을 가집니다.' },
              { badge: '구조 축 02', title: '호가 깊이 · 슬리피지', value: '±2% 오더북 유동성 격차', desc: '바이낸스는 글로벌 마켓메이커와 무기한 선물 헤지가 결합되어 대량 주문 시에도 호가 스프레드와 슬리피지가 매우 얇습니다.' },
              { badge: '구조 축 03', title: '환율 · 프리미엄 브릿지', value: 'USD/KRW × (1 + 김프)', desc: '두 시장을 연결하는 다리는 원·달러 환율과 김치프리미엄입니다. 자본 이동 제약 때문에 즉각 차익거래가 차단됩니다.' },
            ],
            caption: '실전 매매에서는 차트 추세를 바이낸스 USD/USDT 기준으로 판단하고, 체결 비용과 김프·환율은 업비트 기준으로 관리하는 이원화 접근이 유리합니다.',
          },
        },
        {
          id: 'liquidity-and-price-discovery',
          heading: '2. 글로벌 USDT 유동성 vs 원화 현물 유동성과 가격 발견 비중',
          paragraphs: [
            '글로벌 비트코인 가격 발견(Price Discovery)은 단일 거래소가 독점하지 않지만, 현물과 무기한 선물 거래량이 집중된 바이낸스(USDT)와 미국 기관 현물·ETF 수탁 연동이 강한 코인베이스(USD)가 양대 축을 형성합니다. 한국 원화 마켓은 글로벌 전체 BTC 현물 거래량 중 시기에 따라 약 3~10% 내외를 차지하며, 특히 아시아 시간대와 알트코인 강세장에서는 단기 모멘텀을 증폭시키는 역할을 합니다.',
            '유동성 깊이의 차이는 소액 매수(수십만~수백만 원)에서는 크게 체감되지 않지만, 변동성이 폭발하는 급락·급등장이나 수천만~수억 원 규모의 일괄 시장가 주문에서는 즉시 체결 단가 차이(슬리피지)로 나타납니다. 업비트에서 급하게 시장가로 체결하면 글로벌 시세 대비 불리한 호가를 긁게 되는 이유입니다.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '글로벌 비트코인 유동성 및 가격 발견 구조 비교 (상대 비중 예시)',
            subtitle: '현물·파생 결합 유동성 깊이와 글로벌 기준가 형성 영향력',
            items: [
              { label: '글로벌 USDT 현물·선물 허브 (바이낸스 등)', value: '가격 발견 주도 · 최상위 호가 깊이', badge: '글로벌 기준축', pct: 100, colorClass: 'sem-btc' },
              { label: '미국 USD 현물·ETF 수탁 허브 (코인베이스 등)', value: '기관 수급·현물 ETF 결제 기준', badge: '기관 기준축', pct: 68, colorClass: 'sem-equities' },
              { label: '한국 KRW 현물 마켓 (업비트 등)', value: '글로벌 현물 ~3~10% · 아시아 리테일 핵심', badge: '로컬 수급축', pct: 28, colorClass: 'sem-emerald' },
              { label: '기타 지역 법정화폐 마켓 (JPY·EUR 등)', value: '지역별 현물 유동성 분산', badge: '보조 유동성', pct: 18, colorClass: 'sem-silver' },
            ],
            caption: '※ 시장 국면(미국 장 시간 vs 아시아 장 시간, 알트장 여부)에 따라 거래소별 거래량 점유율은 유동적으로 변동합니다.',
          },
        },
        {
          id: 'seven-point-comparison',
          heading: '3. 업비트 vs 바이낸스 7개 항목 구조 비교표',
          paragraphs: [
            '두 거래소는 어느 한쪽이 절대적으로 우월하기보다 역할과 제도적 환경이 다릅니다. 업비트는 한국 원화 직접 입출금, 규제 준수(특금법·트래블룰), 직관적인 세무·자금 출처 소명 편의성에서 압도적인 장점을 가지며, 바이낸스는 글로벌 가격 기준성, 초저 스프레드, 다양한 파생·유동성 도구에서 강점을 보입니다.',
            '아래 7개 항목 비교표를 통해 본인의 투자 목적(장기 현물 적립 vs 글로벌 기준가 추적)에 맞는 구조적 차이를 명확히 구분해 두시기 바랍니다.',
          ],
          table: {
            headers: ['비교 항목', '업비트 (Upbit KRW)', '바이낸스 (Binance USDT)'],
            rows: [
              ['1. 기축 통화', '대한민국 원화 (KRW)', '테더(USDT), FDUSD 등 스테이블코인'],
              ['2. 주요 참여자', '국내 개인 투자자 중심 (실명확인 계좌)', '글로벌 개인·기관·마켓메이커·알고리즘 봇'],
              ['3. 지원 상품', '현물(Spot) 거래 전용', '현물 + 무기한 선물·옵션·마진 등 파생 전반'],
              ['4. 거래 수수료', 'KRW 마켓 기본 0.05% (지정가/시장가 동일)', '현물 기본 0.10% (VIP·BNB 할인 시 0.075% 이하)'],
              ['5. 호가 깊이·슬리피지', '국내 최상위이나 급변동 시 호가 공백 발생 가능', '글로벌 최상위 ±2% 호가 깊이, 초저 슬리피지'],
              ['6. 가격 결정 구조', '글로벌 시세 × USD/KRW × (1 + 김프)', '글로벌 24시간 실시간 기준가(Price Discovery) 주도'],
              ['7. 입출금·규제', '국내 은행 24시간 원화 입출금, 트래블룰 적용', '원화 직접 입출금 불가, 해외 송금·가상자산 전송 필요'],
            ],
          },
          callout: {
            tone: 'info',
            title: '테더(USDT) 자체의 미세 괴리도 체크하세요',
            body: '바이낸스 BTC/USDT는 달러(USD) 자체가 아니라 스테이블코인 USDT로 표시됩니다. 시장 스트레스 구간에서는 USDT/USD가 0.997~1.003 범위로 흔들릴 수 있으므로, 정밀 비교 시 USD/KRW 공식 환율과 USDT 프리미엄을 함께 확인하는 습관이 중요합니다.',
          },
        },
        {
          id: 'fx-illusion-and-split-execution',
          heading: '4. 환율 착시(KRW vs USD 괴리)와 실전 분할 체결 전략',
          paragraphs: [
            '국내 투자자가 업비트 원화 차트만 보고 매매할 때 가장 흔히 겪는 오류가 "환율 착시"입니다. 예를 들어 글로벌 바이낸스 BTC 가격이 $90,000에서 횡보하는 동안 원·달러 환율이 1,350원에서 1,450원으로 7.4% 상승하면, 업비트 차트에서는 비트코인이 마치 강한 상승 돌파를 만든 것처럼 보입니다.',
            '반대로 글로벌 BTC가 5% 상승해 기술적 저항선을 돌파했더라도 같은 날 원·달러 환율이 급락하거나 김치프리미엄이 축소되면, 업비트 원화 가격은 제자리에 머물러 매수·매도 타이밍 판단을 흐리게 만듭니다. 따라서 모든 기술적 지지·저항선과 추세 판단은 반드시 글로벌 USD/USDT 차트를 기준으로 삼아야 합니다.',
            '실제 업비트에서 원화로 매수·매도를 집행할 때는 아래 세 가지 체결 원칙을 지키면 불필요한 슬리피지와 고김프 진입 비용을 크게 줄일 수 있습니다.',
          ],
          bullets: [
            '지정가 분할 체결(TWAP 방식): 변동성이 큰 미국 CPI·FOMC 발표 직후 15분간은 시장가 주문을 피하고, 3~5회로 나누어 최우선 매수·매도 호가 부근에 지정가로 체결하세요.',
            '김프·환율 필터 병행: 매수 전 SatsPulse 김치프리미엄 계산기에서 현재 김프가 정상 구간(0~+2%)인지, 과열 구간(+5% 이상)인지 먼저 확인하세요.',
            '장기 원화 기준 수익률 복기: 원화 평가액이 올랐을 때 "BTC 달러 상승분"과 "원·달러 환율 상승분"을 분리해 기록하면 실제 자산 성과를 객관적으로 파악할 수 있습니다.',
          ],
          callout: {
            tone: 'tip',
            title: '실전 체결 루틴: 글로벌 차트로 방향 판단 → 업비트 김프 확인 후 지정가 분할',
            body: '1) 바이낸스 USD/USDT 차트로 글로벌 추세 확인 → 2) SatsPulse에서 실시간 김프와 USD/KRW 환율 점검 → 3) 업비트 호가창 스프레드가 안정될 때 지정가 분할 주문 집행. 이 3단계만 지켜도 연간 체감 체결 비용을 1~3%p 절감할 수 있습니다.',
          },
        },
      ],
      faqs: [
        {
          q: '차트 분석을 할 때 업비트 차트와 바이낸스 차트 중 어느 것을 봐야 하나요?',
          a: '기술적 지지·저항선, 거래량 추세, 글로벌 시장 구조는 반드시 바이낸스(BTC/USDT)나 코인베이스(BTC/USD) 같은 달러 기준 차트로 분석해야 합니다. 업비트 원화 차트에는 원·달러 환율 변동과 김치프리미엄 노이즈가 섞여 있어 글로벌 추세선이 왜곡되기 쉽습니다.',
        },
        {
          q: '업비트 수수료(0.05%)가 바이낸스 기본 수수료(0.10%)보다 싼데 업비트가 무조건 유리한가요?',
          a: '표면 거래 수수료율은 업비트가 낮지만, 실질 매수 단가에는 김치프리미엄과 호가 스프레드(슬리피지)가 함께 반영됩니다. 김프가 +3%인 상태에서 업비트로 매수하면 수수료 0.05% 절감보다 훨씬 큰 +3%의 프리미엄을 지불하게 되므로 총비용 관점으로 비교해야 합니다.',
        },
        {
          q: '급락장에서 업비트 가격이 바이낸스 환산가보다 갑자기 더 크게 떨어지거나 덜 떨어지는 이유는 무엇인가요?',
          a: '급락 초입에는 국내 개인의 패닉 매도가 쏟아지며 역프리미엄이 벌어지기도 하고, 반대로 반등 기대 매수세가 몰리면 김프가 급격히 확대되기도 합니다. 외국인 마켓메이커의 즉각적인 차익거래가 막혀 있기 때문에 국내 단기 심리가 호가에 그대로 증폭 반영됩니다.',
        },
        {
          q: '업비트에서 바이낸스로 코인을 옮겨 거래할 때 주의할 점은 무엇인가요?',
          a: '100만 원 이상 전송 시 트래블룰(Travel Rule)에 따라 본인 명의 계정 일치 여부 확인이 필요하며, 네트워크 혼잡 시 전송 지연과 출금 수수료가 발생합니다. 또한 반복적 외환 송금을 동반한 차익거래는 외국환거래법 위반 소지가 있으므로 각별히 유의해야 합니다.',
        },
      ],
      cta: {
        title: '업비트 vs 바이낸스 실시간 가격 괴리와 환율 영향을 바로 확인하세요',
        desc: 'SatsPulse 김치프리미엄 계산기에서 실시간 업비트 KRW, 바이낸스 USD, 원·달러 환율과 수수료 반영 실질 단가를 즉시 비교할 수 있습니다.',
        btnLabel: '실시간 김치프리미엄 확인 →',
      },
      relatedCards: [
        { tag: '실시간 도구', title: '실시간 김치프리미엄 계산기', desc: '업비트·바이낸스 괴리율과 환율·수수료 차감 순차익 실시간 계산', href: '/kimchi-premium/' },
        { tag: '지표·심리', title: '김치프리미엄(김프) 해석과 대응', desc: '90일 밴드 5단계 구간별 전략과 차익거래 4대 장벽 분석', href: '/guides/kimchi-premium-guide/' },
        { tag: '지표·심리', title: '비트코인 도미넌스와 자금 순환', desc: 'BTC.D 4분면 매트릭스와 알트코인 로테이션 판독법', href: '/guides/btc-dominance-rotation/' },
        { tag: '보안·실전', title: '글로벌 크립토 세션과 CME 갭', desc: '아시아·유럽·미국 24시간 거래량 분포와 주말 CME 선물 갭 실전 해석', href: '/guides/crypto-trading-sessions-cme-gap/' },
      ],
    },
    en: {
      title: 'Upbit vs. Binance Price Structure — USD/KRW FX & Exchange Liquidity',
      shortTitle: 'Upbit vs. Binance Price & Liquidity',
      description: 'Compare Upbit KRW and Binance USDT across base currencies, order-book depth, slippage, and USD/KRW FX—plus the all-in KRW cost formula and split orders.',
      categoryLabel: 'Indicators & Sentiment',
      eyebrow: 'SatsPulse Deep-Dive #07',
      heroAlt: 'SatsPulse illustration comparing Upbit KRW spot books and Binance global USDT liquidity bridged by USD/KRW FX',
      heroCaption: 'Price differences between Upbit and Binance stem from structural differences in base currency, participant mix, order-book depth, and FX.',
      summaryBullets: [
        'A KRW investor’s effective purchase price equals Global BTC (USD) × USD/KRW × (1 + Kimchi Premium + Fee + Slippage).',
        'Binance leads 24/7 global price discovery via deep USDT spot and perpetual markets, while Upbit reflects domestic KRW retail flow on top of FX.',
        'Order-book depth differences widen slippage on large market orders during volatility spikes, making limit-order slicing essential.',
        'A surging USD/KRW exchange rate can make KRW charts look bullish even when global USD Bitcoin is flat—always verify USD charts first.',
      ],
      formula: {
        label: 'Effective KRW Acquisition Cost Formula',
        expr: 'Effective KRW Price = Global BTC (USD) × USD/KRW × (1 + Kimchi Premium + Trading Fee + Slippage)',
        note: 'Example: $95,000 × 1,420 KRW × (1 + 0.025 + 0.0005 + 0.0010) ≈ ₩138,474,850 (+2.65% over raw parity)',
      },
      sections: [
        {
          id: 'three-structural-axes',
          heading: '1. Three Structural Axes Separating Upbit and Binance',
          paragraphs: [
            'Even though both venues trade the exact same Bitcoin, Upbit KRW and Binance BTC/USDT frequently diverge by 1% to 5%+. The gap is driven by three structural pillars: base-currency rails, order-book depth, and the FX/premium bridge.',
            'Binance aggregates global institutions, market makers, and derivatives arbitrageurs in USDT, while Upbit serves real-name Korean retail accounts in spot-only KRW. After major macro releases like CPI or FOMC, price discovery happens first on global USD/USDT venues and futures before propagating to KRW books.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Three Structural Drivers Behind Upbit vs. Binance Divergence',
            subtitle: 'Settlement rails, order-book depth, and cross-border FX friction',
            cols: 3,
            steps: [
              { badge: 'Axis 01', title: 'Base Currency & Rails', value: 'KRW Bank Rails vs. Global USDT', desc: 'Upbit operates on domestic real-name KRW banking rails; Binance settles 24/7 global stablecoin liquidity.' },
              { badge: 'Axis 02', title: 'Book Depth & Slippage', value: '±2% Liquidity Depth Gap', desc: 'Global market makers and perpetual hedging keep Binance’s spreads razor-thin even during large block fills.' },
              { badge: 'Axis 03', title: 'FX & Premium Bridge', value: 'USD/KRW × (1 + Premium)', desc: 'Capital controls and Travel Rule checks prevent instant cross-border arbitrage between the two venues.' },
            ],
            caption: 'Best practice: analyze trend structure on USD/USDT charts, then manage execution cost and spread on KRW books.',
          },
        },
        {
          id: 'liquidity-and-price-discovery',
          heading: '2. Global USDT Liquidity vs. KRW Spot Liquidity',
          paragraphs: [
            'Global Bitcoin price discovery is anchored by Binance (USDT spot + derivatives) and Coinbase (US institutional spot and Spot Bitcoin ETF custody flows). Korean KRW venues typically represent 3%–10% of global spot volume, punching above their weight during Asian sessions and retail altcoin surges.',
            'For small tickets, book depth differences are minor, but during sudden macro sell-offs or large lump-sum market buys, thinner local order books can inflict noticeable slippage.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'Global Bitcoin Liquidity & Price-Discovery Weight (Illustrative)',
            subtitle: 'Relative depth and benchmark influence across major market hubs',
            items: [
              { label: 'Global USDT Spot & Perp Hub (Binance, etc.)', value: 'Primary 24/7 Price Discovery', badge: 'Global Core', pct: 100, colorClass: 'sem-btc' },
              { label: 'US USD Spot & ETF Hub (Coinbase, etc.)', value: 'Institutional & ETF Benchmark', badge: 'Institutional Core', pct: 68, colorClass: 'sem-equities' },
              { label: 'Korean KRW Spot Market (Upbit, etc.)', value: '~3%–10% Global Spot · Asia Retail Hub', badge: 'Local Flow', pct: 28, colorClass: 'sem-emerald' },
              { label: 'Other Regional Fiat Markets (JPY, EUR)', value: 'Distributed Regional Liquidity', badge: 'Secondary', pct: 18, colorClass: 'sem-silver' },
            ],
            caption: 'Volume shares fluctuate dynamically between US trading hours, Asian hours, and high-volatility events.',
          },
        },
        {
          id: 'seven-point-comparison',
          heading: '3. Seven-Point Structural Comparison: Upbit vs. Binance',
          paragraphs: [
            'Rather than one venue being universally superior, each serves a distinct structural role. Upbit excels in regulated KRW banking integration and clean domestic compliance; Binance leads in global liquidity, derivatives hedging, and benchmark pricing.',
          ],
          table: {
            headers: ['Dimension', 'Upbit (KRW)', 'Binance (USDT)'],
            rows: [
              ['1. Quote Currency', 'Korean Won (KRW)', 'USDT, FDUSD & global stablecoins'],
              ['2. Core Participants', 'Domestic Korean retail (real-name accounts)', 'Global retail, institutions, market makers, bots'],
              ['3. Product Scope', 'Spot only', 'Spot, perpetual futures, options, margin'],
              ['4. Base Trading Fee', '0.05% KRW spot (maker/taker)', '0.10% spot base (lower with VIP/BNB)'],
              ['5. Order-Book Depth', 'Deepest in Korea; can thin out in fast spikes', 'Deepest global ±2% depth; minimal slippage'],
              ['6. Pricing Mechanism', 'Global BTC × USD/KRW × (1 + Kimchi Premium)', 'Leads global 24/7 price discovery'],
              ['7. Funding & Rules', '24/7 Korean bank rails, Travel Rule compliant', 'No direct KRW rails; crypto/stablecoin transfers'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'Account for Minor USDT Peg Deviations',
            body: 'Binance BTC/USDT is quoted in Tether rather than pure USD. During stress events, USDT/USD can drift within 0.997–1.003, slightly shifting apparent KRW parity.',
          },
        },
        {
          id: 'fx-illusion-and-split-execution',
          heading: '4. Avoiding the FX Illusion and Executing Split Limit Orders',
          paragraphs: [
            'Relying solely on KRW charts creates an FX illusion: if USD/KRW jumps 7% while global BTC stays flat, KRW charts flash a breakout that never occurred globally. Conversely, a falling USD/KRW can mask a real global breakout.',
            'To protect execution quality on KRW venues, analyze technical structure on USD/USDT charts, check live Kimchi Premium levels before entering, and slice larger tickets into limit orders rather than hitting market buys during volatile macro prints.',
          ],
          bullets: [
            'Limit-order slicing (TWAP): Avoid market orders during the first 15 minutes after CPI or FOMC releases; split entries into 3–5 limit tranches.',
            'Spread pre-check: Confirm whether the Kimchi Premium sits in the normal 0%–2% band before executing.',
            'Decompose KRW returns: Separate USD Bitcoin performance from USD/KRW currency movement in your portfolio log.',
          ],
          callout: {
            tone: 'tip',
            title: 'Three-Step Execution Routine',
            body: '1) Read trend direction on global USD/USDT charts → 2) Check live Kimchi Premium & USD/KRW on SatsPulse → 3) Place sliced limit orders once spreads normalize.',
          },
        },
      ],
      faqs: [
        {
          q: 'Should I use Upbit or Binance charts for technical analysis?',
          a: 'Always use global USD or USDT charts (Binance/Coinbase) for trendlines and support/resistance. KRW charts blend FX moves and local Kimchi Premium swings, which distort global technical levels.',
        },
        {
          q: 'Upbit’s 0.05% fee is lower than Binance’s 0.10% — does that mean Upbit is always cheaper?',
          a: 'Not necessarily. Headline trading fees are only one component of effective cost. Paying a +3% Kimchi Premium or wide slippage dwarfs a 0.05% fee advantage.',
        },
        {
          q: 'Why do Upbit prices sometimes lag or overshoot global sell-offs?',
          a: 'Because foreign market makers cannot instantly arbitrage across KRW banking rails, concentrated domestic retail panic or dip-buying temporarily pushes the spread negative or sharply positive.',
        },
        {
          q: 'What should I watch out for when transferring crypto between Upbit and Binance?',
          a: 'Transfers over ₩1M require Travel Rule identity matching, network congestion can delay settlement, and repeated FX-funded arbitrage loops carry strict Korean foreign-exchange regulatory risks.',
        },
      ],
      cta: {
        title: 'Compare Live Upbit vs. Binance Pricing & FX Parity Now',
        desc: 'Check real-time Upbit KRW, Binance USD, USD/KRW FX, and net spread breakdown in the SatsPulse Kimchi Premium Calculator.',
        btnLabel: 'Open Kimchi Premium Calculator →',
      },
      relatedCards: [
        { tag: 'Live Tool', title: 'Kimchi Premium Calculator', desc: 'Live Upbit vs. Binance spread and FX-adjusted breakdown', href: '/kimchi-premium/' },
        { tag: 'Indicators', title: 'Kimchi Premium Guide & Strategy', desc: '5 spread regimes, 90-day bands, and 4 arbitrage barriers', href: '/guides/kimchi-premium-guide/' },
        { tag: 'Indicators', title: 'Bitcoin Dominance (BTC.D) & Rotation', desc: '4-quadrant BTC.D matrix and capital rotation phases', href: '/guides/btc-dominance-rotation/' },
        { tag: 'Security & Practice', title: 'Global Sessions & CME Gaps', desc: '24/7 Asia-Europe-US liquidity relay and CME futures weekend gap reality', href: '/guides/crypto-trading-sessions-cme-gap/' },
      ],
    },
    ja: {
      title: 'Upbit vs Binance 価格構造 — USD/KRW為替と取引所流動性の違い',
      shortTitle: 'Upbit vs Binance 価格・流動性構造',
      description: '韓国最大級のKRW取引所Upbitと世界最大のUSDT流動性ハブBinanceの基軸通貨・板の厚み・スリッページ・為替連動構造を比較し、実質取得単価の計算式と分割指値戦略を解説します。',
      categoryLabel: '指標・心理',
      eyebrow: 'SatsPulse 深掘りガイド #07',
      heroAlt: 'Upbit KRW現物市場とBinanceグローバルUSDT市場の板流動性および為替ブリッジを比較したSatsPulse代表イラスト',
      heroCaption: 'UpbitとBinanceの価格差は単なる誤差ではなく、基軸通貨・参加者層・板の厚み・為替が組み合わさった構造的結果です。',
      summaryBullets: [
        'KRW投資家の実質取得単価は [グローバル価格 × USD/KRW × (1 + キムチプレミアム + 手数料 + スリッページ)] で決まります。',
        'Binance（USDT・機関/先物連動）が24時間のグローバル価格発見を主導し、Upbit（KRW・韓国個人現物中心）は為替と国内需給を反映して追随します。',
        '急変時の大口成行注文では板の厚み（Order-Book Depth）の差がスリッページに直結するため、指値分割約定が有効です。',
        'USD/KRW為替の上昇だけでKRW建てチャートが高く見える「為替錯覚」を避けるため、必ずUSDチャートと併用してください。',
      ],
      formula: {
        label: '実質取得単価の計算式',
        expr: '実質取得単価(KRW) = グローバルBTC(USD) × USD/KRW為替 × (1 + キムチプレミアム + 手数料 + スリッページ)',
        note: '例: $95,000 × 1,420 KRW × (1 + 0.025 + 0.0005 + 0.0010) ≈ 138,474,850 KRW（単純換算比 +2.65%）',
      },
      sections: [
        {
          id: 'three-structural-axes',
          heading: '1. UpbitとBinanceを分ける3つの構造軸',
          paragraphs: [
            '同じ瞬間の1 BTCであっても、Upbit KRW市場とBinance BTC/USDT市場の価格と値動きには構造的な違いが生じます。その背景にあるのが「基軸通貨・決済網」「板の厚み・スリッページ」「為替・プレミアムブリッジ」の3軸です。',
            'Binanceは世界中の機関投資家・マーケットメイカー・先物アービトラージが集中するUSDTハブである一方、Upbitは韓国実名口座を持つ国内個人投資家の現物取引が中心です。そのためCPIやFOMC発表直後の初動はグローバル市場が先行します。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Upbit vs Binanceの価格乖離を生む3大構造軸',
            subtitle: '決済網・板流動性・為替ブリッジの観点からの整理',
            cols: 3,
            steps: [
              { badge: '構造軸 01', title: '基軸通貨・決済網', value: 'KRW実名口座 vs グローバルUSDT', desc: 'Upbitは韓国銀行実名口座ベースの現物市場、Binanceは24時間グローバルなステーブルコイン決済網を持ちます。' },
              { badge: '構造軸 02', title: '板の厚み・スリッページ', value: '±2%オーダーブック流動性差', desc: 'Binanceは世界規模のマーケットメイカーと無期限先物ヘッジにより、大口注文でもスプレッドが極めて狭く抑えられます。' },
              { badge: '構造軸 03', title: '為替・プレミアム接続', value: 'USD/KRW × (1 + 乖離率)', desc: '外為規制とトラベルルールにより即時裁定が遮断され、為替と国内需給の差が価格に表れます。' },
            ],
            caption: '実践ではグローバルUSD/USDTチャートでトレンドを判断し、KRW側では乖離率と約定コストを管理するのが合理的です。',
          },
        },
        {
          id: 'liquidity-and-price-discovery',
          heading: '2. グローバルUSDT流動性 vs KRW現物流動性の価格発見力',
          paragraphs: [
            'ビットコインのグローバル価格発見はBinance（USDT現物・先物）とCoinbase（米国機関・現物ビットコインETF決済）が二大軸を担います。韓国KRW市場は世界現物出来高の約3〜10%を占め、アジア時間帯のモメンタムを左右します。',
            '小額注文では差が目立ちにくいものの、急落・急騰時の大口成行注文では板の厚みの差がそのままスリッページコストに跳ね返ります。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'グローバルBTC流動性・価格発見力の相対比較（概念図）',
            subtitle: '主要マーケットハブごとの板の厚みと基準価格形成への影響度',
            items: [
              { label: 'グローバルUSDT現物・先物ハブ (Binance等)', value: '24時間価格発見を主導・最厚オーダーブック', badge: '世界基準軸', pct: 100, colorClass: 'sem-btc' },
              { label: '米国USD現物・ETFハブ (Coinbase等)', value: '機関需給・現物ビットコインETF決済基準', badge: '機関基準軸', pct: 68, colorClass: 'sem-equities' },
              { label: '韓国KRW現物市場 (Upbit等)', value: '世界現物の約3〜10%・アジア個人の中核', badge: 'ローカル需給', pct: 28, colorClass: 'sem-emerald' },
              { label: 'その他地域法定通貨 (JPY・EUR等)', value: '地域別現物流動性に分散', badge: '補助流動性', pct: 18, colorClass: 'sem-silver' },
            ],
            caption: '※米国時間帯・アジア時間帯・相場局面によって各市場のシェアは変動します。',
          },
        },
        {
          id: 'seven-point-comparison',
          heading: '3. Upbit vs Binance 7項目構造比較表',
          paragraphs: [
            '両取引所は優劣ではなく役割が異なります。Upbitは韓国ウォン直接入出金と規制準拠の利便性に強みがあり、Binanceは世界最高水準の流動性と価格発見力に強みがあります。',
          ],
          table: {
            headers: ['比較項目', 'Upbit (KRW)', 'Binance (USDT)'],
            rows: [
              ['1. 基軸通貨', '韓国ウォン (KRW)', 'USDT・FDUSD等のステーブルコイン'],
              ['2. 主な参加者', '韓国国内の個人投資家中心（実名口座）', '世界中の個人・機関・マーケットメイカー'],
              ['3. 取扱商品', '現物取引のみ', '現物＋無期限先物・オプション・マージン'],
              ['4. 基本手数料', 'KRW現物 0.05%（メイカー・テイカー共通）', '現物基本 0.10%（VIP・BNB割引あり）'],
              ['5. 板の厚み', '韓国内最大だが急変時は板薄化あり', '世界最大級の±2%板厚・超低スリッページ'],
              ['6. 価格形成', 'グローバル価格 × USD/KRW × (1 + プレミアム)', '24時間グローバル基準価格を主導'],
              ['7. 入出金・規制', '韓国銀行24時間入出金・トラベルルール準拠', 'KRW直接入出金不可・暗号資産送金が必要'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'USDT自体のペグ乖離にも注意',
            body: 'Binance BTC/USDTは純粋な米ドルではなくUSDT建てです。市場ストレス時にはUSDT/USDが0.997〜1.003の範囲で揺れるため、厳密な比較時は為替とUSDTプレミアムも併せて確認しましょう。',
          },
        },
        {
          id: 'fx-illusion-and-split-execution',
          heading: '4. 為替錯覚の回避と分割指値約定の実践ルール',
          paragraphs: [
            'KRW建てチャートだけを見ていると、グローバルBTCが横ばいでもUSD/KRW為替が7%上昇しただけで強気ブレイクに見える「為替錯覚」に陥ります。テクニカル分析は必ずUSD/USDTチャートを基準に行いましょう。',
          ],
          bullets: [
            '分割指値（TWAP方式）：CPI・FOMC発表直後の15分間は成行注文を避け、3〜5回に分けて指値約定させます。',
            '乖離率の事前確認：SatsPulseキムチプレミアム計算機で正常帯（0〜+2%）かどうかを事前に確認します。',
            '為替寄与の分離記録：KRW評価損益を「BTCドル変動分」と「USD/KRW為替変動分」に分けて振り返ります。',
          ],
          callout: {
            tone: 'tip',
            title: '実践3ステップ約定ルーティン',
            body: '①グローバルUSD/USDTチャートで方向確認 → ②SatsPulseでリアルタイム乖離率と為替を確認 → ③スプレッド安定後に分割指値で約定。',
          },
        },
      ],
      faqs: [
        {
          q: 'チャート分析はUpbitとBinanceのどちらを見るべきですか？',
          a: 'トレンドラインやサポート・レジスタンスは必ずBinance（BTC/USDT）やCoinbase（BTC/USD）などのドル基準チャートで分析してください。KRWチャートには為替とプレミアムのノイズが混入します。',
        },
        {
          q: 'Upbitの手数料0.05%はBinanceの0.10%より安いので常に有利ですか？',
          a: '表面手数料は低くても、+3%のキムチプレミアムや急変時のスリッページを払えば手数料差は簡単に吹き飛びます。実質トータルコストで比較する必要があります。',
        },
        {
          q: '急落時にUpbitの価格がグローバル換算と大きくずれるのはなぜですか？',
          a: '海外マーケットメイカーによる即時裁定が制限されているため、国内個人のパニック売り（逆プレミアム）や押し目買い（プレミアム拡大）が板に直接反映されるためです。',
        },
        {
          q: 'UpbitとBinance間で送金する際の注意点は？',
          a: '100万ウォン以上の送金ではトラベルルールによる本人確認一致が必要で、ネットワーク混雑による遅延リスクもあります。反復的な外為送金を伴う裁定行為は法規制上のリスクが高いため注意が必要です。',
        },
      ],
      cta: {
        title: 'Upbit vs Binanceのリアルタイム乖離率と為替換算を確認',
        desc: 'SatsPulseキムチプレミアム計算機でUpbit KRW・Binance USD・為替・手数料込みの実質差額を即座にチェックできます。',
        btnLabel: 'キムチプレミアム計算機を開く →',
      },
      relatedCards: [
        { tag: 'ライブツール', title: 'キムチプレミアム計算機', desc: 'Upbit・Binance乖離率と為替・手数料反映のリアルタイム算出', href: '/kimchi-premium/' },
        { tag: '指標・心理', title: 'キムチプレミアム解釈と対応戦略', desc: '90日バンド5段階区間と裁定取引の4大障壁', href: '/guides/kimchi-premium-guide/' },
        { tag: '指標・心理', title: 'ビットコイン・ドミナンスとアルト循環', desc: '4象限マトリクスで読む資金ローテーション', href: '/guides/btc-dominance-rotation/' },
        { tag: 'セキュリティ・実践', title: 'グローバルセッションとCMEギャップ', desc: 'アジア・欧米24時間流動性リレーと週末CME先物ギャップの実践解釈', href: '/guides/crypto-trading-sessions-cme-gap/' },
      ],
    },
    zh: {
      title: 'Upbit vs Binance 价格结构 — 韩元汇率与交易所流动性差异解析',
      shortTitle: 'Upbit vs Binance 价格与流动性',
      description: '深度拆解韩国最大韩元交易所 Upbit 与全球最大流动性枢纽 Binance 在计价货币、盘口深度、滑点与 USD/KRW 汇率联动上的结构差异，并提供实际买入成本公式与分批限价策略。',
      categoryLabel: '指标与情绪',
      eyebrow: 'SatsPulse 深度指南 #07',
      heroAlt: '对比 Upbit KRW 现货盘口与 Binance 全球 USDT 流动性及汇率桥梁结构的 SatsPulse 代表插画',
      heroCaption: 'Upbit 与 Binance 的价差并非偶然误差，而是计价货币、参与者结构、盘口深度与汇率共同作用的结果。',
      summaryBullets: [
        '韩元投资者的实际买入单价由 [全球市价 × USD/KRW × (1 + 泡菜溢价 + 手续费 + 滑点)] 四大变量共同决定。',
        'Binance（USDT 与全球机构/合约联动）主导 24 小时全球价格发现，Upbit（KRW 与韩国散户现货）叠加汇率与本土情绪跟随。',
        '剧烈波动时大额市价单会因盘口深度（Order-Book Depth）差异产生显著滑点，分批限价成交至关重要。',
        'USD/KRW 汇率飙升会导致美元 BTC 横盘时韩元图表依然上涨的“汇率错觉”，务必以美元图表为准。',
      ],
      formula: {
        label: '实际买入单价核心公式',
        expr: '实际买入单价(KRW) = 全球 BTC(USD) × USD/KRW 汇率 × (1 + 泡菜溢价 + 交易手续费 + 滑点)',
        note: '示例：$95,000 × 1,420 KRW × (1 + 0.025 + 0.0005 + 0.0010) ≈ 138,474,850 KRW（较基准折算高约 +2.65%）',
      },
      sections: [
        {
          id: 'three-structural-axes',
          heading: '1. 决定 Upbit 与 Binance 价差的三大结构轴',
          paragraphs: [
            '同一秒钟交易的同一枚比特币，在 Upbit KRW 市场与 Binance BTC/USDT 市场之间常常出现 1% 至 5% 以上的价差。其背后是计价结算网络、盘口深度滑点以及汇率溢价桥梁这三大结构性差异。',
            'Binance 汇聚全球做市商、机构与永续合约套利盘，主导 CPI、FOMC 等宏观事件发布后的第一时间价格发现；Upbit 则以韩国实名银行账户个人现货为主，因跨境资本受限而呈现本土情绪放大特征。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Upbit vs Binance 价格结构差异三大核心轴',
            subtitle: '计价结算网 · 盘口深度 · 汇率溢价桥梁',
            cols: 3,
            steps: [
              { badge: '结构轴 01', title: '计价货币与结算网', value: 'KRW 实名账户 vs 全球 USDT', desc: 'Upbit 依托韩国银行实名账户服务本土现货；Binance 联通全球 24 小时稳定币结算网络。' },
              { badge: '结构轴 02', title: '盘口深度与滑点', value: '±2% 订单簿流动性差距', desc: 'Binance 叠加全球做市商与衍生品对冲，大额成交时价差与滑点极薄。' },
              { badge: '结构轴 03', title: '汇率与溢价桥梁', value: 'USD/KRW × (1 + 泡菜溢价)', desc: '外汇限额与旅行规则阻断即时套利，使汇率与本土供需直接显性化为溢价。' },
            ],
            caption: '实务建议：用全球 USD/USDT 图表判断趋势方向，在 KRW 市场侧重点管理溢价与成交成本。',
          },
        },
        {
          id: 'liquidity-and-price-discovery',
          heading: '2. 全球 USDT 流动性 vs 韩元现货流动性与价格发现权重',
          paragraphs: [
            '全球比特币价格发现由 Binance（USDT 现货与衍生品）和 Coinbase（美国机构与比特币现货ETF 托管基准）共同主导。韩国 KRW 现货通常占全球现货成交量的 3%–10%，在亚洲时段及山寨行情中对短线情绪影响显著。',
            '小额买单对盘口厚度感知有限，但在急跌急涨或大额市价买入时，较薄的本地盘口会迅速放大滑点损耗。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '全球比特币流动性与价格发现影响力对比（示意）',
            subtitle: '各主要市场枢纽的订单簿深度与基准定价权重',
            items: [
              { label: '全球 USDT 现货与合约枢纽 (Binance 等)', value: '主导 24 小时价格发现 · 最深盘口', badge: '全球核心', pct: 100, colorClass: 'sem-btc' },
              { label: '美国 USD 现货与 ETF 枢纽 (Coinbase 等)', value: '机构资金与比特币现货ETF 结算基准', badge: '机构核心', pct: 68, colorClass: 'sem-equities' },
              { label: '韩国 KRW 现货市场 (Upbit 等)', value: '约占全球现货 3%–10% · 亚洲散户核心', badge: '本土供需', pct: 28, colorClass: 'sem-emerald' },
              { label: '其他区域法币市场 (JPY / EUR 等)', value: '区域现货流动性分散', badge: '辅助流动性', pct: 18, colorClass: 'sem-silver' },
            ],
            caption: '※ 不同交易时段（美盘/亚盘）与市场行情下，各市场成交量占比动态变化。',
          },
        },
        {
          id: 'seven-point-comparison',
          heading: '3. Upbit vs Binance 七大维度结构对比表',
          paragraphs: [
            '两家交易所并非简单的绝对优劣，而是定位与合规环境截然不同。通过以下七项对比可清晰识别各自优势与成本结构。',
          ],
          table: {
            headers: ['对比维度', 'Upbit (KRW)', 'Binance (USDT)'],
            rows: [
              ['1. 计价货币', '韩元 (KRW)', 'USDT、FDUSD 等全球稳定币'],
              ['2. 核心参与者', '韩国本土个人投资者（实名账户）', '全球个人、机构、做市商与量化机器人'],
              ['3. 产品范围', '仅现货交易', '现货 + 永续合约、期权、杠杆衍生品'],
              ['4. 基础费率', 'KRW 现货 0.05%（挂单/吃单同率）', '现货基础 0.10%（VIP/BNB 享折扣）'],
              ['5. 盘口深度', '韩国最深，但剧烈波动时易现断层', '全球最深 ±2% 盘口，滑点极低'],
              ['6. 定价机制', '全球价 × USD/KRW × (1 + 泡菜溢价)', '主导全球 24 小时实时基准价'],
              ['7. 出入金与合规', '韩国银行 24 小时直连，遵循旅行规则', '不支持韩元直连，需链上/稳定币划转'],
            ],
          },
          callout: {
            tone: 'info',
            title: '留意 USDT 自身锚定微幅波动',
            body: 'Binance BTC/USDT 以泰达币而非纯美元计价，市场承压时 USDT/USD 可能在 0.997–1.003 区间波动，精密比价时应同时核对汇率与 USDT 溢价。',
          },
        },
        {
          id: 'fx-illusion-and-split-execution',
          heading: '4. 规避汇率错觉与分批限价成交实战策略',
          paragraphs: [
            '只盯韩元图表极易落入“汇率错觉”：当美元 BTC 横盘而 USD/KRW 汇率大涨 7% 时，韩元图表看似强势突破，实则全球趋势并未改变。所有技术分析均应以 USD/USDT 图表为基准。',
          ],
          bullets: [
            '分批限价成交（TWAP）：在 CPI、FOMC 公布后的前 15 分钟避免市价追单，拆分为 3–5 笔限价单挂单。',
            '下单前核查溢价：先在 SatsPulse 泡菜溢价计算器确认溢价是否处于 0%–+2% 正常区间。',
            '拆解收益归因：定期将韩元账面收益拆分为“BTC 美元涨跌”与“USD/KRW 汇率涨跌”两部分复盘。',
          ],
          callout: {
            tone: 'tip',
            title: '三步实战成交例程',
            body: '① 用全球 USD/USDT 图表确认方向 → ② 在 SatsPulse 核对实时溢价与汇率 → ③ 待盘口价差稳定后执行分批限价单。',
          },
        },
      ],
      faqs: [
        {
          q: '做技术分析时应该看 Upbit 图表还是 Binance 图表？',
          a: '务必以 Binance（BTC/USDT）或 Coinbase（BTC/USD）等美元基准图表分析趋势线与支撑阻力，因为韩元图表混入了汇率和本土溢价噪声。',
        },
        {
          q: 'Upbit 0.05% 的费率低于 Binance 的 0.10%，是否意味着在 Upbit 买更划算？',
          a: '不一定。手续费只是总成本的一小部分；若在 +3% 泡菜溢价或宽滑点时买入，溢价成本远大于 0.05% 的费率优势。',
        },
        {
          q: '急跌时为何 Upbit 价格有时会大幅偏离全球折算价？',
          a: '由于海外做市商无法直接介入韩元实名盘口进行即时套利，本土散户的恐慌抛售或抄底买盘会直接放大为负溢价或高溢价。',
        },
        {
          q: '在 Upbit 与 Binance 之间划转资产需要注意什么？',
          a: '单笔 100 万韩元以上需满足旅行规则（Travel Rule）实名一致校验，同时需考虑链上拥堵延迟与手续费；频繁跨境购汇套利涉及严格的外汇合规风险，不建议个人尝试。',
        },
      ],
      cta: {
        title: '立即核对 Upbit vs Binance 实时价差与汇率折算',
        desc: '在 SatsPulse 泡菜溢价计算器中实时查看 Upbit KRW、Binance USD、USD/KRW 汇率及扣费净差。',
        btnLabel: '打开泡菜溢价计算器 →',
      },
      relatedCards: [
        { tag: '实时工具', title: '泡菜溢价计算器', desc: '实时追踪 Upbit 与 Binance 价差及汇率折算净差', href: '/kimchi-premium/' },
        { tag: '指标与情绪', title: '泡菜溢价深度解读与应对', desc: '90 日区间五阶段策略与套利四大结构壁垒', href: '/guides/kimchi-premium-guide/' },
        { tag: '指标与情绪', title: '比特币市占率 (BTC.D) 与山寨轮动', desc: 'BTC.D 四象限矩阵与资金轮动阶段判读', href: '/guides/btc-dominance-rotation/' },
        { tag: '安全与实务', title: '全球交易时段与 CME 缺口', desc: '亚欧美 24 小时流动性接力与 CME 比特币期货周末缺口实战解读', href: '/guides/crypto-trading-sessions-cme-gap/' },
      ],
    },
  },
};
