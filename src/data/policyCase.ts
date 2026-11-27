import type { EvidenceItem, PolicyRoute, StakeholderPersona } from "../types/lesson";

export const POLICY_BRIEF = {
  city: "한빛시",
  title: "시내버스 비수익·심야 3개 노선 감축 및 도심 간선 집중 배차안",
  subtitle: "한빛시 대중교통과 공청회 상정 안건 · 2026년 하반기 시행 검토",
  summary:
    "시내버스 운송 적자가 연간 48억 원에 달함에 따라, 이용객이 적은 외곽·심야 3개 노선(104번, N22번, 208번)의 운행을 줄이고, 이용객이 집중된 도심 순환 간선(A번)의 배차 간격을 절반 수준으로 단축하는 개편안입니다.",
  keyMetrics: [
    { label: "연간 시 재정 절감 예상", value: "14억 원", unit: "기존 적자 48억 중" },
    { label: "도심 간선 배차 단축", value: "15분 → 8분", unit: "일 18,400명 이용" },
    { label: "감축·축소 영향 이용객", value: "1,120명/일", unit: "외곽·심야·지선 합산" },
    { label: "대체 도보·환승 증가", value: "+18 ~ 32분", unit: "청산마을·공단 기준" },
  ],
};

export const POLICY_ROUTES: PolicyRoute[] = [
  {
    id: "route-a",
    code: "간선 A",
    name: "도심 순환 간선",
    zoneLabel: "시청 · 역전 · 상업지구",
    statusAfter: "배차 단축",
    dailyRiders: 18400,
    intervalBeforeMin: 15,
    intervalAfterMin: 8,
    annualBalanceLabel: "연 9억 원 흑자 유지",
    primaryUsers: "도심 직장인, 대학생, 환승 승객",
    impactSummary:
      "출퇴근 시간대 만차 무정차 통과가 줄어들고 대기 시간이 평균 7분 단축됩니다.",
  },
  {
    id: "route-104",
    code: "104번",
    name: "청산마을 외곽 지선",
    zoneLabel: "북부 청산마을 · 청산고 · 시립병원",
    statusAfter: "폐지",
    dailyRiders: 310,
    intervalBeforeMin: 35,
    intervalAfterMin: null,
    annualBalanceLabel: "연 6.2억 원 적자",
    primaryUsers: "청산마을 고교생, 65세 이상 어르신",
    impactSummary:
      "노선이 폐지되어 큰길 간선 정류장까지 도보 20~25분 이동이 필요해집니다.",
  },
  {
    id: "route-n22",
    code: "N22번",
    name: "제2산업단지 심야선",
    zoneLabel: "제2공단 · 물류센터 · 터미널",
    statusAfter: "심야 단축",
    dailyRiders: 190,
    intervalBeforeMin: 40,
    intervalAfterMin: null,
    annualBalanceLabel: "연 4.8억 원 적자",
    primaryUsers: "야간 교대·미화 노동자, 물류 근무자",
    impactSummary:
      "23시 30분 이후 운행이 중단되어 심야 퇴근 시 대체 대중교통이 사라집니다.",
  },
  {
    id: "route-208",
    code: "208번",
    name: "남부 신도시 순환 지선",
    zoneLabel: "남부 주거단지 · 전통시장",
    statusAfter: "배차 확대",
    dailyRiders: 620,
    intervalBeforeMin: 20,
    intervalAfterMin: 45,
    annualBalanceLabel: "연 3.0억 원 적자",
    primaryUsers: "시장 상인, 맞벌이 학부모, 지역 주민",
    impactSummary:
      "노선은 유지되지만 배차 간격이 20분에서 45분으로 늘어나 환승 대기가 길어집니다.",
  },
];

