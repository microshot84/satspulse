/**
 * Guide #06: Bitcoin Halving 4-Year Cycle & Supply Shock (ko / en / ja / zh)
 */
export const guide06BitcoinHalving = {
  id: '06',
  slug: 'bitcoin-halving-cycle',
  category: 'valuation',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 8,
  heroImage: '/assets/guides/guide-06-bitcoin-halving.webp',
  simulator: { id: 'sim-halving', afterSectionIndex: 1 },
  relatedTool: { href: '/#events' },
  i18n: {
    ko: {
      title: '비트코인 반감기(Halving) 4년 사이클과 공급 충격 메커니즘',
      shortTitle: '비트코인 반감기와 공급 충격',
      description: '21만 블록마다 블록 보상이 절반으로 줄어드는 비트코인 반감기 공식(R_n = 50 / 2^n)부터 1~5차 공급 축소 단계, 금·은·법정화폐 대비 연간 인플레이션율, 채굴자 매도 압력과 2028년 수수료 시장 전환까지 심층 정리합니다.',
      categoryLabel: '밸류에이션',
      eyebrow: 'SatsPulse 심층 가이드 #06',
      heroAlt: '비트코인 21만 블록 반감기 주기마다 신규 발행량이 절반으로 줄어드는 공급 충격 곡선을 시각화한 SatsPulse 반감기 가이드 대표 일러스트',
      heroCaption: '반감기는 중앙은행의 재량이 아닌 코드로 고정된 통화 정책이며, 약 4년마다 신규 비트코인 공급 속도를 정확히 절반으로 줄입니다.',
      summaryBullets: [
        '비트코인 프로토콜은 210,000블록(약 4년)마다 블록 보상을 절반으로 삭감하며(R_n = 50 ÷ 2^n), 총 발행량을 2,100만 BTC로 영구 고정합니다.',
        '2024년 4월 4차 반감기(블록 840,000) 이후 블록 보상은 3.125 BTC(일일 450 BTC), 연간 발행 인플레이션율은 약 0.83%로 금(약 1.6%)보다 낮아졌습니다.',
        '반감기 직후 즉각적인 급등보다 6~18개월에 걸쳐 누적된 공급 축소와 글로벌 거시 유동성(M2·금리)이 맞물릴 때 본격적인 추세가 형성되었습니다.',
        '2028년 5차 반감기(블록 1,050,000, 보상 1.5625 BTC) 이후에는 블록 보조금 비중이 줄어들고 온체인 거래 수수료 시장의 중요성이 커집니다.',
      ],
      formula: {
        label: '반감기 블록 보상 및 연간 발행 인플레이션 공식',
        expr: '블록 보상 R_n = 50 ÷ 2^n BTC  |  연간 인플레이션율(%) = (연간 신규 발행량 ÷ 현재 유통량) × 100',
        note: '4차 반감기(n=4): R_4 = 3.125 BTC · 일일 450 BTC · 연간 약 164,250 BTC → 유통량 ~1,996만 BTC 기준 연 0.82~0.85%',
      },
      sections: [
        {
          id: 'halving-protocol-mechanics',
          heading: '1. 반감기의 프로토콜 원리와 절대적 희소성 설계',
          paragraphs: [
            '비트코인 반감기(Halving)는 작업증명(PoW) 채굴자가 새로운 블록을 생성할 때 받는 블록 보조금(Block Subsidy)이 정확히 210,000블록마다 절반으로 줄어드는 통화 발행 규칙입니다. 비트코인 네트워크의 난이도 조정 알고리즘은 평균 블록 생성 간격을 약 10분으로 유지하므로, 210,000블록은 시간으로 환산하면 약 4년(1,458일 내외)에 해당합니다.',
            '전통 법정화폐는 경기 침체나 재정 적자가 발생하면 중앙은행이 금리 인하와 양적완화(QE)를 통해 통화 공급을 탄력적으로 늘릴 수 있습니다. 심지어 실물 금(Gold) 역시 가격이 급등하면 과거에는 채산성이 없던 심해·저품위 광산 개발이 재개되면서 공급이 일정 부분 늘어나는 공급 탄력성(Supply Elasticity)을 지닙니다.',
            '반면 비트코인은 가격이 2배, 10배 올라도 난이도 조정(2,016블록마다 재계산) 덕분에 하루 발행량과 2,100만 BTC 상한이 단 1사토시도 늘어나지 않습니다. 수요가 증가할 때 공급이 반응하지 못하는 완전 비탄력적 공급 구조가 바로 반감기 공급 충격(Supply Shock)의 이론적 토대입니다.',
          ],
          bullets: [
            '기하급수적 수렴: 210,000 × (50 + 25 + 12.5 + 6.25 + …)의 무한등비급수 합은 정확히 21,000,000 BTC에 수렴하며, 2140년경 마지막 사토시가 발행됩니다.',
            '초기 발행 집중: 전체 2,100만 BTC 중 이미 95% 이상(약 1,996만 BTC 이상)이 채굴되었으며, 남은 100여 년 동안 발행될 물량은 5% 미만에 불과합니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '1차~5차 비트코인 반감기 공급 축소 단계 (2012~2028)',
            subtitle: '210,000블록마다 절반으로 감소하는 블록 보상과 일일 신규 발행량',
            cols: 4,
            steps: [
              { badge: '1차 · 2012.11', title: '블록 210,000', value: '50 → 25 BTC', desc: '일일 발행량 7,200→3,600 BTC. 초기 얼리어답터 중심 시장에서 첫 1,000달러 돌파 사이클을 열었습니다.' },
              { badge: '2차 · 2016.07', title: '블록 420,000', value: '25 → 12.5 BTC', desc: '일일 발행량 3,600→1,800 BTC. 글로벌 개인 거래소 확장과 함께 2017년 말 약 2만 달러 정점을 기록했습니다.' },
              { badge: '3차 · 2020.05', title: '블록 630,000', value: '12.5 → 6.25 BTC', desc: '일일 발행량 1,800→900 BTC. 팬데믹 유동성 확대와 상장사 재무 편입이 맞물리며 6.9만 달러에 도달했습니다.' },
              { badge: '4~5차 · 2024~2028', title: '블록 84만 → 105만', value: '3.125 → 1.5625 BTC', desc: '일일 발행량 450 BTC에서 2028년 225 BTC로 축소. 금보다 낮은 연 0.4~0.8%대 초저인플레이션 시대에 진입합니다.' },
            ],
            caption: '※ 5차 반감기(블록 1,050,000) 예정 시점은 평균 블록 생성 속도에 따라 2028년 3~4월경으로 추정됩니다.',
          },
        },
        {
          id: 'inflation-comparison-hard-assets',
          heading: '2. 법정화폐·금·은 대비 비트코인 연간 공급 증가율 비교',
          paragraphs: [
            '자산의 장기 구매력 보존 능력을 평가할 때 핵심적으로 보는 지표가 연간 공급 증가율(발행 인플레이션율)과 스톡투플로우(Stock-to-Flow, 기존 재고 ÷ 연간 신규 공급) 비율입니다. 기존 재고 대비 신규 공급이 적을수록 희소성 방어력이 강해집니다.',
            '2024년 4월 4차 반감기 이후 비트코인의 연간 신규 발행량은 약 164,250 BTC로 줄어들면서 연간 공급 증가율이 약 0.83% 수준으로 떨어졌습니다. 이는 인류 역사상 가장 대표적인 가치저장 수단인 금의 연간 채굴 증가율(약 1.5~1.7%)을 처음으로 하회한 역사적 분기점입니다.',
            '다가오는 2028년 5차 반감기가 도래하면 블록 보상은 1.5625 BTC, 일일 신규 공급은 225 BTC로 축소되어 연간 공급 증가율이 약 0.41%까지 낮아집니다. 주요국 법정화폐 광의통화(M2)가 장기 평균 연 6~8%씩 팽창해 온 것과 대조적인 통화 희소성 격차입니다.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '주요 자산별 연간 공급 증가율(인플레이션율) 비교',
            subtitle: '낮을수록 신규 물량 희석 압력이 적은 경화(Hard Asset) 성격',
            items: [
              { label: '주요국 법정화폐 M2 (장기 평균)', value: '연 ~6.5% ~ 8.0%', badge: '탄력적 팽창', pct: 100, colorClass: 'sem-rose' },
              { label: '실물 은 (Silver)', value: '연 ~2.5% ~ 3.0%', badge: '산업·귀금속', pct: 38, colorClass: 'sem-silver' },
              { label: '실물 금 (Gold)', value: '연 ~1.6%', badge: '전통 가치저장', pct: 22, colorClass: 'sem-gold' },
              { label: '비트코인 4차 반감기 (2024~2028)', value: '연 ~0.83%', badge: '450 BTC / 일', pct: 12, colorClass: 'sem-btc' },
              { label: '비트코인 5차 반감기 (2028~2032)', value: '연 ~0.41%', badge: '225 BTC / 일', pct: 6, colorClass: 'sem-emerald' },
            ],
            caption: '※ 법정화폐 M2는 미국·유로존 등 주요 중앙은행 장기 추세 범위, 금·은은 세계금협회(WGC)·실버인스티튜트 추산 기준입니다.',
          },
        },
        {
          id: 'historical-cycles-miner-pressure',
          heading: '3. 역대 1~4차 반감기 비교와 채굴자 매도 압력 구조',
          paragraphs: [
            '반감기가 시장 수급에 영향을 미치는 직접 경로는 채굴자(Miner)의 구조적 매도 물량 감소입니다. 채굴 기업은 전기요금, 데이터센터 임차료, 차세대 ASIC 장비 상각비를 법정화폐로 지불해야 하므로 신규 채굴한 비트코인의 상당 부분을 시장에 매도하는 필연적 매도 주체(Natural Seller)입니다.',
            '반감기 직전에는 비효율적 구형 장비를 운영하는 채굴자의 수익성이 급감하면서 보유 물량을 미리 처분하는 채굴자 항복(Miner Capitulation) 구간이 단기 변동성을 유발하기도 합니다. 그러나 구조조정이 마무리되고 일일 신규 공급이 절반으로 줄어든 상태가 수개월 누적되면, 거래소 유동성 대비 매도 압력이 뚜렷하게 약화됩니다.',
            '다만 1~4차 반감기를 거치며 비트코인 시가총액이 수조 달러 규모로 커졌기 때문에, 각 사이클의 수익률 배수는 점진적으로 완만해지는 수익률 체감(Diminishing Returns) 현상이 동반되었습니다. 과거의 수십 배 상승률을 기계적으로 대입하는 오류를 피해야 합니다.',
          ],
          table: {
            headers: ['회차 (시점)', '블록 보상 변화', '일일 신규 발행', '채굴자 매도 압력 특징', '사이클 핵심 동력'],
            rows: [
              ['1차 (2012.11)', '50 → 25 BTC', '7,200 → 3,600 BTC', '초기 GPU/ASIC 전환기, 소규모 개인 채굴 중심', '초기 인지도 확산 및 글로벌 거래소 태동'],
              ['2차 (2016.07)', '25 → 12.5 BTC', '3,600 → 1,800 BTC', '전문 채굴장 등장, 반감기 전후 단기 조정 후 랠리', '개인 투자자 대중화 및 글로벌 현물 거래량 폭증'],
              ['3차 (2020.05)', '12.5 → 6.25 BTC', '1,800 → 900 BTC', '대형 상장 채굴사 부상, 보유(HODL) 전략 병행', '글로벌 양적완화(M2 급증) + 기업 재무 자산 편입'],
              ['4차 (2024.04)', '6.25 → 3.125 BTC', '900 → 450 BTC', '일일 공급 450 BTC 축소, 해시레이트 효율 경쟁 심화', '미국 현물 ETF 자금 유입 + 반감기 전 사상최고가 선반영'],
            ],
          },
          callout: {
            tone: 'info',
            title: '4차 반감기의 구조적 변화: 현물 ETF 선반영',
            body: '과거 1~3차 사이클에서는 반감기 이후에야 전고점을 돌파했지만, 2024년 4차 반감기에는 미국 현물 ETF 승인 자금이 선제 유입되며 반감기 이전에 사상 최고가를 경신했습니다. 공급 축소와 기관 수요가 결합할 때 사이클 리듬이 변형될 수 있음을 보여줍니다.',
          },
        },
        {
          id: 'halving-2028-and-macro-caution',
          heading: '4. 2028년 5차 반감기·수수료 시장 전환과 거시 유동성 주의점',
          paragraphs: [
            '2028년 예정된 5차 반감기(블록 1,050,000)에서는 블록 보상이 1.5625 BTC로 줄어들어 하루 신규 공급량이 단 225 BTC에 불과해집니다. 이 시점부터는 신규 발행량 자체가 전체 일일 현물 거래량에서 차지하는 비중이 극도로 작아지므로, 단순한 "공급 절반 축소" 내러티브보다 온체인 네트워크 보안 예산(Security Budget)과 거래 수수료 비중 변화가 중요한 장기 의제로 부상합니다.',
            '또한 반감기 4년 사이클을 절대적인 시계처럼 맹신하는 것은 위험합니다. 역대 강세장의 시기를 자세히 들여다보면 미국 연준(Fed)의 유동성 공급, 글로벌 M2 증가율 반등, 실질금리 하락 등 거시경제 유동성 사이클과 공교롭게 맞물린 구간이 많았습니다.',
            '따라서 실전 투자에서는 반감기 일정을 맹목적인 매수·매도 날짜로 삼기보다, SatsPulse의 거시 이벤트 카운트다운(CPI·FOMC·반감기)과 현물 ETF 순유입·온체인 MVRV 지표를 함께 교차 검증하며 분할 매수 및 리스크 관리 전략을 수립하는 것이 합리적입니다.',
          ],
          callout: {
            tone: 'warn',
            title: '반감기 맹신 주의: 유동성과 수요가 동반되어야 합니다',
            body: '공급이 절반으로 줄어들더라도 긴축적인 고금리·신용 경색 국면에서 글로벌 위험자산 수요 자체가 위축되면 반감기 직후 수개월간 횡보하거나 깊은 조정이 나타날 수 있습니다. 반감기는 단독 매수 신호가 아닌 장기 수급의 구조적 순풍으로 해석해야 합니다.',
          },
        },
      ],
      faqs: [
        {
          q: '비트코인 반감기는 정확히 어떤 기준으로 발생하나요?',
          a: '특정 달력 날짜가 아니라 비트코인 블록체인에 210,000개의 블록이 추가로 채굴될 때마다 자동으로 실행됩니다. 평균 블록 생성 시간이 약 10분이지만 해시레이트 증감에 따라 미세하게 빨라지거나 늦어질 수 있어 예정 날짜는 수 주 단위로 변동됩니다.',
        },
        {
          q: '반감기 직전에 매수해서 직후에 매도하는 단기 전략이 유효한가요?',
          a: '역사적으로 반감기 당일 전후 수 주간은 기대감 선반영에 따른 차익 실현과 채굴자 매도, "뉴스에 팔아라(Sell the News)" 현상으로 변동성이 크거나 횡보하는 경우가 많았습니다. 공급 축소의 누적 효과는 단기 이벤트보다 6~18개월의 중장기 구간에서 더 뚜렷하게 나타났습니다.',
        },
        {
          q: '2140년경 블록 보상이 0이 되면 채굴자들은 네트워크를 떠나지 않나요?',
          a: '채굴자의 수익은 [블록 보조금 + 블록 내 거래 수수료]로 구성됩니다. 반감기가 거듭되며 보조금은 점차 0에 수렴하지만, 비트코인 결제·정산 레이어로서의 온체인 수요와 수수료 시장이 성숙하고 비트코인 단위 가치가 높아지면 거래 수수료만으로 보안 예산을 유지하도록 설계되어 있습니다.',
        },
        {
          q: '4차·5차 반감기로 갈수록 공급 충격 효과가 약해지나요?',
          a: '신규 발행량 감소분의 절대 BTC 수량은 매 회차 절반으로 줄어듭니다(900→450→225 BTC/일). 따라서 반감기 단독으로 수십 배 폭등을 만드는 힘은 초기보다 완만해지지만, 반대로 유통 매물 대비 연간 희석률이 1% 미만으로 내려가 현물 ETF나 기관의 소규모 순매수에도 가격이 민감하게 반응하는 구조가 강화됩니다.',
        },
      ],
      cta: {
        title: '다음 비트코인 반감기와 CPI·FOMC 카운트다운을 실시간 확인하세요',
        desc: 'SatsPulse 메인 대시보드의 거시경제·반감기 이벤트 카운트다운에서 남은 블록과 일정을 실시간으로 추적할 수 있습니다.',
        btnLabel: '반감기 카운트다운 보기 →',
      },
      relatedCards: [
        { tag: '밸류에이션', title: '미국 비트코인 현물 ETF 자금 흐름', desc: '일일 신규 채굴량 450 BTC 대비 기관 수급 흡수 배수 분석', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '밸류에이션', title: '비트코인 시가총액 vs 금·빅테크', desc: '2,100만 BTC 공급 한도와 목표 시가총액별 1 BTC 가격 산출', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '지표·심리', title: '비트코인 온체인 핵심 지표 입문', desc: 'MVRV·NUPL·거래소 보유량으로 읽는 사이클 저점과 과열', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: '실시간 도구', title: 'DCA 적립식 백테스트 계산기', desc: '반감기 4년 사이클 구간별 적립식 매수 수익률 직접 검증', href: '/tools/dca/' },
      ],
    },
    en: {
      title: 'Bitcoin Halving 4-Year Cycle & Supply Shock Mechanics Explained',
      shortTitle: 'Bitcoin Halving & Supply Shock',
      description: 'Explore the Bitcoin Halving formula (R_n = 50 / 2^n), 2012–2028 issuance cuts, inflation vs. gold and fiat M2, miner sell pressure, and fee-market security.',
      categoryLabel: 'Valuation',
      eyebrow: 'SatsPulse Deep-Dive #06',
      heroAlt: 'SatsPulse illustration depicting Bitcoin 210,000-block halving supply step-downs and programmed scarcity curve',
      heroCaption: 'The Bitcoin Halving is a code-enforced monetary schedule that cuts new Bitcoin issuance exactly in half every 210,000 blocks (~4 years).',
      summaryBullets: [
        'Bitcoin slashes its block subsidy in half every 210,000 blocks (R_n = 50 ÷ 2^n), mathematically capping total supply at 21 million BTC.',
        'After the 4th halving in April 2024 (block 840,000; 3.125 BTC/block, 450 BTC/day), Bitcoin’s annual issuance rate fell to ~0.83% — lower than gold’s ~1.6%.',
        'Historically, major price expansions unfolded 6–18 months post-halving as cumulative supply contraction coincided with global liquidity cycles.',
        'By the 5th halving in 2028 (block 1,050,000, 1.5625 BTC), daily issuance drops to 225 BTC and on-chain transaction fees gain strategic weight.',
      ],
      formula: {
        label: 'Halving Subsidy & Annual Issuance Formula',
        expr: 'Block Subsidy R_n = 50 ÷ 2^n BTC  |  Annual Inflation (%) = (Annual New Supply ÷ Circulating Supply) × 100',
        note: '4th Halving (n=4): R_4 = 3.125 BTC · 450 BTC/day · ~164,250 BTC/yr → ~0.83% annual inflation on ~19.96M BTC',
      },
      sections: [
        {
          id: 'halving-protocol-mechanics',
          heading: '1. Protocol Mechanics and Perfectly Inelastic Supply',
          paragraphs: [
            'The Bitcoin Halving is a deterministic monetary rule hard-coded into consensus: every 210,000 blocks—roughly four years at Bitcoin’s 10-minute target block interval—the block subsidy paid to proof-of-work miners is cut by 50%.',
            'Central banks can expand fiat supply at will during fiscal stress, and even physical gold exhibits supply elasticity: when gold prices surge, previously unprofitable mines reopen and raise output. Bitcoin has zero supply elasticity. Even if demand multiplies tenfold, the 2,016-block difficulty adjustment keeps issuance locked to the same schedule.',
            'Because over 95% of the 21 million BTC cap has already been mined, each successive halving reinforces Bitcoin’s role as a predictable, programmatic hard asset.',
          ],
          bullets: [
            'Geometric convergence: The series 210,000 × (50 + 25 + 12.5 + …) converges precisely to 21,000,000 BTC around the year 2140.',
            'Front-loaded distribution: Less than 5% of total Bitcoin supply remains to be issued over the next century.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Bitcoin Halving Epochs 1–5 (2012–2028)',
            subtitle: 'Programmed block subsidy and daily issuance step-downs every 210,000 blocks',
            cols: 4,
            steps: [
              { badge: '1st · Nov 2012', title: 'Block 210,000', value: '50 → 25 BTC', desc: 'Daily issuance fell 7,200 → 3,600 BTC, kicking off Bitcoin’s first breakout above $1,000.' },
              { badge: '2nd · Jul 2016', title: 'Block 420,000', value: '25 → 12.5 BTC', desc: 'Daily issuance fell 3,600 → 1,800 BTC, preceding the global retail boom toward $20,000 in late 2017.' },
              { badge: '3rd · May 2020', title: 'Block 630,000', value: '12.5 → 6.25 BTC', desc: 'Daily issuance fell 1,800 → 900 BTC amid global QE and corporate treasury adoption toward $69,000.' },
              { badge: '4th–5th · 2024–2028', title: 'Block 840k → 1.05M', value: '3.125 → 1.5625 BTC', desc: 'Daily issuance drops from 450 BTC to 225 BTC in 2028, pushing annual inflation below 0.5%.' },
            ],
            caption: 'The 5th halving (block 1,050,000) is projected for spring 2028 depending on average block intervals.',
          },
        },
        {
          id: 'inflation-comparison-hard-assets',
          heading: '2. Annual Supply Growth: Bitcoin vs. Gold, Silver & Fiat M2',
          paragraphs: [
            'Comparing annual supply growth rates reveals why institutional allocators view Bitcoin through a hard-money lens. After the 4th halving in April 2024, Bitcoin’s ~0.83% annual issuance undercut physical gold (~1.6%) for the first time.',
            'Once the 5th halving arrives in 2028, Bitcoin’s ~0.41% issuance rate will be roughly a quarter of gold’s supply growth and a fraction of major fiat M2 expansion (~6.5%–8.0% long-term trend).',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'Annual Supply Growth Rate Across Monetary Assets',
            subtitle: 'Lower annual issuance means less structural dilution for long-term holders',
            items: [
              { label: 'Major Fiat M2 (Long-Term Avg)', value: '~6.5% – 8.0% / yr', badge: 'Elastic Supply', pct: 100, colorClass: 'sem-rose' },
              { label: 'Physical Silver', value: '~2.5% – 3.0% / yr', badge: 'Industrial + Precious', pct: 38, colorClass: 'sem-silver' },
              { label: 'Physical Gold', value: '~1.6% / yr', badge: 'Legacy Store of Value', pct: 22, colorClass: 'sem-gold' },
              { label: 'Bitcoin 4th Epoch (2024–2028)', value: '~0.83% / yr', badge: '450 BTC / day', pct: 12, colorClass: 'sem-btc' },
              { label: 'Bitcoin 5th Epoch (2028–2032)', value: '~0.41% / yr', badge: '225 BTC / day', pct: 6, colorClass: 'sem-emerald' },
            ],
            caption: 'Approximate long-term ranges based on central bank M2 trends, World Gold Council, and Bitcoin consensus issuance.',
          },
        },
        {
          id: 'historical-cycles-miner-pressure',
          heading: '3. Historical Halvings and Structural Miner Sell Pressure',
          paragraphs: [
            'Miners are natural sellers because electricity, hosting, and ASIC capex are denominated in fiat. Cutting daily issuance in half directly shrinks the forced structural sell flow hitting spot exchanges every single day.',
            'Before and immediately after a halving, inefficient miners often capitulate and liquidate reserves, creating short-term chop. Over subsequent quarters, however, the thinner structural sell flow meets steady or rising demand, while diminishing percentage multiples reflect Bitcoin’s much larger market cap.',
          ],
          table: {
            headers: ['Epoch (Date)', 'Subsidy Cut', 'Daily Issuance', 'Miner Flow Dynamics', 'Primary Cycle Catalyst'],
            rows: [
              ['1st (Nov 2012)', '50 → 25 BTC', '7,200 → 3,600 BTC', 'GPU-to-ASIC shift, hobbyist miners', 'Early awareness and first global exchanges'],
              ['2nd (Jul 2016)', '25 → 12.5 BTC', '3,600 → 1,800 BTC', 'Industrial farms emerge; brief post-halving dip', 'Global retail onboarding and exchange expansion'],
              ['3rd (May 2020)', '12.5 → 6.25 BTC', '1,800 → 900 BTC', 'Publicly traded miners adopt treasury HODL', 'Pandemic QE liquidity + corporate balance sheets'],
              ['4th (Apr 2024)', '6.25 → 3.125 BTC', '900 → 450 BTC', '450 BTC/day cap; efficiency & energy competition', 'US Spot Bitcoin ETF inflows front-running prior ATH'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'Structural Shift in the 4th Cycle: Spot Bitcoin ETF Front-Running',
            body: 'Unlike the first three cycles, Bitcoin broke its previous all-time high before the 2024 halving due to US Spot Bitcoin ETF inflows—showing how institutional demand interacts with programmed supply cuts.',
          },
        },
        {
          id: 'halving-2028-and-macro-caution',
          heading: '4. The 2028 Transition to Fee Markets and Macro Liquidity Caution',
          paragraphs: [
            'From the 2028 halving onward (225 BTC/day), newly mined supply represents a tiny fraction of daily spot turnover. Long-term network security increasingly relies on a healthy on-chain fee market alongside higher BTC purchasing power.',
            'Crucially, the halving is not a standalone clock that ensures immediate upside. Past bull phases coincided with expanding global M2 liquidity and easing rates. Pair halving milestones with CPI/FOMC macro calendars, Spot Bitcoin ETF net flows, and on-chain MVRV valuations.',
          ],
          callout: {
            tone: 'warn',
            title: 'Do Not Treat the Halving as a Standalone Timing Signal',
            body: 'Even after supply halves, tight monetary policy or credit stress can keep Bitcoin range-bound for months. View the halving as a multi-year structural tailwind rather than an automatic short-term trigger.',
          },
        },
      ],
      faqs: [
        {
          q: 'Is the Bitcoin Halving triggered by a calendar date or block height?',
          a: 'It is triggered strictly by block height—every 210,000 blocks. Because actual block intervals fluctuate slightly around the 10-minute target as hash rate changes, the exact calendar date shifts by days or weeks until the target block nears.',
        },
        {
          q: 'Does Bitcoin always rally immediately on halving day?',
          a: 'No. The weeks surrounding the halving often bring choppy consolidation or "sell the news" pullbacks as speculative leverage resets. Historically, the cumulative supply effect became most visible 6 to 18 months afterward.',
        },
        {
          q: 'How will Bitcoin stay secure when block subsidies approach zero around 2140?',
          a: 'Miner revenue equals block subsidy plus transaction fees. As subsidies taper over the coming century, settlement demand on Bitcoin’s base layer and higher BTC value are designed to transition security funding toward transaction fees.',
        },
        {
          q: 'Do halvings become less impactful over time?',
          a: 'In raw BTC terms, each reduction is half as large (900 → 450 → 225 BTC/day), contributing to more mature cycle multiples. However, sub-1% annual dilution means even moderate institutional Spot Bitcoin ETF demand absorbs multiples of new supply.',
        },
      ],
      cta: {
        title: 'Track the Next Bitcoin Halving, CPI & FOMC Countdowns Live',
        desc: 'Monitor remaining blocks and upcoming macro catalysts in real time on the SatsPulse dashboard.',
        btnLabel: 'Open Halving Countdown →',
      },
      relatedCards: [
        { tag: 'Valuation', title: 'US Spot Bitcoin ETF Flows Guide', desc: 'Comparing daily ETF net inflows against the 450 BTC daily mining rate', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: 'Valuation', title: 'Bitcoin Market Cap vs. Gold & Big Tech', desc: 'Target price math across the 21M BTC supply cap', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: 'Indicators', title: 'Bitcoin On-Chain Metrics Intro', desc: 'Reading cycle bottoms and peaks with MVRV, NUPL, and exchange reserves', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: 'Live Tool', title: 'DCA Backtest Simulator', desc: 'Simulate recurring Dollar-Cost Averaging (DCA) across 4-year halving cycles', href: '/tools/dca/' },
      ],
    },
    ja: {
      title: 'ビットコイン半減期の4年サイクルと供給ショックの仕組み',
      shortTitle: 'ビットコイン半減期と供給ショック',
      description: '21万ブロックごとに報酬が半減する計算式(R_n = 50 / 2^n)から1〜5次半減期の供給推移、金・銀・法定通貨M2とのインフレ率比較、マイナー売り圧力の変化と2028年の手数料市場移行まで体系的に解説します。',
      categoryLabel: 'バリュエーション',
      eyebrow: 'SatsPulse 深掘りガイド #06',
      heroAlt: 'ビットコインの21万ブロックごとの半減期とプログラムされた希少性曲線を表現したSatsPulse半減期ガイド代表イラスト',
      heroCaption: '半減期は中央銀行の裁量ではなくコードで固定された金融政策であり、約4年ごとに新規供給量を厳密に半減させます。',
      summaryBullets: [
        '210,000ブロック（約4年）ごとにブロック報酬が半減し（R_n = 50 ÷ 2^n）、総発行上限は2,100万BTCに永久固定されています。',
        '2024年4月の第4次半減期（ブロック840,000）以降、報酬は3.125 BTC（日次450 BTC）、年率インフレ率は約0.83%となり、金（約1.6%）を下回りました。',
        '過去サイクルでは半減期直後の急騰よりも、6〜18カ月かけて累積する供給縮小とマクロ流動性（M2・金利）の連動が上昇トレンドを形成しました。',
        '2028年の第5次半減期（ブロック1,050,000、報酬1.5625 BTC）以降は新規発行の比率がさらに低下し、オンチェーン手数料市場の重要性が高まります。',
      ],
      formula: {
        label: '半減期ブロック報酬・年間インフレ率公式',
        expr: 'ブロック報酬 R_n = 50 ÷ 2^n BTC  |  年間インフレ率(%) = (年間新規発行量 ÷ 現在流通量) × 100',
        note: '第4次半減期(n=4): 3.125 BTC · 日次450 BTC · 年間約164,250 BTC → 流通量約1,996万BTC基準で年約0.83%',
      },
      sections: [
        {
          id: 'halving-protocol-mechanics',
          heading: '1. 半減期のプロトコル設計と完全非弾力的な供給構造',
          paragraphs: [
            'ビットコイン半減期（Bitcoin Halving）は、プルーフ・オブ・ワーク（PoW）マイナーが新ブロック生成時に受け取るブロック報酬が210,000ブロックごとに厳密に半分になるルールです。平均ブロック間隔が約10分に調整されるため、約4年周期で発生します。',
            '法定通貨は中央銀行が景気対策として供給を拡大でき、実物の金であっても価格上昇時には採掘コストの高い鉱山が稼働して供給が増える「供給弾力性」を持ちます。一方、ビットコインは価格が何倍になっても難易度調整により発行ペースが変わらない完全非弾力的な供給構造を持っています。',
          ],
          bullets: [
            '等比級数の収束：210,000 × (50 + 25 + 12.5 + …) の総和は2,100万BTCに収束し、2140年頃に最後の発行が完了します。',
            '既に95%以上が採掘済みであり、今後100年以上にわたって新規供給される残量は5%未満です。',
          ],
          diagram: {
            type: 'step-cards',
            title: '第1次〜第5次ビットコイン半減期の供給縮小ステップ (2012〜2028)',
            subtitle: '210,000ブロックごとに半減するブロック報酬と日次新規発行量',
            cols: 4,
            steps: [
              { badge: '第1次 · 2012.11', title: 'ブロック 210,000', value: '50 → 25 BTC', desc: '日次発行7,200→3,600 BTC。初期市場で初の1,000ドル突破サイクルを牽引しました。' },
              { badge: '第2次 · 2016.07', title: 'ブロック 420,000', value: '25 → 12.5 BTC', desc: '日次発行3,600→1,800 BTC。個人取引所の拡大とともに2017年末の約2万ドル高値を形成しました。' },
              { badge: '第3次 · 2020.05', title: 'ブロック 630,000', value: '12.5 → 6.25 BTC', desc: '日次発行1,800→900 BTC。大規模金融緩和と企業財務採用が重なり6.9万ドルに到達しました。' },
              { badge: '第4〜5次 · 2024〜2028', title: 'ブロック 84万 → 105万', value: '3.125 → 1.5625 BTC', desc: '日次450 BTCから2028年には225 BTCへ縮小。年率0.4〜0.8%台の超低インフレ期に入ります。' },
            ],
            caption: '※第5次半減期（ブロック1,050,000）は平均ブロック速度により2028年春頃と予測されます。',
          },
        },
        {
          id: 'inflation-comparison-hard-assets',
          heading: '2. 法定通貨M2・金・銀との年間供給増加率比較',
          paragraphs: [
            '長期の価値保存資産を評価する際、既存在庫に対する年間新規供給の割合（インフレ率）が重要です。2024年の第4次半減期によりビットコインの年率供給増加率は約0.83%となり、歴史上初めて金（約1.6%）を下回りました。',
            '2028年の第5次半減期では約0.41%まで低下し、長期平均で年6〜8%拡大してきた主要法定通貨M2との希少性コントラストが一層鮮明になります。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '主要資産別の年間供給増加率（インフレ率）比較',
            subtitle: '数値が低いほど新規供給による希薄化圧力が小さいハードアセット特性',
            items: [
              { label: '主要法定通貨 M2（長期平均）', value: '年 ~6.5% ~ 8.0%', badge: '弾力的拡大', pct: 100, colorClass: 'sem-rose' },
              { label: '実物 銀 (Silver)', value: '年 ~2.5% ~ 3.0%', badge: '産業・貴金属', pct: 38, colorClass: 'sem-silver' },
              { label: '実物 金 (Gold)', value: '年 ~1.6%', badge: '伝統的価値保存', pct: 22, colorClass: 'sem-gold' },
              { label: 'BTC 第4次半減期 (2024〜2028)', value: '年 ~0.83%', badge: '450 BTC / 日', pct: 12, colorClass: 'sem-btc' },
              { label: 'BTC 第5次半減期 (2028〜2032)', value: '年 ~0.41%', badge: '225 BTC / 日', pct: 6, colorClass: 'sem-emerald' },
            ],
            caption: '※各国中央銀行M2長期推移、World Gold Council、ビットコイン発行スケジュールに基づく概算値です。',
          },
        },
        {
          id: 'historical-cycles-miner-pressure',
          heading: '3. 歴代半減期サイクル比較とマイナー売り圧力の変化',
          paragraphs: [
            'マイナーは電力料金や設備費を法定通貨で支払うため、採掘したBTCの一部を継続的に市場売却する構造的な売り手です。半減期はこの強制売却フローを直接半分に削り落とします。',
            'ただし時価総額が拡大するにつれ、サイクルごとの上昇倍率は緩やかになる逓減傾向（Diminishing Returns）が見られます。過去の極端な倍率をそのまま当てはめない冷静な視点が必要です。',
          ],
          table: {
            headers: ['回次 (時期)', '報酬変化', '日次新規供給', 'マイナー需給の特徴', '主な上昇ドライバー'],
            rows: [
              ['第1次 (2012.11)', '50 → 25 BTC', '7,200 → 3,600 BTC', 'GPUからASICへの移行期', '初期認知拡大と取引所黎明期'],
              ['第2次 (2016.07)', '25 → 12.5 BTC', '3,600 → 1,800 BTC', '専門マイニングファーム台頭', '世界的な個人投資家参入'],
              ['第3次 (2020.05)', '12.5 → 6.25 BTC', '1,800 → 900 BTC', '上場マイナーの保有戦略拡大', '大規模金融緩和と企業財務組み入れ'],
              ['第4次 (2024.04)', '6.25 → 3.125 BTC', '900 → 450 BTC', '電力効率競争の激化', '米国現物ビットコインETF資金流入による高値先行更新'],
            ],
          },
          callout: {
            tone: 'info',
            title: '第4次半減期の構造変化：現物ビットコインETFによる先行織り込み',
            body: '第1〜3次では半減期後に過去最高値を更新しましたが、2024年は米国現物ビットコインETFの資金流入により半減期前に最高値を突破しました。供給縮小と機関需要の掛け合わせがサイクルのリズムを変化させています。',
          },
        },
        {
          id: 'halving-2028-and-macro-caution',
          heading: '4. 2028年第5次半減期とマクロ流動性との併用解釈',
          paragraphs: [
            '2028年の第5次半減期で日次発行が225 BTCまで縮小すると、ネットワークのセキュリティ予算はブロック補助金からオンチェーン取引手数料へと徐々に軸足を移していきます。',
            'また半減期は単独の売買シグナルではなく、米FRBの金融政策やグローバルM2流動性、現物ビットコインETF純流入、MVRVなどのオンチェーン指標と組み合わせて解釈することが重要です。',
          ],
          callout: {
            tone: 'warn',
            title: '半減期単独の過信に注意',
            body: '高金利や信用収縮でリスク資産全般の需要が細る局面では、半減期後であっても数カ月間の停滞や調整が起こり得ます。半減期は長期の構造的追い風として捉えてください。',
          },
        },
      ],
      faqs: [
        {
          q: '半減期は日付で決まりますか、それともブロック数ですか？',
          a: '厳密に210,000ブロックごとに自動実行されます。ハッシュレートの増減によってブロック生成間隔がわずかに変動するため、カレンダー上の予定日は直前まで数日〜数週間前後します。',
        },
        {
          q: '半減期当日に価格が急騰するケースが多いですか？',
          a: 'むしろ直前までの期待織り込みにより、当日は材料出尽くし（Sell the News）や調整が起きやすい傾向があります。供給縮小の累積効果は6〜18カ月の中長期で現れやすいのが特徴です。',
        },
        {
          q: '将来ブロック報酬がゼロになってもネットワークは維持されますか？',
          a: 'マイナー報酬は「ブロック補助金＋取引手数料」で構成されます。補助金が逓減するにつれ、決済レイヤーとしての手数料需要とBTC単価の上昇によってセキュリティ予算を支える設計です。',
        },
        {
          q: '回数を重ねるほど半減期の影響力は薄れますか？',
          a: '減少するBTC数量自体は毎回半分になりますが、年率希薄化が1%未満まで低下することで、現物ビットコインETFなどの機関フローが新規供給の何倍も吸収しやすい需給構造が強まります。',
        },
      ],
      cta: {
        title: '次回半減期とCPI・FOMCカウントダウンをリアルタイム確認',
        desc: 'SatsPulseメインダッシュボードで残りブロックと主要マクロイベント日程をリアルタイム追跡できます。',
        btnLabel: '半減期カウントダウンを見る →',
      },
      relatedCards: [
        { tag: 'バリュエーション', title: '米国現物ビットコインETF資金フロー', desc: '日次新規採掘量450 BTCに対する機関需給の吸収倍率を解説', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: 'バリュエーション', title: 'ビットコイン時価総額 vs 金・ビッグテック', desc: '2,100万BTC上限に基づく目標価格シミュレーション', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '指標・心理', title: 'ビットコイン・オンチェーン指標入門', desc: 'MVRV・NUPL・取引所残高で読む底値と過熱圏', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: 'ライブツール', title: 'ドルコスト平均法 (DCA) バックテスト', desc: '4年サイクルを通じたDCAリターンを過去データで検証', href: '/tools/dca/' },
      ],
    },
    zh: {
      title: '比特币减半(Halving)四年周期与供应冲击机制深度解析',
      shortTitle: '比特币减半与供应冲击',
      description: '从每21万区块奖励减半公式(R_n = 50 / 2^n)出发，系统梳理第1至第5次减半供应缩减、对比黄金白银与法币M2的年化通胀率、矿工抛压结构以及2028年向手续费市场过渡的长期逻辑。',
      categoryLabel: '估值分析',
      eyebrow: 'SatsPulse 深度指南 #06',
      heroAlt: '展示比特币每21万区块减半周期与程序化稀缺供应曲线的 SatsPulse 减半指南主插画',
      heroCaption: '减半并非央行酌情决定，而是写入共识代码的货币政策，约每四年将新增比特币供应速度精确减半。',
      summaryBullets: [
        '比特币协议每 210,000 个区块（约 4 年）将区块补贴减半（R_n = 50 ÷ 2^n），并将总供应量永久锁定在 2,100 万枚 BTC。',
        '2024 年 4 月第 4 次减半（区块 840,000）后，区块奖励降至 3.125 BTC（日产 450 BTC），年化发行通胀率约 0.83%，首次低于黄金（约 1.6%）。',
        '历史上主升浪往往并非发生在减半当日，而是在 6–18 个月内随着供应缩减累积并与全球流动性（M2、利率）共振时展开。',
        '2028 年第 5 次减半（区块 1,050,000，奖励 1.5625 BTC）后日产仅 225 BTC，链上交易手续费在安全预算中的权重将持续上升。',
      ],
      formula: {
        label: '减半区块奖励与年化发行通胀公式',
        expr: '区块奖励 R_n = 50 ÷ 2^n BTC  |  年化通胀率(%) = (年度新增发行量 ÷ 当前流通量) × 100',
        note: '第4次减半(n=4): 3.125 BTC · 日产 450 BTC · 年产约 164,250 BTC → 按约 1,996 万 BTC 流通量计年通胀约 0.83%',
      },
      sections: [
        {
          id: 'halving-protocol-mechanics',
          heading: '1. 减半协议原理与完全无弹性供应结构',
          paragraphs: [
            '比特币减半（Halving）是指工作量证明（PoW）矿工每挖出 210,000 个区块后，所获得的区块补贴自动削减 50% 的共识规则。由于难度调整算法将平均出块时间锚定在约 10 分钟，210,000 个区块大约对应四年。',
            '法定货币可在财政或经济压力下由央行增发，即便是实物黄金也存在供应弹性——金价暴涨时会刺激高成本矿山复产。比特币则完全无供应弹性：无论价格上涨多少倍，每 2,016 个区块的难度调整都会将发行速度锁死在既定轨道上。',
          ],
          bullets: [
            '几何级数收敛：210,000 × (50 + 25 + 12.5 + …) 的总和精确收敛于 21,000,000 BTC，预计 2140 年左右挖出最后一聪。',
            '超 95% 的比特币已被开采，未来一百多年新增供应占比不足 5%。',
          ],
          diagram: {
            type: 'step-cards',
            title: '第 1 至第 5 次比特币减半供应缩减阶段 (2012–2028)',
            subtitle: '每 210,000 个区块减半的区块奖励与日均新增发行量',
            cols: 4,
            steps: [
              { badge: '第1次 · 2012.11', title: '区块 210,000', value: '50 → 25 BTC', desc: '日产由 7,200 降至 3,600 BTC，开启首次突破 1,000 美元的早期牛市周期。' },
              { badge: '第2次 · 2016.07', title: '区块 420,000', value: '25 → 12.5 BTC', desc: '日产降至 1,800 BTC，伴随全球散户交易所普及在 2017 年底触及约 2 万美元。' },
              { badge: '第3次 · 2020.05', title: '区块 630,000', value: '12.5 → 6.25 BTC', desc: '日产降至 900 BTC，叠加全球量化宽松与上市公司资产负债表配置升至 6.9 万美元。' },
              { badge: '第4–5次 · 2024–2028', title: '区块 84万 → 105万', value: '3.125 → 1.5625 BTC', desc: '日产由 450 BTC 在 2028 年进一步降至 225 BTC，迈入低于 0.5% 的超低通胀时代。' },
            ],
            caption: '※ 第 5 次减半（区块 1,050,000）预计于 2028 年春季触发，具体日期取决于实际平均出块速度。',
          },
        },
        {
          id: 'inflation-comparison-hard-assets',
          heading: '2. 比特币与黄金、白银及法币 M2 的年化供应增速对比',
          paragraphs: [
            '衡量价值存储资产的稀缺防御力，核心指标是年度新增供应占既有存量的比例。2024 年第 4 次减半后，比特币约 0.83% 的年化发行率首次低于实物黄金（约 1.6%）。',
            '到 2028 年第 5 次减半时，比特币年化供应增速将降至约 0.41%，仅为黄金的四分之一，更远低于主要法币 M2 长期年均 6.5%–8.0% 的扩张速度。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '主要资产年化供应增速（通胀率）对比',
            subtitle: '数值越低，长期持有者面临的新增筹码稀释压力越小',
            items: [
              { label: '主要法币 M2（长期均值）', value: '年 ~6.5% – 8.0%', badge: '弹性扩张', pct: 100, colorClass: 'sem-rose' },
              { label: '实物白银 (Silver)', value: '年 ~2.5% – 3.0%', badge: '工业+贵金属', pct: 38, colorClass: 'sem-silver' },
              { label: '实物黄金 (Gold)', value: '年 ~1.6%', badge: '传统储值', pct: 22, colorClass: 'sem-gold' },
              { label: 'BTC 第4次减半期 (2024–2028)', value: '年 ~0.83%', badge: '450 BTC / 日', pct: 12, colorClass: 'sem-btc' },
              { label: 'BTC 第5次减半期 (2028–2032)', value: '年 ~0.41%', badge: '225 BTC / 日', pct: 6, colorClass: 'sem-emerald' },
            ],
            caption: '※ 参考主要央行 M2 长期趋势、世界黄金协会（WGC）及比特币共识发行曲线估算。',
          },
        },
        {
          id: 'historical-cycles-miner-pressure',
          heading: '3. 历次减半周期对比与矿工结构性抛压',
          paragraphs: [
            '矿工需要用法币支付电费、托管费与矿机折旧，因此是现货市场的天然结构性卖方。减半将每日被迫流向市场的新增挖矿抛压直接砍半。',
            '但随着比特币总市值迈入数万亿美元级别，每轮周期的涨幅倍数呈边际递减趋势（Diminishing Returns），切忌简单套用早期数十倍涨幅预期。',
          ],
          table: {
            headers: ['轮次 (时间)', '奖励变化', '日均新增', '矿工抛压特征', '周期核心驱动'],
            rows: [
              ['第1次 (2012.11)', '50 → 25 BTC', '7,200 → 3,600 BTC', 'GPU 向 ASIC 过渡，极客矿工为主', '早期认知扩散与交易所起步'],
              ['第2次 (2016.07)', '25 → 12.5 BTC', '3,600 → 1,800 BTC', '专业矿场兴起，减半前后短暂回踩', '全球散户入场与现货交易量爆发'],
              ['第3次 (2020.05)', '12.5 → 6.25 BTC', '1,800 → 900 BTC', '上市矿企崛起并采用囤币策略', '全球放水（M2激增）+ 企业财库配置'],
              ['第4次 (2024.04)', '6.25 → 3.125 BTC', '900 → 450 BTC', '450 BTC 上限下拼能效与低价电力', '美国比特币现货ETF 资金抢跑并提前破前高'],
            ],
          },
          callout: {
            tone: 'info',
            title: '第 4 次减半的结构变化：比特币现货ETF 提前兑现前高',
            body: '前三次周期均在减半后才突破历史前高，但 2024 年美国比特币现货ETF 资金提前涌入，使比特币在减半前就创出新高，说明机构需求正在重塑传统周期节奏。',
          },
        },
        {
          id: 'halving-2028-and-macro-caution',
          heading: '4. 2028 年第 5 次减半、手续费过渡与宏观流动性警示',
          paragraphs: [
            '2028 年第 5 次减半后日产仅 225 BTC，网络长期安全预算将逐步从区块补贴过渡至链上手续费市场。',
            '更重要的是，切勿将减半当作孤立的择时信号。历史牛市均伴随宏观流动性改善，应结合 CPI/FOMC 日历、比特币现货ETF 净流入与 MVRV 估值进行综合判断。',
          ],
          callout: {
            tone: 'warn',
            title: '警惕唯减半论：仍需需求与宏观流动性配合',
            body: '即便供应减半，若处于高利率紧缩或信用收缩期，市场仍可能横盘或回调数月。应将减半视为中长期结构性顺风，而非短期必然上涨的承诺。',
          },
        },
      ],
      faqs: [
        {
          q: '比特币减半是按日历日期还是按区块高度触发？',
          a: '严格按区块高度每 210,000 个区块自动触发。由于算力变化会使平均出块时间在 10 分钟上下小幅波动，日历预计日期会随出块速度动态微调。',
        },
        {
          q: '减半当天买入或卖出是否有效？',
          a: '历史上减半前后数周常因预期提前消化而出现“买预期卖事实”的震荡回撤。供应缩减的累积效应通常在减半后 6 至 18 个月才更明显地体现在价格趋势中。',
        },
        {
          q: '2140 年区块补贴归零后，矿工还会继续维护网络吗？',
          a: '矿工收入由区块补贴与链上交易手续费共同组成。随着补贴递减，比特币作为全球结算层的手续费需求及单枚价值提升，将逐步接棒承担网络安全预算。',
        },
        {
          q: '随着减半次数增加，供应冲击会越来越弱吗？',
          a: '按绝对枚数看，每次削减量减半（900→450→225 BTC/日），确实使涨幅倍数更趋成熟；但年化稀释率降至 1% 以下后，比特币现货ETF 等机构净买入更容易形成数倍于新增产出的供需缺口。',
        },
      ],
      cta: {
        title: '实时追踪下一次比特币减半与 CPI · FOMC 倒计时',
        desc: '在 SatsPulse 首页宏观事件倒计时面板中实时查看剩余区块与关键宏观日程。',
        btnLabel: '查看减半倒计时 →',
      },
      relatedCards: [
        { tag: '估值分析', title: '美国比特币现货ETF 资金流向', desc: '对比日均 450 BTC 产出与机构净流入吸收倍数', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '估值分析', title: '比特币市值对比黄金与科技巨头', desc: '基于 2,100 万枚供应上限测算目标单价', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '指标与情绪', title: '比特币链上核心指标入门', desc: '用 MVRV、NUPL 与交易所余额判读周期底部与过热', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: '实时工具', title: '定投 (DCA) 回测计算器', desc: '验证穿越四年减半周期的定投 (DCA) 收益表现', href: '/tools/dca/' },
      ],
    },
  },
};
