/**
 * Guide #10: Bitcoin On-Chain Core Metrics (MVRV · NUPL · Exchange Reserve) Intro (ko / en / ja / zh)
 */
export const guide10OnchainMetrics = {
  id: '10',
  slug: 'bitcoin-onchain-metrics-intro',
  category: 'indicator',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 8,
  heroImage: '/assets/guides/guide-10-onchain-metrics.webp',
  simulator: { id: 'sim-onchain-mvrv', afterSectionIndex: 1 },
  relatedTool: { href: '/tools/dca/' },
  i18n: {
    ko: {
      title: '비트코인 온체인 핵심 지표(MVRV · NUPL · 거래소 보유량) 실전 입문',
      shortTitle: '비트코인 온체인 핵심 지표 입문',
      description: '실현 시가총액(Realized Cap) 원리를 바탕으로 MVRV·NUPL·거래소 보유량 3대 온체인 지표의 공식, 구간별 밸류에이션 게이지, 조합 판독법, 현물 ETF 수탁 지갑 오독 방지법과 장기 분할 매수·익절 체크리스트까지 정리합니다.',
      categoryLabel: '지표·심리',
      eyebrow: 'SatsPulse 심층 가이드 #10',
      heroAlt: '비트코인 블록체인 원장 데이터에서 MVRV·NUPL 밸류에이션과 거래소 보유량 흐름을 시각화한 SatsPulse 온체인 지표 대표 일러스트',
      heroCaption: '온체인 데이터는 모든 비트코인 UTXO의 마지막 이동 가격과 지갑 흐름을 투명하게 기록해 시장 전체의 평균 매수 단가와 심리 위치를 드러냅니다.',
      summaryBullets: [
        '실현 시가총액(Realized Cap)은 모든 비트코인을 현재 시세가 아닌 "마지막으로 온체인 이동한 시점의 가격"으로 합산한 전체 네트워크의 평균 취득 원가입니다.',
        'MVRV(시가총액 ÷ 실현 시총)가 1.0 미만이면 네트워크 전체가 평균 손실 상태인 역사적 저평가 구간, 3.0~3.5 이상이면 과열·차익 실현 경계 구간으로 해석합니다.',
        'NUPL은 전체 시장의 미실현 순손익 비율을 -1~+1 범위로 정규화해 항복(Capitulation)부터 환희(Euphoria)까지의 심리 사이클을 보여줍니다.',
        '거래소 보유량 감소는 장기 보관 유출 신호이지만, 현물 ETF 수탁 지갑(Coinbase Custody 등) 내부 이동이나 거래소 지갑 재정비를 오독하지 않도록 주의해야 합니다.',
      ],
      formula: {
        label: 'MVRV · NUPL 핵심 온체인 공식',
        expr: 'MVRV = 시가총액 ÷ 실현 시가총액  |  NUPL = (시가총액 − 실현 시가총액) ÷ 시가총액',
        note: '수학적 관계: NUPL = 1 − (1 ÷ MVRV)  ·  예: MVRV = 2.0 → NUPL = +0.50 (시장 평균 100% 평가이익 상태)',
      },
      sections: [
        {
          id: 'realized-cap-and-mvrv',
          heading: '1. 실현 시가총액(Realized Cap)과 MVRV 밸류에이션 게이지',
          paragraphs: [
            '전통 주식시장에서는 기업의 순자산(PBR)이나 주당순이익(PER)으로 저평가·고평가 여부를 가늠하지만, 현금흐름이 없는 비트코인에는 이러한 재무제표 지표가 존재하지 않습니다. 대신 비트코인에는 전 세계 모든 참여자가 실시간으로 감사할 수 있는 공개 원장(UTXO 세트)이 존재하며, 여기서 탄생한 가장 강력한 밸류에이션 기초 개념이 바로 실현 시가총액(Realized Cap)입니다.',
            '일반 시가총액(Market Cap)이 [현재 가격 × 전체 유통량]이라면, 실현 시가총액은 각각의 코인(UTXO)이 블록체인 위에서 마지막으로 이동(매매·이체)했을 당시의 가격을 모두 더한 값입니다. 쉽게 말해 "지금 비트코인을 보유한 전 세계 투자자들이 평균적으로 얼마에 샀는가"를 추정하는 거대한 집단 원가 장부입니다.',
            '이 시가총액을 실현 시가총액으로 나눈 값이 MVRV(Market Value to Realized Value)입니다. MVRV가 1.0 아래로 내려가면 현재 시세가 시장 전체 평균 취득 원가보다 낮다는 뜻으로, 역사적으로 장기 분할 매수의 가장 강력한 저평가 영역을 형성해 왔습니다.',
          ],
          diagram: {
            type: 'gauge-zones',
            title: 'MVRV 밸류에이션 구간별 사이클 게이지 (정규화 0~100 기준)',
            subtitle: '1.0 미만 역사적 저평가(항복)부터 3.5+ 과열(차익 실현)까지의 밸류에이션 스펙트럼',
            value: 52,
            valueLabel: '중립 확장 구간 예시 (MVRV ~2.0)',
            zones: [
              { range: 'MVRV < 1.0', title: '역사적 저평가 · 항복 구간', desc: '시장 전체가 평균 손실 상태. 장기 분할 적립(DCA) 비중을 늘리기 가장 유리한 바닥권입니다.', tone: 'green' },
              { range: '1.0 ~ 2.0', title: '건전한 회복 · 초기 확장', desc: '실현 원가를 회복하고 추세가 형성되는 구간. 정기 적립식 매수를 안정적으로 유지합니다.', tone: 'blue' },
              { range: '2.0 ~ 3.0', title: '강세장 가속 · 이익 확대', desc: '장기 보유자 평가이익이 커지며 일부 차익 실현 물량이 출회되기 시작하는 구간입니다.', tone: 'orange' },
              { range: 'MVRV 3.0+', title: '극단적 과열 · 분할 익절 경계', desc: '네트워크 평균 수익률이 과도하게 누적된 구간. 신규 추격 매수를 중단하고 분할 익절을 검토합니다.', tone: 'red' },
            ],
            caption: '※ 시장이 성숙해짐에 따라 역대 고점의 MVRV 피크는 점진적으로 완만해지는 경향(2017년 ~4.7 → 2021년 ~3.9 → 이후 3.0~3.5대 경계)을 보입니다.',
          },
        },
        {
          id: 'three-metrics-combination',
          heading: '2. MVRV · NUPL · 거래소 보유량 3대 온체인 지표 조합 판독법',
          paragraphs: [
            '단일 온체인 지표는 일시적인 거래소 지갑 개편이나 대형 수탁 이동에 의해 왜곡될 수 있으므로, 밸류에이션(MVRV), 미실현 심리(NUPL), 현물 매도 대기 물량(거래소 보유량) 세 가지를 입체적으로 교차 판독해야 신뢰도가 높아집니다.',
            '특히 NUPL(Net Unrealized Profit/Loss)은 MVRV를 -1~+1(또는 %) 구간으로 변환한 지표로, 0 이하(항복·공포), 0~0.25(희망·공포), 0.25~0.50(낙관), 0.50~0.75(신념·부정), 0.75 이상(환희·탐욕)으로 시장 심리를 직관적으로 시각화해 줍니다. 여기에 거래소 보유량 추세를 결합하면 "평가이익이 쌓인 코인이 실제 매도를 위해 거래소로 유입되고 있는가, 아니면 콜드월렛에 잠겨 있는가"까지 한눈에 파악할 수 있습니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '3대 핵심 온체인 지표 조합 판독 프레임워크',
            subtitle: '밸류에이션(원가) · 심리(미실현 손익) · 유동 매물(거래소 잔고)의 3중 검증',
            cols: 3,
            steps: [
              { badge: '지표 01 · 원가 배수', title: 'MVRV 비율', value: '저평가 <1.0 · 과열 >3.0~3.5', desc: '현재 시총이 전체 평균 매수 원가(실현 시총) 대비 몇 배에 거래되는지 측정해 사이클 위치를 가늠합니다.' },
              { badge: '지표 02 · 심리 국면', title: 'NUPL (미실현 순손익)', value: '항복 <0 · 환희 >0.75', desc: '네트워크 전체의 미실현 수익 비중을 백분율로 표시해 투자자 집단의 매도 유혹 강도를 진단합니다.' },
              { badge: '지표 03 · 대기 매물', title: '거래소 BTC 보유량', value: '순유출 ↓ = 매물 잠김', desc: '중앙화 거래소 지갑에 예치된 즉시 매도 가능 BTC 수량을 추적해 단기·중기 공급 압박을 포착합니다.' },
            ],
            caption: '세 지표가 동시에 "저평가(MVRV<1) + 항복(NUPL<0) + 거래소 순유출"을 가리킬 때 역사적 장기 바닥 확률이 가장 높았습니다.',
          },
        },
        {
          id: 'onchain-metrics-comparison-table',
          heading: '3. 3대 온체인 지표 산출 기준 · 바닥/고점 신호 · 한계점 종합 비교',
          paragraphs: [
            '온체인 지표는 단기 1일~1주일 트레이딩 타이밍을 맞추는 도구가 아니라, 수개월~수년 단위 사이클에서 "지금이 공격적으로 모아갈 시기인가, 보수적으로 리스크를 줄일 시기인가"를 판단하는 중장기 나침반입니다. 각 지표의 구조적 한계까지 명확히 숙지해 두어야 실전에서 오용을 막을 수 있습니다.',
          ],
          table: {
            headers: ['온체인 지표', '산출 기준', '역사적 바닥 신호', '역사적 고점/과열 신호', '해석 시 핵심 한계점'],
            rows: [
              ['MVRV (Z-Score 병행)', '시가총액 ÷ 실현 시가총액', '1.0 미만 (Z-Score 0 부근)', '3.0 ~ 3.5 이상 (사이클별 점진 완만화)', '초기 분실 코인(사토시 물량 등)이 실현 시총에 영구 고정되어 하방 왜곡 존재'],
              ['NUPL', '(시총 − 실현 시총) ÷ 시총', '0 미만 (항복 · Red Zone)', '0.70 ~ 0.75 이상 (환희 · Blue Zone)', 'MVRV와 수학적 동치(1 − 1/MVRV)이므로 독립 지표가 아닌 보완 시각화 용도'],
              ['거래소 보유량 (Exchange Reserve)', '주요 거래소 라벨링 지갑 잔고 합계', '지속적 순유출 · 다년 최저치 경신', '급등장 고점 부근 대규모 거래소 순유입', '현물 ETF 수탁 지갑과 거래소 내부 월렛 재분류 시 일시적 데이터 착시 발생'],
            ],
          },
          callout: {
            tone: 'info',
            title: '단기 보유자(STH) vs 장기 보유자(LTH) MVRV 분리 활용',
            body: '전체 MVRV 외에도 최근 155일 이내 이동한 코인만 계산하는 STH-MVRV를 함께 보면, 강세장 중간 조정에서 단기 투자자들의 평균 매수가(STH Realized Price)가 핵심 지지선으로 작동하는 구간을 정밀하게 포착할 수 있습니다.',
          },
        },
        {
          id: 'etf-custody-illusion-and-checklist',
          heading: '4. 현물 ETF 수탁 지갑 오독 방지법과 장기 분할 매수·익절 체크리스트',
          paragraphs: [
            '2024년 미국 현물 ETF 출범 이후 온체인 분석에서 가장 빈번해진 실수가 바로 거래소 보유량 급변을 오독하는 것입니다. 예를 들어 블랙록 IBIT나 비트와이즈 BITB의 수탁사인 코인베이스 커스터디(Coinbase Custody)가 내부 보안 정책으로 수만 BTC를 새 주소로 재배치할 때, 일부 온체인 라벨링 엔진이 이를 "거래소 대규모 유입(매도 압력)" 또는 "대규모 출금(초강세)"으로 잘못 집계하는 사례가 종종 발생합니다.',
            '또한 거래소 내부 오프체인 장부에서 매매되는 현물 거래나 미국 증권 계좌 내부에서 거래되는 ETF 주식 손바뀜은 비트코인 블록체인 UTXO를 직접 움직이지 않으므로, 단기적인 거래량과 실현 시총 반영에 시차가 생깁니다.',
            '따라서 실전 투자자는 온체인 지표를 맹신하기보다, 아래와 같은 규율 있는 장기 적립식(DCA) 및 분할 익절 체크리스트의 보조 가중치로 활용하는 것이 가장 안정적입니다.',
          ],
          bullets: [
            '축적 구간 (MVRV < 1.2 · NUPL < 0.15): 공포 심리가 지배하는 저평가 구간으로, 기본 정기 DCA 금액을 유지하거나 여유 현금 범위 내에서 1.2~1.5배 증액 적립을 검토합니다.',
            '중립 확장 구간 (MVRV 1.2 ~ 2.5): 시장 추세를 따라가는 구간으로 감정 개입 없이 정액 DCA를 기계적으로 집행하고, 김치프리미엄 과열(+5%+) 여부만 필터링합니다.',
            '과열 경계 구간 (MVRV > 3.0 · NUPL > 0.65): 신규 거치식 추격 매수를 중단하고, 목표 수익률 도달 시 전체 보유량의 10~20%씩 단계적으로 분할 익절해 다음 조정장의 현금 탄약을 확보합니다.',
            '수탁 라벨링 교차 검증: 거래소 보유량이 하루 만에 수만 BTC 급변하면 즉시 매매하지 말고 ETF 일일 순유입·유출 공시 및 거래소 지갑 이전 공지와 대조 확인합니다.',
          ],
          callout: {
            tone: 'tip',
            title: '온체인 밸류에이션 × DCA 백테스트 결합 전략',
            body: 'MVRV·NUPL이 절대적인 저점 하루를 맞혀주지는 않지만, 저평가 구간에서 꾸준히 사토시를 모으고 과열 구간에서 추격 매수를 멈추는 것만으로도 장기 평균 매입 단가와 수익률이 극적으로 개선됩니다. SatsPulse DCA 시뮬레이터로 장기 적립 효과를 직접 검증해 보세요.',
          },
        },
      ],
      faqs: [
        {
          q: '온체인 지표만 보면 비트코인 단기 급등·급락을 예측할 수 있나요?',
          a: '아니요. MVRV·NUPL·거래소 보유량은 거시 사이클의 저평가·과열 위치를 진단하는 중장기 지표입니다. 하루~일주일 단위의 급등락은 선물 레버리지 청산, CPI·FOMC 발표, 현물 ETF 단기 수급 등 오프체인 요인이 훨씬 크게 작용합니다.',
        },
        {
          q: '분실된 비트코인(초기 채굴 물량 등)이 MVRV 계산을 왜곡하지 않나요?',
          a: '맞습니다. 2009~2010년에 채굴되어 영구 분실된 코인들은 매우 낮은 가격으로 실현 시총에 고정되어 있어 MVRV를 구조적으로 약간 높게 만드는 효과가 있습니다. 이를 보완하기 위해 최근 155일 기준의 STH-MVRV나 7년 이상 미이동 물량을 제외한 보정 MVRV를 함께 참고합니다.',
        },
        {
          q: '거래소 BTC 보유량이 계속 줄어들면 무조건 가격이 오르나요?',
          a: '거래소 보유량 감소는 장기 보관(콜드월렛·ETF 수탁)으로 매물이 잠긴다는 긍정적 구조 신호이지만, 수요 자체가 위축된 침체장에서는 보유량이 줄어도 가격이 하락할 수 있습니다. 반드시 현물 ETF 순유입 및 거시 유동성 추세와 함께 봐야 합니다.',
        },
        {
          q: 'MVRV와 NUPL 중 초보자가 먼저 보기 쉬운 지표는 무엇인가요?',
          a: '두 지표는 수학적으로 동일한 원가 데이터를 다르게 표현한 것(NUPL = 1 − 1/MVRV)입니다. 직관적인 배수 개념이 편하다면 MVRV(1.0 이하 저평가, 3.0+ 과열)를, 시장 심리 단계(항복·낙관·환희)로 이해하고 싶다면 NUPL을 먼저 보시는 것이 좋습니다.',
        },
      ],
      cta: {
        title: '저평가·변동성 구간에서의 장기 분할 매수 수익률을 직접 검증하세요',
        desc: 'SatsPulse DCA 적립식 백테스트 계산기에서 실제 역사적 비트코인 시세 기반의 적립식 수익률과 조화평균 단가를 시뮬레이션할 수 있습니다.',
        btnLabel: 'DCA 적립식 계산기 열기 →',
      },
      relatedCards: [
        { tag: '실시간 도구', title: 'DCA 적립식 백테스트 계산기', desc: '실제 역사적 시세 기반 적립식 매수 수익률과 평균 매입 단가 검증', href: '/tools/dca/' },
        { tag: '단위·전략', title: 'DCA 적립식 vs 거치식 백테스트', desc: '조화평균 원리와 변동성 장세에서의 평균 단가 절감 전략', href: '/guides/dca-backtest-strategy/' },
        { tag: '밸류에이션', title: '미국 비트코인 현물 ETF 자금 흐름', desc: 'ETF 수탁 지갑 이동과 기관 수급 흡수 배수 해석법', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '보안·실전', title: '비트코인 셀프 커스터디 보안 원칙', desc: '거래소 수탁 리스크 해소와 하드웨어 월렛·금속 시드 백업 실전 가이드', href: '/guides/bitcoin-self-custody-guide/' },
      ],
    },
    en: {
      title: 'Bitcoin On-Chain Core Metrics (MVRV · NUPL · Exchange Reserve) Intro',
      shortTitle: 'Bitcoin On-Chain Metrics Intro',
      description: 'Learn how Realized Cap powers MVRV and NUPL valuation gauges, combine them with Exchange Reserves, avoid ETF custody misreads, and build a DCA checklist.',
      categoryLabel: 'Indicators & Sentiment',
      eyebrow: 'SatsPulse Deep-Dive #10',
      heroAlt: 'SatsPulse illustration visualizing Bitcoin on-chain UTXO data, MVRV and NUPL valuation bands, and exchange reserve flows',
      heroCaption: 'On-chain data records the last-moved price of every UTXO, revealing the entire Bitcoin network’s aggregate cost basis and unrealized profit state.',
      summaryBullets: [
        'Realized Cap values every coin at the price when it last moved on-chain, acting as the Bitcoin network’s aggregate acquisition cost basis.',
        'MVRV (Market Cap ÷ Realized Cap) below 1.0 marks historic capitulation value zones, while readings above 3.0–3.5 warn of cycle overheating.',
        'NUPL normalizes unrealized network profit/loss into a -1 to +1 sentiment scale from Capitulation to Euphoria.',
        'Declining Exchange Reserves signal tighter liquid supply, but always verify against Spot Bitcoin ETF custodian wallet reshuffles to avoid false signals.',
      ],
      formula: {
        label: 'Core On-Chain Valuation Formulas (MVRV & NUPL)',
        expr: 'MVRV = Market Cap ÷ Realized Cap  |  NUPL = (Market Cap − Realized Cap) ÷ Market Cap',
        note: 'Identity: NUPL = 1 − (1 ÷ MVRV)  ·  Example: MVRV 2.0 → NUPL +0.50 (average network holding at 100% unrealized gain)',
      },
      sections: [
        {
          id: 'realized-cap-and-mvrv',
          heading: '1. Realized Cap and the MVRV Valuation Gauge',
          paragraphs: [
            'Bitcoin has no corporate earnings or P/E ratio, but its transparent UTXO ledger provides Realized Cap—the sum of every coin valued at its last on-chain transaction price. Dividing Market Cap by Realized Cap gives MVRV, showing how far spot price sits above or below the market’s aggregate cost basis.',
            'Historically, MVRV below 1.0 marked deep bear-market accumulation bottoms where the average coin sat underwater, whereas readings above 3.0–3.5 coincided with heavy profit-taking near bull peaks.',
          ],
          diagram: {
            type: 'gauge-zones',
            title: 'MVRV Cycle Valuation Gauge (Normalized 0–100 Scale)',
            subtitle: 'From deep capitulation (<1.0) to overheated profit-taking (3.5+)',
            value: 52,
            valueLabel: 'Mid-Cycle Expansion Example (MVRV ~2.0)',
            zones: [
              { range: 'MVRV < 1.0', title: 'Historic Value / Capitulation', desc: 'Average network coin is at a loss—prime zone for increasing long-term DCA.', tone: 'green' },
              { range: '1.0 – 2.0', title: 'Healthy Recovery & Expansion', desc: 'Price reclaims aggregate cost basis; ideal for steady scheduled DCA.', tone: 'blue' },
              { range: '2.0 – 3.0', title: 'Bull Acceleration', desc: 'Unrealized gains expand and long-term holders begin scaling out.', tone: 'orange' },
              { range: 'MVRV 3.0+', title: 'Overheated / Distribution', desc: 'Stretched network profits—halt lump-sum chasing and consider staged de-risking.', tone: 'red' },
            ],
            caption: 'As Bitcoin matures, cycle MVRV peaks have gradually moderated compared with early retail-only cycles.',
          },
        },
        {
          id: 'three-metrics-combination',
          heading: '2. Combining MVRV, NUPL, and Exchange Reserves',
          paragraphs: [
            'Pairing cost-basis valuation (MVRV), unrealized sentiment (NUPL), and liquid sell-side inventory (Exchange Reserves) filters out single-metric noise and clarifies whether paper profits are actually moving onto exchanges to be sold.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Three-Pillar On-Chain Diagnostic Framework',
            subtitle: 'Cross-checking valuation, unrealized sentiment, and liquid exchange supply',
            cols: 3,
            steps: [
              { badge: 'Metric 01 · Cost Multiple', title: 'MVRV Ratio', value: 'Value <1.0 · Hot >3.0–3.5', desc: 'Measures Market Cap relative to aggregate network acquisition cost (Realized Cap).' },
              { badge: 'Metric 02 · Sentiment', title: 'NUPL', value: 'Capitulation <0 · Euphoria >0.75', desc: 'Maps net unrealized profit/loss across the network to gauge profit-taking temptation.' },
              { badge: 'Metric 03 · Liquid Supply', title: 'Exchange Reserve', value: 'Net Outflows ↓ = Tighter Float', desc: 'Tracks BTC held on centralized exchange wallets ready for immediate spot sale.' },
            ],
            caption: 'Alignment of MVRV < 1.0, NUPL < 0, and steady exchange outflows has historically marked major cycle lows.',
          },
        },
        {
          id: 'onchain-metrics-comparison-table',
          heading: '3. Comprehensive Comparison: Formulas, Signals & Limitations',
          paragraphs: [
            'On-chain indicators excel at multi-month cycle positioning rather than short-term intraday timing. Knowing each metric’s structural blind spots prevents false conviction.',
          ],
          table: {
            headers: ['Metric', 'Basis', 'Cycle Bottom Signal', 'Cycle Top Signal', 'Key Limitation'],
            rows: [
              ['MVRV (+ Z-Score)', 'Market Cap ÷ Realized Cap', 'Below 1.0 (Z-Score near 0)', '3.0 – 3.5+ (gradually moderating)', 'Early lost coins anchor Realized Cap low, adding slight upward bias'],
              ['NUPL', '(Market Cap − Realized Cap) ÷ Market Cap', 'Below 0 (Capitulation)', '0.70 – 0.75+ (Euphoria)', 'Mathematically equivalent to 1 − 1/MVRV; use as a sentiment lens'],
              ['Exchange Reserve', 'Labeled CEX wallet BTC balances', 'Sustained multi-year outflows', 'Sharp inflows near bull peaks', 'ETF custodian wallet reshuffles and relabeling can cause false spikes'],
            ],
          },
          callout: {
            tone: 'info',
            title: 'Watch Short-Term Holder (STH) MVRV During Bull Pullbacks',
            body: 'Tracking coins moved within the last 155 days (STH-MVRV) often pinpoints where bull-market corrections find support near recent buyers’ breakeven cost.',
          },
        },
        {
          id: 'etf-custody-illusion-and-checklist',
          heading: '4. Avoiding ETF Custodian Misreads & Practical DCA Checklist',
          paragraphs: [
            'Since US Spot Bitcoin ETFs launched, routine cold-wallet consolidations by custodians like Coinbase Custody occasionally get mislabeled by analytics engines as giant exchange inflows or outflows. Always cross-check sudden reserve jumps against daily ETF flow reports.',
          ],
          bullets: [
            'Accumulation (MVRV < 1.2, NUPL < 0.15): Maintain or modestly boost scheduled DCA (e.g., 1.2x–1.5x) within your cash budget.',
            'Neutral Expansion (MVRV 1.2–2.5): Execute standard automated DCA while filtering extreme Kimchi Premium spikes.',
            'Overheated Watch (MVRV > 3.0, NUPL > 0.65): Pause lump-sum chasing and scale out 10%–20% tranches to replenish cash reserves.',
            'Custody Cross-Check: Verify any sudden multi-thousand BTC exchange balance shift against ETF disclosures before reacting.',
          ],
          callout: {
            tone: 'tip',
            title: 'Pair On-Chain Valuation with Disciplined DCA',
            body: 'You do not need to call the exact bottom day—simply accumulating steadily in low-MVRV zones and avoiding high-MVRV FOMO dramatically improves long-term results.',
          },
        },
      ],
      faqs: [
        {
          q: 'Can on-chain metrics predict daily or weekly Bitcoin swings?',
          a: 'No. MVRV, NUPL, and Exchange Reserves are medium-to-long-term cycle gauges. Short-term volatility is driven mainly by futures leverage, macro releases (CPI/FOMC), and daily ETF flows.',
        },
        {
          q: 'Do permanently lost early Bitcoins distort MVRV?',
          a: 'Yes, slightly—coins lost in 2009–2010 stay anchored at near-zero realized prices. Analysts adjust for this using STH-MVRV (155-day cohort) or free-float MVRV.',
        },
        {
          q: 'Do falling Exchange Reserves automatically drive higher Bitcoin prices?',
          a: 'Not automatically. Shrinking exchange supply is a bullish structural backdrop, but price still requires active spot or ETF demand to move higher.',
        },
        {
          q: 'Should beginners start with MVRV or NUPL?',
          a: 'Both derive from the same Realized Cap data (NUPL = 1 − 1/MVRV). Use MVRV if you prefer a simple valuation multiple, or NUPL if you prefer sentiment stages.',
        },
      ],
      cta: {
        title: 'Backtest Long-Term DCA Performance Across Bitcoin Cycles',
        desc: 'Use the SatsPulse DCA Backtest Simulator to verify harmonic average cost and historical returns.',
        btnLabel: 'Open DCA Backtest Simulator →',
      },
      relatedCards: [
        { tag: 'Live Tool', title: 'DCA Backtest Simulator', desc: 'Verify historical Dollar-Cost Averaging (DCA) returns and average cost', href: '/tools/dca/' },
        { tag: 'Strategy', title: 'DCA vs. Lump-Sum Backtest', desc: 'Harmonic mean math and volatility-friendly accumulation rules', href: '/guides/dca-backtest-strategy/' },
        { tag: 'Valuation', title: 'US Spot Bitcoin ETF Flows Guide', desc: 'How ETF custodian flows interact with exchange reserves', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: 'Security & Practice', title: 'Bitcoin Self-Custody Security', desc: 'Hardware wallets, steel seed backups, and four-tier custody security', href: '/guides/bitcoin-self-custody-guide/' },
      ],
    },
    ja: {
      title: 'ビットコイン・オンチェーン指標(MVRV・NUPL・取引所残高)実践入門',
      shortTitle: 'ビットコイン・オンチェーン指標入門',
      description: '実現時価総額(Realized Cap)の原理からMVRV・NUPL・取引所残高の計算式、過熱/割安ゲージ、3指標の組み合わせ判読法、現物ビットコインETFカストディ移動の誤読防止と長期DCAチェックリストまで解説します。',
      categoryLabel: '指標・心理',
      eyebrow: 'SatsPulse 深掘りガイド #10',
      heroAlt: 'ビットコインのオンチェーンUTXOデータからMVRV・NUPLバリュエーションと取引所残高の流れを可視化したSatsPulse代表イラスト',
      heroCaption: 'オンチェーンデータは全UTXOの最終移動価格を記録し、市場全体の平均取得原価と含み損益の偏りを透明に映し出します。',
      summaryBullets: [
        '実現時価総額（Realized Cap）は全BTCを「最後にオンチェーン移動した時点の価格」で合算したネットワーク全体の平均取得原価です。',
        'MVRV（時価総額 ÷ 実現時価総額）1.0未満は歴史的割安圏（降伏）、3.0〜3.5以上は過熱・利確警戒圏として機能してきました。',
        'NUPLは市場全体の未実現損益率を-1〜+1で正規化し、降伏から陶酔までの心理サイクルを可視化します。',
        '取引所残高の減少は売り玉減少のシグナルですが、現物ビットコインETFカストディの内部移動を誤読しないよう開示データと照合が必要です。',
      ],
      formula: {
        label: 'MVRV・NUPL オンチェーン基本公式',
        expr: 'MVRV = 時価総額 ÷ 実現時価総額  |  NUPL = (時価総額 − 実現時価総額) ÷ 時価総額',
        note: '関係式: NUPL = 1 − (1 ÷ MVRV)  ·  例: MVRV 2.0 → NUPL +0.50（市場平均100%含み益状態）',
      },
      sections: [
        {
          id: 'realized-cap-and-mvrv',
          heading: '1. 実現時価総額(Realized Cap)とMVRVバリュエーションゲージ',
          paragraphs: [
            'PERやPBRがないビットコインでは、公開台帳（UTXO）から算出する実現時価総額が市場全体の平均取得原価の役割を果たします。時価総額を実現時価総額で割ったMVRVは、現在価格が平均原価の何倍かを示す代表的なサイクル指標です。',
          ],
          diagram: {
            type: 'gauge-zones',
            title: 'MVRV サイクル・バリュエーションゲージ（0〜100正規化）',
            subtitle: '1.0未満の歴史的割安圏から3.5以上の過熱圏までの4ゾーン',
            value: 52,
            valueLabel: '中立拡大圏の例 (MVRV ~2.0)',
            zones: [
              { range: 'MVRV < 1.0', title: '歴史的割安・降伏圏', desc: '市場平均が含み損の状態。長期DCAの比率を高める好機になりやすい領域です。', tone: 'green' },
              { range: '1.0 ~ 2.0', title: '健全な回復・初期拡大', desc: '平均原価を上回りトレンドが形成される領域。ドルコスト平均法 (DCA) を淡々と継続します。', tone: 'blue' },
              { range: '2.0 ~ 3.0', title: '強気加速・利益拡大', desc: '含み益が膨らみ長期保有者の段階的利確が出始める領域です。', tone: 'orange' },
              { range: 'MVRV 3.0+', title: '過熱・分割利確警戒', desc: '過大な評価益が蓄積。一括追随買いを止め、段階的リスク縮小を検討します。', tone: 'red' },
            ],
            caption: '※市場成熟に伴いサイクル高値時のMVRVピークは徐々に穏やかになる傾向があります。',
          },
        },
        {
          id: 'three-metrics-combination',
          heading: '2. MVRV・NUPL・取引所残高の3指標組み合わせ判読法',
          paragraphs: [
            '原価倍率（MVRV）、未実現心理（NUPL）、即時売却可能な在庫（取引所残高）の3軸を組み合わせることで、単一指標のノイズを排除し精度を高められます。',
          ],
          diagram: {
            type: 'step-cards',
            title: '3大オンチェーン指標の複合診断フレームワーク',
            subtitle: '原価倍率・心理段階・取引所流動在庫の3重チェック',
            cols: 3,
            steps: [
              { badge: '指標 01 · 原価倍率', title: 'MVRV比率', value: '割安 <1.0 · 過熱 >3.0~3.5', desc: '時価総額が市場全体の平均取得原価（実現時価総額）の何倍かを測定します。' },
              { badge: '指標 02 · 心理段階', title: 'NUPL（未実現純損益）', value: '降伏 <0 · 陶酔 >0.75', desc: 'ネットワーク全体の含み益比率から利確圧力の強さを診断します。' },
              { badge: '指標 03 · 待機売り玉', title: '取引所BTC残高', value: '純流出 ↓ = 売り玉減少', desc: '中央集権取引所に滞留する即時売却可能なBTC数量を追跡します。' },
            ],
            caption: 'MVRV<1・NUPL<0・取引所純流出が重なる局面は歴史的に強固な長期底値圏でした。',
          },
        },
        {
          id: 'onchain-metrics-comparison-table',
          heading: '3. 3大オンチェーン指標の算出基準・シグナル・限界比較',
          paragraphs: [
            'オンチェーン指標は短期売買ではなく中長期サイクルの羅針盤です。各指標の構造的な限界も把握しておきましょう。',
          ],
          table: {
            headers: ['指標名', '算出基準', '底値シグナル', '天井・過熱シグナル', '解釈上の限界'],
            rows: [
              ['MVRV (+ Z-Score)', '時価総額 ÷ 実現時価総額', '1.0未満（Z-Score 0付近）', '3.0〜3.5以上（緩やかに逓減）', '初期の紛失コインが実現時価総額を低く固定する歪み'],
              ['NUPL', '(時価総額 − 実現時価総額) ÷ 時価総額', '0未満（降伏）', '0.70〜0.75以上（陶酔）', '1 − 1/MVRVと数学的に同値であり心理可視化用'],
              ['取引所残高', '主要取引所ウォレット残高合計', '継続的純流出・数年ぶり低水準', '高値圏での大規模純流入', 'ETFカストディ移動やラベル再分類による一時的錯覚'],
            ],
          },
          callout: {
            tone: 'info',
            title: '短期保有者(STH) MVRVの併用',
            body: '直近155日以内に移動したコイン限定のSTH-MVRVを見ると、強気相場の押し目で短期投資家の平均原価がサポートとして機能する水準を把握できます。',
          },
        },
        {
          id: 'etf-custody-illusion-and-checklist',
          heading: '4. 現物ビットコインETFカストディ誤読防止と長期DCAチェックリスト',
          paragraphs: [
            'Coinbase Custody等のETFカストディアンが内部ウォレットを再編すると、一部の分析ツールが取引所大量流入・流出と誤判定することがあります。急変時は必ずETF公式フローと照合してください。',
          ],
          bullets: [
            '割安蓄積帯 (MVRV < 1.2 · NUPL < 0.15)：ドルコスト平均法 (DCA) を継続し、余力範囲で1.2〜1.5倍の増額を検討します。',
            '中立拡大帯 (MVRV 1.2 ~ 2.5)：感情を挟まず機械的にDCAを継続し、キムチプレミアム過熱のみ回避します。',
            '過熱警戒帯 (MVRV > 3.0 · NUPL > 0.65)：新規一括追随を止め、10〜20%ずつの段階的利確で現金余力を確保します。',
            'カストディ照合：1日で数万BTC規模の残高変動が出た際はETFフロー公表値と突き合わせます。',
          ],
          callout: {
            tone: 'tip',
            title: 'オンチェーン評価 × DCAバックテストの実践',
            body: '大底の1日を当てる必要はありません。低MVRV帯で淡々とSatsを積み上げ、高MVRV帯でのFOMO買いを避けるだけで長期成果は大きく改善します。',
          },
        },
      ],
      faqs: [
        {
          q: 'オンチェーン指標だけで短期の急騰・急落を当てられますか？',
          a: 'いいえ。MVRVやNUPLは数カ月〜数年単位の中長期サイクル指標であり、短期値動きは先物清算やCPI・FOMC等のオフチェーン要因が主導します。',
        },
        {
          q: '紛失した初期BTCはMVRVに影響しますか？',
          a: 'はい。初期に紛失したコインは極めて低い実現価格で固定されるため、STH-MVRVなどを併用して補正します。',
        },
        {
          q: '取引所残高が減れば必ず価格は上がりますか？',
          a: '売り圧力の低下を示す追い風ですが、需要そのものが細る弱気相場では残高減でも下落し得るためETF資金流入と併せて確認します。',
        },
        {
          q: '初心者はMVRVとNUPLのどちらから見るべきですか？',
          a: '同じ実現時価総額に基づく同値指標です。倍率感覚ならMVRV、心理ステージならNUPLが見やすいでしょう。',
        },
      ],
      cta: {
        title: 'サイクルを通じた長期DCAリターンを過去データで検証',
        desc: 'SatsPulse DCAバックテスト計算機で実際の過去価格に基づく成果と調和平均単価を確認できます。',
        btnLabel: 'DCAバックテストを開く →',
      },
      relatedCards: [
        { tag: 'ライブツール', title: 'ドルコスト平均法 (DCA) バックテスト', desc: '過去価格ベースのDCAリターンと調和平均取得単価をシミュレーション', href: '/tools/dca/' },
        { tag: '単位・戦略', title: 'ドルコスト平均法 (DCA) vs 一括投資', desc: '調和平均の原理と変動相場での単価低減戦略', href: '/guides/dca-backtest-strategy/' },
        { tag: 'バリュエーション', title: '米国現物ビットコインETF資金フロー', desc: 'ETFカストディ移動と機関吸収倍率の解説', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: 'セキュリティ・実践', title: 'ビットコイン・セルフカストディ保安原則', desc: '取引所リスク回避とハードウェアウォレット・金属シード保管の原則', href: '/guides/bitcoin-self-custody-guide/' },
      ],
    },
    zh: {
      title: '比特币链上核心指标(MVRV · NUPL · 交易所余额)实战入门',
      shortTitle: '比特币链上核心指标入门',
      description: '从已实现市值(Realized Cap)原理出发，系统讲解 MVRV、NUPL 与交易所余额三大链上指标公式、估值仪表盘、组合判读法、比特币现货ETF 托管地址误读防范及长期定投止盈清单。',
      categoryLabel: '指标与情绪',
      eyebrow: 'SatsPulse 深度指南 #10',
      heroAlt: '展示比特币链上 UTXO 数据、MVRV 与 NUPL 估值区间及交易所余额流向的 SatsPulse 代表插画',
      heroCaption: '链上数据透明记录每一笔 UTXO 的最后移动价格，完整呈现全网持仓的平均取得成本与未实现盈亏状态。',
      summaryBullets: [
        '已实现市值（Realized Cap）按每枚 BTC 最后一次链上移动时的价格求和，代表整个比特币网络的群体平均持仓成本。',
        'MVRV（总市值 ÷ 已实现市值）低于 1.0 表示全网平均浮亏的历史低估区，高于 3.0–3.5 则进入过热与止盈警戒区。',
        'NUPL 将全网未实现净盈亏比例归一化至 -1 到 +1，直观呈现从投降（Capitulation）到狂热（Euphoria）的情绪周期。',
        '交易所余额下降通常意味着筹码锁定，但需结合比特币现货ETF 托管钱包（如 Coinbase Custody）内部整理记录，避免误判异动。',
      ],
      formula: {
        label: 'MVRV · NUPL 核心链上公式',
        expr: 'MVRV = 总市值 ÷ 已实现市值  |  NUPL = (总市值 − 已实现市值) ÷ 总市值',
        note: '数学恒等关系：NUPL = 1 − (1 ÷ MVRV)  ·  示例：MVRV = 2.0 → NUPL = +0.50（全网平均浮盈 100%）',
      },
      sections: [
        {
          id: 'realized-cap-and-mvrv',
          heading: '1. 已实现市值(Realized Cap)与 MVRV 估值仪表盘',
          paragraphs: [
            '比特币没有市盈率或财报净资产，但公开透明的 UTXO 账本提供了已实现市值（Realized Cap）——以每枚比特币最后一次链上流转时的市价加总，近似衡量全网持有者的总投入成本。总市值除以已实现市值即得 MVRV。',
            '历史上 MVRV 跌破 1.0 往往对应深度熊市底部，而突破 3.0–3.5 则屡次预警牛市后期的集中获利了结。',
          ],
          diagram: {
            type: 'gauge-zones',
            title: 'MVRV 周期估值仪表盘（0–100 归一化刻度）',
            subtitle: '从 <1.0 历史低估投降区到 3.5+ 过热派发区的完整估值光谱',
            value: 52,
            valueLabel: '中性扩张区示例 (MVRV ~2.0)',
            zones: [
              { range: 'MVRV < 1.0', title: '历史低估 · 投降区', desc: '全网平均处于浮亏状态，是历史上加大长期定投 (DCA) 力度的黄金底部区。', tone: 'green' },
              { range: '1.0 – 2.0', title: '健康复苏 · 初期扩张', desc: '价格站稳群体成本线之上，适合按既定节奏平稳执行定投 (DCA)。', tone: 'blue' },
              { range: '2.0 – 3.0', title: '牛市加速 · 盈利扩张', desc: '长期持有者浮盈扩大，部分获利盘开始逐步兑现。', tone: 'orange' },
              { range: 'MVRV 3.0+', title: '极端过热 · 分批止盈警戒', desc: '全网浮盈高度堆积，应停止一次性追高并分批锁定利润。', tone: 'red' },
            ],
            caption: '※ 随着市场成熟，每轮牛市顶部的 MVRV 极值呈温和收敛趋势。',
          },
        },
        {
          id: 'three-metrics-combination',
          heading: '2. MVRV · NUPL · 交易所余额三大链上指标组合判读',
          paragraphs: [
            '将成本倍数（MVRV）、群体未实现情绪（NUPL）与随时可抛售库存（交易所余额）结合研判，可有效过滤单一指标噪声，确认浮盈筹码是否正实质性转入交易所抛售。',
          ],
          diagram: {
            type: 'step-cards',
            title: '三大核心链上指标组合诊断框架',
            subtitle: '成本估值 · 未实现情绪 · 交易所流动库存三重交叉验证',
            cols: 3,
            steps: [
              { badge: '指标 01 · 成本倍数', title: 'MVRV 比率', value: '低估 <1.0 · 过热 >3.0–3.5', desc: '衡量现价总市值相对全网平均取得成本（已实现市值）的溢价倍数。' },
              { badge: '指标 02 · 情绪阶段', title: 'NUPL（未实现净盈亏）', value: '投降 <0 · 狂热 >0.75', desc: '以百分比呈现全网未实现盈亏占比，诊断群体止盈冲动强弱。' },
              { badge: '指标 03 · 待售库存', title: '交易所 BTC 余额', value: '净流出 ↓ = 筹码锁定', desc: '追踪中心化交易所钱包内随时可供现价抛售的 BTC 存量。' },
            ],
            caption: '当 MVRV<1、NUPL<0 与交易所持续净流出三者共振时，历史上构成最稳健的长期底部。',
          },
        },
        {
          id: 'onchain-metrics-comparison-table',
          heading: '3. 三大链上指标计算基准 · 底部/顶部信号 · 局限性对比',
          paragraphs: [
            '链上指标适合指导跨月度、跨年度的周期仓位配置，而非日内短线择时。认清各指标的结构局限才能避免机械误用。',
          ],
          table: {
            headers: ['链上指标', '计算基准', '历史底部信号', '历史顶部/过热信号', '核心局限性'],
            rows: [
              ['MVRV (+ Z-Score)', '总市值 ÷ 已实现市值', '低于 1.0（Z-Score 近 0）', '3.0 – 3.5+（逐轮温和收敛）', '早期永久丢失币锚定低成本，存在轻微向上偏移'],
              ['NUPL', '(总市值 − 已实现市值) ÷ 总市值', '低于 0（投降区）', '0.70 – 0.75+（狂热区）', '与 1 − 1/MVRV 数学等价，宜作情绪分层辅助'],
              ['交易所余额', '已标注中心化交易所余额总和', '持续净流出 · 创多年新低', '高位出现大规模净流入', 'ETF 托管地址迁移与标签重分类易造成短期假信号'],
            ],
          },
          callout: {
            tone: 'info',
            title: '搭配短期持有者（STH）MVRV 把握牛市回踩支撑',
            body: '仅统计近 155 天移动筹码的 STH-MVRV，常在牛市中途回调时精准标示新入场资金的成本支撑线。',
          },
        },
        {
          id: 'etf-custody-illusion-and-checklist',
          heading: '4. 防范比特币现货ETF 托管地址误读与长期定投止盈清单',
          paragraphs: [
            '美国比特币现货ETF 上市后，Coinbase Custody 等托管机构的常规冷钱包归集偶被数据平台误标为“巨额交易所流入/流出”。遇到单日数万枚异动时，务必对照当日 ETF 申赎公告交叉核实。',
          ],
          bullets: [
            '低估累积区 (MVRV < 1.2 · NUPL < 0.15)：保持定投 (DCA) 并在现金预算内适度加码至 1.2–1.5 倍。',
            '中性扩张区 (MVRV 1.2–2.5)：机械执行定投 (DCA)，仅过滤极端泡菜溢价（+5%+）干扰。',
            '过热警戒区 (MVRV > 3.0 · NUPL > 0.65)：停止追高买入，分批减仓 10%–20% 储备现金弹药。',
            '托管异动核验：交易所余额突发异常时，先核查 ETF 净流向与交易所钱包迁移公告再作判断。',
          ],
          callout: {
            tone: 'tip',
            title: '链上估值 × 定投回测协同增效',
            body: '无需精准猜中最低点某一天——只需在低 MVRV 区间坚持定投、在高 MVRV 区间克制追高，就能显著优化长期持仓成本。',
          },
        },
      ],
      faqs: [
        {
          q: '单靠链上指标能预测比特币短线涨跌吗？',
          a: '不能。MVRV、NUPL 与交易所余额是中长期周期定位工具，短线波动主要由合约清算、CPI/FOMC 宏观数据及日度 ETF 资金流主导。',
        },
        {
          q: '早期丢失的比特币会扭曲 MVRV 吗？',
          a: '会有轻微推高影响，因为 2009–2010 年丢失的币永久停留在极低实现价格。可搭配 STH-MVRV 或自由流通修正版交叉参考。',
        },
        {
          q: '交易所余额持续下降就一定会上涨吗？',
          a: '余额下降说明潜在抛压减轻，但在需求匮乏的熊市中价格仍可能承压，需与 ETF 净流入及宏观流动性结合观察。',
        },
        {
          q: '新手应先看 MVRV 还是 NUPL？',
          a: '两者源自同一已实现市值数据（NUPL = 1 − 1/MVRV）。习惯估值倍数可先看 MVRV，偏好情绪阶段划分可先看 NUPL。',
        },
      ],
      cta: {
        title: '用历史数据回测穿越周期的长期定投 (DCA) 收益',
        desc: '在 SatsPulse 定投 (DCA) 回测计算器中亲手验证调和平均成本与长期定投回报。',
        btnLabel: '打开定投 (DCA) 计算器 →',
      },
      relatedCards: [
        { tag: '实时工具', title: '定投 (DCA) 回测计算器', desc: '基于历史行情测算定投 (DCA) 收益与调和平均成本', href: '/tools/dca/' },
        { tag: '单位与策略', title: '定投 (DCA) vs 一次性买入回测', desc: '调和平均数学原理与波动行情降本策略', href: '/guides/dca-backtest-strategy/' },
        { tag: '估值分析', title: '美国比特币现货ETF 资金流向', desc: '解析 ETF 托管迁移与机构吸筹倍数逻辑', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '安全与实务', title: '比特币自托管安全原则', desc: '告别交易所托管风险，掌握硬件冷钱包与金属助记词四级安全架构', href: '/guides/bitcoin-self-custody-guide/' },
      ],
    },
  },
};