export const VERIFIED_EVIDENCE: EvidenceItem[] = [
  {
    id: "ev-fact-budget",
    kind: "fact",
    routeId: "route-a",
    title: "한빛시 교통재정 분석 보고서 (연간 적자 보전 현황)",
    sourceLabel: "한빛시 대중교통과 · 공식 행정 통계",
    dateLabel: "2026년 9월 발표",
    quoteOrData:
      "최근 3년간 시내버스 준공영제 재정 지원금이 연 34억 원에서 48억 원으로 증가했습니다. 탑승객 하위 3개 노선 조정 시 연 14억 원을 절감해 간선 A 증차 및 노후 차량 교체에 투입할 수 있습니다.",
    metricHighlight: "재정 절감 14억 원/년 · 간선 혼잡도 18% 완화 예측",
  },
  {
    id: "ev-fact-ridership",
    kind: "fact",
    routeId: "route-104",
    title: "교통카드 승하차 연령대·시간대 실측 데이터",
    sourceLabel: "한빛시 교통정보센터 · 빅데이터 분석",
    dateLabel: "2026년 8월 집계",
    quoteOrData:
      "104번 노선의 일평균 이용객은 310명으로 전체 평균(2,400명)의 13% 수준이지만, 첫차~오전 8시 및 낮 시간대 탑승객의 68%가 청소년(통학)과 65세 이상(병원·장보기) 정기·우대권 이용자로 집계되었습니다.",
    metricHighlight: "104번 이용자 중 청소년·고령층 비중 68%",
  },
  {
    id: "ev-voice-student",
    kind: "voice",
    routeId: "route-104",
    title: "공청회 시민 발언 — 청산마을 거주 고교생",
    sourceLabel: "실제 공청회 속기록 · 김서연(청산고 2학년)",
    dateLabel: "2026년 10월 12일",
    quoteOrData:
      "\"104번이 사라지면 아침 7시 전에 큰길 정류장까지 25분을 걸어 나가야 해요. 여름 비 오는 날이나 겨울 어두운 아침엔 가로등도 드문 농로를 지나야 해서 무섭고, 1교시에 지각할까 봐 걱정됩니다.\"",
  },
  {
    id: "ev-voice-nightworker",
    kind: "voice",
    routeId: "route-n22",
    title: "현장 인터뷰 — 제2산업단지 야간 미화·교대 근무자",
    sourceLabel: "지역 신문 현장 취재 · 박정호(58세)",
    dateLabel: "2026년 10월 18일",
    quoteOrData:
      "\"밤 12시 반에 교대하고 나오면 자가용 없는 사람은 N22번 하나만 보고 버팁니다. 막차를 끊으면 하루 일당의 3분의 1을 택시비로 내야 하는데, 사실상 야간 일을 그만두라는 이야기나 다름없습니다.\"",
  },
  {
    id: "ev-voice-commuter",
    kind: "voice",
    routeId: "route-a",
    title: "현장 인터뷰 — 도심 간선 A 출퇴근 직장인",
    sourceLabel: "시민 제안 게시판 실명 의견 · 최유진(34세)",
    dateLabel: "2026년 10월 15일",
    quoteOrData:
      "\"매일 아침 8시에 역전 정류장에서 버스를 두 대씩 보내고 세 번째 버스에 겨우 몸을 구겨 넣습니다. 세금으로 텅 빈 버스만 굴리지 말고, 실제로 수만 명이 타는 간선부터 배차를 줄여주는 게 맞다고 봅니다.\"",
  },
  {
    id: "ev-voice-driver",
    kind: "voice",
    routeId: "route-208",
    title: "현장 인터뷰 — 104·208번 순환 운행 버스 기사",
    sourceLabel: "운수노조 한빛지부 간담회 · 이성민(12년 경력)",
    dateLabel: "2026년 10월 20일",
    quoteOrData:
      "\"낮에 한두 분 태우고 달릴 때는 연료비가 아깝다는 생각도 들지만, 매주 화요일마다 병원 가시는 할머니가 정류장에 서 계신 걸 알기에 노선을 접는다는 소식이 영 편치 않습니다. 대신 작은 마을버스로라도 이을 방법이 없는지 고민해 주면 좋겠습니다.\"",
  },
];

