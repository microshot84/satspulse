/**
 * Guide #14: Federal Reserve Rates, Global Liquidity (M2), DXY & Bitcoin Correlation (ko / en / ja / zh)
 */
export const guide14MacroLiquidityM2 = {
  id: '14',
  slug: 'macro-liquidity-m2-dxy-bitcoin',
  category: 'macro',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 9,
  heroImage: '/assets/guides/guide-14-macro-liquidity-m2.webp',
  simulator: { id: 'sim-macro-liquidity', afterSectionIndex: 1 },
  relatedTool: { href: '/tools/marketcap/' },
  i18n: {
    ko: {
      title: '미 연준 금리·글로벌 유동성(M2)·달러 인덱스(DXY)와 비트코인 상관관계',
      shortTitle: '거시 유동성(M2)·금리·DXY와 BTC',
      description: '실질 금리 공식(명목 10년물 − 기대 인플레이션)부터 연준 QT/QE·글로벌 M2 유동성·DXY가 약 8~12주 시차를 두고 비트코인에 전이되는 경로, 거시 국면별 자산군(BTC·금·나스닥·미국채·현금) 민감도 비교, 4대 거시 지표 매트릭스와 CPI/FOMC 단기 노이즈 구분법까지 심층 정리합니다.',
      categoryLabel: '거시경제',
      eyebrow: 'SatsPulse 심층 가이드 #14',
      heroAlt: '미 연준 금리, 글로벌 M2 통화 유동성, 달러 인덱스(DXY)와 비트코인 가격의 시차 전이 경로를 시각화한 SatsPulse 거시경제 가이드 일러스트',
      heroCaption: '비트코인은 2,100만 BTC로 공급이 고정된 글로벌 유동성 온도계로, 실질 금리와 글로벌 M2 추세 변화에 약 8~12주 시차를 두고 강하게 반응하는 경향을 보입니다.',
      summaryBullets: [
        '실질 금리(명목 국채 10년물 − 10년 기대 인플레이션 BEI)는 이자가 없는 희소 자산(비트코인·금)의 보유 기회비용을 결정하는 핵심 거시 변수입니다.',
        '미 연준(Fed)·유럽중앙은행(ECB)·일본은행(BOJ)·중국인민은행(PBOC) 합산 글로벌 M2 유동성이 확장 국면으로 전환되면 약 8~12주의 시차를 두고 비트코인에 순풍이 유입되는 패턴이 반복되었습니다.',
        '달러 인덱스(DXY) 급등은 글로벌 달러 조달 비용 상승과 유동성 위축을 뜻하므로 단기·중기적으로 비트코인과 강한 역상관(−)을 보입니다.',
        'CPI·FOMC 발표 직후의 1~2일 급등락은 포지션 청산에 따른 단기 노이즈인 경우가 많으며, 추세 판단은 3개월 이상 누적된 실질 금리·M2 방향성에 두어야 합니다.',
      ],
      formula: {
        label: '실질 금리(Real Yield) 공식',
        expr: '실질 금리(Real Yield) = 명목 금리(미 국채 10년물 수익률) − 기대 인플레이션(10Y Breakeven Inflation, BEI)',
        note: '실질 금리 하락 → 현금·채권 매력 감소 & 비트코인·금 등 비이자 희소 자산 밸류에이션 상승 압력',
      },
      sections: [
        {
          id: 'macro-transmission-channel-m2-lag',
          heading: '1. 연준 금리·QT/QE에서 비트코인까지 4단계 유동성 전이 경로',
          paragraphs: [
            '초기 비트코인은 전통 금융과 동떨어진 틈새 자산으로 움직였지만, 글로벌 시가총액이 조 달러 단위로 성장하고 미국 현물 ETF와 월가 기관 자금이 유입되면서 이제는 글로벌 거시 유동성(Global Liquidity)에 가장 민감하게 반응하는 자산 중 하나가 되었습니다.',
            '핵심 메커니즘은 단순합니다. 비트코인의 신규 공급은 반감기 코드로 고정되어 있으므로, 가격을 움직이는 결정적 변수는 전 세계 법정화폐 유동성 풀(글로벌 M2)의 증감 속도입니다. 중앙은행이 기준금리를 인하하거나 양적긴축(QT) 속도를 늦추고 재정 지출이 확대되면, 시중 유동성이 늘어나며 채권·달러의 상대 가치가 하락합니다.',
            '늘어난 유동성은 곧장 비트코인으로 들어오지 않고 은행 신용 → 단기 자금시장 → 달러 약세(DXY 하락) 및 실질 금리 안정 → 주식·원자재·비트코인 위험자산 순으로 파급됩니다. 역사적 실증 데이터에서 글로벌 M2 전년 대비 증가율(YoY) 변곡점과 비트코인 추세 전환 사이에는 평균 약 8~12주(2~3개월)의 시차(Lag)가 자주 관찰됩니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '거시 정책에서 비트코인까지의 4단계 유동성 전이 경로',
            subtitle: '중앙은행 유동성 변화가 약 8~12주 시차를 두고 위험자산 가격에 도달하는 구조',
            cols: 4,
            steps: [
              { badge: '1단계 · 정책', title: '연준 금리·QT/QE', value: '유동성 밸브', desc: 'FOMC 기준금리 경로, 대차대조표 축소(QT) 중단 및 주요국 중앙은행 완화 기조가 유동성의 출발점입니다.' },
              { badge: '2단계 · 통화량', title: '글로벌 M2 확장', value: 'Fed · ECB · BOJ · PBOC', desc: '미국·유로존·일본·중국 4대 중앙은행 통화량(달러 환산 M2)이 바닥을 찍고 상승 추세로 전환합니다.' },
              { badge: '3단계 · 가격 변수', title: 'DXY·실질금리 안정', value: '기회비용 하락', desc: '달러 강세(DXY)가 진정되고 10년물 실질 금리가 하락하면서 글로벌 금융 여건(FCI)이 완화됩니다.' },
              { badge: '4단계 · 자산 반영', title: '비트코인 시차 반응', value: '약 8~12주 시차', desc: '공급 비탄력적인 비트코인이 현물 ETF와 글로벌 위험선호 자금을 흡수하며 가장 높은 탄력으로 반응합니다.' },
            ],
            caption: '※ 시차(8~12주)는 역사적 평균 경향이며, 현물 ETF 대규모 유입이나 신용 위기 같은 충격 시 선행 또는 지연될 수 있습니다.',
          },
        },
        {
          id: 'asset-sensitivity-and-macro-matrix',
          heading: '2. 거시 유동성 국면별 자산군 민감도와 4대 지표 영향 매트릭스',
          paragraphs: [
            '글로벌 유동성이 확장되거나 수축할 때 모든 자산이 같은 폭으로 움직이지는 않습니다. 유동성 민감도(Beta)를 비교해 보면, 비트코인은 나스닥 100 기술주보다도 높은 유동성 탄력성을 보이는 "고베타 글로벌 유동성 지표" 성격을 띱니다.',
            '반면 실물 금(Gold)은 유동성 확장과 실질 금리 하락에 꾸준히 반응하면서도 경기 침체(리스크 오프) 국면에서 방어력이 강합니다. 미국 장기 국채는 경기 침체와 금리 인하기에는 강세를 보이지만 인플레이션 재점화 국면에서는 크게 흔들립니다. 현금(단기 국채 MMF)은 고금리 긴축기에 실질 구매력 방어 수단이 되지만 유동성 팽창기에는 희석 위험에 노출됩니다.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '글로벌 유동성(M2) 확장 국면별 주요 자산군 상대 민감도 비교',
            subtitle: '유동성 공급 변화에 대한 역사적 가격 탄력성(상대 지수, 높을수록 민감)',
            items: [
              { label: '비트코인 (BTC)', value: '최상 민감도 (고베타 희소자산)', badge: '유동성 온도계', pct: 95, colorClass: 'sem-btc' },
              { label: '나스닥 100 (성장 기술주)', value: '높음 (할인율·유동성 민감)', badge: '위험자산 대표', pct: 74, colorClass: 'sem-equities' },
              { label: '실물 금 (Gold)', value: '중상 (실질금리·통화가치 방어)', badge: '전통 안전자산', pct: 58, colorClass: 'sem-gold' },
              { label: '미국 장기 국채 (US Treasuries)', value: '중간 (금리 하락·침체 헤지)', badge: '금리 역방향', pct: 45, colorClass: 'sem-bonds' },
              { label: '현금 / 단기 MMF (Cash)', value: '최저 (긴축기 방어·팽창기 희석)', badge: '기준 유동성', pct: 15, colorClass: 'sem-silver' },
            ],
            caption: '※ 글로벌 M2 확장기 기준 상대적 탄력성 개념 모델이며, 긴축·유동성 경색기에는 비트코인의 하방 탄력성 역시 가장 크게 작용합니다.',
          },
          table: {
            headers: ['거시 핵심 지표', '상승(↑) 시 비트코인 영향', '하락(↓) 시 비트코인 영향', '핵심 확인 포인트 및 예외 상황'],
            rows: [
              ['글로벌 M2 유동성', '강한 호재 (약 8~12주 시차 상승 순풍)', '중기 약세 압력 (위험자산 밸류에이션 축소)', '미국 단독보다 달러 환산 주요 4대국 합산 추세 확인'],
              ['실질 금리 (10Y TIPS)', '약세 압력 (무이자 자산 보유 기회비용 상승)', '강한 호재 (채권 매력 저하·희소자산 선호)', '명목 금리가 올라도 기대 인플레가 더 오르면 실질 금리 하락'],
              ['달러 인덱스 (DXY)', '단기·중기 역풍 (글로벌 달러 유동성 긴축)', '강한 순풍 (글로벌 위험선호 및 신흥국 자금 유입)', '은행 위기 등 시스템 리스크 시 DXY·BTC 일시 동반 상승 예외'],
              ['미 연준 기준금리 / QT', '긴축 초기 급락, 고금리 고착 시 횡보·조정', '금리 인하·QT 종료 시 중장기 유동성 랠리', '경기 침체발 급격한 금리 인하는 초기 동반 하락 후 반등 패턴'],
            ],
            note: '※ 단일 지표 1회 발표치보다 4대 지표가 같은 방향(예: M2 확장 + DXY 하락 + 실질 금리 하락)으로 정렬되는지 확인하는 것이 핵심입니다.',
          },
        },
        {
          id: 'noise-vs-liquidity-trend',
          heading: '3. 단기 CPI·FOMC 발표 노이즈 vs 중장기 유동성 추세 구분법',
          paragraphs: [
            '매달 발표되는 미국 소비자물가지수(CPI), 개인소비지출(PCE), 고용보고서, 그리고 연 8회 열리는 FOMC 회의 직후 비트코인은 몇 분 만에 3~5%씩 위아래로 흔들립니다. 그러나 이 움직임의 상당수는 알고리즘 매매와 파생상품 과잉 레버리지 청산이 만들어내는 단기 노이즈입니다.',
            '실제로 CPI가 예상치보다 0.1%p 높게 나와 당일 비트코인이 급락했더라도, 재무부 일반계정(TGA) 방출이나 중앙은행의 유동성 공급 추세가 꺾이지 않았다면 며칠 만에 하락분을 모두 되돌리고 전고점을 돌파하는 사례가 흔합니다.',
            '반대로 "첫 금리 인하"라는 헤드라인만 보고 무조건 강세장으로 단정하는 것도 위험합니다. 2008년이나 2020년 3월처럼 실물 경기 침체와 신용 경색이 원인이 된 긴급 금리 인하 초기에는 현금 확보 매도가 쏟아지며 비트코인을 포함한 모든 위험자산이 동반 하락한 뒤, 대규모 유동성(QE)이 실제로 투입되면서 비로소 본격 반등했습니다.',
          ],
          callout: {
            tone: 'warn',
            title: '단일 월간 CPI 서프라이즈에 휩쓸리지 마세요',
            body: '거시 지표 발표 당일의 방향성은 레버리지 포지션 쏠림에 의해 반대 방향(Whipsaw)으로 연출되는 경우가 많습니다. 최소 3개월 이동평균 기준의 실질 금리, DXY 추세선, 글로벌 M2 증가율을 함께 봐야 거시 국면을 오판하지 않습니다.',
          },
        },
        {
          id: 'macro-valuation-integration',
          heading: '4. 거시 유동성 분석과 비트코인 밸류에이션·포트폴리오 통합',
          paragraphs: [
            '거시경제 분석의 궁극적 목적은 단기 매매 타이밍을 신처럼 맞히는 것이 아니라, 현재 우리가 유동성 확장기(순풍)에 있는지 긴축기(역풍)에 있는지 큰 날씨를 파악하는 것입니다.',
            '유동성 확장기에는 비트코인이 금(Gold)이나 글로벌 주요 자산 시가총액 대비 어느 수준까지 재평가될 수 있는지 SatsPulse 시가총액 비교 시뮬레이터로 장기 목표 범위를 점검하고, 긴축기에는 레버리지를 완전히 배제한 채 DCA 적립식 비중과 현금 완충력을 유지하는 전략이 가장 효과적입니다.',
          ],
          callout: {
            tone: 'tip',
            title: '매월 점검할 SatsPulse 거시 체크리스트',
            body: '① SatsPulse 메인 대시보드에서 다가오는 CPI·FOMC 일정 확인 → ② 미 국채 10년물 실질 금리와 DXY의 3개월 추세 방향 점검 → ③ 글로벌 M2 추세와 미국 현물 ETF 순유입이 동조하는지 교차 검증 → ④ 시가총액 시뮬레이터로 장기 밸류에이션 위치 확인.',
          },
        },
      ],
      faqs: [
        {
          q: '연준이 금리를 인하하면 비트코인은 무조건 즉시 상승하나요?',
          a: '아니요. 인플레이션 둔화에 따른 점진적 금리 인하(연착륙)는 유동성 호재로 작용하지만, 급격한 경기 침체나 금융 위기 때문에 단행된 긴급 금리 인하 초기에는 현금 확보 매도로 위험자산과 동반 하락한 뒤 대규모 유동성 공급과 함께 반등하는 패턴을 보였습니다.',
        },
        {
          q: '글로벌 M2와 비트코인 사이의 8~12주 시차는 항상 정확히 맞나요?',
          a: '고정된 수학 공식이 아니라 역사적 평균 경향입니다. 중앙은행 유동성이 신용 시장과 위험자산으로 퍼지는 데 보통 2~3개월이 걸리지만, 현물 ETF 승인이나 대형 거래소 파산 같은 크립토 고유 이벤트가 발생하면 시차가 짧아지거나 일시적으로 괴리될 수 있습니다.',
        },
        {
          q: '비트코인은 "디지털 금(안전 자산)"인가요, 아니면 "고베타 기술주(위험 자산)"인가요?',
          a: '시간 프레임에 따라 두 얼굴을 모두 보입니다. 단기 유동성 위기 국면에서는 24시간 현금화가 가능한 고베타 위험자산처럼 나스닥과 동조해 하락하지만, 수년 단위의 장기 구간에서는 법정화폐 M2 팽창과 통화 가치 하락을 방어하는 희소 가치저장 수단(디지털 금)의 성격이 뚜렷해집니다.',
        },
        {
          q: 'DXY(달러 인덱스)와 비트코인이 동시에 오르는 예외 상황은 언제인가요?',
          a: '2023년 미국 지방은행 위기처럼 전통 은행 시스템 신뢰가 흔들리거나, 미국 외 지역(유럽·일본) 통화가 급락해 DXY가 오르는 동시에 미국 현물 ETF로 자금이 집중 유입되는 구간에서는 일시적으로 동반 상승할 수 있습니다.',
        },
      ],
      cta: {
        title: '유동성 확장기 비트코인의 목표 시가총액을 시뮬레이션해 보세요',
        desc: '금·은·글로벌 빅테크 시가총액 대비 비트코인의 장기 밸류에이션과 1 BTC 목표 단가를 SatsPulse 시총 비교 시뮬레이터에서 바로 계산할 수 있습니다.',
        btnLabel: '시총 비교 시뮬레이터 열기 →',
      },
      relatedCards: [
        { tag: '밸류에이션', title: '비트코인 시가총액 vs 금·빅테크', desc: '글로벌 자산군 시가총액 대비 비트코인 재평가 여력 분석', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '밸류에이션', title: '비트코인 반감기와 공급 충격', desc: '고정된 공급 축소와 글로벌 M2 유동성 확장의 결합 원리', href: '/guides/bitcoin-halving-cycle/' },
        { tag: '밸류에이션', title: '미국 비트코인 현물 ETF 자금 흐름', desc: '거시 유동성이 월가 기관 ETF를 통해 비트코인으로 유입되는 통로', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '실시간 도구', title: '시총 비교 시뮬레이터', desc: '금·은·빅테크 대비 비트코인 목표 시가총액 및 단가 시뮬레이션', href: '/tools/marketcap/' },
      ],
    },
    en: {
      title: 'Fed Rates, Global Liquidity (M2), DXY & Bitcoin Correlation Explained',
      shortTitle: 'Global Liquidity (M2), Rates & BTC',
      description: 'Understand the Real Yield formula (10Y Nominal − 10Y BEI), how Fed QT/QE, Global M2, and DXY transmit to Bitcoin with an ~8–12 week lag, cross-asset liquidity sensitivity, and how to separate CPI/FOMC noise from macro liquidity trends.',
      categoryLabel: 'Macroeconomics',
      eyebrow: 'SatsPulse Deep-Dive #14',
      heroAlt: 'SatsPulse macro guide illustration showing the transmission path from Fed rates, Global M2 liquidity, and DXY to Bitcoin',
      heroCaption: 'With supply fixed at 21 million BTC, Bitcoin acts as a high-beta global liquidity barometer that historically responds to Global M2 and real yield inflections with an ~8–12 week lag.',
      summaryBullets: [
        'Real Yield (10Y Treasury Yield − 10Y Breakeven Inflation) sets the opportunity cost of holding non-yielding scarce assets like Bitcoin and Gold.',
        'Aggregate Global M2 across the Fed, ECB, BOJ, and PBOC has historically led major Bitcoin trend inflections by roughly 8–12 weeks.',
        'A surging US Dollar Index (DXY) tightens global dollar funding and typically acts as a short-to-medium-term headwind for Bitcoin.',
        'One-day CPI or FOMC whipsaws mostly reflect leveraged positioning; judge macro regimes by 3-month+ trends in Global M2, real yields, and DXY.',
      ],
      formula: {
        label: 'Real Yield Formula',
        expr: 'Real Yield = Nominal 10-Year US Treasury Yield − 10-Year Breakeven Inflation (BEI)',
        note: 'Falling Real Yields reduce the appeal of cash/bonds and expand valuation multiples for scarce assets like Bitcoin and Gold.',
      },
      sections: [
        {
          id: 'macro-transmission-channel-m2-lag',
          heading: '1. Four-Stage Liquidity Transmission from Fed Policy to Bitcoin',
          paragraphs: [
            'As Bitcoin matured into a multi-trillion-dollar asset with US spot ETFs, its macro sensitivity deepened. Because Bitcoin issuance is code-fixed, shifts in the global fiat liquidity pool (Global M2) heavily influence marginal demand.',
            'Central bank rate cuts, slower quantitative tightening (QT), or fiscal liquidity injections do not hit Bitcoin instantaneously. Liquidity flows through banking credit, dollar funding (DXY), and real yields before reaching risk assets—producing a recurring ~8–12 week empirical lag between Global M2 turns and Bitcoin trend shifts.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Four-Stage Macro Liquidity Transmission Path',
            subtitle: 'How central bank policy shifts cascade into Bitcoin over ~8–12 weeks',
            cols: 4,
            steps: [
              { badge: 'Stage 1 · Policy', title: 'Fed Rates & QT/QE', value: 'Liquidity Valve', desc: 'FOMC rate trajectory, QT tapering, and global central bank easing initiate the liquidity cycle.' },
              { badge: 'Stage 2 · Money', title: 'Global M2 Expansion', value: 'Fed · ECB · BOJ · PBOC', desc: 'USD-denominated aggregate M2 across major economies bottoms and resumes expanding.' },
              { badge: 'Stage 3 · Pricing', title: 'DXY & Real Yields Ease', value: 'Lower Hurdle', desc: 'Dollar strength cools and 10Y real yields decline, loosening global financial conditions.' },
              { badge: 'Stage 4 · Impact', title: 'Bitcoin Lagged Move', value: '~8–12 Week Lag', desc: 'Inelastic BTC supply absorbs institutional ETF and risk-on inflows with the highest elasticity.' },
            ],
            caption: '※ The 8–12 week lag is an empirical tendency that can compress or stretch around crypto-specific shocks.',
          },
        },
        {
          id: 'asset-sensitivity-and-macro-matrix',
          heading: '2. Cross-Asset Liquidity Sensitivity & Four-Indicator Macro Matrix',
          paragraphs: [
            'Across major asset classes, Bitcoin consistently exhibits the highest elasticity to Global M2 expansion—exceeding Nasdaq 100 equities and Gold—while also experiencing the sharpest drawdowns during liquidity contractions.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'Relative Asset Class Sensitivity to Global M2 Liquidity Expansion',
            subtitle: 'Conceptual price elasticity index during liquidity expansion regimes',
            items: [
              { label: 'Bitcoin (BTC)', value: 'Highest (High-Beta Scarce Asset)', badge: 'Liquidity Barometer', pct: 95, colorClass: 'sem-btc' },
              { label: 'Nasdaq 100 (Growth Equities)', value: 'High (Discount-Rate Sensitive)', badge: 'Risk-On Core', pct: 74, colorClass: 'sem-equities' },
              { label: 'Physical Gold', value: 'Medium-High (Real-Yield Hedge)', badge: 'Monetary Defense', pct: 58, colorClass: 'sem-gold' },
              { label: 'US Long Treasuries', value: 'Moderate (Rate-Cut Hedge)', badge: 'Duration Play', pct: 45, colorClass: 'sem-bonds' },
              { label: 'Cash / T-Bill MMFs', value: 'Lowest (Tightening Shield)', badge: 'Base Liquidity', pct: 15, colorClass: 'sem-silver' },
            ],
            caption: '※ High upside liquidity beta also implies heightened downside sensitivity during rapid monetary tightening.',
          },
          table: {
            headers: ['Macro Indicator', 'When Rising (↑)', 'When Falling (↓)', 'Key Nuance & Exceptions'],
            rows: [
              ['Global M2 Liquidity', 'Strong tailwind (~8–12w lag)', 'Medium-term valuation headwind', 'Track USD-adjusted G4 aggregate, not US alone'],
              ['10Y Real Yield', 'Headwind (higher opportunity cost)', 'Strong tailwind for scarce assets', 'Rising nominal yields can still mean falling real yields if BEI rises faster'],
              ['US Dollar Index (DXY)', 'Headwind (tighter dollar funding)', 'Tailwind (global risk-on flows)', 'Can briefly co-rise with BTC during banking stress or EU/JP FX shocks'],
              ['Fed Funds Rate / QT', 'Compression during tightening', 'Multi-quarter tailwind on pivot', 'Recession-driven emergency cuts often dip risk assets first before QE rallies'],
            ],
            note: '※ Focus on multi-indicator alignment (e.g., expanding M2 + softening DXY + lower real yields) over any single print.',
          },
        },
        {
          id: 'noise-vs-liquidity-trend',
          heading: '3. Separating Short-Term CPI/FOMC Noise from Liquidity Trends',
          paragraphs: [
            'Monthly CPI, PCE, NFP, and FOMC releases frequently trigger 3–5% intraday whipsaws driven by derivatives liquidation rather than structural macro shifts. Even a hot 0.1% CPI surprise rarely derails a bull trend if aggregate liquidity continues expanding.',
            'Conversely, headline "first rate cuts" triggered by acute recession or credit stress often see initial risk-off selling before actual balance-sheet liquidity fuels recovery.',
          ],
          callout: {
            tone: 'warn',
            title: 'Avoid Trading Single-Day Macro Whipsaws',
            body: 'Judge the macro backdrop on 3-month rolling trends in Global M2, DXY, and 10Y real yields rather than chasing initial 5-minute CPI/FOMC candles.',
          },
        },
        {
          id: 'macro-valuation-integration',
          heading: '4. Combining Macro Regimes with Long-Term Valuation',
          paragraphs: [
            'Use macro liquidity to identify the weather—expansion tailwind vs. tightening headwind—then pair it with SatsPulse Market Cap Simulator to benchmark long-term BTC valuation against Gold and global equities.',
          ],
          callout: {
            tone: 'tip',
            title: 'Monthly Macro Checklist',
            body: '① Check upcoming CPI & FOMC countdowns on SatsPulse → ② Track 3-month direction of 10Y real yields & DXY → ③ Confirm Global M2 alignment with spot ETF net flows → ④ Benchmark valuation in Market Cap Simulator.',
          },
        },
      ],
      faqs: [
        {
          q: 'Does a Fed rate cut guarantee an immediate Bitcoin rally?',
          a: 'No. Soft-landing cuts support liquidity, whereas emergency cuts during credit crunches often bring an initial risk-off selloff before sustained liquidity injections lift prices.',
        },
        {
          q: 'Is the 8–12 week Global M2 lag exact?',
          a: 'It is a historical tendency, not a rigid clock. Major crypto catalysts like spot ETF launches or exchange shocks can temporarily lead or override the lag.',
        },
        {
          q: 'Is Bitcoin "digital gold" or a "high-beta tech stock"?',
          a: 'Both depending on horizon: over short liquidity panics it trades like high-beta risk, while over multi-year cycles its fixed supply behaves as a monetary debasement hedge.',
        },
        {
          q: 'When can DXY and Bitcoin rise at the same time?',
          a: 'During regional banking stress or when non-US currencies weaken sharply while US spot ETF inflows remain strong.',
        },
      ],
      cta: {
        title: 'Benchmark Bitcoin Valuation Against Gold & Global Assets',
        desc: 'Simulate Bitcoin target prices across liquidity cycles using the SatsPulse Market Cap Simulator.',
        btnLabel: 'Open Market Cap Simulator →',
      },
      relatedCards: [
        { tag: 'Valuation', title: 'Bitcoin Market Cap vs. Gold & Big Tech', desc: 'Model BTC price scenarios against major global asset classes', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: 'Valuation', title: 'Bitcoin Halving & Supply Shock', desc: 'How fixed supply meets expanding global fiat liquidity', href: '/guides/bitcoin-halving-cycle/' },
        { tag: 'Valuation', title: 'US Spot Bitcoin ETF Flows', desc: 'The institutional conduit channeling macro liquidity into BTC', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: 'Live Tool', title: 'Market Cap Simulator', desc: 'Simulate BTC price against Gold, Silver, and major global assets', href: '/tools/marketcap/' },
      ],
    },
    ja: {
      title: '米FRB金利・グローバル流動性(M2)・ドル指数(DXY)とビットコインの相関関係',
      shortTitle: 'マクロ流動性(M2)・金利・DXYとBTC',
      description: '実質金利公式(名目10年債−期待インフレ)からFRBのQT/QE・グローバルM2・DXYが約8〜12週遅れでビットコインへ波及する経路、資産別感応度、4大指標マトリクスとCPI/FOMC短期ノイズの見分け方を解説。',
      categoryLabel: 'マクロ経済',
      eyebrow: 'SatsPulse 深掘りガイド #14',
      heroAlt: '米FRB金利・グローバルM2流動性・ドル指数(DXY)からビットコインへの波及経路を図解したSatsPulseイラスト',
      heroCaption: '発行上限2,100万BTCに固定されたビットコインは、実質金利とグローバルM2の転換点に約8〜12週のラグを伴って強く反応する流動性バロメーターです。',
      summaryBullets: [
        '実質金利(米10年債利回り − 10年期待インフレBEI)は、金利を生まない希少資産(BTC・金)の保有機会費用を左右します。',
        'FRB・ECB・日銀・中国人民銀行の合算グローバルM2が拡大に転じると、約8〜12週遅れてBTCに追い風が吹く傾向が繰り返されてきました。',
        'ドル指数(DXY)の急騰は国際ドル流動性の引き締まりを意味し、中短期的にBTCと強い逆相関を示します。',
        'CPIやFOMC直後の1〜2日の乱高下は清算ノイズが多く、3カ月単位の実質金利・M2トレンドで局面を判断すべきです。',
      ],
      formula: {
        label: '実質金利 (Real Yield) 計算式',
        expr: '実質金利 = 名目金利(米10年国債利回り) − 期待インフレ率(10Y BEI)',
        note: '実質金利低下 → 現金・債券の相対魅力低下＆ビットコイン・金など希少資産の評価上昇圧力',
      },
      sections: [
        {
          id: 'macro-transmission-channel-m2-lag',
          heading: '1. FRB金利・QT/QEからビットコインへの4段階波及経路',
          paragraphs: [
            '米国現物ETFの登場以降、ビットコインはグローバル流動性(Global Liquidity)への感応度を一層高めています。供給がコードで固定されているため、主要中央銀行が供給する法定通貨M2の増減が価格トレンドを大きく左右します。',
            '中央銀行の緩和やQT減速は信用市場・ドル相場(DXY)・実質金利を経由してリスク資産へ伝わるため、グローバルM2の転換点とビットコイン相場の間に約8〜12週のタイムラグが観測されやすいのが特徴です。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'マクロ政策からビットコインへの4段階流動性波及経路',
            subtitle: '中央銀行の流動性変化が約8〜12週遅れて価格に織り込まれる流れ',
            cols: 4,
            steps: [
              { badge: '第1段階 · 政策', title: 'FRB金利・QT/QE', value: '流動性バルブ', desc: 'FOMCの金利方針と量的引き締め(QT)減速・停止が流動性転換の起点になります。' },
              { badge: '第2段階 · 通貨量', title: 'グローバルM2拡大', value: '米欧日中合算', desc: '米ドル換算の主要4中銀M2が底打ちし、再び拡大トレンドへ転じます。' },
              { badge: '第3段階 · 価格変数', title: 'DXY・実質金利低下', value: '機会費用低下', desc: 'ドル高が一服し米10年実質金利が低下することで金融環境が緩和します。' },
              { badge: '第4段階 · 反映', title: 'BTCのラグ反応', value: '約8〜12週遅れ', desc: '供給非弾力的なビットコインがETF経由の資金を吸収し最も高く反応します。' },
            ],
            caption: '※ 8〜12週のラグは過去平均の目安であり、ETF流入や信用ショック時に前後することがあります。',
          },
        },
        {
          id: 'asset-sensitivity-and-macro-matrix',
          heading: '2. 流動性拡大期の資産別感応度と4大マクロ指標マトリクス',
          paragraphs: [
            'グローバルM2拡大局面における価格弾力性を比較すると、ビットコインはナスダック100や金(Gold)を上回る最高水準の流動性ベータを示します。一方で引き締め局面では下振れ幅も最大になる点に留意が必要です。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'グローバルM2拡大局面における主要資産の相対感応度',
            subtitle: '流動性供給に対する価格弾力性モデル（高いほど感応度大）',
            items: [
              { label: 'ビットコイン (BTC)', value: '最高（高ベータ希少資産）', badge: '流動性温度計', pct: 95, colorClass: 'sem-btc' },
              { label: 'ナスダック100 (成長株)', value: '高い（割引率感応）', badge: 'リスク資産代表', pct: 74, colorClass: 'sem-equities' },
              { label: '実物ゴールド (金)', value: '中〜高（実質金利防御）', badge: '伝統安全資産', pct: 58, colorClass: 'sem-gold' },
              { label: '米国長期国債', value: '中程度（利下げヘッジ）', badge: '金利逆相関', pct: 45, colorClass: 'sem-bonds' },
              { label: '現金 / 短期MMF', value: '最低（引締期防御）', badge: '基準流動性', pct: 15, colorClass: 'sem-silver' },
            ],
            caption: '※ 流動性縮小局面ではビットコインの下方弾力性も同様に大きく働きます。',
          },
          table: {
            headers: ['マクロ指標', '上昇(↑)時のBTC影響', '低下(↓)時のBTC影響', '実戦チェックポイント'],
            rows: [
              ['グローバルM2', '強い追い風(約8〜12週遅れ)', '中期的な上値圧迫', '米国単体ではなくドル換算の主要4中銀合算を確認'],
              ['10年実質金利', '逆風(無利息資産の機会費用増)', '強い追い風(希少資産選好)', '名目金利上昇でも期待インフレが上回れば実質低下'],
              ['ドル指数 (DXY)', '中短期逆風(ドル調達逼迫)', '追い風(世界リスクオン)', '銀行危機時は一時的にDXYとBTCが同時上昇する例外あり'],
              ['FRB政策金利/QT', '引締初期に調整・高止まりで横ばい', '利下げ・QT終了で中期上昇', '景気後退発の緊急利下げ初期は一時同時下落に注意'],
            ],
            note: '※ 単一指標より4指標が同方向(M2拡大＋DXY低下＋実質金利低下)に揃う局面を重視します。',
          },
        },
        {
          id: 'noise-vs-liquidity-trend',
          heading: '3. CPI・FOMC直後の短期ノイズと中長期流動性トレンドの見分け方',
          paragraphs: [
            'CPIやFOMC発表直後の3〜5%の乱高下はレバレッジ清算によるノイズが多く、M2と実質金利の3カ月トレンドが崩れていなければ数日で吸収されるのが一般的です。また景気後退による緊急利下げ初期は現金化売りが先行しやすいため、実際の流動性供給(QE)の伴い方を確認しましょう。',
          ],
          callout: {
            tone: 'warn',
            title: '単月のCPIサプライズに振り回されない',
            body: '発表5分後の値動きを追わず、3カ月移動平均ベースの実質金利・DXY・グローバルM2の方向性で環境認識を行ってください。',
          },
        },
        {
          id: 'macro-valuation-integration',
          heading: '4. マクロ環境認識と時価総額バリュエーションの統合',
          paragraphs: [
            '流動性拡大期はSatsPulse時価総額シミュレーターで金や主要資産対比の目標レンジを確認し、引き締め期はレバレッジを排してDCA積立と現金余力を守る運用が合理的です。',
          ],
          callout: {
            tone: 'tip',
            title: '毎月のマクロ点検チェックリスト',
            body: '① SatsPulseでCPI・FOMC予定を確認 → ② 10年実質金利とDXYの3カ月トレンド点検 → ③ グローバルM2と現物ETFフローの同調確認 → ④ 時価総額シミュレーターで長期位置を確認。',
          },
        },
      ],
      faqs: [
        {
          q: 'FRBが利下げすればビットコインは即座に上昇しますか？',
          a: 'いいえ。ソフトランディング型の利下げは追い風ですが、信用危機や景気後退に伴う緊急利下げ初期はリスク資産全体が一度売られ、その後の大規模流動性供給で本格反転する傾向があります。',
        },
        {
          q: 'グローバルM2の8〜12週ラグは毎回正確に一致しますか？',
          a: '歴史的な平均傾向であり固定法則ではありません。現物ETF承認や大型破綻など固有イベントがある場合は前後します。',
        },
        {
          q: 'ビットコインは安全資産(デジタルゴールド)ですか、リスク資産ですか？',
          a: '短期の流動性危機では高ベータのリスク資産として動きますが、数年単位の長期では法定通貨M2膨張に対する希少価値保存手段として機能します。',
        },
        {
          q: 'DXYとビットコインが同時に上がるのはどんな時ですか？',
          a: '銀行システム不安が浮上した局面や、欧州・日本通貨安でDXYが上がる一方、米国現物ETFへ資金が集中流入する局面で一時的に起こります。',
        },
      ],
      cta: {
        title: '流動性拡大期のビットコイン目標時価総額を試算する',
        desc: '金・銀・主要企業と比較した長期目標単価をSatsPulse時価総額シミュレーターで確認できます。',
        btnLabel: '時価総額シミュレーターを開く →',
      },
      relatedCards: [
        { tag: 'バリュエーション', title: 'ビットコイン時価総額 vs 金・大手企業', desc: '主要資産クラス対比の長期再評価レンジを分析', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: 'バリュエーション', title: 'ビットコイン半減期と供給ショック', desc: '固定供給とグローバルM2拡大が交差する構造', href: '/guides/bitcoin-halving-cycle/' },
        { tag: 'バリュエーション', title: '米国ビットコイン現物ETF資金フロー', desc: 'マクロ流動性が機関ETF経由でBTCへ流入する経路', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: 'ライブツール', title: '時価総額シミュレーター', desc: '金・銀・主要企業対比の目標価格シミュレーション', href: '/tools/marketcap/' },
      ],
    },
    zh: {
      title: '美联储利率、全球流动性(M2)、美元指数(DXY)与比特币相关性解析',
      shortTitle: '宏观流动性(M2)、利率与 BTC',
      description: '从实际利率公式(名义10年期美债 − 预期通胀)出发，解析美联储 QT/QE、全球 M2 与 DXY 经约 8~12 周传导至比特币的路径、大类资产流动性敏感度对比、四大宏观指标矩阵，以及区分 CPI/FOMC 短期噪音与中长期趋势的方法。',
      categoryLabel: '宏观经济',
      eyebrow: 'SatsPulse 深度指南 #14',
      heroAlt: '展示美联储利率、全球 M2 流动性与美元指数(DXY)向比特币传导路径的 SatsPulse 宏观指南插图',
      heroCaption: '在 2,100 万枚固定供应约束下，比特币如同高弹性全球流动性晴雨表，往往在约 8~12 周后对全球 M2 与实际利率拐点作出强烈反馈。',
      summaryBullets: [
        '实际利率(10年期美债名义收益率 − 10年期盈亏平衡通胀 BEI)直接决定比特币与黄金等无息稀缺资产的持有机会成本。',
        '美联储、欧央行、日央行与中国央行合计的全球 M2 拐头扩张后，历史上常滞后约 8~12 周为比特币带来主升顺风。',
        '美元指数(DXY)走强意味着全球美元融资收紧，中短期通常对比特币形成明显负相关压制。',
        'CPI 与 FOMC 公布当天的剧烈插针多属杠杆清算噪音，趋势研判应锚定 3 个月以上维度的实际利率与全球 M2 方向。',
      ],
      formula: {
        label: '实际利率 (Real Yield) 公式',
        expr: '实际利率 = 名义利率(美国10年期国债收益率) − 预期通胀(10Y Breakeven Inflation, BEI)',
        note: '实际利率下行 → 现金与美债吸引力减弱，推动比特币与黄金等稀缺资产估值扩张',
      },
      sections: [
        {
          id: 'macro-transmission-channel-m2-lag',
          heading: '1. 从美联储政策到比特币的四阶段流动性传导路径',
          paragraphs: [
            '随着比特币市值迈入万亿美元量级并接入美国现货 ETF，它已成为对全球宏观流动性(Global Liquidity)最敏感的资产之一。由于供应上限被代码锁定，驱动长期估值中枢的核心外力便是全球法币流动性的扩张与收缩。',
            '央行降息、放缓缩表(QT)或财政投放并非瞬间直达加密市场，而是依次经由银行信贷、美元汇率(DXY)与实际利率传导至风险资产。历史实证显示，全球 M2 增速拐点与比特币趋势切换之间常存在约 8~12 周的滞后期。',
          ],
          diagram: {
            type: 'step-cards',
            title: '宏观流动性向比特币传导的四阶段路径',
            subtitle: '央行流动性阀门切换经由约 8~12 周逐步反映至比特币价格',
            cols: 4,
            steps: [
              { badge: '第1阶段 · 政策', title: '美联储利率与 QT/QE', value: '流动性总闸', desc: 'FOMC 利率路径与放缓/停止缩表(QT)是全球美元流动性的源头开关。' },
              { badge: '第2阶段 · 货币量', title: '全球 M2 拐头扩张', value: '美欧日中合计', desc: '按美元计价的四大经济体 M2 总量筑底回升，广义流动性重回扩张。' },
              { badge: '第3阶段 · 定价锚', title: 'DXY 与实际利率回落', value: '机会成本下降', desc: '美元指数走弱、10年期实际利率下行，全球金融条件(FCI)显著宽松。' },
              { badge: '第4阶段 · 资产映射', title: '比特币滞后共振', value: '约 8~12 周滞后', desc: '供给刚性的比特币经现货 ETF 与全球风险偏好承接增量资金，弹性居首。' },
            ],
            caption: '※ 8~12 周为历史经验均值，若遇现货 ETF 大额申赎或信用冲击，传导节奏可能提前或延迟。',
          },
        },
        {
          id: 'asset-sensitivity-and-macro-matrix',
          heading: '2. 流动性扩张期各大类资产敏感度与四大宏观指标矩阵',
          paragraphs: [
            '横向对比大类资产对全球 M2 扩张的弹性可见，比特币弹性高于纳斯达克 100 与实物黄金，堪称高 Beta 全球流动性温度计；但同样地，在流动性紧缩周期其回撤幅度也最为剧烈。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '全球流动性(M2)扩张期主要资产相对敏感度对比',
            subtitle: '流动性宽松周期中的历史价格弹性概念模型（越高越敏感）',
            items: [
              { label: '比特币 (BTC)', value: '最高（高弹性稀缺资产）', badge: '流动性晴雨表', pct: 95, colorClass: 'sem-btc' },
              { label: '纳斯达克 100 (成长科技股)', value: '高（贴现率高度敏感）', badge: '风险资产核心', pct: 74, colorClass: 'sem-equities' },
              { label: '实物黄金 (Gold)', value: '中高（实际利率与贬值对冲）', badge: '传统价值存储', pct: 58, colorClass: 'sem-gold' },
              { label: '美国长期国债', value: '中等（降息与衰退对冲）', badge: '利率反向', pct: 45, colorClass: 'sem-bonds' },
              { label: '现金 / 短期货币基金', value: '最低（紧缩防御·宽松稀释）', badge: '基准流动性', pct: 15, colorClass: 'sem-silver' },
            ],
            caption: '※ 紧缩周期内高弹性同样反向放大下行波动，需严格控制仓位与杠杆。',
          },
          table: {
            headers: ['宏观核心指标', '上行(↑)对比特币影响', '下行(↓)对比特币影响', '实战研判要点与例外'],
            rows: [
              ['全球 M2 流动性', '强利好（约 8~12 周滞后顺风）', '中期估值承压', '关注美元计价的主要四大经济体合计趋势而非单一国家'],
              ['10年期实际利率', '利空（无息资产机会成本上升）', '强利好（稀缺资产重估）', '若预期通胀涨幅超过名义美债利率，实际利率仍会下降'],
              ['美元指数 (DXY)', '中短期逆风（美元融资收紧）', '顺风（全球风险偏好回暖）', '银行危机或非美货币急贬叠加 ETF 流入时可短暂同涨'],
              ['美联储利率 / QT', '加息缩表初期估值压缩', '降息/停止缩表带来中期行情', '衰退引发的紧急降息初期常先跟跌，待实际放水后反转'],
            ],
            note: '※ 重点观察多指标是否同向共振（如 M2 扩张 + DXY 走弱 + 实际利率下行），避免迷信单一数据。',
          },
        },
        {
          id: 'noise-vs-liquidity-trend',
          heading: '3. 区分 CPI/FOMC 短期噪音与中长期流动性趋势',
          paragraphs: [
            '每月 CPI、非农与 FOMC 公布瞬间的 3%~5% 上下扫针，多由量化盘与高倍合约强平驱动。只要全球 M2 与实际利率的季度趋势未逆转，单月 0.1% 的 CPI 偏差通常会在数日内被消化。反之，若降息源于严重衰退与信用紧缩，切勿仅凭“首次降息”标题盲目追高。',
          ],
          callout: {
            tone: 'warn',
            title: '切忌被单日 CPI/FOMC 波动牵着鼻子走',
            body: '宏观判断应以 3 个月移动趋势下的实际利率、DXY 与全球 M2 为准，而非追逐数据公布后前 5 分钟的剧烈插针。',
          },
        },
        {
          id: 'macro-valuation-integration',
          heading: '4. 将宏观周期与长期估值、仓位管理结合',
          paragraphs: [
            '宏观分析的价值在于判断天气——宽松顺风期可用 SatsPulse 市值对比模拟器测算比特币对标黄金与全球巨头的估值空间；紧缩逆风期则彻底远离杠杆，依靠定投(DCA)与现金缓冲稳渡波动。',
          ],
          callout: {
            tone: 'tip',
            title: '月度宏观复盘清单',
            body: '① 在 SatsPulse 首页核对 CPI 与 FOMC 倒计时 → ② 检查 10 年期实际利率与 DXY 的季度趋势 → ③ 交叉验证全球 M2 与现货 ETF 净流入方向 → ④ 用市值模拟器评估长期估值坐标。',
          },
        },
      ],
      faqs: [
        {
          q: '美联储一降息，比特币就一定会立刻暴涨吗？',
          a: '不一定。通胀回落驱动的软着陆降息偏利好，但若因衰退或金融危机被迫紧急降息，初期往往伴随流动性恐慌抛售，待实质量化宽松(QE)落地后才进入主升段。',
        },
        {
          q: '全球 M2 领先比特币 8~12 周的规律每次都准确吗？',
          a: '这是统计层面的经验规律而非绝对时钟。遇到现货 ETF 获批或头部机构暴雷等行业事件时，节奏可能明显提前或偏离。',
        },
        {
          q: '比特币究竟是“数字黄金”还是“高波动科技股”？',
          a: '取决于观察周期：短期流动性危机中它像高 Beta 科技股一样被抛售换现；但拉长至数年周期，其 2,100 万枚固定供应使其具备对抗法币 M2 稀释的数字黄金属性。',
        },
        {
          q: '什么情况下 DXY 与比特币会出现同涨？',
          a: '当传统银行体系信用受质疑，或欧日货币走弱推高 DXY 的同时美国比特币现货 ETF 持续吸金时，两者可短期同向走强。',
        },
      ],
      cta: {
        title: '在流动性扩张周期测算比特币目标市值与单价',
        desc: '通过 SatsPulse 市值对比模拟器，直观对标黄金、白银与全球科技巨头估算比特币长期价格空间。',
        btnLabel: '打开市值对比模拟器 →',
      },
      relatedCards: [
        { tag: '估值分析', title: '比特币市值 vs 黄金与科技巨头', desc: '以全球大类资产市值标尺推演比特币估值天花板', href: '/guides/bitcoin-marketcap-valuation/' },
        { tag: '估值分析', title: '比特币减半周期与供应冲击', desc: '固定供给收缩与全球 M2 流动性扩张如何形成合力', href: '/guides/bitcoin-halving-cycle/' },
        { tag: '估值分析', title: '美国比特币现货 ETF 资金流向', desc: '解析宏观流动性借道华尔街 ETF 流入比特币的机制', href: '/guides/us-spot-bitcoin-etf-flows/' },
        { tag: '实时工具', title: '市值对比模拟器', desc: '对标黄金、白银与全球核心资产模拟比特币目标单价', href: '/tools/marketcap/' },
      ],
    },
  },
};
