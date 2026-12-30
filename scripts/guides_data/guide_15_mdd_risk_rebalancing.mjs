/**
 * Guide #15: Bitcoin Historical Cycle MDD, Risk Management & Portfolio Rebalancing Strategy (ko / en / ja / zh)
 */
export const guide15MddRiskRebalancing = {
  id: '15',
  slug: 'bitcoin-mdd-risk-rebalancing',
  category: 'strategy',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 9,
  heroImage: '/assets/guides/guide-15-mdd-risk-rebalancing.webp',
  simulator: { id: 'sim-mdd-rebalancing', afterSectionIndex: 1 },
  relatedTool: { href: '/tools/dca/' },
  i18n: {
    ko: {
      title: '비트코인 역대 사이클 최대 낙폭(MDD)과 장기 보유자 리스크 관리·리밸런싱 전략',
      shortTitle: '비트코인 MDD와 리밸런싱 전략',
      description: '최대 낙폭(MDD)과 손실 비대칭성 원금 회복 공식부터 2011~현재 역대 사이클 MDD 완화 추이, 하락폭별 원금 회복 필요 수익률표, 포트폴리오 BTC 비중별(5%·10%·20%·50%) 정기형 vs 밴드형 리밸런싱 방어 효과, 레버리지 청산 리스크와 현금 비중 운용 원칙까지 실전 중심으로 정리합니다.',
      categoryLabel: '단위·전략',
      eyebrow: 'SatsPulse 심층 가이드 #15',
      heroAlt: '비트코인 역대 사이클 최대 낙폭(MDD) 완화 추이와 손실 비대칭성 극복을 위한 포트폴리오 리밸런싱 루프를 시각화한 SatsPulse 가이드 일러스트',
      heroCaption: '비트코인 장기 투자의 승패는 최고점을 맞히는 능력이 아니라, -30~-75%의 하락장을 강제 청산 없이 통과하는 포지션 크기와 리밸런싱 규율에 달려 있습니다.',
      summaryBullets: [
        '손실에는 수학적 비대칭성이 존재합니다: -50% 하락 후 원금 회복에는 +100%가 필요하며, -80% 하락 시에는 +400% 상승해야 본전에 도달합니다.',
        '비트코인 역대 사이클 MDD는 2011년 -93.7% → 2014년 -85% → 2018년 -84% → 2022년 -77.6%로 기관 유동성 확대와 함께 점진적으로 완화되고 있지만, 강세장 중간에도 -25~-35% 조정은 일상적으로 발생합니다.',
        '전체 포트폴리오 내 BTC 목표 비중(5%·10%·20%·50%)을 사전 설정하고 정기형(분기·반기) 또는 밴드형(±5%p 이탈 시) 리밸런싱을 적용하면, 과열기 자동 익절과 급락기 자동 저가 매수 효과를 동시에 얻습니다.',
        '현물 장기 보유자는 고배율 레버리지 청산을 원천 차단하고, 생활비·비상 현금(최소 6~12개월)과 현금성 자산(MMF·예금) 완충력을 유지해야 약세장 바닥에서 헐값 매도를 피할 수 있습니다.',
      ],
      formula: {
        label: '최대 낙폭(MDD) 및 원금 회복 필요 수익률 공식',
        expr: 'MDD(%) = (최저점 − 직전 고점) ÷ 직전 고점 × 100  |  원금 회복 필요 수익률 = 낙폭 ÷ (1 − 낙폭)',
        note: '예: -50%(0.5) 하락 → 0.5 ÷ 0.5 = +100% 필요 · -80%(0.8) 하락 → 0.8 ÷ 0.2 = +400% 필요 (손실 비대칭성)',
      },
      sections: [
        {
          id: 'historical-mdd-trend-and-asymmetry',
          heading: '1. 비트코인 역대 사이클 최대 낙폭(MDD) 추이와 손실 비대칭성',
          paragraphs: [
            '최대 낙폭(MDD, Maximum Drawdown)은 특정 기간 동안 자산 가격이 직전 최고점(Peak)에서 최저점(Trough)까지 얼마나 깊게 하락했는지를 측정하는 가장 현실적인 위험 지표입니다. 아무리 연평균 복리 수익률(CAGR)이 뛰어난 자산이라도 중간에 -80% 하락을 겪을 때 투자자가 심리적·재무적 한계로 매도해 버리면 장기 수익률은 전혀 본인 것이 되지 않습니다.',
            '비트코인은 지난 15년간 글로벌 주요 자산 중 독보적인 장기 수익률을 기록한 동시에, 모든 사이클마다 가혹한 MDD를 동반했습니다. 2011년 초기 유동성 부재 시기의 -93.7%에서 시작해 2014년 마운트곡스 사태 -85%, 2018년 ICO 버블 붕괴 -84%, 2022년 연준 급격한 금리 인상·FTX 파산 -77.6%로 역대 약세장 바닥 낙폭은 시가총액 성장과 기관 편입에 힘입어 완만하게 축소되는 흐름을 보이고 있습니다.',
            '그러나 약세장뿐 아니라 강한 상승 추세 한가운데서도 -25%에서 -35% 수준의 급격한 중간 조정(Mid-Cycle Correction)은 매 사이클 수차례 반복되었습니다. 따라서 장기 보유자는 "비트코인은 언제든 30% 이상 빠질 수 있다"는 전제를 포트폴리오 설계의 출발점으로 삼아야 합니다.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '비트코인 역대 사이클별 최대 낙폭(MDD) 완화 추이 (2011~현재)',
            subtitle: '시가총액 확대·현물 ETF 기관화와 함께 극단적 붕괴폭은 점진 완화되는 경향',
            items: [
              { label: '2011년 1차 사이클 약세장 (초기 시장)', value: '-93.7%', badge: '극초기 유동성', pct: 94, colorClass: 'sem-red' },
              { label: '2014~2015년 약세장 (마운트곡스)', value: '-85.0%', badge: '거래소 리스크', pct: 85, colorClass: 'sem-purple' },
              { label: '2018년 약세장 (ICO 버블 해소)', value: '-84.0%', badge: '개인 중심 시장', pct: 84, colorClass: 'sem-equities' },
              { label: '2022년 약세장 (고금리·FTX)', value: '-77.6%', badge: '거시 긴축·신용', pct: 78, colorClass: 'sem-cyan' },
              { label: '현 사이클 강세장 중간 조정 구간', value: '-25% ~ -35%', badge: '일상적 변동성', pct: 32, colorClass: 'sem-btc' },
            ],
            caption: '※ 과거 MDD 완화가 미래 약세장 낙폭의 상한을 보장하지 않으므로, 포트폴리오 스트레스 테스트는 최소 -50~-70% 시나리오까지 점검해야 합니다.',
          },
          table: {
            headers: ['하락폭 (Drawdown)', '1,000만 원 투자 시 잔액', '원금 회복 필요 수익률', '투자자 심리·실전 영향'],
            rows: [
              ['-10%', '900만 원', '+11.1%', '일상적 일간~주간 변동 범위, 심리적 안정 유지'],
              ['-25%', '750만 원', '+33.3%', '강세장 중간 조정 구간, 분할 매수 기회 점검'],
              ['-50%', '500만 원', '+100.0%', '본전 회복에 2배 필요, 과도한 비중·레버리지 이탈 시작'],
              ['-75%', '250만 원', '+300.0%', '4배 상승 필요, 약세장 항복(Capitulation) 다발 구간'],
              ['-80%', '200만 원', '+400.0%', '5배 상승 필요, 비상 현금 없는 올인 투자자 강제 퇴장'],
            ],
            note: '※ 손실 비대칭성 공식: 필요 수익률 = d ÷ (1 − d). 낙폭이 50%를 넘어가면 회복 난이도가 기하급수적으로 급증합니다.',
          },
        },
        {
          id: 'four-step-rebalancing-loop',
          heading: '2. 손실 비대칭성을 극복하는 4단계 리스크 관리·리밸런싱 루프',
          paragraphs: [
            '손실 비대칭성 함정에 빠지지 않는 가장 검증된 해법은 시장을 예측하는 것이 아니라, 사전에 정한 목표 자산 비중을 기계적으로 유지하는 리밸런싱(Rebalancing) 루프를 구축하는 것입니다.',
            '예를 들어 전체 금융자산 중 비트코인 목표 비중을 20%, 현금·채권·전통자산 비중을 80%로 정했다고 가정해 봅시다. 비트코인이 2배 급등해 비중이 33%까지 불어나면 초과분(13%p)을 기계적으로 매도해 현금·안전자산으로 옮겨 수익을 확정합니다. 반대로 비트코인이 -50% 급락해 비중이 11%로 줄어들면, 모아 둔 현금 중 일부를 투입해 다시 20%로 채워 넣습니다.',
            '이 단순한 규율만으로도 투자자는 탐욕 구간에서 자동으로 일부 차익을 실현하고, 공포 구간에서 자동으로 평균 매수 단가를 낮추는 "역발상 매매"를 감정 개입 없이 실행하게 됩니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '장기 보유자를 위한 4단계 리스크 관리·리밸런싱 루프',
            subtitle: '감정적 추격 매수와 공포 투매를 차단하는 기계적 포트폴리오 운영 사이클',
            cols: 4,
            steps: [
              { badge: '1단계 · 한도 설정', title: '최대 허용 MDD 산정', value: '감내 가능 비중', desc: '비트코인이 -70% 빠져도 생활과 수면에 지장이 없는 최대 허용 비중(예: 5~20%)을 먼저 확정합니다.' },
              { badge: '2단계 · 규칙 선택', title: '정기형 vs 밴드형', value: '분기 또는 ±5%p', desc: '매 분기 말 점검하는 정기형 또는 목표 비중 ±5%p 이탈 시 실행하는 밴드형 중 하나를 명문화합니다.' },
              { badge: '3단계 · 기계 실행', title: '과열 축소·급락 매수', value: '무감정 리밸런싱', desc: '상승으로 초과된 BTC는 현금·MMF로 옮기고, 급락으로 축소된 비중은 현금 완충 재원으로 재매수합니다.' },
              { badge: '4단계 · 연 1회 점검', title: '인생 주기·세금 반영', value: '현금흐름 재평가', desc: '연 1회 소득 변화, 세금·수수료 비용, 비상 현금 6~12개월 확보 여부를 점검해 목표 비중을 미세 조정합니다.' },
            ],
            caption: '※ 리밸런싱은 단기 급등을 100% 먹는 전략이 아니라, 위험 대비 수익률(Sharpe Ratio)을 높이고 생존 확률을 극대화하는 전략입니다.',
          },
        },
        {
          id: 'portfolio-weight-rebalancing-matrix',
          heading: '3. 포트폴리오 BTC 비중별(5%·10%·20%·50%) 정기형 vs 밴드형 리밸런싱 비교',
          paragraphs: [
            '포트폴리오 전체의 최대 낙폭은 비트코인 자체의 변동성뿐 아니라 전체 자산에서 비트코인이 차지하는 비중에 의해 결정됩니다. 비트코인이 -70% 급락하는 극단적 약세장을 가정하더라도, BTC 비중이 5%인 포트폴리오는 전체 자산 기준 -3.5% 충격에 그치는 반면, 50% 이상 집중된 포트폴리오는 -35% 이상의 깊은 손실을 견뎌야 합니다.',
            '리밸런싱 방식은 크게 일정 주기로 비중을 맞추는 정기형(Calendar Rebalancing: 분기·반기)과 목표 비중에서 일정 허용 밴드(예: ±5%p 또는 상대 ±25%)를 벗어날 때만 실행하는 밴드형(Threshold/Band Rebalancing)으로 나뉩니다. 변동성이 큰 비트코인에서는 강세장 추세를 일정 부분 유지하면서도 급등락 시점에 정확히 반응하는 밴드형 또는 분기 정기형이 거래 비용과 방어력 면에서 균형이 뛰어납니다.',
          ],
          table: {
            headers: ['목표 BTC 비중', 'BTC -70% 급락 시\n포트폴리오 최대 충격', '정기형 리밸런싱\n(분기/반기) 특징', '밴드형 리밸런싱\n(±5%p 이탈) 특징', '권장 투자자 성향'],
            rows: [
              ['5% (보수형)', '약 -3.5%', '연 2회(반기) 점검으로 충분, 거래 비용 극소화', '밴드 도달 빈도 낮아 장기 방치에도 안정적', '은퇴 준비·원금 보전 중시형'],
              ['10% (균형형)', '약 -7.0%', '분기별 리밸런싱으로 안정적 수익 실현', '±3~5%p 밴드 설정 시 급등기 자동 익절 탁월', '직장인 장기 자산배분 표준'],
              ['20% (성장형)', '약 -14.0%', '분기 점검 시 변동성 억제 및 현금 확보 우수', '±5%p 밴드 적용 시 약세장 저가 매수 효과 극대화', '고성장 추구·중장기 투자자'],
              ['50% (공격형)', '약 -35.0%', '월간·분기 점검 필수, 잦은 매매 시 세금 유의', '±10%p 넓은 밴드로 추세 유지 + 과열 방어 병행', '고위험 감내·확신형 장기 보유자'],
            ],
            note: '※ 나머지 비중은 변동성이 낮은 현금성 자산(MMF·단기 국채·예금)으로 가정한 스트레스 테스트 예시이며, 주식 등 위험자산과 동시 하락 시 실제 총낙폭은 확대될 수 있습니다.',
          },
          callout: {
            tone: 'info',
            title: '신규 적립금(현금흐름) 리밸런싱으로 거래 비용·세금 줄이기',
            body: '매달 일정 금액을 저축하는 직장인이라면 보유 BTC를 매도해 비중을 줄이는 대신, BTC 비중이 높아졌을 때 신규 월급 적립금을 현금·안전자산에 우선 배분하는 "현금흐름 리밸런싱(Cash-Flow Rebalancing)"을 활용하면 매매 수수료와 세금 마찰을 크게 줄일 수 있습니다.',
          },
        },
        {
          id: 'leverage-liquidation-and-cash-buffer',
          heading: '4. 레버리지 청산 리스크와 현금 비중 운용 원칙',
          paragraphs: [
            '비트코인 시장에서 장기 투자자가 회복 불가능한 영구 손실(Permanent Loss of Capital)을 겪는 가장 흔한 원인은 현물 하락 자체가 아니라 파생상품 레버리지와 담보 대출 청산입니다. 현물은 -50% 하락해도 보유 수량(BTC)이 그대로 남아 다음 사이클에 회복할 수 있지만, 5배 레버리지는 단 -18~20%의 일상적 흔들림 한 번에 원금 전체가 강제 청산(Liquidation)되어 시장에서 영구 퇴출됩니다.',
            '특히 강세장 도중에도 -25~-35%의 중간 조정이 수시로 발생하므로, 3배 이상의 레버리지는 장기 보유 수단이 아니라 수학적으로 파산 확률이 수렴하는 단기 투기 구조에 가깝습니다. 설령 현물 100%로 투자하더라도 생활비나 비상자금까지 끌어다 쓰면, 하필 가장 가격이 저렴한 약세장 바닥에서 급전이 필요해 강제 손절(Forced Selling)을 하게 됩니다.',
            '따라서 비트코인 포트폴리오의 진정한 방패는 ① 무레버리지 현물 보유, ② 최소 6~12개월치 생활비 비상 현금의 별도 분리, ③ 약세장 리밸런싱과 DCA 추가 매수를 뒷받침할 현금성 완충 자산 유지라는 세 기둥입니다. SatsPulse DCA 적립식 백테스트 계산기에서 과거 -77% 하락장을 통과한 적립식 수익률 곡선을 직접 시뮬레이션해 보면 규율의 위력을 숫자로 확인할 수 있습니다.',
          ],
          callout: {
            tone: 'warn',
            title: '레버리지와 빚투(신용·담보대출) 금지 원칙',
            body: '비트코인은 현물 자체만으로도 연간 변동성이 50~70%에 달하는 고변동성 자산입니다. 레버리지나 만기 압박이 있는 대출 자금을 결합하면 장기 방향을 맞히고도 중간 -30% 조정에서 청산되어 영구 손실로 귀결됩니다.',
          },
        },
      ],
      faqs: [
        {
          q: '비트코인 비중을 10%만 담아도 전체 포트폴리오 수익률에 의미 있는 차이가 생기나요?',
          a: '네. 비트코인은 전통 자산(주식·채권) 대비 변동성과 장기 기대수익의 비대칭성이 매우 크기 때문에 5~10%의 소규모 비중만 편입하고 정기 리밸런싱을 적용해도 전체 포트폴리오의 위험 대비 수익률(샤프 지수)을 유의미하게 개선하면서 최대 낙폭은 한 자릿수 수준으로 통제할 수 있습니다.',
        },
        {
          q: '정기형(분기) 리밸런싱과 밴드형(±5%p) 리밸런싱 중 무엇이 더 좋은가요?',
          a: '규칙을 지키기 가장 쉬운 방식은 분기·반기 정기형이며, 급등락 포착 효율이 높은 방식은 밴드형입니다. 바쁜 직장인이라면 "매 분기 말 점검하되 목표 비중에서 ±5%p 이상 벗어났을 때만 실행"하는 하이브리드 규칙이 거래 비용과 실행 편의성 모두에서 가장 실용적입니다.',
        },
        {
          q: '비트코인이 앞으로도 -70~-80%씩 폭락할 수 있나요?',
          a: '현물 ETF와 기관 유동성이 확대되면서 과거 초기(-93%) 대비 극단적 낙폭은 점진적으로 완화되는 추세입니다. 그러나 글로벌 신용 경색이나 경기 침체가 겹치면 -50% 이상의 깊은 조정은 언제든 재발할 수 있으므로, 보수적인 스트레스 테스트 기준을 유지해야 합니다.',
        },
        {
          q: '하락장에서 리밸런싱으로 BTC를 추가 매수할 때와 DCA 적립식 투자는 어떻게 함께 쓰나요?',
          a: '평소에는 매주 또는 매월 고정 금액을 매수하는 DCA로 꾸준히 사토시를 축적하고, 급락으로 포트폴리오 내 BTC 비중이 목표치보다 밴드 하단(-5%p 이상) 아래로 떨어질 때만 현금 완충 재원에서 추가 리밸런싱 매수를 결합하면 하락장 평균 매수 단가를 효과적으로 낮출 수 있습니다.',
        },
      ],
      cta: {
        title: '역대 하락장(MDD)을 통과한 DCA 적립식 수익률을 직접 검증하세요',
        desc: 'SatsPulse DCA 적립식 백테스트 계산기에서 실제 역사적 시세를 바탕으로 고점 진입·하락장 통과 시 평균 매수가와 누적 수익률을 시뮬레이션할 수 있습니다.',
        btnLabel: 'DCA 백테스트 열기 →',
      },
      relatedCards: [
        { tag: '단위·전략', title: '비트코인 DCA 적립식 투자 전략', desc: '조화평균 원리와 변동성 장세에서 분할 매수가 강한 수학적 이유', href: '/guides/dca-backtest-strategy/' },
        { tag: '지표·심리', title: '크립토 공포·탐욕 지수 해석', desc: '극단적 공포(MDD 저점)와 과열(리밸런싱 축소) 구간 판단 기준', href: '/guides/fear-greed-index-guide/' },
        { tag: '지표·심리', title: 'BTC 도미넌스와 자금 순환', desc: '약세장·조정기 알트코인 대비 비트코인 방어력과 비중 조절 전략', href: '/guides/btc-dominance-rotation/' },
        { tag: '실시간 도구', title: 'DCA 적립식 백테스트', desc: '실제 역사적 시세 기반 적립식 매수 수익률·평균매수가 시뮬레이션', href: '/tools/dca/' },
      ],
    },
    en: {
      title: 'Bitcoin Cycle MDD, Risk Management & Rebalancing Strategy',
      shortTitle: 'Bitcoin MDD & Rebalancing',
      description: 'Learn Maximum Drawdown (MDD) and loss asymmetry math, Bitcoin cycle drawdown compression, calendar vs. band rebalancing, and leverage avoidance.',
      categoryLabel: 'Units & Strategy',
      eyebrow: 'SatsPulse Deep-Dive #15',
      heroAlt: 'SatsPulse strategy guide illustrating Bitcoin historical cycle MDD moderation and a disciplined four-step rebalancing loop',
      heroCaption: 'Long-term Bitcoin compounding depends less on calling exact tops than on sizing positions and rebalancing so -30% to -75% drawdowns never force liquidation.',
      summaryBullets: [
        'Losses are mathematically asymmetric: a -50% drawdown requires +100% to break even, and a -80% crash requires +400%.',
        'Bitcoin cycle MDD has gradually moderated from -93.7% (2011) to -77.6% (2022) as institutional depth grew, yet -25% to -35% mid-cycle pullbacks remain routine.',
        'Setting a target BTC weight (5%, 10%, 20%, or 50%) and applying quarterly or ±5% band rebalancing automatically trims euphoria and buys deep fear.',
        'Zero leverage, a 6–12 month living-expense cash buffer, and cash-flow rebalancing protect long-term holders from forced selling at cycle bottoms.',
      ],
      formula: {
        label: 'Maximum Drawdown (MDD) & Breakeven Recovery Formula',
        expr: 'MDD (%) = (Trough − Peak) ÷ Peak × 100  |  Required Recovery = Drawdown ÷ (1 − Drawdown)',
        note: 'Example: -50% (0.5) loss needs +100% to recover · -80% (0.8) loss needs +400% (loss asymmetry)',
      },
      sections: [
        {
          id: 'historical-mdd-trend-and-asymmetry',
          heading: '1. Bitcoin Cycle MDD History & Loss Asymmetry Math',
          paragraphs: [
            'Maximum Drawdown (MDD) measures the deepest peak-to-trough drop over a period. Even an asset with exceptional long-term CAGR fails any investor who capitulates during a -70% drawdown.',
            'Bitcoin bear-market troughs have gradually moderated from -93.7% (2011) to -85% (2014), -84% (2018), and -77.6% (2022) as market cap and Spot Bitcoin ETF liquidity expanded. Still, -25% to -35% bull-market corrections occur routinely, making survival-first position sizing essential.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'Bitcoin Historical Cycle Maximum Drawdown (MDD) Trend',
            subtitle: 'Extreme bear troughs have gradually compressed as market liquidity matured',
            items: [
              { label: '2011 Cycle Bear Market (Early Era)', value: '-93.7%', badge: 'Nascent Liquidity', pct: 94, colorClass: 'sem-red' },
              { label: '2014–2015 Bear Market (Mt. Gox)', value: '-85.0%', badge: 'Exchange Shock', pct: 85, colorClass: 'sem-purple' },
              { label: '2018 Bear Market (Post-ICO)', value: '-84.0%', badge: 'Retail Cycle', pct: 84, colorClass: 'sem-equities' },
              { label: '2022 Bear Market (Tightening/FTX)', value: '-77.6%', badge: 'Macro + Credit', pct: 78, colorClass: 'sem-cyan' },
              { label: 'Current Cycle Mid-Bull Pullbacks', value: '-25% to -35%', badge: 'Routine Volatility', pct: 32, colorClass: 'sem-btc' },
            ],
            caption: '※ Past moderation is not a hard floor; stress-test portfolios for at least a -50% to -70% BTC scenario.',
          },
          table: {
            headers: ['Drawdown', '$10,000 Value Left', 'Gain Needed to Break Even', 'Behavioral Impact'],
            rows: [
              ['-10%', '$9,000', '+11.1%', 'Routine weekly swing; calm execution'],
              ['-25%', '$7,500', '+33.3%', 'Standard bull pullback; DCA opportunity'],
              ['-50%', '$5,000', '+100.0%', 'Requires 2x gain; over-leveraged traders exit'],
              ['-75%', '$2,500', '+300.0%', 'Requires 4x gain; widespread capitulation'],
              ['-80%', '$2,000', '+400.0%', 'Requires 5x gain; all-in holders without cash fold'],
            ],
            note: '※ Recovery formula: d ÷ (1 − d). Above -50%, recovery difficulty rises exponentially.',
          },
        },
        {
          id: 'four-step-rebalancing-loop',
          heading: '2. Four-Step Risk Management & Rebalancing Loop',
          paragraphs: [
            'Disciplined rebalancing converts Bitcoin volatility from an emotional threat into a mechanical advantage—trimming excess weight during rallies into cash/safe assets and redeploying into BTC during deep selloffs.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Four-Step Portfolio Risk & Rebalancing Loop',
            subtitle: 'A mechanical discipline that replaces emotional FOMO and panic selling',
            cols: 4,
            steps: [
              { badge: 'Step 1 · Sizing', title: 'Set Max Tolerable MDD', value: 'Sleep-Well Weight', desc: 'Choose a BTC allocation (e.g., 5–20%) whose -70% drop never disrupts living expenses or sleep.' },
              { badge: 'Step 2 · Rules', title: 'Calendar vs. Band', value: 'Quarterly or ±5%p', desc: 'Commit in advance to quarterly calendar checks or ±5 percentage-point threshold triggers.' },
              { badge: 'Step 3 · Execute', title: 'Trim High, Buy Low', value: 'Zero Emotion', desc: 'Harvest excess BTC weight into cash/MMFs on surges and replenish from cash during deep dips.' },
              { badge: 'Step 4 · Review', title: 'Annual Life Audit', value: 'Cash & Tax Check', desc: 'Review income stability, tax friction, and your 6–12 month emergency cash reserve once a year.' },
            ],
            caption: '※ Rebalancing prioritizes risk-adjusted compounding (Sharpe Ratio) and survival over chasing every peak.',
          },
        },
        {
          id: 'portfolio-weight-rebalancing-matrix',
          heading: '3. Calendar vs. Band Rebalancing Across 5%, 10%, 20% & 50% BTC Weights',
          paragraphs: [
            'Portfolio-level drawdown scales directly with target BTC weight. Combining quarterly check-ins with a ±5%p threshold band strikes a strong balance between capturing trends and minimizing transaction friction.',
          ],
          table: {
            headers: ['Target BTC Weight', 'Portfolio Impact\n(BTC -70%)', 'Calendar Rebalancing\n(Quarterly/Semi-Annual)', 'Band Rebalancing\n(±5%p Trigger)', 'Best-Fit Profile'],
            rows: [
              ['5% (Conservative)', '~ -3.5%', 'Semi-annual check suffices; minimal fees', 'Rare triggers; ultra-low maintenance', 'Capital preservation focus'],
              ['10% (Balanced)', '~ -7.0%', 'Quarterly trims capture rallies cleanly', '±3–5%p band locks in spikes efficiently', 'Core long-term allocator'],
              ['20% (Growth)', '~ -14.0%', 'Quarterly discipline builds strong cash buffer', '±5%p band excels at buying bear troughs', 'Growth-oriented multi-year'],
              ['50% (Aggressive)', '~ -35.0%', 'Needs strict quarterly checks; mind taxes', '±10%p wider band preserves trend upside', 'High-conviction, high-tolerance'],
            ],
            note: '※ Stress-test assumes non-BTC portion is held in low-volatility cash/MMFs; simultaneous equity selloffs increase total drawdown.',
          },
          callout: {
            tone: 'info',
            title: 'Cash-Flow Rebalancing Cuts Taxes & Fees',
            body: 'Instead of selling BTC whenever its weight drifts up, direct new monthly savings into cash or bonds until target weights realign—minimizing taxable realizations and trading fees.',
          },
        },
        {
          id: 'leverage-liquidation-and-cash-buffer',
          heading: '4. Avoiding Leverage Liquidation & Maintaining a Cash Buffer',
          paragraphs: [
            'Spot holders survive -50% drawdowns with their BTC count intact; 5x leveraged traders are permanently wiped out by a routine -20% wick. Pair unleveraged spot custody with 6–12 months of separate emergency cash so you are never forced to liquidate at cycle lows.',
          ],
          callout: {
            tone: 'warn',
            title: 'Zero Leverage & Zero Borrowed-Money Rule',
            body: 'Spot Bitcoin already carries 50–70% annualized volatility. Adding margin or debt turns survivable mid-cycle pullbacks into irreversible liquidations.',
          },
        },
      ],
      faqs: [
        {
          q: 'Does a modest 5–10% Bitcoin allocation meaningfully impact a portfolio?',
          a: 'Yes. Because of Bitcoin asymmetric upside, a rebalanced 5–10% slice has historically enhanced risk-adjusted returns while keeping total portfolio drawdown strictly contained.',
        },
        {
          q: 'Is calendar or band rebalancing better for Bitcoin?',
          a: 'A hybrid rule—checking quarterly and rebalancing only if BTC drifts beyond ±5%p—offers the cleanest mix of simplicity, trend capture, and low fees.',
        },
        {
          q: 'Could Bitcoin still drop 70–80% in a future bear market?',
          a: 'Spot Bitcoin ETF liquidity has moderated extreme crashes, but severe global credit crunches can still produce -50%+ drawdowns—always stress-test conservatively.',
        },
        {
          q: 'How do DCA and rebalancing work together?',
          a: 'Run steady periodic Dollar-Cost Averaging (DCA) to accumulate sats, and deploy reserve cash via band rebalancing only when major drawdowns push BTC weight well below target.',
        },
      ],
      cta: {
        title: 'Backtest DCA Performance Through Historic -77% Drawdowns',
        desc: 'Simulate how disciplined Dollar-Cost Averaging (DCA) performs across real Bitcoin boom-and-bust cycles in the SatsPulse DCA Backtest Simulator.',
        btnLabel: 'Open DCA Backtest Simulator →',
      },
      relatedCards: [
        { tag: 'Units & Strategy', title: 'Bitcoin Dollar-Cost Averaging (DCA) Strategy', desc: 'Why harmonic averaging thrives through volatile drawdowns', href: '/guides/dca-backtest-strategy/' },
        { tag: 'Indicators & Sentiment', title: 'Crypto Fear & Greed Index', desc: 'Pair extreme fear and euphoria readings with rebalancing zones', href: '/guides/fear-greed-index-guide/' },
        { tag: 'Indicators & Sentiment', title: 'Bitcoin Dominance (BTC.D) & Capital Rotation', desc: 'Understand Bitcoin relative resilience during market pullbacks', href: '/guides/btc-dominance-rotation/' },
        { tag: 'Live Tool', title: 'DCA Backtest Simulator', desc: 'Historical Dollar-Cost Averaging (DCA) return and harmonic average cost', href: '/tools/dca/' },
      ],
    },
    ja: {
      title: 'ビットコイン歴代サイクル最大ドローダウン (MDD) とリスク管理・リバランス戦略',
      shortTitle: 'ビットコインMDDとリバランス戦略',
      description: '最大ドローダウン (MDD) と損失非対称性の元本回復公式、2011年〜現在のMDD緩和推移、BTC比率別(5%・10%・20%・50%)の定期型vsバンド型リバランス比較、レバレッジ清算回避と現金余力原則を徹底解説します。',
      categoryLabel: '単位・戦略',
      eyebrow: 'SatsPulse 深掘りガイド #15',
      heroAlt: 'ビットコイン歴代サイクル最大ドローダウン(MDD)緩和推移とポートフォリオリバランス循環を図解したSatsPulseイラスト',
      heroCaption: '長期運用の成否は天井を当てることではなく、-30〜-75%の下落を強制売却せずに乗り切る比率設計とリバランス規律で決まります。',
      summaryBullets: [
        '損失には数学的非対称性があり、-50%下落からの回復には+100%、-80%下落からは+400%の上昇が必要です。',
        '歴代弱気相場のMDDは2011年-93.7%→2014年-85%→2018年-84%→2022年-77.6%と緩やかに縮小傾向ですが、強気相場でも-25〜-35%の調整は日常的です。',
        'BTC目標比率(5%・10%・20%・50%)を定め定期型・バンド型リバランスを行うことで、過熱時の自動利確と急落時の自動買い増しを実現できます。',
        '現物無レバレッジと生活費6〜12カ月分の現金分離が、弱気相場の底での狼狽売りを防ぐ最大の盾になります。',
      ],
      formula: {
        label: '最大ドローダウン (MDD) と元本回復必要リターン公式',
        expr: 'MDD(%) = (最安値 − 直前高値) ÷ 直前高値 × 100  |  回復必要上昇率 = 下落率 ÷ (1 − 下落率)',
        note: '例：-50%(0.5)下落 → +100%必要 ・ -80%(0.8)下落 → +400%必要（損失の非対称性）',
      },
      sections: [
        {
          id: 'historical-mdd-trend-and-asymmetry',
          heading: '1. 歴代サイクル最大ドローダウン (MDD) 推移と損失非対称性',
          paragraphs: [
            '最大ドローダウン (MDD) は直前高値から最安値までのピーク比下落幅を示します。ビットコインは機関流動性の拡大とともに極端な暴落幅が-93.7%(2011)から-77.6%(2022)へ徐々に緩和していますが、上昇相場でも-25〜-35%の押し目は何度も発生します。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'ビットコイン歴代サイクル別 最大ドローダウン (MDD) 推移',
            subtitle: '時価総額拡大と現物ビットコインETF定着に伴い極端な下落幅は緩やかに縮小傾向',
            items: [
              { label: '2011年サイクル弱気相場 (黎明期)', value: '-93.7%', badge: '極小流動性', pct: 94, colorClass: 'sem-red' },
              { label: '2014〜2015年弱気相場 (Mt.Gox)', value: '-85.0%', badge: '取引所リスク', pct: 85, colorClass: 'sem-purple' },
              { label: '2018年弱気相場 (ICO崩壊)', value: '-84.0%', badge: '個人主導', pct: 84, colorClass: 'sem-equities' },
              { label: '2022年弱気相場 (利上げ・FTX)', value: '-77.6%', badge: 'マクロ・信用', pct: 78, colorClass: 'sem-cyan' },
              { label: '現サイクル上昇局面の中間調整', value: '-25%〜-35%', badge: '日常変動', pct: 32, colorClass: 'sem-btc' },
            ],
            caption: '※ 将来の下限が固定されるわけではないため、最低-50〜-70%のストレステストを推奨します。',
          },
          table: {
            headers: ['下落率', '100万円投資時の残高', '元本回復必要上昇率', '投資家心理と影響'],
            rows: [
              ['-10%', '90万円', '+11.1%', '通常の週間変動レンジ'],
              ['-25%', '75万円', '+33.3%', '強気相場の中間調整・積立好機'],
              ['-50%', '50万円', '+100.0%', '2倍上昇が必要・過大比率の離脱開始'],
              ['-75%', '25万円', '+300.0%', '4倍上昇が必要・投げ売り多発帯'],
              ['-80%', '20万円', '+400.0%', '5倍上昇が必要・余力なき集中投資家の退場'],
            ],
            note: '※ 損失非対称性により-50%を超えると回復難易度が急角度で上昇します。',
          },
        },
        {
          id: 'four-step-rebalancing-loop',
          heading: '2. 損失非対称性を克服する4段階リスク管理・リバランス循環',
          paragraphs: [
            '事前に目標比率を決め、上昇超過分を現金・安全資産へ移し、急落不足分を買い戻す機械的リバランスにより、感情を排した逆張り運用が成立します。',
          ],
          diagram: {
            type: 'step-cards',
            title: '長期保有者のための4段階リバランス運用ループ',
            subtitle: '高値掴みと底値売りを構造的に排除する規律サイクル',
            cols: 4,
            steps: [
              { badge: '1 · 許容設計', title: '許容MDDから比率決定', value: '快眠できる比率', desc: 'BTCが-70%下落しても生活に支障がない目標比率(5〜20%等)を先に決めます。' },
              { badge: '2 · ルール化', title: '定期型 vs バンド型', value: '四半期 or ±5%p', desc: '四半期ごとの定期確認か、目標±5%p乖離時のみ動くバンド型を明文化します。' },
              { badge: '3 · 機械執行', title: '過熱縮小・急落補充', value: '無感情リバランス', desc: '急騰超過分を現金へ利確し、急落時に現金バッファから比率を復元します。' },
              { badge: '4 · 年次点検', title: '収入・税制見直し', value: '年1回アップデート', desc: '年1回、生活防衛資金(6〜12カ月)と税コストを確認し比率を微調整します。' },
            ],
            caption: '※ リバランスはリスク調整後リターン(シャープレシオ)と市場生存率を高める戦略です。',
          },
        },
        {
          id: 'portfolio-weight-rebalancing-matrix',
          heading: '3. BTC比率別(5%・10%・20%・50%)の定期型 vs バンド型比較',
          paragraphs: [
            'ポートフォリオ全体の衝撃はBTC保有比率に比例します。四半期点検に±5%pバンドを組み合わせる手法がコストと防御力の均衡に優れます。',
          ],
          table: {
            headers: ['目標BTC比率', 'BTC -70%時の\n全体最大影響', '定期型リバランス\n(四半期/半期)', 'バンド型リバランス\n(±5%p乖離)', '適合する投資家像'],
            rows: [
              ['5% (保守型)', '約 -3.5%', '半期点検で十分・低コスト', '発動頻度低く放置運用に最適', '資産防衛・安定重視'],
              ['10% (均衡型)', '約 -7.0%', '四半期ごとに堅実な利確', '±3〜5%pで急騰時の利確精度が高い', '長期資産配分の標準'],
              ['20% (成長型)', '約 -14.0%', '四半期調整で現金余力を確保', '±5%pで弱気相場の安値補充が強力', '中長期グロース志向'],
              ['50% (積極型)', '約 -35.0%', '頻繁な調整は税コストに注意', '±10%p広めバンドで上昇余地を確保', '高リスク許容・長期確信層'],
            ],
            note: '※ 非BTC資産を低ボラ現金・MMFと仮定した試算です。株式同時下落時は全体MDDが拡大します。',
          },
          callout: {
            tone: 'info',
            title: '新規積立金で調整するキャッシュフロー・リバランス',
            body: 'BTC比率が増えた際に売却せず新規の毎月の積立金を現金・債券へ振り向けることで、売買手数料と課税イベントを最小化できます。',
          },
        },
        {
          id: 'leverage-liquidation-and-cash-buffer',
          heading: '4. レバレッジ清算リスクの排除と現金バッファ原則',
          paragraphs: [
            '現物保有は-50%でも数量(BTC)が減りませんが、5倍レバレッジは日常的な-20%の押し目で即座に強制ロスカットされます。無レバレッジ現物＋生活費6〜12カ月分の別枠確保を徹底しましょう。',
          ],
          callout: {
            tone: 'warn',
            title: 'レバレッジ・借入投資の厳禁',
            body: 'ビットコイン現物自体が年率50〜70%のボラティリティを持つため、信用・レバレッジを重ねると長期の方向が合っていても途中調整で退場します。',
          },
        },
      ],
      faqs: [
        {
          q: '5〜10%の小さなBTC比率でもポートフォリオ改善効果はありますか？',
          a: 'はい。リバランスを併用した5〜10%配分は全体MDDを一桁台に抑えつつリスク調整後リターンを改善する効果が歴史的に確認されています。',
        },
        {
          q: '定期型とバンド型はどちらが実践的ですか？',
          a: '「四半期末に確認し、±5%p以上乖離していたら実行する」ハイブリッド方式が手間の少なさとコスト効率の面で最も実用的です。',
        },
        {
          q: '今後も-70%級の暴落は起こり得ますか？',
          a: '現物ビットコインETFの普及で極端な崩壊は緩和傾向ですが、世界的な信用収縮時には-50%超の下落が再発し得るため保守的な前提で設計すべきです。',
        },
        {
          q: 'ドルコスト平均法 (DCA) とリバランスはどう併用しますか？',
          a: '通常時はドルコスト平均法 (DCA) を継続し、急落でBTC比率がバンド下限を割った局面のみ現金バッファから追加補充するのが効果的です。',
        },
      ],
      cta: {
        title: '歴代-77%下落を通過したドルコスト平均法 (DCA) のリターンを検証',
        desc: 'SatsPulse DCAバックテスト計算機で過去の暴落局面を含む運用成績をシミュレーションできます。',
        btnLabel: 'DCAバックテストを開く →',
      },
      relatedCards: [
        { tag: '単位・戦略', title: 'ビットコインのドルコスト平均法 (DCA) 戦略', desc: '調和平均の仕組みと変動相場におけるドルコスト平均法の強み', href: '/guides/dca-backtest-strategy/' },
        { tag: '指標・心理', title: '暗号資産 恐怖・強欲指数の見方', desc: '極度の恐怖(補充)と強欲(縮小)をリバランス判断へ活用', href: '/guides/fear-greed-index-guide/' },
        { tag: '指標・心理', title: 'ビットコイン・ドミナンス (BTC.D) と資金循環', desc: '調整局面でのアルト対比BTC防御力と比率管理', href: '/guides/btc-dominance-rotation/' },
        { tag: 'ライブツール', title: 'DCAバックテスト', desc: '過去データに基づくドルコスト平均法 (DCA) のリターン・平均取得単価検証', href: '/tools/dca/' },
      ],
    },
    zh: {
      title: '比特币历代周期最大回撤 (MDD) 与长期持有者风控、再平衡策略',
      shortTitle: '比特币 MDD 与再平衡策略',
      description: '深入解析最大回撤 (MDD) 与亏损不对称回本公式、2011年至今历代周期 MDD 缓和趋势、不同 BTC 仓位(5%/10%/20%/50%)的定期 vs 阈值再平衡防御对比，以及杜绝杠杆强平与现金缓冲管理原则。',
      categoryLabel: '单位与策略',
      eyebrow: 'SatsPulse 深度指南 #15',
      heroAlt: '展示比特币历代周期最大回撤(MDD)缓和趋势与四步投资组合再平衡闭环的 SatsPulse 指南插图',
      heroCaption: '比特币长期复利的关键不在于精准逃顶，而在于通过合理仓位与再平衡纪律，确保在 -30%~-75% 回撤中永不被迫出局。',
      summaryBullets: [
        '亏损存在严格的数学不对称性：下跌 -50% 需要上涨 +100% 才能回本，下跌 -80% 则需暴涨 +400%。',
        '随着市值壮大与比特币现货ETF机构化，比特币熊市最大回撤由 2011 年 -93.7% 逐步收窄至 2022 年 -77.6%，但牛市途中 -25%~-35% 回调依然常态化。',
        '预设 BTC 目标占比(5%/10%/20%/50%)并执行定期(季度/半年)或带宽(±5%p)再平衡，可在狂热期自动止盈、恐慌期自动抄底。',
        '坚持零杠杆现货持仓，并独立预留 6~12 个月生活应急现金，是避免在熊市底部被迫割肉的根本防线。',
      ],
      formula: {
        label: '最大回撤 (MDD) 与回本所需涨幅公式',
        expr: 'MDD(%) = (阶段最低点 − 前期最高点) ÷ 前期最高点 × 100  |  回本所需涨幅 = 回撤幅度 ÷ (1 − 回撤幅度)',
        note: '示例：下跌 -50%(0.5) 需涨 +100% 回本 · 下跌 -80%(0.8) 需涨 +400% 回本（亏损不对称性）',
      },
      sections: [
        {
          id: 'historical-mdd-trend-and-asymmetry',
          heading: '1. 比特币历代周期最大回撤 (MDD) 演变与亏损不对称性',
          paragraphs: [
            '最大回撤 (MDD) 衡量从前期高点到随后低点的最大回撤幅度。比特币虽长期年化回报出众，但每轮周期都伴随剧烈回撤：从 2011 年的 -93.7%、2014 年 -85%、2018 年 -84% 到 2022 年 -77.6%，随着机构流动性加深，极端崩盘幅度呈缓和趋势，而牛市中途 -25%~-35% 的深度洗盘仍反复上演。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '比特币历代周期最大回撤 (MDD) 缓和趋势 (2011~至今)',
            subtitle: '市值扩张与比特币现货ETF机构化推动极端熊市回撤逐步收窄',
            items: [
              { label: '2011年第一轮熊市 (极早期)', value: '-93.7%', badge: '极浅流动性', pct: 94, colorClass: 'sem-red' },
              { label: '2014~2015年熊市 (Mt.Gox)', value: '-85.0%', badge: '交易所危机', pct: 85, colorClass: 'sem-purple' },
              { label: '2018年熊市 (ICO 泡沫出清)', value: '-84.0%', badge: '散户周期', pct: 84, colorClass: 'sem-equities' },
              { label: '2022年熊市 (加息与 FTX)', value: '-77.6%', badge: '宏观+信用', pct: 78, colorClass: 'sem-cyan' },
              { label: '本轮牛市中途常态回调区', value: '-25% ~ -35%', badge: '常规波动', pct: 32, colorClass: 'sem-btc' },
            ],
            caption: '※ 历史回撤收窄不代表未来下限锁定，压力测试至少应覆盖 -50%~-70% 情景。',
          },
          table: {
            headers: ['回撤幅度', 'CN¥100,000 本金剩余', '回本所需涨幅', '心理与实盘冲击'],
            rows: [
              ['-10%', 'CN¥90,000', '+11.1%', '常规周度波动，心态平稳'],
              ['-25%', 'CN¥75,000', '+33.3%', '牛市常见洗盘，适合按计划定投'],
              ['-50%', 'CN¥50,000', '+100.0%', '需翻倍回本，重仓与杠杆盘开始出清'],
              ['-75%', 'CN¥25,000', '+300.0%', '需涨 4 倍回本，熊市投降抛压高发区'],
              ['-80%', 'CN¥20,000', '+400.0%', '需涨 5 倍回本，无现金缓冲者被迫离场'],
            ],
            note: '※ 以 CN¥100,000 初始本金演示亏损不对称性：跌幅超过 -50% 后，回本所需涨幅呈指数级陡升。',
          },
        },
        {
          id: 'four-step-rebalancing-loop',
          heading: '2. 克服亏损不对称性的四步风控与再平衡闭环',
          paragraphs: [
            '与其预测顶部底部，不如预先设定目标资产占比并机械执行再平衡：大涨超配时将超出部分转入现金/稳健资产锁定利润，大跌低配时动用现金缓冲补回目标仓位，从而无情绪地实现高抛低吸。',
          ],
          diagram: {
            type: 'step-cards',
            title: '长期持有者四步风控与再平衡闭环',
            subtitle: '以纪律机制替代追涨杀跌的组合管理循环',
            cols: 4,
            steps: [
              { badge: '第1步 · 定仓', title: '测算最大可承受回撤', value: '安睡仓位', desc: '先确定即便 BTC 暴跌 -70% 也不影响正常生活与睡眠的目标占比(如 5~20%)。' },
              { badge: '第2步 · 立规', title: '定期型 vs 带宽型', value: '季度或 ±5%p', desc: '提前明确按季度定期核查，或偏离目标占比 ±5%p 时触发再平衡。' },
              { badge: '第3步 · 执行', title: '超配减仓·低配补仓', value: '零情绪执行', desc: '上涨超配部分转入现金/货币基金，深跌低配时用储备现金回补。' },
              { badge: '第4步 · 复盘', title: '年度财务与税费复核', value: '每年一次', desc: '每年结合收入变化、税费摩擦与 6~12 个月应急现金储备微调目标比例。' },
            ],
            caption: '※ 再平衡的核心目标是提升风险调整后收益(夏普比率)与长期存活率。',
          },
        },
        {
          id: 'portfolio-weight-rebalancing-matrix',
          heading: '3. 不同 BTC 占比(5%/10%/20%/50%)定期型 vs 带宽型对比',
          paragraphs: [
            '组合总回撤由 BTC 波动率与配置权重共同决定。对于高波动的比特币，采用“季度检查 + ±5%p 偏离才执行”的混合规则，在捕捉趋势与控制交易摩擦之间最为均衡。',
          ],
          table: {
            headers: ['目标 BTC 占比', 'BTC 跌 -70% 时\n组合最大冲击', '定期型再平衡\n(季度/半年)', '带宽型再平衡\n(±5%p 偏离)', '适配投资者类型'],
            rows: [
              ['5% (保守型)', '约 -3.5%', '每半年检查一次即可，成本极低', '触发频率低，极省心稳健', '注重本金安全与稳健增值'],
              ['10% (均衡型)', '约 -7.0%', '按季度稳步锁定涨幅收益', '±3~5%p 带宽在急涨期止盈出色', '职场长期资产配置标准'],
              ['20% (成长型)', '约 -14.0%', '季度再平衡有效积蓄抄底现金', '±5%p 带宽在熊市低位补仓威力显著', '追求高成长的中长期配置者'],
              ['50% (进取型)', '约 -35.0%', '高频调仓需注意手续费与税务', '±10%p 宽带宽保留趋势同时防过热', '高风险承受力与强信念持有者'],
            ],
            note: '※ 假设其余仓位配置低波动现金/货币基金；若其余仓位为股票且与 BTC 同步下跌，总回撤将相应扩大。',
          },
          callout: {
            tone: 'info',
            title: '用增量资金做“现金流再平衡”，降低摩擦成本',
            body: '每月有稳定结余的投资者，在 BTC 占比偏高时无需卖出持仓，只需将当月新增储蓄优先投入现金或稳健资产即可自然回归目标比例，减少交易手续费与税务损耗。',
          },
        },
        {
          id: 'leverage-liquidation-and-cash-buffer',
          heading: '4. 杜绝杠杆强平与应急现金缓冲原则',
          paragraphs: [
            '现货持有者遭遇 -50% 回撤时手里比特币数量丝毫未减，仍可等待下轮周期修复；而 5 倍杠杆在一次常规 -20% 洗盘中就会瞬间强平归零。坚持无杠杆现货、隔离 6~12 个月生活应急金，并搭配定投 (DCA) 纪律，方能稳健穿越完整牛熊周期。',
          ],
          callout: {
            tone: 'warn',
            title: '严禁高倍杠杆与借贷炒币',
            body: '比特币现货自身年化波动率已达 50~70%，叠加杠杆或到期还款压力只会让你在看对长期大方向的同时，倒在中途 -30% 的正常洗盘里。',
          },
        },
      ],
      faqs: [
        {
          q: '只配置 5%~10% 的比特币，对整体投资组合真的有明显帮助吗？',
          a: '是的。由于比特币具备高度不对称的长期上涨弹性，搭配定期再平衡的 5%~10% 仓位可在将整体最大回撤控制在个位数的同时，显著提升组合风险调整后收益。',
        },
        {
          q: '定期再平衡和带宽再平衡哪种更适合普通人？',
          a: '“每季度末检查一次，仅当偏离目标超过 ±5%p 时才调仓”的混合策略兼顾了省心、低成本与抓波动三大优势。',
        },
        {
          q: '未来熊市比特币还会再跌 70%~80% 吗？',
          a: '比特币现货ETF与机构流动性确实令极端回撤趋缓，但在全球信用危机或严重衰退下，-50% 以上的深度回撤仍可能发生，仓位设计务必留足安全边际。',
        },
        {
          q: '定投 (DCA) 与再平衡应该如何配合使用？',
          a: '日常用固定金额定投 (DCA) 稳步累积 Sats；仅当深跌令 BTC 占比跌破目标带宽下限(如 -5%p)时，再从现金缓冲池额外补仓拉低均价。',
        },
      ],
      cta: {
        title: '用历史行情回测穿越 -77% 回撤的定投 (DCA) 表现',
        desc: '在 SatsPulse 定投 (DCA) 回测模拟器中，亲手验证经历历史大跌后的调和平均成本与长期复利曲线。',
        btnLabel: '打开定投 (DCA) 回测 →',
      },
      relatedCards: [
        { tag: '单位与策略', title: '比特币定投 (DCA) 投资策略', desc: '解析调和平均原理及定投在剧烈波动市中的数学优势', href: '/guides/dca-backtest-strategy/' },
        { tag: '指标与情绪', title: '加密恐惧与贪婪指数解读', desc: '将极度恐惧与极度贪婪区间转化为再平衡参考坐标', href: '/guides/fear-greed-index-guide/' },
        { tag: '指标与情绪', title: '比特币市占率 (BTC.D) 与资金轮动', desc: '理解回调与熊市期间比特币相对山寨币的防御特征', href: '/guides/btc-dominance-rotation/' },
        { tag: '实时工具', title: '定投 (DCA) 回测模拟器', desc: '基于历史行情测算定投 (DCA) 收益与调和平均成本', href: '/tools/dca/' },
      ],
    },
  },
};
