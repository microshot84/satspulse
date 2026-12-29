/**
 * Guide #13: Bitcoin On-Chain Fees (sat/vB), Mempool & UTXO Consolidation Practical Guide (ko / en / ja / zh)
 */
export const guide13MempoolUtxoFees = {
  id: '13',
  slug: 'bitcoin-mempool-utxo-fees',
  category: 'security',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 9,
  heroImage: '/assets/guides/guide-13-mempool-utxo-fees.webp',
  heroImageLight: '/assets/guides/guide-13-mempool-utxo-fees-light.webp',
  relatedTool: { href: '/tools/sats/' },
  i18n: {
    ko: {
      title: '비트코인 온체인 수수료(sat/vB)·멤풀·UTXO 통합 관리 실전 가이드',
      shortTitle: '온체인 수수료·멤풀·UTXO 관리',
      description: '비트코인 온체인 수수료 공식(vB × sat/vB)과 멤풀 경매 원리, Legacy·SegWit·Taproot 주소 형식별 입력 크기 절감률, UTXO 개수×수수료율 비용 매트릭스, 더스트(Dust) 예방·RBF/CPFP 긴급 처리·주말 저혼잡 UTXO 통합 3원칙까지 실전 중심으로 정리합니다.',
      categoryLabel: '보안·실전',
      eyebrow: 'SatsPulse 심층 가이드 #13',
      heroAlt: '비트코인 멤풀 대기열, 블록 수수료 경매 및 여러 소액 UTXO를 저수수료 시점에 하나로 통합하는 과정을 시각화한 SatsPulse 가이드 일러스트',
      heroCaption: '비트코인 온체인 수수료는 송금 금액이 아니라 트랜잭션 데이터 크기(vB)에 비례하므로, 주소 형식 선택과 저혼잡기 UTXO 통합이 장기 비용을 결정합니다.',
      summaryBullets: [
        '비트코인 수수료는 송금 금액(BTC)이 아니라 트랜잭션의 가상 바이트 크기(vB) × 단위 수수료율(sat/vB)로 결정됩니다.',
        '구형 Legacy(1...) 대비 Native SegWit(bc1q)과 Taproot(bc1p) 주소는 입력(Input) 데이터 크기를 약 54~61% 줄여 수수료를 크게 절감합니다.',
        '소액 출금을 반복해 UTXO가 50개 이상 쌓이면 고혼잡기(150 sat/vB) 송금 비용이 50만 사토시(약 70만 원대)를 넘길 수 있어 더스트(Dust) 예방이 필수입니다.',
        '주말·새벽 등 멤풀이 한산한 5~10 sat/vB 구간에 선제적으로 UTXO를 통합하되, KYC 거래소 출금분과 비KYC 자금은 혼합하지 않는 프라이버시 원칙을 지켜야 합니다.',
      ],
      formula: {
        label: '비트코인 온체인 트랜잭션 수수료 공식',
        expr: '온체인 수수료(sats) = 트랜잭션 크기(vB) × 수수료율(sat/vB)',
        note: '트랜잭션 크기(vB) ≈ 기본 헤더(10.5 vB) + 입력 개수 × (주소별 vB) + 출력 개수 × (주소별 vB) — 송금 금액(1만 원 vs 10억 원)과 무관',
      },
      sections: [
        {
          id: 'mempool-auction-and-utxo-model',
          heading: '1. 비트코인 멤풀(Mempool) 경매 원리와 UTXO 모델의 이해',
          paragraphs: [
            '은행 계좌처럼 잔액 숫자 하나를 더하고 빼는 계정 모델(Account Model)과 달리, 비트코인은 현금 지갑 속 지폐와 동전을 주고받는 것과 똑같은 UTXO(Unspent Transaction Output, 미사용 거래 출력값) 모델로 작동합니다. 거래소에서 0.005 BTC씩 10번 출금해 개인 지갑에 모았다면, 지갑 안에 0.05 BTC짜리 덩어리 하나가 있는 것이 아니라 0.005 BTC짜리 디지털 지폐 10장이 들어 있는 셈입니다.',
            '나중에 이 0.05 BTC를 한 번에 다른 주소로 보낼 때는 10장의 UTXO를 모두 트랜잭션의 입력(Input)으로 엮어 서명해야 하므로 데이터 크기(vB, Virtual Bytes)가 1개짜리 UTXO를 보낼 때보다 5배 이상 커집니다. 비트코인 블록 1개의 최대 용량은 약 400만 Weight Units(약 1,000,000 vB ≈ 1 vMB)로 제한되어 있어, 채굴자는 블록 공간을 가장 효율적으로 쓰기 위해 단위 공간당 수수료율(sat/vB)이 높은 트랜잭션부터 우선 채택합니다.',
            '아직 블록에 담기지 못한 트랜잭션들이 대기하는 공간이 바로 멤풀(Mempool)입니다. 시장 급변동이나 온체인 민팅 수요가 몰려 멤풀 대기열이 길어지면 실시간 블록 공간 경매가 치열해져 수수료율이 5 sat/vB에서 80~150 sat/vB 이상으로 급등할 수 있습니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '온체인 트랜잭션 처리 및 저수수료 UTXO 통합 4단계 흐름',
            subtitle: '멤풀 대기열 경매에서 컨펌 확정과 사후 UTXO 관리까지의 순환 구조',
            cols: 4,
            steps: [
              { badge: '1단계 · 전파', title: '멤풀(Mempool) 대기', value: 'vB × sat/vB', desc: '지갑이 서명한 트랜잭션을 노드에 전파하면 아직 블록에 담기지 않은 대기열(멤풀)에 진입합니다.' },
              { badge: '2단계 · 경매', title: '블록 우선순위 경매', value: '상위 ~1 vMB', desc: '채굴자는 약 10분마다 멤풀에서 단위당 수수료율(sat/vB)이 높은 순으로 트랜잭션을 골라 블록을 구성합니다.' },
              { badge: '3단계 · 확정', title: '온체인 컨펌 확정', value: '1~6 컨펌', desc: '블록 채굴 시 1컨펌이 완료되며, 이후 블록이 쌓일수록 재조직(Reorg) 가능성이 0에 수렴합니다.' },
              { badge: '4단계 · 최적화', title: '저수수료 UTXO 통합', value: '5~10 sat/vB', desc: '주말 등 멤풀이 한산할 때 여러 소액 UTXO를 본인 지갑의 새 주소 하나로 합쳐 미래 비용을 절감합니다.' },
            ],
            caption: '※ 급하지 않은 송금이나 통합은 멤풀 혼잡도가 낮을 때 낮은 수수료율로 예약 전송하는 것이 핵심입니다.',
          },
        },
        {
          id: 'address-format-vb-savings',
          heading: '2. 주소 형식별(Legacy·SegWit·Taproot) 입력 크기와 수수료 절감률',
          paragraphs: [
            '같은 1개의 UTXO를 사용하더라도 어떤 비트코인 주소 형식을 쓰느냐에 따라 트랜잭션 크기와 수수료가 극적으로 달라집니다. 2009년 초기 표준인 Legacy(P2PKH, `1...` 시작)는 서명 데이터(Witness)에 할인이 적용되지 않아 입력 1개당 약 148 vB를 차지합니다.',
            '2017년 세그윗(SegWit) 업그레이드 이후 도입된 Native SegWit(Bech32, `bc1q...` 시작)은 서명 영역을 분리해 무게(Weight)를 1/4로 할인받으므로 입력당 크기가 약 68 vB로 절반 이하(-54%)로 줄어듭니다. 2021년 활성화 된 Taproot(Bech32m, `bc1p...` 시작)는 슈노어(Schnorr) 서명을 적용해 단일 서명 입력당 약 57.5 vB까지 경량화(-61%)하며, 멀티시그 거래에서도 단일 서명과 동일한 크기를 유지해 프라이버시와 효율을 동시에 높입니다.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '비트코인 주소 형식별 입력(Input) 1개당 데이터 크기(vB) 비교',
            subtitle: '막대가 짧을수록 블록 공간을 적게 차지해 동일 sat/vB 기준 수수료가 저렴함',
            items: [
              { label: 'Legacy (P2PKH · 1...)', value: '~148 vB (기준)', badge: '절감 0%', pct: 100, colorClass: 'sem-bonds' },
              { label: 'Nested SegWit (P2SH · 3...)', value: '~91 vB', badge: '약 38% 절감', pct: 61, colorClass: 'sem-silver' },
              { label: 'Native SegWit (Bech32 · bc1q...)', value: '~68 vB', badge: '약 54% 절감', pct: 46, colorClass: 'sem-equities' },
              { label: 'Taproot (Bech32m · bc1p...)', value: '~57.5 vB', badge: '약 61% 절감', pct: 39, colorClass: 'sem-btc' },
            ],
            caption: '※ 출력(Output) 1개당 크기는 P2PKH 34 vB, P2WPKH(bc1q) 31 vB, P2TR(bc1p) 43 vB 수준으로, 다중 입력(UTXO 통합)에서 Taproot와 Native SegWit의 절감 효과가 극대화됩니다.',
          },
          table: {
            headers: ['주소 형식', '주소 접두사', '입력 1개 크기', '출력 1개 크기', '거래소 호환성', '권장 활용'],
            rows: [
              ['Legacy (P2PKH)', '1...', '~148 vB', '~34 vB', '100% (구형 표준)', '신규 지갑 생성 비권장 (고비용)'],
              ['Nested SegWit (P2SH)', '3...', '~91 vB', '~32 vB', '매우 높음', '구형 시스템 과도기 호환용'],
              ['Native SegWit (P2WPKH)', 'bc1q...', '~68 vB', '~31 vB', '대부분 거래소 완벽 지원', '개인 장기 보관 표준(최우선 권장)'],
              ['Taproot (P2TR)', 'bc1p...', '~57.5 vB', '~43 vB', '확대 중 (일부 거래소 점검)', '다중 입력 통합·멀티시그·차세대 표준'],
            ],
            note: '※ 현재 국내외 주요 거래소 출금 호환성과 수수료 효율을 모두 고려하면 Native SegWit(bc1q)이 가장 무난한 표준입니다.',
          },
        },
        {
          id: 'utxo-fee-cost-matrix',
          heading: '3. UTXO 개수(1 vs 10 vs 50) × 수수료율 비용 매트릭스',
          paragraphs: [
            'UTXO 관리가 왜 중요한지는 실제 비용 매트릭스를 보면 즉시 체감할 수 있습니다. Native SegWit(`bc1q`) 지갑을 기준으로, 깔끔하게 관리된 단일 UTXO(140 vB)와 매주 소액 출금해 10개(720 vB) 또는 50개(3,440 vB)로 쪼개진 지갑이 혼잡기에 송금할 때의 비용 차이는 수십 배에 달합니다.',
            '특히 강세장 과열이나 온체인 혼잡으로 수수료율이 150 sat/vB까지 치솟을 때 50개의 UTXO를 한 번에 보내려면 516,000 sats(약 70만 원 이상)를 수수료로 지불해야 합니다. 만약 각 UTXO가 20,000 sats짜리 소액이었다면 송금하려는 금액보다 수수료가 더 비싸져 사실상 영구 동결되는 "경제적 더스트(Economic Dust)" 상태에 빠지게 됩니다.',
          ],
          table: {
            headers: ['UTXO 구성 (bc1q 기준)', '5 sat/vB\n(한산·주말)', '20 sat/vB\n(보통)', '80 sat/vB\n(혼잡)', '150 sat/vB\n(극심한 혼잡)'],
            rows: [
              ['1 UTXO (~140 vB)\n단일 송금 기준', '700 sats\n(약 ₩958)', '2,800 sats\n(약 ₩3,830)', '11,200 sats\n(약 ₩15,322)', '21,000 sats\n(약 ₩28,728)'],
              ['10 UTXOs (~720 vB)\n소액 10회 누적', '3,600 sats\n(약 ₩4,925)', '14,400 sats\n(약 ₩19,699)', '57,600 sats\n(약 ₩78,797)', '108,000 sats\n(약 ₩147,744)'],
              ['50 UTXOs (~3,440 vB)\n소액 50회 누적', '17,200 sats\n(약 ₩23,530)', '68,800 sats\n(약 ₩94,118)', '275,200 sats\n(약 ₩376,474)', '516,000 sats\n(약 ₩705,888)'],
            ],
            note: '※ 1 BTC ≈ $95,000 / ₩136,800,000 (USD/KRW 1,440원) 기준 추정치이며, 실제 원화 환산액은 실시간 비트코인 시세와 환율에 따라 변동됩니다.',
          },
          callout: {
            tone: 'info',
            title: '실전 UTXO 적정 크기 기준: 최소 100만 사토시(0.01 BTC) 권장',
            body: '거래소에서 개인 지갑으로 출금할 때는 가급적 0.01 BTC(1,000,000 sats) 이상으로 모아서 한 번에 출금하는 습관이 안전합니다. 수수료율이 150 sat/vB로 급등하더라도 입력 1개당 비용(약 10,200 sats)이 전체 금액의 1% 내외로 통제됩니다.',
          },
        },
        {
          id: 'dust-rbf-cpfp-and-consolidation-rules',
          heading: '4. 더스트(Dust) 예방 · RBF/CPFP 긴급 처리 · 주말 통합 3원칙',
          paragraphs: [
            '만약 수수료를 너무 낮게 설정해 트랜잭션이 멤풀에서 며칠째 멈춰(Stuck) 있다면 당황할 필요 없이 비트코인 프로토콜의 두 가지 표준 기능으로 해결할 수 있습니다. 첫째, 송신자 지갑에서 RBF(Replace-By-Fee, BIP-125)가 켜져 있다면 동일한 입력을 사용하는 새 트랜잭션을 더 높은 수수료율로 재전송해 기존 대기 거래를 즉시 덮어쓸 수 있습니다.',
            '둘째, 이미 송신자가 RBF를 껐거나 본인이 수신자 입장이라면 CPFP(Child-Pays-For-Parent)를 활용합니다. 아직 미확정 상태인 부모 트랜잭션의 출력값(또는 잔돈 출력)을 높은 수수료율로 다시 보내는 자식 트랜잭션을 만들면, 채굴자가 자식 수수료를 얻기 위해 부모와 자식을 한 묶음으로 함께 블록에 포함시킵니다.',
            '장기 보유자가 멤풀이 한산한 주말(통상 토·일요일 UTC 새벽~오전)에 UTXO 통합을 실행할 때는 수수료 절감뿐 아니라 온체인 프라이버시까지 반드시 함께 고려해야 합니다.',
          ],
          bullets: [
            '원칙 1 · 저혼잡 타이밍 선별: 멤풀 차트에서 다음 블록 수수료가 5~10 sat/vB 이하로 내려온 주말이나 비수기 시간대를 선택해 본인 지갑의 새 `bc1q` 주소로 자기 자신에게 송금(Self-Send)하여 통합합니다.',
            '원칙 2 · KYC / 비KYC 출처 분리: 실명 인증 거래소에서 출금한 KYC UTXO와 P2P·채굴 등으로 획득한 비KYC UTXO를 하나의 통합 트랜잭션에 섞으면 온체인 분석상 동일 소유주로 영구 연결되므로 반드시 라벨링(Coin Control)해 분리 보관합니다.',
            '원칙 3 · 과도한 단일 거대 UTXO 지양: 모든 자산을 단 1개의 UTXO로만 합쳐 두면 추후 소액 결제 시 전체 잔액 규모가 상대방에게 노출될 수 있으므로, 보관 규모에 맞춰 0.05~0.5 BTC 등 목적별 여러 덩어리로 균형 있게 관리합니다.',
          ],
          callout: {
            tone: 'warn',
            title: '거래소 정액 출금 수수료와 온체인 수수료의 차이',
            body: '중앙화 거래소가 부과하는 출금 수수료(예: 0.0002 BTC)는 거래소가 내부 배치(Batching) 비용과 운영 마진을 반영해 고정 책정하는 금액이며, 개인 지갑 간 전송 시 직접 설정하는 실시간 sat/vB 온체인 수수료와는 별개입니다.',
          },
        },
      ],
      faqs: [
        {
          q: '100만 원을 보낼 때와 10억 원을 보낼 때 비트코인 온체인 수수료가 다른가요?',
          a: '아니요. 비트코인 수수료는 송금 금액이 아니라 트랜잭션의 데이터 크기(vB)에만 비례합니다. 10억 원이라도 단일 UTXO 1개로 보내면 140 vB 수준에 불과하지만, 100만 원이라도 소액 UTXO 30개를 긁어모아 보내면 수수료가 15배 이상 비싸집니다.',
        },
        {
          q: '수수료를 너무 낮게 설정해서 멤풀에서 며칠째 컨펌이 안 되면 비트코인이 사라지나요?',
          a: '절대 사라지지 않습니다. 트랜잭션은 컨펌되거나(RBF/CPFP로 가속 가능), 약 2주 이상 멤풀에서 처리되지 않으면 노드 메모리에서 자동 탈락(Drop)되어 원래 송신 지갑 잔액으로 돌아옵니다.',
        },
        {
          q: 'UTXO 통합은 얼마나 자주 해야 하나요?',
          a: '주기적으로 매달 할 필요는 없습니다. 소액 출금이 5~10개 이상 누적되었고 멤풀 수수료율이 10 sat/vB 이하로 한산할 때 분기별 혹은 반기별로 한 번씩 묶어주는 것만으로도 충분합니다.',
        },
        {
          q: '지금 당장 Native SegWit(bc1q)에서 Taproot(bc1p)으로 모든 자산을 옮겨야 하나요?',
          a: '급하게 옮길 필요는 없습니다. Native SegWit(bc1q)만으로도 이미 Legacy 대비 54%의 수수료 절감 효과를 누리고 있으며 모든 주요 거래소와 지갑에서 완벽 호환됩니다. 멤풀이 아주 저렴할 때 신규 적립분이나 멀티시그 구성에서 점진적으로 Taproot를 활용해도 충분합니다.',
        },
      ],
      cta: {
        title: '온체인 수수료(sats)의 실시간 법정화폐 가치를 바로 계산하세요',
        desc: '송금·UTXO 통합 전 예상 수수료(sats)가 현재 원화·달러·엔화로 얼마인지 SatsPulse 사토시 변환기에서 즉시 확인할 수 있습니다.',
        btnLabel: '사토시 변환기 열기 →',
      },
      relatedCards: [
        { tag: '보안·실전', title: '비트코인 셀프 커스터디 보안 원칙', desc: '하드웨어 월렛·금속 시드 백업과 안전한 거래소 출금 체크리스트', href: '/guides/bitcoin-self-custody-guide/' },
        { tag: '단위·전략', title: '사토시(Sats) 단위와 2,100만 BTC', desc: 'sat/vB 수수료 단위의 기초가 되는 1억 사토시 체계 이해', href: '/guides/satoshi-unit-guide/' },
        { tag: '밸류에이션', title: '비트코인 반감기와 공급 충격', desc: '블록 보조금 축소 이후 온체인 수수료 시장의 장기적 역할', href: '/guides/bitcoin-halving-cycle/' },
        { tag: '실시간 도구', title: '사토시(Sats) 변환기', desc: 'KRW·USD·JPY 법정화폐와 Sats·BTC 실시간 양방향 환산', href: '/tools/sats/' },
      ],
    },
    en: {
      title: 'Bitcoin On-Chain Fees (sat/vB), Mempool & UTXO Consolidation Guide',
      shortTitle: 'Mempool, UTXO & On-Chain Fees',
      description: 'Learn the Bitcoin fee formula (vB × sat/vB), mempool block space auctions, Native SegWit vs. Taproot vByte savings, the UTXO count × fee-rate cost matrix, dust prevention, RBF/CPFP fee bumping, and weekend UTXO consolidation best practices.',
      categoryLabel: 'Security & Practice',
      eyebrow: 'SatsPulse Deep-Dive #13',
      heroAlt: 'SatsPulse illustration explaining Bitcoin mempool fee auctions and consolidating fragmented UTXOs during low-fee windows',
      heroCaption: 'Bitcoin on-chain fees scale with transaction data weight (vB), not dollar value—making address format selection and low-fee UTXO consolidation essential.',
      summaryBullets: [
        'On-chain fees equal Transaction Virtual Size (vB) × Fee Rate (sat/vB), completely independent of the BTC value sent.',
        'Native SegWit (bc1q) and Taproot (bc1p) cut input weight by ~54% and ~61% respectively compared to Legacy (1...) addresses.',
        'Spending 50 fragmented UTXOs at 150 sat/vB costs ~516,000 sats (~$490), illustrating why preventing economic dust matters.',
        'Consolidate small UTXOs during quiet 5–10 sat/vB weekend windows using Coin Control while keeping KYC and non-KYC funds strictly separated.',
      ],
      formula: {
        label: 'Bitcoin On-Chain Transaction Fee Formula',
        expr: 'On-Chain Fee (sats) = Transaction Size (vB) × Fee Rate (sat/vB)',
        note: 'Size (vB) ≈ Header (10.5 vB) + Inputs × (Input vB) + Outputs × (Output vB) — identical for $100 or $10M if UTXO count matches',
      },
      sections: [
        {
          id: 'mempool-auction-and-utxo-model',
          heading: '1. Mempool Block Space Auctions & The UTXO Model',
          paragraphs: [
            'Unlike bank accounts that update a single balance ledger, Bitcoin uses the Unspent Transaction Output (UTXO) model—similar to physical bills in a wallet. Ten separate 0.005 BTC withdrawals sit as ten distinct UTXOs rather than one 0.05 BTC coin.',
            'Spending all ten UTXOs together requires ten cryptographic signatures, expanding transaction virtual bytes (vB) more than fivefold. Because each block fits roughly 1,000,000 vB (~1 vMB), miners prioritize waiting mempool transactions by the highest sat/vB bid.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'On-Chain Fee Auction & UTXO Consolidation Lifecycle',
            subtitle: 'From mempool broadcast to confirmation and low-fee UTXO maintenance',
            cols: 4,
            steps: [
              { badge: 'Step 1 · Broadcast', title: 'Mempool Queue', value: 'vB × sat/vB', desc: 'Signed transactions broadcast to Bitcoin nodes wait in the mempool queue for block inclusion.' },
              { badge: 'Step 2 · Auction', title: 'Block Priority Bid', value: 'Top ~1 vMB', desc: 'Miners fill each ~10-minute block with the highest sat/vB transactions to maximize fee revenue.' },
              { badge: 'Step 3 · Confirm', title: 'On-Chain Settlement', value: '1–6 Confirms', desc: 'Inclusion yields 1 confirmation; each subsequent block exponentially hardens finality.' },
              { badge: 'Step 4 · Optimize', title: 'Low-Fee Consolidation', value: '5–10 sat/vB', desc: 'During quiet weekends, merge small UTXOs into one clean output to slash future spending costs.' },
            ],
            caption: '※ Non-urgent transfers and consolidations save the most when timed for quiet mempool windows.',
          },
        },
        {
          id: 'address-format-vb-savings',
          heading: '2. Legacy vs. SegWit vs. Taproot Input Weight & Fee Savings',
          paragraphs: [
            'Address format directly determines transaction weight. Legacy P2PKH (1...) receives no witness discount (~148 vB per input). Native SegWit P2WPKH (bc1q...) discounts witness data by 75%, slashing input size to ~68 vB (-54%). Taproot P2TR (bc1p...) leverages Schnorr signatures to reach ~57.5 vB (-61%) and keeps multisig spends compact and private.',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'Bitcoin Input Weight (vB) by Address Format',
            subtitle: 'Smaller virtual byte weight translates directly into lower fees at any sat/vB rate',
            items: [
              { label: 'Legacy (P2PKH · 1...)', value: '~148 vB (Baseline)', badge: '0% Saved', pct: 100, colorClass: 'sem-bonds' },
              { label: 'Nested SegWit (P2SH · 3...)', value: '~91 vB', badge: '~38% Saved', pct: 61, colorClass: 'sem-silver' },
              { label: 'Native SegWit (Bech32 · bc1q...)', value: '~68 vB', badge: '~54% Saved', pct: 46, colorClass: 'sem-equities' },
              { label: 'Taproot (Bech32m · bc1p...)', value: '~57.5 vB', badge: '~61% Saved', pct: 39, colorClass: 'sem-btc' },
            ],
            caption: '※ Output sizes are ~34 vB (Legacy), ~31 vB (bc1q), and ~43 vB (bc1p); savings compound rapidly in multi-input consolidations.',
          },
          table: {
            headers: ['Address Format', 'Prefix', 'Input Size', 'Output Size', 'Exchange Support', 'Recommendation'],
            rows: [
              ['Legacy (P2PKH)', '1...', '~148 vB', '~34 vB', '100% (legacy)', 'Avoid for new wallets (highest fees)'],
              ['Nested SegWit (P2SH)', '3...', '~91 vB', '~32 vB', 'Very High', 'Legacy compatibility bridge only'],
              ['Native SegWit (P2WPKH)', 'bc1q...', '~68 vB', '~31 vB', 'Universal modern standard', 'Primary standard for personal custody'],
              ['Taproot (P2TR)', 'bc1p...', '~57.5 vB', '~43 vB', 'Broad & growing', 'Ideal for multi-input & modern multisig'],
            ],
            note: '※ Native SegWit (bc1q) offers the best blend of universal exchange withdrawal compatibility and low fees today.',
          },
        },
        {
          id: 'utxo-fee-cost-matrix',
          heading: '3. UTXO Count (1 vs. 10 vs. 50) × Fee-Rate Cost Matrix',
          paragraphs: [
            'The cost matrix below compares Native SegWit (bc1q) transaction fees across 1, 10, and 50 UTXOs under four mempool regimes. At 150 sat/vB, spending 50 tiny UTXOs costs 516,000 sats (~$490), easily exceeding the value of micro-withdrawals and rendering them unspendable economic dust.',
          ],
          table: {
            headers: ['UTXO Count (bc1q)', '5 sat/vB\n(Quiet)', '20 sat/vB\n(Normal)', '80 sat/vB\n(Busy)', '150 sat/vB\n(Congested)'],
            rows: [
              ['1 UTXO (~140 vB)\nStandard spend', '700 sats\n(~$0.67)', '2,800 sats\n(~$2.66)', '11,200 sats\n(~$10.64)', '21,000 sats\n(~$19.95)'],
              ['10 UTXOs (~720 vB)\n10 small withdrawals', '3,600 sats\n(~$3.42)', '14,400 sats\n(~$13.68)', '57,600 sats\n(~$54.72)', '108,000 sats\n(~$102.60)'],
              ['50 UTXOs (~3,440 vB)\n50 small withdrawals', '17,200 sats\n(~$16.34)', '68,800 sats\n(~$65.36)', '275,200 sats\n(~$261.44)', '516,000 sats\n(~$490.20)'],
            ],
            note: '※ Estimated at 1 BTC ≈ $95,000 ($0.00095 per sat). Actual USD cost varies with live BTC price.',
          },
          callout: {
            tone: 'info',
            title: 'Practical Minimum UTXO Rule: Target ≥ 1,000,000 Sats (0.01 BTC)',
            body: 'Batch exchange withdrawals to at least 0.01 BTC (1M sats) whenever practical so that even a 150 sat/vB spike keeps input spend costs near ~1%.',
          },
        },
        {
          id: 'dust-rbf-cpfp-and-consolidation-rules',
          heading: '4. Dust Prevention, RBF/CPFP Rescue & Three Consolidation Rules',
          paragraphs: [
            'If a low-fee transaction stalls in the mempool, two built-in mechanisms accelerate confirmation: RBF (Replace-By-Fee) lets the sender rebroadcast with a higher sat/vB rate, while CPFP (Child-Pays-For-Parent) lets the recipient spend the unconfirmed output with a high fee so miners package both together.',
          ],
          bullets: [
            'Rule 1 · Time quiet weekends: Consolidate via self-send to a fresh bc1q address when next-block fees dip to 5–10 sat/vB.',
            'Rule 2 · Isolate KYC vs. Non-KYC UTXOs: Never merge KYC exchange outputs with non-KYC coins in one transaction; label UTXOs with Coin Control to preserve privacy.',
            'Rule 3 · Keep balanced denominations: Avoid merging your entire stack into a single giant UTXO that exposes your total holdings during future payments.',
          ],
          callout: {
            tone: 'warn',
            title: 'Exchange Withdrawal Fees vs. Live On-Chain sat/vB',
            body: 'Flat exchange withdrawal fees reflect platform batching and operational markup and differ from the live sat/vB market rate you set in a self-custody wallet.',
          },
        },
      ],
      faqs: [
        {
          q: 'Does sending $1,000,000 in Bitcoin cost more in fees than sending $100?',
          a: 'No. Fees depend purely on transaction data size (vB) and sat/vB rate. A single-UTXO $1M transfer costs far less than a $100 transfer assembled from 30 tiny UTXOs.',
        },
        {
          q: 'Are my coins lost if a low-fee transaction stays unconfirmed for days?',
          a: 'Never. You can accelerate it via RBF or CPFP, or if it remains unconfirmed for ~2 weeks, nodes drop it from the mempool and funds remain intact in the sender wallet.',
        },
        {
          q: 'How often should I consolidate UTXOs?',
          a: 'Quarterly or semi-annually is plenty—whenever you accumulate 5–10+ small UTXOs and mempool rates drop below 10 sat/vB.',
        },
        {
          q: 'Do I need to migrate immediately from Native SegWit (bc1q) to Taproot (bc1p)?',
          a: 'No rush. Native SegWit already saves ~54% over Legacy with near-universal support; adopt Taproot gradually during low-fee windows.',
        },
      ],
      cta: {
        title: 'Convert On-Chain Fee Estimates (Sats) to Fiat Instantly',
        desc: 'Check the live fiat value of your estimated transaction or UTXO consolidation fee in SatsPulse Sats Converter.',
        btnLabel: 'Open Sats Converter →',
      },
      relatedCards: [
        { tag: 'Security & Practice', title: 'Bitcoin Self-Custody Security', desc: 'Hardware wallets, steel seed backups, and safe withdrawal checklists', href: '/guides/bitcoin-self-custody-guide/' },
        { tag: 'Units & Strategy', title: 'Satoshi (Sats) Unit System', desc: 'Understand the 100M sats scale behind sat/vB fee pricing', href: '/guides/satoshi-unit-guide/' },
        { tag: 'Valuation', title: 'Bitcoin Halving & Supply Shock', desc: 'Why on-chain fee markets grow more critical as block subsidies shrink', href: '/guides/bitcoin-halving-cycle/' },
        { tag: 'Live Tool', title: 'Sats Converter', desc: 'Instant two-way KRW, USD, JPY, Sats, and BTC conversion', href: '/tools/sats/' },
      ],
    },
    ja: {
      title: 'ビットコインオンチェーン手数料(sat/vB)・メンプール・UTXO統合管理実践ガイド',
      shortTitle: 'オンチェーン手数料・メンプール・UTXO管理',
      description: '手数料公式(vB×sat/vB)とメンプール競売、Legacy/SegWit/Taprootの入力サイズ削減率、UTXO数×手数料率コストマトリクス、ダスト防止・RBF/CPFP対処・週末低混雑統合3原則を実践解説。',
      categoryLabel: 'セキュリティ・実践',
      eyebrow: 'SatsPulse 深掘りガイド #13',
      heroAlt: 'ビットコインのメンプール待機列と低手数料帯でのUTXO統合プロセスを図解したSatsPulseイラスト',
      heroCaption: 'ビットコインのオンチェーン手数料は送金額ではなくデータ容量(vB)に比例するため、アドレス形式と低混雑時のUTXO統合がコストを左右します。',
      summaryBullets: [
        'オンチェーン手数料は送金額(BTC)ではなく「仮想バイトサイズ(vB) × 手数料率(sat/vB)」で決まります。',
        '旧Legacy(1...)比でNative SegWit(bc1q)は約54%、Taproot(bc1p)は約61%入力サイズを削減します。',
        '小口出金を50回積み上げると高混雑時(150 sat/vB)に516,000 sats(約7.6万円)もの手数料がかかり、ダスト化リスクが高まります。',
        '週末の5〜10 sat/vB帯に計画的にUTXOを統合しつつ、KYC取引所出金分と非KYC資金は混ぜないプライバシー分離を徹底します。',
      ],
      formula: {
        label: 'ビットコイン オンチェーン手数料計算式',
        expr: 'オンチェーン手数料(sats) = トランザクションサイズ(vB) × 手数料率(sat/vB)',
        note: 'サイズ(vB) ≈ ヘッダ(10.5 vB) + 入力数×(入力vB) + 出力数×(出力vB) — 送金額の大小とは無関係',
      },
      sections: [
        {
          id: 'mempool-auction-and-utxo-model',
          heading: '1. メンプール(Mempool)ブロック空間競売とUTXOモデル',
          paragraphs: [
            'ビットコインは銀行口座型ではなく現金の紙幣に似たUTXO(未使用取引出力)モデルを採用しています。0.005 BTCを10回に分けて出金すると10枚のUTXOが別々に保管され、まとめて送金する際は10回分の署名データが必要になり容量(vB)が膨らみます。',
            '1ブロックの容量は約1 vMBに制限されているため、マイナーはメンプール待機列からsat/vBが高い取引を優先採用します。混雑期に小口UTXOが多いほど送金コストが急増します。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'メンプール競売から低手数料UTXO統合までの4段階フロー',
            subtitle: 'ブロックスペース競売と計画的UTXO最適化サイクル',
            cols: 4,
            steps: [
              { badge: '1 · 伝播', title: 'メンプール待機', value: 'vB × sat/vB', desc: '署名済み取引がノードへ伝播し、未承認待機列(メンプール)に入ります。' },
              { badge: '2 · 競売', title: 'ブロック優先競売', value: '上位約1 vMB', desc: '約10分ごとにsat/vBが高い取引から順にブロックへ格納されます。' },
              { badge: '3 · 確定', title: 'オンチェーン承認', value: '1〜6承認', desc: 'ブロック格納で1承認となり、後続ブロックが重なるほど不可逆性が高まります。' },
              { badge: '4 · 統合', title: '低混雑UTXO統合', value: '5〜10 sat/vB', desc: '週末など閑散期に複数小口UTXOを自分の新アドレス1つへ束ね将来のコストを圧縮します。' },
            ],
            caption: '※ 急ぎでない送金や統合はメンプール閑散期を狙うのが基本です。',
          },
        },
        {
          id: 'address-format-vb-savings',
          heading: '2. アドレス形式別(Legacy・SegWit・Taproot)のサイズと削減率',
          paragraphs: [
            'Legacy(1...)は入力1件あたり約148 vBを消費しますが、Native SegWit(bc1q...)は約68 vB(-54%)、Taproot(bc1p...)はシュノア署名により約57.5 vB(-61%)まで軽量化されます。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: 'アドレス形式別の入力(Input)1件あたりサイズ(vB)比較',
            subtitle: '容量が小さいほど同一sat/vBあたりの手数料が安くなる',
            items: [
              { label: 'Legacy (P2PKH · 1...)', value: '約148 vB (基準)', badge: '削減 0%', pct: 100, colorClass: 'sem-bonds' },
              { label: 'Nested SegWit (P2SH · 3...)', value: '約91 vB', badge: '約38%削減', pct: 61, colorClass: 'sem-silver' },
              { label: 'Native SegWit (Bech32 · bc1q...)', value: '約68 vB', badge: '約54%削減', pct: 46, colorClass: 'sem-equities' },
              { label: 'Taproot (Bech32m · bc1p...)', value: '約57.5 vB', badge: '約61%削減', pct: 39, colorClass: 'sem-btc' },
            ],
            caption: '※ 多数の入力をまとめるUTXO統合時ほどNative SegWit・Taprootの節約効果が顕著になります。',
          },
          table: {
            headers: ['アドレス形式', '接頭辞', '入力サイズ', '出力サイズ', '取引所対応', '推奨用途'],
            rows: [
              ['Legacy (P2PKH)', '1...', '約148 vB', '約34 vB', '100% (旧規格)', '新規利用非推奨(高コスト)'],
              ['Nested SegWit (P2SH)', '3...', '約91 vB', '約32 vB', '非常に高い', '旧システム互換用途'],
              ['Native SegWit (P2WPKH)', 'bc1q...', '約68 vB', '約31 vB', '主要取引所標準', '個人自己保管の最優先標準'],
              ['Taproot (P2TR)', 'bc1p...', '約57.5 vB', '約43 vB', '順次拡大中', '多数入力統合・次世代マルチシグ'],
            ],
            note: '※ 取引所互換性と手数料効率のバランスから、現在はNative SegWit(bc1q)が最も実用的です。',
          },
        },
        {
          id: 'utxo-fee-cost-matrix',
          heading: '3. UTXO個数(1 vs 10 vs 50) × 手数料率コストマトリクス',
          paragraphs: [
            'Native SegWit(bc1q)基準で、1個・10個・50個のUTXOを混雑度別に送金した際のコスト比較です。50個の小口UTXOを150 sat/vBの混雑期に動かすと516,000 sats(約¥75,981)に達し、小額残高が手数料負けする経済的ダスト(Dust)に陥ります。',
          ],
          table: {
            headers: ['UTXO構成 (bc1q基準)', '5 sat/vB\n(閑散・週末)', '20 sat/vB\n(通常)', '80 sat/vB\n(混雑)', '150 sat/vB\n(極度混雑)'],
            rows: [
              ['1 UTXO (約140 vB)\n標準送金', '700 sats\n(約 ¥103)', '2,800 sats\n(約 ¥412)', '11,200 sats\n(約 ¥1,649)', '21,000 sats\n(約 ¥3,092)'],
              ['10 UTXOs (約720 vB)\n小口10回蓄積', '3,600 sats\n(約 ¥530)', '14,400 sats\n(約 ¥2,120)', '57,600 sats\n(約 ¥8,482)', '108,000 sats\n(約 ¥15,903)'],
              ['50 UTXOs (約3,440 vB)\n小口50回蓄積', '17,200 sats\n(約 ¥2,533)', '68,800 sats\n(約 ¥10,131)', '275,200 sats\n(約 ¥40,523)', '516,000 sats\n(約 ¥75,981)'],
            ],
            note: '※ 1 BTC ≈ $95,000 / ¥14,725,000 (USD/JPY 155円) 基準の概算であり、実際の円換算額は相場と為替で変動します。',
          },
          callout: {
            tone: 'info',
            title: '実戦UTXOサイズ目安：最低0.01 BTC (100万sats) 以上',
            body: '取引所からの出金は可能な限り0.01 BTC以上にまとめて実行すると、150 sat/vBの高騰期でも入力1件あたりコストを約1%前後に抑えられます。',
          },
        },
        {
          id: 'dust-rbf-cpfp-and-consolidation-rules',
          heading: '4. ダスト防止・RBF/CPFP緊急対処・週末統合3原則',
          paragraphs: [
            '手数料不足で送金が滞留した場合は、送信側が手数料を上乗せ再送するRBF(Replace-By-Fee)、または受信側が未承認出力を高手数料で使うCPFP(Child-Pays-For-Parent)で承認を加速できます。',
          ],
          bullets: [
            '原則1・週末低混雑帯を狙う：5〜10 sat/vB以下へ低下した週末に自分の新bc1qアドレスへ自己送金して統合。',
            '原則2・KYC/非KYC分離：本人確認済み取引所出金分と非KYC資金を同一トランザクションに混ぜず、Coin Controlでラベル管理。',
            '原則3・単一巨大UTXO回避：全資産を1本にまとめず、決済時の残高露出を防ぐため適度な複数サイズで保持。',
          ],
          callout: {
            tone: 'warn',
            title: '取引所の固定出金手数料とオンチェーンsat/vBの違い',
            body: '取引所の定額出金手数料は運営設定値であり、個人ウォレットから直接指定するリアルタイムsat/vB手数料とは仕組みが異なります。',
          },
        },
      ],
      faqs: [
        {
          q: '10万円送る場合と1億円送る場合でオンチェーン手数料は変わりますか？',
          a: 'いいえ。金額ではなくデータサイズ(vB)のみで決まります。1億円でも1 UTXOなら安価ですが、10万円でも30個の小口UTXOを集めると高額になります。',
        },
        {
          q: '手数料が低すぎて数日未承認のままだとBTCは消えますか？',
          a: '消えません。RBF/CPFPで加速でき、約2週間未処理ならメンプールから自動解放されて元の残高に戻ります。',
        },
        {
          q: 'UTXO統合はどのくらいの頻度で行うべきですか？',
          a: '小口UTXOが5〜10個以上溜まり、メンプールが10 sat/vB以下に落ち着いた四半期〜半期ごとのタイミングで十分です。',
        },
        {
          q: '今すぐbc1qからTaproot(bc1p)へ全額移行すべきですか？',
          a: '急ぐ必要はありません。bc1qはすでに54%削減と高い互換性を備えているため、低混雑期に新規分から段階的に活用すれば十分です。',
        },
      ],
      cta: {
        title: 'オンチェーン手数料(sats)の法定通貨額を即座に試算',
        desc: '送金やUTXO統合前に予想sats手数料の円・ドル換算額をSats換算ツールで確認できます。',
        btnLabel: 'Sats換算ツールを開く →',
      },
      relatedCards: [
        { tag: 'セキュリティ・実践', title: 'ビットコイン自己保管の保安原則', desc: 'ハードウェアウォレット・金属シードと安全な出金手順', href: '/guides/bitcoin-self-custody-guide/' },
        { tag: '単位・戦略', title: 'サトシ(Sats)単位と2,100万BTC', desc: 'sat/vB手数料の基準となる1億Sats体系を理解', href: '/guides/satoshi-unit-guide/' },
        { tag: 'バリュエーション', title: 'ビットコイン半減期と供給ショック', desc: 'ブロック補助金減少後に高まるオンチェーン手数料市場の役割', href: '/guides/bitcoin-halving-cycle/' },
        { tag: 'ライブツール', title: 'Sats換算ツール', desc: 'KRW・USD・JPY法定通貨とSats・BTCの双方向リアルタイム換算', href: '/tools/sats/' },
      ],
    },
    zh: {
      title: '比特币链上手续费(sat/vB)、内存池与 UTXO 合并管理实战指南',
      shortTitle: '链上手续费、内存池与 UTXO 管理',
      description: '系统讲解比特币链上手续费公式(vB × sat/vB)、内存池区块空间竞价、Legacy/SegWit/Taproot 地址输入体积节省率、UTXO 数量×费率成本矩阵，以及防粉尘(Dust)、RBF/CPFP 加速与周末低拥堵合并三原则。',
      categoryLabel: '安全与实务',
      eyebrow: 'SatsPulse 深度指南 #13',
      heroAlt: '演示比特币内存池排队竞价及在低费率时段将零散 UTXO 合并为单一输出的 SatsPulse 指南插图',
      heroCaption: '比特币链上手续费取决于交易数据体积(vB)而非转账金额，选对地址格式并在低拥堵时段合并 UTXO 是控费关键。',
      summaryBullets: [
        '链上手续费等于“交易虚拟字节大小(vB) × 单位费率(sat/vB)”，与转账金额大小完全无关。',
        '相比传统 Legacy(1...)，原生隔离见证(bc1q)与 Taproot(bc1p)可将单个输入体积分别压缩约 54% 与 61%。',
        '若零碎提币累积达 50 个 UTXO，在 150 sat/vB 高拥堵期一次性花费需约 516,000 sats(约 CN¥3,554)，极易形成经济粉尘(Dust)。',
        '建议在周末 5~10 sat/vB 低拥堵窗口主动合并 UTXO，同时坚持 KYC 交易所资金与非 KYC 资金分池隔离的隐私原则。',
      ],
      formula: {
        label: '比特币链上交易手续费公式',
        expr: '链上手续费(sats) = 交易体积(vB) × 费率(sat/vB)',
        note: '交易体积(vB) ≈ 头部(10.5 vB) + 输入数×(单输入vB) + 输出数×(单输出vB) — 转 1,000 元与转 1 亿元在同结构下费用一致',
      },
      sections: [
        {
          id: 'mempool-auction-and-utxo-model',
          heading: '1. 内存池(Mempool)区块空间竞价与 UTXO 模型原理',
          paragraphs: [
            '与银行账户直接加减余额不同，比特币采用类似钱包现金纸币的 UTXO(未花费交易输出)模型。若从交易所分 10 次各提 0.005 BTC，钱包里保存的是 10 张独立的 0.005 BTC 纸币而非一张 0.05 BTC。',
            '日后一次性转出这 0.05 BTC 时，需要为全部 10 个输入签名，导致交易体积(vB)暴增 5 倍以上。由于每个区块容量上限约 1 vMB，矿工会优先从内存池(Mempool)挑选 sat/vB 最高的交易打包，拥堵期零碎 UTXO 将带来沉重手续费。',
          ],
          diagram: {
            type: 'step-cards',
            title: '链上交易打包与低费率 UTXO 合并四阶段流程',
            subtitle: '从内存池广播竞价到区块确认与定期 UTXO 优化闭环',
            cols: 4,
            steps: [
              { badge: '第1步 · 广播', title: '进入内存池排队', value: 'vB × sat/vB', desc: '钱包签名广播后，交易进入全网节点的未确认交易池(Mempool)等待打包。' },
              { badge: '第2步 · 竞价', title: '区块优先级竞拍', value: '前 ~1 vMB', desc: '矿工约每 10 分钟按 sat/vB 从高到低挑选交易填满区块，最大化手续费收益。' },
              { badge: '第3步 · 确认', title: '链上确认落账', value: '1~6 确认', desc: '进入区块即完成 1 次确认，后续区块不断叠加使交易不可逆性趋近 100%。' },
              { badge: '第4步 · 合并', title: '低费率 UTXO 合并', value: '5~10 sat/vB', desc: '在周末低拥堵期将多个零碎 UTXO 自转合并至新地址，大幅降低未来高费期支出。' },
            ],
            caption: '※ 非紧急转账与 UTXO 合并应主动避开链上高峰，在低费率时段执行。',
          },
        },
        {
          id: 'address-format-vb-savings',
          heading: '2. 不同地址格式(Legacy/SegWit/Taproot)体积与省费率对比',
          paragraphs: [
            '地址格式直接影响单笔输入的字节占用：传统 Legacy(1...)无见证折扣，单输入约 148 vB；原生隔离见证 Native SegWit(bc1q...)将见证区权重降至 1/4，单输入缩至约 68 vB(节省 54%)；Taproot(bc1p...)引入 Schnorr 签名进一步压至约 57.5 vB(节省 61%)，并让多签支出更轻量私密。',
          ],
          diagram: {
            type: 'semantic-bars',
            title: '比特币各地址格式单输入(Input)数据体积(vB)对比',
            subtitle: '体积越小，相同 sat/vB 费率下所需支付的总手续费越低',
            items: [
              { label: 'Legacy (P2PKH · 1...)', value: '约 148 vB (基准)', badge: '节省 0%', pct: 100, colorClass: 'sem-bonds' },
              { label: 'Nested SegWit (P2SH · 3...)', value: '约 91 vB', badge: '节省约 38%', pct: 61, colorClass: 'sem-silver' },
              { label: 'Native SegWit (Bech32 · bc1q...)', value: '约 68 vB', badge: '节省约 54%', pct: 46, colorClass: 'sem-equities' },
              { label: 'Taproot (Bech32m · bc1p...)', value: '约 57.5 vB', badge: '节省约 61%', pct: 39, colorClass: 'sem-btc' },
            ],
            caption: '※ 在包含大量输入的 UTXO 合并交易中，Native SegWit 与 Taproot 的省费优势尤为显著。',
          },
          table: {
            headers: ['地址格式', '地址前缀', '单输入体积', '单输出体积', '交易所兼容性', '使用建议'],
            rows: [
              ['Legacy (P2PKH)', '1...', '约 148 vB', '约 34 vB', '100% (旧标准)', '不建议新建使用(费率最高)'],
              ['Nested SegWit (P2SH)', '3...', '约 91 vB', '约 32 vB', '很高', '仅作旧系统过渡兼容'],
              ['Native SegWit (P2WPKH)', 'bc1q...', '约 68 vB', '约 31 vB', '主流平台全面支持', '个人自托管首选标准'],
              ['Taproot (P2TR)', 'bc1p...', '约 57.5 vB', '约 43 vB', '持续普及中', '适合多输入合并与新一代多签'],
            ],
            note: '※ 综合国内外主流交易所提币兼容性与低费率优势，目前 Native SegWit(bc1q)最为稳妥实用。',
          },
        },
        {
          id: 'utxo-fee-cost-matrix',
          heading: '3. UTXO 数量(1 vs 10 vs 50) × 费率成本矩阵',
          paragraphs: [
            '以下按 Native SegWit(bc1q)统计 1、10、50 个 UTXO 在不同内存池拥堵等级下的实际花费。当费率飙升至 150 sat/vB 时，一次性花费 50 个零碎 UTXO 需消耗 516,000 sats(约 CN¥3,554)，极易令小额 UTXO 沦为“手续费高于本金”的经济粉尘(Economic Dust)。',
          ],
          table: {
            headers: ['UTXO 数量 (bc1q)', '5 sat/vB\n(低拥堵/周末)', '20 sat/vB\n(常态)', '80 sat/vB\n(拥堵)', '150 sat/vB\n(极端拥堵)'],
            rows: [
              ['1 UTXO (约 140 vB)\n标准单笔转账', '700 sats\n(约 CN¥4.8)', '2,800 sats\n(约 CN¥19.3)', '11,200 sats\n(约 CN¥77)', '21,000 sats\n(约 CN¥145)'],
              ['10 UTXOs (约 720 vB)\n零碎提币 10 次', '3,600 sats\n(约 CN¥24.8)', '14,400 sats\n(约 CN¥99)', '57,600 sats\n(约 CN¥397)', '108,000 sats\n(约 CN¥744)'],
              ['50 UTXOs (约 3,440 vB)\n零碎提币 50 次', '17,200 sats\n(约 CN¥118)', '68,800 sats\n(约 CN¥474)', '275,200 sats\n(约 CN¥1,895)', '516,000 sats\n(约 CN¥3,554)'],
            ],
            note: '※ 按 1 BTC ≈ $95,000 / CN¥688,750 (USD/CNY ≈ 7.25) 估算，实际人民币折算随实时币价与汇率变动。',
          },
          callout: {
            tone: 'info',
            title: '实务 UTXO 粒度建议：单笔尽量 ≥ 1,000,000 sats (0.01 BTC)',
            body: '从交易所提币至冷钱包时，尽量凑足 0.01 BTC 以上再单次提币，即便未来链上飙至 150 sat/vB，单输入花费占比仍可控制在约 1% 左右。',
          },
        },
        {
          id: 'dust-rbf-cpfp-and-consolidation-rules',
          heading: '4. 防粉尘、RBF/CPFP 应急加速与周末合并三原则',
          paragraphs: [
            '若费率填低导致交易滞留内存池，可借助两项原生机制救场：发送方开启 RBF(Replace-By-Fee)时可直接提高费率重发覆盖原交易；若未开启 RBF 或身为接收方，则可用 CPFP(Child-Pays-For-Parent)以高费率花费未确认输出，促使矿工将父子交易一并打包。',
          ],
          bullets: [
            '原则一 · 选准周末低拥堵窗口：待内存池次块费率降至 5~10 sat/vB 以下时，自转至钱包新生成的 bc1q 地址完成合并。',
            '原则二 · KYC 与非 KYC 严禁混并：将实名交易所提币 UTXO 与非 KYC 资金合并到同一笔交易会永久暴露链上关联，务必使用 Coin Control 打标签隔离。',
            '原则三 · 避免全部合成单一巨额 UTXO：保留若干适中面额，防止日后小额支付时向对方暴露全部持仓规模。',
          ],
          callout: {
            tone: 'warn',
            title: '区分交易所固定提币费与链上实时 sat/vB',
            body: '交易所收取的固定提币费包含其批量打包与运营加成，不同于自托管钱包中按实时内存池市场自主设定的 sat/vB 费率。',
          },
        },
      ],
      faqs: [
        {
          q: '转 100 万元和转 1,000 元的比特币链上手续费一样吗？',
          a: '只要 UTXO 输入与输出数量相同，手续费完全一致。费率只看交易字节体积(vB)，不看转账金额大小。',
        },
        {
          q: '手续费填太低几天没确认，比特币会丢失吗？',
          a: '不会丢失。可通过 RBF 或 CPFP 加速确认；若持续约两周仍未打包，节点会将其移出内存池，资金原封不动留在原钱包中。',
        },
        {
          q: 'UTXO 合并需要多久做一次？',
          a: '无需按月频繁操作，每当零碎 UTXO 累积达到 5~10 个以上且周末费率低于 10 sat/vB 时，按季度或半年整理一次即可。',
        },
        {
          q: '现在需要立刻把 bc1q 里的资产全部迁移到 Taproot(bc1p)吗？',
          a: '不必急于迁移。Native SegWit(bc1q)已具备 54% 省费优势与最佳兼容性，可在低费期或新设多签时逐步过渡至 Taproot。',
        },
      ],
      cta: {
        title: '即时换算链上手续费(sats)的法币成本',
        desc: '转账或合并 UTXO 前，可在 SatsPulse Sats 换算器中快速查看预计手续费对应的法币价值。',
        btnLabel: '打开 Sats 换算器 →',
      },
      relatedCards: [
        { tag: '安全与实务', title: '比特币自托管安全原则', desc: '硬件钱包、金属助记词备份与安全提币核查清单', href: '/guides/bitcoin-self-custody-guide/' },
        { tag: '单位与策略', title: '聪(Sats)单位与 2,100 万上限', desc: '掌握 sat/vB 计费体系背后的 1 亿 Sats 换算基础', href: '/guides/satoshi-unit-guide/' },
        { tag: '估值分析', title: '比特币减半周期与供应冲击', desc: '区块补贴递减后链上手续费市场如何承担长期安全预算', href: '/guides/bitcoin-halving-cycle/' },
        { tag: '实时工具', title: 'Sats 单位换算器', desc: 'KRW、USD、JPY 法币与 Sats、BTC 实时双向换算', href: '/tools/sats/' },
      ],
    },
  },
};
