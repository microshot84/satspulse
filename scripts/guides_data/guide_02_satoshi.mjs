/**
 * Guide #02: Satoshi (Sats) Unit & Unit Bias Deep-Dive (ko / en / ja / zh)
 */
export const guide02Satoshi = {
  id: '02',
  slug: 'satoshi-unit-guide',
  category: 'strategy',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 6,
  heroImage: '/assets/guides/guide-02-satoshi.webp',
  heroImageLight: '/assets/guides/guide-02-satoshi-light.webp',
  relatedTool: { href: '/tools/sats/' },
  i18n: {
    ko: {
      title: '사토시(Sats) 단위와 단위 편향(Unit Bias) — 1 BTC = 1억 Sats 시대의 소액 적립 프레임워크',
      shortTitle: '사토시(Sats) 단위와 소액 적립',
      description: '1 BTC = 100,000,000 Sats 프로토콜 설계 원리부터 단위 편향 심리 극복, 스태킹 마일스톤(10만·100만·1,000만 Sats) 로드맵, 라이트닝 네트워크와 온체인 수수료(sat/vB) 실전 의미까지 정리합니다.',
      categoryLabel: '단위·전략',
      eyebrow: 'SatsPulse 심층 가이드 #02',
      heroAlt: '1 비트코인이 1억 사토시(Sats)로 분할되는 계층 구조와 소액 적립 개념을 표현한 SatsPulse 사토시 가이드 대표 일러스트',
      heroCaption: '비트코인 가격을 1 BTC가 아닌 사토시(Sats) 단위로 사고하면 단위 편향을 벗어나 일관된 장기 적립 루틴을 설계할 수 있습니다.',
      summaryBullets: [
        '비트코인 프로토콜은 소수점 8자리까지 분할되도록 설계되었으며, 최소 온체인 단위 1 사토시(Sat)는 0.00000001 BTC입니다.',
        '단위 편향(Unit Bias)은 1 BTC 가격표가 너무 비싸다는 착각으로 저가 알트코인으로 이탈하게 만드는 대표적 인지 오류입니다.',
        '10만 Sats → 100만 Sats → 1,000만 Sats 단계별 마일스톤을 세우면 커피값·생활비 단위의 소액 적립(Stacking Sats)이 직관적으로 관리됩니다.',
        '온체인 수수료(sat/vB)와 라이트닝 네트워크 결제 단위를 이해하면 소액 출금 시 불필요한 UTXO 수수료 낭비를 줄일 수 있습니다.',
      ],
      formula: {
        label: '핵심 단위 변환 공식',
        expr: '1 BTC = 100,000,000 Sats   |   보유 Sats = (투자금액 ÷ 1 BTC 시세) × 100,000,000',
        note: '예시: 1 BTC = 130,000,000원일 때 100,000원 매수 → 약 76,923 Sats 확보 (1 Sat ≈ 1.3원)',
      },
      sections: [
        {
          id: 'protocol-and-unit-hierarchy',
          heading: '1. 비트코인 8자리 분할 구조와 사토시(Sats) 단위 계층',
          paragraphs: [
            '비트코인 창시자 사토시 나카모토(Satoshi Nakamoto)의 이름에서 유래한 사토시(Satoshi, 약칭 Sat 또는 Sats)는 비트코인 온체인 프로토콜이 지원하는 최소 화폐 단위입니다. 실제로 비트코인 소스코드와 블록체인 원장 내부에서는 1 BTC라는 부동소수점 대신 정수(Integer) 형태의 사토시 숫자로 모든 잔액과 거래를 기록합니다.',
            '총 발행 한도 2,100만 BTC는 사토시로 환산하면 정확히 2,100조 Sats(2.1 × 10¹⁵ Sats)에 해당합니다. 비트코인 1개의 명목 가격이 1억 원을 넘나드는 시대가 되면서 0.00075 BTC처럼 소수점이 길게 이어지는 표기는 직관성이 떨어지고 입력 실수(Fat-Finger)를 유발하기 쉽습니다. 반면 75,000 Sats라고 표기하면 일상적인 원화·엔화 금액처럼 단번에 규모를 파악할 수 있습니다.',
          ],
          table: {
            headers: ['단위 명칭', 'BTC 환산', 'Sats 환산', '1 BTC = 1.3억 원 기준 가치', '일상 체감 비유'],
            rows: [
              ['1 BTC (홀코인)', '1.00000000 BTC', '100,000,000 Sats', '약 130,000,000원', '수도권 소형 전세·장기 은퇴 자산 축'],
              ['0.1 BTC', '0.10000000 BTC', '10,000,000 Sats', '약 13,000,000원', '중형차 구매 자금·중기 핵심 저축'],
              ['0.01 BTC', '0.01000000 BTC', '1,000,000 Sats', '약 1,300,000원', '최신 스마트폰·100만 Sats(메가사트)'],
              ['1 mBTC (밀리비트)', '0.00100000 BTC', '100,000 Sats', '약 130,000원', '가족 외식·월간 소액 적립 기본 단위'],
              ['10,000 Sats', '0.00010000 BTC', '10,000 Sats', '약 13,000원', '점심 식사 한 끼·주간 커피값'],
              ['1 Sat (최소 단위)', '0.00000001 BTC', '1 Sat', '약 1.3원', '비트코인 온체인 원장의 기본 정수 단위'],
            ],
          },
        },
        {
          id: 'overcoming-unit-bias',
          heading: '2. 단위 편향(Unit Bias)의 심리학과 투자 수익률 함정',
          paragraphs: [
            '행동경제학에서 단위 편향(Unit Bias)은 동일한 경제적 가치라도 쪼개진 소수점보다 온전한 1개 단위를 선호하는 인간 고유의 인지 경향을 뜻합니다. 암호화폐 시장에서는 “비트코인 1개는 너무 비싸서 이미 늦었다. 차라리 1개에 500원짜리 코인을 수천 개 사는 게 오를 여지가 크다”라는 대표적인 오해로 나타납니다.',
            '하지만 자산의 상승 여력을 결정하는 것은 1개당 명목 가격이 아니라 시가총액(가격 × 유통량)과 네트워크 희소성입니다. 총발행량이 1,000억 개인 코인이 500원이라면 시가총액은 이미 50조 원에 달합니다. 반대로 비트코인은 1만 원만 투자해도 프로토콜상 완벽히 동등한 권리를 가진 사토시 지분을 확보하며, 수익률(%)은 1 BTC를 보유하든 10만 Sats를 보유하든 완전히 동일합니다.',
            '투자 계좌의 기준 단위를 BTC에서 Sats로 전환하면 “0.0038 BTC밖에 못 모았다”는 심리적 박탈감이 “이번 달 380,000 Sats를 추가 적립했다”는 명확한 성취감으로 바뀝니다. 이 프레임 전환이 장기 변동성 장세에서 중도 이탈을 막는 가장 강력한 행동 장치입니다.',
          ],
          callout: {
            tone: 'tip',
            title: '단위 편향 점검 질문',
            body: '100만 원짜리 주식 1주와 1만 원짜리 주식 100주가 모두 10% 오르면 수익은 똑같이 10만 원입니다. 중요한 것은 보유 개수가 아니라 자산의 본질 가치와 희소성, 그리고 총 투입 자본입니다.',
          },
        },
        {
          id: 'stacking-milestones',
          heading: '3. 스태킹 사츠(Stacking Sats) 단계별 마일스톤 프레임워크',
          paragraphs: [
            '소액 장기 적립을 뜻하는 스태킹 사츠(Stacking Sats)를 꾸준히 이어가려면 막연하게 1 BTC를 목표로 삼기보다 달성 가능한 중간 마일스톤을 4단계로 쪼개는 것이 효과적입니다. 전 세계 인구 약 80억 명 기준으로 2,100만 BTC를 균등 배분하면 1인당 약 262,500 Sats(0.002625 BTC)에 불과하며, 분실 추정 물량까지 제외하면 실제 유통 가능한 1인당 몫은 약 21만 Sats 안팎으로 줄어듭니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '사토시 적립(Stacking Sats) 4단계 실전 마일스톤',
            subtitle: '심리적 부담을 낮추고 복리 적립 습관을 정착시키는 단계별 목표',
            cols: 4,
            steps: [
              { badge: '1단계 · 입문', title: '100,000 Sats', value: '0.001 BTC', desc: '첫 적립 루틴과 거래소·지갑 사용법을 익히는 구간. 커피값·소액 정기 매수로 누구나 도달 가능합니다.' },
              { badge: '2단계 · 글로벌 평균', title: '1,000,000 Sats', value: '0.01 BTC', desc: '전 세계 인구당 이론상 균등 배분량(~26만 Sats)의 약 4배. 하드웨어 지갑·UTXO 관리를 시작하는 기준점입니다.' },
              { badge: '3단계 · 중기 거점', title: '10,000,000 Sats', value: '0.1 BTC', desc: '포트폴리오 내 독립적 자산군으로 기능하는 구간. 콜드월렛 분산 보관과 백업 점검이 필수입니다.' },
              { badge: '4단계 · 홀코이너', title: '100,000,000 Sats', value: '1.0 BTC', desc: '최대 공급량 2,100만 개 기준 극소수 희소 지분. 다중서명(Multisig) 등 장기 보안 체계를 검토합니다.' },
            ],
            caption: '※ 단계별 목표는 개인의 현금흐름과 리스크 허용 범위에 맞춰 여유 자금으로만 설정해야 합니다.',
          },
        },
        {
          id: 'lightning-and-utxo-fees',
          heading: '4. 라이트닝 네트워크와 온체인 수수료(sat/vB)의 실전 의미',
          paragraphs: [
            '사토시 단위를 정확히 알아야 하는 또 하나의 현실적인 이유는 비트코인 네트워크 수수료가 바로 사토시 기준(sat/vB, 가상 바이트당 사토시)으로 책정되기 때문입니다. 일반 온체인 전송 트랜잭션 1건의 크기는 대략 140~220 vByte 수준이므로, 네트워크 수수료율이 15 sat/vB라면 전송 비용은 약 2,100~3,300 Sats가 됩니다.',
            '소액 적립 투자자가 매주 3만~5만 원어치(약 2만~4만 Sats)를 살 때마다 곧바로 개인 지갑으로 온체인 출금을 반복하면 작은 조각(UTXO)이 수십 개 쌓이게 됩니다. 향후 네트워크 혼잡으로 수수료율이 100 sat/vB 이상 치솟을 때 이 작은 조각들을 합쳐 보내려면 자산 가치의 상당 부분이 수수료로 소모되는 ‘더스트(Dust) 함정’에 빠질 수 있습니다.',
            '따라서 실전에서는 거래소에서 최소 100만 Sats(0.01 BTC) 또는 본인 기준 일정 규모 이상 모였을 때 수수료가 낮은 시간대에 한 번에 출금해 UTXO를 깔끔하게 유지하는 것이 유리합니다. 반면 일상 소액 결제나 마이크로 팁처럼 수십~수천 Sats 단위의 즉각적 전송이 필요할 때는 비트코인 레이어2인 라이트닝 네트워크(Lightning Network)가 밀리사토시(mSat = 0.001 Sat) 단위까지 초저수수료로 처리하는 역할을 담당합니다.',
          ],
          callout: {
            tone: 'info',
            title: 'UTXO 통합 관리 팁',
            body: '소액 적립분은 거래소에서 일정 단위(예: 100만 Sats 이상)로 모은 뒤 네트워크 수수료가 안정된 구간(5~15 sat/vB)에 개인 지갑으로 출금하면 향후 전송 수수료 부담을 크게 낮출 수 있습니다.',
          },
        },
      ],
      faqs: [
        {
          q: '사토시보다 더 작은 단위도 존재하나요?',
          a: '비트코인 메인 체인(레이어1) 원장에서는 1 사토시(0.00000001 BTC)가 최소 단위입니다. 다만 레이어2 결제망인 라이트닝 네트워크 내부에서는 1 사토시의 1,000분의 1인 밀리사토시(mSat, 0.00000000001 BTC) 단위까지 정산할 수 있습니다.',
        },
        {
          q: '1 BTC가 아니라 1만 원, 5만 원 같은 소액으로도 비트코인을 살 수 있나요?',
          a: '네. 국내외 주요 거래소는 최소 5,000원 또는 $10 수준의 소액 매수를 지원합니다. 1 BTC 전체를 살 필요가 없으며, 투입 금액에 해당하는 사토시(Sats) 지분을 정확히 배정받습니다.',
        },
        {
          q: '사토시 단위로 모을 때 1 Sat = 1원(또는 1센트) 패리티란 무엇인가요?',
          a: '1 Sat = 1원이 되려면 1 BTC 가격이 정확히 1억 원이어야 하고, 1 Sat = $0.01(1센트)이 되려면 1 BTC 가격이 100만 달러여야 합니다. 이런 기준점을 알면 일상 화폐와 사토시 간 암산이 훨씬 쉬워집니다.',
        },
        {
          q: '소액 적립한 사토시는 매번 개인 지갑으로 출금해야 하나요?',
          a: '매번 소액 출금하면 거래소 정액 출금 수수료 비중이 과도하게 높아지고 지갑에 소액 UTXO가 과다 생성됩니다. 일정 규모(예: 100만 Sats 이상)가 누적되었을 때 일괄 출금하는 것이 보안과 수수료 효율의 균형점입니다.',
        },
      ],
      cta: {
        title: '원화·달러·엔화를 사토시(Sats)로 즉시 환산해 보세요',
        desc: '실시간 시세를 반영해 커피값부터 월 적립 예산까지 몇 사토시(Sats)를 확보할 수 있는지 양방향으로 계산합니다.',
        btnLabel: '사토시(Sats) 변환기 열기 →',
      },
      relatedCards: [
        { tag: '실시간 도구', title: '사토시(Sats) 변환기', desc: 'KRW·USD·JPY 법정화폐와 Sats·BTC 실시간 양방향 환산', href: '/tools/sats/' },
        { tag: '단위·전략', title: 'DCA 적립식 vs 거치식 백테스트', desc: '조화평균 매입 단가 원리와 변동성 장세 적립 전략', href: '/guides/dca-backtest-strategy/' },
        { tag: '지표·심리', title: '김치프리미엄(김프) 해석과 대응', desc: '업비트·바이낸스 괴리율 공식과 90일 밴드 대응 기준', href: '/guides/kimchi-premium-guide/' },
        { tag: '보안·실전', title: '온체인 수수료·멤풀·UTXO 관리', desc: 'sat/vB 수수료 공식과 소액 더스트 UTXO 예방·통합 전략', href: '/guides/bitcoin-mempool-utxo-fees/' },
      ],
    },
    en: {
      title: 'Satoshi (Sats) Units & Unit Bias — A Practical Stacking Framework for the 100M-Sat Era',
      shortTitle: 'Satoshi Units & Stacking Sats',
      description: 'Understand how 1 BTC divides into 100,000,000 satoshis, how to overcome unit bias, how to structure 100k–10M Sat milestones, and why sat/vB fees and Lightning matter.',
      categoryLabel: 'Units & Strategy',
      eyebrow: 'SatsPulse Deep-Dive #02',
      heroAlt: 'SatsPulse illustration showing 1 Bitcoin dividing into 100 million satoshis for small-increment accumulation',
      heroCaption: 'Thinking in satoshis instead of whole-coin decimals removes unit bias and turns long-term Bitcoin saving into a measurable routine.',
      summaryBullets: [
        'Bitcoin’s protocol divides every BTC into 100,000,000 base integer units called satoshis (1 Sat = 0.00000001 BTC).',
        'Unit bias tricks investors into thinking whole-coin BTC is “too expensive,” pushing them toward low-unit-price altcoins with far weaker scarcity.',
        'Breaking goals into 100k, 1M, and 10M Sats milestones makes small recurring purchases intuitive and sustainable.',
        'Understanding on-chain fees (sat/vB), UTXO consolidation, and Lightning micro-payments prevents unnecessary fee drag on small withdrawals.',
      ],
      formula: {
        label: 'Core Unit Conversion Formula',
        expr: '1 BTC = 100,000,000 Sats   |   Sats Acquired = (Investment Amount ÷ BTC Price) × 100,000,000',
        note: 'Example: At $92,000/BTC, a $100 purchase acquires ~108,696 Sats (~$0.00092 per Sat)',
      },
      sections: [
        {
          id: 'protocol-and-unit-hierarchy',
          heading: '1. Bitcoin’s 8-Decimal Design and Satoshi Unit Hierarchy',
          paragraphs: [
            'Named after Bitcoin’s pseudonymous creator Satoshi Nakamoto, a satoshi (sat) is the smallest on-chain unit supported by the Bitcoin protocol. Inside Bitcoin Core’s ledger and transaction scripts, balances are never stored as floating-point BTC—every output is recorded strictly as an integer count of satoshis.',
            'With the 21 million BTC supply cap equaling exactly 2.1 quadrillion satoshis, quoting small purchases as 0.00075 BTC introduces decimal fatigue and fat-finger input errors. Expressing the exact same balance as 75,000 Sats restores everyday numerical clarity.',
          ],
          table: {
            headers: ['Unit Label', 'BTC Equivalent', 'Sats Equivalent', 'Value at $92,000/BTC', 'Everyday Benchmark'],
            rows: [
              ['1 BTC (Whole Coin)', '1.00000000 BTC', '100,000,000 Sats', '~$92,000', 'Long-term core savings pillar'],
              ['0.1 BTC', '0.10000000 BTC', '10,000,000 Sats', '~$9,200', 'Mid-term reserve milestone'],
              ['0.01 BTC', '0.01000000 BTC', '1,000,000 Sats', '~$920', 'Flagship smartphone / 1M Sats'],
              ['1 mBTC (Millibit)', '0.00100000 BTC', '100,000 Sats', '~$92', 'Monthly starter accumulation unit'],
              ['10,000 Sats', '0.00010000 BTC', '10,000 Sats', '~$9.20', 'Quick lunch or two coffees'],
              ['1 Sat (Base Unit)', '0.00000001 BTC', '1 Sat', '~$0.00092', 'Protocol integer ledger unit'],
            ],
          },
        },
        {
          id: 'overcoming-unit-bias',
          heading: '2. The Psychology of Unit Bias and the Low-Price Coin Trap',
          paragraphs: [
            'In behavioral economics, unit bias describes the cognitive preference for owning one “whole” item rather than a fractional slice of a higher-priced asset. In crypto markets, it fuels the common fallacy that Bitcoin is too expensive at five or six figures while a $0.50 token has “more room to run.”',
            'In reality, upside potential depends on market capitalization (price × circulating supply) and monetary scarcity, never the sticker price of a single coin. A $0.50 token with 100 billion circulating units already carries a $50 billion valuation. Meanwhile, a $50 Bitcoin allocation earns the exact same percentage return as a 1 BTC position.',
            'Reframing your balance from “only 0.0038 BTC” to “380,000 Sats stacked this month” turns fractional hesitation into tangible progress—helping investors stay consistent through volatile cycles.',
          ],
          callout: {
            tone: 'tip',
            title: 'Quick Unit-Bias Reality Check',
            body: 'A 10% gain on one $1,000 share and a 10% gain on one hundred $10 shares both yield $100. Focus on total capital allocated, network scarcity, and market cap—not unit count.',
          },
        },
        {
          id: 'stacking-milestones',
          heading: '3. The 4-Stage Stacking Sats Milestone Framework',
          paragraphs: [
            'Consistent accumulation works best with clear intermediate checkpoints. Divided evenly across ~8 billion people globally, the 21 million BTC cap equates to roughly 262,500 Sats per person—and closer to ~210,000 Sats after accounting for permanently lost coins.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Four-Stage Stacking Sats Accumulation Roadmap',
            subtitle: 'Structured milestones that replace whole-coin anxiety with repeatable habits',
            cols: 4,
            steps: [
              { badge: 'Stage 1 · Starter', title: '100,000 Sats', value: '0.001 BTC', desc: 'Build your first recurring buy habit and learn exchange order types and basic wallet hygiene.' },
              { badge: 'Stage 2 · Global Parity+', title: '1,000,000 Sats', value: '0.01 BTC', desc: 'Roughly 4× the theoretical global per-capita share. Ideal threshold to begin self-custody and UTXO planning.' },
              { badge: 'Stage 3 · Core Reserve', title: '10,000,000 Sats', value: '0.1 BTC', desc: 'Meaningful portfolio sleeve where hardware-wallet storage and verified seed backups become essential.' },
              { badge: 'Stage 4 · Whole Coiner', title: '100,000,000 Sats', value: '1.0 BTC', desc: 'Scarce allocation under the 21M cap; consider multisig custody and inheritance planning.' },
            ],
            caption: 'Set milestone pace strictly within disposable income and personal risk tolerance.',
          },
        },
        {
          id: 'lightning-and-utxo-fees',
          heading: '4. Lightning Network and On-Chain Fees (sat/vB) in Practice',
          paragraphs: [
            'Thinking in satoshis is also practical because Bitcoin on-chain transaction fees are priced in sat/vB (satoshis per virtual byte). A typical single-input SegWit transaction weighs around 140–220 vBytes, meaning a 15 sat/vB fee environment costs roughly 2,100–3,300 Sats.',
            'If a small DCA buyer withdraws $30–$50 worth of Bitcoin every single week to a personal wallet, those tiny deposits create dozens of separate UTXOs (unspent transaction outputs). During future fee spikes (100+ sat/vB), spending dozens of small UTXOs together can consume a painful share of their value—known as the dust trap.',
            'A cleaner practice is to accumulate on a trusted exchange up to a sensible batch threshold (such as 1,000,000 Sats / 0.01 BTC) before withdrawing during calm fee windows. For instant small-value payments or micro-tips, Bitcoin’s Layer-2 Lightning Network settles in millisatoshis (0.001 Sat) at near-zero cost.',
          ],
          callout: {
            tone: 'info',
            title: 'UTXO Hygiene Rule of Thumb',
            body: 'Batch small recurring buys up to at least 0.01 BTC (1,000,000 Sats) before moving on-chain during low-fee periods (5–15 sat/vB) to keep future spending costs minimal.',
          },
        },
      ],
      faqs: [
        {
          q: 'Is there any unit smaller than 1 satoshi?',
          a: 'On Bitcoin’s base Layer-1 ledger, 1 satoshi (0.00000001 BTC) is the smallest unit. Inside the Layer-2 Lightning Network, balances can be routed down to millisatoshis (mSat, or 1/1,000 of a satoshi).',
        },
        {
          q: 'Can I buy Bitcoin with just $10 or $50 instead of buying a full BTC?',
          a: 'Yes. Nearly all major exchanges support fractional purchases starting around $5–$10, crediting you the exact satoshi equivalent at the live market price.',
        },
        {
          q: 'What does “1 Sat = $0.01” or “1 Sat = ₩1” parity mean?',
          a: '1 Sat equals ₩1 when Bitcoin trades at ₩100,000,000, and 1 Sat equals $0.01 when Bitcoin reaches $1,000,000. Knowing these parity anchors makes mental conversions effortless.',
        },
        {
          q: 'Should I withdraw every small weekly buy to cold storage immediately?',
          a: 'Withdrawing tiny amounts too frequently creates high fixed withdrawal fee drag and fragmented UTXOs. Accumulating to a clean batch size (e.g., 1M Sats) before withdrawing strikes the best balance between security and fee efficiency.',
        },
      ],
      cta: {
        title: 'Convert KRW, USD, or JPY into Satoshis Instantly',
        desc: 'Calculate exactly how many satoshis your coffee budget or monthly DCA allocation buys at live market rates.',
        btnLabel: 'Open Sats Converter →',
      },
      relatedCards: [
        { tag: 'Live Tool', title: 'Sats Converter', desc: 'Instant two-way KRW, USD, JPY, Sats, and BTC conversion', href: '/tools/sats/' },
        { tag: 'Units & Strategy', title: 'Bitcoin DCA vs. Lump-Sum', desc: 'Harmonic mean cost basis and volatility backtesting framework', href: '/guides/dca-backtest-strategy/' },
        { tag: 'Indicators & Sentiment', title: 'Kimchi Premium Guide & Strategy', desc: 'Upbit vs. Binance spread formula and 90-day band signals', href: '/guides/kimchi-premium-guide/' },
        { tag: 'Security & Practice', title: 'Mempool, UTXO & On-Chain Fees', desc: 'Master sat/vB fee math, dust prevention, and low-fee consolidation', href: '/guides/bitcoin-mempool-utxo-fees/' },
      ],
    },
    ja: {
      title: 'サトシ（Sats）単位と単位バイアス — 1 BTC＝1億Sats時代の少額積立フレームワーク',
      shortTitle: 'サトシ（Sats）単位と少額積立',
      description: '1 BTC＝1億Satsのプロトコル設計原理から、単位バイアスの心理克服、10万・100万・1,000万Satsの段階マイルストーン、ライトニング決済とオンチェーン手数料（sat/vB）の実務まで解説します。',
      categoryLabel: '単位・戦略',
      eyebrow: 'SatsPulse 深掘りガイド #02',
      heroAlt: '1ビットコインが1億サトシ（Sats）へ分割される階層構造と少額積立を示すSatsPulse代表イラスト',
      heroCaption: '1 BTCではなくサトシ（Sats）基準で思考することで単位バイアスを外し、継続しやすい長期積立ルーティンを構築できます。',
      summaryBullets: [
        'ビットコインは小数点第8位まで分割可能で、最小オンチェーン単位1サトシ（Sat）は0.00000001 BTCです。',
        '単位バイアスは「1 BTCは高すぎる」という錯覚を生み、希少性の低い安価なアルトコインへ誘導する認知の罠です。',
        '10万・100万・1,000万Satsの段階目標を設定すると、少額積立（Stacking Sats）の進捗が直感的に可視化されます。',
        'オンチェーン手数料（sat/vB）とUTXO管理、ライトニングネットワークの役割を理解すると少額出金時の手数料ロスを防げます。',
      ],
      formula: {
        label: 'コア単位換算式',
        expr: '1 BTC = 100,000,000 Sats   |   取得Sats = (投資額 ÷ 1 BTC価格) × 100,000,000',
        note: '例：1 BTC＝1,400万円のとき1万円購入 → 約71,429 Sats取得（1 Sat ≈ 0.14円）',
      },
      sections: [
        {
          id: 'protocol-and-unit-hierarchy',
          heading: '1. 8桁分割のプロトコル設計とサトシ単位階層',
          paragraphs: [
            '開発者サトシ・ナカモトの名に由来するサトシ（Satoshi / Sats）は、ビットコインのオンチェーン台帳における最小通貨単位です。実際のビットコインコア内部では小数ではなく整数型のサトシ数量としてすべての残高と取引が記録されています。',
            '発行上限2,100万BTCは正確に2,100兆Satsに相当します。1 BTCが1,000万円を超える現在、0.00075 BTCのような長い小数表記は直感性に欠け入力ミスを招きますが、75,000 Satsと表せば日常の円金額と同様に規模を即座に把握できます。',
          ],
          table: {
            headers: ['単位名', 'BTC換算', 'Sats換算', '1 BTC＝1,400万円時', '日常の目安'],
            rows: [
              ['1 BTC（ホールコイン）', '1.00000000 BTC', '100,000,000 Sats', '約 14,000,000円', '長期資産形成の中核'],
              ['0.1 BTC', '0.10000000 BTC', '10,000,000 Sats', '約 1,400,000円', '中期リザーブ目標'],
              ['0.01 BTC', '0.01000000 BTC', '1,000,000 Sats', '約 140,000円', '最新スマホ・100万Sats'],
              ['1 mBTC（ミリビット）', '0.00100000 BTC', '100,000 Sats', '約 14,000円', '毎月の少額積立ベース'],
              ['10,000 Sats', '0.00010000 BTC', '10,000 Sats', '約 1,400円', 'ランチ1回分・コーヒー数杯'],
              ['1 Sat（最小単位）', '0.00000001 BTC', '1 Sat', '約 0.14円', 'オンチェーン台帳の整数単位'],
            ],
          },
        },
        {
          id: 'overcoming-unit-bias',
          heading: '2. 単位バイアス（Unit Bias）の心理と収益率の誤解',
          paragraphs: [
            '行動経済学における単位バイアスとは、同じ金額価値であっても小数点の断片より「丸ごと1単位」を所有したがる心理傾向を指します。暗号資産では「1 BTCは高すぎて手が出ないから、1枚50円のコインを大量に買おう」という誤解として頻発します。',
            'しかし上昇余地を決めるのは1枚あたりの名目価格ではなく時価総額（価格×流通量）とネットワークの希少性です。ビットコインに1万円投資しても1 BTC保有しても上昇率（%）は完全に同一です。基準をSatsへ切り替えることで「0.0038 BTCしか買えない」という心理的負担が「今月380,000 Sats積み上げた」という前向きな習慣へ変わります。',
          ],
          callout: {
            tone: 'tip',
            title: '単位バイアス自己点検',
            body: '10万円の株を1株持っても、1,000円の株を100株持っても10%上昇時の利益は同じ1万円です。見るべきは「枚数」ではなく時価総額と投下資本です。',
          },
        },
        {
          id: 'stacking-milestones',
          heading: '3. スタッキング・サッツ（Stacking Sats）4段階マイルストーン',
          paragraphs: [
            '少額積立を継続するコツは、いきなり1 BTCを目指すのではなく達成感のある中間目標を段階設定することです。世界人口約80億人で2,100万BTCを均等割りすると1人あたり約262,500 Satsに過ぎず、紛失分を除けばさらに希少です。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'サトシ積立（Stacking Sats）4段階ロードマップ',
            subtitle: '心理的ハードルを下げ、長期積立を習慣化するステップ設計',
            cols: 4,
            steps: [
              { badge: '第1段階・入門', title: '100,000 Sats', value: '0.001 BTC', desc: '最初の定期買付ルーティンと取引所操作に慣れる段階。少額から無理なく到達できます。' },
              { badge: '第2段階・世界平均超', title: '1,000,000 Sats', value: '0.01 BTC', desc: '世界人口あたり均等配分（約26万Sats）の約4倍。ハードウェアウォレットやUTXO管理を始める目安です。' },
              { badge: '第3段階・中期拠点', title: '10,000,000 Sats', value: '0.1 BTC', desc: 'ポートフォリオの柱となる規模。コールドウォレット保管とシードバックアップ検証が不可欠です。' },
              { badge: '第4段階・ホールコイナー', title: '100,000,000 Sats', value: '1.0 BTC', desc: '2,100万枚上限における極めて希少な持分。マルチシグ等の高度な長期保管を検討します。' },
            ],
            caption: '※目標ペースは必ず生活防衛資金を除いた余剰資金の範囲で設計してください。',
          },
        },
        {
          id: 'lightning-and-utxo-fees',
          heading: '4. ライトニングネットワークとオンチェーン手数料（sat/vB）の実務',
          paragraphs: [
            'サトシ単位が実務上不可欠なもう一つの理由は、ビットコインの送金手数料がsat/vB（仮想バイトあたりのサトシ）で決まる点にあります。標準的なオンチェーン送金は140〜220 vByte程度のため、15 sat/vBなら手数料は約2,100〜3,300 Satsになります。',
            '少額積立のたびに毎回個人ウォレットへオンチェーン出金すると極小UTXOが大量発生し、将来手数料が高騰した際に送金コストが資産価値を圧迫する「ダスト（Dust）の罠」に陥りやすくなります。取引所で100万Sats（0.01 BTC）程度までまとめてから手数料が落ち着いた時間帯に出金するのが効率的です。一方、数〜数千Satsの即時少額決済にはレイヤー2のライトニングネットワーク（ミリサトシ単位対応）が適しています。',
          ],
          callout: {
            tone: 'info',
            title: 'UTXO最適化の実践ヒント',
            body: '少額積立分は100万Sats以上など一定のロットにまとめてから、手数料相場が低いタイミング（5〜15 sat/vB）で出金すると将来の送金コストを大幅に抑えられます。',
          },
        },
      ],
      faqs: [
        {
          q: '1サトシより小さい単位はありますか？',
          a: 'ビットコインのレイヤー1（オンチェーン）では1サトシ（0.00000001 BTC）が最小単位ですが、レイヤー2のライトニングネットワーク内部では1/1,000サトシに相当するミリサトシ（mSat）単位まで決済可能です。',
        },
        {
          q: '1 BTCではなく数千円からでもビットコインを買えますか？',
          a: 'はい。国内外の主要取引所では数百円〜数千円からの少額購入に対応しており、購入金額に応じたサトシ数量が正確に付与されます。',
        },
        {
          q: '1 Sat＝1円や1 Sat＝1セントの水準とは？',
          a: '1 Sat＝1円は1 BTC＝1億円、1 Sat＝1セント（$0.01）は1 BTC＝100万ドルに相当します。こうした基準を知っておくと法定通貨との暗算が容易になります。',
        },
        {
          q: '少額購入のたびに毎回ウォレットへ出金すべきですか？',
          a: '毎回少額出金すると固定出金手数料の比率が高くなり、細かいUTXOが増えて将来の送金コストも悪化します。一定数量（例：0.01 BTC前後）まで貯めてからまとめて出金するのがバランスに優れています。',
        },
      ],
      cta: {
        title: '円・ドル・ウォンをサトシ（Sats）へ今すぐ双方向換算',
        desc: 'リアルタイム価格をもとに、毎日のコーヒー代や毎月の積立額が何Satsに相当するか即座に確認できます。',
        btnLabel: 'Sats換算ツールを開く →',
      },
      relatedCards: [
        { tag: 'ライブツール', title: 'Sats換算ツール', desc: 'KRW・USD・JPY法定通貨とSats・BTCの双方向リアルタイム換算', href: '/tools/sats/' },
        { tag: '単位・戦略', title: 'DCA積立 vs 一括投資バックテスト', desc: '調和平均の取得単価原理と変動相場での積立戦略', href: '/guides/dca-backtest-strategy/' },
        { tag: '指標・心理', title: 'キムチプレミアム解説と対応', desc: 'Upbit・Binance乖離率の算出式と90日バンド活用法', href: '/guides/kimchi-premium-guide/' },
        { tag: 'セキュリティ・実践', title: 'オンチェーン手数料・メンプール・UTXO管理', desc: 'sat/vB手数料計算式とダストUTXO防止・低混雑統合の実践', href: '/guides/bitcoin-mempool-utxo-fees/' },
      ],
    },
    zh: {
      title: '聪（Sats）单位与单位偏见 — 1 BTC = 1亿 Sats 时代的小额囤币框架',
      shortTitle: '聪（Sats）单位与小额囤币',
      description: '从 1 BTC = 1 亿 Sats 的底层协议设计，到克服单位偏见心理、10万/100万/1,000万 Sats 阶段里程碑，以及闪电网络与链上手续费（sat/vB）实战意义全面解析。',
      categoryLabel: '单位与策略',
      eyebrow: 'SatsPulse 深度指南 #02',
      heroAlt: '展示 1 枚比特币拆分为 1 亿聪（Sats）的层级结构与小额定投理念的 SatsPulse 主图',
      heroCaption: '用“聪（Sats）”而非整枚 BTC 来思考与记账，能够打破单位偏见，让长期小额囤币成为可量化的习惯。',
      summaryBullets: [
        '比特币协议支持精确到小数点后 8 位，最小链上单位 1 聪（Sat）等于 0.00000001 BTC。',
        '单位偏见（Unit Bias）让人误以为整枚 BTC 太贵，从而转向低单价但缺乏稀缺性的山寨币。',
        '建立 10 万、100 万、1,000 万 Sats 阶段里程碑，可让咖啡钱与月度定投（Stacking Sats）清晰可感。',
        '理解链上手续费（sat/vB）、UTXO 归集与闪电网络，能有效避免小额频繁提币带来的手续费损耗。',
      ],
      formula: {
        label: '核心单位换算公式',
        expr: '1 BTC = 100,000,000 Sats   |   获得 Sats = (投入金额 ÷ 1 BTC 市价) × 100,000,000',
        note: '示例：1 BTC = $92,000 时投入 $100 → 约获得 108,696 Sats（1 Sat ≈ $0.00092）',
      },
      sections: [
        {
          id: 'protocol-and-unit-hierarchy',
          heading: '1. 比特币 8 位小数设计与聪（Sats）单位层级',
          paragraphs: [
            '以比特币创始人中本聪（Satoshi Nakamoto）命名的“聪（Sat / Sats）”，是比特币链上协议支持的最小货币单位。在比特币核心代码与区块账本底层，所有余额与转账都直接以整数形式的聪来记录，而非浮点小数。',
            '2,100 万枚 BTC 总上限精确对应 2,100 万亿 Sats。当单枚 BTC 价格突破数万美元后，0.00075 BTC 这样的长小数既不直观又容易输错位数；改用 75,000 Sats 表达，就像日常法币金额一样一目了然。',
          ],
          table: {
            headers: ['单位名称', 'BTC 折算', 'Sats 折算', '按 $92,000/BTC 估值', '日常体感参照'],
            rows: [
              ['1 BTC（整币）', '1.00000000 BTC', '100,000,000 Sats', '约 $92,000', '长期核心资产储备'],
              ['0.1 BTC', '0.10000000 BTC', '10,000,000 Sats', '约 $9,200', '中期重要储蓄目标'],
              ['0.01 BTC', '0.01000000 BTC', '1,000,000 Sats', '约 $920', '旗舰手机 / 100 万聪'],
              ['1 mBTC（毫比特）', '0.00100000 BTC', '100,000 Sats', '约 $92', '月度入门定投基数'],
              ['10,000 Sats', '0.00010000 BTC', '10,000 Sats', '约 $9.20', '一顿简餐或两杯咖啡'],
              ['1 Sat（最小单位）', '0.00000001 BTC', '1 Sat', '约 $0.00092', '链上账本整数最小单位'],
            ],
          },
        },
        {
          id: 'overcoming-unit-bias',
          heading: '2. 单位偏见（Unit Bias）的心理学与低价币陷阱',
          paragraphs: [
            '行为经济学中的“单位偏见”指人们天然偏好持有完整的 1 个单位，而非高价资产的一小部分。在加密市场里，这常表现为“比特币太贵了买不起整枚，不如买几千个 0.5 美元的山寨币涨得更快”的典型误区。',
            '事实上，决定资产上涨空间的是总市值（价格 × 流通量）与货币稀缺性，而不是单枚标价。发行量 1,000 亿枚、单价 0.5 美元的代币市值已高达 500 亿美元；而无论你持有 1 BTC 还是 10 万 Sats，比特币上涨 10% 时收益率完全一致。将记账视角切换到 Sats 后，“只买了 0.0038 BTC”的挫败感会转化为“本月又积累 380,000 Sats”的正向反馈。',
          ],
          callout: {
            tone: 'tip',
            title: '单位偏见自检公式',
            body: '1 股 1,000 美元的股票和 100 股 10 美元的股票同时上涨 10%，收益都是 100 美元。决定盈亏的是投入本金与资产稀缺度，而不是持有枚数。',
          },
        },
        {
          id: 'stacking-milestones',
          heading: '3. 囤聪（Stacking Sats）四阶段里程碑路线图',
          paragraphs: [
            '要把长期定投坚持下去，与其盯着遥远的 1 BTC，不如设定清晰的阶段性目标。按全球约 80 亿人口均分 2,100 万 BTC，人均理论上限仅约 262,500 Sats；扣除永久丢失的币后，实际可流通人均份额更低。',
          ],
          diagram: {
            type: 'step-cards',
            title: '囤聪（Stacking Sats）四阶段实战里程碑',
            subtitle: '用可达成的小目标替代整币焦虑，建立长期复利定投习惯',
            cols: 4,
            steps: [
              { badge: '第1阶段 · 入门', title: '100,000 Sats', value: '0.001 BTC', desc: '建立首次定期买入习惯，熟悉交易所下单与基础安全设置。' },
              { badge: '第2阶段 · 超越人均', title: '1,000,000 Sats', value: '0.01 BTC', desc: '约为全球理论人均份额（~26万 Sats）的 4 倍，适合开始规划冷钱包与 UTXO 管理。' },
              { badge: '第3阶段 · 中期枢纽', title: '10,000,000 Sats', value: '0.1 BTC', desc: '在个人组合中形成独立资产仓位，需落实硬件钱包隔离与助记词备份演练。' },
              { badge: '第4阶段 · 整币持有', title: '100,000,000 Sats', value: '1.0 BTC', desc: '2,100 万枚总量下的极稀缺份额，建议评估多签（Multisig）与长期安全架构。' },
            ],
            caption: '※ 阶段目标应严格控制在闲置资金与个人风险承受能力之内。',
          },
        },
        {
          id: 'lightning-and-utxo-fees',
          heading: '4. 闪电网络与链上手续费（sat/vB）的实战意义',
          paragraphs: [
            '熟悉 Sats 的另一大现实价值，在于比特币链上手续费以 sat/vB（每虚拟字节消耗的聪数）计价。一笔标准 SegWit 转账约占 140~220 vByte，在 15 sat/vB 费率下矿工费约为 2,100~3,300 Sats。',
            '如果小额定投者每周买几十美元就立刻提币到链上钱包，会积累大量细碎的 UTXO。未来一旦链上拥堵、费率飙升至 100 sat/vB 以上，合并这些碎片的矿工费可能吃掉相当比例的本金（即“粉尘陷阱”）。因此，在可信平台累计到 100 万 Sats（0.01 BTC）等合理批次后再趁低费率窗口统一提币更为划算；而日常小额即时支付则可交由二层闪电网络处理，支持细至毫聪（0.001 Sat）的超低成本结算。',
          ],
          callout: {
            tone: 'info',
            title: 'UTXO 归集实用建议',
            body: '小额定期买入建议先累积至 0.01 BTC（100 万 Sats）以上，再在链上费率较低（5~15 sat/vB）的时段批量提入冷钱包，显著降低未来转账成本。',
          },
        },
      ],
      faqs: [
        {
          q: '存在比 1 聪（Sat）更小的单位吗？',
          a: '在比特币主链（Layer-1）账本上，1 聪（0.00000001 BTC）是最小单位；但在二层闪电网络内部，路由结算可精确到毫聪（mSat，即 1/1,000 聪）。',
        },
        {
          q: '不需要买满 1 BTC，只用几十美元也能买比特币吗？',
          a: '可以。主流交易所普遍支持低至 5~10 美元的小额购买，系统会按实时市价精确折算对应的聪数量计入你的账户。',
        },
        {
          q: '常说的 1 Sat = 1 韩元或 1 美分是什么意思？',
          a: '1 Sat = 1 韩元对应 1 BTC = 1 亿韩元，1 Sat = 1 美分（$0.01）对应 1 BTC = 100 万美元。记住这两个锚点可以快速心算法币与聪的换算。',
        },
        {
          q: '每次小额定投后都需要马上提币到冷钱包吗？',
          a: '过于频繁的小额提币会放大固定提现费占比，并制造大量碎 UTXO。建议累积至合适批次（如 100 万 Sats 以上）后统一提币，在安全与手续费效率间取得平衡。',
        },
      ],
      cta: {
        title: '实时双向换算法币与聪（Sats）',
        desc: '按最新行情即时测算一杯咖啡或每月定投预算能换取多少 Sats，轻松规划囤聪进度。',
        btnLabel: '打开 Sats 单位换算器 →',
      },
      relatedCards: [
        { tag: '实时工具', title: 'Sats 单位换算器', desc: 'KRW、USD、JPY 法币与 Sats、BTC 实时双向换算', href: '/tools/sats/' },
        { tag: '单位与策略', title: '比特币定投 DCA vs 单笔回测', desc: '调和平均成本原理与高波动行情下的定投策略', href: '/guides/dca-backtest-strategy/' },
        { tag: '指标与情绪', title: '泡菜溢价解析与策略', desc: 'Upbit 与 Binance 价差公式与 90 日区间应对', href: '/guides/kimchi-premium-guide/' },
        { tag: '安全与实务', title: '链上手续费、内存池与 UTXO 管理', desc: '掌握 sat/vB 费率公式、防粉尘 UTXO 与周末合并策略', href: '/guides/bitcoin-mempool-utxo-fees/' },
      ],
    },
  },
};
