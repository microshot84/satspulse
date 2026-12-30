/**
 * Guide #09: US Spot Bitcoin ETF Flows (IBIT / FBTC) & Institutional Demand (ko / en / ja / zh)
 */
export const guide09SpotBitcoinEtf = {
  id: '09',
  slug: 'us-spot-bitcoin-etf-flows',
  category: 'valuation',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 8,
  heroImage: '/assets/guides/guide-09-spot-bitcoin-etf.webp',
  simulator: { id: 'sim-etf-flows', afterSectionIndex: 1 },
  relatedTool: { href: '/tools/marketcap/' },
  i18n: {
    ko: {
      title: '미국 비트코인 현물 ETF 자금 흐름(IBIT·FBTC)과 기관 수급 읽는 법',
      shortTitle: '미국 비트코인 현물 ETF 자금 흐름',
      description: '일일 신규 채굴량 450 BTC 대비 현물 ETF 수급 흡수 배수 공식부터 지정참가회사(AP) 현금 설정·수탁 매수 메커니즘, IBIT·FBTC·BITB·ARKB·GBTC 5대 ETF 비교표, 가격 시차와 베이시스 트레이드 착시 주의점까지 정리합니다.',
      categoryLabel: '밸류에이션',
      eyebrow: 'SatsPulse 심층 가이드 #09',
      heroAlt: '미국 비트코인 현물 ETF(IBIT·FBTC)의 지정참가회사(AP)·수탁사 자금 흐름과 일일 신규 채굴량 흡수 배수를 시각화한 SatsPulse 대표 일러스트',
      heroCaption: '미국 비트코인 현물 ETF는 전통 금융 계좌의 대규모 자금을 실제 현물 비트코인 수탁으로 연결하는 구조적 수요 파이프라인입니다.',
      summaryBullets: [
        '4차 반감기 이후 하루 신규 채굴량이 450 BTC로 고정된 반면, 미국 현물 ETF는 강한 순유입일에 하루 3,000~10,000+ BTC를 흡수하며 강력한 수급 불균형을 만듭니다.',
        '현물 ETF는 미국 증시 장 마감 후 지정참가회사(AP)의 현금 설정(Cash Creation)과 수탁사(Coinbase Custody·Fidelity 등)의 실제 현물 매수로 연결됩니다.',
        '블랙록(IBIT)·피델리티(FBTC) 등 저보수(0.20~0.25%) 상품으로 자금이 집중되는 반면, 고보수(1.50%) GBTC의 전환 유출이 초기 순유입을 상쇄하기도 합니다.',
        'ETF 순유입 숫자를 100% 장기 방향성 매수로 오해하면 안 되며, 헤지펀드의 베이시스 트레이드(현물 ETF 롱 + CME 선물 숏) 비중을 함께 점검해야 합니다.',
      ],
      formula: {
        label: '현물 ETF 수급 흡수 배수 공식',
        expr: '수급 흡수 배수 = 일일 미국 현물 ETF 순유입(BTC) ÷ 일일 신규 채굴량(450 BTC)',
        note: '예시: 일일 순유입 $2.7억(약 2,700 BTC, BTC=$100k 기준) ÷ 450 BTC = 6.0배 (신규 채굴량의 6배 흡수)',
      },
      sections: [
        {
          id: 'etf-supply-absorption',
          heading: '1. 일일 신규 채굴량 450 BTC vs 현물 ETF 순유입 흡수 배수',
          paragraphs: [
            '2024년 1월 미국 증권거래위원회(SEC)가 비트코인 현물 ETF를 승인한 이후, 비트코인 시장의 수급 방정식은 근본적으로 바뀌었습니다. 과거에는 거래소 계정을 직접 개설하고 시드 구문을 관리할 수 있는 투자자만 비트코인 현물에 접근할 수 있었지만, 현물 ETF는 연기금, 자산관리사(RIA), 기업 재무팀, 개인 퇴직연금(IRA·401k) 계좌에서 주식처럼 원클릭으로 현물 비트코인에 투자할 수 있는 제도권 고속도로를 열었습니다.',
            '이 자금 흐름이 가격에 강력한 영향을 미치는 핵심 이유는 2024년 4월 4차 반감기 이후 비트코인의 하루 신규 채굴량이 정확히 450 BTC(연간 약 16.4만 BTC)로 고정되어 있기 때문입니다. 미국 현물 ETF 전체에서 하루 순유입이 2~3억 달러(약 2,000~3,000 BTC)만 발생해도 채굴자가 하루 동안 생산하는 물량의 4~7배를 단숨에 흡수하게 됩니다.',
            '결국 신규 발행량만으로 ETF 수요를 감당할 수 없으므로, 시장 가격은 기존 장기 보유자(LTH)가 차익 실현을 위해 매물을 내놓는 가격대까지 상승하며 균형을 찾아가는 구조가 작동합니다.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '일일 신규 채굴량(450 BTC) 대비 미국 현물 ETF 순유입 규모 비교',
            subtitle: '공급 고정(450 BTC/일) 환경에서의 기관 수급 흡수 강도 예시',
            items: [
              { label: '강세장 피크 일일 ETF 순유입 (예: $9억~$11억)', value: '~9,000 ~ 11,000 BTC', badge: '채굴량의 20배+', pct: 100, colorClass: 'sem-btc' },
              { label: '활발한 확장기 일평균 순유입 (예: $3억~$4.5억)', value: '~3,000 ~ 4,500 BTC', badge: '채굴량의 7~10배', pct: 45, colorClass: 'sem-equities' },
              { label: '완만한 순유입일 (예: $1억~$1.5억)', value: '~1,000 ~ 1,500 BTC', badge: '채굴량의 2~3배', pct: 18, colorClass: 'sem-emerald' },
              { label: '비트코인 4차 반감기 일일 신규 채굴량', value: '450 BTC / 일 (고정)', badge: '기준선 1.0배', pct: 6, colorClass: 'sem-silver' },
            ],
            caption: '※ 1 BTC = $100,000 가정 시의 직관적 배수 비교이며, 순유출(음수) 발생일에는 반대로 단기 매도 압력으로 작용합니다.',
          },
        },
        {
          id: 'etf-creation-redemption-mechanism',
          heading: '2. 현물 ETF 설정·환매(AP·현금 설정·수탁사 매수) 4단계 메커니즘',
          paragraphs: [
            '많은 투자자가 "미국 장중에 IBIT 주식을 사면 그 즉시 거래소 호가창에서 비트코인이 매수되는가?"를 궁금해합니다. 실제 현물 ETF는 지정참가회사(Authorized Participant, AP)와 유동성 공급자(LP), 수탁사(Custodian)가 역할을 분담하는 4단계 파이프라인으로 작동합니다.',
            '특히 미국 SEC는 승인 초기 현물 설정(In-Kind) 대신 현금 설정(Cash Creation) 구조를 채택했습니다. 장중에 개인·기관이 증권사 앱에서 ETF 주식을 매수하면 AP가 ETF 가격과 순자산가치(NAV) 괴리를 맞추기 위해 장중·장 마감 전후로 현물 BTC를 조달하거나 CME 선물로 임시 헤지한 뒤, 결제일(T+1) 기준으로 발행사와 수탁사의 콜드월렛에 실제 비트코인을 입고합니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '미국 비트코인 현물 ETF 자금 유입 → 실제 BTC 수탁 4단계',
            subtitle: '투자자 주문이 온체인 콜드월렛 매수로 이어지는 정산 구조',
            cols: 4,
            steps: [
              { badge: '1단계 · 장중 주문', title: 'ETF 주식 매수 집중', value: 'NYSE / NASDAQ', desc: '연기금·RIA·개인이 증권 계좌에서 IBIT·FBTC를 매수하면 ETF 주가가 NAV 대비 소폭 상승합니다.' },
              { badge: '2단계 · AP 개입', title: '지정참가회사 현금 설정', value: 'Cash Creation', desc: 'AP(JP모건·제인스트리트 등)가 발행사에 현금을 납입하고 신규 ETF 좌수(Creation Basket) 발행을 요청합니다.' },
              { badge: '3단계 · 현물 조달', title: 'OTC·현물 시장 매수', value: '장 마감 기준가(CF)', desc: '발행사의 유동성 파트너가 OTC 데스크와 주요 현물 거래소에서 해당 금액만큼 실제 비트코인을 매수합니다.' },
              { badge: '4단계 · 콜드월렛', title: '수탁사 분리 보관', value: 'T+1 정산 완료', desc: '매수된 BTC가 Coinbase Custody·Fidelity Digital Assets 등 규제 수탁사의 분리 콜드월렛에 입고됩니다.' },
            ],
            caption: '※ 환매(순유출) 시에는 정확히 역순으로 진행되며, 수탁사가 현물 BTC를 매도해 AP에 현금을 반환합니다.',
          },
        },
        {
          id: 'top-five-us-spot-etfs',
          heading: '3. 미국 5대 비트코인 현물 ETF(IBIT·FBTC·BITB·ARKB·GBTC) 비교표',
          paragraphs: [
            '미국 시장에는 10개 이상의 비트코인 현물 ETF가 상장되어 있지만, 실제 거래량과 운용자산(AUM)의 대다수는 상위 5개 상품에 집중되어 있습니다. 특히 블랙록의 IBIT는 역대 모든 ETF 역사를 통틀어 가장 빠른 자산 성장 속도를 기록하며 기관 유동성 표준으로 자리 잡았고, 피델리티의 FBTC는 자체 수탁(Self-Custody)이라는 차별화된 보안 구조를 내세워 강력한 2위권을 형성했습니다.',
            '반면 기존 폐쇄형 신탁에서 전환된 그레이스케일 GBTC는 연 1.50%의 높은 운용 보수 때문에 초기 대규모 자금 유출을 겪었으며, 저보수 미니 트러스트(BTC, 0.15%) 출시로 유출 속도를 완화하는 구조 재편을 거쳤습니다.',
          ],
          table: {
            headers: ['티커 (발행사)', '연 운용 보수', '주요 수탁사(Custodian)', '상품 성격 및 수급 특징'],
            rows: [
              ['IBIT (BlackRock)', '0.25%', 'Coinbase Custody', '글로벌 1위 AUM·거래량, 옵션 유동성 최상위, 기관·RIA 표준 벤치마크'],
              ['FBTC (Fidelity)', '0.25%', 'Fidelity Digital Assets', '외부 수탁 의존 없는 자체 콜드월렛 보관, 개인·자문사 충성도 높음'],
              ['BITB (Bitwise)', '0.20%', 'Coinbase Custody', '초저보수 + 온체인 지갑 주소 투명 공개로 크립토 친화적 투자자 선호'],
              ['ARKB (ARK / 21Shares)', '0.21%', 'Coinbase Custody', '혁신 성장주 테마 투자자 유입 및 경쟁력 있는 저보수 구조'],
              ['GBTC (Grayscale)', '1.50%', 'Coinbase Custody', '기존 신탁 전환 상품, 고보수로 인해 저보수 ETF로의 교체 매도(유출) 발생'],
            ],
          },
          callout: {
            tone: 'info',
            title: '순유입 총합과 IBIT 단독 흐름을 함께 보세요',
            body: '전체 ETF 합계가 소폭 순유출이더라도 GBTC의 구조적 교체 유출 때문인지, 아니면 IBIT·FBTC까지 동반 순유출로 돌아섰는지에 따라 기관 투심의 해석이 완전히 달라집니다.',
          },
        },
        {
          id: 'lag-and-basis-trade-caution',
          heading: '4. ETF 데이터 시차와 베이시스 트레이드 착시 주의점',
          paragraphs: [
            '현물 ETF 일일 순유입 데이터는 미국 증시 마감(한국시간 새벽 5~6시) 이후 발행사별 집계와 정산을 거쳐 보통 한국시간 오전 8시~오후 1시 사이에 최종 공개됩니다. 즉, 우리가 뉴스로 "어제 ETF 5억 달러 순유입!"이라는 헤드라인을 볼 때는 이미 전날 미국 장중에 가격 반영이 끝난 후행 데이터(Lagging Data)인 경우가 많습니다.',
            '또한 전문 투자자가 반드시 알고 있어야 할 변수가 바로 헤지펀드의 "베이시스 트레이드(Basis Trade, 현물-선물 차익거래)"입니다. CME 비트코인 선물 가격이 현물보다 연 환산 10~20% 높게 거래(콘탱고)될 때, 헤지펀드는 현물 ETF(IBIT 등)를 매수(롱)하는 동시에 CME 선물을 매도(숏)해 방향성 위험 없이 연 10%+ 무위험 프리미엄을 수취합니다.',
            '따라서 ETF 순유입이 폭증하는 날 CME 미결제약정(Open Interest)과 비상업(헤지펀드) 숏 포지션이 동시에 급증했다면, 해당 유입액의 상당 부분은 순수 장기 매수가 아닌 차익거래 자금일 수 있습니다. 반대로 선물 프리미엄이 축소되면 헤지펀드가 포지션을 청산하며 단기 ETF 순유출을 유발할 수 있으므로, 단 하루의 숫자보다 5일·20일 누적 순유입 추세를 확인하는 것이 정확합니다.',
          ],
          callout: {
            tone: 'warn',
            title: '단일 일자 ETF 순유입 추격 매수 주의',
            body: '전날 대규모 순유입 발표를 보고 다음 날 아시아 장에서 추격 매수하면, 이미 선반영된 가격에 진입하거나 다음 날 차익 실현 매물에 물릴 수 있습니다. 5거래일 이동합계 추세와 CME 선물 미결제약정 변화를 함께 확인하세요.',
          },
        },
      ],
      faqs: [
        {
          q: '현물 ETF가 매수한 비트코인은 실제로 온체인에 보관되나요?',
          a: '네. 미국 비트코인 현물 ETF는 선물 계약이 아닌 실제 비트코인을 1:1로 보유해야 하며, 발행사는 Coinbase Custody나 Fidelity Digital Assets 같은 규제 수탁사의 분리된 콜드월렛에 자산을 보관하고 매일 순자산가치(NAV)를 감사·공시합니다.',
        },
        {
          q: 'ETF 순유입이 3억 달러인데 그날 비트코인 가격이 오히려 하락할 수도 있나요?',
          a: '충분히 가능합니다. 현물 ETF는 전체 글로벌 비트코인 현물·파생 시장의 한 축일 뿐이며, 같은 날 기존 장기 보유자의 차익 실현 매도, 채굴자 매도, 선물 레버리지 청산 규모가 3억 달러를 넘어서면 가격은 하락할 수 있습니다.',
        },
        {
          q: '한국 투자자도 미국 비트코인 현물 ETF(IBIT·FBTC)를 국내 증권사에서 살 수 있나요?',
          a: '국내 금융당국의 현행 가이드라인에 따라 국내 증권사를 통한 해외 비트코인 현물 ETF 신규 중개는 제한되어 있습니다. 따라서 국내 투자자는 ETF 흐름을 글로벌 기관 수급 선행 지표로 참고하면서 국내 원화 현물 거래소에서 김치프리미엄과 환율을 고려해 대응하는 것이 일반적입니다.',
        },
        {
          q: '장기 밸류에이션 관점에서 현물 ETF 자금 유입은 비트코인 시가총액에 어떤 의미가 있나요?',
          a: '글로벌 금(Gold) 현물 ETF(GLD 등)가 2004년 출시 이후 연기금·자산관리 자금을 끌어들이며 금 시가총액 재평가를 이끌었던 것처럼, 비트코인 현물 ETF는 포트폴리오 1~3% 배분 수요를 제도권에서 상시 흡수하는 장기 밸류에이션 촉매로 평가받습니다.',
        },
      ],
      cta: {
        title: '기관 ETF 유입 시 비트코인 목표 시가총액과 단가를 시뮬레이션하세요',
        desc: 'SatsPulse 시총 비교 시뮬레이터에서 금·은·글로벌 빅테크 대비 비트코인 목표 시가총액과 예상 1 BTC 가격을 직접 계산해 볼 수 있습니다.',
        btnLabel: '시총 비교 시뮬레이터 열기 →',
      },
      relatedCards: [
        { tag: '실시간 도구', title: '시총 비교 시뮬레이터', desc: '금·빅테크 대비 비트코인 목표 시가총액과 1 BTC 단가 시뮬레이션', href: '/tools/marketcap/' },
        { tag: '밸류에이션', title: '비트코인 반감기와 공급 충격', desc: '일일 450 BTC 공급 고정과 2028년 225 BTC 축소 메커니즘', href: '/guides/bitcoin-halving-cycle/' },
        { tag: '밸류에이션', title: '비트코인 시가총액 vs 금·빅테크', desc: '자금 유입 승수 효과와 글로벌 자산 계층 비교 분석', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '지표·심리', title: '비트코인 온체인 핵심 지표 입문', desc: 'ETF 수탁 지갑 이동이 거래소 보유량 해석에 미치는 영향', href: '/guides/bitcoin-onchain-metrics-intro/' },
      ],
    },
    en: {
      title: 'US Spot Bitcoin ETF Flows (IBIT, FBTC) & Institutional Demand Guide',
      shortTitle: 'US Spot Bitcoin ETF Flows Guide',
      description: 'See how US Spot Bitcoin ETF net inflows absorb 450 BTC/day mining supply, how AP cash creation works, compare IBIT/FBTC/GBTC, and spot CME basis trades.',
      categoryLabel: 'Valuation',
      eyebrow: 'SatsPulse Deep-Dive #09',
      heroAlt: 'SatsPulse illustration of US Spot Bitcoin ETF institutional inflows (IBIT, FBTC) vs. daily 450 BTC mining supply',
      heroCaption: 'US Spot Bitcoin ETFs connect trillions in traditional brokerage and retirement accounts directly to regulated cold-storage BTC.',
      summaryBullets: [
        'With daily mining capped at 450 BTC post-4th halving, strong Spot Bitcoin ETF inflow days (3,000–10,000+ BTC) absorb multiples of new supply.',
        'ETF buying translates into spot BTC custody via Authorized Participants (APs), cash creation baskets, and regulated cold-wallet settlement (T+1).',
        'Low-fee leaders like BlackRock IBIT (0.25%) and Fidelity FBTC (0.25%) dominate inflows, while legacy GBTC (1.50%) saw structural fee-driven outflows.',
        'Not all ETF inflows are pure directional longs—hedge-fund basis trades (long Spot Bitcoin ETF + short CME futures) must be separated from long-term allocation.',
      ],
      formula: {
        label: 'Spot Bitcoin ETF Supply Absorption Multiple',
        expr: 'Absorption Multiple = Daily US Spot ETF Net Inflow (BTC) ÷ Daily New Mining Supply (450 BTC)',
        note: 'Example: $270M net inflow (~2,700 BTC at $100k) ÷ 450 BTC = 6.0x daily new mining issuance',
      },
      sections: [
        {
          id: 'etf-supply-absorption',
          heading: '1. Daily Mining Supply (450 BTC) vs. Spot Bitcoin ETF Absorption',
          paragraphs: [
            'Since US Spot Bitcoin ETFs launched in January 2024, pension funds, RIAs, corporate treasuries, and retirement accounts gained one-click regulated access to spot Bitcoin. Paired with the April 2024 halving capping new issuance at 450 BTC/day, even a modest $200M–$300M inflow day absorbs 4x to 7x newly mined supply.',
            'Because miners cannot increase output, sustained ETF demand must bid prices higher until existing long-term holders willingly release supply.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'US Spot Bitcoin ETF Daily Net Inflows vs. Fixed Daily Mining Supply (450 BTC)',
            subtitle: 'Illustrative absorption multiples at $100,000 per BTC',
            items: [
              { label: 'Peak Bull Inflow Day ($900M–$1.1B)', value: '~9,000 – 11,000 BTC', badge: '20x+ Mining', pct: 100, colorClass: 'sem-btc' },
              { label: 'Active Expansion Avg ($300M–$450M)', value: '~3,000 – 4,500 BTC', badge: '7x–10x Mining', pct: 45, colorClass: 'sem-equities' },
              { label: 'Moderate Inflow Day ($100M–$150M)', value: '~1,000 – 1,500 BTC', badge: '2x–3x Mining', pct: 18, colorClass: 'sem-emerald' },
              { label: 'Daily New Bitcoin Mining Supply', value: '450 BTC / day (Fixed)', badge: '1.0x Baseline', pct: 6, colorClass: 'sem-silver' },
            ],
            caption: 'Conversely, net outflow days introduce temporary spot selling pressure as shares are redeemed.',
          },
        },
        {
          id: 'etf-creation-redemption-mechanism',
          heading: '2. Four-Step Spot ETF Creation, Redemption & Custody Pipeline',
          paragraphs: [
            'Under the US cash-creation model, intraday ETF share purchases trigger Authorized Participants (APs) to deliver cash to issuers, whose liquidity partners source physical BTC via OTC desks and spot exchanges for T+1 segregated cold-wallet custody.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'How Spot ETF Orders Become Cold-Wallet Bitcoin (4 Steps)',
            subtitle: 'From equity brokerage order to T+1 regulated custody settlement',
            cols: 4,
            steps: [
              { badge: 'Step 1 · Market Order', title: 'Intraday ETF Buying', value: 'NYSE / NASDAQ', desc: 'Institutions and retail buy IBIT/FBTC shares, pushing share price slightly above NAV.' },
              { badge: 'Step 2 · AP Action', title: 'Cash Creation Basket', value: 'AP Settlement', desc: 'Authorized Participants deliver cash to issuers to create new ETF share baskets.' },
              { badge: 'Step 3 · Spot Fill', title: 'OTC & Spot Acquisition', value: 'Benchmark Fixing', desc: 'Liquidity partners purchase physical BTC across OTC desks and regulated spot venues.' },
              { badge: 'Step 4 · Cold Custody', title: 'Segregated Custody', value: 'T+1 Finality', desc: 'Custodians (Coinbase Custody, Fidelity) lock the BTC in segregated cold wallets.' },
            ],
            caption: 'Net redemptions run in reverse, liquidating custodied BTC to return cash to APs.',
          },
        },
        {
          id: 'top-five-us-spot-etfs',
          heading: '3. Top 5 US Spot Bitcoin ETFs Compared (IBIT, FBTC, BITB, ARKB, GBTC)',
          paragraphs: [
            'Asset concentration favors low-fee, deep-liquidity leaders. BlackRock’s IBIT became the institutional liquidity standard, while Fidelity’s FBTC stands out for in-house Self-Custody.',
          ],
          table: {
            headers: ['Ticker (Issuer)', 'Expense Ratio', 'Primary Custodian', 'Profile & Flow Dynamics'],
            rows: [
              ['IBIT (BlackRock)', '0.25%', 'Coinbase Custody', 'Largest AUM, deepest share/options liquidity, institutional benchmark'],
              ['FBTC (Fidelity)', '0.25%', 'Fidelity Digital Assets', 'In-house Self-Custody model; strong advisor and retail sticky flows'],
              ['BITB (Bitwise)', '0.20%', 'Coinbase Custody', 'Low fee + publicly verifiable on-chain wallet addresses'],
              ['ARKB (ARK / 21Shares)', '0.21%', 'Coinbase Custody', 'Competitive fee; popular with innovation-focused allocators'],
              ['GBTC (Grayscale)', '1.50%', 'Coinbase Custody', 'Converted legacy trust; high fee drove structural rotation outflows'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'Separate GBTC Rotation from Broad Institutional Selling',
            body: 'Check whether net outflows are isolated to legacy GBTC fee rotation or accompanied by simultaneous redemptions in IBIT and FBTC.',
          },
        },
        {
          id: 'lag-and-basis-trade-caution',
          heading: '4. Reporting Lag and the CME Basis-Trade Illusion',
          paragraphs: [
            'Daily ETF flow tables publish hours after the US market close, meaning headlines reflect price action that largely occurred during the prior US session. Moreover, when CME futures trade at a steep annualized premium, hedge funds execute delta-neutral basis trades (long Spot Bitcoin ETF + short CME futures), inflating headline ETF inflows without adding net directional demand.',
            'Track rolling 5-day and 20-day net flows alongside CME open interest rather than chasing single-day headlines.',
          ],
          callout: {
            tone: 'warn',
            title: 'Beware Single-Day Headline Chasing',
            body: 'Chasing yesterday’s big inflow print during the next Asian session often buys into already-priced moves. Combine 5-day cumulative flows with CME futures open interest.',
          },
        },
      ],
      faqs: [
        {
          q: 'Are US Spot Bitcoin ETFs backed 1:1 by real on-chain Bitcoin?',
          a: 'Yes. Regulated issuers hold physical BTC 1:1 in segregated cold-storage accounts audited daily against Net Asset Value (NAV).',
        },
        {
          q: 'Can Bitcoin fall on a day with +$300M in Spot Bitcoin ETF inflows?',
          a: 'Yes. ETFs are one component of global flow; if long-term holder profit-taking, miner sales, or derivatives liquidations exceed $300M, spot price can still decline.',
        },
        {
          q: 'Why do basis trades matter when reading ETF flow data?',
          a: 'When hedge funds buy Spot Bitcoin ETFs while simultaneously shorting CME futures to capture yield, the trade is market-neutral. Unwinding that trade during dips can trigger abrupt ETF outflows.',
        },
        {
          q: 'How do Spot Bitcoin ETFs affect Bitcoin’s long-term valuation?',
          a: 'Much like gold ETFs unlocked institutional portfolio allocations after 2004, Spot Bitcoin ETFs create a persistent, regulated channel for 1%–3% multi-asset portfolio allocations.',
        },
      ],
      cta: {
        title: 'Simulate Bitcoin Target Market Cap Under Institutional Adoption',
        desc: 'Use the SatsPulse Market Cap Simulator to model BTC price against Gold, Silver, and global Big Tech.',
        btnLabel: 'Open Market Cap Simulator →',
      },
      relatedCards: [
        { tag: 'Live Tool', title: 'Market Cap Simulator', desc: 'Model BTC price against Gold, Silver, and top global equities', href: '/tools/marketcap/' },
        { tag: 'Valuation', title: 'Bitcoin Halving & Supply Shock', desc: 'How the 450 BTC/day issuance cap amplifies institutional demand', href: '/guides/bitcoin-halving-cycle/' },
        { tag: 'Valuation', title: 'Bitcoin Market Cap vs. Gold & Big Tech', desc: 'Capital inflow multipliers and global asset hierarchy', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: 'Indicators', title: 'Bitcoin On-Chain Metrics Intro', desc: 'How ETF custodian wallets change exchange-reserve interpretation', href: '/guides/bitcoin-onchain-metrics-intro/' },
      ],
    },
    ja: {
      title: '米国現物ビットコインETF資金フロー (IBIT・FBTC) と機関需給の読み方',
      shortTitle: '米国現物ビットコインETF資金フロー',
      description: '日次新規採掘量450 BTCに対する現物ビットコインETF吸収倍率の計算式、指定参加者(AP)・現金設定・カストディ保管の4段階、IBIT・FBTC等5大ETF比較、データ時差とベーシストレードの注意点まで解説します。',
      categoryLabel: 'バリュエーション',
      eyebrow: 'SatsPulse 深掘りガイド #09',
      heroAlt: '米国現物ビットコインETF（IBIT・FBTC）の機関資金流入と日次450 BTC採掘量の吸収倍率を描いたSatsPulse代表イラスト',
      heroCaption: '米国現物ビットコインETFは伝統金融口座の巨大な資金を規制下の実物BTCカストディへ直結させる構造的需要パイプラインです。',
      summaryBullets: [
        '第4次半減期後の日次新規供給が450 BTCに固定される中、現物ビットコインETFは好調日に3,000〜10,000+ BTCを吸収します。',
        '投資家のETF買付は、指定参加者（AP）の現金設定とカストディアン（Coinbase Custody・Fidelity等）のコールドウォレット保管へ連動します。',
        '低コストなIBIT（0.25%）とFBTC（0.25%）に資金が集中する一方、高コストなGBTC（1.50%）の乗り換え流出が初期フローを相殺する場面もあります。',
        'ヘッジファンドのベーシストレード（現物ビットコインETFロング＋CME先物ショート）が混ざるため、単日数値より5日・20日累計推移とCME建玉を併用すべきです。',
      ],
      formula: {
        label: '現物ビットコインETF需給吸収倍率の公式',
        expr: '需給吸収倍率 = 日次米国現物ETF純流入(BTC) ÷ 日次新規採掘量(450 BTC)',
        note: '例: 日次純流入 $2.7億（約2,700 BTC、$100k換算）÷ 450 BTC = 6.0倍（新規採掘の6倍を吸収）',
      },
      sections: [
        {
          id: 'etf-supply-absorption',
          heading: '1. 日次採掘量450 BTC vs 現物ビットコインETF純流入の吸収倍率',
          paragraphs: [
            '2024年1月の米国現物ビットコインETF承認により、年金基金・RIA・個人退職口座から株式感覚で実物BTCへ投資できる経路が確立しました。日次新規供給が450 BTCに制限される中、2〜3億ドルの純流入だけで日次採掘量の4〜7倍を吸収します。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '日次新規採掘量(450 BTC) vs 米国現物ビットコインETF純流入規模比較',
            subtitle: '1 BTC = $100,000換算時の機関需給吸収インパクト',
            items: [
              { label: '強気相場ピーク純流入 ($9億〜$11億)', value: '~9,000 ~ 11,000 BTC', badge: '採掘の20倍+', pct: 100, colorClass: 'sem-btc' },
              { label: '活発な拡大期平均 ($3億〜$4.5億)', value: '~3,000 ~ 4,500 BTC', badge: '採掘の7〜10倍', pct: 45, colorClass: 'sem-equities' },
              { label: '緩やかな純流入 ($1億〜$1.5億)', value: '~1,000 ~ 1,500 BTC', badge: '採掘の2〜3倍', pct: 18, colorClass: 'sem-emerald' },
              { label: '第4次半減期 日次新規採掘量', value: '450 BTC / 日 (固定)', badge: '基準 1.0倍', pct: 6, colorClass: 'sem-silver' },
            ],
            caption: '※純流出（マイナス）日には逆に現物売り圧力として作用します。',
          },
        },
        {
          id: 'etf-creation-redemption-mechanism',
          heading: '2. 現物ビットコインETFの設定・償還（AP・現金設定・カストディ）4段階',
          paragraphs: [
            '米国の現金設定モデルでは、場中のETF買い注文に対して指定参加者（AP）が発行体へ現金を拠出し、流動性パートナーがOTC・現物市場で実物BTCを調達、T+1で分別コールドウォレットへ保管します。',
          ],
          diagram: {
            type: 'step-cards',
            title: '現物ビットコインETF買付からコールドウォレット保管までの4段階',
            subtitle: '証券口座の注文が実物BTC需要へ変わる決済フロー',
            cols: 4,
            steps: [
              { badge: 'Step 1 · 場中注文', title: 'ETF株式の買付', value: 'NYSE / NASDAQ', desc: '機関・個人がIBIT・FBTCを購入し、株価がNAV対比で小幅上昇します。' },
              { badge: 'Step 2 · AP介入', title: '現金設定(Cash Creation)', value: 'APバスケット設定', desc: '指定参加者が発行体に現金を拠出し、新規ETF口数の設定を要請します。' },
              { badge: 'Step 3 · 現物調達', title: 'OTC・現物市場購入', value: 'ベンチマーク基準', desc: '流動性パートナーがOTCデスクや規制取引所で実物BTCを調達します。' },
              { badge: 'Step 4 · 分別保管', title: 'コールドウォレット入庫', value: 'T+1 決済完了', desc: '規制カストディアンが分別コールドウォレットに1:1で実物保管します。' },
            ],
            caption: '※純流出時は逆順で現物BTCが売却され、APへ現金が返還されます。',
          },
        },
        {
          id: 'top-five-us-spot-etfs',
          heading: '3. 米国5大現物ビットコインETF比較表',
          paragraphs: [
            '運用資産と出来高は低コストの上位銘柄に集中しています。ブラックロックIBITが機関流動性の標準となり、フィデリティFBTCは自社カストディで差別化しています。',
          ],
          table: {
            headers: ['ティッカー (発行体)', '信託報酬', '主要カストディアン', '特徴・需給傾向'],
            rows: [
              ['IBIT (BlackRock)', '0.25%', 'Coinbase Custody', '最大AUM・出来高・オプション流動性、機関標準ベンチマーク'],
              ['FBTC (Fidelity)', '0.25%', 'Fidelity Digital Assets', '外部依存なしの自社コールドウォレット保管、安定した個人・RIA資金'],
              ['BITB (Bitwise)', '0.20%', 'Coinbase Custody', '低コスト＋オンチェーン保管アドレス公開の透明性'],
              ['ARKB (ARK / 21Shares)', '0.21%', 'Coinbase Custody', '競争力ある低手数料と成長テーマ投資家の支持'],
              ['GBTC (Grayscale)', '1.50%', 'Coinbase Custody', '既存信託からの転換、高手数料に伴う乗り換え流出が発生'],
            ],
          },
          callout: {
            tone: 'info',
            title: '全体合計とIBIT単独の動向を分けて確認',
            body: '全体が小幅流出でもGBTCの乗り換え流出のみか、IBIT・FBTCまで流出に転じたかで機関センチメントの重みは大きく異なります。',
          },
        },
        {
          id: 'lag-and-basis-trade-caution',
          heading: '4. 公表時差とCMEベーシストレードの注意点',
          paragraphs: [
            'ETFフロー集計は米国市場終了後に公表される遅行データです。またCME先物プレミアムが高い局面では、ヘッジファンドが「現物ビットコインETF買い＋CME先物売り」の裁定取引を行うため、純流入がそのまま純粋な強気買いとは限りません。5日・20日移動合計とCME建玉を併せて確認してください。',
          ],
          callout: {
            tone: 'warn',
            title: '単日ヘッドラインへの飛びつきに注意',
            body: '前日の大型純流入報道を見てアジア時間帯で追随買いすると、既に織り込まれた高値を掴むリスクがあります。',
          },
        },
      ],
      faqs: [
        {
          q: '現物ビットコインETFは本当に実物ビットコインを1:1で保有していますか？',
          a: 'はい。先物ではなく実物BTCを規制カストディアンの分別コールドウォレットに1:1で保管し、日々NAV監査が行われます。',
        },
        {
          q: 'ETF純流入が3億ドルある日でもBTC価格が下がることはありますか？',
          a: 'あります。長期保有者の利確売りや先物清算がETF買付額を上回れば、純流入の日でも価格は下落します。',
        },
        {
          q: 'ベーシストレードは市場にどんな影響を与えますか？',
          a: '現物ビットコインETF買いとCME先物売りを同時に行うため方向性中立ですが、先物プレミアム縮小時に一斉解消されると一時的なETF純流出を招きます。',
        },
        {
          q: '長期バリュエーション面での意義は？',
          a: '2004年の金ETF登場と同様に、伝統ポートフォリオの1〜3%配分を継続的に受け入れる長期的な需要基盤となります。',
        },
      ],
      cta: {
        title: '機関資金流入時のビットコイン目標時価総額をシミュレーション',
        desc: 'SatsPulse時価総額シミュレーターで金・銀・主要企業と比較した目標BTC単価を算出できます。',
        btnLabel: '時価総額シミュレーターを開く →',
      },
      relatedCards: [
        { tag: 'ライブツール', title: '時価総額シミュレーター', desc: '金・ビッグテック対比の目標時価総額と1 BTC単価を試算', href: '/tools/marketcap/' },
        { tag: 'バリュエーション', title: 'ビットコイン半減期と供給ショック', desc: '日次450 BTC上限が機関需要を増幅する仕組み', href: '/guides/bitcoin-halving-cycle/' },
        { tag: 'バリュエーション', title: 'ビットコイン時価総額 vs 金・ビッグテック', desc: '資金流入乗数効果とグローバル資産階層比較', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '指標・心理', title: 'ビットコイン・オンチェーン指標入門', desc: 'ETFカストディ移動が取引所残高に与える影響', href: '/guides/bitcoin-onchain-metrics-intro/' },
      ],
    },
    zh: {
      title: '美国比特币现货ETF 资金流向 (IBIT·FBTC) 与机构供需解读',
      shortTitle: '美国比特币现货ETF 资金流向',
      description: '从日均 450 BTC 新增产出与比特币现货ETF 吸收倍数公式出发，拆解授权参与者(AP)现金申购与托管机制、IBIT/FBTC/BITB/ARKB/GBTC 五大 ETF 对比、数据滞后及基差套利误判警示。',
      categoryLabel: '估值分析',
      eyebrow: 'SatsPulse 深度指南 #09',
      heroAlt: '展示美国比特币现货ETF（IBIT、FBTC）机构资金流入与日均 450 BTC 挖矿产出吸收倍数的 SatsPulse 插画',
      heroCaption: '美国比特币现货ETF 打通了传统券商与退休账户资金直达合规冷钱包托管现货的结构性管道。',
      summaryBullets: [
        '第 4 次减半后日均新增产出锁定为 450 BTC，而美国比特币现货ETF 在强流入日单日可吸收 3,000–10,000+ BTC，形成数倍供需缺口。',
        '投资者的 ETF 买单经由授权参与者（AP）现金申购与托管机构（Coinbase Custody、Fidelity 等）T+1 冷钱包入库转化为真实现货买盘。',
        '低费率龙头 IBIT（0.25%）与 FBTC（0.25%）虹吸主力资金，而高费率 GBTC（1.50%）的结构性换仓流出常在阶段内抵消净流入。',
        '切忌把 ETF 净流入等同于 100% 长期看多买盘，需结合 CME 期货持仓排查对冲基金“比特币现货ETF 多头 + CME 期货空头”基差套利占比。',
      ],
      formula: {
        label: '比特币现货ETF 供需吸收倍数公式',
        expr: '供需吸收倍数 = 单日美国比特币现货ETF净流入(BTC) ÷ 日均新增挖矿产出(450 BTC)',
        note: '示例：单日净流入 $2.7 亿（按 $100k 计约 2,700 BTC）÷ 450 BTC = 6.0 倍（吸收日产量的 6 倍）',
      },
      sections: [
        {
          id: 'etf-supply-absorption',
          heading: '1. 日产 450 BTC vs 比特币现货ETF 净流入吸收倍数',
          paragraphs: [
            '2024 年 1 月美国比特币现货ETF 获批后，养老金、理财顾问（RIA）与传统股票账户得以一键配置比特币现货。叠加 2024 年 4 月减半将日产锁死在 450 BTC，单日仅需 2–3 亿美元净流入即可吸收新增挖矿供应的 4 至 7 倍，迫使市场通过价格上涨从长期持有者手中换取筹码。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '日均新增产出(450 BTC) vs 美国比特币现货ETF 净流入规模对比',
            subtitle: '按 1 BTC = $100,000 估算的机构吸筹倍数对比',
            items: [
              { label: '牛市峰值单日净流入 ($9亿–$11亿)', value: '~9,000 – 11,000 BTC', badge: '日产 20 倍+', pct: 100, colorClass: 'sem-btc' },
              { label: '活跃扩张期日均净流入 ($3亿–$4.5亿)', value: '~3,000 – 4,500 BTC', badge: '日产 7–10 倍', pct: 45, colorClass: 'sem-equities' },
              { label: '温和净流入日 ($1亿–$1.5亿)', value: '~1,000 – 1,500 BTC', badge: '日产 2–3 倍', pct: 18, colorClass: 'sem-emerald' },
              { label: '第 4 次减半后日均新增产出', value: '450 BTC / 日 (固定)', badge: '基准 1.0 倍', pct: 6, colorClass: 'sem-silver' },
            ],
            caption: '※ 反之，出现净流出日则会转化为阶段性现货抛压。',
          },
        },
        {
          id: 'etf-creation-redemption-mechanism',
          heading: '2. 比特币现货ETF 申购赎回（AP · 现金申购 · 托管入库）四步机制',
          paragraphs: [
            '在美国现金申购机制下，盘中 ETF 买盘促使授权参与者（AP）向发行商缴付现金并申购新份额，流动性合作方通过 OTC 与现货市场采购真实 BTC，并于 T+1 存入独立合规冷钱包。',
          ],
          diagram: {
            type: 'step-cards',
            title: '比特币现货ETF 资金流入转化为冷钱包 BTC 的四个步骤',
            subtitle: '从证券账户下单到 T+1 合规托管结算的完整链路',
            cols: 4,
            steps: [
              { badge: '第1步 · 盘中买入', title: 'ETF 份额买盘集中', value: 'NYSE / NASDAQ', desc: '机构与个人买入 IBIT/FBTC，推动二级市场价格略高于净值（NAV）。' },
              { badge: '第2步 · AP介入', title: '授权参与者现金申购', value: 'Cash Creation', desc: 'AP 向发行商缴付现金，申请创设新的 ETF 份额篮子。' },
              { badge: '第3步 · 现货采购', title: 'OTC 与现货市场买币', value: '基准定价执行', desc: '流动性合作方在 OTC 柜台与合规交易所买入等值真实比特币。' },
              { badge: '第4步 · 独立托管', title: '冷钱包 1:1 隔离保管', value: 'T+1 结算完成', desc: 'Coinbase Custody 或 Fidelity 将 BTC 存入隔离冷钱包完成托管。' },
            ],
            caption: '※ 净赎回时按完全逆向流程卖出托管 BTC 并向 AP 返还现金。',
          },
        },
        {
          id: 'top-five-us-spot-etfs',
          heading: '3. 美国五大比特币现货ETF（IBIT·FBTC·BITB·ARKB·GBTC）对比',
          paragraphs: [
            '资金高度向低费率、高流动性龙头集中。贝莱德 IBIT 成为机构流动性标杆，富达 FBTC 则凭借自托管安全架构稳居第二梯队领头羊。',
          ],
          table: {
            headers: ['代码 (发行商)', '年管理费率', '主要托管机构', '产品定位与资金特征'],
            rows: [
              ['IBIT (BlackRock)', '0.25%', 'Coinbase Custody', '规模与期权流动性第一，机构与 RIA 首选基准'],
              ['FBTC (Fidelity)', '0.25%', 'Fidelity Digital Assets', '内部自托管冷钱包，不依赖第三方托管，粘性高'],
              ['BITB (Bitwise)', '0.20%', 'Coinbase Custody', '超低费率 + 公开链上持仓地址，透明度高'],
              ['ARKB (ARK / 21Shares)', '0.21%', 'Coinbase Custody', '低费率叠加创新成长型投资者配置偏好'],
              ['GBTC (Grayscale)', '1.50%', 'Coinbase Custody', '旧信托转型产品，高费率引发持续换仓流出'],
            ],
          },
          callout: {
            tone: 'info',
            title: '区分 GBTC 换仓流出与 IBIT/FBTC 同步撤资',
            body: '若整体小幅净流出仅源于 GBTC 换仓，而 IBIT 与 FBTC 仍保持净流入，则机构基本盘并未动摇。',
          },
        },
        {
          id: 'lag-and-basis-trade-caution',
          heading: '4. 数据滞后与 CME 基差套利错觉警示',
          paragraphs: [
            'ETF 净流入数据在美股收盘数小时后公布，属滞后指标。此外当 CME 期货升水较高时，对冲基金通过“买比特币现货ETF + 空 CME 期货”套取基差收益，该部分流入并非方向性看涨买盘。建议以 5 日及 20 日滚动累计流向结合 CME 持仓变化综合研判。',
          ],
          callout: {
            tone: 'warn',
            title: '切忌依据单日净流入新闻追高',
            body: '次日亚盘看到大额流入新闻再追买，往往已落后于美盘定价节奏，应重视连续多日趋势与期货持仓变化。',
          },
        },
      ],
      faqs: [
        {
          q: '美国比特币现货ETF 真的 1:1 持有链上真实比特币吗？',
          a: '是的。发行商必须通过合规托管机构在隔离冷钱包中 1:1 持有真实 BTC，并每日进行净值审计披露。',
        },
        {
          q: '为何有时 ETF 净流入 3 亿美元，当天比特币反而下跌？',
          a: 'ETF 只是全球市场买盘的一部分，若同日长期持有者获利了结、矿工抛售或合约清算规模超过 3 亿美元，价格仍会下跌。',
        },
        {
          q: '基差套利（Basis Trade）如何影响 ETF 流向解读？',
          a: '对冲基金同时做多比特币现货ETF 与做空 CME 期货属市场中性策略；当期货升水收窄平仓时，会触发阶段性 ETF 净流出。',
        },
        {
          q: '比特币现货ETF 对比特币长期估值有何意义？',
          a: '类似 2004 年黄金 ETF 开启传统资产配置浪潮，比特币现货ETF 为全球多资产组合配置 1%–3% 比特币提供了长期合规通道。',
        },
      ],
      cta: {
        title: '测算机构配置浪潮下的比特币目标市值与单价',
        desc: '在 SatsPulse 市值对比模拟器中对标黄金、白银与全球科技巨头模拟比特币目标价格。',
        btnLabel: '打开市值对比模拟器 →',
      },
      relatedCards: [
        { tag: '实时工具', title: '市值对比模拟器', desc: '对标黄金与科技巨头测算比特币目标市值与单价', href: '/tools/marketcap/' },
        { tag: '估值分析', title: '比特币减半与供应冲击', desc: '日均 450 BTC 供应上限如何放大机构买盘效应', href: '/guides/bitcoin-halving-cycle/' },
        { tag: '估值分析', title: '比特币市值对比黄金与科技巨头', desc: '资金流入乘数效应与全球资产层级分析', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '指标与情绪', title: '比特币链上核心指标入门', desc: '解析 ETF 托管地址迁移对交易所余额指标的影响', href: '/guides/bitcoin-onchain-metrics-intro/' },
      ],
    },
  },
};