export const PRESET_STAKEHOLDERS: StakeholderPersona[] = [
  {
    id: "persona-official",
    role: "한빛시청 교통재정과 주무관",
    tagLabel: "행정 · 예산 효율 관점",
    context: "한정된 시 세금으로 전체 시민의 대중교통 서비스를 유지해야 하는 실무 담당자",
    starterQuestions: [
      "비수익 노선을 줄여서 절감한 예산은 구체적으로 어디에 쓰려고 하나요?",
      "노선이 없어지는 외곽 주민들의 불편은 어떤 현실적 제약 때문에 다 해결하기 어렵나요?",
      "폐지 대신 소형 버스나 수요응답형(DRT)으로 전환하지 않는 이유는 무엇인가요?",
    ],
  },
  {
    id: "persona-student",
    role: "청산마을 고등학교 통학생",
    tagLabel: "외곽 통학 · 이동권 관점",
    context: "104번 버스를 타고 매일 아침 시내 고등학교에 등교하는 17세 학생",
    starterQuestions: [
      "104번 노선이 없어지면 아침 등교 시간과 생활 리듬이 어떻게 달라지나요?",
      "다른 노선이나 가족의 차량으로 대신 이동할 수 있는 선택지가 있나요?",
      "시청이 말한 '적자 해소와 도심 배차 단축'에 대해 어떻게 생각하나요?",
    ],
  },
  {
    id: "persona-nightworker",
    role: "제2공단 야간 교대·청소 노동자",
    tagLabel: "심야 이동 · 생계비 관점",
    context: "밤 12시 이후 N22번 막차를 이용해 귀가하는 산업단지 야간 근무자",
    starterQuestions: [
      "심야 N22번 운행이 중단되면 퇴근길에 어떤 실제 문제가 생기나요?",
      "이용객이 하루 190명뿐이라 적자가 크다는 시의 입장에 대해서는 어떻게 느끼시나요?",
      "어떤 보완 대책이 마련되면 감축안을 납득할 수 있을까요?",
    ],
  },
  {
    id: "persona-commuter",
    role: "도심 간선 A 출퇴근 직장인",
    tagLabel: "다수 이용자 · 혼잡 완화 관점",
    context: "매일 아침 만차인 간선 A 버스로 출근하며 배차 단축을 기다리는 직장인",
    starterQuestions: [
      "도심 간선 배차가 15분에서 8분으로 줄어들면 일상에 어떤 변화가 생기나요?",
      "외곽·심야 노선 이용자들이 겪을 불편에 대해서는 어떻게 생각하시나요?",
      "세금 부담이 늘어나더라도 적자 노선을 유지하는 방안에 대해서는 어떤 입장인가요?",
    ],
  },
  {
    id: "persona-merchant",
    role: "남부 전통시장 반찬가게 상인",
    tagLabel: "지역 상권 · 생활경제 관점",
    context: "208번 버스를 타고 장 보러 오는 단골 주민 비율이 높은 전통시장 상인",
    starterQuestions: [
      "208번 배차 간격이 20분에서 45분으로 늘어나면 가게 손님들에게 어떤 영향이 있을까요?",
      "배차 확대가 시장 상권에 생각보다 큰 타격을 줄지, 아니면 큰 차이가 없을지 어떻게 보시나요?",
      "시에서 상권과 대중교통을 함께 살리려면 무엇을 고려해야 할까요?",
    ],
  },
  {
    id: "persona-driver",
    role: "적자 노선 운행 버스 운전기사",
    tagLabel: "현장 노동 · 운행 실태 관점",
    context: "도심 간선과 외곽 지선을 번갈아 운전하며 승객 변화를 매일 지켜보는 기사",
    starterQuestions: [
      "실제 운전석에서 본 104번과 간선 A의 분위기는 얼마나 다른가요?",
      "기사 입장에서 노선 통폐합은 근무 강도나 일자리에 어떤 영향을 주나요?",
      "현장에서 느낀, 보고서 숫자만으로는 보이지 않는 승객들의 모습은 무엇인가요?",
    ],
  },
];
