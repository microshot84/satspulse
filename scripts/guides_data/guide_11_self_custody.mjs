/**
 * Guide #11: Bitcoin Self-Custody vs Exchange Custody — Seed Phrases & Hardware Wallet Security (ko / en / ja / zh)
 */
export const guide11SelfCustody = {
  id: '11',
  slug: 'bitcoin-self-custody-guide',
  category: 'security',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  readMinutes: 9,
  heroImage: '/assets/guides/guide-11-self-custody.webp',
  heroImageLight: '/assets/guides/guide-11-self-custody-light.webp',
  relatedTool: { href: '/tools/sats/' },
  i18n: {
    ko: {
      title: '비트코인 셀프 커스터디(개인 지갑) vs 거래소 보관 — 시드 구문·하드웨어 월렛 보안 원칙',
      shortTitle: '비트코인 셀프 커스터디 보안 원칙',
      description: 'BIP-39 니모닉과 BIP-32/84 키 파생 구조부터 거래소·핫월렛·하드웨어 콜드월렛·멀티시그 4단계 보안 계층, 금속 시드 백업·패스프레이즈·소액 테스트 출금·피싱 차단 수칙, 트래블룰과 상속 설계까지 실전 중심으로 정리합니다.',
      categoryLabel: '보안·실전',
      eyebrow: 'SatsPulse 심층 가이드 #11',
      heroAlt: '거래소 수탁 보관과 개인 하드웨어 월렛·금속 시드 백업 기반 셀프 커스터디 보안 계층을 대비해 시각화한 SatsPulse 가이드 일러스트',
      heroCaption: '비트코인 네트워크에서 소유권의 본질은 계정이 아니라 개인키(Private Key) 통제권이며, 자산 규모가 커질수록 단계적 셀프 커스터디 전환이 필수입니다.',
      summaryBullets: [
        'BIP-39 12/24단어 니모닉은 마스터 시드와 BIP-32/84 계층적 결정론(HD) 경로를 거쳐 모든 개인키와 수신 주소를 수학적으로 복원하는 최상위 열쇠입니다.',
        '거래소 보관은 즉시 매매 편의성이 높지만 거래소 파산·출금 동결·계정 탈취 같은 제3자 수탁 리스크(Counterparty Risk)를 구조적으로 동반합니다.',
        '보유 비중이 커질수록 거래소(유동 자금) → 핫월렛(소액 결제) → 하드웨어 콜드월렛(장기 보유) → 멀티시그(고액·가족 상속) 4단계로 분산해야 합니다.',
        '시드 구문은 디지털 기기(사진·클라우드·메신저)에 절대 저장하지 말고 방화·방수 금속판에 오프라인 각인하며, 출금 전 소액 테스트와 주소 끝자리 대조를 습관화해야 합니다.',
      ],
      formula: {
        label: 'HD 지갑 키 파생 표준 경로 (BIP-39 / BIP-32 / BIP-84)',
        expr: '12/24단어 니모닉(+패스프레이즈) → PBKDF2 마스터 시드(512-bit) → 개인키·네이티브 세그윗 주소(m/84\'/0\'/0\'/0/n)',
        note: '하드웨어 월렛 기기가 파손·분실되어도 동일한 니모닉과 표준 파생 경로만 있으면 다른 호환 지갑에서 100% 자산 복구 가능',
      },
      sections: [
        {
          id: 'custody-principle-and-key-derivation',
          heading: '1. "Not Your Keys, Not Your Coins"와 HD 지갑 키 파생 원리',
          paragraphs: [
            '중앙화 거래소(CEX)에 비트코인을 보관할 때 이용자가 실제로 보유한 것은 블록체인상의 비트코인 자체가 아니라, 거래소가 장부상 기록해 둔 출금 청구권(IOU)입니다. 과거 마운트곡스(Mt. Gox)와 FTX 사태가 증명했듯 거래소 파산, 유동성 경색, 규제에 따른 출금 동결이 발생하면 이용자는 본인의 자산을 즉시 인출할 수 없습니다.',
            '반면 셀프 커스터디(Self-Custody)는 제3자 중개자 없이 오직 본인만이 비트코인 개인키(Private Key)를 생성하고 보관하는 방식입니다. 비트코인 지갑은 실제로 코인을 기기 안에 담아두는 금고가 아니라, 블록체인 UTXO(미사용 거래 출력값)를 이동시킬 수 있는 암호학적 서명 열쇠를 관리하는 장치입니다.',
            '현대 비트코인 지갑은 대부분 BIP-39(니모닉 단어 목록), BIP-32(계층적 결정론 HD 지갑), BIP-84(네이티브 세그윗 `bc1q` 파생 경로) 국제 표준을 따릅니다. 처음 지갑을 초기화할 때 생성되는 12단어 또는 24단어 영문 니모닉은 128~256비트 엔트로피를 사람이 읽고 백업할 수 있게 변환한 표현이며, 이 단어 조합에 선택적 25번째 단어인 패스프레이즈(Passphrase)를 결합해 PBKDF2-HMAC-SHA512 연산을 거치면 512비트 마스터 시드가 도출됩니다.',
          ],
          bullets: [
            '기기 독립적 복원력: 특정 제조사가 폐업하거나 하드웨어 기기가 침수·고장 나더라도 BIP-39/84 표준 시드만 안전하면 타사 호환 지갑에서 잔액을 즉시 복원할 수 있습니다.',
            '단일 실패 지점(SPOF)의 양면성: 셀프 커스터디는 거래소 파산 위험을 제거하는 대신, 시드 분실이나 유출에 대한 100% 책임이 보유자 본인에게 귀속되므로 체계적인 백업 규율이 필수입니다.',
          ],
          diagram: {
            type: 'step-cards',
            title: '비트코인 보관 4단계 보안 계층 (Security Tiers)',
            subtitle: '편의성과 보안성의 균형에 따라 자금 용도별로 계층을 분리하는 실전 구조',
            cols: 4,
            steps: [
              { badge: '1단계 · 거래소', title: '중앙화 거래소(CEX)', value: '유동·단기 매매', desc: '즉시 주문과 원화 입출금에 유리하지만 수탁 리스크가 존재합니다. 단기 매매용 소액만 유지하는 것이 원칙입니다.' },
              { badge: '2단계 · 핫월렛', title: '모바일·데스크톱 지갑', value: '일상·소액 보관', desc: '인터넷 연결 기기에서 개인키를 직접 보유합니다. 지갑 속 현금처럼 소액 결제·라이트닝 충전 용도에 적합합니다.' },
              { badge: '3단계 · 콜드월렛', title: '하드웨어 월렛', value: '장기 핵심 자산', desc: '개인키가 오프라인 보안칩(Secure Element) 밖으로 절대 나가지 않으며, 물리 버튼 확인 후 서명만 전송합니다.' },
              { badge: '4단계 · 멀티시그', title: '다중서명(2-of-3)', value: '고액·가족 상속', desc: '서로 다른 제조사 기기·장소에 키 3개를 분산해 1개 분실·탈취 시에도 자산을 보호하는 기관급 보안 구조입니다.' },
            ],
            caption: '※ 모든 비트코인을 단일 수단에 몰아넣기보다 유동성 필요 비중에 맞춰 1~4단계를 조합하는 계층형 보관 전략이 안전합니다.',
          },
        },
        {
          id: 'four-custody-methods-comparison',
          heading: '2. 4종 보관 방식 6항목 정밀 비교와 비중별 권장 보안 등급',
          paragraphs: [
            '셀프 커스터디는 무조건 가장 복잡한 방식을 택하는 것이 정답이 아닙니다. 보관 금액과 본인의 기술 숙련도, 자금 회수 빈도에 맞지 않는 과도한 보안 설정은 오히려 본인이 복구 절차를 실수해 자산을 영구 동결(Self-Lockout)시키는 역효과를 낳을 수 있습니다.',
            '예를 들어 100만 원 미만의 적립 초기 단계에서는 국내 원화 거래소에서 2단계 인증(OTP)과 출금 주소 화이트리스트를 설정해 적립하다가, 일정 사토시 규모가 모였을 때 한 번에 개인 지갑으로 출금하는 편이 온체인 수수료와 UTXO 관리 측면에서 훨씬 효율적입니다.',
            '반대로 전체 순자산에서 비트코인이 의미 있는 비중을 차지하거나 수년 이상 장기 보유(HODL)할 핵심 물량이라면, 최소한 오프라인 서명이 보장되는 오픈소스 기반 하드웨어 월렛과 금속 시드 백업 체계로 전환해야 합니다.',
          ],
          table: {
            headers: ['보관 방식', '개인키 통제권', '인터넷 노출(공격 표면)', '수탁·파산 리스크', '복구·상속 난이도', '권장 활용 용도'],
            rows: [
              ['중앙화 거래소 (CEX)', '없음 (거래소 수탁)', '상시 온라인 (계정·API)', '높음 (파산·동결 위험)', '낮음 (고객센터·법정 상속)', '단기 매매, 정기 적립 대기 자금'],
              ['모바일·PC 핫월렛', '본인 보유 (단일키)', '상시 온라인 (악성코드 주의)', '없음 (자가 보관)', '보통 (12/24단어 백업)', '소액 결제, 라이트닝 채널, 학습용'],
              ['하드웨어 콜드월렛', '본인 보유 (보안칩 격리)', '오프라인 서명 (극소화)', '없음 (자가 보관)', '보통 (시드+패스프레이즈)', '중장기 핵심 보유 자산(1년 이상)'],
              ['멀티시그 (2-of-3 등)', '본인·분산 키 보유', '완전 격리 + 지리적 분산', '없음 (단일 실패 제거)', '높음 (디스크립터 백업 필수)', '고액 자산, 기업 재무, 세대 간 상속'],
            ],
            note: '※ 하드웨어 월렛 선택 시 펌웨어 오픈소스 여부, 에어갭(QR/microSD) 지원, 보안칩(SE) 구조를 함께 확인하세요.',
          },
          diagram: {
            type: 'gauge-zones',
            title: '포트폴리오 보관 비중별 권장 보안 등급 가이드',
            subtitle: '장기 보유 비중이 높아질수록 오프라인 격리와 분산 백업 강도를 단계적으로 상향',
            value: 78,
            valueLabel: '하드웨어 콜드월렛 + 금속 시드 (장기 투자자 표준)',
            zones: [
              { range: '0 ~ 25점', title: '거래소 수탁 구간', tone: 'red', desc: '소액 적립 초기·단기 트레이딩 자금(전체 BTC의 5~10% 이하). 반드시 하드웨어 OTP와 출금 지연을 활성화하세요.' },
              { range: '26 ~ 55점', title: '모바일 핫월렛 구간', tone: 'orange', desc: '오픈소스 비트코인 전용 핫월렛으로 일상 결제 및 소액 테스트 출금 연습에 적합한 단계입니다.' },
              { range: '56 ~ 85점', title: '하드웨어 콜드월렛 구간', tone: 'blue', desc: '장기 보유 핵심 자산의 표준. 오프라인 서명 기기 + 방화 금속 시드 백업 + 선택적 패스프레이즈 조합을 권장합니다.' },
              { range: '86 ~ 100점', title: '멀티시그 분산 보관 구간', tone: 'green', desc: '고액 자산 및 가족 상속 대비. 서로 다른 제조사 기기와 지리적 분산 2-of-3 구조에 출력 디스크립터 백업을 결합합니다.' },
            ],
            caption: '※ 본 점수는 보안 성숙도 개념 모델이며, 자신의 복구 리허설 능력 범위 안에서 단계적으로 상향해야 합니다.',
          },
        },
        {
          id: 'seed-backup-passphrase-and-anti-phishing',
          heading: '3. 금속 시드 백업·패스프레이즈(25번째 단어)와 피싱·중고 기기 차단 수칙',
          paragraphs: [
            '셀프 커스터디 사고의 대다수는 비트코인 암호 체계가 뚫려서 발생하는 것이 아니라, 시드 구문 유출(디지털 촬영·피싱 입력) 또는 물리적 훼손(화재·침수·종이 분실)에서 비롯됩니다. 종이에 연필로 적어 둔 시드 카드는 습기와 화재에 취약하므로, 장기 보관 시에는 스테인리스강이나 티타늄 소재의 금속 시드 플레이트에 타각·각인해 두는 것이 표준입니다.',
            '보안을 한 단계 더 강화하고 싶다면 BIP-39 표준의 선택 기능인 패스프레이즈(Passphrase, 흔히 "25번째 단어")를 활용할 수 있습니다. 기존 12/24단어 시드에 본인이 설정한 문자열을 추가하면 완전히 독립된 새로운 숨김 지갑(Hidden Wallet)이 생성됩니다. 만약 누군가 금속판에 적힌 24단어를 훔쳐보더라도 패스프레이즈를 모르면 숨김 지갑의 핵심 자산에는 접근할 수 없으며, 기본 지갑에 소액을 넣어두는 디코이(Decoy) 방어까지 가능합니다.',
            '단, 패스프레이즈는 오타 한 글자나 대소문자·공백 차이만 있어도 전혀 다른 빈 지갑이 열립니다. 따라서 머릿속 암기에만 의존하지 말고 시드 금속판과 물리적으로 분리된 안전한 장소에 별도 기록해 두어야 합니다.',
          ],
          bullets: [
            '디지털 흔적 절대 금지: 시드 구문을 스마트폰 카메라로 촬영하거나 클라우드(iCloud·Google Drive), 메모 앱, 이메일, 프린터에 입력·출력하는 순간 콜드월렛의 오프라인 보안은 무력화됩니다.',
            '공식 직구 및 봉인 확인: 하드웨어 월렛은 중고 거래나 비공식 오픈마켓을 피하고 반드시 제조사 공식 스토어에서 구매하세요. 개봉 시 이미 인쇄된 시드 카드가 동봉되어 있다면 100% 사전 세팅 사기(Pre-seeded Scam)입니다.',
            '소액 테스트 출금과 화면 대조: 신규 지갑으로 거액을 보내기 전 반드시 최소 출금 단위로 테스트 송금을 완료하고, PC 모니터가 아닌 하드웨어 월렛 본체 액정에서 수신 주소 앞·뒤 6자리 이상을 직접 눈으로 확인하세요.',
            '복구 리허설(Dry-Run): 소액 테스트 입금 후 의도적으로 지갑을 초기화하거나 호환 검증 기능을 사용해 본인이 백업한 시드로 동일한 주소가 정확히 복원되는지 확인한 뒤 본 물량을 이체하세요.',
          ],
          callout: {
            tone: 'warn',
            title: '가짜 지갑 앱·고객센터 사칭 피싱 주의',
            body: '어떠한 하드웨어 월렛 제조사나 거래소 고객센터도 절대 12/24단어 시드 구문 입력을 요구하지 않습니다. "펌웨어 긴급 동기화" 또는 "지갑 인증" 명목으로 웹사이트나 앱에 시드 단어를 타이핑하도록 유도하는 페이지는 예외 없이 자산 탈취 피싱입니다.',
          },
        },
        {
          id: 'travel-rule-and-inheritance-planning',
          heading: '4. 한국 트래블룰(Travel Rule) 개인 지갑 등록과 가족 상속 설계',
          paragraphs: [
            '한국 원화 마켓 거래소(업비트·빗썸·코인원 등)에서 개인 지갑으로 100만 원 이상의 비트코인을 출금할 때는 특정금융정보법상 트래블룰(Travel Rule)에 따라 개인 지갑 소유주 본인 확인(화이트리스트 등록) 절차를 거쳐야 합니다. 거래소별로 지원하는 개인 지갑 앱과 서명 검증 방식(메시지 서명 또는 화면 캡처 심사)이 다르므로 출금 전 해당 거래소의 최신 지원 지갑 목록을 확인해야 합니다.',
            '개인 지갑 출금을 반복할 때 소액으로 너무 자주 쪼개서 보내면 지갑 안에 수많은 소액 조각(UTXO)이 쌓여 향후 수수료 급등기에 출금 비용이 폭증할 수 있습니다. 거래소에서 일정 금액(예: 0.01 BTC 이상)이 모일 때마다 계획적으로 출금하고, 수수료가 저렴한 주말 시간대를 활용하는 습관이 장기 비용을 크게 줄여줍니다.',
            '마지막으로 많은 장기 보유자가 간과하는 영역이 상속 및 비상 복구 계획(Inheritance Plan)입니다. 보유자 본인만 시드 보관 위치와 패스프레이즈 존재 여부를 알고 있다면, 예기치 못한 사고 발생 시 가족은 단 1사토시도 회수하지 못합니다. 시드 단어 자체를 유언장에 공개하는 대신, 신뢰할 수 있는 가족에게 "지갑 기기 위치, 백업 금속판 위치, 복구 절차 안내서"를 분리 전달하고 정기적으로 점검하는 거버넌스가 필요합니다.',
          ],
          callout: {
            tone: 'tip',
            title: '실전 셀프 커스터디 첫 걸음 체크리스트',
            body: '① 공식 경로로 하드웨어 월렛 확보 → ② 오프라인에서 24단어 생성 및 금속판 각인 → ③ 소액 테스트 입금 후 지갑 초기화·복구 리허설 검증 → ④ 거래소 개인 지갑 화이트리스트 등록 → ⑤ 일정 UTXO 단위로 분할 이전 및 SatsPulse 사토시 변환기로 보유량 점검 순서를 따르세요.',
          },
        },
      ],
      faqs: [
        {
          q: '하드웨어 월렛 회사가 망하거나 기기가 고장 나면 내 비트코인도 사라지나요?',
          a: '아니요. 비트코인은 하드웨어 기기 내부가 아니라 비트코인 블록체인 네트워크에 기록되어 있습니다. BIP-39 표준 12/24단어 시드 구문(및 설정했다면 패스프레이즈)만 안전하게 보관하고 있다면, 다른 제조사의 호환 하드웨어 월렛이나 오픈소스 지갑에 시드를 입력해 자산을 100% 복원할 수 있습니다.',
        },
        {
          q: '12단어 시드와 24단어 시드 중 어느 것을 써야 안전한가요?',
          a: '12단어는 128비트, 24단어는 256비트 엔트로피를 제공합니다. 현재 암호학 기준으로 128비트(2^128) 역시 전 세계 슈퍼컴퓨터를 동원해도 무차별 대입이 사실상 불가능한 수준이지만, 하드웨어 월렛의 기본 설정이 24단어라면 그대로 사용하되 받아쓰기 오류 방지를 위해 반드시 복구 검증 테스트를 거치세요.',
        },
        {
          q: '한국 거래소에서 하드웨어 월렛으로 바로 출금할 때 트래블룰은 어떻게 통과하나요?',
          a: '거래소가 지원하는 개인 지갑 등록 메뉴에서 본인 명의 개인 지갑 주소를 사전 등록해야 합니다. 거래소 정책에 따라 메타마스크·특정 하드웨어 월렛 연동 서명이나 100만 원 미만 소액 구간 규정이 수시로 업데이트되므로, 거액 이체 전 거래소 공지사항에서 개인 지갑 등록 절차를 먼저 완료하고 소액으로 테스트 출금하는 것이 안전합니다.',
        },
        {
          q: '멀티시그(2-of-3)는 일반 개인 투자자도 꼭 써야 하나요?',
          a: '반드시 처음부터 멀티시그를 구축할 필요는 없습니다. 멀티시그는 단일 키 분실 위험을 없애는 장점이 크지만, 각 시드 외에 지갑 구성 파일(Output Descriptor / XPUB 목록)을 모두 함께 백업해야 복구할 수 있어 관리 난이도가 높습니다. 우선 단일 서명 하드웨어 월렛과 패스프레이즈를 완벽히 숙달한 뒤 자산 규모가 커졌을 때 단계적으로 도입하는 것이 안전합니다.',
        },
      ],
      cta: {
        title: '출금 단위와 보유 사토시(Sats) 가치를 실시간으로 계산해 보세요',
        desc: '셀프 커스터디 출금 전 목표 UTXO 크기(예: 0.01 BTC = 1,000,000 sats)의 원화·달러 환산 가치를 SatsPulse 사토시 변환기에서 즉시 확인할 수 있습니다.',
        btnLabel: '사토시 변환기 열기 →',
      },
      relatedCards: [
        { tag: '보안·실전', title: '온체인 수수료·멤풀·UTXO 관리', desc: '출금 수수료 절감과 더스트 UTXO 예방을 위한 통합 실전 전략', href: '/guides/bitcoin-mempool-utxo-fees/' },
        { tag: '단위·전략', title: '사토시(Sats) 단위와 2,100만 BTC', desc: '1 BTC = 1억 사토시 단위 체계와 소액 분할 출금 기준 이해', href: '/guides/satoshi-unit-guide/' },
        { tag: '지표·심리', title: '비트코인 온체인 핵심 지표 입문', desc: '거래소 보유량 유출입과 장기 보유자 온체인 수급 시그널 해석', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: '실시간 도구', title: '사토시(Sats) 변환기', desc: 'KRW·USD·JPY 법정화폐와 Sats·BTC 실시간 양방향 환산', href: '/tools/sats/' },
      ],
    },
    en: {
      title: 'Bitcoin Self-Custody vs. Exchange Storage — Seed Phrases & Hardware Wallet Security',
      shortTitle: 'Bitcoin Self-Custody Security',
      description: 'Master BIP-39/32/84 HD key derivation, the four-tier custody ladder (Exchange, Hot Wallet, Hardware Cold Wallet, Multisig), steel seed backups, passphrases, anti-phishing rules, and inheritance planning.',
      categoryLabel: 'Security & Practice',
      eyebrow: 'SatsPulse Deep-Dive #11',
      heroAlt: 'SatsPulse illustration contrasting centralized exchange custody with hardware wallet and steel seed self-custody security tiers',
      heroCaption: 'On the Bitcoin network, true ownership is defined by private key control—not an exchange login—requiring progressive self-custody as holdings grow.',
      summaryBullets: [
        'A BIP-39 12/24-word mnemonic deterministically derives your master seed and all BIP-32/84 private keys and receiving addresses.',
        'Exchange custody offers instant trading convenience but carries structural counterparty risks including insolvency, freezes, and account hijacking.',
        'Segment funds across four security tiers by role: Exchange (liquid trading) → Hot Wallet (small spending) → Hardware Cold Wallet (core savings) → Multisig (high-value & inheritance).',
        'Never digitize seed words in photos, cloud notes, or chats; stamp backups onto fireproof metal, verify addresses on device screens, and run a small test transfer first.',
      ],
      formula: {
        label: 'HD Wallet Key Derivation Path (BIP-39 / BIP-32 / BIP-84)',
        expr: '12/24-Word Mnemonic (+Passphrase) → PBKDF2 Master Seed (512-bit) → Private Keys & Native SegWit Addresses (m/84\'/0\'/0\'/0/n)',
        note: 'Even if a hardware device is lost or destroyed, any BIP-39/84-compatible wallet restores 100% of funds from the same seed backup.',
      },
      sections: [
        {
          id: 'custody-principle-and-key-derivation',
          heading: '1. "Not Your Keys, Not Your Coins" and HD Key Derivation',
          paragraphs: [
            'When you hold Bitcoin on a centralized exchange (CEX), you do not directly control on-chain UTXOs; you hold an unsecured claim (IOU) on the exchange ledger. Historic collapses such as Mt. Gox and FTX demonstrated that insolvency, liquidity freezes, or regulatory halts can sever access overnight.',
            'Self-custody removes third-party intermediaries by placing private key generation and transaction signing strictly in your hands. A Bitcoin wallet does not physically store coins inside the device; it stores cryptographic keys that authorize spending outputs recorded on the public blockchain.',
            'Modern wallets rely on open standards: BIP-39 (human-readable mnemonic words), BIP-32 (hierarchical deterministic key trees), and BIP-84 (Native SegWit bc1q derivation paths). Your 12 or 24 words encode 128–256 bits of entropy, optionally combined with a passphrase through PBKDF2-HMAC-SHA512 to yield a 512-bit master seed.',
          ],
          bullets: [
            'Vendor independence: If a hardware manufacturer shuts down or a device fails, standard BIP-39/84 backups restore cleanly on compatible open-source wallets.',
            'Responsibility trade-off: Eliminating counterparty risk shifts 100% of backup discipline onto you, making dry-run recovery testing non-negotiable.',
          ],
          diagram: {
            type: 'step-cards',
            title: 'Four-Tier Bitcoin Custody Security Ladder',
            subtitle: 'Match custody complexity to fund size, liquidity needs, and operational comfort',
            cols: 4,
            steps: [
              { badge: 'Tier 1 · CEX', title: 'Centralized Exchange', value: 'Active Liquidity', desc: 'Fast order execution and fiat rails, but exposed to counterparty risk. Keep only active trading balances here.' },
              { badge: 'Tier 2 · Hot', title: 'Mobile / Desktop Wallet', value: 'Daily Spending', desc: 'Self-custodied on internet-connected devices. Ideal for small payments, Lightning funding, and learning.' },
              { badge: 'Tier 3 · Cold', title: 'Hardware Wallet', value: 'Core Long-Term', desc: 'Private keys stay isolated inside an offline secure element, signing transactions only after physical confirmation.' },
              { badge: 'Tier 4 · Multi', title: 'Multisig (2-of-3)', value: 'High-Value / Estate', desc: 'Distributes three keys across distinct vendors and locations, eliminating any single point of failure.' },
            ],
            caption: '※ Combine tiers by purpose rather than forcing 100% of funds into a single custody method.',
          },
        },
        {
          id: 'four-custody-methods-comparison',
          heading: '2. Comparing Four Custody Models & Allocation-Based Security Tiers',
          paragraphs: [
            'Optimal security is proportionate to stack size and operational mastery. Over-engineering a complex setup before practicing recovery can create self-lockout risk that is just as costly as theft.',
            'During early accumulation, batching purchases on a regulated exchange with hardware 2FA and withdrawal allowlists—then withdrawing in meaningful UTXO chunks—saves both fees and operational errors.',
            'Once Bitcoin represents a meaningful share of long-term net worth, migrating core holdings to an open-source hardware wallet backed by fireproof metal becomes the baseline standard.',
          ],
          table: {
            headers: ['Custody Model', 'Key Control', 'Attack Surface', 'Counterparty Risk', 'Recovery / Estate', 'Best Fit'],
            rows: [
              ['Centralized Exchange', 'Exchange-held', 'Always online (account/API)', 'High (insolvency/freeze)', 'Low (support/legal)', 'Active trading, DCA staging'],
              ['Mobile / PC Hot Wallet', 'User-held (single)', 'Online device / malware', 'None (self-custody)', 'Moderate (12/24 words)', 'Small payments, Lightning'],
              ['Hardware Cold Wallet', 'User-held (isolated)', 'Offline signing (minimal)', 'None (self-custody)', 'Moderate (seed+passphrase)', 'Core multi-year savings'],
              ['Multisig (2-of-3)', 'Distributed keys', 'Air-gapped + geographic split', 'None (no single point)', 'High (needs descriptors)', 'Large stacks, family estates'],
            ],
            note: '※ Evaluate open-source firmware, air-gapped signing (QR/microSD), and secure element architecture when choosing hardware.',
          },
          diagram: {
            type: 'gauge-zones',
            title: 'Recommended Security Maturity by Portfolio Share',
            subtitle: 'Scale offline isolation and geographic redundancy as long-term BTC allocation grows',
            value: 78,
            valueLabel: 'Hardware Cold Wallet + Metal Seed (Long-Term Standard)',
            zones: [
              { range: '0 – 25', title: 'Exchange Custody Zone', tone: 'red', desc: 'Short-term trading or small staging balances (<5–10% of BTC). Enforce hardware 2FA and address allowlists.' },
              { range: '26 – 55', title: 'Hot Wallet Zone', tone: 'orange', desc: 'Open-source Bitcoin-only mobile wallet for everyday spending and practicing test withdrawals.' },
              { range: '56 – 85', title: 'Hardware Cold Zone', tone: 'blue', desc: 'Standard for core long-term holdings: offline signing device, steel seed plate, and optional passphrase.' },
              { range: '86 – 100', title: 'Multisig Distributed Zone', tone: 'green', desc: 'Multi-vendor 2-of-3 quorum with geographic separation and backed-up output descriptors for estate continuity.' },
            ],
            caption: '※ Advance tiers only after rehearsing full recovery without rushing.',
          },
        },
        {
          id: 'seed-backup-passphrase-and-anti-phishing',
          heading: '3. Metal Seed Backups, Passphrases & Anti-Phishing Rules',
          paragraphs: [
            'Most self-custody losses stem not from broken cryptography, but from operational mistakes: photographing seed words, typing them into phishing sites, or losing paper cards to fire and water. Stamping seeds onto stainless steel or titanium plates protects against physical disasters.',
            'Adding an optional BIP-39 passphrase (the "25th word") derives a completely separate hidden wallet from the same 24 words. Even if an attacker discovers your metal seed plate, they cannot access the hidden balance without the passphrase, and a decoy balance on the base wallet can act as an early warning.',
            'Because a single typo or space in a passphrase opens a different empty wallet, never rely purely on memory—store the passphrase separately from the metal seed plate in a secure physical location.',
          ],
          bullets: [
            'Zero digital exposure: Never photograph, screenshot, cloud-sync, email, or print your seed phrase.',
            'Buy direct from manufacturers: Avoid secondhand devices or unauthorized resellers; any pre-printed seed card inside a box is a 100% pre-seeded scam.',
            'Small test transfer & screen check: Always verify the full receiving address directly on the hardware wallet display and confirm a small test deposit first.',
            'Dry-run recovery test: After a small test deposit, wipe or run a recovery check to prove your backup regenerates the exact same address before moving core funds.',
          ],
          callout: {
            tone: 'warn',
            title: 'Beware Fake Wallet Apps & Support Impersonators',
            body: 'No legitimate wallet vendor or exchange support team will ever ask for your 12/24-word seed phrase. Any prompt requesting seed entry for "firmware sync" or "wallet verification" is an outright theft attempt.',
          },
        },
        {
          id: 'travel-rule-and-inheritance-planning',
          heading: '4. Travel Rule Compliance, UTXO Sizing & Inheritance Planning',
          paragraphs: [
            'Many regulated exchanges enforce Travel Rule ownership verification (wallet allowlisting via message signing or verification checks) before withdrawing above local thresholds. Confirm supported personal wallet workflows before scheduling large withdrawals.',
            'Withdrawing tiny amounts repeatedly creates fragmented UTXOs that become expensive to spend during mempool fee spikes. Consolidating exchange withdrawals into sensible sizes (such as 0.01 BTC or larger) keeps future on-chain fees predictable.',
            'Finally, plan for estate continuity: if nobody knows where your hardware device, metal backup, and recovery instructions live, an unexpected accident permanently locks your family out. Separate asset instructions from the raw seed words and review the plan periodically.',
          ],
          callout: {
            tone: 'tip',
            title: 'Self-Custody Launch Checklist',
            body: '① Order direct from vendor → ② Generate 24 words offline and stamp onto steel → ③ Confirm small test deposit and pass dry-run recovery → ④ Register allowlisted address on exchange → ⑤ Withdraw in planned UTXO sizes.',
          },
        },
      ],
      faqs: [
        {
          q: 'If my hardware wallet breaks or the manufacturer shuts down, are my coins lost?',
          a: 'No. Bitcoin lives on the blockchain, not inside the device. As long as your BIP-39 12/24-word seed (and passphrase, if used) is intact, you can restore 100% of your funds on another compatible hardware or open-source wallet.',
        },
        {
          q: 'Should I use a 12-word or 24-word seed phrase?',
          a: '12 words provide 128-bit entropy and 24 words provide 256-bit entropy. Both are cryptographically infeasible to brute-force; follow your hardware wallet default and always verify your written backup via a dry-run recovery check.',
        },
        {
          q: 'How do I withdraw smoothly under Travel Rule exchange policies?',
          a: 'Register and verify your personal receiving address inside your exchange withdrawal allowlist before transferring large amounts, and execute a small test withdrawal first to confirm smooth settlement.',
        },
        {
          q: 'Do individual long-term holders need 2-of-3 multisig right away?',
          a: 'Not immediately. Multisig eliminates single-key failure but requires backing up wallet output descriptors/XPUBs alongside each seed. Master single-sig hardware custody first, then upgrade to multisig as your stack grows.',
        },
      ],
      cta: {
        title: 'Calculate Your Withdrawal Size in Sats & Fiat',
        desc: 'Check the live KRW, USD, and JPY value of your target self-custody UTXO (e.g., 0.01 BTC = 1,000,000 sats) before withdrawing.',
        btnLabel: 'Open Sats Converter →',
      },
      relatedCards: [
        { tag: 'Security & Practice', title: 'Mempool, UTXO & On-Chain Fees', desc: 'Optimize withdrawal sizing, avoid dust UTXOs, and consolidate at low fees', href: '/guides/bitcoin-mempool-utxo-fees/' },
        { tag: 'Units & Strategy', title: 'Satoshi (Sats) Unit System', desc: 'Understand 1 BTC = 100M sats and practical withdrawal sizing', href: '/guides/satoshi-unit-guide/' },
        { tag: 'Indicators & Sentiment', title: 'On-Chain Metrics Introduction', desc: 'Track exchange outflows and long-term holder custody trends', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: 'Live Tool', title: 'Sats Converter', desc: 'Instant two-way KRW, USD, JPY, Sats, and BTC conversion', href: '/tools/sats/' },
      ],
    },
    ja: {
      title: 'ビットコインのセルフカストディ(自己保管) vs 取引所保管 — シードフレーズ・ハードウェアウォレット保安原則',
      shortTitle: 'ビットコイン自己保管の保安原則',
      description: 'BIP-39/32/84のHD鍵派生構造から取引所・ホット・ハードウェア・マルチシグの4段階セキュリティ階層、金属シードバックアップ・パスフレーズ・フィッシング対策・相続設計まで実践解説。',
      categoryLabel: 'セキュリティ・実践',
      eyebrow: 'SatsPulse 深掘りガイド #11',
      heroAlt: '取引所保管とハードウェアウォレット・金属シードによるセルフカストディのセキュリティ階層を比較したSatsPulseイラスト',
      heroCaption: 'ビットコインの真の所有権は口座ログインではなく秘密鍵の制御権にあり、保有額が増えるほど段階的な自己保管への移行が不可欠です。',
      summaryBullets: [
        'BIP-39の12/24単語ニーモニックはBIP-32/84の階層的決定性(HD)経路を通じてすべての秘密鍵と受取アドレスを数学的に復元します。',
        '取引所保管は即時売買に便利ですが、破綻・出金停止・アカウント乗っ取りといったカウンターパーティリスクを伴います。',
        '保有規模に応じ、取引所(短期売買) → ホットウォレット(少額決済) → ハードウェア(長期コア資産) → マルチシグ(高額・相続)の4階層で分散します。',
        'シードフレーズは写真・クラウド・メモアプリに絶対保存せず耐火金属板へ刻印し、出金前の少額テストと端末画面でのアドレス照合を徹底します。',
      ],
      formula: {
        label: 'HDウォレット鍵派生標準経路 (BIP-39 / BIP-32 / BIP-84)',
        expr: '12/24単語ニーモニック(+パスフレーズ) → PBKDF2マスターシード(512-bit) → 秘密鍵・Native SegWitアドレス(m/84\'/0\'/0\'/0/n)',
        note: '端末が故障・紛失しても、標準シードバックアップがあれば他のBIP-39/84互換ウォレットで100%復元可能',
      },
      sections: [
        {
          id: 'custody-principle-and-key-derivation',
          heading: '1. 「Not Your Keys, Not Your Coins」とHDウォレット鍵派生',
          paragraphs: [
            '中央集権取引所(CEX)にビットコインを預けている状態は、ブロックチェーン上の資産を直接所有しているのではなく、取引所に対する出金請求権(IOU)を持つにすぎません。過去のMt. GoxやFTX破綻が示した通り、経営破綻や出金凍結が起きれば即座に資産へアクセスできなくなります。',
            'セルフカストディ(自己保管)は仲介者を排し、秘密鍵の生成と署名を完全に自己管理する手法です。ウォレットは端末内にコインを保管する箱ではなく、ブロックチェーン上のUTXOを動かす暗号署名の鍵束を管理する装置です。',
            '現代のウォレットはBIP-39(ニーモニック)、BIP-32(HD鍵木)、BIP-84(Native SegWit bc1q経路)に準拠しています。12または24単語に任意のパスフレーズを組み合わせ、PBKDF2-HMAC-SHA512で512ビットのマスターシードを生成します。',
          ],
          bullets: [
            'メーカー非依存の復元力：端末メーカーが撤退しても標準シードがあれば互換ウォレットで全額復元できます。',
            '自己責任の規律：第三者リスクをゼロにする代わり、バックアップ紛失・流出の責任はすべて本人に帰属します。',
          ],
          diagram: {
            type: 'step-cards',
            title: 'ビットコイン保管4段階セキュリティ階層',
            subtitle: '資金の用途と流動性ニーズに合わせて保管手段を階層分離',
            cols: 4,
            steps: [
              { badge: '第1層 · 取引所', title: '中央集権取引所', value: '短期・流動資金', desc: '即時売買や法定通貨入出金に便利ですが破綻・凍結リスクがあるため短期売買用のみ留めます。' },
              { badge: '第2層 · ホット', title: 'モバイル・PCウォレット', value: '日常・少額', desc: '常時オンライン端末で秘密鍵を管理。少額決済やライトニング補充など財布感覚で活用します。' },
              { badge: '第3層 · コールド', title: 'ハードウェアウォレット', value: '長期コア資産', desc: '秘密鍵がオフラインのセキュアエレメント外へ一切出ず、物理ボタン確認後のみ署名します。' },
              { badge: '第4層 · マルチ', title: 'マルチシグ(2-of-3)', value: '高額・相続設計', desc: '異なるメーカーと保管拠点に3鍵を分散し、1鍵紛失・盗難でも資産を守る機関級構成です。' },
            ],
            caption: '※ 単一手段へ全額集中せず、用途別に1〜4層を組み合わせるのが実践的です。',
          },
        },
        {
          id: 'four-custody-methods-comparison',
          heading: '2. 4種保管方式の6項目比較と保有比率別セキュリティ基準',
          paragraphs: [
            '最適な保管方式は保有額と運用習熟度によって異なります。理解が不十分なまま過度に複雑な構成を導入すると、復旧ミスによる自己ロックアウトを招く恐れがあります。',
            '積立初期は取引所で二段階認証と出金ホワイトリストを設定し、一定量(例：0.01 BTC以上)が貯まった段階でまとめて出金するほうが手数料とUTXO管理の両面で合理的です。',
            '長期保有の主力資産が形成された段階では、オープンソース対応ハードウェアウォレットと耐火金属シードの組み合わせを標準とするべきです。',
          ],
          table: {
            headers: ['保管方式', '秘密鍵管理', '攻撃面(接続性)', '第三者リスク', '復旧・相続難易度', '推奨用途'],
            rows: [
              ['中央集権取引所', '取引所管理', '常時オンライン', '高い(破綻・凍結)', '低い(窓口・法的手続)', '短期売買、積立待機資金'],
              ['ホットウォレット', '自己管理(単一)', 'オンライン端末', 'なし(自己保管)', '中程度(12/24単語)', '少額決済、ライトニング'],
              ['ハードウェアウォレット', '自己管理(隔離)', 'オフライン署名', 'なし(自己保管)', '中程度(シード+パス)', '中長期コア保有資産'],
              ['マルチシグ(2-of-3)', '複数鍵分散', '完全隔離+地理分散', 'なし(単一障害排除)', '高い(記述子保存必須)', '高額資産、家族相続'],
            ],
            note: '※ 端末選定時はオープンソースファームウェア、エアギャップ(QR/microSD)対応、セキュアエレメント仕様を確認してください。',
          },
          diagram: {
            type: 'gauge-zones',
            title: '保有比率別の推奨セキュリティ成熟度ガイド',
            subtitle: '長期保有比率が高まるほどオフライン隔離と物理分散を段階強化',
            value: 78,
            valueLabel: 'ハードウェア＋金属シード（長期保有の標準）',
            zones: [
              { range: '0〜25点', title: '取引所保管ゾーン', tone: 'red', desc: '短期売買や積立待機資金(保有BTCの5〜10%以下)。必ずハードウェアOTPと出金遅延を有効化。' },
              { range: '26〜55点', title: 'ホットウォレットゾーン', tone: 'orange', desc: 'ビットコイン専用オープンソースアプリで少額決済とテスト出金手順を習得する段階。' },
              { range: '56〜85点', title: 'ハードウェアコールドゾーン', tone: 'blue', desc: '長期コア資産の標準。オフライン署名端末＋耐火金属シード＋任意パスフレーズの組み合わせ。' },
              { range: '86〜100点', title: 'マルチシグ分散ゾーン', tone: 'green', desc: '高額資産や相続向け。異メーカー2-of-3分散とOutput Descriptorバックアップを併用。' },
            ],
            caption: '※ 必ず自分の手で復旧リハーサルを完遂できる範囲で段階的に引き上げてください。',
          },
        },
        {
          id: 'seed-backup-passphrase-and-anti-phishing',
          heading: '3. 金属シード刻印・パスフレーズ(25番目の単語)とフィッシング対策',
          paragraphs: [
            '自己保管事故の大半は暗号解読ではなく、シードの写真撮影・クラウド保存・フィッシング入力、あるいは紙メモの火災・水没によって起きます。長期保管用シードはステンレスやチタン製の金属プレートに刻印するのが基本です。',
            'さらにBIP-39のパスフレーズ(25番目の単語)を設定すると、同じ24単語から完全に別の隠しウォレットを派生できます。万一金属プレートが盗まれてもパスフレーズなしでは本命資産へ到達できず、通常ウォレットに少額を置くおとり運用も可能です。',
            'ただしパスフレーズは1文字の誤りや空白違いで別の空ウォレットが開くため、記憶頼みにせず金属シードとは別の安全な物理場所へ保管してください。',
          ],
          bullets: [
            'デジタル記録厳禁：スマホ撮影、クラウド同期、メール、印刷はオフライン保護を即座に破綻させます。',
            '公式直販のみ購入：中古品や非公式出品は厳禁。最初からシードが印字されたカードが入っていれば100%詐欺です。',
            '少額テストと端末画面照合：大口送金前に少額テストを実施し、必ずハードウェア本体の液晶で受取アドレスを確認します。',
            '復旧リハーサル：少額入金後に初期化・復元テストを行い、同一アドレスが再現されることを確認してから本送金します。',
          ],
          callout: {
            tone: 'warn',
            title: '偽アプリ・サポート詐称フィッシングに厳重注意',
            body: '正規のウォレットメーカーや取引所サポートが12/24単語シードの入力を求めることは絶対にありません。「ファームウェア同期」や「認証」名目で入力を促す画面は例外なく詐欺です。',
          },
        },
        {
          id: 'travel-rule-and-inheritance-planning',
          heading: '4. トラベルルール対応・UTXO粒度管理と家族相続の設計',
          paragraphs: [
            '規制取引所から個人ウォレットへ出金する際は、トラベルルールに基づく受取アドレス事前登録や本人所有確認が求められる場合があります。高額出金前に取引所の最新手続きを確認してください。',
            '少額で頻繁に出金すると細かいUTXOが蓄積し、手数料高騰期に送金コストが膨らみます。0.01 BTC以上など計画的な単位でまとめて出金し、週末の低混雑帯を活用するのが効果的です。',
            'また本人だけがシードの所在を知る状態では、不測の事態に家族が資産を一切回収できません。シード本文は秘匿しつつ、端末とバックアップの保管場所・手順書を分離共有する相続設計を整えておきましょう。',
          ],
          callout: {
            tone: 'tip',
            title: 'セルフカストディ導入5ステップ',
            body: '① 公式直販で端末購入 → ② オフラインで24単語生成・金属刻印 → ③ 少額テスト入金＆復旧リハーサル → ④ 取引所で出金アドレス登録 → ⑤ 適切なUTXO単位で計画出金。',
          },
        },
      ],
      faqs: [
        {
          q: 'ハードウェアウォレットが故障したりメーカーが倒産すると資産は失われますか？',
          a: 'いいえ。ビットコインはブロックチェーン上に記録されています。BIP-39標準の12/24単語シード(およびパスフレーズ)があれば、他社の互換端末やオープンソースウォレットで100%復元できます。',
        },
        {
          q: '12単語と24単語はどちらを選ぶべきですか？',
          a: '12単語(128bit)でも24単語(256bit)でも総当たり解読は事実上不可能です。端末の標準設定に従い、必ず書き写しミスがないか復旧検証テストを実施してください。',
        },
        {
          q: 'トラベルルール下で個人ウォレットへ安全に出金するコツは？',
          a: '事前に取引所のホワイトリストへ本人名義の個人アドレスを登録し、まずは最小単位のテスト出金で着金と署名要件を確認してから本額を移動するのが確実です。',
        },
        {
          q: '個人投資家も最初からマルチシグ(2-of-3)を使うべきですか？',
          a: '最初は単一署名のハードウェアウォレット運用を確実に習得することを推奨します。マルチシグは各シードに加えてOutput Descriptor/XPUBの保存が必須となるため、資産規模拡大後に段階移行するのが安全です。',
        },
      ],
      cta: {
        title: '出金予定のSats・BTC価値をリアルタイム換算',
        desc: 'セルフカストディ出金前に目標UTXOサイズ(例: 0.01 BTC = 1,000,000 sats)の法定通貨換算額を確認できます。',
        btnLabel: 'Sats換算ツールを開く →',
      },
      relatedCards: [
        { tag: 'セキュリティ・実践', title: 'オンチェーン手数料・メンプール・UTXO管理', desc: '出金手数料の最適化とダストUTXO防止・低混雑統合の実践手法', href: '/guides/bitcoin-mempool-utxo-fees/' },
        { tag: '単位・戦略', title: 'サトシ(Sats)単位と2,100万BTC', desc: '1 BTC = 1億Satsの単位体系と出金サイズ設計の基礎', href: '/guides/satoshi-unit-guide/' },
        { tag: '指標・心理', title: 'ビットコインオンチェーン指標入門', desc: '取引所残高の流出入と長期保有者の保管トレンドを読む', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: 'ライブツール', title: 'Sats換算ツール', desc: 'KRW・USD・JPY法定通貨とSats・BTCの双方向リアルタイム換算', href: '/tools/sats/' },
      ],
    },
    zh: {
      title: '比特币自托管(个人钱包) vs 交易所托管 — 助记词与硬件钱包安全原则',
      shortTitle: '比特币自托管安全原则',
      description: '系统解析 BIP-39/32/84 HD 密钥派生原理、交易所/热钱包/硬件冷钱包/多签四级安全架构、金属助记词备份、Passphrase 隐藏钱包、防钓鱼规范及家族继承规划。',
      categoryLabel: '安全与实务',
      eyebrow: 'SatsPulse 深度指南 #11',
      heroAlt: '对比中心化交易所托管与硬件钱包、金属助记词自托管四级安全架构的 SatsPulse 指南插图',
      heroCaption: '在比特币网络中，真正的所有权取决于私钥控制权而非交易所账号；资产规模越大，越需分阶段过渡到自托管体系。',
      summaryBullets: [
        'BIP-39 的 12/24 个英文助记词通过 BIP-32/84 分层确定性(HD)路径，可数学恢复全部私钥与收款地址。',
        '交易所托管虽便于即时交易，但存在破产清算、提币冻结与账户被盗等第三方对手方风险。',
        '建议按用途分层配置：交易所(短期流动) → 热钱包(小额日常) → 硬件冷钱包(长期核心) → 多签(大额与继承)。',
        '助记词严禁拍照、存云盘或发聊天软件，应离线刻录在防火防水金属板上，大额转出前务必小额测试并核对硬件屏幕地址。',
      ],
      formula: {
        label: 'HD 钱包密钥派生标准路径 (BIP-39 / BIP-32 / BIP-84)',
        expr: '12/24词助记词(+Passphrase) → PBKDF2 主种子(512-bit) → 私钥与原生隔离见证地址(m/84\'/0\'/0\'/0/n)',
        note: '即使硬件设备损毁或丢失，只要保留标准助记词备份，即可在任意兼容 BIP-39/84 的钱包中 100% 恢复资产',
      },
      sections: [
        {
          id: 'custody-principle-and-key-derivation',
          heading: '1. “非你私钥，非你资产”与 HD 钱包密钥派生原理',
          paragraphs: [
            '将比特币存放在中心化交易所(CEX)时，用户实际持有的并不是链上比特币本身，而是交易所账本上的提币债权(IOU)。历史上的 Mt. Gox 与 FTX 破产事件一再证明，一旦平台资不抵债、流动性枯竭或因监管冻结提币，用户无法立即取回资金。',
            '自托管(Self-Custody)则是去除第三方中介，由持有人亲自生成并掌控私钥。比特币钱包并非把“币”装在设备里，而是管理用于签署链上 UTXO 花费交易的密码学密钥。',
            '现代比特币钱包普遍遵循 BIP-39(助记词)、BIP-32(分层确定性密钥树)与 BIP-84(原生隔离见证 bc1q 派生路径)。12 或 24 个单词代表 128~256 位随机熵，结合可选的 Passphrase 经 PBKDF2-HMAC-SHA512 运算生成 512 位主种子。',
          ],
          bullets: [
            '不绑定单一厂商：即便硬件厂商倒闭或设备进水损坏，只要标准助记词完好，就能在其他兼容开源钱包中完整恢复。',
            '安全责任转移：消除交易所风险的同时，助记词遗失或泄露的 100% 责任归于本人，必须建立严格的备份与演练纪律。',
          ],
          diagram: {
            type: 'step-cards',
            title: '比特币保管四级安全架构 (Security Tiers)',
            subtitle: '在便捷性与安全性之间按资金用途分层隔离，避免单一路径暴露全部资产',
            cols: 4,
            steps: [
              { badge: '第1级 · 交易所', title: '中心化交易所(CEX)', value: '短期流动资金', desc: '适合即时交易与法币出入金，但存在对手方风险，建议仅保留短期交易所需的小比例资金。' },
              { badge: '第2级 · 热钱包', title: '手机/桌面热钱包', value: '小额日常支付', desc: '联网设备自主掌控私钥，如同随身现金钱包，适合小额支付、闪电网络充值与操作练习。' },
              { badge: '第3级 · 冷钱包', title: '硬件冷钱包', value: '长期核心储蓄', desc: '私钥隔离在离线安全芯片内永不触网，每笔交易均须在实体屏幕上核对后物理按键签名。' },
              { badge: '第4级 · 多签', title: '多重签名(2-of-3)', value: '大额与家族继承', desc: '将 3 把密钥分散于不同厂商设备与地理位置，单点丢失或被窃仍可安全保全资产。' },
            ],
            caption: '※ 建议按资金流动性需求组合第 1~4 级方案，而非将所有资产押注于单一保管方式。',
          },
        },
        {
          id: 'four-custody-methods-comparison',
          heading: '2. 四种保管方式六维对比与持仓占比安全分级',
          paragraphs: [
            '自托管并非越复杂越好。若在未熟练掌握恢复流程前盲目启用复杂方案，反而可能因操作失误导致永久自锁(Self-Lockout)。',
            '定投初期可在开启硬件 OTP 与提币白名单的合规交易所内分批买入，待累计到合理规模(如 0.01 BTC 以上)后再一次性提至个人钱包，既节省链上手续费又避免产生碎片化 UTXO。',
            '当比特币在长期净资产中的占比达到重要水平时，将核心筹码迁入开源固件硬件钱包并配合防火金属助记词板，是兼具安全与可维护性的黄金标准。',
          ],
          table: {
            headers: ['保管方式', '私钥控制权', '联网暴露面', '第三方破产风险', '恢复与继承难度', '适用场景'],
            rows: [
              ['中心化交易所(CEX)', '无(平台托管)', '常驻在线(账号/API)', '高(破产/冻结)', '低(客服/法定继承)', '短线交易、定投暂存'],
              ['手机/电脑热钱包', '本人持有(单签)', '联网设备(防木马)', '无(自主保管)', '中(12/24词备份)', '日常小额支付、闪电网络'],
              ['硬件冷钱包', '本人持有(芯片隔离)', '离线签名(极小)', '无(自主保管)', '中(助记词+口令)', '中长期核心储蓄(1年以上)'],
              ['多重签名(2-of-3)', '多密钥分散掌控', '气隙隔离+异地分散', '无(消除单点故障)', '高(须备份描述符)', '大额资产、企业金库、继承'],
            ],
            note: '※ 选购硬件钱包时建议重点核查固件是否开源、是否支持 QR/microSD 离线气隙签名及安全芯片架构。',
          },
          diagram: {
            type: 'gauge-zones',
            title: '按比特币持仓占比推荐的安全成熟度等级',
            subtitle: '随着长期核心持仓比重提升，逐步强化离线隔离与物理分散强度',
            value: 78,
            valueLabel: '硬件冷钱包 + 金属助记词（长期持仓标准）',
            zones: [
              { range: '0 ~ 25分', title: '交易所托管区', tone: 'red', desc: '仅限短期交易或定投暂存(占总 BTC 5~10% 以内)，务必启用硬件 2FA 与提币延迟保护。' },
              { range: '26 ~ 55分', title: '热钱包练习区', tone: 'orange', desc: '使用开源纯比特币手机钱包，适合日常小额流转与演练链上收发流程。' },
              { range: '56 ~ 85分', title: '硬件冷钱包标准区', tone: 'blue', desc: '长期核心持仓标准配置：离线签名设备 + 耐火金属助记词板 + 可选 Passphrase。' },
              { range: '86 ~ 100分', title: '多签分散高阶区', tone: 'green', desc: '大额资产与家族继承：跨厂商 2-of-3 异地分散，并完整备份钱包输出描述符(Descriptor)。' },
            ],
            caption: '※ 升级安全等级前，务必确保自己能够独立完成完整的离线恢复演练。',
          },
        },
        {
          id: 'seed-backup-passphrase-and-anti-phishing',
          heading: '3. 金属助记词刻录、Passphrase(第25词)与防钓鱼铁律',
          paragraphs: [
            '绝大多数自托管资产损失并非密码学被攻破，而是人为操作失误：用手机拍摄助记词、存入云笔记、在钓鱼网站输入助记词，或纸质卡片遭遇火灾与水浸。将助记词刻录在不锈钢或钛合金金属板上，可有效抵御物理灾害。',
            '若需进一步防御物理窃取，可启用 BIP-39 标准的 Passphrase(常称“第25个词”)。同一组 24 词叠加不同口令会派生出完全独立的隐藏钱包：即使金属板被他人窥见，缺少口令仍无法触及核心资产，还可在默认钱包留存少量资金作为诱饵预警。',
            '但 Passphrase 哪怕差一个字母、大小写或空格都会打开全新的空钱包，因此绝不可仅凭脑记，须与金属助记词板物理分离存放。',
          ],
          bullets: [
            '零数字化留痕：绝不拍照、截图、上传云盘、发邮件或经联网打印机打印助记词。',
            '仅限官方渠道购机：拒绝二手设备与非授权店铺；包装内若自带已印好的助记词卡片，100% 为预置钓鱼骗局。',
            '小额测试与实体屏核对：大额转账前先发最小额测试，并直接在硬件钱包机身屏幕上逐位核对收款地址首尾字符。',
            '恢复演练(Dry-Run)：小额到账后主动重置或执行校验功能，确认金属板备份能精准还原同一地址，再转入主力资金。',
          ],
          callout: {
            tone: 'warn',
            title: '严防假钱包应用与冒充客服钓鱼',
            body: '任何正规硬件钱包厂商或交易所客服都绝不会索要你的 12/24 词助记词。凡是以“固件同步”“风险解除”为由要求在网页或 App 输入助记词的，一律为盗币钓鱼。',
          },
        },
        {
          id: 'travel-rule-and-inheritance-planning',
          heading: '4. 合规提币白名单、UTXO 规划与家族继承安排',
          paragraphs: [
            '在实行旅行规则(Travel Rule)的合规交易所向个人钱包提币时，大额转账通常需要提前完成个人地址白名单登记或所有权签名认证。大额划转前应先确认平台最新规则。',
            '频繁小额提币会在钱包内留下大量零散 UTXO，待链上手续费飙升时合并花费成本极高。建议累计至合理额度(如 0.01 BTC 以上)并在周末低拥堵时段统一提币。',
            '此外，切勿忽视应急与继承规划：若只有本人知晓硬件与金属板位置，发生意外时家人将永久无法取回资产。可将“设备位置、备份位置与恢复指南”分级交予可信亲属并定期复核，同时避免在遗嘱中直接暴露明文助记词。',
          ],
          callout: {
            tone: 'tip',
            title: '自托管落地五步清单',
            body: '① 官方直购硬件钱包 → ② 离线生成 24 词并刻录金属板 → ③ 小额测试入账并完成恢复演练 → ④ 登记交易所提币白名单 → ⑤ 按合理 UTXO 额度分批转出。',
          },
        },
      ],
      faqs: [
        {
          q: '硬件钱包损坏或厂商倒闭后，我的比特币会丢失吗？',
          a: '不会。比特币记录在区块链网络而非设备芯片中。只要完整保留 BIP-39 标准的 12/24 词助记词(以及曾设置的 Passphrase)，即可在任意兼容的硬件或开源钱包中 100% 恢复资产。',
        },
        {
          q: '12 词和 24 词助记词应该选哪一种？',
          a: '12 词对应 128 位熵，24 词对应 256 位熵，在现有密码学下均无法暴力破解。遵循硬件钱包默认设置即可，关键是刻录后务必通过恢复演练验证无抄写错误。',
        },
        {
          q: '在合规交易所向个人钱包提币时如何顺利通过审核？',
          a: '大额提币前先在交易所地址簿完成个人钱包实名白名单绑定，并用最小额度完成一次测试提币确认到账与签名流程无误后再转主力资金。',
        },
        {
          q: '普通长期持有者一开始就必须配置 2-of-3 多签吗？',
          a: '不必操之过急。多签能消除单点失效，但除了助记词外还必须完整备份钱包输出描述符(Output Descriptor/XPUB)，维护门槛较高。建议先熟练掌握单签硬件钱包，资产规模壮大后再平滑升级。',
        },
      ],
      cta: {
        title: '实时换算提币 UTXO 对应的 Sats 与法币价值',
        desc: '提币前可使用 SatsPulse Sats 换算器快速测算目标额度(如 0.01 BTC = 1,000,000 sats)对应的法币价值。',
        btnLabel: '打开 Sats 换算器 →',
      },
      relatedCards: [
        { tag: '安全与实务', title: '链上手续费、内存池与 UTXO 管理', desc: '掌握费率估算、防粉尘 UTXO 与低拥堵合并实务策略', href: '/guides/bitcoin-mempool-utxo-fees/' },
        { tag: '单位与策略', title: '聪(Sats)单位与 2,100 万上限', desc: '理解 1 BTC = 1 亿 Sats 换算体系与提币粒度规划', href: '/guides/satoshi-unit-guide/' },
        { tag: '指标与情绪', title: '比特币链上核心指标入门', desc: '从交易所净流出与长期持有者筹码读懂自托管趋势', href: '/guides/bitcoin-onchain-metrics-intro/' },
        { tag: '实时工具', title: 'Sats 单位换算器', desc: 'KRW、USD、JPY 法币与 Sats、BTC 实时双向换算', href: '/tools/sats/' },
      ],
    },
  },
};
