(function () {
  const dataset = window.LOTTO_RESULTS;
  const pensionDataset = window.PENSION_RESULTS ?? { draws: [], count: 0, latestRound: 0 };
  const recallProfile = window.LOTTO_RECALL_PROFILE ?? null;
  const sajuReferenceData = {
    solarTerms: window.SAJU_SOLAR_TERMS ?? { terms: [] },
    classicalSources: window.SAJU_CLASSICAL_SOURCES ?? { sources: [] },
    expertRules: window.SAJU_EXPERT_RULES ?? { rules: [] },
    expertCases: window.SAJU_EXPERT_CASES ?? { cases: [] },
    evalCases: window.SAJU_EVAL_CASES ?? { evalCases: [] },
    lottoBridgeRules: window.SAJU_LOTTO_BRIDGE_RULES ?? { rules: [] },
  };
  const draws = dataset?.draws ?? [];
  const pensionDraws = pensionDataset?.draws ?? [];
  const latest = draws.at(-1);
  const latestPension = pensionDraws.at(-1);

  const elements = {
    wood: { label: "목", color: "#4f8f45" },
    fire: { label: "화", color: "#cf5a3d" },
    earth: { label: "토", color: "#d99a20" },
    metal: { label: "금", color: "#6a7471" },
    water: { label: "수", color: "#2f68b1" },
  };

  const elementKeys = ["wood", "fire", "earth", "metal", "water"];
  const LOTTO_UNIVERSE_SIZE = 8145060;
  const lottoCombinationCount = LOTTO_UNIVERSE_SIZE;
  const CORE_CANDIDATE_MIN_K = 420;
  const DISPLAY_SAMPLE_K = 420;
  const AUTO_FRONTIER_NUMBER_COUNT = 25;
  const ACTIVE_FRONTIER_LIMIT_MAX = 29;
  const AUTO_CANDIDATE_POOL_BUDGET = 180000;
  const MIN_VALIDATED_RECALL_DRAWS = 100;
  const MIN_VALIDATED_RECALL_LIFT = 1.01;
  const FIVE_TICKET_DISJOINT_THREE_PLUS_RATE = 966650 / LOTTO_UNIVERSE_SIZE;
  const FIVE_TICKET_DISJOINT_FOUR_PLUS_RATE = 56750 / LOTTO_UNIVERSE_SIZE;
  const PENSION_GROUP_COUNT = 5;
  const PENSION_SERIAL_UNIVERSE_SIZE = 1000000;
  const PENSION_TICKET_UNIVERSE_SIZE = PENSION_GROUP_COUNT * PENSION_SERIAL_UNIVERSE_SIZE;
  const PENSION_RECOMMENDATION_COUNT = 5;
  const PENSION_REPLACEMENT_RESERVE_SIZE = 300;
  const generates = {
    wood: "fire",
    fire: "earth",
    earth: "metal",
    metal: "water",
    water: "wood",
  };
  const controls = {
    wood: "earth",
    earth: "water",
    water: "fire",
    fire: "metal",
    metal: "wood",
  };

  const stems = [
    ["갑", "wood"],
    ["을", "wood"],
    ["병", "fire"],
    ["정", "fire"],
    ["무", "earth"],
    ["기", "earth"],
    ["경", "metal"],
    ["신", "metal"],
    ["임", "water"],
    ["계", "water"],
  ];

  const branches = [
    ["자", "water"],
    ["축", "earth"],
    ["인", "wood"],
    ["묘", "wood"],
    ["진", "earth"],
    ["사", "fire"],
    ["오", "fire"],
    ["미", "earth"],
    ["신", "metal"],
    ["유", "metal"],
    ["술", "earth"],
    ["해", "water"],
  ];

  const hiddenStems = [
    [{ stem: 9, weight: 1 }],
    [
      { stem: 5, weight: 1 },
      { stem: 9, weight: 0.55 },
      { stem: 7, weight: 0.35 },
    ],
    [
      { stem: 0, weight: 1 },
      { stem: 2, weight: 0.55 },
      { stem: 4, weight: 0.35 },
    ],
    [{ stem: 1, weight: 1 }],
    [
      { stem: 4, weight: 1 },
      { stem: 1, weight: 0.55 },
      { stem: 9, weight: 0.35 },
    ],
    [
      { stem: 2, weight: 1 },
      { stem: 6, weight: 0.55 },
      { stem: 4, weight: 0.35 },
    ],
    [
      { stem: 3, weight: 1 },
      { stem: 5, weight: 0.55 },
    ],
    [
      { stem: 5, weight: 1 },
      { stem: 3, weight: 0.55 },
      { stem: 1, weight: 0.35 },
    ],
    [
      { stem: 6, weight: 1 },
      { stem: 8, weight: 0.55 },
      { stem: 4, weight: 0.35 },
    ],
    [{ stem: 7, weight: 1 }],
    [
      { stem: 4, weight: 1 },
      { stem: 7, weight: 0.55 },
      { stem: 3, weight: 0.35 },
    ],
    [
      { stem: 8, weight: 1 },
      { stem: 0, weight: 0.55 },
    ],
  ];

  const pillarWeights = {
    year: 0.85,
    month: 1.55,
    day: 1.15,
    hour: 0.9,
  };

  const tenGodLabels = {
    friend: "비견",
    rival: "겁재",
    eating: "식신",
    hurting: "상관",
    indirectWealth: "편재",
    directWealth: "정재",
    sevenKillings: "편관",
    directOfficer: "정관",
    indirectResource: "편인",
    directResource: "정인",
  };

  const elementDirections = {
    wood: { label: "동쪽", angle: 90, vibe: "성장과 시작" },
    fire: { label: "남쪽", angle: 180, vibe: "확장과 주목" },
    earth: { label: "중앙·남서쪽", angle: 225, vibe: "안정과 축적" },
    metal: { label: "서쪽", angle: 270, vibe: "정리와 결실" },
    water: { label: "북쪽", angle: 0, vibe: "흐름과 직감" },
  };

  const hourBranches = [
    { label: "자시", range: "23:30~01:29", branch: 0, midpoint: "00:30" },
    { label: "축시", range: "01:30~03:29", branch: 1, midpoint: "02:30" },
    { label: "인시", range: "03:30~05:29", branch: 2, midpoint: "04:30" },
    { label: "묘시", range: "05:30~07:29", branch: 3, midpoint: "06:30" },
    { label: "진시", range: "07:30~09:29", branch: 4, midpoint: "08:30" },
    { label: "사시", range: "09:30~11:29", branch: 5, midpoint: "10:30" },
    { label: "오시", range: "11:30~13:29", branch: 6, midpoint: "12:30" },
    { label: "미시", range: "13:30~15:29", branch: 7, midpoint: "14:30" },
    { label: "신시", range: "15:30~17:29", branch: 8, midpoint: "16:30" },
    { label: "유시", range: "17:30~19:29", branch: 9, midpoint: "18:30" },
    { label: "술시", range: "19:30~21:29", branch: 10, midpoint: "20:30" },
    { label: "해시", range: "21:30~23:29", branch: 11, midpoint: "22:30" },
  ];

  const birthPlaces = {
    unknown: { label: "출생지역 모름", lat: null, lng: null },
    seoul: { label: "서울특별시", lat: 37.5665, lng: 126.978 },
    incheon: { label: "인천광역시", lat: 37.4563, lng: 126.7052 },
    suwon: { label: "경기 수원시", lat: 37.2636, lng: 127.0286 },
    wonju: { label: "강원 원주시", lat: 37.3422, lng: 127.9202 },
    chuncheon: { label: "강원 춘천시", lat: 37.8813, lng: 127.7298 },
    gangneung: { label: "강원 강릉시", lat: 37.7519, lng: 128.8761 },
    daejeon: { label: "대전광역시", lat: 36.3504, lng: 127.3845 },
    daegu: { label: "대구광역시", lat: 35.8714, lng: 128.6014 },
    gwangju: { label: "광주광역시", lat: 35.1595, lng: 126.8526 },
    busan: { label: "부산광역시", lat: 35.1796, lng: 129.0756 },
    jeju: { label: "제주특별자치도", lat: 33.4996, lng: 126.5312 },
  };

  // IANA tzdb Asia/Seoul. Each UTC transition starts a new civil offset in seconds.
  const koreanOffsets = [
    ["1899-01-01T00:00:00Z", 30472],
    ["1908-03-31T15:32:08Z", 30600],
    ["1911-12-31T15:30:00Z", 32400],
    ["1948-05-31T15:00:00Z", 36000],
    ["1948-09-12T14:00:00Z", 32400],
    ["1949-04-02T15:00:00Z", 36000],
    ["1949-09-10T14:00:00Z", 32400],
    ["1950-03-31T15:00:00Z", 36000],
    ["1950-09-09T14:00:00Z", 32400],
    ["1951-05-05T15:00:00Z", 36000],
    ["1951-09-08T14:00:00Z", 32400],
    ["1954-03-20T15:00:00Z", 30600],
    ["1955-05-04T15:30:00Z", 34200],
    ["1955-09-08T14:30:00Z", 30600],
    ["1956-05-19T15:30:00Z", 34200],
    ["1956-09-29T14:30:00Z", 30600],
    ["1957-05-04T15:30:00Z", 34200],
    ["1957-09-21T14:30:00Z", 30600],
    ["1958-05-03T15:30:00Z", 34200],
    ["1958-09-20T14:30:00Z", 30600],
    ["1959-05-02T15:30:00Z", 34200],
    ["1959-09-19T14:30:00Z", 30600],
    ["1960-04-30T15:30:00Z", 34200],
    ["1960-09-17T14:30:00Z", 30600],
    ["1961-08-09T15:30:00Z", 32400],
    ["1987-05-09T17:00:00Z", 36000],
    ["1987-10-10T17:00:00Z", 32400],
    ["1988-05-07T17:00:00Z", 36000],
    ["1988-10-08T17:00:00Z", 32400],
  ].map(([start, seconds]) => ({ start: Date.parse(start), offset: seconds * 1000 }));

  const solarMonthTerms = [
    { key: "lichun", label: "입춘", longitude: 315, approxMonth: 2, approxDay: 4, monthNo: 1, branchIndex: 2, season: "spring" },
    { key: "jingzhe", label: "경칩", longitude: 345, approxMonth: 3, approxDay: 6, monthNo: 2, branchIndex: 3, season: "spring" },
    { key: "qingming", label: "청명", longitude: 15, approxMonth: 4, approxDay: 5, monthNo: 3, branchIndex: 4, season: "spring" },
    { key: "lixia", label: "입하", longitude: 45, approxMonth: 5, approxDay: 6, monthNo: 4, branchIndex: 5, season: "summer" },
    { key: "mangzhong", label: "망종", longitude: 75, approxMonth: 6, approxDay: 6, monthNo: 5, branchIndex: 6, season: "summer" },
    { key: "xiaoshu", label: "소서", longitude: 105, approxMonth: 7, approxDay: 7, monthNo: 6, branchIndex: 7, season: "summer" },
    { key: "liqiu", label: "입추", longitude: 135, approxMonth: 8, approxDay: 8, monthNo: 7, branchIndex: 8, season: "autumn" },
    { key: "bailu", label: "백로", longitude: 165, approxMonth: 9, approxDay: 8, monthNo: 8, branchIndex: 9, season: "autumn" },
    { key: "hanlu", label: "한로", longitude: 195, approxMonth: 10, approxDay: 8, monthNo: 9, branchIndex: 10, season: "autumn" },
    { key: "lidong", label: "입동", longitude: 225, approxMonth: 11, approxDay: 7, monthNo: 10, branchIndex: 11, season: "winter" },
    { key: "daxue", label: "대설", longitude: 255, approxMonth: 12, approxDay: 7, monthNo: 11, branchIndex: 0, season: "winter" },
    { key: "xiaohan", label: "소한", longitude: 285, approxMonth: 1, approxDay: 5, monthNo: 12, branchIndex: 1, season: "winter" },
  ];

  const stemCombinationRules = [
    { pair: [0, 5], element: "earth", label: "갑기합 토" },
    { pair: [1, 6], element: "metal", label: "을경합 금" },
    { pair: [2, 7], element: "water", label: "병신합 수" },
    { pair: [3, 8], element: "wood", label: "정임합 목" },
    { pair: [4, 9], element: "fire", label: "무계합 화" },
  ];

  const stemClashRules = [
    { pair: [0, 6], label: "갑경충" },
    { pair: [1, 7], label: "을신충" },
    { pair: [2, 8], label: "병임충" },
    { pair: [3, 9], label: "정계충" },
  ];

  const branchCombinationRules = [
    { pair: [0, 1], element: "earth", label: "자축합 토" },
    { pair: [2, 11], element: "wood", label: "인해합 목" },
    { pair: [3, 10], element: "fire", label: "묘술합 화" },
    { pair: [4, 9], element: "metal", label: "진유합 금" },
    { pair: [5, 8], element: "water", label: "사신합 수" },
    { pair: [6, 7], element: "earth", label: "오미합 토" },
  ];

  const branchClashRules = [
    { pair: [0, 6], label: "자오충" },
    { pair: [1, 7], label: "축미충" },
    { pair: [2, 8], label: "인신충" },
    { pair: [3, 9], label: "묘유충" },
    { pair: [4, 10], label: "진술충" },
    { pair: [5, 11], label: "사해충" },
  ];

  const branchHarmRules = [
    { pair: [0, 7], label: "자미해" },
    { pair: [1, 6], label: "축오해" },
    { pair: [2, 5], label: "인사해" },
    { pair: [3, 4], label: "묘진해" },
    { pair: [8, 11], label: "신해해" },
    { pair: [9, 10], label: "유술해" },
  ];

  const branchDestructionRules = [
    { pair: [0, 9], label: "자유파" },
    { pair: [1, 4], label: "축진파" },
    { pair: [2, 11], label: "인해파" },
    { pair: [3, 6], label: "묘오파" },
    { pair: [5, 8], label: "사신파" },
    { pair: [7, 10], label: "미술파" },
  ];

  const branchPunishmentRules = [
    { branches: [0, 3], label: "자묘형", minimum: 2 },
    { branches: [2, 5, 8], label: "인사신 삼형", minimum: 3 },
    { branches: [1, 7, 10], label: "축미술 삼형", minimum: 3 },
  ];

  const selfPunishmentBranches = new Map([
    [4, "진진 자형"],
    [6, "오오 자형"],
    [9, "유유 자형"],
    [11, "해해 자형"],
  ]);

  const threeHarmonyRules = [
    { branches: [8, 0, 4], element: "water", label: "신자진 수국" },
    { branches: [11, 3, 7], element: "wood", label: "해묘미 목국" },
    { branches: [2, 6, 10], element: "fire", label: "인오술 화국" },
    { branches: [5, 9, 1], element: "metal", label: "사유축 금국" },
  ];

  const seasonalHarmonyRules = [
    { branches: [2, 3, 4], element: "wood", label: "인묘진 방합" },
    { branches: [5, 6, 7], element: "fire", label: "사오미 방합" },
    { branches: [8, 9, 10], element: "metal", label: "신유술 방합" },
    { branches: [11, 0, 1], element: "water", label: "해자축 방합" },
  ];

  const voidBranchGroups = [
    [10, 11],
    [8, 9],
    [6, 7],
    [4, 5],
    [2, 3],
    [0, 1],
  ];

  const nobleBranchesByStem = {
    0: [1, 7],
    1: [0, 8],
    2: [11, 9],
    3: [11, 9],
    4: [1, 7],
    5: [0, 8],
    6: [1, 7],
    7: [2, 6],
    8: [3, 5],
    9: [3, 5],
  };

  const wenchangBranchByStem = {
    0: 5,
    1: 6,
    2: 8,
    3: 9,
    4: 8,
    5: 9,
    6: 11,
    7: 0,
    8: 2,
    9: 3,
  };

  const solarTermCache = new Map();

  const luckyCatalog = {
    wood: {
      colors: ["세이지 그린", "청록", "밝은 데님"],
      outfit: "자연스러운 니트나 데님, 세로선이 살아있는 실루엣",
      item: "나무 질감 키링, 작은 노트, 초록색 카드지갑",
      food: "샐러드, 파스타, 허브티, 싱싱한 과일",
    },
    fire: {
      colors: ["코랄", "체리 레드", "라이트 핑크"],
      outfit: "얼굴빛을 살리는 포인트 컬러 상의나 따뜻한 톤의 액세서리",
      item: "작은 조명, 립밤, 붉은 포인트 파우치",
      food: "따뜻한 차, 토마토 메뉴, 적당히 매콤한 음식",
    },
    earth: {
      colors: ["버터 옐로", "크림", "라이트 브라운"],
      outfit: "편안한 셔츠, 안정감 있는 스니커즈, 부드러운 소재",
      item: "세라믹 컵, 작은 파우치, 네모난 지갑",
      food: "밥, 단호박, 감자, 고소한 곡물 간식",
    },
    metal: {
      colors: ["화이트", "실버", "쿨 그레이"],
      outfit: "깔끔한 셔츠, 메탈 시계, 정돈된 단색 스타일",
      item: "은색 펜, 코인 케이스, 미니 거울",
      food: "배, 무, 두부, 담백한 국물",
    },
    water: {
      colors: ["블랙", "미드나잇 블루", "아이스 블루"],
      outfit: "흐르는 핏의 아우터, 어두운 톤 하의, 투명한 소재 포인트",
      item: "물병, 블루 계열 이어폰 케이스, 투명 파우치",
      food: "물, 차가운 면 요리, 해조류, 맑은 수프",
    },
  };

  const storeCandidates = [
    {
      name: "흥양마중물",
      address: "강원 원주시 치악로 2335 1층",
      lat: 37.4085,
      lng: 128.0158,
      region: ["강원", "원주시", "소초면", "흥양리"],
      note: "원주시에서 1등 배출 이력이 가장 많이 알려진 명당 후보",
      firstWins: 6,
      firstDraws: [1139, 1131, 883, 871, 739, 646],
      tags: ["원주", "1등다수", "명당"],
      element: "water",
      direction: "north",
      source: "regional-public-ranking",
    },
    {
      name: "주택복권방",
      address: "강원 원주시 우산초교길 29 1층",
      lat: 37.3692,
      lng: 127.9398,
      region: ["강원", "원주시", "우산동"],
      note: "원주시 우산동권에서 1등 배출 이력이 여러 번 알려진 후보",
      firstWins: 5,
      firstDraws: [1143, 1123, 1115, 1084, 917],
      tags: ["원주", "1등다수", "생활권"],
      element: "metal",
      direction: "north",
      source: "regional-public-ranking",
    },
    {
      name: "복권나라",
      address: "강원 원주시 평원로 23 1층",
      lat: 37.3494,
      lng: 127.9506,
      region: ["강원", "원주시", "중앙동"],
      note: "원주시 중앙동권에서 1등 배출 이력이 알려진 후보",
      firstWins: 3,
      firstDraws: [1126, 1100, 992],
      tags: ["원주", "1등다수", "중앙권"],
      element: "earth",
      direction: "center",
      source: "regional-public-ranking",
    },
    {
      name: "스파",
      address: "서울 노원구 동일로 1493 주공10단지종합상가111",
      lat: 37.6605,
      lng: 127.0736,
      region: ["서울", "노원구", "상계동"],
      note: "동행복권 당첨 판매점 목록에 반복 등장하는 서울권 명당 후보",
      firstWins: 49,
      tags: ["전통명당", "상가", "유동인구"],
      element: "metal",
      direction: "north",
      source: "dhlottery-top-store",
    },
    {
      name: "로또킹",
      address: "서울 영등포구 영중로 2 1층(영등포동3가)",
      lat: 37.5182,
      lng: 126.9067,
      region: ["서울", "영등포구", "영등포"],
      note: "역세권과 상권 흐름이 강한 서울 서남권 후보",
      tags: ["역세권", "상권", "퇴근길"],
      element: "water",
      direction: "west",
      source: "dhlottery-top-store",
    },
    {
      name: "가로판매대",
      address: "서울 강동구 올림픽로 648 천호역 3번 출구 앞",
      lat: 37.5386,
      lng: 127.1234,
      region: ["서울", "강동구", "천호"],
      note: "천호역 유동 흐름을 타는 가판형 후보",
      tags: ["역세권", "가판", "동선"],
      element: "wood",
      direction: "east",
      source: "dhlottery-top-store",
    },
    {
      name: "교통카드판매대",
      address: "서울 강동구 상일로15길 18 1층",
      lat: 37.5511,
      lng: 127.1697,
      region: ["서울", "강동구", "상일동"],
      note: "최근 회차 1등 배출점 목록에 등장한 동쪽 권역 후보",
      tags: ["최근등장", "동네형", "자동"],
      element: "wood",
      direction: "east",
      source: "dhlottery-top-store",
    },
    {
      name: "캐논종합",
      address: "서울 용산구 새창로 156 3층 큰길가 오른쪽 네번째칸",
      lat: 37.5351,
      lng: 126.9609,
      region: ["서울", "용산구", "용문동"],
      note: "중앙권 이동 동선과 맞는 용산권 후보",
      tags: ["중앙권", "큰길", "이동동선"],
      element: "earth",
      direction: "center",
      source: "dhlottery-top-store",
    },
    {
      name: "신공주 로또",
      address: "서울 마포구 월드컵북로4길 65 1층",
      lat: 37.5576,
      lng: 126.9236,
      region: ["서울", "마포구", "홍대"],
      note: "젊은 상권과 밤 시간대 흐름이 강한 서북권 후보",
      tags: ["젊은상권", "도보", "저녁"],
      element: "fire",
      direction: "west",
      source: "dhlottery-top-store",
    },
    {
      name: "돈벼락맞는곳",
      address: "부산 동구 조방로49번길 18-1",
      lat: 35.1396,
      lng: 129.0592,
      region: ["부산", "동구", "범일동"],
      note: "부산권 당첨 판매점 목록에 등장한 이름부터 강한 후보",
      tags: ["부산", "재성테마", "동구"],
      element: "water",
      direction: "south",
      source: "dhlottery-top-store",
    },
    {
      name: "송천복권방",
      address: "부산 해운대구 선수촌로 108",
      lat: 35.2003,
      lng: 129.1263,
      region: ["부산", "해운대구", "반여동"],
      note: "해운대 생활권에서 접근하기 좋은 동네형 후보",
      tags: ["부산", "동네형", "생활권"],
      element: "water",
      direction: "east",
      source: "dhlottery-top-store",
    },
    {
      name: "세원로또복권방",
      address: "부산 수영구 수영로725번길 53 101호",
      lat: 35.1667,
      lng: 129.1144,
      region: ["부산", "수영구", "수영"],
      note: "부산 수영 생활권에서 접근성이 좋은 최근 당첨 판매점 후보",
      tags: ["부산", "역세권", "명당"],
      element: "water",
      direction: "east",
      source: "dhlottery-top-store",
    },
    {
      name: "자갈치 도깨비명당",
      address: "부산 중구 자갈치로 33 501,502호",
      lat: 35.0969,
      lng: 129.0305,
      region: ["부산", "중구", "자갈치"],
      note: "부산 원도심 상권과 명당 이미지를 함께 보는 후보",
      tags: ["부산", "전통명당", "상권"],
      element: "water",
      direction: "south",
      source: "dhlottery-top-store",
    },
    {
      name: "복권명당(영남점)",
      address: "대구 달서구 월배로 122",
      lat: 35.8166,
      lng: 128.5277,
      region: ["대구", "달서구", "월배"],
      note: "대구 달서구권 명당형 후보",
      tags: ["대구", "명당", "생활권"],
      element: "earth",
      direction: "west",
      source: "dhlottery-top-store",
    },
    {
      name: "무량복권",
      address: "대구 수성구 시지로 37 1층 동편상가",
      lat: 35.8396,
      lng: 128.7049,
      region: ["대구", "수성구", "시지"],
      note: "대구 수성구 동선에서 보는 최근 당첨 판매점 후보",
      tags: ["대구", "동네형", "생활권"],
      element: "earth",
      direction: "east",
      source: "dhlottery-top-store",
    },
    {
      name: "복권왕국",
      address: "인천 부평구 경인로 931",
      lat: 37.4895,
      lng: 126.7241,
      region: ["인천", "부평구", "부평"],
      note: "인천 부평 상권 흐름을 보는 후보",
      tags: ["인천", "상권", "큰길"],
      element: "metal",
      direction: "west",
      source: "dhlottery-top-store",
    },
    {
      name: "한국인세계대박복권",
      address: "인천 연수구 한나루로197번길 34",
      lat: 37.4194,
      lng: 126.6788,
      region: ["인천", "연수구", "옥련동"],
      note: "인천 연수권에서 생활 동선과 명당성을 함께 보는 후보",
      tags: ["인천", "명당", "생활권"],
      element: "metal",
      direction: "south",
      source: "dhlottery-top-store",
    },
    {
      name: "NBA(엔비에이)",
      address: "인천 중구 신도시남로142번길 6 1동 1층 128호",
      lat: 37.4891,
      lng: 126.4918,
      region: ["인천", "중구", "운서동"],
      note: "인천 영종 생활권에서 이동 부담을 줄이는 후보",
      tags: ["인천", "역세권", "상권"],
      element: "metal",
      direction: "west",
      source: "dhlottery-top-store",
    },
    {
      name: "성호복권방",
      address: "대전 대덕구 신일동로 1",
      lat: 36.4347,
      lng: 127.4045,
      region: ["대전", "대덕구", "신일동"],
      note: "대전권 공식 당첨 판매점 목록에 등장한 후보",
      tags: ["대전", "동네형", "산업단지"],
      element: "metal",
      direction: "center",
      source: "dhlottery-top-store",
    },
    {
      name: "포시즌",
      address: "경남 김해시 내외중앙로 99 복권판매점",
      lat: 35.2347,
      lng: 128.8668,
      region: ["경남", "김해시", "내외동"],
      note: "김해권 생활상권 후보",
      tags: ["경남", "김해", "상권"],
      element: "wood",
      direction: "south",
      source: "dhlottery-top-store",
    },
    {
      name: "대박복권방",
      address: "서울 구로구 개봉로17길 18",
      lat: 37.4897,
      lng: 126.8587,
      region: ["서울", "구로구", "개봉동"],
      note: "서울 서남권 주거 동선과 맞는 후보",
      tags: ["서울", "서남권", "주거동선"],
      element: "earth",
      direction: "west",
      source: "dhlottery-top-store",
    },
    {
      name: "천하명당로또복권",
      address: "서울 서대문구 세무서길 12",
      lat: 37.5892,
      lng: 126.9446,
      region: ["서울", "서대문구", "홍제동"],
      note: "서울 서북권에서 명당 이미지를 가진 후보",
      tags: ["서울", "서북권", "명당"],
      element: "metal",
      direction: "west",
      source: "dhlottery-top-store",
    },
    {
      name: "행운복권방",
      address: "서울 은평구 서오릉로 10",
      lat: 37.6041,
      lng: 126.9297,
      region: ["서울", "은평구", "녹번동"],
      note: "은평권 생활동선 후보",
      tags: ["서울", "은평", "생활권"],
      element: "wood",
      direction: "west",
      source: "dhlottery-top-store",
    },
  ];

  const form = document.querySelector("#settingsForm");
  const birthDate = document.querySelector("#birthDate");
  const birthCalendar = document.querySelector("#birthCalendar");
  const birthGender = document.querySelector("#birthGender");
  const birthCalendarStatus = document.querySelector("#birthCalendarStatus");
  const birthTime = document.querySelector("#birthTime");
  const birthBranch = document.querySelector("#birthBranch");
  const birthPlace = document.querySelector("#birthPlace");
  const timeCorrection = document.querySelector("#timeCorrection");
  const midnightRule = document.querySelector("#midnightRule");
  const timeCorrectionStatus = document.querySelector("#timeCorrectionStatus");
  const unknownTime = document.querySelector("#unknownTime");
  const aiFirstMode = document.querySelector("#aiFirstMode");
  const ignoreSaju = document.querySelector("#ignoreSaju");
  const useClosestReference = document.querySelector("#useClosestReference");
  const recentWindow = document.querySelector("#recentWindow");
  const candidatePoolSize = document.querySelector("#candidatePoolSize");
  const sajuWeight = document.querySelector("#sajuWeight");
  const setCount = document.querySelector("#setCount");
  const minScore = document.querySelector("#minScore");
  const topOnly = document.querySelector("#topOnly");
  const interpretationMode = document.querySelector("#interpretationMode");
  const useLocation = document.querySelector("#useLocation");
  const walkRange = document.querySelector("#walkRange");
  const locationStatus = document.querySelector("#locationStatus");
  const helpPopover = document.querySelector("#helpPopover");
  const dailyFortune = document.querySelector("#dailyFortune");
  const fortuneTabs = document.querySelectorAll(".fortune-tab");
  const latestDrawResult = document.querySelector("#latestDrawResult");
  const drawSelect = document.querySelector("#drawSelect");
  const candidateStats = document.querySelector("#candidateStats");
  const gameTabs = document.querySelectorAll(".game-tab");
  const lottoWorkspace = document.querySelector("#lottoWorkspace");
  const pensionWorkspace = document.querySelector("#pensionWorkspace");
  const pensionForm = document.querySelector("#pensionForm");
  const pensionBirthDate = document.querySelector("#pensionBirthDate");
  const pensionSetCount = document.querySelector("#pensionSetCount");
  const pensionMode = document.querySelector("#pensionMode");
  const pensionStats = document.querySelector("#pensionStats");
  const pensionRecommendations = document.querySelector("#pensionRecommendations");
  const pensionWealthMoment = document.querySelector("#pensionWealthMoment");

  let userPosition = null;
  let userRegionLabel = "";
  let activeFortunePeriod = "today";
  let activeGame = "lotto";
  const lottoState = {
    generation: 0,
    lastResult: null,
    active: true,
    refreshTimer: null,
    portfolioComputeTimer: null,
    previousAuditTimer: null,
    learningProfileCache: new Map(),
    personalPortfolioCache: new Map(),
    replayCandidateCache: new Map(),
  };
  const pensionState = {
    generation: 0,
    lastResult: null,
    active: false,
    refreshTimer: null,
    cache: new Map(),
  };
  const aiFirstState = { report: recallProfile?.aiFirst, timer: null, fetching: false, retryAfter: 0 };
  const profileStorageKey = "saju-lotto-profile-v1";
  const pensionProfileStorageKey = "saju-lotto-pension-profile-v2";
  // Lunar 1899-01-01 corresponds to Gregorian 1899-02-10. Index months once.
  const koreanLunarMonths = [];
  let monthStart = Date.UTC(1899, 1, 10);
  for (const [index, bits] of (window.KOREAN_LUNAR_YEARS ?? []).entries()) {
    const year = 1899 + index;
    const leapMonth = (bits >> 12) & 15;
    for (let month = 1; month <= 12; month += 1) {
      for (const leap of month === leapMonth ? [false, true] : [false]) {
        const days = 29 + ((bits >> (leap ? 16 : 12 - month)) & 1);
        koreanLunarMonths.push({ year, month, leap, days, start: monthStart });
        monthStart += days * 86400000;
      }
    }
  }

  function clamp(value, min = 0, max = 1) {
    return Math.max(min, Math.min(max, value));
  }

  function mod(value, divisor) {
    return ((value % divisor) + divisor) % divisor;
  }

  function generatedBy(element) {
    return elementKeys.find((key) => generates[key] === element);
  }

  function controlledBy(element) {
    return elementKeys.find((key) => controls[key] === element);
  }

  function stemPolarity(stemIndex) {
    return mod(stemIndex, 2) === 0 ? "yang" : "yin";
  }

  function polarityLabel(polarity) {
    return polarity === "yang" ? "양" : "음";
  }

  function genderLabel(value) {
    return (
      {
        male: "남성",
        female: "여성",
        unknown: "성별 미선택",
      }[value] ?? "성별 미선택"
    );
  }

  function elementLabel(element) {
    return elements[element].label;
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("ko-KR").format(value);
  }

  function getExactInclusionRate(candidateCount) {
    return clamp(Number(candidateCount) / LOTTO_UNIVERSE_SIZE, 0, 1);
  }

  function candidateNetworkIsValidated() {
    const validation = recallProfile?.walkForwardPolicy?.holdoutValidation;
    return (
      Number(recallProfile?.basisLatestDraw) === Number(dataset?.latestDraw) &&
      Number(validation?.validationDraws ?? 0) >= MIN_VALIDATED_RECALL_DRAWS &&
      Number(validation?.lift ?? 0) >= MIN_VALIDATED_RECALL_LIFT
    );
  }

  function finalPortfolioModelIsValidated() {
    const validation = recallProfile?.walkForwardPolicy?.finalPortfolioValidation;
    return (
      Number(recallProfile?.basisLatestDraw) === Number(dataset?.latestDraw) &&
      Number(validation?.validationDraws ?? 0) >= MIN_VALIDATED_RECALL_DRAWS &&
      Number(validation?.exactLift ?? 0) >= MIN_VALIDATED_RECALL_LIFT &&
      Number(validation?.hit3PlusLift ?? 0) >= MIN_VALIDATED_RECALL_LIFT
    );
  }

  function formatPercent(value, digits = 3) {
    return `${(Number(value) * 100).toFixed(digits)}%`;
  }

  function formatMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) return "정보 없음";
    return `${formatNumber(amount)}원`;
  }

  const prizeTaxFreeLimit = 2000000;
  const prizeTaxHighLimit = 300000000;
  const prizeTaxBaseRate = 0.22;
  const prizeTaxHighRate = 0.33;

  function estimateNetPrize(amount, options = {}) {
    const gross = Number(amount);
    if (!Number.isFinite(gross) || gross <= 0) {
      return { gross: 0, tax: 0, net: 0 };
    }

    if (!options.recurring && gross <= prizeTaxFreeLimit) {
      return { gross, tax: 0, net: gross };
    }

    const taxable = options.recurring ? gross : Math.max(0, gross - prizeTaxFreeLimit);
    const baseTaxable = Math.min(taxable, prizeTaxHighLimit);
    const highTaxable = Math.max(0, taxable - prizeTaxHighLimit);
    const tax = Math.floor(baseTaxable * prizeTaxBaseRate + highTaxable * prizeTaxHighRate);
    return { gross, tax, net: Math.max(0, gross - tax) };
  }

  function formatPrizeNetLine(amount, options = {}) {
    const estimate = estimateNetPrize(amount, options);
    if (!estimate.gross) return "";
    const label = estimate.tax > 0 ? "세후 예상" : "세후 예상";
    return `<small class="net-prize-line">${label} ${formatMoney(estimate.net)}</small>`;
  }

  function compactWon(amount) {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return "0원";
    if (value >= 100000000) {
      const eok = Math.floor(value / 100000000);
      const man = Math.floor((value % 100000000) / 10000);
      return man ? `${formatNumber(eok)}억 ${formatNumber(man)}만원` : `${formatNumber(eok)}억원`;
    }
    if (value >= 10000) return `${formatNumber(Math.floor(value / 10000))}만원`;
    return `${formatNumber(value)}원`;
  }

  function formatDay(date) {
    return new Intl.DateTimeFormat("ko-KR", {
      weekday: "short",
      month: "numeric",
      day: "numeric",
    }).format(date);
  }

  function degToRad(value) {
    return (value * Math.PI) / 180;
  }

  function normalizeDegrees(value) {
    return mod(value, 360);
  }

  function signedAngleDistance(longitude, target) {
    return mod(longitude - target + 540, 360) - 180;
  }

  function sunApparentLongitude(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const t = (jd - 2451545) / 36525;
    const meanLongitude = normalizeDegrees(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
    const meanAnomaly = normalizeDegrees(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
    const equationOfCenter =
      (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(degToRad(meanAnomaly)) +
      (0.019993 - 0.000101 * t) * Math.sin(degToRad(2 * meanAnomaly)) +
      0.000289 * Math.sin(degToRad(3 * meanAnomaly));
    const trueLongitude = meanLongitude + equationOfCenter;
    const omega = 125.04 - 1934.136 * t;
    return normalizeDegrees(trueLongitude - 0.00569 - 0.00478 * Math.sin(degToRad(omega)));
  }

  function kstPartsFromUtc(date) {
    const kst = new Date(date.getTime() + 9 * 60 * 60000);
    return {
      year: kst.getUTCFullYear(),
      month: kst.getUTCMonth() + 1,
      day: kst.getUTCDate(),
      hour: kst.getUTCHours(),
      minute: kst.getUTCMinutes(),
    };
  }

  function localTimestamp(year, month, day, hour = 0, minute = 0) {
    return Date.UTC(year, month - 1, day, hour, minute);
  }

  function officialSolarTermBoundary(term, year) {
    const officialTerms = Array.isArray(sajuReferenceData.solarTerms?.terms)
      ? sajuReferenceData.solarTerms.terms
      : [];
    let entry = officialTerms.find((item) => {
      const sameYear = Number(item.year) === Number(year);
      const sameLongitude = Math.abs(Number(item.longitude) - Number(term.longitude)) < 0.001;
      const sameKey = item.key === term.key;
      return sameYear && (sameLongitude || sameKey);
    });

    if (!entry && sajuReferenceData.solarTerms?.compact) {
      const definitions = Array.isArray(sajuReferenceData.solarTerms.definitions)
        ? sajuReferenceData.solarTerms.definitions
        : [];
      const definition = definitions.find(
        (item) => item.key === term.key || Math.abs(Number(item.longitude) - Number(term.longitude)) < 0.001,
      );
      const compactEntry = sajuReferenceData.solarTerms.years?.[String(year)]?.find(
        (item) => Number(item?.[0]) === Number(definition?.no),
      );
      if (definition && compactEntry) {
        entry = {
          ...definition,
          year: Number(year),
          month: compactEntry[1],
          day: compactEntry[2],
          hour: compactEntry[3],
          minute: compactEntry[4],
          source: "KASI_24_TERM_TABLE_1920_2100",
        };
      }
    }
    if (!entry) return null;

    const yearPart = Number(entry.year);
    const monthPart = Number(entry.month);
    const dayPart = Number(entry.day);
    const hourPart = Number.isFinite(Number(entry.hour)) ? Number(entry.hour) : 0;
    const minutePart = Number.isFinite(Number(entry.minute)) ? Number(entry.minute) : 0;
    if (![yearPart, monthPart, dayPart, hourPart, minutePart].every(Number.isFinite)) return null;

    const localTs = localTimestamp(yearPart, monthPart, dayPart, hourPart, minutePart);
    return {
      ...term,
      label: entry.label || term.label,
      source: entry.source || "KASI_SPECIAL_DAY_API",
      precision: entry.hour == null || entry.minute == null ? "official-date" : "official-time",
      localParts: {
        year: yearPart,
        month: monthPart,
        day: dayPart,
        hour: hourPart,
        minute: minutePart,
      },
      localTs,
      utcDate: new Date(localTs - 9 * 60 * 60000),
    };
  }

  function solarTermBoundary(term, year) {
    const key = `${year}:${term.key}`;
    if (solarTermCache.has(key)) return solarTermCache.get(key);

    const official = officialSolarTermBoundary(term, year);
    if (official) {
      solarTermCache.set(key, official);
      return official;
    }

    let low = Date.UTC(year, term.approxMonth - 1, term.approxDay - 4, 0, 0);
    let high = Date.UTC(year, term.approxMonth - 1, term.approxDay + 4, 23, 59);
    let lowValue = signedAngleDistance(sunApparentLongitude(new Date(low)), term.longitude);
    let highValue = signedAngleDistance(sunApparentLongitude(new Date(high)), term.longitude);

    for (let tries = 0; tries < 4 && !(lowValue <= 0 && highValue >= 0); tries += 1) {
      low -= 2 * 86400000;
      high += 2 * 86400000;
      lowValue = signedAngleDistance(sunApparentLongitude(new Date(low)), term.longitude);
      highValue = signedAngleDistance(sunApparentLongitude(new Date(high)), term.longitude);
    }

    for (let i = 0; i < 46; i += 1) {
      const mid = Math.floor((low + high) / 2);
      const value = signedAngleDistance(sunApparentLongitude(new Date(mid)), term.longitude);
      if (value < 0) low = mid;
      else high = mid;
    }

    const utcDate = new Date(Math.floor((low + high) / 2));
    const parts = kstPartsFromUtc(utcDate);
    const boundary = {
      ...term,
      utcDate,
      localParts: parts,
      localTs: localTimestamp(parts.year, parts.month, parts.day, parts.hour, parts.minute),
    };
    solarTermCache.set(key, boundary);
    return boundary;
  }

  function solarTermBoundariesAround(year) {
    return [year - 1, year, year + 1]
      .flatMap((targetYear) => solarMonthTerms.map((term) => solarTermBoundary(term, targetYear)))
      .sort((a, b) => a.localTs - b.localTs);
  }

  function formatSolarTerm(boundary) {
    const parts = boundary.localParts;
    return `${boundary.label} ${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(
      2,
      "0",
    )} ${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`;
  }

  function dateToIso(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate(),
    ).padStart(2, "0")}`;
  }

  function windowOptionInfo(value, sourceCount = draws.length) {
    if (String(value) === "all") {
      return {
        value: "all",
        size: Math.max(1, sourceCount),
        label: "전체 회차",
      };
    }

    const size = clamp(Number(value) || 50, 20, Math.max(20, sourceCount || 50));
    return {
      value: String(size),
      size,
      label: `최근 ${size}회`,
    };
  }

  function currentWindowInfo(sourceCount = draws.length) {
    return windowOptionInfo(recentWindow?.value ?? "50", sourceCount);
  }

  function settingWindowLabel(setting) {
    if (!setting) return "최근 흐름";
    if (setting.windowValue === "all" || setting.windowSize === "all") return "전체 회차";
    return `최근 ${Number(setting.windowSize) || Number(setting.windowValue) || 50}회`;
  }

  function availableWindowOptions(selectedValue = recentWindow?.value ?? "50") {
    const base = ["20", "50", "100", "200", "500", "700", "1000", "all"];
    const selected = String(selectedValue);
    return base.includes(selected) ? base : [...base, selected];
  }

  function isoFromParts(year, month, day) {
    return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function parseIsoDateParts(value) {
    const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    };
  }

  function lunarPartsFromSolar(year, month, day) {
    const time = localTimestamp(year, month, day);
    const entry = koreanLunarMonths.find((item) => time >= item.start && time < item.start + item.days * 86400000);
    return entry && { year: entry.year, month: entry.month, leap: entry.leap, day: 1 + (time - entry.start) / 86400000 };
  }

  function solarPartsFromLunar(year, month, day, leap) {
    const entry = koreanLunarMonths.find((item) => item.year === year && item.month === month && item.leap === leap);
    if (!entry || day < 1 || day > entry.days) return null;
    const date = new Date(entry.start + (day - 1) * 86400000);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
  }

  function validatedBirthDate(text, calendar = "solar") {
    const input = parseIsoDateParts(text);
    if (!input || input.year < 1900 || input.month < 1 || input.month > 12 || input.day < 1) return null;
    const { year, month, day } = input;
    const leap = calendar === "lunar-leap";
    const lunar = calendar === "lunar" || leap;
    const solar = lunar ? solarPartsFromLunar(year, month, day, leap) : input;
    if (!solar || new Date(localTimestamp(solar.year, solar.month, solar.day)).getUTCDate() !== solar.day) return null;
    const today = kstPartsFromUtc(new Date());
    if (isoFromParts(solar.year, solar.month, solar.day) > isoFromParts(today.year, today.month, today.day)) return null;
    return { ...solar, input, calendar: lunar ? "lunar" : "solar", leap, converted: lunar };
  }

  function selectedBirthDateParts() {
    return validatedBirthDate(birthDate.value, birthCalendar?.value);
  }

  function selectValueIfAvailable(select, value) {
    if (!select || value == null) return;
    if ([...select.options].some((option) => option.value === String(value))) {
      select.value = String(value);
    }
  }

  function readSavedProfile() {
    if (typeof localStorage === "undefined") return null;
    try {
      return JSON.parse(localStorage.getItem(profileStorageKey) ?? "null");
    } catch {
      return null;
    }
  }

  function saveProfile() {
    if (typeof localStorage === "undefined") return;
    const validBirth = selectedBirthDateParts();
    const profile = {
      birthCalendar: birthCalendar?.value ?? "solar",
      birthGender: birthGender?.value ?? "unknown",
      birthDate: birthDate.value,
      birthBranch: birthBranch?.value ?? "6",
      birthTime: birthTime.value,
      unknownTime: Boolean(unknownTime?.checked),
      birthPlace: birthPlace?.value ?? "unknown",
      timeCorrection: Boolean(timeCorrection?.checked),
      midnightRule: midnightRule?.value ?? "traditional",
      recentWindow: recentWindow?.value ?? "50",
      candidatePoolSize: candidatePoolSize?.value ?? "auto",
      setCount: setCount?.value ?? "5",
      topOnly: Boolean(topOnly?.checked),
      walkRange: walkRange?.value ?? "10",
      savedAt: new Date().toISOString(),
    };

    try {
      const saved = validBirth ? profile : { ...readSavedProfile(), setCount: setCount.value };
      saved.aiFirstMode = aiFirstMode.checked;
      saved.ignoreSaju = ignoreSaju.checked;
      saved.useClosestReference = useClosestReference.checked;
      localStorage.setItem(profileStorageKey, JSON.stringify(saved));
    } catch {
      // Profile memory is optional; the app still works without browser storage.
    }
  }

  function restoreProfile() {
    const profile = readSavedProfile();
    if (!profile) return false;

    aiFirstMode.checked = profile.aiFirstMode === true;
    ignoreSaju.checked = !aiFirstMode.checked && profile.ignoreSaju === true;
    useClosestReference.checked = ignoreSaju.checked && profile.useClosestReference === true;
    selectValueIfAvailable(birthCalendar, profile.birthCalendar);
    selectValueIfAvailable(birthGender, profile.birthGender);
    if (typeof profile.birthDate === "string") birthDate.value = profile.birthDate;
    selectValueIfAvailable(birthBranch, profile.birthBranch);
    birthTime.value = profile.birthTime ?? "";
    if (unknownTime) unknownTime.checked = Boolean(profile.unknownTime);
    selectValueIfAvailable(birthPlace, profile.birthPlace);
    if (timeCorrection && typeof profile.timeCorrection === "boolean") {
      timeCorrection.checked = profile.timeCorrection;
    }
    selectValueIfAvailable(midnightRule, profile.midnightRule);
    selectValueIfAvailable(recentWindow, profile.recentWindow);
    selectValueIfAvailable(candidatePoolSize, profile.candidatePoolSize);
    if (setCount && profile.setCount != null) setCount.value = String(clamp(Number(profile.setCount) || 5, 1, 10));
    if (topOnly && typeof profile.topOnly === "boolean") topOnly.checked = profile.topOnly;
    selectValueIfAvailable(walkRange, profile.walkRange);
    if (birthBranch && unknownTime) birthBranch.disabled = unknownTime.checked;

    return true;
  }

  function readPensionProfile() {
    if (typeof localStorage === "undefined") return null;
    try {
      return JSON.parse(localStorage.getItem(pensionProfileStorageKey) ?? "null");
    } catch {
      return null;
    }
  }

  function savePensionProfile() {
    if (typeof localStorage === "undefined") return;
    const profile = {
      version: 6,
      birthDate: pensionBirthDate?.value ?? "",
      mode: pensionMode?.value ?? "set",
      savedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(pensionProfileStorageKey, JSON.stringify(profile));
    } catch {
      // Pension profile memory is optional.
    }
  }

  function restorePensionProfile() {
    const profile = readPensionProfile();
    if (!profile) return false;
    if (pensionBirthDate && typeof profile.birthDate === "string") {
      pensionBirthDate.value = normalizeBirthDateText(profile.birthDate);
    }
    if (pensionSetCount) pensionSetCount.value = String(PENSION_RECOMMENDATION_COUNT);
    selectValueIfAvailable(
      pensionMode,
      profile.version >= 2 ? profile.mode : "set",
    );
    return true;
  }

  function boundedCacheGet(cache, key, compute, limit = 12) {
    if (cache.has(key)) return cache.get(key);

    const value = compute();
    cache.set(key, value);

    while (cache.size > limit) {
      cache.delete(cache.keys().next().value);
    }

    return value;
  }

  function birthStateKey(mode = interpretationMode?.value ?? "balance") {
    return [
      dataset.latestDraw,
      birthCalendar?.value,
      birthGender?.value,
      birthDate?.value,
      birthBranch?.value,
      birthTime.value,
      unknownTime?.checked,
      birthPlace?.value,
      timeCorrection?.checked,
      midnightRule?.value,
      mode,
    ].join("|");
  }

  function getCachedLearningProfile() {
    const key = ["statistical-learning-v1", dataset.latestDraw, recentWindow.value].join("|");
    return boundedCacheGet(lottoState.learningProfileCache, key, buildObjectiveLearningProfile, 10);
  }

  function getCachedPersonalPortfolio() {
    const key = ["portfolio", birthStateKey("all")].join("|");
    return boundedCacheGet(lottoState.personalPortfolioCache, key, buildPersonalPortfolio, 8);
  }

  function peekCachedPersonalPortfolio() {
    return lottoState.personalPortfolioCache.get(["portfolio", birthStateKey("all")].join("|")) ?? null;
  }

  function normalizeBirthDateText(value) {
    const digits = String(value || "").replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
  }

  function validateBirthInput() {
    birthDate.value = normalizeBirthDateText(birthDate.value);
    const parts = selectedBirthDateParts();
    let message = "";
    if (!parts) {
      message = birthCalendar.value === "solar"
        ? "1900년 이후 오늘까지의 실제 양력 생년월일을 입력해 주세요."
        : "해당 음력 날짜를 확인해 주세요. 평달·윤달, 29일·30일 여부와 미래 날짜를 확인하세요.";
    } else if (!computeBirthCorrection(parts).validClock) {
      message = "한국 시계가 앞으로 바뀌며 건너뛴 시각입니다. 출생 기록의 시각을 확인해 주세요.";
    }
    birthDate.setCustomValidity(message);
    birthCalendarStatus.textContent = message || birthCalendarDescription(parts);
    document.querySelector("#lottoWorkspace .main-panel").hidden = Boolean(message);
    document.querySelector("#elementBars").hidden = Boolean(message);
    if (message) timeCorrectionStatus.textContent = "";
    return !message;
  }

  function birthCalendarDescription(parts) {
    const iso = isoFromParts(parts.year, parts.month, parts.day);
    if (parts.converted) return `음력 ${parts.leap ? "윤달" : "평달"} ${birthDate.value} → 양력 ${iso}`;
    const lunar = lunarPartsFromSolar(parts.year, parts.month, parts.day);
    return lunar
      ? `양력 ${iso} · 음력 ${lunar.leap ? "윤달" : "평달"} ${isoFromParts(lunar.year, lunar.month, lunar.day)}`
      : `양력 ${iso}`;
  }

  function branchForClock(hour, minute = 0) {
    return Math.floor(mod(hour * 60 + minute + 60, 1440) / 120);
  }

  function selectedBirthPlace() {
    return birthPlaces[birthPlace?.value] ?? birthPlaces.unknown;
  }

  function birthInstants(wallTs) {
    return koreanOffsets.map(({ start, offset }, index) => {
      const utc = wallTs - offset;
      return utc >= start && utc < (koreanOffsets[index + 1]?.start ?? Infinity) ? utc : null;
    }).filter((utc) => utc !== null);
  }

  function localSolarCorrectionMinutes(place) {
    if (!Number.isFinite(place?.lng)) return 0;
    const standardMeridian = Number.isFinite(place.standardMeridian) ? place.standardMeridian : 135;
    return (place.lng - standardMeridian) * 4;
  }

  function equationOfTimeMinutes(year, month, day, hour = 12, minute = 0) {
    const date = new Date(Date.UTC(year, month - 1, day));
    const start = new Date(Date.UTC(year, 0, 0));
    const dayOfYear = Math.floor((date - start) / 86400000);
    const daysInYear = new Date(Date.UTC(year + 1, 0, 0)) - start > 365 * 86400000 ? 366 : 365;
    const gamma = (2 * Math.PI / daysInYear) * (dayOfYear - 1 + (hour + minute / 60 - 12) / 24);
    return 229.18 * (
      0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma)
    );
  }

  function formatMinutes(value) {
    if (!value) return "0분";
    const sign = value > 0 ? "+" : "-";
    const abs = Math.abs(Math.round(value));
    const hours = Math.floor(abs / 60);
    const minutes = abs % 60;
    return `${sign}${hours ? `${hours}시간 ` : ""}${minutes}분`;
  }

  function computeBirthCorrection(birthParts = selectedBirthDateParts()) {
    const { year, month, day } = birthParts;
    const selectedBranch = Number(birthBranch.value || 6);
    const exact = !unknownTime.checked && /^([01]\d|2[0-3]):[0-5]\d$/.test(birthTime.value);
    let clock = unknownTime.checked ? { hour: 12, minute: 0 } : midpointForBranch(selectedBranch);
    if (exact) {
      const [hour, minute] = birthTime.value.split(":").map(Number);
      clock = { hour, minute };
    }
    const wallTs = localTimestamp(year, month, day, clock.hour, clock.minute);
    const instants = birthInstants(wallTs);
    const termTs = instants.length ? instants[0] + 9 * 3600000 : NaN;
    const place = selectedBirthPlace();
    const hasKnownPlace = Number.isFinite(place.lng);
    const correctionEnabled = Boolean(timeCorrection.checked) && hasKnownPlace && !unknownTime.checked;
    const longitudeMinutes = localSolarCorrectionMinutes(place);
    const equationMinutes = hasKnownPlace ? equationOfTimeMinutes(year, month, day, clock.hour, clock.minute) : 0;
    const civilShift = (termTs - wallTs) / 60000;
    const totalCorrection = correctionEnabled ? longitudeMinutes + equationMinutes + civilShift : 0;
    const adjustedTs = wallTs + Math.round(totalCorrection) * 60000;
    const adjustedDate = new Date(adjustedTs);
    const hour = adjustedDate.getUTCHours();
    const minute = adjustedDate.getUTCMinutes();
    const branch = branchForClock(hour, minute);
    if (midnightRule.value === "traditional" && hour === 23) adjustedDate.setUTCDate(adjustedDate.getUTCDate() + 1);
    const phase = mod(hour * 60 + minute + 60, 120);
    return {
      termTs, validClock: instants.length > 0, repeatedClock: instants.length > 1,
      exact, place, correctionEnabled, hasKnownPlace, longitudeMinutes, equationMinutes, civilShift, totalCorrection,
      boundarySensitive: Math.min(phase, 120 - phase) <= 5,
      original: { ...birthParts, ...clock, branch: selectedBranch },
      adjusted: { year: adjustedDate.getUTCFullYear(), month: adjustedDate.getUTCMonth() + 1,
        day: adjustedDate.getUTCDate(), hour, minute, branch },
      midnightRule: midnightRule.value, unknownHour: unknownTime.checked,
    };
  }

  function birthTimingNote(correction) {
    const { year, month, day } = correction.original;
    const isApproximate = !correction.exact;
    const notes = [];
    if (isApproximate) {
      notes.push(correction.unknownHour ? "시간 미상 · 시주 제외" : "시간대의 중간 시각으로 추정");
      const first = localTimestamp(year, month, day) + correction.civilShift * 60000;
      const term = solarTermBoundariesAround(year).find((item) => item.localTs >= first && item.localTs < first + 86400000);
      if (term) {
        const at = term.localParts;
        const previous = { ...at, minute: at.minute - 1 };
        const describe = (parts) => {
          const month = pillarForDateParts("month", parts).name + "월";
          return term.key === "lichun" ? pillarForDateParts("year", parts).name + "년 " + month : month;
        };
        notes.push(`${formatSolarTerm(term)}(UTC+9) 전후로 ${term.key === "lichun" ? "연주·월주" : "월주"}가 달라집니다. 절입 전 ${describe(previous)}, 이후 ${describe(at)}입니다. 아래 명식은 ${correction.unknownHour ? "정오" : "구간 중간값"} 기준입니다.`);
      }
      if (!correction.unknownHour && correction.original.branch === 0) notes.push("자시는 밤과 새벽에 걸칩니다. 정확한 시각을 입력하면 일주를 구분할 수 있습니다.");
    }
    if (correction.repeatedClock) notes.push("두 번 존재했던 시각으로, 처음 기록된 시각을 기준으로 계산했습니다.");
    return notes.join(" · ");
  }

  function updateTimeCorrectionPreview(correction = computeBirthCorrection()) {
    const note = birthTimingNote(correction);
    if (correction.unknownHour) {
      timeCorrectionStatus.textContent = note;
      return;
    }
    const { hour, minute, branch } = correction.adjusted;
    const clock = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const method = correction.correctionEnabled
      ? `${correction.place.label} · 표준시 환산 ${formatMinutes(correction.civilShift)} · 경도 ${formatMinutes(correction.longitudeMinutes)} · 균시차 ${formatMinutes(correction.equationMinutes)}`
      : "출생기록 시계 기준";
    timeCorrectionStatus.textContent = [method, `${clock} ${hourBranches[branch].label}`, note].filter(Boolean).join(" · ");
  }

  function midpointForBranch(branchIndex) {
    const [hour, minute] = (hourBranches[mod(branchIndex, 12)]?.midpoint ?? "12:30")
      .split(":")
      .map(Number);
    return { hour, minute };
  }

  function isLottoSalesWindow(date, hour) {
    const day = date.getDay();
    if (hour < 6 || hour >= 24) return false;
    if (day === 6 && hour >= 20) return false;
    return true;
  }

  function buildMapLinks() {
    const baseQuery = userRegionLabel || "현재 위치";
    const googleQuery = `${baseQuery} 로또 판매점`;
    const google = userPosition
      ? `https://www.google.com/maps/search/${encodeURIComponent("로또 판매점")}/@${userPosition.lat},${userPosition.lng},15z`
      : `https://www.google.com/maps/search/${encodeURIComponent(googleQuery)}`;
    const naver = `https://map.naver.com/p/search/${encodeURIComponent(`${baseQuery} 로또 판매점`)}`;
    const official = "https://www.dhlottery.co.kr/store.do?method=sellerInfo645";

    return { google, naver, official, baseQuery };
  }

  function meterLabel(value) {
    return `${Number(value) || 10}km 전후`;
  }

  function directionKeyForElement(element) {
    return {
      wood: "east",
      fire: "south",
      earth: "center",
      metal: "west",
      water: "north",
    }[element];
  }

  function locationScore(store, query) {
    const normalized = query.replace(/\s+/g, "").toLowerCase();
    if (!normalized) return 0;

    return store.region.reduce((score, token, index) => {
      const key = token.replace(/\s+/g, "").toLowerCase();
      if (!key) return score;
      if (normalized.includes(key)) return score + [24, 42, 28][index];
      if (key.includes(normalized)) return score + 18;
      return score;
    }, 0);
  }

  const broadLocationTokens = new Set([
    "서울",
    "서울시",
    "서울특별시",
    "부산",
    "부산시",
    "부산광역시",
    "대구",
    "대구시",
    "대구광역시",
    "인천",
    "인천시",
    "인천광역시",
    "광주",
    "광주시",
    "광주광역시",
    "대전",
    "대전시",
    "대전광역시",
    "울산",
    "울산시",
    "울산광역시",
    "세종",
    "세종시",
    "세종특별자치시",
    "경기",
    "경기도",
    "강원",
    "강원도",
    "충북",
    "충청북도",
    "충남",
    "충청남도",
    "전북",
    "전라북도",
    "전남",
    "전라남도",
    "경북",
    "경상북도",
    "경남",
    "경상남도",
    "제주",
    "제주도",
    "제주특별자치도",
  ]);

  function normalizeLocation(value) {
    return String(value ?? "").replace(/\s+/g, "").toLowerCase();
  }

  function locationParts(query) {
    return query
      .split(/[\s,·/]+/)
      .map((part) => normalizeLocation(part))
      .filter(Boolean);
  }

  function stripAdminSuffix(value) {
    return normalizeLocation(value).replace(
      /(특별자치시|특별자치도|특별시|광역시|자치구|시|군|구|읍|면|동)$/g,
      "",
    );
  }

  function tokenMatchesQuery(token, query, parts) {
    const key = normalizeLocation(token);
    const slimKey = stripAdminSuffix(key);
    if (!key) return false;

    return (
      query.includes(key) ||
      key.includes(query) ||
      (slimKey.length >= 2 && query.includes(slimKey)) ||
      parts.some((part) => {
        const slimPart = stripAdminSuffix(part);
        return (
          key.includes(part) ||
          part.includes(key) ||
          (slimPart.length >= 2 && key.includes(slimPart)) ||
          (slimKey.length >= 2 && part.includes(slimKey))
        );
      })
    );
  }

  function isBroadLocationQuery(query) {
    const normalized = normalizeLocation(query);
    return broadLocationTokens.has(normalized);
  }

  function storeMatchesBroadQuery(store, query) {
    const normalized = normalizeLocation(query);
    const parts = locationParts(query);
    return tokenMatchesQuery(store.region[0], normalized, parts);
  }

  function storeMatchesPreciseQuery(store, query) {
    const normalized = normalizeLocation(query);
    const parts = locationParts(query).filter((part) => !broadLocationTokens.has(part));
    const preciseTokens = store.region.slice(1);

    return preciseTokens.some((token) => tokenMatchesQuery(token, normalized, parts));
  }

  function scopedStoreCandidates(query) {
    const trimmed = query.trim();
    if (userPosition) {
      const nearby = storeCandidates.filter((store) => {
        const km = distanceKm(userPosition, store);
        return km != null && km <= 25;
      });
      const regional = trimmed
        ? storeCandidates.filter((store) =>
            isBroadLocationQuery(trimmed)
              ? storeMatchesBroadQuery(store, trimmed)
              : storeMatchesPreciseQuery(store, trimmed),
          )
        : [];

      if (!trimmed) return nearby;

      const precise = nearby.filter((store) => storeMatchesPreciseQuery(store, trimmed));
      if (precise.length) return precise;
      if (regional.length) return regional;

      if (isBroadLocationQuery(trimmed)) {
        return nearby.filter((store) => storeMatchesBroadQuery(store, trimmed));
      }

      return [];
    }

    if (!trimmed) return [];

    if (trimmed) {
      if (isBroadLocationQuery(trimmed)) {
        return storeCandidates.filter((store) => storeMatchesBroadQuery(store, trimmed));
      }

      return storeCandidates.filter((store) => storeMatchesPreciseQuery(store, trimmed));
    }
  }

  function distanceKm(from, store) {
    if (!from || store.lat == null || store.lng == null) return null;
    const radius = 6371;
    const toRad = (value) => (value * Math.PI) / 180;
    const dLat = toRad(store.lat - from.lat);
    const dLng = toRad(store.lng - from.lng);
    const lat1 = toRad(from.lat);
    const lat2 = toRad(store.lat);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function distanceLabel(km) {
    if (km == null) return "거리 미확인";
    if (km < 1) return `${Math.round(km * 1000)}m`;
    return `${km.toFixed(km < 10 ? 1 : 0)}km`;
  }

  function coordinateLabel(position) {
    if (!position) return "좌표 미확인";
    return `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`;
  }

  function directionBearing(direction) {
    return {
      north: 0,
      east: 90,
      south: 180,
      west: 270,
    }[direction];
  }

  function destinationPoint(origin, bearingDegrees, distance) {
    const radius = 6371;
    const bearing = (bearingDegrees * Math.PI) / 180;
    const lat1 = (origin.lat * Math.PI) / 180;
    const lng1 = (origin.lng * Math.PI) / 180;
    const angular = distance / radius;
    const lat2 = Math.asin(
      Math.sin(lat1) * Math.cos(angular) +
        Math.cos(lat1) * Math.sin(angular) * Math.cos(bearing),
    );
    const lng2 =
      lng1 +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angular) * Math.cos(lat1),
        Math.cos(angular) - Math.sin(lat1) * Math.sin(lat2),
      );

    return {
      lat: Number(((lat2 * 180) / Math.PI).toFixed(6)),
      lng: Number((((lng2 * 180) / Math.PI + 540) % 360 - 180).toFixed(6)),
    };
  }

  function mapSearchUrl(query, position, zoom = 14) {
    if (!position) {
      return `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
    }

    return `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${position.lat},${position.lng},${zoom}z`;
  }

  function buildLocationSearchRecommendations(saju) {
    if (!userPosition) return [];

    const primary = saju.favored[0];
    const direction = directionKeyForElement(primary);
    const directionInfo = elementDirections[primary];
    const bearing = directionBearing(direction);
    const distance = Number(walkRange.value) || 10;
    const target = bearing == null ? userPosition : destinationPoint(userPosition, bearing, distance);
    const region = userRegionLabel || `현재 위치 ${coordinateLabel(userPosition)}`;

    return [
      {
        badge: "내 위치 기준",
        name: "내 주변 로또 판매점",
        address: `${region} · ${coordinateLabel(userPosition)}`,
        tags: ["가까운 순", "실시간 지도"],
        reason:
          "브라우저가 받은 현재 좌표를 기준으로 가장 가까운 로또 판매점을 지도에서 바로 확인합니다.",
        url: mapSearchUrl("로또 판매점", userPosition, 15),
      },
      {
        badge: `${directionInfo.label} ${distance}km`,
        name: `${directionInfo.label} ${distance}km 전후 판매점`,
        address: `목표 좌표 ${coordinateLabel(target)}`,
        tags: [`${elementLabel(primary)} 보완`, "방향 탐색"],
        reason: `오늘 보완 오행을 ${elementLabel(primary)}로 보고, 내 위치에서 ${directionInfo.label} 방향 ${distance}km 전후의 판매점 검색을 엽니다.`,
        url: mapSearchUrl("로또 판매점", target, 13),
      },
      {
        badge: "지역 명당",
        name: `${region} 로또 명당`,
        address: "지역명과 당첨 판매점 검색 결과를 함께 확인",
        tags: ["지역 명당", "당첨 이력"],
        reason:
          "춘천이면 춘천, 강릉이면 강릉처럼 현재 지역명을 넣어 명당·당첨 판매점 검색을 바로 열도록 만들었습니다.",
        url: mapSearchUrl(`${region} 로또 명당 당첨 판매점`, userPosition, 12),
      },
    ];
  }

  function buildStoreRecommendations() {
    const query = userRegionLabel;

    return scopedStoreCandidates(query)
      .map((store) => {
        const local = locationScore(store, query);
        const km = distanceKm(userPosition, store);
        const firstWins = Number(store.firstWins ?? 1);
        const distanceBoost =
          km == null
            ? 0
            : km <= 1
              ? 90
              : km <= 3
                ? 74
                : km <= 7
                  ? 56
                  : km <= 15
                    ? 38
                    : km <= 40
                  ? 18
                  : Math.max(0, 12 - Math.log10(km) * 5);
        const distancePenalty = km == null || km <= 45 ? 0 : Math.min(42, Math.log10(km / 45) * 24);
        const winScore = Math.min(120, firstWins * 24);
        const vibeScore =
          (store.tags.includes("명당") || store.tags.includes("전통명당") ? 12 : 0) +
          (store.tags.includes("1등다수") ? 16 : 0) +
          (store.tags.includes("생활권") ? 5 : 0);
        const score = local * 1.8 + winScore + distanceBoost + vibeScore - distancePenalty;
        const localReason =
          km != null
            ? `현재 위치에서 약 ${distanceLabel(km)} 거리입니다.`
            : local > 0
            ? "현재 지역명과 주소권이 맞는 후보입니다."
            : query
              ? "현재 지역과 완전히 일치하지 않아 보조 후보로만 봅니다."
              : "현재 위치를 누르면 지역 후보가 더 정확해집니다.";
        const drawText = store.firstDraws?.length
          ? `대표 회차 ${store.firstDraws.slice(0, 5).join(", ")}`
          : "세부 회차는 지도와 공개 판매점 정보를 함께 확인하세요.";

        return {
          ...store,
          km,
          firstWins,
          score,
          fit: Math.max(45, Math.min(99, Math.round(56 + score * 0.36))),
          reasons: [
            `1등 배출 ${firstWins}회 이력이 알려진 판매점입니다.`,
            drawText,
            localReason,
          ],
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }

  function rangeClass(number) {
    if (number <= 10) return "range-1";
    if (number <= 20) return "range-2";
    if (number <= 30) return "range-3";
    if (number <= 40) return "range-4";
    return "range-5";
  }

  function primaryNumberElement(number) {
    if (number <= 10) return "earth";
    if (number <= 20) return "water";
    if (number <= 30) return "fire";
    if (number <= 40) return "metal";
    return "wood";
  }

  function digitElement(number) {
    const digit = number % 10;
    if (digit === 1 || digit === 6) return "water";
    if (digit === 2 || digit === 7) return "fire";
    if (digit === 3 || digit === 8) return "wood";
    if (digit === 4 || digit === 9) return "metal";
    return "earth";
  }

  function rootElement(number) {
    const root = number % 5;
    return ["water", "wood", "fire", "earth", "metal"][root];
  }

  function numberElementBlend(number) {
    const blend = Object.fromEntries(elementKeys.map((key) => [key, 0]));
    blend[primaryNumberElement(number)] += 0.5;
    blend[digitElement(number)] += 0.32;
    blend[rootElement(number)] += 0.18;
    return blend;
  }

  function normalizeMap(values, transform = (value) => value) {
    const transformed = values.map((value, index) => {
      if (index === 0 || value == null) return null;
      return transform(value);
    });
    const usable = transformed.filter((value) => value != null);
    const min = Math.min(...usable);
    const max = Math.max(...usable);

    return transformed.map((value) => {
      if (value == null) return null;
      if (max === min) return 0.5;
      return (value - min) / (max - min);
    });
  }

  function hashString(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function mulberry32(seed) {
    return function random() {
      let value = (seed += 0x6d2b79f5);
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function emptyPatternBuckets() {
    return {
      sumBand: {},
      odd: {},
      low: {},
      sectorCoverage: {},
      tailDiversity: {},
      spreadBand: {},
      consecutive: {},
      repeatPrevious: {},
    };
  }

  function countBucket(buckets, key, value) {
    buckets[key][value] = (buckets[key][value] ?? 0) + 1;
  }

  function patternSnapshot(numbers, previousNumbers = null) {
    const sorted = numbers.slice().sort((a, b) => a - b);
    const sum = sorted.reduce((total, number) => total + number, 0);
    const odd = sorted.filter((number) => number % 2 === 1).length;
    const low = sorted.filter((number) => number <= 22).length;
    const maxGroup = [0, 0, 0, 0, 0];

    for (const number of sorted) {
      maxGroup[Math.min(4, Math.floor((number - 1) / 10))] += 1;
    }

    const consecutive = sorted.filter((number, index) => {
      return index > 0 && number === sorted[index - 1] + 1;
    }).length;
    const sectorCoverage = maxGroup.filter((count) => count > 0).length;
    const tailDiversity = new Set(sorted.map((number) => number % 10)).size;
    const spread = sorted.at(-1) - sorted[0];
    const repeatPrevious = previousNumbers
      ? sorted.filter((number) => previousNumbers.has(number)).length
      : 0;

    return {
      sum,
      odd,
      low,
      maxGroup,
      consecutive,
      sectorCoverage,
      tailDiversity,
      spread,
      repeatPrevious,
      sumBand: Math.floor(sum / 10) * 10,
      spreadBand: Math.floor(spread / 5) * 5,
      consecutiveBand: Math.min(3, consecutive),
      repeatBand: Math.min(4, repeatPrevious),
    };
  }

  function buildPatternModel(sourceDraws) {
    const buckets = emptyPatternBuckets();
    let previousNumbers = null;

    for (const draw of sourceDraws) {
      const snapshot = patternSnapshot(draw.numbers, previousNumbers);
      countBucket(buckets, "sumBand", snapshot.sumBand);
      countBucket(buckets, "odd", snapshot.odd);
      countBucket(buckets, "low", snapshot.low);
      countBucket(buckets, "sectorCoverage", snapshot.sectorCoverage);
      countBucket(buckets, "tailDiversity", snapshot.tailDiversity);
      countBucket(buckets, "spreadBand", snapshot.spreadBand);
      countBucket(buckets, "consecutive", snapshot.consecutiveBand);
      countBucket(buckets, "repeatPrevious", snapshot.repeatBand);
      previousNumbers = new Set(draw.numbers);
    }

    return Object.fromEntries(
      Object.entries(buckets).map(([key, counts]) => {
        const values = Object.values(counts);
        return [
          key,
          {
            counts,
            max: Math.max(...values, 1),
            total: values.reduce((sum, value) => sum + value, 0),
          },
        ];
      }),
    );
  }

  function patternFit(model, key, value) {
    const bucket = model?.[key];
    if (!bucket) return 0.5;
    return clamp(((bucket.counts[value] ?? 0) + 1) / (bucket.max + 1));
  }

  function softPatternFit(model, key, value, floor = 0.18) {
    return clamp(Math.sqrt(patternFit(model, key, value)), floor, 1);
  }

  function distributionFitScore(stats, snapshot) {
    const model = stats.patternModel;
    const fit =
      patternFit(model, "sumBand", snapshot.sumBand) * 0.18 +
      patternFit(model, "odd", snapshot.odd) * 0.12 +
      patternFit(model, "low", snapshot.low) * 0.12 +
      patternFit(model, "sectorCoverage", snapshot.sectorCoverage) * 0.15 +
      patternFit(model, "tailDiversity", snapshot.tailDiversity) * 0.13 +
      patternFit(model, "spreadBand", snapshot.spreadBand) * 0.15 +
      patternFit(model, "repeatPrevious", snapshot.repeatBand) * 0.1 +
      patternFit(model, "consecutive", snapshot.consecutiveBand) * 0.05;

    return Math.round(clamp(fit) * 1000) / 10;
  }

  function recallProfileFit(key, value) {
    const bucket = recallProfile?.winningShape?.[key];
    if (!bucket) return 0.5;
    return clamp(((bucket.counts?.[value] ?? 0) + 1) / ((bucket.max ?? 1) + 1), 0.08, 1);
  }

  function recallProfileScore(snapshot) {
    if (!recallProfile?.winningShape) return null;
    const fit =
      recallProfileFit("sumBand", snapshot.sumBand) * 0.18 +
      recallProfileFit("odd", snapshot.odd) * 0.12 +
      recallProfileFit("low", snapshot.low) * 0.12 +
      recallProfileFit("sectorCoverage", snapshot.sectorCoverage) * 0.15 +
      recallProfileFit("tailDiversity", snapshot.tailDiversity) * 0.13 +
      recallProfileFit("spreadBand", snapshot.spreadBand) * 0.15 +
      recallProfileFit("repeatPrevious", snapshot.repeatBand) * 0.1 +
      recallProfileFit("consecutive", snapshot.consecutiveBand) * 0.05;

    return Math.round(clamp(fit) * 1000) / 10;
  }

  function buildStats(windowSize, sourceDraws = draws) {
    const frequency = Array(46).fill(0);
    const bonusFrequency = Array(46).fill(0);
    const recentFrequency = Array(46).fill(0);
    const lastSeen = Array(46).fill(0);
    const sums = [];
    const oddCounts = [];
    const lowCounts = [];
    const repeatCounts = [];
    const seenCombos = new Set();
    const sourceLatest = sourceDraws.at(-1) ?? latest;
    const recentDraws = sourceDraws.slice(-windowSize);
    let previousNumbers = null;

    for (const draw of sourceDraws) {
      const numbers = [...draw.numbers].sort((a, b) => a - b);
      const key = numbers.join("-");
      seenCombos.add(key);
      sums.push(numbers.reduce((sum, number) => sum + number, 0));
      oddCounts.push(numbers.filter((number) => number % 2 === 1).length);
      lowCounts.push(numbers.filter((number) => number <= 22).length);
      if (previousNumbers) {
        repeatCounts.push(numbers.filter((number) => previousNumbers.has(number)).length);
      }

      for (const number of numbers) {
        frequency[number] += 1;
        lastSeen[number] = draw.draw;
      }
      if (Number.isInteger(draw.bonus)) {
        bonusFrequency[draw.bonus] += 1;
      }
      previousNumbers = new Set(numbers);
    }

    for (const draw of recentDraws) {
      for (const number of draw.numbers) {
        recentFrequency[number] += 1;
      }
    }

    const mean = sums.length ? sums.reduce((sum, value) => sum + value, 0) / sums.length : 0;
    const variance =
      sums.length ? sums.reduce((sum, value) => sum + (value - mean) ** 2, 0) / sums.length : 0;
    const oddMean =
      oddCounts.reduce((sum, value) => sum + value, 0) / Math.max(1, oddCounts.length);
    const sortedSums = [...sums].sort((a, b) => a - b);
    const sortedOddCounts = [...oddCounts].sort((a, b) => a - b);
    const sortedLowCounts = [...lowCounts].sort((a, b) => a - b);
    const quantile = (values, rate) => {
      if (!values.length) return 0;
      return values[Math.floor((values.length - 1) * rate)];
    };
    const repeatLe2 = repeatCounts.filter((count) => count <= 2).length;
    const repeatGe3 = repeatCounts.filter((count) => count >= 3).length;

    return {
      frequency,
      bonusFrequency,
      recentFrequency,
      lastSeen,
      seenCombos,
      sumMean: mean,
      sumStd: Math.sqrt(variance),
      oddMean,
      balanceProfile: {
        sumQ25: quantile(sortedSums, 0.25),
        sumQ75: quantile(sortedSums, 0.75),
        oddCommon: `${quantile(sortedOddCounts, 0.25)}~${quantile(sortedOddCounts, 0.75)}`,
        lowCommon: `${quantile(sortedLowCounts, 0.25)}~${quantile(sortedLowCounts, 0.75)}`,
        repeatLe2Pct: repeatCounts.length ? Math.round((repeatLe2 / repeatCounts.length) * 1000) / 10 : 0,
        repeatGe3Pct: repeatCounts.length ? Math.round((repeatGe3 / repeatCounts.length) * 1000) / 10 : 0,
      },
      recentWindow: windowSize,
      latestDraw: sourceLatest?.draw ?? 0,
      latestNumbers: new Set(sourceLatest?.numbers ?? []),
      patternModel: buildPatternModel(sourceDraws),
    };
  }

  function parseBirth(birthParts = selectedBirthDateParts()) {
    const correction = computeBirthCorrection(birthParts);

    return {
      year: correction.adjusted.year,
      month: correction.adjusted.month,
      day: correction.adjusted.day,
      hour: unknownTime.checked ? 12 : correction.adjusted.hour,
      minute: unknownTime.checked ? 0 : correction.adjusted.minute,
      unknownHour: unknownTime.checked,
      selectedBranch: unknownTime.checked ? null : correction.adjusted.branch,
      correction,
    };
  }

  function makePillar(kind, stemIndex, branchIndex) {
    const stem = stems[mod(stemIndex, 10)];
    const branch = branches[mod(branchIndex, 12)];
    return {
      kind,
      name: `${stem[0]}${branch[0]}`,
      stemName: stem[0],
      branchName: branch[0],
      stemIndex: mod(stemIndex, 10),
      branchIndex: mod(branchIndex, 12),
      stemElement: stem[1],
      branchElement: branch[1],
      polarity: stemPolarity(stemIndex),
    };
  }

  function pillarKindLabel(kind) {
    return (
      {
        year: "년주",
        month: "월주",
        day: "일주",
        hour: "시주",
      }[kind] ?? kind
    );
  }

  function samePair(pair, a, b) {
    return (pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a);
  }

  function matchingPairRule(rules, a, b) {
    return rules.find((rule) => samePair(rule.pair, a, b));
  }

  function branchGroupFrom(baseBranch) {
    if ([2, 6, 10].includes(baseBranch)) return "fire";
    if ([8, 0, 4].includes(baseBranch)) return "water";
    if ([11, 3, 7].includes(baseBranch)) return "wood";
    return "metal";
  }

  function peachBlossomBranch(baseBranch) {
    return { fire: 3, water: 9, wood: 0, metal: 6 }[branchGroupFrom(baseBranch)];
  }

  function travelHorseBranch(baseBranch) {
    return { fire: 8, water: 2, wood: 5, metal: 11 }[branchGroupFrom(baseBranch)];
  }

  function buildSajuInteractions(pillars, dayIndex, dayStem, dayBranch) {
    const items = [];
    const stars = [];
    const branchSet = new Set(pillars.map((pillar) => pillar.branchIndex));
    const branchCounts = pillars.reduce((counts, pillar) => {
      counts.set(pillar.branchIndex, (counts.get(pillar.branchIndex) ?? 0) + 1);
      return counts;
    }, new Map());
    const voidBranches = voidBranchGroups[Math.floor(dayIndex / 10)] ?? [];
    const labelPair = (left, right) => `${pillarKindLabel(left.kind)}·${pillarKindLabel(right.kind)}`;

    for (let i = 0; i < pillars.length; i += 1) {
      for (let j = i + 1; j < pillars.length; j += 1) {
        const left = pillars[i];
        const right = pillars[j];
        const stemCombo = matchingPairRule(stemCombinationRules, left.stemIndex, right.stemIndex);
        const stemClash = matchingPairRule(stemClashRules, left.stemIndex, right.stemIndex);
        const branchCombo = matchingPairRule(branchCombinationRules, left.branchIndex, right.branchIndex);
        const branchClash = matchingPairRule(branchClashRules, left.branchIndex, right.branchIndex);
        const branchHarm = matchingPairRule(branchHarmRules, left.branchIndex, right.branchIndex);
        const branchDestruction = matchingPairRule(branchDestructionRules, left.branchIndex, right.branchIndex);

        if (stemCombo) {
          items.push({
            type: "천간합",
            label: `${labelPair(left, right)} ${stemCombo.label}`,
            element: stemCombo.element,
            tone: "support",
            weight: 0.22,
            transformStatus: "conditional",
          });
        }
        if (stemClash) {
          items.push({
            type: "천간충",
            label: `${labelPair(left, right)} ${stemClash.label}`,
            tone: "tension",
          });
        }
        if (branchCombo) {
          items.push({
            type: "지지합",
            label: `${labelPair(left, right)} ${branchCombo.label}`,
            element: branchCombo.element,
            tone: "support",
            weight: 0.26,
            transformStatus: "conditional",
          });
        }
        if (branchClash) {
          items.push({
            type: "지지충",
            label: `${labelPair(left, right)} ${branchClash.label}`,
            tone: "tension",
          });
        }
        if (branchHarm) {
          items.push({
            type: "지지해",
            label: `${labelPair(left, right)} ${branchHarm.label}`,
            tone: "tension",
          });
        }
        if (branchDestruction) {
          items.push({
            type: "지지파",
            label: `${labelPair(left, right)} ${branchDestruction.label}`,
            tone: "tension",
          });
        }
      }
    }

    for (const rule of branchPunishmentRules) {
      const matched = rule.branches.filter((branch) => branchSet.has(branch));
      if (matched.length >= rule.minimum) {
        items.push({
          type: "지지형",
          label: rule.label,
          tone: "tension",
        });
      }
    }

    for (const [branch, label] of selfPunishmentBranches.entries()) {
      if ((branchCounts.get(branch) ?? 0) >= 2) {
        items.push({ type: "지지형", label, tone: "tension" });
      }
    }

    for (const rule of threeHarmonyRules) {
      if (rule.branches.every((branch) => branchSet.has(branch))) {
        items.push({
          type: "삼합",
          label: rule.label,
          element: rule.element,
          tone: "support",
          weight: 0.38,
          transformStatus: "complete-group",
        });
      }
    }

    for (const rule of seasonalHarmonyRules) {
      if (rule.branches.every((branch) => branchSet.has(branch))) {
        items.push({
          type: "방합",
          label: rule.label,
          element: rule.element,
          tone: "support",
          weight: 0.32,
          transformStatus: "complete-group",
        });
      }
    }

    for (const pillar of pillars) {
      if (voidBranches.includes(pillar.branchIndex)) {
        items.push({
          type: "공망",
          label: `${pillarKindLabel(pillar.kind)} ${pillar.branchName} 공망`,
          tone: "caution",
        });
      }
    }

    const nobleBranches = nobleBranchesByStem[dayStem] ?? [];
    const nobleHits = pillars.filter((pillar) => nobleBranches.includes(pillar.branchIndex));
    if (nobleHits.length) {
      stars.push({
        type: "천을귀인",
        label: `천을귀인 ${nobleHits.map((pillar) => pillar.branchName).join(", ")}`,
        tone: "support",
      });
    }

    const wenchang = wenchangBranchByStem[dayStem];
    const wenchangHits = pillars.filter((pillar) => pillar.branchIndex === wenchang);
    if (wenchangHits.length) {
      stars.push({
        type: "문창귀인",
        label: `문창귀인 ${branches[wenchang][0]}`,
        tone: "support",
      });
    }

    const peach = peachBlossomBranch(dayBranch);
    const horse = travelHorseBranch(dayBranch);
    if (pillars.some((pillar) => pillar.branchIndex === peach)) {
      stars.push({ type: "도화", label: `도화 ${branches[peach][0]}`, tone: "notice" });
    }
    if (pillars.some((pillar) => pillar.branchIndex === horse)) {
      stars.push({ type: "역마", label: `역마 ${branches[horse][0]}`, tone: "notice" });
    }

    return {
      items,
      stars,
      voidBranches,
      supportItems: items.filter((item) => item.tone === "support"),
      tensionItems: items.filter((item) => item.tone === "tension"),
    };
  }

  function getSolarMonth(birth) {
    const birthTs = birth.correction?.termTs ?? localTimestamp(birth.year, birth.month, birth.day, birth.hour, birth.minute);
    const boundaries = solarTermBoundariesAround(birth.year);
    const entered = boundaries.filter((boundary) => boundary.localTs <= birthTs).at(-1);
    const next = boundaries.find((boundary) => boundary.localTs > birthTs);
    const fallback = solarMonthTerms[0];

    return {
      ...(entered ?? fallback),
      enteredAt: entered,
      nextTerm: next,
      precision:
        entered?.precision === "official-time"
          ? "공식 절입 시각"
          : entered?.precision === "official-date"
            ? "공식 절입 날짜"
            : "태양 황경 계산 절입",
    };
  }

  function getSajuSolarYear(birth) {
    const birthTs = birth.correction?.termTs ?? localTimestamp(birth.year, birth.month, birth.day, birth.hour, birth.minute);
    const year = new Date(birthTs).getUTCFullYear();
    const lichun = solarTermBoundary(solarMonthTerms[0], year);
    return birthTs >= lichun.localTs ? year : year - 1;
  }

  function ageFromBirth(birth, date = new Date()) {
    const birthTs = birth.correction?.termTs ?? localTimestamp(birth.year, birth.month, birth.day, birth.hour, birth.minute);
    const nowTs = date.getTime() + 9 * 3600000;
    return Math.max(0, (nowTs - birthTs) / (365.2422 * 86400000));
  }

  function gregorianJulianDayNumber(year, month, day) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return (
      day +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      Math.floor(y / 100) +
      Math.floor(y / 400) -
      32045
    );
  }

  function sexagenaryDayIndex(year, month, day) {
    return mod(gregorianJulianDayNumber(year, month, day) + 49, 60);
  }

  function luckAgeText(months) {
    const years = Math.floor(months / 12);
    const restMonths = months % 12;
    if (years <= 0) return `${restMonths}개월`;
    return restMonths ? `${years}년 ${restMonths}개월` : `${years}년`;
  }

  function luckDirectionFor(gender, yearStem) {
    const yearYang = stemPolarity(yearStem) === "yang";
    if (gender === "male") return yearYang ? 1 : -1;
    if (gender === "female") return yearYang ? -1 : 1;
    return 1;
  }

  function buildMajorLuckProfile(birth, monthStem, monthBranch, yearStem) {
    const gender = birth.gender ?? birthGender?.value ?? "unknown";
    const direction = luckDirectionFor(gender, yearStem);
    const birthTs = birth.correction?.termTs ?? localTimestamp(birth.year, birth.month, birth.day, birth.hour, birth.minute);
    const boundaries = solarTermBoundariesAround(birth.year);
    const targetTerm =
      direction > 0
        ? boundaries.find((boundary) => boundary.localTs > birthTs)
        : boundaries.filter((boundary) => boundary.localTs <= birthTs).at(-1);
    const diffDays = targetTerm ? Math.abs(targetTerm.localTs - birthTs) / 86400000 : 0;
    const targetIndex = targetTerm ? boundaries.indexOf(targetTerm) : -1;
    const intervalStart = direction > 0 ? boundaries[targetIndex - 1] : targetTerm;
    const intervalEnd = direction > 0 ? targetTerm : boundaries[targetIndex + 1];
    const termIntervalDays =
      intervalStart && intervalEnd
        ? Math.abs(intervalEnd.localTs - intervalStart.localTs) / 86400000
        : 30;
    const correctionFactor = clamp(30 / Math.max(1, termIntervalDays), 0.9, 1.1);
    const startAgeYearsExact = (diffDays * correctionFactor) / 3;
    const startAgeMonths = Math.max(1, Math.round(startAgeYearsExact * 12));
    const currentAge = ageFromBirth(birth);
    const cycles = Array.from({ length: 8 }, (_, index) => {
      const stemIndex = mod(monthStem + direction * (index + 1), 10);
      const branchIndex = mod(monthBranch + direction * (index + 1), 12);
      const startAge = startAgeMonths / 12 + index * 10;
      const endAge = startAge + 10;
      return {
        index,
        startAge,
        endAge,
        startAgeText: luckAgeText(startAgeMonths + index * 120),
        endAgeText: luckAgeText(startAgeMonths + (index + 1) * 120),
        pillar: makePillar("luck", stemIndex, branchIndex),
      };
    });
    const current = cycles.find((cycle) => currentAge >= cycle.startAge && currentAge < cycle.endAge) ?? cycles[0];

    return {
      gender,
      direction,
      directionLabel: direction > 0 ? "순행" : "역행",
      provisional: gender === "unknown",
      startAgeMonths,
      startAgeYearsExact,
      startAgeText: luckAgeText(startAgeMonths),
      targetTerm,
      targetTermLabel: targetTerm ? formatSolarTerm(targetTerm) : "",
      termIntervalDays,
      correctionFactor,
      calculationMethod: "절기 간 실제 간격을 30일 기준으로 보정한 3일 1년 환산",
      currentAge,
      current,
      cycles,
    };
  }

  function buildFlowPillar(kind, date) {
    return pillarForDateParts(kind, {
      year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(),
      hour: date.getHours(), minute: date.getMinutes(),
    });
  }

  function pillarForDateParts(kind, flowBirth) {
    if (kind === "day") {
      const index = sexagenaryDayIndex(flowBirth.year, flowBirth.month, flowBirth.day);
      return makePillar("day", index, index);
    }

    const flowSolarYear = getSajuSolarYear(flowBirth);
    const flowYearIndex = mod(flowSolarYear - 4, 60);
    const flowYearStem = mod(flowYearIndex, 10);
    const flowYearBranch = mod(flowYearIndex, 12);

    if (kind === "year") {
      return makePillar("year", flowYearStem, flowYearBranch);
    }

    const flowMonth = getSolarMonth(flowBirth);
    const firstStem = (flowYearStem % 5) * 2 + 2;
    return makePillar("month", firstStem + flowMonth.monthNo - 1, flowMonth.branchIndex);
  }

  function buildStrengthAnalysis({ counts, pillars, dayStem, dayElement, resourceElement, outputElement, wealthElement, officerElement, solarMonth, birth }) {
    const monthHidden = hiddenStems[solarMonth.branchIndex] ?? [];
    const monthMainElement = stems[monthHidden[0]?.stem ?? solarMonth.branchIndex][1];
    const rootingPillars = pillars.filter((pillar) =>
      (hiddenStems[pillar.branchIndex] ?? []).some((hidden) => hidden.stem === dayStem),
    );
    const supportScore = counts[dayElement] + counts[resourceElement] * 0.82;
    const drainScore =
      counts[outputElement] * 0.72 + counts[wealthElement] * 0.92 + counts[officerElement] * 0.92;
    const ratio = supportScore / Math.max(0.001, supportScore + drainScore);
    const classification = ratio >= 0.57 ? "strong" : ratio <= 0.43 ? "weak" : "balanced";
    const seasonSupport = [dayElement, resourceElement].includes(monthMainElement);
    const margin = Math.abs(ratio - 0.5);
    const confidenceScore = clamp(
      0.54 + Math.min(0.24, margin * 1.8) + (birth.unknownHour ? -0.12 : 0.08) + (rootingPillars.length ? 0.05 : 0),
      0.35,
      0.9,
    );
    const confidence = confidenceScore >= 0.76 ? "높음" : confidenceScore >= 0.58 ? "보통" : "제한적";

    return {
      classification,
      ratio,
      supportScore,
      drainScore,
      monthMainElement,
      seasonSupport,
      rootingPillars: rootingPillars.map((pillar) => pillarKindLabel(pillar.kind)),
      confidence,
      confidenceScore,
      evidence: [
        seasonSupport ? "월령이 일간 또는 인성을 돕습니다." : "월령이 일간의 힘을 밖으로 쓰거나 제어하는 쪽입니다.",
        rootingPillars.length
          ? `${rootingPillars.map((pillar) => pillarKindLabel(pillar.kind)).join("·")}에서 일간의 뿌리를 확인합니다.`
          : "지지에서 일간과 같은 천간의 뿌리가 뚜렷하지 않습니다.",
        `생조 ${supportScore.toFixed(2)} 대 설기·재관 ${drainScore.toFixed(2)}로 비교했습니다.`,
      ],
    };
  }

  function buildClimateProfile(solarMonth, counts, dayElement) {
    const monthBranch = branches[solarMonth.branchIndex][0];
    const branchClimate = {
      0: { heat: -1, moisture: 0.82 },
      1: { heat: -0.78, moisture: 0.48 },
      2: { heat: -0.3, moisture: 0.22 },
      3: { heat: -0.02, moisture: 0.28 },
      4: { heat: 0.12, moisture: 0.52 },
      5: { heat: 0.78, moisture: -0.3 },
      6: { heat: 1, moisture: -0.5 },
      7: { heat: 0.62, moisture: -0.58 },
      8: { heat: 0.24, moisture: -0.42 },
      9: { heat: -0.08, moisture: -0.68 },
      10: { heat: -0.28, moisture: -0.5 },
      11: { heat: -0.76, moisture: 0.74 },
    };
    const baseline = branchClimate[solarMonth.branchIndex] ?? { heat: 0, moisture: 0 };
    const shares = Object.fromEntries(elementKeys.map((element) => [element, elementShare(counts, element)]));
    const heat = clamp(
      baseline.heat +
        (shares.fire - 0.2) * 1.12 +
        (shares.wood - 0.2) * 0.22 -
        (shares.water - 0.2) * 0.94 -
        (shares.metal - 0.2) * 0.18,
      -1.5,
      1.5,
    );
    const moisture = clamp(
      baseline.moisture +
        (shares.water - 0.2) * 1.05 +
        (shares.wood - 0.2) * 0.14 -
        (shares.fire - 0.2) * 0.7 -
        (shares.metal - 0.2) * 0.28,
      -1.5,
      1.5,
    );
    const candidates = [];
    if (heat <= -0.25) candidates.push("fire", "wood");
    else if (heat >= 0.25) candidates.push("water", "metal");
    if (moisture <= -0.25) candidates.push("water", "wood");
    else if (moisture >= 0.25) candidates.push("fire", "earth");
    if (!candidates.length) candidates.push(generatedBy(dayElement), dayElement);
    const uniqueCandidates = [...new Set(candidates)].slice(0, 3);
    const severity = clamp(Math.max(Math.abs(heat), Math.abs(moisture)) / 1.5);
    const heatLabel = heat <= -0.45 ? "차가운 편" : heat >= 0.45 ? "더운 편" : "온도 중간권";
    const moistureLabel = moisture <= -0.4 ? "건조한 편" : moisture >= 0.4 ? "습한 편" : "습도 중간권";
    const confidenceScore = clamp(0.56 + severity * 0.25, 0.5, 0.82);
    return {
      primary: uniqueCandidates[0],
      secondary: uniqueCandidates[1] ?? uniqueCandidates[0],
      monthBranch,
      candidates: uniqueCandidates,
      heat,
      moisture,
      heatLabel,
      moistureLabel,
      severity,
      confidenceScore,
      confidence: confidenceScore >= 0.72 ? "비교적 뚜렷" : "보조 판단",
      basis: `${monthBranch}월의 계절 바탕과 원국 오행을 함께 보면 ${heatLabel}, ${moistureLabel}으로 읽힙니다. 조후는 온도와 습도를 따로 본 뒤 억부·격국 판단과 대조합니다.`,
    };
  }

  function buildGyeokProfile(dayStem, solarMonth, pillars) {
    const monthHidden = hiddenStems[solarMonth.branchIndex] ?? [];
    const exposedStems = new Set(
      pillars.filter((pillar) => pillar.kind !== "day").map((pillar) => pillar.stemIndex),
    );
    const candidates = monthHidden
      .map((hidden, index) => {
        const exposedCount = pillars.filter(
          (pillar) => pillar.kind !== "day" && pillar.stemIndex === hidden.stem,
        ).length;
        const rootedCount = pillars.filter((pillar) =>
          (hiddenStems[pillar.branchIndex] ?? []).some((item) => item.stem === hidden.stem),
        ).length;
        const score = clamp(
          hidden.weight * 0.48 +
            (index === 0 ? 0.12 : 0) +
            (exposedCount ? 0.26 + Math.min(0.08, (exposedCount - 1) * 0.04) : 0) +
            Math.min(0.08, rootedCount * 0.025),
        );
        return { ...hidden, exposedCount, rootedCount, score, isMain: index === 0 };
      })
      .sort((left, right) => right.score - left.score || right.weight - left.weight);
    const selectedHidden = candidates[0] ?? { stem: solarMonth.branchIndex, weight: 1, score: 0.45 };
    const runnerUp = candidates[1];
    const mixed = Boolean(runnerUp && selectedHidden.score - runnerUp.score < 0.12);
    const tenGodKey = tenGod(dayStem, selectedHidden.stem);
    const tenGodName = tenGodLabels[tenGodKey];
    const frameName = `${tenGodName}격`;
    const plain = friendlyTenGod(tenGodName);
    const frameText = {
      비견: "자기 주도성과 독립성이 격의 중심입니다.",
      겁재: "경쟁과 승부 감각이 격의 중심입니다.",
      식신: "표현, 생산성, 꾸준함이 격의 중심입니다.",
      상관: "변칙적 아이디어와 돌파력이 격의 중심입니다.",
      편재: "기회 포착과 큰 흐름을 보는 감각이 격의 중심입니다.",
      정재: "현실 감각과 안정적인 관리가 격의 중심입니다.",
      편관: "압박 속 추진력과 결단이 격의 중심입니다.",
      정관: "규칙, 책임, 안정감이 격의 중심입니다.",
      편인: "직감, 연구, 독특한 판단이 격의 중심입니다.",
      정인: "도움, 학습, 회복력이 격의 중심입니다.",
    }[tenGodName] ?? "월령의 중심 기운을 기준으로 격을 봅니다.";

    return {
      key: tenGodKey,
      name: frameName,
      tenGodName,
      plain,
      element: stems[selectedHidden.stem][1],
      selectedStem: stems[selectedHidden.stem][0],
      selectionMethod: selectedHidden.exposedCount ? "월령 지장간 투간" : "월령 본기·세력",
      establishmentScore: selectedHidden.score,
      status: mixed ? "복수 격 후보" : selectedHidden.score >= 0.72 ? "성립 가능성 높음" : "잠정 격",
      confidence: mixed ? "복수 후보" : selectedHidden.score >= 0.72 ? "보통 이상" : "잠정",
      mixed,
      alternatives: candidates
        .filter((hidden) => hidden.stem !== selectedHidden.stem)
        .map((hidden) => ({
          stem: stems[hidden.stem][0],
          tenGod: tenGodLabels[tenGod(dayStem, hidden.stem)],
          score: hidden.score,
          exposed: hidden.exposedCount > 0,
        })),
      text: selectedHidden.exposedCount
        ? `${branches[solarMonth.branchIndex][0]}월 지장간 ${stems[selectedHidden.stem][0]}가 천간에 드러난 점을 먼저 보아 ${frameName} 후보로 잡습니다. ${frameText}`
        : `${branches[solarMonth.branchIndex][0]}월의 지장간이 천간에 뚜렷이 드러나지 않아 본기와 월령 세력을 함께 보아 ${frameName}을 잠정 후보로 봅니다. ${frameText}`,
    };
  }

  function gyeokSupportCandidates(gyeok, { resourceElement, outputElement, wealthElement, officerElement }) {
    if (["friend", "rival"].includes(gyeok.key)) return [outputElement, wealthElement];
    if (["eating", "hurting"].includes(gyeok.key)) return [wealthElement, officerElement];
    if (["indirectWealth", "directWealth"].includes(gyeok.key)) return [outputElement, officerElement];
    if (["sevenKillings", "directOfficer"].includes(gyeok.key)) return [resourceElement];
    if (["indirectResource", "directResource"].includes(gyeok.key)) return [wealthElement, outputElement];
    return [];
  }

  function assessGyeokProfile(gyeok, context) {
    const supportCandidates = gyeokSupportCandidates(gyeok, context);
    const supportShares = supportCandidates.map((element) => elementShare(context.counts, element));
    const supportPresence = supportShares.length ? Math.max(...supportShares) : 0;
    const framePresence = elementShare(context.counts, gyeok.element);
    const establishmentScore = clamp(
      gyeok.establishmentScore * 0.72 +
        Math.min(0.18, supportPresence * 0.55) +
        Math.min(0.1, framePresence * 0.3) -
        (gyeok.mixed ? 0.06 : 0),
    );
    const status = gyeok.mixed
      ? "복수 격 후보"
      : establishmentScore >= 0.74
        ? "성립 가능성 높음"
        : establishmentScore >= 0.56
          ? "성립 가능성 보통"
          : "잠정 격";
    return {
      ...gyeok,
      establishmentScore,
      status,
      confidence: status === "성립 가능성 높음" ? "보통 이상" : status === "복수 격 후보" ? "복수 후보" : "잠정",
      sangshin: {
        candidates: supportCandidates,
        primary: supportCandidates[0] ?? null,
        presence: supportPresence,
        status: supportPresence >= 0.2 ? "원국에서 확인" : "운에서 보완 확인 필요",
      },
    };
  }

  function elementShare(counts, element) {
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0) || 1;
    return (counts[element] ?? 0) / total;
  }

  function buildTonggwanCandidates(counts) {
    const tensions = elementKeys
      .map((controller) => {
        const controlled = controls[controller];
        const controllerShare = elementShare(counts, controller);
        const controlledShare = elementShare(counts, controlled);
        return {
          controller,
          controlled,
          bridge: generates[controller],
          controllerShare,
          controlledShare,
          score: Math.min(controllerShare, controlledShare) + (controllerShare + controlledShare) * 0.2,
        };
      })
      .sort((left, right) => right.score - left.score);
    const best = tensions[0];
    if (!best || best.controllerShare < 0.16 || best.controlledShare < 0.16) return [];
    if (best.controllerShare + best.controlledShare < 0.4) return [];
    return [best.bridge];
  }

  function buildDiseaseMedicineCandidates(counts) {
    const ranked = elementKeys
      .map((element) => ({ element, share: elementShare(counts, element) }))
      .sort((left, right) => right.share - left.share);
    const dominant = ranked[0];
    const runnerUp = ranked[1];
    if (!dominant || dominant.share < 0.34 || dominant.share - (runnerUp?.share ?? 0) < 0.07) return [];
    return [...new Set([controlledBy(dominant.element), generates[dominant.element]])].filter(Boolean);
  }

  function buildFollowingCandidates({ counts, strengthAnalysis, dayElement, resourceElement, outputElement, wealthElement, officerElement }) {
    if (strengthAnalysis.ratio <= 0.27) {
      const external = [outputElement, wealthElement, officerElement]
        .map((element) => ({ element, share: elementShare(counts, element) }))
        .sort((left, right) => right.share - left.share);
      if ((external[0]?.share ?? 0) >= 0.3) {
        return [...new Set([external[0].element, generates[external[0].element]])].filter(Boolean);
      }
    }
    const selfResourceShare = elementShare(counts, dayElement) + elementShare(counts, resourceElement);
    if (strengthAnalysis.ratio >= 0.73 && selfResourceShare >= 0.62) {
      return [dayElement, resourceElement];
    }
    return [];
  }

  function buildYongsinDecision({
    mode,
    counts,
    strengthAnalysis,
    climate,
    gyeok,
    dayElement,
    resourceElement,
    outputElement,
    wealthElement,
    officerElement,
    interactions,
  }) {
    const gyeokCandidates = gyeokSupportCandidates(gyeok, {
      resourceElement,
      outputElement,
      wealthElement,
      officerElement,
    });
    const balancedBase =
      strengthAnalysis.ratio >= 0.5
        ? [outputElement, wealthElement, climate.primary]
        : [resourceElement, dayElement, climate.primary];
    const eokbu =
      strengthAnalysis.classification === "weak"
        ? [resourceElement, dayElement]
        : strengthAnalysis.classification === "strong"
          ? [outputElement, wealthElement, officerElement]
          : [...new Set([...balancedBase, ...gyeokCandidates])].slice(0, 3);
    const methods = {
      eokbu,
      johu: climate.candidates,
      gyeok: gyeokCandidates,
      tonggwan: buildTonggwanCandidates(counts),
      byeongyak: buildDiseaseMedicineCandidates(counts),
      sungeung: buildFollowingCandidates({
        counts,
        strengthAnalysis,
        dayElement,
        resourceElement,
        outputElement,
        wealthElement,
        officerElement,
      }),
    };
    const scores = Object.fromEntries(elementKeys.map((key) => [key, 0.12]));
    const reasons = Object.fromEntries(elementKeys.map((key) => [key, []]));
    const add = (method, candidates, weights) => {
      candidates.forEach((element, index) => {
        scores[element] += weights[index] ?? weights.at(-1) ?? 0;
        reasons[element].push(method);
      });
    };
    add("억부", methods.eokbu, [1, 0.62, 0.36]);
    add("조후", methods.johu, [0.52, 0.26]);
    add("격국", methods.gyeok, [0.38, 0.2]);
    add("통관", methods.tonggwan, [0.34]);
    add("병약", methods.byeongyak, [0.2, 0.1]);
    add("순응", methods.sungeung, [0.18, 0.1]);
    interactions.supportItems.forEach((item) => {
      if (!item.element) return;
      scores[item.element] += item.transformStatus === "complete-group" ? 0.05 : 0.015;
      reasons[item.element].push(item.transformStatus === "complete-group" ? item.type : `${item.type} 조건부`);
    });
    elementKeys.forEach((element) => {
      const share = elementShare(counts, element);
      if (share >= 0.36) scores[element] -= 0.16;
      else if (share >= 0.3) scores[element] -= 0.06;
    });
    if (mode === "wealth") {
      if (strengthAnalysis.classification === "weak") {
        scores[resourceElement] += 0.22;
        scores[dayElement] += 0.14;
        scores[outputElement] += 0.08;
        scores[wealthElement] += 0.1;
        reasons[resourceElement].push("재성 감당력 보강");
        reasons[wealthElement].push("재성 보조");
      } else {
        scores[wealthElement] += 0.32;
        scores[outputElement] += 0.2;
        reasons[wealthElement].push("재성 활용");
        reasons[outputElement].push("식상생재 연결");
      }
    }
    if (mode === "climate") {
      scores[climate.primary] += 0.48;
      reasons[climate.primary].push("조후 모드");
    }

    const ranked = elementKeys.slice().sort((a, b) => scores[b] - scores[a]);
    const activeMethods = Object.values(methods).filter((list) => list.length);
    const consensusCount = Object.fromEntries(
      elementKeys.map((element) => [element, activeMethods.filter((list) => list.includes(element)).length]),
    );
    const leadConsensus = consensusCount[ranked[0]];
    const confidence =
      leadConsensus >= 3 && strengthAnalysis.confidence !== "제한적"
        ? "높음"
        : leadConsensus >= 2
          ? "보통"
          : "탐색적";
    const yongsin = ranked.slice(0, 3).map((element, index) => ({
      element,
      title: index === 0 ? "종합 용신 후보" : index === 1 ? "희신 후보" : "보조 기운",
      reason: `${[...new Set(reasons[element])].join("·") || "전체 균형"} 판단에서 지지가 모인 기운입니다.`,
      methods: [...new Set(reasons[element])],
      consensus: consensusCount[element],
    }));

    return {
      scores,
      favored: ranked.slice(0, 3),
      methods,
      consensusCount,
      confidence,
      safeguards: {
        missingElementShortcutDisabled: true,
        followingPatternProvisional: methods.sungeung.length > 0,
        conditionalTransformations: true,
      },
      yongsin,
    };
  }

  function buildInterpretationDimensions({
    counts,
    strengthAnalysis,
    climate,
    gyeok,
    yongsinDecision,
    birth,
  }) {
    const maximumShare = Math.max(...elementKeys.map((element) => elementShare(counts, element)));
    const strengthDistance = Math.abs(strengthAnalysis.ratio - 0.5) * 2;
    const balanceScore = clamp(
      10 - strengthDistance * 4.6 - Math.max(0, maximumShare - 0.34) * 10,
      1,
      10,
    );
    const climateAvailability = Math.max(
      0,
      ...climate.candidates.map((element) => elementShare(counts, element)),
    );
    const seasonalScore = clamp(
      10 - climate.severity * 5 + Math.min(1.2, climateAvailability * 3.2),
      1,
      10,
    );
    const structureScore = clamp(1 + gyeok.establishmentScore * 9, 1, 10);
    const activeMethods = Object.values(yongsinDecision.methods).filter((items) => items.length);
    const leadElement = yongsinDecision.favored[0];
    const leadAgreement = activeMethods.length
      ? activeMethods.filter((items) => items.includes(leadElement)).length / activeMethods.length
      : 0;
    const birthReliability = birth.unknownHour
      ? 0.56
      : birth.correction?.boundarySensitive
        ? 0.68
        : birth.correction?.hasKnownPlace
          ? 0.92
          : 0.76;
    const confidenceScore = clamp(
      strengthAnalysis.confidenceScore * 0.27 +
        climate.confidenceScore * 0.2 +
        gyeok.establishmentScore * 0.22 +
        leadAgreement * 0.18 +
        birthReliability * 0.13,
      0.35,
      0.92,
    );
    const dimensions = [
      { key: "structure", label: "구조", score: structureScore, basis: `${gyeok.name} · ${gyeok.status}` },
      { key: "balance", label: "균형", score: balanceScore, basis: `일간 생조 비율 ${(strengthAnalysis.ratio * 100).toFixed(0)}%` },
      { key: "climate", label: "조후", score: seasonalScore, basis: `${climate.heatLabel} · ${climate.moistureLabel}` },
    ];
    const bottleneck = dimensions.slice().sort((left, right) => left.score - right.score)[0];
    return {
      dimensions,
      structureScore,
      balanceScore,
      seasonalScore,
      leadAgreement,
      birthReliability,
      confidenceScore,
      confidence: confidenceScore >= 0.74 ? "비교적 뚜렷" : confidenceScore >= 0.58 ? "보통" : "제한적",
      bottleneck,
      summary: `격국 구조, 일간 균형, 한난·조습을 따로 계산한 뒤 ${elementLabel(leadElement)} 기운에 대한 방법 합의도를 대조했습니다.`,
    };
  }

  function flowBoost(usefulScores, pillar, amount) {
    if (!pillar) return;
    usefulScores[pillar.stemElement] += amount;
    usefulScores[pillar.branchElement] += amount * 0.72;
  }

  function tenGod(dayStemIndex, targetStemIndex) {
    const dayElement = stems[dayStemIndex][1];
    const targetElement = stems[targetStemIndex][1];
    const samePolarity = stemPolarity(dayStemIndex) === stemPolarity(targetStemIndex);

    if (targetElement === dayElement) return samePolarity ? "friend" : "rival";
    if (generates[dayElement] === targetElement) {
      return samePolarity ? "eating" : "hurting";
    }
    if (controls[dayElement] === targetElement) {
      return samePolarity ? "indirectWealth" : "directWealth";
    }
    if (generates[targetElement] === dayElement) {
      return samePolarity ? "indirectResource" : "directResource";
    }
    if (controls[targetElement] === dayElement) {
      return samePolarity ? "sevenKillings" : "directOfficer";
    }
    return "friend";
  }

  function buildWealthProfile({
    birth,
    pillars,
    dayStem,
    dayElement,
    resourceElement,
    outputElement,
    wealthElement,
    tenGodCounts,
    strengthAnalysis,
    gyeok,
    yongsinDecision,
    majorLuck,
    annualFlow,
  }) {
    const wealthKeys = new Set(["directWealth", "indirectWealth"]);
    const outputKeys = new Set(["eating", "hurting"]);
    const supportKeys = new Set(["friend", "rival", "directResource", "indirectResource"]);
    const tenGodTotal = Object.values(tenGodCounts).reduce((sum, value) => sum + value, 0) || 1;
    const wealthShare =
      ((tenGodCounts.directWealth ?? 0) + (tenGodCounts.indirectWealth ?? 0)) / tenGodTotal;
    const outputShare = ((tenGodCounts.eating ?? 0) + (tenGodCounts.hurting ?? 0)) / tenGodTotal;
    const exposedWealth = pillars.filter(
      (pillar) => pillar.kind !== "day" && wealthKeys.has(tenGod(dayStem, pillar.stemIndex)),
    );
    const rootedWealth = pillars.filter((pillar) =>
      (hiddenStems[pillar.branchIndex] ?? []).some((hidden) => wealthKeys.has(tenGod(dayStem, hidden.stem))),
    );
    const outputPillars = pillars.filter((pillar) =>
      [tenGod(dayStem, pillar.stemIndex), ...(hiddenStems[pillar.branchIndex] ?? []).map((hidden) => tenGod(dayStem, hidden.stem))]
        .some((key) => outputKeys.has(key)),
    );
    const isWeak = strengthAnalysis.classification === "weak";
    const dayMasterSupported = strengthAnalysis.classification !== "weak";
    const wealthPower = clamp(
      Math.min(1, wealthShare / 0.24) * 0.44 +
        Math.min(1, exposedWealth.length / 2) * 0.18 +
        Math.min(1, rootedWealth.length / 2) * 0.24 +
        (["directWealth", "indirectWealth"].includes(gyeok.key) ? 0.14 : 0),
    );
    const wealthForceStrong = wealthPower >= 0.52;
    const wealthCapacityKey = `${strengthAnalysis.classification}-${
      wealthForceStrong ? "strong" : "weak"
    }`;
    const wealthCapacityLabels = {
      "strong-strong": "신왕재왕형",
      "strong-weak": "신왕재약형",
      "balanced-strong": "중화재왕형",
      "balanced-weak": "중화재약형",
      "weak-strong": "신약재왕형",
      "weak-weak": "신약재약형",
    };
    const wealthLoadPenalty = !dayMasterSupported && wealthPower > 0.62 ? (wealthPower - 0.62) * 0.18 : 0;
    const capacity = clamp(
      isWeak
        ? 0.42 + strengthAnalysis.ratio * 0.72 - wealthLoadPenalty
        : strengthAnalysis.classification === "balanced"
          ? 0.82 + (0.5 - Math.abs(strengthAnalysis.ratio - 0.5)) * 0.2
          : 0.88 + Math.min(0.08, (strengthAnalysis.ratio - 0.57) * 0.3),
      0.45,
      0.98,
    );
    const productiveChain = clamp(
      Math.min(1, outputShare / 0.22) * 0.48 +
        Math.min(1, wealthShare / 0.22) * 0.34 +
        (outputPillars.length && rootedWealth.length ? 0.18 : 0),
    );
    const structureScore = clamp(
      wealthPower * 0.58 +
        productiveChain * 0.22 +
        (["directWealth", "indirectWealth"].includes(gyeok.key) ? 0.2 : 0.05),
    );
    const maximumUseful = Math.max(...Object.values(yongsinDecision.scores), 0.01);
    const yongsinAlignment = clamp(
      (yongsinDecision.scores[wealthElement] / maximumUseful) * 0.58 +
        (yongsinDecision.scores[outputElement] / maximumUseful) * 0.42,
    );
    const flowPillars = [majorLuck.current?.pillar, annualFlow.year, annualFlow.month].filter(Boolean);
    const flowRoles = flowPillars.map((pillar) => tenGod(dayStem, pillar.stemIndex));
    const flowRoleValue = (key) => {
      if (wealthKeys.has(key)) return isWeak ? 0.58 : 1;
      if (outputKeys.has(key)) return isWeak ? 0.46 : 0.72;
      if (supportKeys.has(key)) return isWeak ? 0.84 : 0.42;
      return 0.24;
    };
    const timingScore = flowRoles.length
      ? flowRoles.reduce((sum, key) => sum + flowRoleValue(key), 0) / flowRoles.length
      : 0.5;
    const activeYongsinMethods = Object.values(yongsinDecision.methods ?? {}).filter(
      (items) => Array.isArray(items) && items.length,
    );
    const leadElement = yongsinDecision.favored?.[0];
    const leadConsensus = yongsinDecision.consensusCount?.[leadElement] ?? 0;
    const methodAgreement = activeYongsinMethods.length
      ? clamp(leadConsensus / activeYongsinMethods.length)
      : 0.35;
    const birthTimeReliability = birth?.unknownHour ? 0.52 : birth.correction?.exact ? 0.92 : 0.72;
    const evidenceDepth = clamp(
      (exposedWealth.length ? 0.5 : 0) + (rootedWealth.length ? 0.5 : 0),
    );
    const confidenceScore = clamp(
      strengthAnalysis.confidenceScore * 0.42 +
        birthTimeReliability * 0.28 +
        (0.4 + methodAgreement * 0.6) * 0.18 +
        (0.06 + evidenceDepth * 0.06),
      0.35,
      0.93,
    );
    const confidence = confidenceScore >= 0.78 ? "높음" : confidenceScore >= 0.6 ? "보통" : "제한적";
    const natalReadiness = clamp(
      capacity * 0.32 + productiveChain * 0.28 + structureScore * 0.22 + yongsinAlignment * 0.18,
    );
    const currentReadiness = clamp(natalReadiness * 0.72 + timingScore * 0.28);
    const natalWealthPresent = wealthShare > 0.035 || exposedWealth.length > 0 || rootedWealth.length > 0;
    const currentWealthFlowActive = flowRoles.some((key) => wealthKeys.has(key));
    const officerShare =
      ((tenGodCounts.directOfficer ?? 0) + (tenGodCounts.sevenKillings ?? 0)) / tenGodTotal;
    const resourceShare =
      ((tenGodCounts.directResource ?? 0) + (tenGodCounts.indirectResource ?? 0)) / tenGodTotal;
    const outwardCareerShare = outputShare + wealthShare;
    const structuredCareerShare = officerShare + resourceShare;
    const careerPattern =
      outwardCareerShare >= structuredCareerShare + 0.08
        ? { key: "output-wealth", label: "식상생재형 활동 경향" }
        : structuredCareerShare >= outwardCareerShare + 0.08
          ? { key: "officer-resource", label: "관인상생형 조직 경향" }
          : { key: "mixed", label: "혼합형 활동 경향" };
    const favoredElements = isWeak
      ? [...new Set([resourceElement, dayElement, ...yongsinDecision.favored, outputElement])]
      : [...new Set([outputElement, wealthElement, ...yongsinDecision.favored])];
    const strategy = {
      "strong-strong": "감당력과 재성의 기반을 함께 살피되 식상생재가 자연스럽게 이어지는 때를 고르는 쪽",
      "strong-weak": "일간의 감당력은 활용하되 약한 재성의 뿌리를 억지로 키우지 않고 식상과 운의 연결을 기다리는 쪽",
      "balanced-strong": "중화권의 감당력을 유지하면서 강한 재성이 식상생재로 무리 없이 이어지는 때를 고르는 쪽",
      "balanced-weak": "중화권의 안정성을 해치지 않으면서 식상과 현재 운이 약한 재성을 자연스럽게 잇는 때를 고르는 쪽",
      "weak-strong": "강한 재성을 바로 더하기보다 인성·비겁으로 감당력을 보강한 뒤 식상생재 흐름을 잇는 쪽",
      "weak-weak": "재성을 단독으로 키우기보다 일간의 생활 리듬과 생조 기반을 먼저 안정시키는 쪽",
    }[wealthCapacityKey];

    return {
      wealthShare,
      wealthPower,
      outputShare,
      directWealthShare: (tenGodCounts.directWealth ?? 0) / tenGodTotal,
      indirectWealthShare: (tenGodCounts.indirectWealth ?? 0) / tenGodTotal,
      exposedWealth: exposedWealth.map((pillar) => pillarKindLabel(pillar.kind)),
      rootedWealth: rootedWealth.map((pillar) => pillarKindLabel(pillar.kind)),
      capacity,
      productiveChain,
      structureScore,
      yongsinAlignment,
      timingScore,
      natalReadiness,
      currentReadiness,
      natalWealthPresent,
      currentWealthFlowActive,
      flowCanActivateAbsentNatalWealth: !natalWealthPresent && currentWealthFlowActive,
      wealthCapacityMatrix: {
        key: wealthCapacityKey,
        label: wealthCapacityLabels[wealthCapacityKey],
        strengthBand: strengthAnalysis.classification,
        dayMasterSupported,
        wealthForceStrong,
      },
      methodAgreement,
      birthTimeReliability,
      confidenceScore,
      confidence,
      careerPattern,
      careerSignalExcludedFromLotteryScore: true,
      flowRoles,
      favoredElements: favoredElements.slice(0, 4),
      strategy,
      evidence: [
        `${wealthCapacityLabels[wealthCapacityKey]}로 분류하되 연속 점수와 현재 운을 따로 봅니다.`,
        `재성 비중 ${(wealthShare * 100).toFixed(1)}%, 식상 비중 ${(outputShare * 100).toFixed(1)}%`,
        `재성 투간 ${exposedWealth.length}곳, 지지 통근 ${rootedWealth.length}곳`,
        `일간의 재성 감당력 ${Math.round(capacity * 100)}점, 식상생재 연결 ${Math.round(productiveChain * 100)}점`,
        `원국 준비도 ${Math.round(natalReadiness * 100)}점, 현재 운 적합도 ${Math.round(timingScore * 100)}점`,
      ],
    };
  }

  function buildSajuProfile(modeOverride = interpretationMode.value, birthOverride = null) {
    const birth = birthOverride ?? parseBirth();
    const solarMonth = getSolarMonth(birth);
    const solarYear = getSajuSolarYear(birth);
    const yearIndex = mod(solarYear - 4, 60);
    const yearStem = mod(yearIndex, 10);
    const yearBranch = mod(yearIndex, 12);
    const firstMonthStem = mod((yearStem % 5) * 2 + 2, 10);
    const monthStem = mod(firstMonthStem + solarMonth.monthNo - 1, 10);
    const dayIndex = sexagenaryDayIndex(birth.year, birth.month, birth.day);
    const dayStem = mod(dayIndex, 10);
    const dayBranch = mod(dayIndex, 12);
    const hourBranch =
      birth.selectedBranch == null ? branchForClock(birth.hour, birth.minute) : birth.selectedBranch;
    const hourStem = mod((dayStem % 5) * 2 + hourBranch, 10);

    const pillars = [
      makePillar("year", yearStem, yearBranch),
      makePillar("month", monthStem, solarMonth.branchIndex),
      makePillar("day", dayStem, dayBranch),
    ];

    if (!birth.unknownHour) {
      pillars.push(makePillar("hour", hourStem, hourBranch));
    }

    const interactions = buildSajuInteractions(pillars, dayIndex, dayStem, dayBranch);
    const counts = {
      wood: 0,
      fire: 0,
      earth: 0,
      metal: 0,
      water: 0,
    };
    const tenGodCounts = Object.fromEntries(
      Object.keys(tenGodLabels).map((key) => [key, 0]),
    );

    for (const pillar of pillars) {
      const weight = pillarWeights[pillar.kind];
      counts[pillar.stemElement] += weight;
      tenGodCounts[tenGod(dayStem, pillar.stemIndex)] += weight;

      for (const hidden of hiddenStems[pillar.branchIndex]) {
        const element = stems[hidden.stem][1];
        const hiddenWeight = weight * hidden.weight;
        counts[element] += hiddenWeight;
        tenGodCounts[tenGod(dayStem, hidden.stem)] += hiddenWeight;
      }
    }

    for (const item of interactions.supportItems) {
      if (!item.element) continue;
      const transformationWeight =
        item.transformStatus === "complete-group" ? item.weight ?? 0.2 : (item.weight ?? 0.2) * 0.15;
      counts[item.element] += transformationWeight;
    }

    const dayElement = stems[dayStem][1];
    const resourceElement = generatedBy(dayElement);
    const outputElement = generates[dayElement];
    const wealthElement = controls[dayElement];
    const officerElement = controlledBy(dayElement);
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
    const strengthAnalysis = buildStrengthAnalysis({
      counts,
      pillars,
      dayStem,
      dayElement,
      resourceElement,
      outputElement,
      wealthElement,
      officerElement,
      solarMonth,
      birth,
    });
    const strength = strengthAnalysis.classification;
    const strengthRatio = strengthAnalysis.ratio;
    const climate = buildClimateProfile(solarMonth, counts, dayElement);
    const climateElement = climate.primary;
    const gyeok = assessGyeokProfile(buildGyeokProfile(dayStem, solarMonth, pillars), {
      counts,
      resourceElement,
      outputElement,
      wealthElement,
      officerElement,
    });
    const yongsinDecision = buildYongsinDecision({
      mode: modeOverride,
      counts,
      strengthAnalysis,
      climate,
      gyeok,
      dayElement,
      resourceElement,
      outputElement,
      wealthElement,
      officerElement,
      interactions,
    });
    const usefulScores = yongsinDecision.scores;
    const favored = yongsinDecision.favored;
    const yongsin = yongsinDecision.yongsin;
    const interpretationDimensions = buildInterpretationDimensions({
      counts,
      strengthAnalysis,
      climate,
      gyeok,
      yongsinDecision,
      birth,
    });
    const elementPercentages = Object.fromEntries(
      elementKeys.map((key) => [key, total ? Math.round((counts[key] / total) * 1000) / 10 : 0]),
    );

    const currentFlowBirth = kstPartsFromUtc(new Date());

    const currentSolarMonth = getSolarMonth(currentFlowBirth);
    const majorLuck = buildMajorLuckProfile(birth, monthStem, solarMonth.branchIndex, yearStem);
    if (majorLuck.current?.pillar) {
      majorLuck.current.tenGodName = tenGodLabels[tenGod(dayStem, majorLuck.current.pillar.stemIndex)];
    }
    const flowYear = pillarForDateParts("year", currentFlowBirth);
    const flowMonthPillar = pillarForDateParts("month", currentFlowBirth);
    const flowDay = pillarForDateParts("day", currentFlowBirth);
    const timingScores = { ...usefulScores };
    flowBoost(timingScores, majorLuck.current?.pillar, 0.08);
    flowBoost(timingScores, flowYear, 0.05);
    flowBoost(timingScores, flowMonthPillar, 0.04);
    flowBoost(timingScores, flowDay, 0.03);
    const pillarText = pillars.map((pillar) => pillar.name).join(" ");
    const tenGodTotal = Object.values(tenGodCounts).reduce((sum, value) => sum + value, 0);
    const topTenGods = Object.entries(tenGodCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([key, value]) => ({
        key,
        label: tenGodLabels[key],
        value,
        percentage: tenGodTotal ? Math.round((value / tenGodTotal) * 1000) / 10 : 0,
      }));
    const tenGodPercentages = Object.fromEntries(
      Object.entries(tenGodCounts).map(([key, value]) => [
        key,
        tenGodTotal ? Math.round((value / tenGodTotal) * 1000) / 10 : 0,
      ]),
    );
    const annualFlow = {
      year: flowYear,
      month: flowMonthPillar,
      day: flowDay,
      yearTenGodKey: tenGod(dayStem, flowYear.stemIndex),
      monthTenGodKey: tenGod(dayStem, flowMonthPillar.stemIndex),
      dayTenGodKey: tenGod(dayStem, flowDay.stemIndex),
      yearTenGod: tenGodLabels[tenGod(dayStem, flowYear.stemIndex)],
      monthTenGod: tenGodLabels[tenGod(dayStem, flowMonthPillar.stemIndex)],
      dayTenGod: tenGodLabels[tenGod(dayStem, flowDay.stemIndex)],
      monthTerm: currentSolarMonth.enteredAt ? formatSolarTerm(currentSolarMonth.enteredAt) : "",
    };
    const wealthProfile = buildWealthProfile({
      birth,
      pillars,
      dayStem,
      dayElement,
      resourceElement,
      outputElement,
      wealthElement,
      tenGodCounts,
      strengthAnalysis,
      gyeok,
      yongsinDecision,
      majorLuck,
      annualFlow,
    });

    return {
      counts,
      favored,
      pillarText,
      birth,
      pillars,
      solarYear,
      solarMonth,
      dayMaster: {
        stem: stems[dayStem][0],
        element: dayElement,
        polarity: stemPolarity(dayStem),
      },
      dayStemIndex: dayStem,
      strength,
      strengthRatio,
      strengthAnalysis,
      usefulScores,
      timingScores,
      elementPercentages,
      tenGodCounts,
      tenGodPercentages,
      topTenGods,
      interactions,
      annualFlow,
      majorLuck,
      wealthProfile,
      gyeok,
      yongsin,
      yongsinDecision,
      interpretationDimensions,
      climate,
      monthCommand: {
        branch: branches[solarMonth.branchIndex][0],
        element: branches[solarMonth.branchIndex][1],
        season: solarMonth.season,
        term: solarMonth.enteredAt?.label ?? solarMonth.label,
        enteredAtLabel: solarMonth.enteredAt ? formatSolarTerm(solarMonth.enteredAt) : "",
        nextTermLabel: solarMonth.nextTerm ? formatSolarTerm(solarMonth.nextTerm) : "",
        precision: solarMonth.precision,
      },
      resourceElement,
      outputElement,
      wealthElement,
      officerElement,
      climateElement,
      calculationNote: birth.correction?.correctionEnabled
        ? `${birth.correction.place.label} 진태양시 ${formatMinutes(birth.correction.totalCorrection)} 보정 후 계산`
        : "지역 시간 보정 없이 계산",
    };
  }

  function numberScoreFactory(stats, saju) {
    const frequencyNorm = normalizeMap(stats.frequency, (value) => value);
    const recentNorm = normalizeMap(stats.recentFrequency, (value) => value);
    const bonusNorm = normalizeMap(stats.bonusFrequency, (value) => value);
    const gapValues = stats.lastSeen.map((drawNo, number) =>
      number === 0 ? null : stats.latestDraw - drawNo,
    );
    const gapNorm = normalizeMap(gapValues, (value) => Math.log1p(value));
    const maxUseful = Math.max(...Object.values(saju.usefulScores));

    return (number, weightOverride = Number(sajuWeight.value) / 100) => {
      const blend = numberElementBlend(number);
      const primaryElement = primaryNumberElement(number);
      const weight = clamp(Number(weightOverride) || 0, 0, 1);
      const polarityScore =
        (number % 2 === 1 ? "yang" : "yin") === saju.dayMaster.polarity ? 0.08 : 0;
      const sajuScore = clamp(
        elementKeys.reduce((sum, element) => {
          return sum + blend[element] * (saju.usefulScores[element] / maxUseful);
        }, 0) + polarityScore,
      );
      const statScore =
        frequencyNorm[number] * 0.4 +
        recentNorm[number] * 0.27 +
        gapNorm[number] * 0.2 +
        bonusNorm[number] * 0.13;

      return {
        number,
        element: primaryElement,
        blend,
        sajuScore,
        statScore,
        score: statScore * (1 - weight) + sajuScore * weight,
      };
    };
  }

  function buildNumberScores(stats, saju, weightOverride = Number(sajuWeight.value) / 100) {
    const getNumberScore = numberScoreFactory(stats, saju);
    const scores = Array(46).fill(null);

    for (let number = 1; number <= 45; number += 1) {
      scores[number] = getNumberScore(number, weightOverride);
    }

    return scores;
  }

  function buildStatisticalScoringContext(baseSaju) {
    return {
      ...baseSaju,
      personalizationEnabled: false,
      favored: [],
      usefulScores: Object.fromEntries(elementKeys.map((element) => [element, 1])),
      dayMaster: {
        ...baseSaju.dayMaster,
        polarity: "neutral",
      },
    };
  }

  function buildScopedNumberScores(stats, saju, weightOverride, numbers) {
    const getNumberScore = numberScoreFactory(stats, saju);
    const scores = Array(46).fill(null);
    numbers.forEach((number) => {
      scores[number] = getNumberScore(number, weightOverride);
    });
    return scores;
  }

  function scoreCombination(numbers, scores, stats, saju, learningProfile = null) {
    const snapshot = patternSnapshot(numbers, stats.latestNumbers);
    const { sum, odd, low, maxGroup, consecutive, sectorCoverage, tailDiversity } = snapshot;
    const personalizationEnabled = saju?.personalizationEnabled !== false;
    const favoredCount = personalizationEnabled
      ? numbers.filter((number) => saju.favored.includes(primaryNumberElement(number))).length
      : 0;

    const repeatLatest = numbers.filter((number) => stats.latestNumbers.has(number)).length;
    const numberScore =
      numbers.reduce((total, number) => total + scores[number].score, 0) / 6;
    const sumMeanScore = clamp(
      1 - Math.abs(sum - stats.sumMean) / Math.max(26, stats.sumStd * 1.65),
    );
    const sumScore =
      softPatternFit(stats.patternModel, "sumBand", snapshot.sumBand) * 0.72 + sumMeanScore * 0.28;
    const oddScore = softPatternFit(stats.patternModel, "odd", odd);
    const lowScore = softPatternFit(stats.patternModel, "low", low);
    const spread = snapshot.spread;
    const spreadScore = softPatternFit(stats.patternModel, "spreadBand", snapshot.spreadBand);
    const groupScore = Math.max(softPatternFit(stats.patternModel, "sectorCoverage", sectorCoverage), Math.max(...maxGroup) <= 3 ? 0.74 : 0.42);
    const repeatPatternScore = softPatternFit(stats.patternModel, "repeatPrevious", snapshot.repeatBand);
    const repeatScore = repeatLatest <= 2 ? Math.max(0.66, repeatPatternScore) : repeatPatternScore * 0.72;
    const seenScore = stats.seenCombos.has(numbers.join("-")) ? 0.2 : 1;
    const consecutiveScore = softPatternFit(stats.patternModel, "consecutive", snapshot.consecutiveBand);
    const favoredScore = personalizationEnabled
      ? favoredCount >= 2 && favoredCount <= 4
        ? 1
        : 0.7
      : 1;
    const sectorScore = softPatternFit(stats.patternModel, "sectorCoverage", sectorCoverage);
    const tailScore = softPatternFit(stats.patternModel, "tailDiversity", tailDiversity);
    const pairSpread = numbers
      .slice(1)
      .map((number, index) => number - numbers[index]);
    const tightPairs = pairSpread.filter((gap) => gap <= 2).length;
    const spacingScore = tightPairs <= 1 ? 1 : tightPairs === 2 ? 0.76 : 0.48;

    const signalScore =
      numberScore * 0.42 +
      sumScore * 0.16 +
      oddScore * 0.1 +
      lowScore * 0.08 +
      spreadScore * 0.08 +
      groupScore * 0.06 +
      repeatScore * 0.04 +
      seenScore * 0.03 +
      consecutiveScore * 0.02 +
      favoredScore * 0.01;
    const gateScore =
      sumScore * 0.16 +
      oddScore * 0.13 +
      lowScore * 0.11 +
      spreadScore * 0.12 +
      groupScore * 0.1 +
      repeatScore * 0.1 +
      seenScore * 0.08 +
      consecutiveScore * 0.07 +
      sectorScore * 0.07 +
      tailScore * 0.04 +
      spacingScore * 0.02;
    const modelScore = Math.round((signalScore * 0.56 + gateScore * 0.44) * 1000) / 10;
    const distributionScore = distributionFitScore(stats, snapshot);
    const historicalRecallScore = recallProfileScore(snapshot);
    const meta = {
      score: distributionScore,
      modelScore,
      distributionScore,
      recallProfileScore: historicalRecallScore,
      signalScore: Math.round(signalScore * 1000) / 10,
      gateScore: Math.round(gateScore * 1000) / 10,
      sum,
      odd,
      even: 6 - odd,
      low,
      high: 6 - low,
      repeatLatest,
      favoredCount,
      sectorCoverage,
      tailDiversity,
      consecutive,
      maxGroupSize: Math.max(...maxGroup),
    };
    meta.bucketStart = scoreBucketStart(meta.score);
    meta.bucketLabel = scoreBucketLabel(meta.score);
    meta.band = scoreBand(meta.score);
    meta.practicalScore = practicalRankScore(meta, learningProfile);
    return meta;
  }

  function improveCandidate(numbers, scores, stats, saju, learningProfile = null) {
    let bestNumbers = [...numbers].sort((a, b) => a - b);
    let bestMeta = scoreCombination(bestNumbers, scores, stats, saju, learningProfile);
    const replacementPool = scores
      .slice(1)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.number);

    for (let pass = 0; pass < 2; pass += 1) {
      let improved = false;

      for (const current of [...bestNumbers]) {
        for (const replacement of replacementPool) {
          if (bestNumbers.includes(replacement)) continue;

          const candidateNumbers = bestNumbers
            .map((number) => (number === current ? replacement : number))
            .sort((a, b) => a - b);
          const candidateMeta = scoreCombination(candidateNumbers, scores, stats, saju, learningProfile);

          const practicalGain = candidateMeta.practicalScore - bestMeta.practicalScore;
          const scoreGain = candidateMeta.score - bestMeta.score;
          if (practicalGain > 0.05 || (Math.abs(practicalGain) <= 0.05 && scoreGain > 0.05)) {
            bestNumbers = candidateNumbers;
            bestMeta = candidateMeta;
            improved = true;
            break;
          }
        }
      }

      if (!improved) break;
    }

    return { numbers: bestNumbers, meta: bestMeta };
  }

  function overlap(a, b) {
    const set = new Set(a);
    return b.filter((number) => set.has(number)).length;
  }

  function scoreBucketStart(score) {
    return Math.min(100, Math.floor(score / 5) * 5);
  }

  function scoreBucketLabel(score) {
    const start = scoreBucketStart(score);
    const end = start >= 100 ? 100 : start + 4.9;
    return `${start}~${end.toFixed(1)}점`;
  }

  function scoreBand(score) {
    if (score >= 90) return "분포 최상위";
    if (score >= 84) return "분포 핵심";
    if (score >= 80) return "분포 안정";
    if (score >= 75) return "분포 관찰";
    return "분포 외곽";
  }

  function practicalRankScore(meta, learningProfile = null) {
    const targetScore = learningProfile?.targetScore ?? 84.5;
    const targetTolerance = learningProfile?.targetTolerance ?? 2.5;
    const targetSpread = learningProfile?.targetSpread ?? 14;
    const sweetSpotDistance = Math.max(0, Math.abs(meta.score - targetScore) - targetTolerance);
    const scoreFit = clamp(1 - sweetSpotDistance / targetSpread);
    const learnedBucketFit =
      learningProfile?.bucketPreference?.[meta.bucketStart] ??
      clamp(1 - Math.abs(meta.score - targetScore) / Math.max(8, targetSpread));
    const distributionFit = clamp(meta.distributionScore / 100);
    const recallFit = clamp((meta.recallProfileScore ?? meta.distributionScore) / 100);
    const signalFit = clamp(meta.signalScore / 100);
    const gateFit = clamp(meta.gateScore / 100);
    const diversityFit =
      (clamp(meta.sectorCoverage / 4) + clamp(meta.tailDiversity / 5)) / 2;
    const repeatFit = meta.repeatLatest <= 2 ? 1 : 0.62;
    const practical =
      distributionFit * 0.32 +
      recallFit * 0.34 +
      gateFit * 0.1 +
      learnedBucketFit * 0.1 +
      scoreFit * 0.05 +
      diversityFit * 0.05 +
      repeatFit * 0.03 +
      signalFit * 0.01;

    return Math.round(clamp(practical, 0, 1) * 1000) / 10;
  }

  function buildObjectiveLearningProfile() {
    const selectedWindow = currentWindowInfo(draws.length);
    const currentStats = buildStats(selectedWindow.size);
    const records = [];
    let previousNumbers = null;

    for (const draw of draws) {
      if (!Array.isArray(draw?.numbers) || draw.numbers.length !== 6) continue;
      const numbers = draw.numbers.slice().sort((a, b) => a - b);
      const snapshot = patternSnapshot(numbers, previousNumbers);
      const score = distributionFitScore(currentStats, snapshot);
      const bucketStart = scoreBucketStart(score);
      records.push({
        draw: draw.draw,
        date: draw.date,
        numbers,
        score,
        signalScore: score,
        gateScore: score,
        band: scoreBand(score),
        bucketStart,
        bucketLabel: scoreBucketLabel(score),
      });
      previousNumbers = new Set(numbers);
    }

    if (!records.length) {
      return {
        total: 0,
        targetScore: 84.5,
        targetTolerance: 2.5,
        targetSpread: 14,
        topBucketLabel: "80~89.9",
        bucketPreference: {},
        bucketSummary: [],
        records: [],
        coverageFloor: 72,
        historicalCoverage: { floor: 72, minScore: 72, total: 0, included: 0, rate: 0 },
        thresholdStats: { atLeast80: 0, atLeast85: 0, atLeast90: 0 },
      };
    }

    const sortedScores = records.map((record) => record.score).sort((a, b) => a - b);
    const percentile = (ratio) => {
      const index = Math.min(sortedScores.length - 1, Math.max(0, Math.floor((sortedScores.length - 1) * ratio)));
      return sortedScores[index];
    };
    const coverageFloor = Math.round(clamp(percentile(0.1), 60, 86) * 2) / 2;
    const targetScore = Math.round(clamp(percentile(0.5), 76, 88) * 10) / 10;
    const bucketMap = new Map();

    for (const record of records) {
      const bucket = bucketMap.get(record.bucketStart) ?? {
        start: record.bucketStart,
        label: record.bucketLabel,
        count: 0,
        scoreTotal: 0,
      };
      bucket.count += 1;
      bucket.scoreTotal += record.score;
      bucketMap.set(record.bucketStart, bucket);
    }

    const buckets = [...bucketMap.values()]
      .map((bucket) => ({
        ...bucket,
        averageScore: bucket.scoreTotal / bucket.count,
      }))
      .sort((a, b) => b.count - a.count || b.start - a.start);
    const topBucket = buckets[0];
    const topCount = Math.max(1, topBucket?.count ?? 1);
    const bucketPreference = Object.fromEntries(
      buckets.map((bucket) => [bucket.start, Math.round((bucket.count / topCount) * 100) / 100]),
    );
    const included = records.filter((record) => record.score >= coverageFloor).length;

    return {
      total: records.length,
      targetScore,
      targetTolerance: 3,
      targetSpread: 16,
      topBucketStart: topBucket?.start,
      topBucketLabel: topBucket?.label ?? "80~89.9",
      coverageFloor,
      historicalCoverage: {
        floor: coverageFloor,
        minScore: sortedScores[0],
        total: records.length,
        included,
        rate: Math.round((included / records.length) * 1000) / 10,
      },
      bucketPreference,
      bucketSummary: buckets.slice(0, 5).map((bucket) => ({
        label: bucket.label,
        count: bucket.count,
        averageScore: Math.round(bucket.averageScore * 10) / 10,
      })),
      records: records.slice(-8).reverse(),
      thresholdStats: {
        atLeast80: records.filter((record) => record.score >= 80).length,
        atLeast85: records.filter((record) => record.score >= 85).length,
        atLeast90: records.filter((record) => record.score >= 90).length,
      },
    };
  }

  function buildLearningProfile(saju) {
    const selectedWindow = currentWindowInfo(draws.length);
    const startIndex = Math.min(30, Math.max(0, draws.length - 1));
    const records = [];

    for (let index = startIndex; index < draws.length; index += 1) {
      const priorDraws = draws.slice(0, index);
      const draw = draws[index];
      if (priorDraws.length < 30 || !draw?.numbers?.length) continue;

      const windowInfo = windowOptionInfo(selectedWindow.value, priorDraws.length);
      const historicalStats = buildStats(windowInfo.size, priorDraws);
      const historicalNumbers = draw.numbers.slice().sort((a, b) => a - b);
      const historicalScores = buildScopedNumberScores(
        historicalStats,
        saju,
        Number(sajuWeight.value) / 100,
        historicalNumbers,
      );
      const meta = scoreCombination(
        historicalNumbers,
        historicalScores,
        historicalStats,
        saju,
      );

      records.push({
        draw: draw.draw,
        date: draw.date,
        numbers: historicalNumbers,
        score: meta.score,
        signalScore: meta.signalScore,
        gateScore: meta.gateScore,
        band: meta.band,
        bucketStart: meta.bucketStart,
        bucketLabel: meta.bucketLabel,
      });
    }

    if (!records.length) {
      return {
        total: 0,
        targetScore: 84.5,
        targetTolerance: 2.5,
        targetSpread: 14,
        topBucketLabel: "80~89.9점",
        bucketPreference: {},
        bucketSummary: [],
      records: [],
      coverageFloor: 72,
      historicalCoverage: {
        floor: 72,
        minScore: 72,
        total: 0,
        included: 0,
        rate: 0,
      },
      thresholdStats: { atLeast80: 0, atLeast85: 0, atLeast90: 0 },
    };
  }

    const bucketMap = new Map();
    records.forEach((record, index) => {
      const weight = 0.65 + 0.35 * ((index + 1) / records.length);
      const current = bucketMap.get(record.bucketStart) ?? {
        start: record.bucketStart,
        label: record.bucketLabel,
        count: 0,
        weighted: 0,
        scoreTotal: 0,
        weightTotal: 0,
      };

      current.count += 1;
      current.weighted += weight;
      current.scoreTotal += record.score * weight;
      current.weightTotal += weight;
      bucketMap.set(record.bucketStart, current);
    });

    const buckets = [...bucketMap.values()]
      .map((bucket) => ({
        ...bucket,
        averageScore: bucket.scoreTotal / bucket.weightTotal,
      }))
      .sort((a, b) => b.weighted - a.weighted || b.start - a.start);
    const eligibleBuckets = buckets.filter((bucket) => bucket.start >= 80 && bucket.start < 90);
    const topBucket = eligibleBuckets[0] ?? buckets[0];
    const neighborRecords = records.filter(
      (record) => Math.abs(record.bucketStart - topBucket.start) <= 5,
    );
    const neighborScoreTotal = neighborRecords.reduce((sum, record, index) => {
      const weight = 0.65 + 0.35 * ((index + 1) / neighborRecords.length);
      return sum + record.score * weight;
    }, 0);
    const neighborWeightTotal = neighborRecords.reduce((sum, _record, index) => {
      return sum + 0.65 + 0.35 * ((index + 1) / neighborRecords.length);
    }, 0);
    const targetScore = neighborWeightTotal
      ? clamp(neighborScoreTotal / neighborWeightTotal, 80, 88)
      : 84.5;
    const scoreValues = records.map((record) => record.score).sort((a, b) => a - b);
    const minHistoricalScore = scoreValues[0] ?? 72;
    const coverageFloor = Math.floor(minHistoricalScore * 10) / 10;
    const includedAtCoverageFloor = records.filter((record) => record.score >= coverageFloor).length;
    const bucketPreference = {};
    const topWeight = Math.max(1, topBucket.weighted);

    for (const bucket of buckets) {
      const proximity = clamp(1 - Math.abs(bucket.start - topBucket.start) / 15);
      const frequency = clamp(bucket.weighted / topWeight);
      bucketPreference[bucket.start] = Math.round(Math.max(proximity, frequency) * 100) / 100;
    }

    return {
      total: records.length,
      targetScore: Math.round(targetScore * 10) / 10,
      targetTolerance: 2.5,
      targetSpread: 14,
      topBucketStart: topBucket.start,
      topBucketLabel: topBucket.label,
      coverageFloor,
      historicalCoverage: {
        floor: coverageFloor,
        minScore: Math.round(minHistoricalScore * 10) / 10,
        total: records.length,
        included: includedAtCoverageFloor,
        rate: records.length ? Math.round((includedAtCoverageFloor / records.length) * 1000) / 10 : 0,
      },
      bucketPreference,
      bucketSummary: buckets.slice(0, 5).map((bucket) => ({
        label: bucket.label,
        count: bucket.count,
        averageScore: Math.round(bucket.averageScore * 10) / 10,
      })),
      records: records.slice(-8).reverse(),
      thresholdStats: {
        atLeast80: records.filter((record) => record.score >= 80).length,
        atLeast85: records.filter((record) => record.score >= 85).length,
        atLeast90: records.filter((record) => record.score >= 90).length,
      },
    };
  }

  function autoScoreFloorFromLearning(learningProfile) {
    const coverageFloor = Number(
      learningProfile?.coverageFloor ?? learningProfile?.historicalCoverage?.floor,
    );
    if (Number.isFinite(coverageFloor)) {
      return clamp(Math.floor(coverageFloor * 2) / 2, 45, 86);
    }

    const target = Number(learningProfile?.targetScore);
    const tolerance = Number(learningProfile?.targetTolerance);
    const base = Number.isFinite(target) ? target - (Number.isFinite(tolerance) ? tolerance + 1.5 : 4) : 78;
    return clamp(Math.round(base * 2) / 2, 72, 86);
  }

  function autoFilterCandidates(practicalRanked, target, learningProfile) {
    let scoreFloor = autoScoreFloorFromLearning(learningProfile);
    const minimumPool = Math.max(target * 90, 420);
    const coverageFloor = Number(
      learningProfile?.coverageFloor ?? learningProfile?.historicalCoverage?.floor,
    );
    const floorLimit = Number.isFinite(coverageFloor)
      ? clamp(Math.floor(coverageFloor * 2) / 2, 45, 86)
      : 60;
    let filtered = practicalRanked.filter((candidate) => candidate.meta.score >= scoreFloor);

    while (filtered.length < minimumPool && scoreFloor > floorLimit) {
      scoreFloor = Math.round((scoreFloor - 1) * 10) / 10;
      filtered = practicalRanked.filter((candidate) => candidate.meta.score >= scoreFloor);
    }

    if (!filtered.length) {
      scoreFloor = floorLimit;
      filtered = practicalRanked.filter((candidate) => candidate.meta.score >= scoreFloor);
    }

    if (!filtered.length) {
      filtered = practicalRanked.slice(0, minimumPool);
    }

    return {
      filtered,
      scoreFloor,
      autoScoreFloor: scoreFloor,
    };
  }

  function minimumCoreCandidateCount(target = 5) {
    return Math.max(CORE_CANDIDATE_MIN_K, target * 90);
  }

  function resolveAdaptiveCoreLimit(filtered, target = 5) {
    const minimumK = minimumCoreCandidateCount(target);
    if (!filtered.length) return minimumK;

    const top = filtered[0];
    const topPracticalScore = Number(top?.meta?.practicalScore ?? top?.meta?.score ?? 0);
    const topScore = Number(top?.meta?.score ?? topPracticalScore);
    const practicalDrop = topScore >= 88 ? 2.2 : topScore >= 84 ? 2.8 : 3.4;
    const scoreDrop = topScore >= 88 ? 3.2 : topScore >= 84 ? 4.2 : 5.2;
    const looseIndex = filtered.findIndex((candidate) => {
      const practicalScore = Number(candidate?.meta?.practicalScore ?? candidate?.meta?.score ?? 0);
      const score = Number(candidate?.meta?.score ?? practicalScore);
      return practicalScore < topPracticalScore - practicalDrop || score < topScore - scoreDrop;
    });
    const qualityCount = looseIndex > 0 ? looseIndex : filtered.length;

    return Math.max(minimumK, qualityCount);
  }

  function buildCoreCandidatePool(ranked, filtered, target = 5) {
    const minimumK = minimumCoreCandidateCount(target);
    const adaptiveK = resolveAdaptiveCoreLimit(filtered, target);
    const coreMap = new Map();
    const add = (candidate, limit) => {
      if (!candidate || coreMap.size >= limit) return;
      coreMap.set(candidate.numbers.join("-"), candidate);
    };

    for (const candidate of filtered) add(candidate, adaptiveK);

    if (coreMap.size >= minimumK) {
      return [...coreMap.values()].slice(0, adaptiveK);
    }

    for (const candidate of ranked) add(candidate, minimumK);

    return [...coreMap.values()];
  }

  function resolveCandidatePoolBudget() {
    const selected = candidatePoolSize?.value ?? "auto";
    const walkForwardPolicy = recallProfile?.walkForwardPolicy ?? null;
    const practicalRecommendation = walkForwardPolicy?.practicalRecommendation ?? null;
    const autoFrontierLimit = Number(
      practicalRecommendation?.frontierLimit ?? recallProfile?.candidateFrontier?.numberCount,
    );
    const requested =
      selected === "auto"
        ? AUTO_CANDIDATE_POOL_BUDGET
        : clamp(Number(selected) || 7600, 7600, LOTTO_UNIVERSE_SIZE);
    const browserBudget =
      selected === "auto"
        ? AUTO_CANDIDATE_POOL_BUDGET
        : requested <= 100000
          ? requested
          : requested <= 500000
            ? 160000
            : 200000;

    return {
      mode: selected,
      requested,
      budget: browserBudget,
      frontierLimit: selected === "auto"
        ? clamp(
            Number.isFinite(autoFrontierLimit) ? autoFrontierLimit : AUTO_FRONTIER_NUMBER_COUNT,
            22,
            ACTIVE_FRONTIER_LIMIT_MAX,
          )
        : null,
      modeSetting: "statistics",
      weightSetting: 0,
      capped: browserBudget < requested,
      label: selected === "auto" ? "자동 감사 범위" : `${formatNumber(requested)}개 감사 범위`,
    };
  }

  function combinationCount(size, pick = 6) {
    if (size < pick) return 0;
    let result = 1;
    for (let index = 1; index <= pick; index += 1) {
      result = (result * (size - pick + index)) / index;
    }
    return Math.round(result);
  }

  function deterministicFrontierLimit(budget) {
    if (budget <= 10000) return 22;
    if (budget <= 50000) return 24;
    if (budget <= 100000) return 25;
    return 26;
  }

  function appendUniqueNumber(target, number, limit) {
    if (!number || target.includes(number) || target.length >= limit) return;
    target.push(number);
  }

  function rankedNumbersBy(scores, ranker) {
    return scores
      .slice(1)
      .filter(Boolean)
      .sort((a, b) => ranker(b) - ranker(a) || b.score - a.score || a.number - b.number)
      .map((item) => item.number);
  }

  function buildDeterministicNumberFrontier(scores, stats, poolBudget) {
    const budget = typeof poolBudget === "object" ? poolBudget.budget : poolBudget;
    const limit = typeof poolBudget === "object" && poolBudget.frontierLimit
      ? poolBudget.frontierLimit
      : deterministicFrontierLimit(budget);
    const modeSetting = typeof poolBudget === "object" ? poolBudget.modeSetting ?? "balance" : "balance";
    const weightSetting = typeof poolBudget === "object" ? Number(poolBudget.weightSetting ?? 60) : 60;
    const learnedOrder = recallProfile?.walkForwardPolicy?.nextDrawNumberOrder;
    const learnedOrderIsCurrent = Number(recallProfile?.basisLatestDraw) === Number(dataset?.latestDraw);
    const learnedOrderIsValidated = candidateNetworkIsValidated();
    const learnedOrderIsValid =
      Array.isArray(learnedOrder) &&
      learnedOrder.length === 45 &&
      new Set(learnedOrder).size === 45 &&
      learnedOrder.every((number) => Number.isInteger(number) && number >= 1 && number <= 45);

    if (
      poolBudget?.mode === "auto" &&
      learnedOrderIsCurrent &&
      learnedOrderIsValidated &&
      learnedOrderIsValid
    ) {
      return learnedOrder.slice(0, limit).sort((a, b) => a - b);
    }
    const byScore = rankedNumbersBy(scores, (item) => item.score);
    const byLong = rankedNumbersBy(scores, (item) => stats.frequency[item.number] ?? 0);
    const byRecent = rankedNumbersBy(scores, (item) => stats.recentFrequency[item.number] ?? 0);
    const byCold = rankedNumbersBy(scores, (item) => {
      const lastSeen = stats.lastSeen[item.number] ?? 0;
      return lastSeen ? stats.latestDraw - lastSeen : 999;
    });
    const reentryScore = (number) => {
      const lastSeen = stats.lastSeen[number] ?? 0;
      const gap = lastSeen ? stats.latestDraw - lastSeen : 99;
      const reentryZone = gap >= 3 && gap <= 8 ? 1 : gap >= 2 && gap <= 12 ? 0.72 : 0;
      const longMax = Math.max(...stats.frequency, 1);
      const recentMax = Math.max(...stats.recentFrequency, 1);
      const longFit = (stats.frequency[number] ?? 0) / longMax;
      const recentFit = (stats.recentFrequency[number] ?? 0) / recentMax;
      return reentryZone * 2 + longFit * 0.3 + recentFit * 0.15;
    };
    const lowReentryScore = (number) => {
      const lastSeen = stats.lastSeen[number] ?? 0;
      const gap = lastSeen ? stats.latestDraw - lastSeen : 99;
      const reentryZone = gap >= 3 && gap <= 8 ? 1 : gap >= 2 && gap <= 12 ? 0.72 : 0;
      const longMax = Math.max(...stats.frequency, 1);
      const longFit = (stats.frequency[number] ?? 0) / longMax;
      return reentryZone * 2 + longFit * 0.2 + (number <= 22 ? 0.45 : 0);
    };
    const byLowReentry = rankedNumbersBy(scores, (item) =>
      lowReentryScore(item.number),
    );
    const byReentry = rankedNumbersBy(scores, (item) => reentryScore(item.number));
    const frontier = [];
    let lanes = [byScore, byLowReentry, byReentry, byLong, byRecent, byCold];

    if (weightSetting <= 20) {
      lanes = [byScore, byLong, byRecent, byCold, byReentry, byLowReentry];
    } else if (modeSetting === "wealth" && weightSetting >= 50) {
      lanes = [byLong, byRecent, byScore, byReentry, byLowReentry, byCold];
    } else if (modeSetting === "climate" && weightSetting >= 50) {
      lanes = [byLowReentry, byCold, byScore, byReentry, byLong, byRecent];
    } else if (weightSetting >= 80) {
      lanes = [byLowReentry, byReentry, byScore, byLong, byRecent, byCold];
    }

    for (let index = 0; frontier.length < limit && index < 45; index += 1) {
      for (const lane of lanes) {
        appendUniqueNumber(frontier, lane[index], limit);
      }
    }

    return frontier.sort((a, b) => a - b);
  }

  function enumerateSixNumberCombinations(numbers, visit) {
    for (let a = 0; a <= numbers.length - 6; a += 1) {
      for (let b = a + 1; b <= numbers.length - 5; b += 1) {
        for (let c = b + 1; c <= numbers.length - 4; c += 1) {
          for (let d = c + 1; d <= numbers.length - 3; d += 1) {
            for (let e = d + 1; e <= numbers.length - 2; e += 1) {
              for (let f = e + 1; f <= numbers.length - 1; f += 1) {
                visit([numbers[a], numbers[b], numbers[c], numbers[d], numbers[e], numbers[f]]);
              }
            }
          }
        }
      }
    }
  }

  function compareCandidateQuality(a, b) {
    return (
      Number(a?.meta?.practicalScore ?? 0) - Number(b?.meta?.practicalScore ?? 0) ||
      Number(a?.meta?.score ?? 0) - Number(b?.meta?.score ?? 0)
    );
  }

  function countBits(value) {
    let bits = value;
    let count = 0;
    while (bits) {
      bits &= bits - 1;
      count += 1;
    }
    return count;
  }

  function quickCombinationRankScore(numbers, scores, stats) {
    let sum = 0;
    let odd = 0;
    let low = 0;
    let sectorMask = 0;
    let tailMask = 0;
    let consecutive = 0;
    let repeatPrevious = 0;
    let numberScore = 0;

    for (let index = 0; index < 6; index += 1) {
      const number = numbers[index];
      sum += number;
      odd += number % 2;
      low += number <= 22 ? 1 : 0;
      sectorMask |= 1 << Math.min(4, Math.floor((number - 1) / 10));
      tailMask |= 1 << (number % 10);
      consecutive += index > 0 && number === numbers[index - 1] + 1 ? 1 : 0;
      repeatPrevious += stats.latestNumbers.has(number) ? 1 : 0;
      numberScore += scores[number].score;
    }

    const sumBand = Math.floor(sum / 10) * 10;
    const spreadBand = Math.floor((numbers[5] - numbers[0]) / 5) * 5;
    const sectorCoverage = countBits(sectorMask);
    const tailDiversity = countBits(tailMask);
    const consecutiveBand = Math.min(3, consecutive);
    const repeatBand = Math.min(4, repeatPrevious);
    const model = stats.patternModel;
    const distributionFit =
      patternFit(model, "sumBand", sumBand) * 0.18 +
      patternFit(model, "odd", odd) * 0.12 +
      patternFit(model, "low", low) * 0.12 +
      patternFit(model, "sectorCoverage", sectorCoverage) * 0.15 +
      patternFit(model, "tailDiversity", tailDiversity) * 0.13 +
      patternFit(model, "spreadBand", spreadBand) * 0.15 +
      patternFit(model, "repeatPrevious", repeatBand) * 0.1 +
      patternFit(model, "consecutive", consecutiveBand) * 0.05;
    const historicalFit = recallProfile?.winningShape
      ? recallProfileFit("sumBand", sumBand) * 0.18 +
        recallProfileFit("odd", odd) * 0.12 +
        recallProfileFit("low", low) * 0.12 +
        recallProfileFit("sectorCoverage", sectorCoverage) * 0.15 +
        recallProfileFit("tailDiversity", tailDiversity) * 0.13 +
        recallProfileFit("spreadBand", spreadBand) * 0.15 +
        recallProfileFit("repeatPrevious", repeatBand) * 0.1 +
        recallProfileFit("consecutive", consecutiveBand) * 0.05
      : distributionFit;

    return Math.round(clamp(distributionFit * 0.52 + historicalFit * 0.38 + (numberScore / 6) * 0.1) * 1000) / 10;
  }

  function pushCandidateHeap(heap, candidate) {
    heap.push(candidate);
    let index = heap.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (compareCandidateQuality(heap[parent], heap[index]) <= 0) break;
      [heap[parent], heap[index]] = [heap[index], heap[parent]];
      index = parent;
    }
  }

  function replaceCandidateHeapRoot(heap, candidate) {
    heap[0] = candidate;
    let index = 0;
    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      let smallest = index;
      if (left < heap.length && compareCandidateQuality(heap[left], heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < heap.length && compareCandidateQuality(heap[right], heap[smallest]) < 0) {
        smallest = right;
      }
      if (smallest === index) break;
      [heap[index], heap[smallest]] = [heap[smallest], heap[index]];
      index = smallest;
    }
  }

  function selectTopCandidates(candidates, limit) {
    if (candidates.length <= limit) return candidates.slice();
    const heap = [];
    for (const candidate of candidates) {
      if (heap.length < limit) {
        pushCandidateHeap(heap, candidate);
      } else if (compareCandidateQuality(candidate, heap[0]) > 0) {
        replaceCandidateHeapRoot(heap, candidate);
      }
    }
    return heap.sort((a, b) => compareCandidateQuality(b, a));
  }

  function buildDeterministicCandidatePool(stats, scores, saju, learningProfile, poolBudget) {
    const frontier = buildDeterministicNumberFrontier(scores, stats, poolBudget);
    const scannedCandidateCount = combinationCount(frontier.length, 6);
    const preRankedCandidates = [];
    const retainLimit = Math.min(poolBudget.budget, scannedCandidateCount);
    const rankingRetentionLimit = Math.min(retainLimit, 6000);
    const needsBoundedHeap = scannedCandidateCount > rankingRetentionLimit;

    enumerateSixNumberCombinations(frontier, (numbers) => {
      const candidate = {
        numbers,
        meta: {
          practicalScore: quickCombinationRankScore(numbers, scores, stats),
          score: 0,
        },
      };
      if (!needsBoundedHeap) {
        preRankedCandidates.push(candidate);
      } else if (preRankedCandidates.length < rankingRetentionLimit) {
        pushCandidateHeap(preRankedCandidates, candidate);
      } else if (compareCandidateQuality(candidate, preRankedCandidates[0]) > 0) {
        replaceCandidateHeapRoot(preRankedCandidates, candidate);
      }
    });

    const retainedCandidates = preRankedCandidates.map((candidate) => ({
      numbers: candidate.numbers,
      meta: scoreCombination(candidate.numbers, scores, stats, saju, learningProfile),
    }));

    const candidateMap = new Map(
      retainedCandidates.map((candidate) => [candidate.numbers.join("-"), candidate]),
    );

    const ranked = [...candidateMap.values()]
      .map((candidate) => enrichLottoCandidate(candidate, stats))
      .sort((a, b) => b.meta.score - a.meta.score)
      .slice(0, Math.min(poolBudget.budget, candidateMap.size));

    return {
      ranked,
      scannedCandidateCount,
      frontierNumbers: frontier,
      frontierNumberCount: frontier.length,
      frontierCombinationCount: scannedCandidateCount,
      rankedCandidateCount: ranked.length,
    };
  }

  function tagCandidateBuckets(numbers, meta, stats) {
    const buckets = new Set();
    const longTermAverage =
      stats.frequency.slice(1).reduce((sum, value) => sum + value, 0) / 45 || 0;
    const recentAverage =
      stats.recentFrequency.slice(1).reduce((sum, value) => sum + value, 0) / 45 || 0;
    const longTermScore =
      numbers.reduce((sum, number) => sum + (stats.frequency[number] ?? 0), 0) / 6;
    const recentScore =
      numbers.reduce((sum, number) => sum + (stats.recentFrequency[number] ?? 0), 0) / 6;
    const coldCount = numbers.filter((number) => {
      const lastSeen = stats.lastSeen[number] ?? 0;
      return lastSeen ? stats.latestDraw - lastSeen >= 30 : true;
    }).length;

    if (meta.score >= 82 || meta.bucketStart >= 80) buckets.add("distributionCore");
    if (recentScore >= recentAverage * 1.08 || (meta.repeatLatest >= 1 && meta.repeatLatest <= 2)) {
      buckets.add("recentFlow");
    }
    if (longTermScore >= longTermAverage * 1.08) buckets.add("longTermFrequency");
    if (coldCount >= 1 && coldCount <= 3) buckets.add("coldRecovery");
    if (recentScore >= recentAverage * 1.2) buckets.add("hotContinuation");
    if (meta.favoredCount >= 2) buckets.add("sajuWeighted");
    if (meta.sectorCoverage >= 5 && meta.tailDiversity >= 4) buckets.add("lowOverlapDiversity");
    if (
      meta.sum < 100 ||
      meta.sum > 180 ||
      meta.odd <= 1 ||
      meta.odd >= 5 ||
      meta.low <= 1 ||
      meta.low >= 5 ||
      meta.consecutive >= 2 ||
      meta.maxGroupSize >= 4
    ) {
      buckets.add("weirdButPossible");
    }

    if (!buckets.size) buckets.add("distributionCore");
    return [...buckets];
  }

  const bucketReasonLabels = {
    distributionCore: "과거 당첨분포 중심부에 가까운 조합입니다.",
    recentFlow: "최근 흐름 버킷에도 포함된 후보입니다.",
    longTermFrequency: "장기 빈도 흐름과 함께 비교한 후보입니다.",
    coldRecovery: "오랫동안 쉬었던 번호가 일부 섞인 후보입니다.",
    hotContinuation: "최근 자주 보였던 번호 흐름이 일부 반영된 후보입니다.",
    sajuWeighted: "사주 오행 보정 숫자가 일부 반영되었습니다.",
    lowOverlapDiversity: "다른 추천 세트와 번호 중복을 줄이기 좋은 후보입니다.",
    weirdButPossible: "일반적이지 않지만 과거에도 가능한 패턴으로 남긴 후보입니다.",
  };

  const bucketShortLabels = {
    distributionCore: "분포 중심",
    recentFlow: "최근 흐름",
    longTermFrequency: "장기 빈도",
    coldRecovery: "미출현 보완",
    hotContinuation: "최근 빈도",
    sajuWeighted: "사주 보정",
    lowOverlapDiversity: "낮은 중복",
    weirdButPossible: "외곽 패턴",
  };

  function bucketReasonShortLabel(bucket) {
    return bucketShortLabels[bucket] ?? bucket;
  }

  function enrichLottoCandidate(candidate, stats) {
    const sourceBuckets = tagCandidateBuckets(candidate.numbers, candidate.meta, stats);
    return {
      ...candidate,
      sourceBuckets,
      reasons: sourceBuckets.slice(0, 3).map((bucket) => bucketReasonLabels[bucket]),
    };
  }

  function selectedOverlapPenalty(candidate, selected) {
    if (!selected.length) return 0;
    const maxOverlap = Math.max(...selected.map((item) => overlap(item.numbers, candidate.numbers)));
    return maxOverlap / 6;
  }

  function portfolioQualityScore(candidate) {
    return (
      Number(candidate?.meta?.practicalScore ?? 0) * 0.72 +
      Number(candidate?.meta?.recallProfileScore ?? candidate?.meta?.score ?? 0) * 0.16 +
      Number(candidate?.meta?.distributionScore ?? candidate?.meta?.score ?? 0) * 0.12
    );
  }

  function candidatePairKeys(numbers) {
    const keys = [];
    for (let left = 0; left < numbers.length - 1; left += 1) {
      for (let right = left + 1; right < numbers.length; right += 1) {
        keys.push(`${numbers[left]}-${numbers[right]}`);
      }
    }
    return keys;
  }

  function candidateSubsetKeys(numbers, size) {
    const keys = [];
    const visit = (start, picked) => {
      if (picked.length === size) {
        keys.push(picked.join("-"));
        return;
      }
      for (let index = start; index <= numbers.length - (size - picked.length); index += 1) {
        picked.push(numbers[index]);
        visit(index + 1, picked);
        picked.pop();
      }
    };
    visit(0, []);
    return keys;
  }

  function finalPortfolioGeometry(items) {
    const tickets = items ?? [];
    const triples = new Set();
    const quadruples = new Set();
    const uniqueNumbers = new Set();
    let maxPairOverlap = 0;

    tickets.forEach((item, left) => {
      item.numbers.forEach((number) => uniqueNumbers.add(number));
      candidateSubsetKeys(item.numbers, 3).forEach((key) => triples.add(key));
      candidateSubsetKeys(item.numbers, 4).forEach((key) => quadruples.add(key));
      for (let right = left + 1; right < tickets.length; right += 1) {
        maxPairOverlap = Math.max(maxPairOverlap, overlap(item.numbers, tickets[right].numbers));
      }
    });

    const isFiveTicketDisjoint = tickets.length === 5 && uniqueNumbers.size === 30;
    return {
      uniqueNumbers: uniqueNumbers.size,
      uniqueTriples: triples.size,
      maxTriples: tickets.length * 20,
      uniqueQuadruples: quadruples.size,
      maxQuadruples: tickets.length * 15,
      maxPairOverlap,
      coverageStrategy: isFiveTicketDisjoint ? "disjoint-five" : "diversified",
      threePlusCoverageRate: isFiveTicketDisjoint
        ? FIVE_TICKET_DISJOINT_THREE_PLUS_RATE
        : null,
      fourPlusCoverageRate: isFiveTicketDisjoint
        ? FIVE_TICKET_DISJOINT_FOUR_PLUS_RATE
        : null,
    };
  }

  function buildPortfolioUsage(selected) {
    const numberUsage = Array(46).fill(0);
    const pairUsage = new Map();
    for (const item of selected) {
      for (const number of item.numbers) numberUsage[number] += 1;
      for (const key of candidatePairKeys(item.numbers)) {
        pairUsage.set(key, (pairUsage.get(key) ?? 0) + 1);
      }
    }
    return { numberUsage, pairUsage };
  }

  function portfolioNoveltyScore(candidate, selected, usage) {
    if (!selected.length) {
      return { score: 1, maxOverlap: 0, overusedNumbers: 0 };
    }

    const overlaps = selected.map((item) => overlap(item.numbers, candidate.numbers));
    const maxOverlap = Math.max(...overlaps);
    const numberNovelty =
      candidate.numbers.reduce((sum, number) => {
        const used = usage.numberUsage[number];
        return sum + (used === 0 ? 1 : used === 1 ? 0.3 : 0);
      }, 0) / 6;
    const pairKeys = candidatePairKeys(candidate.numbers);
    const freshPairs = pairKeys.filter((key) => !usage.pairUsage.has(key)).length / pairKeys.length;
    const overlapFit = clamp(1 - maxOverlap / 4, 0, 1);
    const overusedNumbers = candidate.numbers.filter((number) => usage.numberUsage[number] >= 2).length;

    return {
      score: numberNovelty * 0.5 + freshPairs * 0.32 + overlapFit * 0.18,
      maxOverlap,
      overusedNumbers,
    };
  }

  function bucketDiversityScore(candidate, selected) {
    if (!selected.length) return 1;
    const used = new Set(selected.flatMap((item) => item.sourceBuckets ?? []));
    const fresh = (candidate.sourceBuckets ?? []).filter((bucket) => !used.has(bucket)).length;
    return clamp(fresh / Math.max(1, candidate.sourceBuckets?.length ?? 1), 0.25, 1);
  }

  function numberBandDiversityScore(candidate) {
    return (clamp(candidate.meta.sectorCoverage / 5) + clamp(candidate.meta.tailDiversity / 5)) / 2;
  }

  function attachFinalReasons(candidate, selected) {
    const reasons = [...(candidate.reasons ?? [])];
    const maxOverlap = selected.length
      ? Math.max(...selected.map((item) => overlap(item.numbers, candidate.numbers)))
      : 0;
    if (maxOverlap <= 2) {
      reasons.unshift("다른 추천 세트와 번호 중복이 낮습니다.");
    }
    if ((candidate.sourceBuckets ?? []).includes("recentFlow") && (candidate.sourceBuckets ?? []).includes("longTermFrequency")) {
      reasons.push("최근 흐름과 장기 빈도 버킷에 함께 포함된 후보입니다.");
    }

    return {
      ...candidate,
      reasons: [...new Set(reasons)].slice(0, 3),
    };
  }

  function selectFinalRecommendations(corePool, options = {}) {
    const target = clamp(Number(options.target) || 5, 1, 10);
    const candidates = corePool.slice(0, Math.max(3000, target * 600));
    const selected = [];
    const qualityValues = candidates.map((candidate) => portfolioQualityScore(candidate));
    const qualityHigh = Math.max(...qualityValues, 1);
    const qualityLow = Math.min(...qualityValues, qualityHigh);
    const qualitySpread = Math.max(0.1, qualityHigh - qualityLow);

    while (selected.length < target && candidates.length) {
      let bestIndex = 0;
      let bestScore = -Infinity;
      const usage = buildPortfolioUsage(selected);
      const strictPass = selected.length > 0 && candidates.some((candidate) => {
        const novelty = portfolioNoveltyScore(candidate, selected, usage);
        return novelty.maxOverlap <= 2 && novelty.overusedNumbers === 0;
      });

      for (let index = 0; index < candidates.length; index += 1) {
        const candidate = candidates[index];
        const novelty = portfolioNoveltyScore(candidate, selected, usage);
        if (strictPass && (novelty.maxOverlap > 2 || novelty.overusedNumbers > 0)) continue;
        if (!strictPass && novelty.maxOverlap >= 4) continue;

        const qualityFit = clamp(
          (portfolioQualityScore(candidate) - qualityLow) / qualitySpread,
        );
        const bucketFit = bucketDiversityScore(candidate, selected);
        const bandFit = numberBandDiversityScore(candidate);
        const finalPickScore =
          qualityFit * 0.54 +
          novelty.score * 0.34 +
          bucketFit * 0.07 +
          bandFit * 0.05 -
          novelty.overusedNumbers * 0.18;

        if (finalPickScore > bestScore) {
          bestScore = finalPickScore;
          bestIndex = index;
        }
      }

      const [picked] = candidates.splice(bestIndex, 1);
      selected.push(attachFinalReasons(picked, selected));
    }

    return selected;
  }

  function stableCoverageHash(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function coverageSeed() {
    return [
      Number(dataset?.latestDraw ?? 0) + 1,
      "statistics-only-v1",
      recentWindow?.value ?? "all",
    ].join("|");
  }

  function deterministicPortfolioRandom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildIndependentPortfolioCandidate(anchor, stats, scores, saju, learningProfile) {
    if (!anchor) return null;
    const nextDraw = Number(stats?.latestDraw ?? dataset?.latestDraw ?? 0) + 1;
    const random = deterministicPortfolioRandom(nextDraw * 7919);
    const anchorKey = anchor.numbers.join("-");

    for (let attempt = 0; attempt < 2000; attempt += 1) {
      const numbers = [];
      while (numbers.length < 6) {
        const number = Math.floor(random() * 45) + 1;
        if (!numbers.includes(number)) numbers.push(number);
      }
      numbers.sort((a, b) => a - b);
      if (numbers.join("-") === anchorKey || overlap(anchor.numbers, numbers) > 3) continue;
      return enrichLottoCandidate({
        numbers,
        meta: scoreCombination(numbers, scores, stats, saju, learningProfile),
      }, stats);
    }

    return null;
  }

  function buildIndependentBaselineRecommendations(stats, scores, saju, learningProfile, target) {
    const nextDraw = Number(stats?.latestDraw ?? dataset?.latestDraw ?? 0) + 1;
    const seed = nextDraw * 7919;
    const random = deterministicPortfolioRandom(seed);
    const selected = [];
    const seen = new Set();
    let attempts = 0;

    while (selected.length < target && attempts < 10000) {
      attempts += 1;
      const numbers = [];
      while (numbers.length < 6) {
        const number = Math.floor(random() * 45) + 1;
        if (!numbers.includes(number)) numbers.push(number);
      }
      numbers.sort((left, right) => left - right);
      const key = numbers.join("-");
      if (seen.has(key)) continue;
      if (selected.some((item) => overlap(item.numbers, numbers) > 2)) continue;

      const candidate = enrichLottoCandidate({
        numbers,
        meta: scoreCombination(numbers, scores, stats, saju, learningProfile),
      }, stats);
      candidate.reasons = [
        "다섯 장이 서로 다른 3개·4개 묶음을 최대한 많이 담도록 배치했습니다.",
        "다른 추천 장과 같은 번호 3개 이상이 겹치지 않습니다.",
      ];
      selected.push(attachFinalReasons(candidate, selected));
      seen.add(key);
    }

    return selected.slice(0, target);
  }

  function buildCoverageWheelRecommendations(
    anchor,
    stats,
    scores,
    saju,
    learningProfile,
    target,
  ) {
    if (target <= 1 || !anchor) return anchor ? [attachFinalReasons(anchor, [])] : [];
    const anchorNumbers = new Set(anchor.numbers);
    const available = Array.from({ length: 45 }, (_, index) => index + 1)
      .filter((number) => !anchorNumbers.has(number));
    const needed = Math.min(target - 1, Math.floor(available.length / 6));
    const seed = coverageSeed();
    let best = null;
    let bestScore = -Infinity;

    for (let salt = 0; salt < 256; salt += 1) {
      const ordered = available.slice().sort((left, right) => {
        const leftHash = stableCoverageHash(`${seed}|${salt}|${left}`);
        const rightHash = stableCoverageHash(`${seed}|${salt}|${right}`);
        return leftHash - rightHash || left - right;
      });
      const portfolio = [];
      let qualityTotal = 0;

      for (let index = 0; index < needed; index += 1) {
        const numbers = ordered.slice(index * 6, index * 6 + 6).sort((a, b) => a - b);
        const candidate = enrichLottoCandidate({
          numbers,
          meta: scoreCombination(numbers, scores, stats, saju, learningProfile),
        }, stats);
        portfolio.push(candidate);
        qualityTotal += portfolioQualityScore(candidate);
      }

      const qualityAverage = qualityTotal / Math.max(1, portfolio.length);
      const shapeFloor = Math.min(...portfolio.map((item) => item.meta.distributionScore));
      const candidateScore = qualityAverage * 0.78 + shapeFloor * 0.22;
      if (candidateScore > bestScore) {
        bestScore = candidateScore;
        best = portfolio;
      }
    }

    const selected = [attachFinalReasons(anchor, [])];
    for (const candidate of best ?? []) {
      selected.push(attachFinalReasons(candidate, selected));
    }
    return selected.slice(0, target);
  }

  function selectRecommendationPortfolio(corePool, stats, scores, saju, learningProfile, target) {
    const modelSelection = selectFinalRecommendations(corePool, { target });
    if (target <= 1 || !modelSelection.length) {
      return modelSelection;
    }

    if (target === 5) {
      const coverageSelection = buildCoverageWheelRecommendations(
        modelSelection[0],
        stats,
        scores,
        saju,
        learningProfile,
        target,
      );
      if (coverageSelection.length === target && finalPortfolioGeometry(coverageSelection).uniqueNumbers === 30) {
        return coverageSelection;
      }
    }

    if (finalPortfolioModelIsValidated()) return modelSelection;

    const baselineSelection = buildIndependentBaselineRecommendations(
      stats,
      scores,
      saju,
      learningProfile,
      target,
    );
    return baselineSelection.length === target ? baselineSelection : modelSelection;
  }

  function nextLottoTarget(latest, now = new Date()) {
    const week = 7 * 86400000;
    const latestCutoff = Date.parse(latest.date + "T20:00:00+09:00");
    const weeks = Math.max(1, Math.floor((now.getTime() - latestCutoff) / week) + 1);
    const day = Date.parse(latest.date + "T00:00:00Z") + weeks * week;
    return { round: latest.draw + weeks, date: new Date(day).toISOString().slice(0, 10) };
  }

  const numberBlends = Array.from({ length: 46 }, (_, n) => n ? numberElementBlend(n) : null);
  const natalFits = new WeakMap();

  function elementFit(weights) {
    return normalizeMap(numberBlends.map((blend) => blend &&
      elementKeys.reduce((sum, key) => sum + blend[key] * weights[key], 0)));
  }

  function buildReferenceChart({ date, hour, gender }) {
    // Reference births in 1962–1981 use the Korean civil clock without solar correction.
    const birth = { ...parseIsoDateParts(date), hour, minute: 0, gender, unknownHour: false,
      selectedBranch: branchForClock(hour, 0), correction: { exact: true } };
    return buildSajuProfile("balance", birth);
  }

  function topTwoDrawContext(sourceDraws, windowSize, drawDate) {
    const parts = { ...parseIsoDateParts(drawDate), hour: 20, minute: 35 };
    const target = { date: drawDate, year: pillarForDateParts("year", parts),
      month: pillarForDateParts("month", parts), day: pillarForDateParts("day", parts) };
    const flow = Object.fromEntries(elementKeys.map((key) => [key, 0]));
    for (const pillar of [target.year, target.month, target.day]) flowBoost(flow, pillar, 1);
    // A top-two ticket is a subset of the six main balls plus the bonus.
    // Count all seven alike, and never use the target result in its own selection.
    const prior = sourceDraws.filter((draw) => draw.date < drawDate);
    const history = windowSize === "all" ? prior : prior.slice(-windowSize);
    const midpoint = Math.floor(history.length / 2);
    const newerSize = history.length - midpoint;
    const hits = Array(46).fill(0);
    const olderHits = Array(46).fill(0);
    history.forEach((draw, index) => {
      for (const n of [...draw.numbers, draw.bonus]) {
        hits[n] += 1;
        if (index < midpoint) olderHits[n] += 1;
      }
    });
    const trend = hits.map((total, n) => midpoint
      ? (total - olderHits[n]) / newerSize - olderHits[n] / midpoint
      : 0);
    const frequencyFit = normalizeMap(hits);
    const trendFit = normalizeMap(trend);
    return { target, at: new Date(drawDate + "T20:35:00+09:00"), flow, flowFits: new Map(),
      windowSize, hits, trend, stat: frequencyFit.map((fit, n) => (fit + trendFit[n]) / 2),
      history: { count: history.length, firstRound: history[0]?.draw, lastRound: history.at(-1)?.draw } };
  }

  function drawFlowFit(context, pillar) {
    const key = pillar ? pillar.stemElement + "/" + pillar.branchElement : "";
    if (!context.flowFits.has(key)) {
      const flow = { ...context.flow };
      flowBoost(flow, pillar, 1);
      context.flowFits.set(key, elementFit(flow));
    }
    return context.flowFits.get(key);
  }

  function chartNumberScores(chart, context) {
    if (!natalFits.has(chart)) natalFits.set(chart, elementFit(chart.usefulScores));
    const natal = natalFits.get(chart);
    const age = ageFromBirth(chart.birth, context.at);
    const luck = chart.majorLuck;
    const cycle = luck.provisional ? null : luck.cycles.find((item) => item.startAge <= age && age < item.endAge) ?? null;
    const draw = drawFlowFit(context, cycle?.pillar);
    const values = natal.map((value, n) => ((value + draw[n]) / 2 + context.stat[n]) / 2);
    return { values, natal, draw, cycle };
  }

  function buildTopTwoRecommendation(chart, sourceDraws, windowSize, count, drawDate) {
    const context = topTwoDrawContext(sourceDraws, windowSize, drawDate);
    const { values, natal, draw, cycle } = chartNumberScores(chart, context);
    const pool = window.LOTTO_TOP_TWO.candidatePool(values);
    const scores = values.map((score, n) => n ? { number: n, hits: context.hits[n], trend: context.trend[n],
      sajuScore: (natal[n] + draw[n]) / 2, statScore: context.stat[n], score } : null);
    return { ...window.LOTTO_TOP_TWO.select(scores, count, pool), scores, pool,
      target: { ...context.target, cycle }, windowSize, history: context.history };
  }

  function generateRecommendations(stats, scores, saju, learningProfile = null) {
    lottoState.generation += 1;
    const poolBudget = resolveCandidatePoolBudget();
    const poolBuild = buildDeterministicCandidatePool(
      stats,
      scores,
      saju,
      learningProfile,
      poolBudget,
    );
    const ranked = poolBuild.ranked;
    const practicalRanked = [...ranked].sort((a, b) => {
      return b.meta.practicalScore - a.meta.practicalScore || b.meta.score - a.meta.score;
    });
    const target = clamp(Number(setCount.value) || 5, 1, 10);
    const { filtered, scoreFloor, autoScoreFloor } = autoFilterCandidates(
      practicalRanked,
      target,
      learningProfile,
    );
    const corePool = buildCoreCandidatePool(practicalRanked, filtered, target);
    const selected = [];
    const auditSource = (corePool.length ? corePool : ranked).slice(0, DISPLAY_SAMPLE_K);
    const auditCandidates = auditSource.map((candidate) => ({
      n: candidate.numbers,
      s: candidate.meta.score,
      g: candidate.meta.gateScore,
      sig: candidate.meta.signalScore,
      p: candidate.meta.practicalScore,
      b: candidate.meta.band,
      bl: candidate.meta.bucketLabel,
      sb: candidate.sourceBuckets,
    }));
    const buildCandidatePoolMeta = (finalRecommendations) => ({
      ...finalPortfolioGeometry(finalRecommendations),
      universeSize: LOTTO_UNIVERSE_SIZE,
      requestedRecallCandidateCount: poolBudget.requested,
      generatedCandidateTarget: poolBudget.budget,
      generatedCandidateCount: poolBuild.frontierCombinationCount,
      rankedCandidateCount: ranked.length,
      scannedCandidateCount: poolBuild.scannedCandidateCount,
      frontierNumbers: poolBuild.frontierNumbers,
      frontierNumberCount: poolBuild.frontierNumberCount,
      frontierCombinationCount: poolBuild.frontierCombinationCount,
      recallCandidateCount: poolBuild.frontierCombinationCount,
      coreCandidateCount: corePool.length,
      coreK: corePool.length,
      finalRecommendationCount: finalRecommendations.length,
      rankingMode: "deterministic-frontier-top-k",
      selectedPoolMode: poolBudget.mode,
      selectedPoolLabel: poolBudget.label,
      cappedForBrowser: poolBudget.capped,
      exactInclusionRateForRequested: getExactInclusionRate(poolBudget.requested),
      exactInclusionRateForGenerated: getExactInclusionRate(poolBuild.frontierCombinationCount),
      exactInclusionRateForCore: getExactInclusionRate(corePool.length),
      walkForwardFrontierExactRate: Number(
        recallProfile?.walkForwardPolicy?.practicalRecommendation?.exactRate,
      ),
      walkForwardFrontierRandomRate: Number(
        recallProfile?.walkForwardPolicy?.practicalRecommendation?.randomExpectedRate,
      ),
      walkForwardValidatedDraws: Number(recallProfile?.walkForwardPolicy?.evaluatedDraws ?? 0),
    });
    const buildRecallMetrics = (meta) => ({
      exactInclusionRate: meta.exactInclusionRateForGenerated,
      coreExactInclusionRate: meta.exactInclusionRateForCore,
      requestedExactInclusionRate: meta.exactInclusionRateForRequested,
      randomExpectedLabel: `${formatPercent(meta.exactInclusionRateForGenerated)} 이론적 후보망 포함률`,
    });

    if (topOnly.checked) {
      const finalRecommendations = selectRecommendationPortfolio(
        corePool,
        stats,
        scores,
        saju,
        learningProfile,
        target,
      );
      const candidatePoolMeta = buildCandidatePoolMeta(finalRecommendations);
      return {
        type: "lotto",
        generatedAt: new Date().toISOString(),
        items: finalRecommendations,
        selectedCount: finalRecommendations.length,
        candidateCount: ranked.length,
        filteredCount: corePool.length,
        candidatePoolMeta,
        recallMetrics: buildRecallMetrics(candidatePoolMeta),
        practicalBandCount: ranked.filter(
          (candidate) => candidate.meta.score >= 80 && candidate.meta.score < 90,
        ).length,
        highScoreCount: ranked.filter((candidate) => candidate.meta.score >= 90).length,
        scoreFloor,
        autoScoreFloor,
        learningProfile,
        auditCandidates,
        pool: corePool,
        displayMode: "best",
      };
    }

    selected.push(...selectRecommendationPortfolio(
      corePool,
      stats,
      scores,
      saju,
      learningProfile,
      target,
    ));
    const candidatePoolMeta = buildCandidatePoolMeta(selected);

    return {
      type: "lotto",
      generatedAt: new Date().toISOString(),
      items: selected,
      selectedCount: selected.length,
      candidateCount: ranked.length,
      filteredCount: corePool.length,
      candidatePoolMeta,
      recallMetrics: buildRecallMetrics(candidatePoolMeta),
      practicalBandCount: ranked.filter(
        (candidate) => candidate.meta.score >= 80 && candidate.meta.score < 90,
      ).length,
      highScoreCount: ranked.filter((candidate) => candidate.meta.score >= 90).length,
      scoreFloor,
      autoScoreFloor,
      learningProfile,
      auditCandidates,
      pool: corePool,
      displayMode: "best",
    };
  }

  function buildPensionHistoricalStats() {
    const cacheKey = `historical-stats-${pensionDataset.latestRound ?? 0}-${pensionDraws.length}`;
    if (pensionState.cache.has(cacheKey)) return pensionState.cache.get(cacheKey);

    const groups = Array(6).fill(0);
    const positions = Array.from({ length: 6 }, () => Array(10).fill(0));
    const tailDigits = Array(10).fill(0);
    const weightedGroups = Array(6).fill(0);
    const weightedPositions = Array.from({ length: 6 }, () => Array(10).fill(0));
    const weightedTailDigits = Array(10).fill(0);
    const sumValues = [];
    const uniqueValues = [];
    const maxRepeatValues = [];
    let weightedSum = 0;
    let totalPrizeWeight = 0;

    for (const rawDraw of pensionDraws) {
      const draw = normalizePensionDraw(rawDraw);
      if (!Array.isArray(draw.digits) || draw.digits.length !== 6) continue;
      const prizeWeight = pensionPrizeWeight(rawDraw);
      if (draw.group >= 1 && draw.group <= 5) {
        groups[draw.group] += 1;
        weightedGroups[draw.group] += prizeWeight;
      }
      draw.digits.forEach((digit, index) => {
        if (digit >= 0 && digit <= 9) {
          positions[index][digit] += 1;
          weightedPositions[index][digit] += prizeWeight;
        }
      });
      const sum = draw.digits.reduce((total, digit) => total + digit, 0);
      const counts = Object.values(
        draw.digits.reduce((bucket, digit) => {
          bucket[digit] = (bucket[digit] ?? 0) + 1;
          return bucket;
        }, {}),
      );
      const unique = new Set(draw.digits).size;
      sumValues.push(sum);
      uniqueValues.push(unique);
      maxRepeatValues.push(Math.max(...counts));
      tailDigits[draw.digits.at(-1)] += 1;
      weightedTailDigits[draw.digits.at(-1)] += prizeWeight;
      weightedSum += sum * prizeWeight;
      totalPrizeWeight += prizeWeight;
    }

    const buildRecentWindow = (size) => {
      const recentDraws = pensionDraws.slice(-size);
      const windowGroups = Array(6).fill(0);
      const windowPositions = Array.from({ length: 6 }, () => Array(10).fill(0));
      const windowTailDigits = Array(10).fill(0);
      let count = 0;

      for (const rawDraw of recentDraws) {
        const draw = normalizePensionDraw(rawDraw);
        if (!Array.isArray(draw.digits) || draw.digits.length !== 6) continue;
        count += 1;
        if (draw.group >= 1 && draw.group <= 5) {
          windowGroups[draw.group] += 1;
        }
        draw.digits.forEach((digit, index) => {
          if (digit >= 0 && digit <= 9) windowPositions[index][digit] += 1;
        });
        windowTailDigits[draw.digits.at(-1)] += 1;
      }

      return {
        count,
        groups: windowGroups,
        positions: windowPositions,
        tailDigits: windowTailDigits,
        maxGroupCount: Math.max(...windowGroups, 1),
        maxPositionCounts: windowPositions.map((items) => Math.max(...items, 1)),
        maxTailCount: Math.max(...windowTailDigits, 1),
      };
    };

    const sortedSums = [...sumValues].sort((a, b) => a - b);
    const sumMean = sumValues.length
      ? sumValues.reduce((total, value) => total + value, 0) / sumValues.length
      : 27;
    const sumStd = sumValues.length
      ? Math.sqrt(sumValues.reduce((total, value) => total + (value - sumMean) ** 2, 0) / sumValues.length)
      : 6;
    const quantile = (values, rate, fallback) => {
      if (!values.length) return fallback;
      return values[Math.floor((values.length - 1) * rate)];
    };

    const result = {
      count: pensionDraws.length,
      latestRound: pensionDataset.latestRound ?? latestPension?.round ?? 0,
      latestDate: pensionDataset.latestDate ?? latestPension?.date ?? "",
      groups,
      positions,
      tailDigits,
      weightedGroups,
      weightedPositions,
      weightedTailDigits,
      maxGroupCount: Math.max(...groups, 1),
      maxWeightedGroupCount: Math.max(...weightedGroups, 1),
      maxPositionCounts: positions.map((items) => Math.max(...items, 1)),
      maxWeightedPositionCounts: weightedPositions.map((items) => Math.max(...items, 1)),
      maxTailCount: Math.max(...tailDigits, 1),
      maxWeightedTailCount: Math.max(...weightedTailDigits, 1),
      sumMean,
      sumStd,
      weightedSumMean: totalPrizeWeight ? weightedSum / totalPrizeWeight : sumMean,
      recentWindows: {
        4: buildRecentWindow(4),
        8: buildRecentWindow(8),
        12: buildRecentWindow(12),
        52: buildRecentWindow(52),
      },
      sumQ25: quantile(sortedSums, 0.25, 18),
      sumQ75: quantile(sortedSums, 0.75, 36),
      commonUnique:
        uniqueValues.length
          ? Math.round(uniqueValues.reduce((sum, value) => sum + value, 0) / uniqueValues.length)
          : 5,
      commonMaxRepeat:
        maxRepeatValues.length
          ? Math.round(maxRepeatValues.reduce((sum, value) => sum + value, 0) / maxRepeatValues.length)
          : 2,
    };

    pensionState.cache.set(cacheKey, result);
    return result;
  }

  function derivePensionLuckyDigits(birthText) {
    const normalized = normalizeBirthDateText(birthText);
    const parsed = parseIsoDateParts(normalized);
    const source = parsed
      ? `${parsed.year}${String(parsed.month).padStart(2, "0")}${String(parsed.day).padStart(2, "0")}`
      : dateToIso(new Date()).replace(/\D/g, "");
    const digits = source.split("").map(Number).filter(Number.isFinite);
    const picks = new Set();
    const sum = digits.reduce((total, digit) => total + digit, 0);
    picks.add(sum % 10);
    picks.add((sum + digits[0] + 3) % 10);
    picks.add((sum + digits.at(-1) + 7) % 10);

    for (const digit of digits) {
      if (picks.size >= 5) break;
      picks.add((digit + sum) % 10);
    }

    return [...picks].slice(0, 5);
  }

  function pensionPrizeWeight(draw) {
    const prizes = draw?.prizes ?? {};
    const firstPrize = Number(prizes["1"]?.prize ?? 0);
    const secondPrize = Number(prizes["2"]?.prize ?? 0);
    const bonusPrize = Number(prizes.bonus?.prize ?? 0);
    const firstWinners = Number(prizes["1"]?.winners ?? 0);
    const amount = firstPrize + secondPrize * 0.5 + bonusPrize * 0.25;
    const amountWeight = amount > 0 ? Math.log10(amount + 10) : 1;
    const scarcityWeight = firstWinners > 0 ? 1 + 1 / Math.sqrt(firstWinners) : 1;
    return Math.max(1, amountWeight) * scarcityWeight;
  }

  const pensionModeLabels = {
    diversified: "5장 분산형",
    set: "세트형 · 당첨금 집중",
    mixed: "혼합형",
  };

  function normalizePensionDigits(value) {
    if (Array.isArray(value)) {
      const digits = value.map(Number);
      return digits.length === 6 && digits.every((digit) => digit >= 0 && digit <= 9)
        ? digits
        : [];
    }

    const text = String(value ?? "").replace(/\D/g, "").padStart(6, "0").slice(-6);
    const digits = text.split("").map(Number);
    return digits.length === 6 && digits.every((digit) => digit >= 0 && digit <= 9)
      ? digits
      : [];
  }

  function normalizePensionDraw(draw) {
    const digits = normalizePensionDigits(draw?.digits?.length ? draw.digits : draw?.number ?? draw?.first?.number);
    const bonusDigits = normalizePensionDigits(
      draw?.bonusDigits?.length ? draw.bonusDigits : draw?.bonusNumber ?? draw?.bonus?.number,
    );
    const group = Number(draw?.group ?? draw?.first?.group ?? 0);

    return {
      ...draw,
      group,
      digits,
      bonusDigits,
    };
  }

  function resolvePensionMode() {
    const value = pensionMode?.value ?? "set";
    return Object.prototype.hasOwnProperty.call(pensionModeLabels, value) ? value : "set";
  }

  function pickWeightedIndex(weights, rng, fallbackSize = weights.length) {
    const safeWeights = Array.from({ length: fallbackSize }, (_, index) =>
      Math.max(0.001, Number(weights?.[index] ?? 0) + 0.35),
    );
    const total = safeWeights.reduce((sum, value) => sum + value, 0);
    let roll = rng() * total;

    for (let index = 0; index < safeWeights.length; index += 1) {
      roll -= safeWeights[index];
      if (roll <= 0) return index;
    }

    return safeWeights.length - 1;
  }

  function buildPensionDigitWeights(stats, index, luckyDigits, personalWeight) {
    const source =
      stats?.count && stats.weightedPositions?.[index]
        ? stats.weightedPositions[index]
        : Array(10).fill(1);
    const maxWeight = Math.max(...source, 1);
    const personalBoost = clamp(Number(personalWeight) / 100, 0, 0.75);
    const recent52 = stats?.recentWindows?.["52"]?.positions?.[index] ?? Array(10).fill(0);
    const recent12 = stats?.recentWindows?.["12"]?.positions?.[index] ?? Array(10).fill(0);
    const recent4 = stats?.recentWindows?.["4"]?.positions?.[index] ?? Array(10).fill(0);

    return source.map((value, digit) => {
      const historyWeight =
        (Number(value) + 1) ** 0.95 +
        (Number(recent52[digit] ?? 0) + 1) ** 1.14 * 0.82 +
        (Number(recent12[digit] ?? 0) + 1) ** 1.18 * 0.62 +
        (Number(recent4[digit] ?? 0) + 1) ** 1.22 * 0.38;
      const luckyWeight = luckyDigits.includes(digit) ? maxWeight * personalBoost * 0.42 : 0;
      return historyWeight + luckyWeight;
    });
  }

  function buildPensionGroupWeights(stats, luckyDigits, personalWeight) {
    const source = stats?.count ? stats.weightedGroups : Array(6).fill(1);
    const maxWeight = Math.max(...source.slice(1), 1);
    const personalBoost = clamp(Number(personalWeight) / 100, 0, 0.75);
    const recent52 = stats?.recentWindows?.["52"]?.groups ?? Array(6).fill(0);
    const recent12 = stats?.recentWindows?.["12"]?.groups ?? Array(6).fill(0);
    const recent4 = stats?.recentWindows?.["4"]?.groups ?? Array(6).fill(0);

    return Array.from({ length: 5 }, (_, index) => {
      const group = index + 1;
      const historyWeight =
        (Number(source?.[group] ?? 1) + 1) ** 0.92 +
        (Number(recent52[group] ?? 0) + 1) ** 1.12 * 0.85 +
        (Number(recent12[group] ?? 0) + 1) ** 1.16 * 0.62 +
        (Number(recent4[group] ?? 0) + 1) ** 1.2 * 0.34;
      const luckyWeight = luckyDigits.includes(group + 4) ? maxWeight * personalBoost * 0.35 : 0;
      return historyWeight + luckyWeight;
    });
  }

  function rebalancePensionDigits(digits, stats, luckyDigits, personalWeight, rng) {
    const next = [...digits];
    const targetMean = stats?.count ? stats.weightedSumMean ?? stats.sumMean : 27;
    let sum = next.reduce((total, digit) => total + digit, 0);
    let guard = 0;

    while (Math.abs(sum - targetMean) > 9 && guard < 8) {
      const index = Math.floor(rng() * next.length);
      const weights = buildPensionDigitWeights(stats, index, luckyDigits, personalWeight);
      if (sum > targetMean) {
        weights.forEach((_, digit) => {
          weights[digit] *= digit <= next[index] ? 1.4 : 0.55;
        });
      } else {
        weights.forEach((_, digit) => {
          weights[digit] *= digit >= next[index] ? 1.4 : 0.55;
        });
      }
      next[index] = pickWeightedIndex(weights, rng, 10);
      sum = next.reduce((total, digit) => total + digit, 0);
      guard += 1;
    }

    return next;
  }

  function makePensionCandidate(rng, stats, luckyDigits, personalWeight) {
    const groupWeights = buildPensionGroupWeights(stats, luckyDigits, personalWeight);
    const group = pickWeightedIndex(groupWeights, rng, 5) + 1;
    const digits = Array.from({ length: 6 }, (_, index) => {
      return pickWeightedIndex(buildPensionDigitWeights(stats, index, luckyDigits, personalWeight), rng, 10);
    });

    return { group, digits: rebalancePensionDigits(digits, stats, luckyDigits, personalWeight, rng) };
  }

  function makeUniformPensionCandidate(rng) {
    return {
      group: Math.floor(rng() * 5) + 1,
      digits: Array.from({ length: 6 }, () => Math.floor(rng() * 10)),
    };
  }

  function makePensionCandidateByMode(rng, stats, luckyDigits, personalWeight, mode) {
    if (mode === "random") return makeUniformPensionCandidate(rng);
    if (mode === "mixed" && rng() < 0.24) return makeUniformPensionCandidate(rng);
    return makePensionCandidate(rng, stats, luckyDigits, personalWeight);
  }

  function topPensionDigitsForPosition(stats, index, luckyDigits, personalWeight, limit = 4) {
    const weights = buildPensionDigitWeights(stats, index, luckyDigits, personalWeight);
    return weights
      .map((weight, digit) => ({ digit, weight }))
      .sort((a, b) => b.weight - a.weight || a.digit - b.digit)
      .slice(0, limit)
      .map((item) => item.digit);
  }

  function addPensionFrontierCandidates(candidateMap, stats, luckyDigits, personalWeight) {
    const groupWeights = buildPensionGroupWeights(stats, luckyDigits, personalWeight);
    const groups = groupWeights
      .map((weight, index) => ({ group: index + 1, weight }))
      .sort((a, b) => b.weight - a.weight || a.group - b.group)
      .slice(0, 5)
      .map((item) => item.group);
    const digitsByPosition = Array.from({ length: 6 }, (_, index) =>
      topPensionDigitsForPosition(stats, index, luckyDigits, personalWeight, 4),
    );

    for (const group of groups) {
      for (const a of digitsByPosition[0]) {
        for (const b of digitsByPosition[1]) {
          for (const c of digitsByPosition[2]) {
            for (const d of digitsByPosition[3]) {
              for (const e of digitsByPosition[4]) {
                for (const f of digitsByPosition[5]) {
                  const candidate = { group, digits: [a, b, c, d, e, f] };
                  const key = pensionCandidateKey(candidate);
                  if (!candidateMap.has(key)) {
                    candidateMap.set(key, {
                      ...candidate,
                      meta: scorePensionCandidate(candidate, luckyDigits, personalWeight, stats),
                    });
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  function pensionCandidateKey(candidate) {
    return `${candidate.group}-${candidate.digits.join("")}`;
  }

  function pensionDigitKey(candidate) {
    return candidate.digits.join("");
  }

  function pensionSuffix(candidate, length) {
    return candidate.digits.slice(-length).join("");
  }

  function scorePensionCandidate(candidate, luckyDigits, personalWeight, stats) {
    const digits = candidate.digits;
    const sum = digits.reduce((total, digit) => total + digit, 0);
    const odd = digits.filter((digit) => digit % 2 === 1).length;
    const high = digits.filter((digit) => digit >= 5).length;
    const unique = new Set(digits).size;
    const counts = Object.values(
      digits.reduce((bucket, digit) => {
        bucket[digit] = (bucket[digit] ?? 0) + 1;
        return bucket;
      }, {}),
    );
    const maxRepeat = Math.max(...counts);
    const adjacent = digits
      .slice(1)
      .filter((digit, index) => Math.abs(digit - digits[index]) === 1).length;
    const tail = digits.slice(-3);
    const tailUnique = new Set(tail).size;
    const luckyHits = digits.filter((digit) => luckyDigits.includes(digit)).length;

    const sumCenter = stats?.count ? stats.weightedSumMean ?? stats.sumMean ?? 27 : 27;
    const sumBand = stats?.count ? Math.max(8, (stats.sumStd ?? 6) * 1.7) : 22;
    const sumFit = clamp(1 - Math.abs(sum - sumCenter) / sumBand);
    const oddFit = odd === 3 ? 1 : odd === 2 || odd === 4 ? 0.86 : 0.58;
    const highFit = high === 3 ? 1 : high === 2 || high === 4 ? 0.86 : 0.58;
    const commonUnique = stats?.count ? stats.commonUnique ?? 5 : 5;
    const commonMaxRepeat = stats?.count ? stats.commonMaxRepeat ?? 2 : 2;
    const uniqueFit = clamp(1 - Math.abs(unique - commonUnique) / 3, 0.46, 1);
    const repeatFit = clamp(1 - Math.abs(maxRepeat - commonMaxRepeat) / 3, 0.38, 1);
    const adjacentFit = adjacent <= 2 ? 1 : adjacent === 3 ? 0.72 : 0.45;
    const tailFit = tailUnique >= 2 ? 1 : 0.45;
    const personalFit = clamp(luckyHits / 3);
    const groupFit = luckyDigits.includes(candidate.group + 4) ? 0.9 : 0.78;
    const groupHistoryFit = stats?.count
      ? (
          clamp(((stats.weightedGroups?.[candidate.group] ?? stats.groups[candidate.group] ?? 0) + 1) / ((stats.maxWeightedGroupCount ?? stats.maxGroupCount ?? 1) + 1), 0.2, 1) * 0.58 +
          clamp(((stats.recentWindows?.["52"]?.groups?.[candidate.group] ?? 0) + 1) / ((stats.recentWindows?.["52"]?.maxGroupCount ?? 1) + 1), 0.2, 1) * 0.24 +
          clamp(((stats.recentWindows?.["12"]?.groups?.[candidate.group] ?? 0) + 1) / ((stats.recentWindows?.["12"]?.maxGroupCount ?? 1) + 1), 0.2, 1) * 0.18
        )
      : 0.72;
    const positionHistoryFit = stats?.count
      ? digits.reduce((total, digit, index) => {
          const longFit = clamp(((stats.weightedPositions?.[index]?.[digit] ?? stats.positions[index][digit] ?? 0) + 1) / ((stats.maxWeightedPositionCounts?.[index] ?? stats.maxPositionCounts[index] ?? 1) + 1), 0.2, 1);
          const recent52Fit = clamp(((stats.recentWindows?.["52"]?.positions?.[index]?.[digit] ?? 0) + 1) / ((stats.recentWindows?.["52"]?.maxPositionCounts?.[index] ?? 1) + 1), 0.2, 1);
          const recent12Fit = clamp(((stats.recentWindows?.["12"]?.positions?.[index]?.[digit] ?? 0) + 1) / ((stats.recentWindows?.["12"]?.maxPositionCounts?.[index] ?? 1) + 1), 0.2, 1);
          return total + longFit * 0.58 + recent52Fit * 0.24 + recent12Fit * 0.18;
        }, 0) / 6
      : 0.72;
    const tailHistoryFit = stats?.count
      ? (
          clamp(((stats.weightedTailDigits?.[digits.at(-1)] ?? stats.tailDigits[digits.at(-1)] ?? 0) + 1) / ((stats.maxWeightedTailCount ?? stats.maxTailCount ?? 1) + 1), 0.2, 1) * 0.58 +
          clamp(((stats.recentWindows?.["52"]?.tailDigits?.[digits.at(-1)] ?? 0) + 1) / ((stats.recentWindows?.["52"]?.maxTailCount ?? 1) + 1), 0.2, 1) * 0.24 +
          clamp(((stats.recentWindows?.["12"]?.tailDigits?.[digits.at(-1)] ?? 0) + 1) / ((stats.recentWindows?.["12"]?.maxTailCount ?? 1) + 1), 0.2, 1) * 0.18
        )
      : 0.72;
    const historicalFit = positionHistoryFit * 0.7 + groupHistoryFit * 0.18 + tailHistoryFit * 0.12;
    const base =
      historicalFit * 0.34 +
      sumFit * 0.14 +
      oddFit * 0.1 +
      highFit * 0.1 +
      uniqueFit * 0.14 +
      repeatFit * 0.08 +
      adjacentFit * 0.04 +
      tailFit * 0.04 +
      groupFit * 0.02;
    const weight = clamp(Number(personalWeight) / 100, 0, 0.75);
    const score = base * (1 - weight * 0.32) + personalFit * weight * 0.32;

    return {
      score: Math.round(score * 1000) / 10,
      sum,
      odd,
      high,
      unique,
      maxRepeat,
      luckyHits,
      tail: tail.join(""),
      historicalFit: Math.round(historicalFit * 1000) / 10,
    };
  }

  function createScoredPensionCandidate(group, digits, luckyDigits, personalWeight, stats) {
    const candidate = { group, digits: [...digits] };
    return {
      ...candidate,
      meta: scorePensionCandidate(candidate, luckyDigits, personalWeight, stats),
    };
  }

  function buildPensionCoverageState(selected) {
    return {
      groups: new Set(selected.map((item) => item.group)),
      serials: new Set(selected.map(pensionDigitKey)),
      suffixes: Array.from({ length: 6 }, (_, index) => {
        const length = index + 1;
        return new Set(selected.map((item) => pensionSuffix(item, length)));
      }),
    };
  }

  function pensionCoverageValue(candidate, coverage) {
    const serialKey = pensionDigitKey(candidate);
    const suffixWeights = [1000000, 100000, 10000, 1000, 100, 10];
    const suffixGain = suffixWeights.reduce((total, weight, index) => {
      const length = index + 1;
      return total + (coverage.suffixes[index].has(pensionSuffix(candidate, length)) ? 0 : weight);
    }, 0);
    const serialGain = coverage.serials.has(serialKey) ? 0 : 5;
    const groupGain = coverage.groups.has(candidate.group) ? 0 : 1;
    return suffixGain + serialGain + groupGain + candidate.meta.score / 100;
  }

  function selectDiversifiedPensionCandidates(ranked, target, initialSelected = []) {
    const selected = [];
    const source = [...ranked];

    while (selected.length < target && source.length) {
      let bestIndex = 0;
      let bestValue = -Infinity;
      const coverageContext = [...initialSelected, ...selected];
      const coverage = buildPensionCoverageState(coverageContext);

      for (let index = 0; index < source.length; index += 1) {
        const candidate = source[index];
        const value = pensionCoverageValue(candidate, coverage);
        if (value > bestValue) {
          bestValue = value;
          bestIndex = index;
        }
      }

      selected.push(source.splice(bestIndex, 1)[0]);
    }

    return selected;
  }

  function selectSetPensionCandidates(ranked, target, luckyDigits, personalWeight, stats) {
    const selected = [];
    const used = new Set();
    const groupWeights = buildPensionGroupWeights(stats, luckyDigits, personalWeight);
    const groupOrder = [1, 2, 3, 4, 5].sort((a, b) => (groupWeights[b - 1] ?? 0) - (groupWeights[a - 1] ?? 0));
    const baseNumbers = [];
    const seenDigits = new Set();

    for (const candidate of ranked) {
      const key = pensionDigitKey(candidate);
      if (seenDigits.has(key)) continue;
      seenDigits.add(key);
      baseNumbers.push(candidate);
      if (baseNumbers.length >= Math.max(4, Math.ceil(target / 5) + 2)) break;
    }

    for (const base of baseNumbers) {
      const groups = [base.group, ...groupOrder.filter((group) => group !== base.group)];
      for (const group of groups) {
        const candidate = createScoredPensionCandidate(group, base.digits, luckyDigits, personalWeight, stats);
        const key = pensionCandidateKey(candidate);
        if (used.has(key)) continue;
        used.add(key);
        selected.push(candidate);
        if (selected.length >= target) return selected;
      }
    }

    return selected.length ? selected : ranked.slice(0, target);
  }

  function selectRandomPensionCandidates(ranked, target, rng) {
    const source = ranked.slice(0, Math.max(500, target * 120));
    const selected = [];

    while (source.length && selected.length < target) {
      const index = Math.floor(rng() * source.length);
      selected.push(source.splice(index, 1)[0]);
    }

    return selected;
  }

  function selectMixedPensionCandidates(ranked, target, luckyDigits, personalWeight, stats) {
    const setTarget = Math.max(1, Math.floor(target / 2));
    const setItems = selectSetPensionCandidates(ranked, setTarget, luckyDigits, personalWeight, stats);
    const used = new Set(setItems.map(pensionCandidateKey));
    const diversified = selectDiversifiedPensionCandidates(
      ranked.filter((candidate) => !used.has(pensionCandidateKey(candidate))),
      target - setItems.length,
      setItems,
    );

    return [...setItems, ...diversified].slice(0, target);
  }

  function selectPensionPortfolio(ranked, target, mode, luckyDigits, personalWeight, stats, rng) {
    if (mode === "set") {
      return selectSetPensionCandidates(ranked, target, luckyDigits, personalWeight, stats);
    }
    if (mode === "mixed") {
      return selectMixedPensionCandidates(ranked, target, luckyDigits, personalWeight, stats);
    }
    if (mode === "random") {
      return selectRandomPensionCandidates(ranked, target, rng);
    }
    return selectDiversifiedPensionCandidates(ranked, target);
  }

  function buildPensionPortfolioMeta(items, mode) {
    const ticketKeys = new Set(items.map(pensionCandidateKey));
    const serialKeys = new Set(items.map(pensionDigitKey));
    const suffixCounts = {};

    for (let length = 1; length <= 6; length += 1) {
      suffixCounts[length] = new Set(items.map((item) => pensionSuffix(item, length))).size;
    }

    return {
      ticketCount: ticketKeys.size,
      uniqueSerialCount: serialKeys.size,
      uniqueLastDigitCount: suffixCounts[1],
      suffixCounts,
      firstPrizeRate: ticketKeys.size / PENSION_TICKET_UNIVERSE_SIZE,
      firstOrSecondRate: serialKeys.size / PENSION_SERIAL_UNIVERSE_SIZE,
      bonusRate: serialKeys.size / PENSION_SERIAL_UNIVERSE_SIZE,
      atLeastThirdRate: suffixCounts[5] / 100000,
      atLeastFourthRate: suffixCounts[4] / 10000,
      atLeastFifthRate: suffixCounts[3] / 1000,
      atLeastSixthRate: suffixCounts[2] / 100,
      atLeastSeventhRate: suffixCounts[1] / 10,
      focus: mode === "set" ? "당첨금 집중" : mode === "diversified" ? "당첨 접점 우선" : "절충 배치",
    };
  }

  function generatePensionRecommendations() {
    pensionState.generation += 1;
    const target = PENSION_RECOMMENDATION_COUNT;
    const pensionSaju = buildSajuProfile("wealth", pensionBirthForSaju());
    const wealthMoment = buildWeeklyWealthMoment(pensionSaju, "pension");
    const luckyDigits = [];
    const stats = buildPensionHistoricalStats();
    const mode = resolvePensionMode();
    const personalWeightState = {
      setting: "statistics",
      weight: 0,
      label: "사용 안 함",
      confidence: 0,
    };
    const personalWeight = 0;
    const seed = hashString(
      [
        "pension-statistical-v1",
        mode,
        PENSION_RECOMMENDATION_COUNT,
        stats.latestRound,
        stats.latestDate,
      ].join("|"),
    );
    const rng = mulberry32(seed);
    const candidateMap = new Map();
    const candidateBudget = stats.count ? 7200 : 3600;

    if (stats.count && mode !== "random") {
      addPensionFrontierCandidates(candidateMap, stats, luckyDigits, personalWeight);
    }

    for (let index = 0; index < candidateBudget; index += 1) {
      const candidate = makePensionCandidateByMode(rng, stats, luckyDigits, personalWeight, mode);
      const key = pensionCandidateKey(candidate);
      if (candidateMap.has(key)) continue;
      candidateMap.set(key, {
        ...candidate,
        meta: scorePensionCandidate(candidate, luckyDigits, personalWeight, stats),
      });
    }

    const ranked = [...candidateMap.values()]
      .sort((a, b) => b.meta.score - a.meta.score || pensionCandidateKey(a).localeCompare(pensionCandidateKey(b)))
      .map((candidate, index) => ({
        ...candidate,
        meta: {
          ...candidate.meta,
          statisticalRank: index + 1,
        },
      }));
    const rankByKey = new Map(
      ranked.map((candidate) => [pensionCandidateKey(candidate), candidate.meta.statisticalRank]),
    );
    const selected = selectPensionPortfolio(
      ranked,
      target,
      mode,
      luckyDigits,
      personalWeight,
      stats,
      rng,
    ).map((candidate) => ({
      ...candidate,
      meta: {
        ...candidate.meta,
        statisticalRank: rankByKey.get(pensionCandidateKey(candidate)) ?? null,
      },
    }));
    return {
      items: selected,
      pool: ranked.slice(0, PENSION_REPLACEMENT_RESERVE_SIZE),
      candidateCount: selected.length,
      evaluatedCount: ranked.length,
      rejectedKeys: new Set(),
      replacementCount: 0,
      luckyDigits,
      personalWeight,
      personalWeightState,
      stats,
      mode,
      modeLabel: pensionModeLabels[mode],
      portfolioMeta: buildPensionPortfolioMeta(selected, mode),
      selectedCount: selected.length,
      wealthMoment,
      saju: pensionSaju,
    };
  }

  const pensionPrizeRows = [
    { rank: "1등", condition: "조 + 6자리 일치", grossText: "월 700만원 x 20년", payment: 7000000, months: 240 },
    { rank: "2등", condition: "6자리 일치", grossText: "월 100만원 x 10년", payment: 1000000, months: 120 },
    { rank: "3등", condition: "끝 5자리 일치", grossText: "100만원", payment: 1000000, months: 1 },
    { rank: "4등", condition: "끝 4자리 일치", grossText: "10만원", payment: 100000, months: 1 },
    { rank: "5등", condition: "끝 3자리 일치", grossText: "5만원", payment: 50000, months: 1 },
    { rank: "6등", condition: "끝 2자리 일치", grossText: "5천원", payment: 5000, months: 1 },
    { rank: "7등", condition: "끝 1자리 일치", grossText: "1천원", payment: 1000, months: 1 },
    { rank: "보너스", condition: "보너스 6자리 일치", grossText: "월 100만원 x 10년", payment: 1000000, months: 120 },
  ];

  function ensurePensionPrizeGuide() {
    let guide = document.querySelector("#pensionPrizeGuide");
    if (guide) return guide;
    if (!pensionRecommendations) return null;
    guide = document.createElement("div");
    guide.id = "pensionPrizeGuide";
    guide.className = "pension-prize-guide";
    pensionRecommendations.before(guide);
    return guide;
  }

  function renderPensionPrizeGuide() {
    const guide = ensurePensionPrizeGuide();
    if (!guide) return;
    const roundLabel = latestPension?.round ? `${formatNumber(latestPension.round)}회 기준` : "당첨금 기준";
    guide.innerHTML = `
      <div class="pension-prize-head">
        <div>
          <span>PRIZE GUIDE</span>
          <strong>연금복권 당첨금과 세후 예상</strong>
        </div>
        <em>${roundLabel}</em>
      </div>
      <div class="pension-prize-grid">
        ${pensionPrizeRows
          .map((row) => {
            const recurring = row.months > 1;
            const net = estimateNetPrize(row.payment, { recurring });
            const totalNet = net.net * row.months;
            return `
              <div class="pension-prize-card">
                <span>${row.rank}</span>
                <strong>${row.grossText}</strong>
                <em>${row.condition}</em>
                <small>${recurring ? `세후 약 월 ${compactWon(net.net)}` : `세후 예상 ${compactWon(net.net)}`}</small>
                ${recurring ? `<small>세후 총 ${compactWon(totalNet)}</small>` : ""}
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function ensurePensionLatestResultPanel() {
    let panel = document.querySelector("#pensionLatestResult");
    if (panel) return panel;
    const anchor = document.querySelector(".pension-area .candidate-toolbar");
    if (!anchor) return null;
    panel = document.createElement("div");
    panel.id = "pensionLatestResult";
    panel.className = "pension-latest-result";
    anchor.before(panel);
    return panel;
  }

  function renderPensionResultDigits(digits) {
    return digits.map((digit) => `<span class="pension-result-digit">${digit}</span>`).join("");
  }

  function renderPensionLatestResult() {
    const panel = ensurePensionLatestResultPanel();
    if (!panel) return;
    const draw = latestPension ? normalizePensionDraw(latestPension) : null;

    if (!draw?.round || !draw.digits?.length) {
      panel.innerHTML = `
        <div class="pension-latest-card empty">
          <div>
            <span>WINNING RESULT</span>
            <strong>연금복권 당첨번호 준비 중</strong>
            <p>동행복권 결과가 갱신되면 자동으로 표시됩니다.</p>
          </div>
        </div>
      `;
      return;
    }

    const bonusMarkup = draw.bonusDigits?.length
      ? `
        <div class="pension-result-bonus">
          <span>보너스</span>
          <div class="pension-result-number">${renderPensionResultDigits(draw.bonusDigits)}</div>
        </div>
      `
      : `
        <div class="pension-result-bonus muted">
          <span>보너스</span>
          <p>공식 데이터 갱신 대기</p>
        </div>
      `;

    panel.innerHTML = `
      <div class="pension-latest-card">
        <div class="pension-result-main">
          <span>WINNING RESULT</span>
          <strong>${formatNumber(draw.round)}회 연금복권 당첨번호</strong>
          <p>${draw.date ?? ""} 추첨</p>
          <div class="pension-result-line">
            <b class="pension-result-group">${draw.group}조</b>
            <div class="pension-result-number">${renderPensionResultDigits(draw.digits)}</div>
          </div>
        </div>
        ${bonusMarkup}
      </div>
    `;
  }

  function renderPensionStats(result, shownCount = result?.selectedCount ?? 0) {
    if (!pensionStats || !result) return;
    const dataLabel = result.stats?.count
      ? `${formatNumber(result.stats.count)}회차`
      : "준비 중";
    const portfolio = result.portfolioMeta ?? buildPensionPortfolioMeta(result.items ?? [], result.mode);
    const topPrizeDenominator = Math.round(1 / portfolio.firstOrSecondRate);
    const compactOdds = topPrizeDenominator >= 10000 && topPrizeDenominator % 10000 === 0
      ? `1/${formatNumber(topPrizeDenominator / 10000)}만`
      : `1/${formatNumber(topPrizeDenominator)}`;
    const portfolioDetail = result.mode === "set"
      ? `같은 6자리 · 1·2등 ${compactOdds}`
      : `끝 1자리 ${formatPercent(portfolio.atLeastSeventhRate, 0)} · 1·2등 ${compactOdds}`;
    pensionStats.innerHTML = `
      <div class="candidate-hero-stat">
        <span>이번 수동 추천</span>
        <strong>${formatNumber(shownCount)}장</strong>
        <em>선택한 구매 방식의 통계 순위 상위 5장</em>
      </div>
      <div class="candidate-stat-card">
        <span>번호 기준</span>
        <strong>과거 회차 통계</strong>
        <em>출생정보와 분리</em>
      </div>
      <div class="candidate-stat-card">
        <span>데이터</span>
        <strong>${dataLabel}</strong>
      </div>
      <div class="candidate-stat-card">
        <span>번호 사주 보정</span>
        <strong>사용 안 함</strong>
      </div>
      <div class="candidate-stat-card">
        <span>추천 방식</span>
        <strong>${result.modeLabel ?? "자리 분산형"}</strong>
        <em>${portfolioDetail}</em>
      </div>
      <div class="candidate-stat-note pension-availability-note">
        <span>구매 화면에서 이미 판매된 번호라면 해당 카드의 <b>이미 팔림</b>을 누르세요. 다른 네 장은 유지하고 그 자리만 다음 통계 순위로 교체합니다.</span>
      </div>
      ${
        result.stats?.count
          ? ""
          : `<div class="candidate-stat-note">
              <span>연금복권 과거 데이터가 아직 준비되지 않아 현재는 구조 기반 추천으로 동작합니다.</span>
            </div>`
      }
    `;
  }

  function pensionRecommendationReason(item, mode) {
    if (mode === "set") {
      return "같은 6자리 번호를 1~5조로 묶어, 번호 적중 시 1등 1장과 2등 4장이 함께 걸리는 당첨금 집중형입니다.";
    }
    if (mode === "mixed") {
      return "같은 번호 묶음과 서로 다른 끝자리 배치를 함께 사용한 절충형입니다.";
    }
    if (mode === "random") {
      return "후보군에서 무작위로 뽑은 번호입니다.";
    }
    return "5장의 끝 1자리가 겹치지 않도록 배치해, 한 장이라도 하위 등수에 닿는 범위를 넓힌 번호입니다.";
  }

  function findNextPensionReplacement(result, index) {
    const items = Array.isArray(result?.items) ? result.items : [];
    const current = items[index];
    if (!current) return null;

    const rejectedKeys = result.rejectedKeys instanceof Set
      ? new Set(result.rejectedKeys)
      : new Set(result.rejectedKeys ?? []);
    rejectedKeys.add(pensionCandidateKey(current));
    const visibleKeys = new Set(
      items
        .filter((_, itemIndex) => itemIndex !== index)
        .map(pensionCandidateKey),
    );
    const candidate = (result.pool ?? []).find((item) => {
      const key = pensionCandidateKey(item);
      return !rejectedKeys.has(key) && !visibleKeys.has(key);
    });

    return candidate ? { candidate, rejectedKeys } : null;
  }

  function replaceSoldPensionRecommendation(result, index) {
    const replacement = findNextPensionReplacement(result, index);
    if (!replacement) return false;

    const replacementCount = Number(result.replacementCount ?? 0) + 1;
    const items = [...result.items];
    items[index] = {
      ...replacement.candidate,
      replacementOrder: replacementCount,
    };
    result.items = items;
    result.rejectedKeys = replacement.rejectedKeys;
    result.replacementCount = replacementCount;
    result.selectedCount = items.length;
    result.portfolioMeta = buildPensionPortfolioMeta(items, result.mode);
    return true;
  }

  function renderPensionRecommendations(result, options = {}) {
    if (!pensionRecommendations || !result) return;
    const items = result.items.slice(0, PENSION_RECOMMENDATION_COUNT);
    renderPensionLatestResult();
    renderPensionStats(result, items.length);
    renderPensionPrizeGuide();
    renderWealthMoment(pensionWealthMoment, result.wealthMoment, "pension");
    pensionRecommendations.classList.toggle("statistical-best-five", items.length >= 5);

    pensionRecommendations.innerHTML = items
      .map((item, index) => {
        const digits = item.digits.map((digit) => `<span class="pension-digit">${digit}</span>`).join("");
        return `
          <article class="pension-card${item.replacementOrder ? " is-replacement" : ""}">
            <div class="pension-card-head">
              <div>
                <span class="pension-group-badge">${item.group}조</span>
                <strong>${index + 1}번 추천</strong>
              </div>
              <span class="pension-score-pill"><small>분산점수</small><b>${item.meta.score}</b></span>
            </div>
            <div class="pension-number-line">${digits}</div>
            <p>${item.replacementOrder ? "판매 완료로 표시한 번호 대신 다음 통계 순위 후보를 넣었습니다." : pensionRecommendationReason(item, result.mode)}</p>
            <div class="pension-chip-line">
              <span>홀 ${item.meta.odd} / 짝 ${6 - item.meta.odd}</span>
              <span>높은숫자 ${item.meta.high}</span>
              <span>통계 전용</span>
            </div>
            <div class="pension-card-actions">
              <small>${item.replacementOrder ? `다음 통계 후보 ${formatNumber(item.replacementOrder)}` : `추천 순위 ${index + 1}`}</small>
              <button
                class="pension-sold-reroll"
                type="button"
                data-pension-reroll-index="${index}"
                aria-label="${index + 1}번 추천이 이미 팔린 경우 다음 통계 순위 번호로 교체"
              ><span aria-hidden="true">↻</span> 이미 팔림</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function refreshPension(options = {}) {
    if (!pensionForm) return;
    window.clearTimeout(pensionState.refreshTimer);
    pensionState.refreshTimer = null;
    if (pensionBirthDate?.value) {
      pensionBirthDate.value = normalizeBirthDateText(pensionBirthDate.value);
    }
    const birth = pensionBirthForSaju();
    const message = birth?.correction.validClock ? "" : "유효한 양력 생년월일을 입력하거나 로또 탭의 출생정보를 확인해 주세요.";
    pensionBirthDate.setCustomValidity(message);
    document.querySelector("#pensionBirthStatus").textContent = message;
    document.querySelector("#pensionWorkspace .main-panel").hidden = Boolean(message);
    if (message) return;
    const result = generatePensionRecommendations();
    pensionState.lastResult = result;
    renderPensionRecommendations(result, options);
    savePensionProfile();
  }

  function schedulePensionRefresh(options = {}, delay = 180) {
    window.clearTimeout(pensionState.refreshTimer);
    pensionState.refreshTimer = window.setTimeout(() => {
      pensionState.refreshTimer = null;
      refreshPension(options);
    }, delay);
  }

  function renderBall(number) {
    return `<span class="ball ${rangeClass(number)}">${number}</span>`;
  }

  function renderAuditBall(number) {
    return `<b class="audit-ball ${rangeClass(number)}">${number}</b>`;
  }

  function reducedFraction(numerator, denominator) {
    let divisor = denominator;
    let remainder = numerator;
    while (remainder) [divisor, remainder] = [remainder, divisor % remainder];
    return `${formatNumber(numerator / divisor)} / ${formatNumber(denominator / divisor)}`;
  }

  function renderRecommendations(result) {
    const { items, coveredDrawSets, totalDrawSets, maxOverlap, target, history } = result;
    const historyLabel = history.count
      ? `제${formatNumber(history.lastRound)}회까지의 추첨 결과 반영`
      : "반영할 추첨 기록 없음";
    document.querySelector("#scoreSummary").textContent =
      `제${formatNumber(target.round)}회 · ${target.date} 추첨 · ${historyLabel}`;

    const fraction = reducedFraction(coveredDrawSets, totalDrawSets);
    const percent = (100 * coveredDrawSets / totalDrawSets).toFixed(6);
    candidateStats.innerHTML = `
      <div class="candidate-hero-stat">
        <span>한 게임 이상 1·2등에 들 확률</span>
        <strong>${fraction}</strong>
        <em>한 회차 기준 약 ${percent}%</em>
      </div>
      <div class="candidate-stat-card">
        <span>선택한 게임</span>
        <strong>${items.length}게임</strong>
      </div>
      <div class="candidate-stat-card">
        <span>1·2등에 드는 경우</span>
        <strong>${formatNumber(coveredDrawSets)}가지</strong>
        <em>게임당 39가지</em>
      </div>
      <div class="candidate-stat-card">
        <span>전체 추첨 경우</span>
        <strong>${formatNumber(totalDrawSets)}가지</strong>
        <em>본번호와 보너스를 합친 7개 번호 집합</em>
      </div>
      <div class="candidate-stat-card">
        <span>두 게임이 공유하는 번호</span>
        <strong>${items.length > 1 ? `최대 ${maxOverlap}개` : "비교 대상 없음"}</strong>
        <em>${items.length > 1 ? "4개 이하면 1·2등 당첨 경우가 겹치지 않습니다." : "한 게임을 선택했습니다."}</em>
      </div>`;

    document.querySelector("#numberPool").innerHTML = renderMiniBalls([...result.pool].sort((a, b) => a - b));
    document.querySelector("#recommendations").innerHTML = ticketCards(items.map(item => item.numbers));
  }

  function ticketCards(tickets) {
    return tickets.map((numbers, index) => `
      <article class="recommendation-card">
        <div class="card-head"><strong>${index + 1}번 게임</strong></div>
        <div class="ball-line">${numbers.map(renderBall).join("")}</div>
      </article>`).join("");
  }

  const recommendationHistoryKey = "saju-lotto-recommendation-history-v1";

  function candidateKey(numbers) {
    return numbers.slice().sort((a, b) => a - b).join("-");
  }

  function readRecommendationHistory() {
    if (typeof localStorage === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(recommendationHistoryKey) ?? "[]");
    } catch {
      return [];
    }
  }

  function writeRecommendationHistory(history) {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(recommendationHistoryKey, JSON.stringify(history.slice(0, 52)));
    } catch {
      // Recommendation history is optional. If storage is full or blocked, the app still works.
    }
  }

  function saveRecommendationSnapshot(_result) {
    // Saved click history is intentionally ignored; recommendations use objective replay only.
  }

  function compareSnapshotWithDraw(snapshot, draw) {
    const win = draw.numbers.slice().sort((a, b) => a - b);
    const winKey = candidateKey(win);
    const generatedCandidates = snapshot.generatedCandidates ?? snapshot.candidates ?? [];
    const coreCandidates = snapshot.coreCandidates ?? snapshot.candidates ?? [];
    const displayCandidates = snapshot.candidates ?? coreCandidates.slice(0, DISPLAY_SAMPLE_K);
    const selectedCandidates = snapshot.selected ?? [];
    const generatedCandidate = generatedCandidates.find((item) => candidateKey(item.n) === winKey);
    const coreCandidate = coreCandidates.find((item) => candidateKey(item.n) === winKey);
    const displayCandidate = displayCandidates.find((item) => candidateKey(item.n) === winKey);
    const selected = selectedCandidates.find((item) => candidateKey(item.n) === winKey);
    const evaluate = (item) => {
      const matchCount = overlap(item.n, win);
      const bonusMatch = item.n.includes(draw.bonus);
      const tier =
        matchCount === 6
          ? 1
          : matchCount === 5 && bonusMatch
            ? 2
            : matchCount === 5
              ? 3
              : matchCount === 4
                ? 4
                : matchCount === 3
                  ? 5
                  : null;
      return { ...item, matchCount, bonusMatch, tier };
    };
    const bestOf = (items) => items.map(evaluate)
      .slice()
      .sort((a, b) => {
        return (
          b.matchCount - a.matchCount ||
          Number(b.bonusMatch) - Number(a.bonusMatch) ||
          (b.s ?? 0) - (a.s ?? 0)
        );
      })[0];
    const coreEvaluated = coreCandidates.map(evaluate);
    const corePoolBestMatch = bestOf(coreCandidates);
    const displaySampleBestMatch = bestOf(displayCandidates);
    const selectedPoolBestMatch = bestOf(selectedCandidates);
    const bestMatch = corePoolBestMatch;
    const tierCounts = [1, 2, 3, 4, 5].map((tier) => ({
      tier,
      count: coreEvaluated.filter((item) => item.tier === tier).length,
    }));
    const totalWinners = tierCounts.reduce((sum, item) => sum + item.count, 0);
    const directScore = Number(snapshot.directScore);
    const passedScoreGate = Boolean(snapshot.passedScoreGate);
    const generatedInCandidatePool = Boolean(generatedCandidate);
    const includedInCorePool = Boolean(coreCandidate);
    const includedInFinalRecommendations = Boolean(selected);
    const winningCandidateStatus = {
      drawNo: draw.draw,
      winningNumbers: win,
      bonus: draw.bonus,
      directScoreEvaluated: Number.isFinite(directScore),
      directScore: Number.isFinite(directScore) ? directScore : null,
      passedScoreGate,
      generatedInCandidatePool,
      includedInCorePool,
      includedInFinalRecommendations,
      exactRecallAtCoreK: includedInCorePool,
      coreK: snapshot.coreK ?? coreCandidates.length,
      winningRank: Number(snapshot.reverseRank) || null,
      winningPercentile: null,
      corePoolBestMatch: corePoolBestMatch
        ? {
            numbers: corePoolBestMatch.n,
            overlap: corePoolBestMatch.matchCount,
            bonusMatch: corePoolBestMatch.bonusMatch,
            tier: corePoolBestMatch.tier,
          }
        : null,
      displaySampleBestMatch: displaySampleBestMatch
        ? {
            numbers: displaySampleBestMatch.n,
            overlap: displaySampleBestMatch.matchCount,
            bonusMatch: displaySampleBestMatch.bonusMatch,
            tier: displaySampleBestMatch.tier,
          }
        : null,
      selectedPoolBestMatch: selectedPoolBestMatch
        ? {
            numbers: selectedPoolBestMatch.n,
            overlap: selectedPoolBestMatch.matchCount,
            bonusMatch: selectedPoolBestMatch.bonusMatch,
            tier: selectedPoolBestMatch.tier,
          }
        : null,
      explanation: includedInCorePool
        ? "당첨번호 조합은 실제 핵심 후보망 안에 포함되었습니다."
        : generatedInCandidatePool
          ? "당첨번호 조합은 생성 후보에는 있었지만 핵심 후보망까지 올라오지 못했습니다."
          : "당첨번호 조합은 실제 추천 후보망 안에 없었습니다.",
    };

    return {
      win,
      candidate: coreCandidate,
      generatedCandidate,
      coreCandidate,
      displayCandidate,
      selected,
      generatedPoolHasExact: Boolean(generatedCandidate),
      corePoolHasExact: includedInCorePool,
      displayPoolHasExact: Boolean(displayCandidate),
      finalRecommendationHasExact: includedInFinalRecommendations,
      exactRecallAtCoreK: includedInCorePool,
      maxOverlap: bestMatch?.matchCount ?? 0,
      bestMatch,
      corePoolBestMatch,
      displaySampleBestMatch,
      selectedPoolBestMatch,
      tierCounts,
      totalWinners,
      winningCandidateStatus,
      counts: {
        generated: generatedCandidates.length,
        core: coreCandidates.length,
        display: displayCandidates.length,
        selected: selectedCandidates.length,
      },
    };
  }

  function tierLabel(tier) {
    return tier ? `${tier}등` : "낙첨";
  }

  function lottoTierPrizeText(tier, draw) {
    if (tier === 1) return draw?.firstPrize ? formatMoney(draw.firstPrize) : "1등 당첨금";
    if (tier === 2) return "2등 변동 당첨금";
    if (tier === 3) return "3등 변동 당첨금";
    if (tier === 4) return "50,000원";
    if (tier === 5) return "5,000원";
    return "당첨금 없음";
  }

  function currentReplaySetting() {
    const selectedWindow = currentWindowInfo(draws.length);
    const poolBudget = resolveCandidatePoolBudget();

    return {
      mode: interpretationMode?.value ?? "balance",
      weight: Number(sajuWeight?.value) || 0,
      windowValue: selectedWindow.value,
      windowSize: selectedWindow.size,
      windowLabel: selectedWindow.label,
      frontierLimit: poolBudget.frontierLimit || AUTO_FRONTIER_NUMBER_COUNT,
    };
  }

  function settingLabelFromReplayItem(item) {
    if (!item) return "확인 불가";
    return `${modeName(item.mode)} · 사주 ${item.weight}% · ${settingWindowLabel(item)}`;
  }

  function drawIndexOf(draw) {
    return draws.findIndex((item) => item.draw === draw.draw);
  }

  function replayBestCandidateForDraw(draw, setting) {
    if (!draw || !setting) return null;
    const key = [
      "replay-best",
      birthStateKey(setting.mode),
      draw.draw,
      setting.mode,
      setting.weight,
      setting.windowValue ?? setting.windowSize,
      setting.frontierLimit ?? AUTO_FRONTIER_NUMBER_COUNT,
      Number(setCount.value) || 5,
    ].join("|");

    return boundedCacheGet(
      lottoState.replayCandidateCache,
      key,
      () => {
        const drawIndex = drawIndexOf(draw);
        const priorDraws = drawIndex >= 0 ? draws.slice(0, drawIndex) : draws.filter((item) => item.draw < draw.draw);
        if (priorDraws.length < 20) return null;

        const windowInfo = windowOptionInfo(setting.windowValue ?? setting.windowSize, priorDraws.length);
        const statsBeforeDraw = buildStats(windowInfo.size, priorDraws);
        const modeSaju = buildSajuProfile(setting.mode);
        const scores = buildNumberScores(statsBeforeDraw, modeSaju, setting.weight / 100);
        const poolBuild = buildDeterministicCandidatePool(
          statsBeforeDraw,
          scores,
          modeSaju,
          null,
          {
            budget: AUTO_CANDIDATE_POOL_BUDGET,
            frontierLimit: Number(setting.frontierLimit) || AUTO_FRONTIER_NUMBER_COUNT,
            modeSetting: setting.mode,
            weightSetting: setting.weight,
          },
        );
        const ranked = [...poolBuild.ranked].sort((a, b) => {
          return b.meta.practicalScore - a.meta.practicalScore || b.meta.score - a.meta.score;
        });
        const winningNumbers = draw.numbers.slice().sort((a, b) => a - b);
        const frontierSet = new Set(poolBuild.frontierNumbers ?? []);
        const winnerInGeneratedFrontier = winningNumbers.every((number) => frontierSet.has(number));
        const directMeta = scoreCombination(winningNumbers, scores, statsBeforeDraw, modeSaju, null);
        const reverseExactKey = winningNumbers.join("-");
        const sortByPracticalRank = (a, b) => {
          return b.meta.practicalScore - a.meta.practicalScore || b.meta.score - a.meta.score;
        };
        const reverseExactCandidate = enrichLottoCandidate(
          {
            numbers: winningNumbers,
            meta: {
              ...directMeta,
              reverseSearch: true,
            },
          },
          statsBeforeDraw,
        );
        const rankedWithWinner = ranked.some((candidate) => candidate.numbers.join("-") === reverseExactKey)
          ? ranked
          : [...ranked, reverseExactCandidate].sort(sortByPracticalRank);
        const reverseRank = rankedWithWinner.findIndex((candidate) => candidate.numbers.join("-") === reverseExactKey) + 1;
        const filtered = ranked.filter((candidate) => candidate.meta.score >= 80);
        const target = clamp(Number(setCount.value) || 5, 1, 10);
        const corePool = buildCoreCandidatePool(ranked, filtered, target);
        const finalPortfolio = selectRecommendationPortfolio(
          corePool,
          statsBeforeDraw,
          scores,
          modeSaju,
          null,
          target,
        );
        const displayPool = corePool.slice(0, DISPLAY_SAMPLE_K);
        const toSnapshotItem = (candidate) => ({
          n: candidate.numbers,
          s: candidate.meta.score,
          g: candidate.meta.gateScore,
          sig: candidate.meta.signalScore,
          p: candidate.meta.practicalScore,
          b: candidate.meta.band,
          bl: candidate.meta.bucketLabel,
        });
        const snapshot = {
          selected: finalPortfolio.map(toSnapshotItem),
          generatedCandidates: ranked.map(toSnapshotItem),
          coreCandidates: corePool.map(toSnapshotItem),
          candidates: displayPool.map(toSnapshotItem),
          coreK: corePool.length,
          directScore: directMeta.score,
          passedScoreGate: directMeta.score >= 80,
          reverseRank,
          reverseSearchApplied: false,
        };
        const result = compareSnapshotWithDraw(snapshot, draw);
        result.generatedPoolHasExact = winnerInGeneratedFrontier;
        if (result.winningCandidateStatus) {
          result.winningCandidateStatus.generatedPoolHasExact = winnerInGeneratedFrontier;
        }

        return {
          setting,
          label: settingLabelFromReplayItem(setting),
          generatedCount: poolBuild.frontierCombinationCount,
          rankedCount: ranked.length,
          winnerInGeneratedFrontier,
          coreCount: corePool.length,
          displayCount: displayPool.length,
          reverseRank,
          reverseCandidateCount: reverseRank || null,
          checkedForExactCount: corePool.length,
          candidateCount: corePool.length,
          checkedCount: corePool.length,
          winningCandidateStatus: result.winningCandidateStatus,
          result,
        };
      },
      10,
    );
  }

  function renderRecommendationAudit(learningProfile) {
    const container = document.querySelector("#recommendationAudit");
    if (!container) return;
    container.innerHTML = "";
    return;
    const history = readRecommendationHistory();

    if (!history.length) {
      container.innerHTML = `
        <div class="empty-state">
          저장 기록 검증은 현재 사용하지 않습니다. 이 화면은 회차별 후보망 재현 검증을 우선합니다.
        </div>
      `;
      return;
    }

    const checks = history
      .flatMap((snapshot) => {
        return draws
          .filter((draw) => draw.draw > snapshot.basisLatestDraw)
          .map((draw) => ({ snapshot, draw, result: compareSnapshotWithDraw(snapshot, draw) }));
      })
      .slice(0, 12);

    if (!checks.length) {
      const latestSnapshot = history[0];
      container.innerHTML = `
        <div class="audit-card">
          <strong>${latestSnapshot.basisLatestDraw}회 기준 핵심 후보망 저장됨</strong>
          <p>후보 ${formatNumber(latestSnapshot.candidates.length)}개와 최종 추천 ${latestSnapshot.selected.length}개를 저장했습니다. ${latestSnapshot.expectedDraw}회 당첨번호 데이터가 들어오면 여기서 자동으로 비교합니다.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = checks
      .map(({ snapshot, draw, result }) => {
        const exactText = result.candidate
          ? `당첨번호 조합이 핵심 후보망 안에 있었습니다`
          : "역탐색 보정 필요";
        const selectedText = result.selected ? "최종 추천에 표시됨" : "최종 추천에는 없음";
        const best = result.bestMatch;
        const bestNumbers = best?.n?.join(", ") ?? "-";
        const bestTier = tierLabel(best?.tier);
        const tierTags = result.tierCounts
          .map((item) => `<span>${item.tier}등 ${formatNumber(item.count)}개</span>`)
          .join("");
        return `
          <div class="audit-card hall-card">
            <strong>${snapshot.basisLatestDraw}회 기준 추천 → ${draw.draw}회 검증</strong>
            <p>${exactText} · ${selectedText}</p>
            <div class="hall-best">
              <span>당신의 당첨번호 였던 것은...</span>
              <strong>${bestNumbers}</strong>
              <em>최대 ${result.maxOverlap}개 일치${best?.bonusMatch ? " + 보너스 일치" : ""} · ${bestTier}</em>
            </div>
            <div class="store-tags">
              <span>저장 후보 ${formatNumber(snapshot.candidates.length)}개</span>
              <span>당첨권 후보 ${formatNumber(result.totalWinners)}개</span>
              <span>자동 선별 기준</span>
            </div>
            <div class="store-tags">${tierTags}</div>
          </div>
        `;
      })
      .join("");
  }

  function modeName(value) {
    return (
      {
        balance: "중화 보완형",
        wealth: "재성 강화형",
        climate: "조후 균형형",
      }[value] ?? "기본"
    );
  }

  function personalFitScore(meta) {
    return Math.round((meta.practicalScore * 0.68 + meta.signalScore * 0.2 + meta.gateScore * 0.12) * 10) / 10;
  }

  function reverseCandidateNeed(meta, fit, target = 5) {
    const practical = Number(meta?.practicalScore ?? meta?.score ?? fit ?? 0);
    const recall = Number(meta?.recallProfileScore ?? meta?.score ?? practical);
    const signal = Number(meta?.signalScore ?? practical);
    const blended = clamp((practical * 0.58 + recall * 0.22 + fit * 0.16 + signal * 0.04) / 100, 0, 1);
    const minimum = minimumCoreCandidateCount(target);
    const estimated = Math.round(minimum + (1 - blended) ** 2.15 * 620000);
    return clamp(estimated, minimum, LOTTO_UNIVERSE_SIZE);
  }

  function compareReverseSetting(a, b) {
    return (
      (a.candidateNeed ?? LOTTO_UNIVERSE_SIZE) - (b.candidateNeed ?? LOTTO_UNIVERSE_SIZE) ||
      b.fit - a.fit ||
      b.meta.practicalScore - a.meta.practicalScore ||
      b.meta.score - a.meta.score ||
      a.weight - b.weight
    );
  }

  function deriveAutoSajuSetting(records) {
    const source = records
      .map((record, index) => {
        const item = record.reverseSettings?.[0] ?? record.best;
        if (!item) return null;
        const recency = records.length ? (index + 1) / records.length : 1;
        const compactness = clamp(1 - (item.candidateNeed ?? LOTTO_UNIVERSE_SIZE) / 120000, 0, 1);
        return {
          ...item,
          estimatedClose: (item.candidateNeed ?? LOTTO_UNIVERSE_SIZE) <= 120000,
          vote: 1 + recency * 0.25 + compactness * 1.4,
        };
      })
      .filter(Boolean);

    if (!source.length) return null;

    const pickWeighted = (keyFn) => {
      const buckets = new Map();
      for (const item of source) {
        const key = keyFn(item);
        buckets.set(key, (buckets.get(key) ?? 0) + item.vote);
      }
      return [...buckets.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))[0]?.[0];
    };

    const mode = pickWeighted((item) => item.mode) ?? "balance";
    const windowValue = pickWeighted((item) => item.windowValue) ?? "50";
    const windowInfo = windowOptionInfo(windowValue, draws.length);
    const windowSize = windowInfo.size;
    const focused = source.filter((item) => item.mode === mode && item.windowValue === String(windowValue));
    const weightItems = focused.length ? focused : source.filter((item) => item.mode === mode);
    const pool = weightItems.length ? weightItems : source;
    const weightedTotal = pool.reduce((sum, item) => sum + item.weight * item.vote, 0);
    const voteTotal = pool.reduce((sum, item) => sum + item.vote, 0) || 1;
    const weight = Math.round(clamp(weightedTotal / voteTotal, 0, 100));
    const candidateNeed = Math.round(
      pool.reduce((sum, item) => sum + (item.candidateNeed ?? LOTTO_UNIVERSE_SIZE) * item.vote, 0) / voteTotal,
    );

    return {
      mode,
      weight,
      windowSize,
      windowValue: windowInfo.value,
      windowLabel: windowInfo.label,
      candidateNeed,
      sourceCount: source.length,
      closeCount: source.filter((item) => item.estimatedClose).length,
    };
  }

  function deriveLatestAutoSajuSetting(records) {
    const latest = records.at(-1);
    if (!latest?.best) return null;

    const reverseSettings = (latest.reverseSettings ?? latest.exactByWeight ?? [])
      .slice()
      .sort(compareReverseSetting);
    const picked = reverseSettings[0] ?? latest.best;

    return {
      mode: picked.mode,
      weight: picked.weight,
      windowSize: picked.windowSize,
      windowValue: picked.windowValue,
      windowLabel: picked.windowLabel,
      basisDraw: latest.draw?.draw,
      estimatedClose: (picked.candidateNeed ?? LOTTO_UNIVERSE_SIZE) <= 120000,
      closeCount: 0,
      candidateNeed: picked.candidateNeed,
      sourceCount: 1,
    };
  }

  function buildPersonalPortfolio() {
    const selectedWindow = currentWindowInfo(draws.length);
    const windowOptions = availableWindowOptions(selectedWindow.value);
    const modes = ["balance", "wealth", "climate"];
    const modeProfiles = Object.fromEntries(modes.map((mode) => [mode, buildSajuProfile(mode)]));
    const scanWeights = Array.from({ length: 101 }, (_, index) => index);
    const maxRecords = Math.max(0, draws.length - 20);
    const startIndex = Math.max(20, draws.length - maxRecords);
    const records = [];

    for (let index = startIndex; index < draws.length; index += 1) {
      const draw = draws[index];
      const priorDraws = draws.slice(0, index);
      if (!draw?.numbers?.length || priorDraws.length < 20) continue;

      let best = null;
      const reverseSettings = [];

      for (const windowValue of windowOptions) {
        const windowInfo = windowOptionInfo(windowValue, priorDraws.length);
        if (priorDraws.length < Math.min(windowInfo.size, 20)) continue;
        const statsBeforeDraw = buildStats(windowInfo.size, priorDraws);
        const winNumbers = draw.numbers.slice().sort((a, b) => a - b);

        for (const mode of modes) {
          const modeSaju = modeProfiles[mode];

          for (const weight of scanWeights) {
            const scores = buildScopedNumberScores(statsBeforeDraw, modeSaju, weight / 100, winNumbers);
            const meta = scoreCombination(
              winNumbers,
              scores,
              statsBeforeDraw,
              modeSaju,
            );
            const fit = personalFitScore(meta);
            const candidateNeed = reverseCandidateNeed(meta, fit, Number(setCount.value) || 5);
            const item = {
              mode,
              weight,
              windowSize: windowInfo.size,
              windowValue: windowInfo.value,
              windowLabel: windowInfo.label,
              meta,
              fit,
              candidateNeed,
            };

            reverseSettings.push(item);
            if (!best || compareReverseSetting(item, best) < 0) {
              best = item;
            }
          }
        }
      }

      reverseSettings.sort(compareReverseSetting);

      records.push({
        draw,
        best,
        reverseSettings: reverseSettings.slice(0, 10),
        exactByWeight: reverseSettings.slice(0, 10),
        eligible: Boolean(best),
      });
    }

    const ranges = [
      { label: "0~20%", min: 0, max: 20 },
      { label: "21~40%", min: 21, max: 40 },
      { label: "41~60%", min: 41, max: 60 },
      { label: "61~80%", min: 61, max: 80 },
      { label: "81~100%", min: 81, max: 100 },
    ].map((range) => ({
      ...range,
      count: records.filter((record) => record.best?.weight >= range.min && record.best.weight <= range.max).length,
    }));
    const topRange = ranges.slice().sort((a, b) => b.count - a.count || a.min - b.min)[0];
    const modeCounts = modes
      .map((mode) => ({
        mode,
        label: modeName(mode),
        count: records.filter((record) => record.best?.mode === mode).length,
      }))
      .sort((a, b) => b.count - a.count);
    const windowCounts = windowOptions
      .map((windowValue) => ({
        windowValue,
        label: windowOptionInfo(windowValue, draws.length).label,
        count: records.filter((record) => record.best?.windowValue === String(windowValue)).length,
      }))
      .sort((a, b) => b.count - a.count || String(a.windowValue).localeCompare(String(b.windowValue)));
    const autoSetting = deriveAutoSajuSetting(records) ?? deriveLatestAutoSajuSetting(records);

    return {
      records,
      latest: records.at(-1) ?? null,
      ranges,
      topRange,
      modeCounts,
      windowCounts,
      scanCount: records.length ? windowOptions.length * modes.length * scanWeights.length : 0,
      selectedWindow,
      windowOptions,
      autoSetting,
      eligibleCount: records.filter((record) => record.eligible).length,
    };
  }

  function renderPersonalPortfolio(portfolio) {
    if (!portfolio.records.length || !portfolio.latest?.best) {
      return `
        <div class="candidate-audit-empty">
          <strong>개인 재현 검증을 하기에는 회차 데이터가 부족합니다</strong>
          <p>회차 데이터가 더 쌓이면 생년월일과 출생시각 기준으로 사주 반영률별 검증을 보여줍니다.</p>
        </div>
      `;
    }

    const latest = portfolio.latest;
    const best = latest.best;
    const reverseSettings = (latest.reverseSettings ?? latest.exactByWeight ?? [])
      .slice()
      .sort(compareReverseSetting);
    const selectedSetting = reverseSettings[0] ?? best;
    const maxRange = Math.max(...portfolio.ranges.map((range) => range.count), 1);
    const latestDraw = latest.draw;
    const settingLine = `${modeName(best.mode)} · 사주 ${best.weight}% · ${settingWindowLabel(best)}`;
    const selectedSettingLine = `${modeName(selectedSetting.mode)} · 사주 ${selectedSetting.weight}% · ${settingWindowLabel(selectedSetting)}`;
    const replaySetting = selectedSetting;
    const replay = replayBestCandidateForDraw(latestDraw, replaySetting);
    const replayStatus = replay?.winningCandidateStatus ?? replay?.result?.winningCandidateStatus;
    const coreIncluded = Boolean(replayStatus?.includedInCorePool);
    const generatedIncluded = Boolean(replayStatus?.generatedInCandidatePool);
    const reverseRank = replay?.reverseCandidateCount ?? selectedSetting.candidateNeed;
    const replayBest = replay?.result?.selectedPoolBestMatch;
    const replayNumbers = replayBest?.n ?? [];
    const replayCoreCount = replay?.coreCount ? formatNumber(replay.coreCount) : "계산 중";
    const replayText = replayBest
      ? `${replay.result.maxOverlap}개 일치${replayBest.bonusMatch ? " + 보너스 일치" : ""} · ${tierLabel(replayBest.tier)}`
      : "계산 대기";
    const finalIncluded = Boolean(replay?.result?.finalRecommendationHasExact);
    const statusText = finalIncluded ? "최종 5장 적중" : "최종 5장 미포함";
    const statusClass = finalIncluded ? "is-hit" : "is-info";
    const hitLocationTitle = finalIncluded
      ? "최종 추천 5장 안에 1등 조합이 있었습니다"
      : "최종 추천 5장에는 1등 조합이 없었습니다";
    const candidateLine = replayBest
      ? `${selectedSettingLine} 기준 최종 5장 중 가장 가까운 조합은 ${replayBest.matchCount}개가 일치했습니다.`
      : "최종 추천 5장을 재현할 데이터가 부족합니다.";
    const rangeLabels = {
      "0~20%": "사주 거의 안 씀",
      "21~40%": "사주 조금 씀",
      "41~60%": "통계와 사주 반반",
      "61~80%": "사주 많이 씀",
      "81~100%": "사주 강하게 씀",
    };
    const modeTags = portfolio.modeCounts
      .map((item) => `<span>${item.label} ${item.count}회</span>`)
      .join("");
    const windowTags = portfolio.windowCounts
      .map((item) => `<span>${item.label} ${item.count}회</span>`)
      .join("");
    const topMode = portfolio.modeCounts[0];
    const topWindow = portfolio.windowCounts[0];
    const topRange = portfolio.topRange;
    const topRangeLabel = topRange ? rangeLabels[topRange.label] ?? topRange.label : "";
    const summarySentence = topMode && topRange && topWindow
      ? `전체 ${portfolio.records.length}개 회차를 되돌려보면, 이 생년월일·출생시각 기준에서는 ${topMode.label}, ${topRangeLabel}, ${topWindow.label} 쪽이 가장 자주 가까웠습니다.`
      : "";
    const qualifyingSettingRows = (reverseSettings.length ? reverseSettings : [best])
      .slice(0, 5)
      .map(
        (item, index) => {
          return `
            <div>
              <span>${index + 1}</span>
              <strong>${modeName(item.mode)} · 사주 ${item.weight}% · ${settingWindowLabel(item)}</strong>
              <em>점수상 가까웠던 설정</em>
            </div>
          `;
        },
      )
      .join("");
    return `
        <div class="personal-portfolio-card">
          <div class="portfolio-head">
            <div>
              <span>개인별 후보 검증</span>
              <strong>${latestDraw.draw}회 최종 5장 검증</strong>
            </div>
            <b class="${statusClass}">${statusText}</b>
          </div>
        <p class="portfolio-note">회차 직전 데이터만 사용해 실제 최종 추천 5장을 다시 계산합니다.</p>
        <div class="portfolio-latest">
          <div>
            <span>${latestDraw.draw}회 당첨번호</span>
            <div class="ball-line compact-ball-line">${latestDraw.numbers.map(renderAuditBall).join("")}</div>
          </div>
        </div>
        <div class="portfolio-hit-location ${statusClass}">
          <span>최종 5장 결과</span>
          <strong>${hitLocationTitle}</strong>
          <p>${candidateLine}</p>
        </div>
        <div class="portfolio-setting-list">
          <strong>가장 가까웠던 설정</strong>
          ${qualifyingSettingRows}
        </div>
        <div class="portfolio-replay-card">
          <span>최종 5장 중 가장 많이 맞은 조합</span>
          <div class="ball-line compact-ball-line">${replayNumbers.map(renderAuditBall).join("")}</div>
          <strong>${replayText}</strong>
          <p>${replay ? `${latestDraw.draw}회 직전 데이터 기준 · ${replay.label}` : "회차 직전 후보를 다시 계산할 데이터가 부족합니다."}</p>
        </div>
        <div class="store-tags">
          <span>회차당 설정 ${formatNumber(portfolio.scanCount)}가지</span>
          <span>검증 회차 ${formatNumber(portfolio.records.length)}개</span>
          <span>최종 추천 5장 기준</span>
        </div>
        <details class="portfolio-draw-details">
          <summary>개인 재현 요약 보기</summary>
          <p class="portfolio-note">${summarySentence || "아직 요약할 회차가 부족합니다."}</p>
          <div class="portfolio-bars">
            ${portfolio.ranges
              .map(
                (range) => `
                  <div class="portfolio-bar-row">
                    <span>${rangeLabels[range.label] ?? range.label}</span>
                    <i><b style="width:${Math.max(6, (range.count / maxRange) * 100)}%"></b></i>
                    <strong>${range.count}회</strong>
                  </div>
                `,
              )
              .join("")}
          </div>
          <div class="store-tags">${modeTags}${windowTags}</div>
        </details>
        <details class="portfolio-draw-details">
          <summary>최근 회차별 자세히 보기</summary>
          <div class="portfolio-draw-list">
            ${portfolio.records
              .slice(-8)
              .reverse()
              .map((record) => {
                const item = record.best;
                return `
                  <div>
                    <strong>${record.draw.draw}회</strong>
                    <span>${modeName(item.mode)} · 사주 ${item.weight}% · ${settingWindowLabel(item)} · 점수상 가까웠던 설정</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        </details>
      </div>
    `;
  }

  function snapshotSettingLabel(snapshot) {
    const settings = snapshot.settings ?? {};
    return `최근 ${settings.recentWindow ?? "-"}회 · 사주 ${settings.sajuWeight ?? 0}% · ${modeName(
      settings.mode,
    )} · 자동 선별`;
  }

  function summarizeSnapshotGroup(snapshots, draw) {
    if (!snapshots.length) return null;
    const comparisons = snapshots.map((snapshot) => ({
      snapshot,
      result: compareSnapshotWithDraw(snapshot, draw),
    }));
    const exact = comparisons.find((item) => item.result.candidate);
    const best = comparisons
      .slice()
      .sort((a, b) => {
        return (
          b.result.maxOverlap - a.result.maxOverlap ||
          Number(b.result.bestMatch?.bonusMatch) - Number(a.result.bestMatch?.bonusMatch) ||
          (b.result.bestMatch?.s ?? 0) - (a.result.bestMatch?.s ?? 0)
        );
      })[0];
    const candidateTotal = snapshots.reduce(
      (sum, snapshot) => sum + (snapshot.candidates?.length ?? 0),
      0,
    );

    return {
      exact,
      best,
      candidateTotal,
      recordCount: snapshots.length,
    };
  }

  function renderSnapshotGroupRow(label, snapshots, draw) {
    const summary = summarizeSnapshotGroup(snapshots, draw);

    if (!summary) {
      return `
        <div class="candidate-scope-row is-empty">
          <div>
            <strong>${label}</strong>
            <span>저장된 추천 기록이 없습니다</span>
          </div>
          <b>확인 불가</b>
          <p>이 설정으로 추천을 생성한 기록이 이 브라우저에 아직 없습니다.</p>
        </div>
      `;
    }

    const bestMatch = summary.best.result.bestMatch;
    const exact = summary.exact;
    const bestNumbers = bestMatch?.n ?? [];
    const settingText = snapshotSettingLabel((exact ?? summary.best).snapshot);
    const exactText = exact
      ? `${snapshotSettingLabel(exact.snapshot)} 후보군에 정확한 6개 조합이 있었습니다.`
      : `${settingText}으로 만든 후보군에서는 정확한 6개 조합이 없었습니다. 대신 최대 ${summary.best.result.maxOverlap}개까지 맞았습니다.`;

    return `
      <div class="candidate-scope-row ${exact ? "is-hit" : "is-miss"}">
        <div>
          <strong>${label}</strong>
          <span>${formatNumber(summary.recordCount)}개 기록 · 후보 ${formatNumber(
            summary.candidateTotal,
          )}개 확인</span>
          <span>${settingText}</span>
        </div>
        <b>${exact ? "있음" : "없음"}</b>
        <p>${exactText}</p>
        <div class="mini-audit-balls">${bestNumbers.map(renderAuditBall).join("")}</div>
        <em>가장 가까운 조합 · ${summary.best.result.maxOverlap}개 일치${
          bestMatch?.bonusMatch ? " + 보너스 일치" : ""
        } · ${tierLabel(bestMatch?.tier)}</em>
      </div>
    `;
  }

  function renderSettingAdjustmentHint(draw, snapshot, saju) {
    const priorDraws = draws.filter((item) => item.draw < draw.draw);
    if (priorDraws.length < 30) return "";

    const windowSize = snapshot.settings?.recentWindow ?? (Number(recentWindow.value) || 50);
    const floor = autoScoreFloorFromLearning(getCachedLearningProfile());
    const statsBeforeDraw = buildStats(windowSize, priorDraws);
    const statOnlyMeta = scoreCombination(
      draw.numbers,
      buildNumberScores(statsBeforeDraw, saju, 0),
      statsBeforeDraw,
      saju,
      null,
    );
    const currentWeight = clamp(Number(sajuWeight.value) / 100 || 0, 0, 1);
    const sajuMeta = scoreCombination(
      draw.numbers,
      buildNumberScores(statsBeforeDraw, saju, currentWeight),
      statsBeforeDraw,
      saju,
      null,
    );
    const betterMeta =
      statOnlyMeta.practicalScore >= sajuMeta.practicalScore
        ? { label: "사주 0% 통계형", meta: statOnlyMeta }
        : { label: `사주 ${sajuWeight.value}% 반영형`, meta: sajuMeta };
    const floorText =
      betterMeta.meta.score >= floor
        ? `자동 선별 기준 안쪽에 들어오는 편이라, 이 번호가 빠진 이유는 후보를 몇 개까지 저장했는지와 랜덤 생성 폭의 영향이 큽니다.`
        : `자동 선별 기준보다 조금 바깥에 있어서, 다음 추천에서는 기준을 더 유연하게 잡도록 보정했습니다.`;

    return `
      <div class="candidate-setting-hint">
        <strong>어떤 설정이면 가까웠나</strong>
        <p>${draw.draw}회 당첨번호는 ${betterMeta.label} 설정에서 더 자연스럽게 들어오는 편입니다. 숫자 점수보다, 어떤 설정에서 후보권에 가까웠는지만 보시면 됩니다.</p>
        <p>${floorText}</p>
        <p>다음부터는 후보 저장 폭을 넓히고, 사주 반영 0%와 사주 반영값을 각각 한 번씩 생성해두면 어떤 쪽에서 더 가까웠는지 비교하기 좋습니다.</p>
      </div>
    `;
  }

  function renderCandidateAuditSummary(stats, saju) {
    const container = document.querySelector("#candidateAuditSummary");
    if (!container) return;

    const result = lottoState.lastResult;
    const latestDrawNo = Number(dataset.latestDraw ?? latest?.draw ?? 0);
    const nextDrawNo = latestDrawNo ? latestDrawNo + 1 : "-";
    const basisCount = recallProfile?.evaluatedDraws ?? Math.max(0, draws.length - 20);
    const topWindows = (recallProfile?.frontierHitWindowCounts ?? recallProfile?.bestWindowCounts ?? [])
      .slice(0, 3)
      .map((item) => {
        const label = item.window === "all" ? "전체 회차" : `최근 ${item.window}회`;
        return `<span>${label} ${item.rate}%</span>`;
      })
      .join("");
    const sumBands = recallProfile?.winningShape?.sumBand?.preferred
      ?.slice(0, 3)
      .map((item) => `${item.value}대`)
      .join(" · ");
    const oddBands = recallProfile?.winningShape?.odd?.preferred
      ?.slice(0, 2)
      .map((item) => `홀 ${item.value}`)
      .join(" · ");
    const lowBands = recallProfile?.winningShape?.low?.preferred
      ?.slice(0, 2)
      .map((item) => `저 ${item.value}`)
      .join(" · ");
    const tunedTags = [
      result?.filteredCount ? `<span>후보망 ${formatNumber(result.filteredCount)}개</span>` : "",
      result?.selectedCount ? `<span>최종 ${formatNumber(result.selectedCount)}장</span>` : "",
      topWindows,
    ].filter(Boolean).join("");

    container.innerHTML = `
      <div class="candidate-audit-empty next-draw-tuning">
        <strong>${nextDrawNo}회 후보망 튜닝</strong>
        <p>${latestDrawNo}회까지의 당첨번호 복기 기준을 다음 추천에 반영했습니다.</p>
        <div class="store-tags">${tunedTags}</div>
        <details class="portfolio-draw-details">
          <summary>복기 기준 보기</summary>
          <p class="portfolio-note">목표는 과거 당첨번호가 자주 보였던 모양을 우선 잡고, 그 안에서 후보 수를 줄인 뒤 최종 ${Number(setCount.value) || 5}장을 고르는 것입니다.</p>
          <div class="store-tags">
            <span>복기 회차 ${formatNumber(basisCount)}개</span>
            ${sumBands ? `<span>합 ${sumBands}</span>` : ""}
            ${oddBands ? `<span>${oddBands}</span>` : ""}
            ${lowBands ? `<span>${lowBands}</span>` : ""}
          </div>
        </details>
      </div>
    `;
    return;
  }

  function renderElementBars(saju) {
    const total = Object.values(saju.counts).reduce((sum, value) => sum + value, 0) || 1;
    const strongest = elementKeys.slice().sort((a, b) => saju.counts[b] - saju.counts[a])[0];
    const weakest = elementKeys.slice().sort((a, b) => saju.counts[a] - saju.counts[b])[0];
    const positions = {
      water: { x: 50, y: 16 },
      wood: { x: 82, y: 39 },
      fire: { x: 70, y: 78 },
      earth: { x: 30, y: 78 },
      metal: { x: 18, y: 39 },
    };
    const plainRoles = {
      self: { short: "비겁", plain: "나의 힘" },
      resource: { short: "인성", plain: "도움" },
      output: { short: "식상", plain: "표현" },
      wealth: { short: "재성", plain: "돈" },
      officer: { short: "관성", plain: "책임" },
    };
    const meanings = {
      wood: "성장",
      fire: "활기",
      earth: "안정",
      metal: "정리",
      water: "지혜",
    };
    const roleForElement = (key) => {
      if (key === saju.dayMaster.element) return plainRoles.self;
      if (key === saju.resourceElement) return plainRoles.resource;
      if (key === saju.outputElement) return plainRoles.output;
      if (key === saju.wealthElement) return plainRoles.wealth;
      if (key === saju.officerElement) return plainRoles.officer;
      return { short: "균형", plain: "균형" };
    };
    const line = (from, to, className) => {
      const a = positions[from];
      const b = positions[to];
      return `<line class="${className}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"></line>`;
    };
    const generatedLines = elementKeys.map((key) => line(key, generates[key], "generate-line")).join("");
    const controlledLines = elementKeys.map((key) => line(key, controls[key], "control-line")).join("");
    const nodes = elementKeys
      .map((key) => {
        const element = elements[key];
        const pct = (saju.counts[key] / total) * 100;
        const position = positions[key];
        const isFavored = saju.favored.includes(key);
        const role = roleForElement(key);
        return `
          <div class="element-node ${isFavored ? "is-favored" : ""}" style="--x:${position.x}%; --y:${position.y}%; --color:${element.color}; --fill-color:${element.color}33; --fill:${pct.toFixed(1)}%;">
            <span>${element.label}(${role.short})</span>
            <em>${meanings[key]} · ${role.plain}</em>
            <strong>${pct.toFixed(1)}%</strong>
          </div>
        `;
      })
      .join("");

    document.querySelector("#elementBars").innerHTML = `
      <div class="element-wheel-legend">
        <span><i class="legend-generate"></i>살려주는 흐름</span>
        <span><i class="legend-control"></i>눌러주는 흐름</span>
      </div>
      <div class="element-wheel" aria-label="오행 비율 원형표">
        <svg class="element-wheel-lines" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <marker id="arrow-generate" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
              <path d="M0,0 L5,2.5 L0,5 Z"></path>
            </marker>
            <marker id="arrow-control" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
              <path d="M0,0 L5,2.5 L0,5 Z"></path>
            </marker>
          </defs>
          <g>${generatedLines}</g>
          <g>${controlledLines}</g>
        </svg>
        ${nodes}
      </div>
      <p class="element-wheel-summary">월령과 지장간 등을 반영한 분포에서 ${elementLabel(strongest)} 비중이 가장 크고 ${elementLabel(weakest)} 비중이 가장 작습니다.</p>
      ${renderPillarChart(saju)}
      <p class="card-meta">일간 ${saju.dayMaster.stem}(${elementLabel(saju.dayMaster.element)}) · ${saju.monthCommand.enteredAtLabel} 절입 이후의 ${saju.monthCommand.branch}월 · ${saju.solarMonth.precision}</p>
      <p class="card-meta">${birthTimingNote(saju.birth.correction)}</p>`;
  }

  function renderTags(items) {
    return `<div class="tag-line">${items
      .map((item) => `<span class="element-tag">${item}</span>`)
      .join("")}</div>`;
  }

  function friendlyTenGod(label) {
    return (
      {
        비견: "내 고집과 추진력",
        겁재: "경쟁심과 승부욕",
        식신: "아이디어와 표현력",
        상관: "튀는 감각과 변칙성",
        편재: "기회 포착과 큰돈 감각",
        정재: "현실적인 돈 관리",
        편관: "압박을 뚫는 힘",
        정관: "규칙과 안정감",
        편인: "직감과 독특한 판단",
        정인: "도움과 회복력",
      }[label] ?? label
    );
  }

  function renderInteractionTags(saju) {
    const tags = [
      ...saju.interactions.supportItems.slice(0, 4).map((item) => item.label),
      ...saju.interactions.tensionItems.slice(0, 3).map((item) => item.label),
      ...saju.interactions.stars.slice(0, 4).map((star) => star.label),
    ];
    if (!tags.length) return `<p>눈에 띄는 합충이나 대표 신살이 강하게 잡히지는 않습니다.</p>`;
    return renderTags(tags.slice(0, 8));
  }

  function interactionPlainText(saju) {
    const supportCount = saju.interactions.supportItems.length;
    const tensionCount = saju.interactions.tensionItems.length;
    const starLabels = saju.interactions.stars.map((star) => star.type);
    const supportText = supportCount
      ? `합이나 삼합처럼 기운이 모이는 흐름이 ${supportCount}개 보입니다.`
      : "기운이 크게 한쪽으로 모이는 합은 약한 편입니다.";
    const tensionText = tensionCount
      ? `충·형·해·파처럼 긴장을 만드는 흐름도 ${tensionCount}개 있어, 한 작용만으로 길흉을 단정하지 않고 위치와 반복 여부를 함께 봅니다.`
      : "부딪히는 흐름은 크지 않아 보완 오행을 비교적 편하게 씁니다.";
    const starText = starLabels.length
      ? `대표 신살은 ${starLabels.join(", ")}이 잡힙니다.`
      : "대표 신살은 강하게 드러난 항목만 따로 표시합니다.";
    return `${supportText} ${tensionText} ${starText}`;
  }

  function annualFlowText(saju) {
    const flow = saju.annualFlow;
    const yearHelpful = saju.favored.includes(flow.year.stemElement) || saju.favored.includes(flow.year.branchElement);
    const monthHelpful =
      saju.favored.includes(flow.month.stemElement) || saju.favored.includes(flow.month.branchElement);
    const dayHelpful = saju.favored.includes(flow.day.stemElement) || saju.favored.includes(flow.day.branchElement);
    const fitText =
      yearHelpful || monthHelpful || dayHelpful
        ? "대운·세운·월운·일진 안에 보완 오행이 일부 들어와 있어, 사주 반영 번호는 그 기운을 약하게 더 반영합니다."
        : "올해 흐름은 보완 오행과 완전히 같지는 않아, 사주 반영 번호는 과거 당첨분포를 더 우선합니다.";
    return `${flow.year.name}년(${friendlyTenGod(flow.yearTenGod)}), ${flow.month.name}월(${friendlyTenGod(
      flow.monthTenGod,
    )}), 오늘 ${flow.day.name}일(${friendlyTenGod(flow.dayTenGod)}) 흐름입니다. ${fitText}`;
  }

  function majorLuckText(saju) {
    const luck = saju.majorLuck;
    const current = luck.current;
    const directionNote = luck.provisional
      ? "성별을 선택하지 않아 순행 기준으로 임시 표시합니다. 성별을 선택하면 대운 방향이 확정됩니다."
      : `${genderLabel(luck.gender)} · ${stems[mod(saju.solarYear - 4, 10)]?.[0] ?? ""}년 기준 ${luck.directionLabel}으로 봅니다.`;
    const currentText = current
      ? `현재 대운은 ${current.pillar.name}운(${current.startAgeText}~${current.endAgeText})으로 봅니다.`
      : "현재 대운은 계산 대기 상태입니다.";
    return `${directionNote} 출생 시점에서 ${luck.targetTermLabel}까지의 거리를 3일 1년 기준으로 환산해 ${luck.startAgeText} 전후부터 대운이 시작됩니다. ${currentText}`;
  }

  function renderMajorLuckTags(saju) {
    const currentIndex = saju.majorLuck.current?.index;
    return `<div class="luck-cycle-row">${saju.majorLuck.cycles
      .slice(0, 5)
      .map((cycle) => {
        const active = cycle.index === currentIndex ? " is-active" : "";
        return `<span class="luck-cycle${active}"><b>${cycle.pillar.name}</b><em>${cycle.startAgeText}</em></span>`;
      })
      .join("")}</div>`;
  }

  function renderYongsinTags(saju) {
    return `<div class="yongsin-list">${saju.yongsin
      .map(
        (item) => `
          <div>
            <strong>${item.title} · ${elementLabel(item.element)}</strong>
            <p>${item.reason}${item.consensus ? ` 판단 일치 ${item.consensus}/3` : ""}</p>
          </div>
        `,
      )
      .join("")}</div>`;
  }

  function sajuNumberHints(saju, limit = 12) {
    return Array.from({ length: 45 }, (_, index) => index + 1)
      .map((number) => {
        const blend = numberElementBlend(number);
        const score = elementKeys.reduce(
          (sum, key) => sum + blend[key] * (saju.usefulScores[key] ?? 0),
          0,
        );
        return { number, score };
      })
      .sort((a, b) => b.score - a.score || a.number - b.number)
      .slice(0, limit)
      .map((item) => item.number);
  }

  function renderMiniBalls(numbers) {
    return `<div class="mini-audit-balls">${numbers.map(renderAuditBall).join("")}</div>`;
  }

  function renderPillarChart(saju) {
    const labels = {
      hour: "생시",
      day: "생일",
      month: "생월",
      year: "생년",
    };
    const ordered = saju.pillars.slice().reverse();
    const stemTenGod = (pillar) => pillar.kind === "day" ? "일간" : tenGodLabels[tenGod(saju.dayStemIndex, pillar.stemIndex)];
    const branchTenGod = (pillar) => {
      const mainHidden = hiddenStems[pillar.branchIndex]?.[0]?.stem ?? pillar.stemIndex;
      return tenGodLabels[tenGod(saju.dayStemIndex, mainHidden)];
    };
    const cell = (pillar, type) => {
      const elementKey = type === "stem" ? pillar.stemElement : pillar.branchElement;
      const value = type === "stem" ? pillar.stemName : pillar.branchName;
      const role = type === "stem" ? stemTenGod(pillar) : branchTenGod(pillar);
      return `
        <div class="pillar-cell" style="--pillar-color:${elements[elementKey].color}">
          <strong>${value}</strong>
          <span>${role}</span>
        </div>
      `;
    };

    return `
      <div class="pillar-chart" style="--pillar-columns:${ordered.length}">
        <div class="pillar-row pillar-head">
          ${ordered.map((pillar) => `<span>${labels[pillar.kind]}</span>`).join("")}
        </div>
        <div class="pillar-row">
          ${ordered.map((pillar) => cell(pillar, "stem")).join("")}
        </div>
        <div class="pillar-row">
          ${ordered.map((pillar) => cell(pillar, "branch")).join("")}
        </div>
      </div>
    `;
  }

  function renderSajuReading(saju) {
    const strengthLabel = {
      weak: "신약, 내 기운을 조금 보태면 편한 편",
      balanced: "중화권, 한쪽으로 크게 치우치지 않은 편",
      strong: "신강, 내 기운이 강한 편",
    }[saju.strength];
    const favored = saju.favored.map((key) => `${elementLabel(key)} 기운`);
    const strongest = Object.entries(saju.counts).sort((a, b) => b[1] - a[1])[0];
    const weakest = Object.entries(saju.counts).sort((a, b) => a[1] - b[1])[0];
    const topTenGods = saju.topTenGods
      .slice(0, 3)
      .map((item) => friendlyTenGod(item.label));
    const modeIntro = {
      balance: `지금은 전체 균형을 먼저 봅니다. 강한 ${elementLabel(
        strongest[0],
      )} 기운은 조금 덜어내고, 약한 ${elementLabel(weakest[0])} 쪽을 채우는 식입니다.`,
      wealth: `재성 강화형은 돈을 쓰고 결정하는 감각을 더 봅니다. 당신에게 금전 테마로 읽히는 기운은 ${elementLabel(
        saju.wealthElement,
      )}이라서 이 흐름을 조금 더 살립니다.`,
      climate: `조후 균형형은 태어난 계절의 차갑고 뜨거운 느낌을 봅니다. 계절감이 한쪽으로 치우치지 않도록 ${elementLabel(
        saju.climateElement ?? saju.favored[0],
      )} 기운을 더 챙깁니다.`,
    }[interpretationMode.value];
    const correctionText = saju.birth.correction?.unknownHour
      ? "시각 모름으로 시간 기둥은 제외해 봅니다."
      : `${saju.birth.correction.place.label} 기준 ${saju.birth.correction.correctionEnabled ? "경도·균시차·서머타임을 나눈 진태양시 보정 적용" : "진태양시 보정 꺼짐"} · ${saju.birth.correction.midnightRule === "traditional" ? "전통 자시" : "야자시/조자시"} 방식입니다.`;
    const original = saju.birth.correction?.original;
    const calendarText = original?.calendar === "lunar"
      ? `음력 ${isoFromParts(original.input.year, original.input.month, original.input.day)}로 입력했고, 양력 ${isoFromParts(original.year, original.month, original.day)}로 변환해 명식을 계산했습니다.`
      : `양력 ${isoFromParts(original.year, original.month, original.day)} 기준으로 명식을 계산했습니다.`;
    const termText = `${saju.monthCommand.enteredAtLabel || saju.monthCommand.term} 이후 태어난 것으로 보아 ${saju.monthCommand.branch}월령으로 계산했습니다. 다음 절기는 ${saju.monthCommand.nextTermLabel || "계산 중"}입니다.`;
    const interactionText = interactionPlainText(saju);
    const flowText = annualFlowText(saju);
    const majorLuckReading = majorLuckText(saju);

    document.querySelector("#sajuReading").innerHTML = `
      ${renderPillarChart(saju)}
      <div class="reading-row">
        <span>달력 기준</span>
        <p>${calendarText}</p>
      </div>
      <div class="reading-row">
        <span>절기 기준</span>
        <p>${termText}</p>
      </div>
      <div class="reading-row">
        <span>시간 보정</span>
        <p>${correctionText}</p>
      </div>
      <div class="reading-row reading-story">
        <span>풀이</span>
        <p>당신은 ${elementLabel(saju.dayMaster.element)} 기운을 중심으로 보고, 전체 힘은 ${strengthLabel}에 가깝습니다. ${modeIntro}</p>
      </div>
      <div class="reading-row">
        <span>격국</span>
        <p>${saju.gyeok.name}입니다. ${saju.gyeok.text}</p>
      </div>
      <div class="reading-row">
        <span>강한 점</span>
        <p>${topTenGods.join(", ")} 쪽이 눈에 띕니다. 선택할 때는 이 장점을 살리되 한쪽으로 몰리지 않게 보는 편이 좋습니다.</p>
      </div>
      <div class="reading-row">
        <span>용신 후보</span>
        <p>${favored.join(", ")}을 보완 후보로 봅니다. 자동 구매 시점은 이 기운과 재성 흐름이 함께 맞는 때를 찾습니다.</p>
        ${renderYongsinTags(saju)}
      </div>
      <div class="reading-row">
        <span>합충·신살</span>
        <p>${interactionText}</p>
        ${renderInteractionTags(saju)}
      </div>
      <div class="reading-row">
        <span>대운</span>
        <p>${majorLuckReading}</p>
        ${renderMajorLuckTags(saju)}
      </div>
      <div class="reading-row">
        <span>세운·일진</span>
        <p>${flowText}</p>
      </div>
    `;
  }

  function renderProfessionalSajuReading(saju) {
    const strengthLabel = {
      weak: "일간의 힘이 다소 약한 편",
      balanced: "중화권에 가까운 편",
      strong: "일간의 힘이 강하게 잡히는 편",
    }[saju.strength] ?? "균형을 함께 살펴볼 필요가 있는 편";
    const strongest = Object.entries(saju.counts).sort((a, b) => b[1] - a[1])[0] ?? ["wood", 0];
    const weakest = Object.entries(saju.counts).sort((a, b) => a[1] - b[1])[0] ?? ["water", 0];
    const favored = saju.favored.map((key) => `${elementLabel(key)} 기운`);
    const topTenGods = saju.topTenGods
      .slice(0, 3)
      .map((item) => `${friendlyTenGod(item.label)} ${item.percentage ?? 0}%`)
      .join(", ");
    const original = saju.birth.correction?.original;
    const calendarText =
      original?.calendar === "lunar"
        ? `음력 ${isoFromParts(original.input.year, original.input.month, original.input.day)} 입력을 양력 ${isoFromParts(
            original.year,
            original.month,
            original.day,
          )} 기준으로 바꾸어 봅니다.`
        : `양력 ${isoFromParts(original.year, original.month, original.day)} 기준으로 봅니다.`;
    const correctionText = saju.birth.correction?.unknownHour
      ? "출생시각을 모르는 조건이므로 시주는 참고값으로 낮추어 봅니다."
      : `${saju.birth.correction.place.label} 기준 ${
          saju.birth.correction.correctionEnabled
            ? "경도·균시차·서머타임을 나눈 진태양시 보정을 적용"
            : "진태양시 보정을 적용하지 않음"
        } · ${saju.birth.correction.midnightRule === "traditional" ? "전통 자시" : "야자시/조자시"} 기준입니다.`;
    const termText = `${saju.monthCommand.enteredAtLabel || saju.monthCommand.term} 이후 태어난 것으로 보아 ${
      saju.monthCommand.branch
    }월령으로 잡습니다. 다음 절기는 ${saju.monthCommand.nextTermLabel || "계산 중"}입니다.`;
    const modeLabel =
      {
        balance: "중화 보완형",
        wealth: "재성 강화형",
        climate: "조후 균형형",
      }[interpretationMode.value] ?? "중화 보완형";
    const flowText = annualFlowText(saju);
    const majorLuckReading = majorLuckText(saju);
    const interactionText = interactionPlainText(saju);
    const ruleCount = sajuReferenceData.expertRules?.rules?.length ?? 0;
    const strengthPct = Math.round((saju.strengthRatio ?? 0.5) * 100);
    const strengthEvidence = saju.strengthAnalysis?.evidence?.join(" ") ?? "월령과 오행 분포를 함께 비교했습니다.";
    const elementRatioText = elementKeys
      .map((key) => `${elementLabel(key)} ${saju.elementPercentages?.[key] ?? 0}%`)
      .join(" · ");
    const methodElements = (method) =>
      (saju.yongsinDecision?.methods?.[method] ?? []).map((key) => elementLabel(key)).join("·") || "추가 판단 필요";

    const sections = [
      {
        title: "원국 구조 요약",
        body: `이 앱의 해석 기준에서는 ${calendarText} ${termText} ${correctionText} 명식은 ${saju.pillarText}로 계산됩니다. 월령의 ${saju.gyeok.selectionMethod} 기준으로 ${saju.gyeok.name}을 ${saju.gyeok.confidence} 후보로 봅니다.`,
      },
      {
        title: "일간 상태",
        body: `일간은 ${elementLabel(saju.dayMaster.element)} 기운으로 보고, 전체 힘은 ${strengthLabel}(생조 비율 ${strengthPct}%, 판단 신뢰 ${saju.strengthAnalysis?.confidence ?? "보통"})입니다. ${strengthEvidence} ${
          topTenGods ? `${topTenGods} 흐름이 눈에 들어옵니다.` : "십성의 우세는 한쪽으로 강하게 단정하기보다 전체 균형을 함께 봅니다."
        } 이 부분은 성향을 단정하기보다 선택 방식과 집중력이 어디로 기울기 쉬운지 보는 기준입니다.`,
      },
      {
        title: "오행 균형",
        body: `원국에서는 ${elementLabel(strongest[0])} 기운이 비교적 강하고, ${elementLabel(
          weakest[0],
        )} 기운은 보완 후보로 봅니다. 비율은 ${elementRatioText}입니다. 강한 기운은 장점으로 쓰되 과해지면 판단이 한쪽으로 몰릴 수 있고, 약한 기운은 생활 리듬과 선택 방식에서 보충하는 쪽이 좋습니다.`,
      },
      {
        title: "용신/희신 방향",
        body: `억부 후보는 ${methodElements("eokbu")}, 조후 후보는 ${methodElements("johu")}, 격국 보조 후보는 ${methodElements("gyeok")}입니다. 세 방법의 교집합과 원국 분포를 합쳐 ${favored.join(", ")}을 우선 보완 방향으로 잡으며, 종합 판단은 ${saju.yongsinDecision?.confidence ?? "탐색적"}입니다.`,
        extra: renderYongsinTags(saju),
      },
      {
        title: "합충·형해파",
        body: interactionText,
        extra: renderInteractionTags(saju),
      },
      {
        title: "현재 운 흐름",
        body: `${majorLuckReading} ${flowText} 운의 흐름은 좋은 일과 주의할 일을 단정하는 용도가 아니라, 선택을 서두를 때와 차분히 다듬을 때를 구분하는 참고 기준입니다.`,
        extra: renderMajorLuckTags(saju),
      },
      {
        title: "재물운/선택운",
        body: `재물운은 ${elementLabel(saju.wealthElement)} 기운만 따로 떼어 보지 않고, 일간의 힘과 식상 흐름, 현재 운의 보조 여부를 함께 봅니다. 이 명식에서는 기회 포착 감각을 살리되 한 번에 몰아가기보다 분산해서 고르는 방식이 안정적으로 읽힙니다.`,
      },
      {
        title: "적성·생활 리듬",
        body: `${topTenGods || "십성의 전체 배치"}를 생활 역할과 연결해 봅니다. 강한 ${elementLabel(strongest[0])} 기운은 장점으로 쓰되 속도를 조절하고, 약한 ${elementLabel(weakest[0])} 기운은 일·휴식·관계의 리듬에서 보완하는 편이 좋습니다. 건강 진단이 아니라 생활 균형을 살피는 참고 해석입니다.`,
      },
      {
        title: "로또 추천에 반영된 부분",
        body: `${modeLabel}으로 살핀 원국과 목표 추첨일의 간지를 최근 번호 흐름과 함께 반영합니다. 선택한 게임끼리 1·2등 당첨 경우가 겹치지 않는 범위에서 번호를 고릅니다.`,
      },
      {
        title: "주의 문구",
        body: `사주 해석은 학파별 차이가 있을 수 있으며, ${ruleCount}개의 내부 상담형 규칙은 판단을 돕는 보조 기준입니다. 복권 번호는 추첨 결과를 보장하지 않으므로, 이 해석은 무리한 구매가 아니라 선택을 정리하는 참고 리포트로 보아 주세요.`,
      },
    ];

    document.querySelector("#sajuReading").innerHTML = `
      ${renderPillarChart(saju)}
      <div class="expert-report">
        ${sections
          .map(
            (section) => `
              <div class="reading-row reading-story">
                <span>${section.title}</span>
                <p>${section.body}</p>
                ${section.extra ?? ""}
              </div>
            `,
          )
          .join("")}
        <div class="reading-row">
          <span>합충·신살</span>
          <p>${interactionText}</p>
          ${renderInteractionTags(saju)}
        </div>
      </div>
    `;
  }

  function renderMappingReading(saju, result) {
    const { target, scores, history } = result;
    const ranked = scores.slice(1)
      .sort((a, b) => b.sajuScore - a.sajuScore || a.number - b.number)
      .slice(0, 6)
      .map((entry) => entry.number);
    const cycle = target.cycle ? ` · 대운 ${target.cycle.pillar.name}` : "";
    const favored = saju.favored.map(elementLabel).join("·");
    document.querySelector("#mappingReading").innerHTML = `
      <div class="reading-row">
        <span>${ignoreSaju.checked ? "참고 명식" : "내 사주"}</span>
        <p>일간 ${saju.dayMaster.stem}(${elementLabel(saju.dayMaster.element)}) · 보완 오행 ${favored}</p>
      </div>
      <div class="reading-row">
        <span>추첨일 간지</span>
        <p>연 ${target.year.name} · 월 ${target.month.name} · 일 ${target.day.name}${cycle}</p>
      </div>
      <div class="reading-row">
        <span>이 명식과 어울리는 번호</span>
        <p>원국의 오행과 추첨일 기운을 함께 반영한 사주 점수 상위 6개입니다.</p>
        ${renderMiniBalls(ranked)}
      </div>
      <div class="reading-row">
        <span>조합 선택 기준</span>
        <p>1·2등 당첨 경우가 서로 겹치지 않는 범위에서 사주와 번호 흐름을 같은 비중으로 반영합니다.
          ${history.count ? "번호 흐름은 본번호·보너스번호가 나온 빈도와 기간 전·후반의 출현율 변화를 봅니다." : "추첨 기록이 없어 이번에는 사주가 번호 선택을 결정합니다."}</p>
      </div>`;
  }

  function renderPreviousDrawAudit() {
    const container = document.querySelector("#previousDrawAudit");
    if (!container) return;
    const draw = latest;

    if (!draw || draws.length < 25) {
      container.innerHTML = "";
      return;
    }

    window.clearTimeout(lottoState.previousAuditTimer);
    container.innerHTML = `
      <div class="previous-audit-card is-loading">
        <strong>직전 회차 최종 5장 복기</strong>
        <p>${draw.draw}회 직전에 추천됐을 5장을 다시 계산하는 중입니다.</p>
      </div>
    `;

    const generation = lottoState.generation;
    lottoState.previousAuditTimer = window.setTimeout(() => runWhenIdle(() => {
      if (generation !== lottoState.generation) return;
      const replay = replayBestCandidateForDraw(draw, currentReplaySetting());
      const best = replay?.result?.selectedPoolBestMatch;

      if (!best?.n?.length) {
        container.innerHTML = `
          <div class="previous-audit-card">
            <strong>직전 회차 최종 5장 복기</strong>
            <p>아직 최종 추천 5장을 재현하지 못했습니다.</p>
          </div>
        `;
        return;
      }

      const prizeText = lottoTierPrizeText(best.tier, draw);
      const matchText = `${best.matchCount}개 일치${best.bonusMatch ? " + 보너스 일치" : ""}`;
      const exactText = replay?.result?.finalRecommendationHasExact
        ? "1등 당첨번호 6개 조합이 최종 5장 안에 있었습니다."
        : "1등 당첨번호 6개 조합은 최종 5장에 없었습니다.";

      container.innerHTML = `
        <div class="previous-audit-card">
          <div>
            <span>${draw.draw}회 직전 복기</span>
            <strong>최종 5장 중 최다 일치 조합</strong>
            <p>${exactText}</p>
          </div>
          <div class="previous-audit-balls">${best.n.map(renderAuditBall).join("")}</div>
          <div class="previous-audit-meta">
            <span>${matchText}</span>
            <span>${tierLabel(best.tier)} · ${prizeText}</span>
            <span>최종 추천 ${formatNumber(replay?.result?.counts?.selected ?? 0)}장 기준</span>
          </div>
        </div>
      `;
    }, 1800), 1200);
  }

  const wealthTenGodKeys = new Set(["directWealth", "indirectWealth"]);
  const outputTenGodKeys = new Set(["eating", "hurting"]);
  const supportTenGodKeys = new Set(["friend", "rival", "directResource", "indirectResource"]);

  function purchasePolicy(game) {
    return game === "pension"
      ? { weekday: 4, hour: 17, minute: 0, label: "목요일 17시 판매 마감" }
      : { weekday: 6, hour: 20, minute: 0, label: "토요일 20시 판매 마감" };
  }

  function nextPurchaseDeadline(game, now = new Date()) {
    const policy = purchasePolicy(game);
    const deadline = new Date(now);
    deadline.setHours(policy.hour, policy.minute, 0, 0);
    deadline.setDate(deadline.getDate() + mod(policy.weekday - deadline.getDay(), 7));
    if (deadline.getTime() - now.getTime() < 90 * 60000) deadline.setDate(deadline.getDate() + 7);
    return { ...policy, deadline };
  }

  function pensionBirthForSaju() {
    const text = normalizeBirthDateText(pensionBirthDate?.value);
    const parts = text ? validatedBirthDate(text) : selectedBirthDateParts();
    return parts && parseBirth(parts);
  }

  function tenGodWealthValue(key) {
    if (key === "directWealth") return 1;
    if (key === "indirectWealth") return 0.94;
    if (key === "eating") return 0.56;
    if (key === "hurting") return 0.5;
    if (supportTenGodKeys.has(key)) return 0.24;
    return 0.08;
  }

  function hiddenWealthValue(saju, branchIndex) {
    const hidden = hiddenStems[mod(branchIndex, 12)] ?? [];
    const total = hidden.reduce((sum, item) => sum + item.weight, 0) || 1;
    return hidden.reduce((sum, item) => {
      return sum + tenGodWealthValue(tenGod(saju.dayStemIndex, item.stem)) * item.weight;
    }, 0) / total;
  }

  function flowRelationValue(saju, branchIndex) {
    let value = 0;
    for (const pillar of saju.pillars) {
      if (matchingPairRule(branchCombinationRules, pillar.branchIndex, branchIndex)) value += 0.12;
      if (matchingPairRule(branchClashRules, pillar.branchIndex, branchIndex)) value -= 0.11;
      if (matchingPairRule(branchHarmRules, pillar.branchIndex, branchIndex)) value -= 0.07;
      if (matchingPairRule(branchDestructionRules, pillar.branchIndex, branchIndex)) value -= 0.04;
    }
    return clamp(0.5 + value, 0, 1);
  }

  function pillarUsefulFit(saju, pillar) {
    const maximum = Math.max(...Object.values(saju.usefulScores), 0.01);
    const stemFit = saju.usefulScores[pillar.stemElement] / maximum;
    const branchFit = saju.usefulScores[pillar.branchElement] / maximum;
    return clamp(stemFit * 0.58 + branchFit * 0.42);
  }

  function buildWeeklyWealthMoment(saju, game = "lotto", now = new Date()) {
    const policy = nextPurchaseDeadline(game, now);
    const candidates = [];
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    for (let offset = 0; offset <= 7; offset += 1) {
      const day = new Date(start);
      day.setDate(start.getDate() + offset);
      if (day > policy.deadline) break;
      const dayPillar = buildFlowPillar("day", day);

      for (const slot of hourBranches) {
        const [hour, minute] = slot.midpoint.split(":").map(Number);
        if (hour < 6 || hour > 22) continue;
        const at = new Date(day);
        at.setHours(hour, minute, 0, 0);
        if (at <= now || at >= policy.deadline) continue;

        const hourStem = mod((dayPillar.stemIndex % 5) * 2 + slot.branch, 10);
        const hourPillar = makePillar("hour", hourStem, slot.branch);
        const dayTenGod = tenGod(saju.dayStemIndex, dayPillar.stemIndex);
        const hourTenGod = tenGod(saju.dayStemIndex, hourPillar.stemIndex);
        const dayWealth = tenGodWealthValue(dayTenGod);
        const hourWealth = tenGodWealthValue(hourTenGod);
        const hiddenWealth =
          hiddenWealthValue(saju, dayPillar.branchIndex) * 0.56 +
          hiddenWealthValue(saju, hourPillar.branchIndex) * 0.44;
        const usefulFit =
          pillarUsefulFit(saju, dayPillar) * 0.58 + pillarUsefulFit(saju, hourPillar) * 0.42;
        const relationFit =
          flowRelationValue(saju, dayPillar.branchIndex) * 0.62 +
          flowRelationValue(saju, hourPillar.branchIndex) * 0.38;
        const flowElements = [
          dayPillar.stemElement,
          dayPillar.branchElement,
          hourPillar.stemElement,
          hourPillar.branchElement,
        ];
        const wealthElementHits = flowElements.filter((element) => element === saju.wealthElement).length;
        const supportElementHits = flowElements.filter((element) =>
          [saju.dayMaster.element, saju.resourceElement].includes(element),
        ).length;
        const directOutputToWealth =
          (outputTenGodKeys.has(dayTenGod) && wealthTenGodKeys.has(hourTenGod)) ||
          (wealthTenGodKeys.has(dayTenGod) && outputTenGodKeys.has(hourTenGod));
        const eventProductiveChain = clamp(
          (directOutputToWealth ? 0.72 : 0) +
            (outputTenGodKeys.has(dayTenGod) || outputTenGodKeys.has(hourTenGod) ? 0.18 : 0) +
            hiddenWealth * 0.1,
        );
        const productiveChain = clamp(
          eventProductiveChain * 0.68 + (saju.wealthProfile?.productiveChain ?? 0.5) * 0.32,
        );
        const supportFit =
          saju.strength === "weak" ? clamp(supportElementHits / 2) : clamp(0.55 + usefulFit * 0.45);
        const capacity = saju.wealthProfile?.capacity ?? (saju.strength === "weak" ? 0.62 : 0.9);
        const wealthConfidence = saju.wealthProfile?.confidenceScore ?? 0.62;
        const interpretationConfidence = saju.interpretationDimensions?.confidenceScore ?? 0.58;
        const profileConfidence = clamp(wealthConfidence * 0.68 + interpretationConfidence * 0.32);
        const natalReadiness = saju.wealthProfile?.natalReadiness ?? 0.55;
        const currentReadiness = saju.wealthProfile?.currentReadiness ?? natalReadiness;
        const contextRaw = clamp(
          (saju.wealthProfile?.timingScore ?? 0.5) * 0.58 +
            (saju.wealthProfile?.yongsinAlignment ?? usefulFit) * 0.42,
        );
        const contextFit = clamp(0.5 + (contextRaw - 0.5) * profileConfidence);
        const unsupportedWealth =
          saju.strength === "weak" && wealthElementHits >= 2 && supportElementHits === 0;
        const lowCapacityWealth =
          wealthElementHits > 0 && capacity < 0.65 && supportFit < 0.5;
        const overloadPenalty = unsupportedWealth ? 0.16 : lowCapacityWealth ? 0.08 : 0;
        const rawScore =
          (dayWealth * 0.09 +
            hourWealth * 0.08 +
            hiddenWealth * 0.05 +
            productiveChain * 0.22 +
            usefulFit * 0.16 +
            supportFit * 0.14 +
            contextFit * 0.14 +
            relationFit * 0.12) *
            (0.68 + capacity * 0.17 + currentReadiness * 0.15) -
          overloadPenalty;
        const raw = clamp(0.5 + (rawScore - 0.5) * (0.58 + profileConfidence * 0.42));

        candidates.push({
          game,
          at,
          date: day,
          dayPillar,
          hourPillar,
          slot,
          dayTenGod,
          hourTenGod,
          raw,
          usefulFit,
          relationFit,
          eventProductiveChain,
          productiveChain,
          supportFit,
          contextFit,
          capacity,
          profileConfidence,
          interpretationConfidence,
          interpretationDimensions: saju.interpretationDimensions,
          natalReadiness,
          currentReadiness,
          overloadPenalty,
          modelVersion: "wealth-capacity-chain-v4",
          policy,
        });
      }
    }

    const ranked = candidates.sort((left, right) => right.raw - left.raw || left.at - right.at);
    const best = ranked[0];
    if (!best) return null;
    const runnerUp = ranked.find((item) => dateToIso(item.date) !== dateToIso(best.date)) ?? ranked[1] ?? null;
    const reasons = [];
    if (wealthTenGodKeys.has(best.dayTenGod)) {
      reasons.push(`${best.dayPillar.name} 일진의 ${tenGodLabels[best.dayTenGod]} 기운이 재물 판단을 돕는 흐름`);
    }
    if (wealthTenGodKeys.has(best.hourTenGod)) {
      reasons.push(`${best.hourPillar.name} 시진의 ${tenGodLabels[best.hourTenGod]} 기운이 결제 시점에 겹치는 흐름`);
    }
    if (best.productiveChain >= 0.58) reasons.push("식상에서 재성으로 이어지는 활동·결실 흐름이 갖춰진 시점");
    if (saju.strength === "weak" && best.supportFit >= 0.5) {
      reasons.push("약한 일간을 먼저 받쳐 재성을 감당할 여지를 확보한 시점");
    }
    if (!reasons.length) {
      reasons.push("원국 용희신과 대운·세운·월운의 재물 흐름이 함께 맞는 시점");
    }
    if (best.relationFit >= 0.62) reasons.push("원국 지지와의 합·보완이 충·해보다 우세한 시점");
    if (reasons.length < 3) reasons.push(`${saju.wealthProfile?.strategy ?? "재성과 보완 기운을 함께 보는 방식"}`);

    return {
      ...best,
      rank: 1,
      reasons: reasons.slice(0, 3),
      runnerUp,
      key: `${game}|${dateToIso(best.date)}|${best.slot.branch}|${best.dayPillar.name}|${best.hourPillar.name}`,
    };
  }

  function applyWealthMomentToSaju(saju, moment) {
    if (!moment) return saju;
    const usefulScores = { ...saju.usefulScores };
    const confidenceScale = 0.68 + (moment.profileConfidence ?? 0.62) * 0.22;
    const readinessScale = 0.75 + (moment.currentReadiness ?? 0.55) * 0.25;
    const adjustmentScale = confidenceScale * readinessScale;
    flowBoost(usefulScores, moment.dayPillar, 0.13 * adjustmentScale);
    flowBoost(usefulScores, moment.hourPillar, 0.1 * adjustmentScale);
    (saju.wealthProfile?.favoredElements ?? saju.favored).forEach((element, index) => {
      usefulScores[element] += ([0.11, 0.08, 0.045, 0.025][index] ?? 0.015) * adjustmentScale;
    });
    if (saju.strength === "weak") {
      usefulScores[saju.resourceElement] += 0.13 * adjustmentScale;
      usefulScores[saju.dayMaster.element] += 0.09 * adjustmentScale;
      usefulScores[saju.outputElement] += 0.04 * adjustmentScale;
      usefulScores[saju.wealthElement] +=
        (moment.supportFit >= 0.55 ? 0.055 : 0.025) * adjustmentScale;
    } else {
      usefulScores[saju.outputElement] += 0.1 * adjustmentScale;
      usefulScores[saju.wealthElement] += 0.13 * adjustmentScale;
    }
    const favored = elementKeys.slice().sort((left, right) => usefulScores[right] - usefulScores[left]);
    return {
      ...saju,
      usefulScores,
      timingScores: { ...usefulScores },
      favored: favored.slice(0, 3),
      wealthMoment: moment,
    };
  }

  function pensionMomentLuckyDigits(moment, birthDigits) {
    if (!moment) return birthDigits;
    const source = [
      moment.dayPillar.stemIndex,
      moment.dayPillar.branchIndex,
      moment.hourPillar.stemIndex,
      moment.hourPillar.branchIndex,
      ...birthDigits,
    ];
    const picks = new Set(source.map((value) => mod(Number(value), 10)));
    for (let digit = 0; picks.size < 5 && digit <= 9; digit += 1) picks.add(digit);
    return [...picks].slice(0, 5);
  }

  function wealthMomentRange(moment) {
    if (!moment) return "";
    if (moment.slot.branch === 3) return "06:00~07:29";
    if (
      moment.game === "pension" &&
      dateToIso(moment.date) === dateToIso(moment.policy.deadline) &&
      moment.slot.branch === 8
    ) {
      return "15:30~16:59";
    }
    return moment.slot.range;
  }

  function renderWealthMoment(container, moment, game = "lotto") {
    if (!container || !moment) return;
    const runnerUpText = moment.runnerUp
      ? `차선 시점은 ${formatDay(moment.runnerUp.date)} ${wealthMomentRange(moment.runnerUp)}입니다.`
      : "";
    const configuredCount = game === "pension"
      ? PENSION_RECOMMENDATION_COUNT
      : Number(setCount?.value);
    const ticketCount = clamp(configuredCount || 5, 1, 5);
    const purchaseLabel = game === "pension"
      ? `연금복권 무작위 ${ticketCount}장`
      : `로또 자동 ${ticketCount}게임`;
    const totalPrice = formatNumber(ticketCount * 1000);
    const dimensionChips = (moment.interpretationDimensions?.dimensions ?? [])
      .map((item) => `<span><b>${item.label}</b> ${item.score.toFixed(1)}</span>`)
      .join("");
    const confidenceLabel = moment.interpretationDimensions?.confidence ?? "보통";

    container.innerHTML = `
      <div class="wealth-moment-heading">
        <div>
          <span>자동 구매 시점</span>
          <h3>${formatDay(moment.date)} ${wealthMomentRange(moment)}</h3>
        </div>
        <strong>${moment.dayPillar.name} 일진 · ${moment.hourPillar.name} 시진</strong>
      </div>
      <p class="wealth-moment-lead">이 앱의 명리 기준에서는 이번 회차에 자동 구매하기 가장 잘 맞는 시간대로 읽습니다. 번호 선택은 통계 추천과 분리하고 기계의 무작위 선택에 맡깁니다.</p>
      ${dimensionChips ? `<div class="wealth-method-summary"><strong>해석 ${confidenceLabel}</strong>${dimensionChips}</div>` : ""}
      <div class="automatic-purchase-callout">
        <span>추천 구매</span>
        <strong>${purchaseLabel}</strong>
        <em>총 ${totalPrice}원</em>
      </div>
      <div class="wealth-moment-reasons">${moment.reasons.map((reason) => `<span>${reason}</span>`).join("")}</div>
      <small>${moment.policy.label} 이전 기준입니다. ${runnerUpText} 이 시점은 추첨 확률을 바꾸는 값이 아니라 사주를 이용한 개인화 구매 리듬입니다.</small>
    `;
    container.hidden = false;
  }

  const tenGodThemes = {
    friend: ["비견", "내 판단", "다른 사람의 의견을 듣기 전에 내가 원하는 조건을 한 줄로 적어 보세요."],
    rival: ["겁재", "몫과 경계", "함께하는 일에서는 각자 맡을 부분을 먼저 정해 보세요."],
    eating: ["식신", "꾸준한 표현", "익숙한 일 하나를 끝까지 마무리해 보세요."],
    hurting: ["상관", "표현과 개선", "불편했던 점 하나를 구체적인 개선안으로 바꿔 보세요."],
    indirectWealth: ["편재", "자원의 활용", "새로운 제안이 들어오면 쓸 수 있는 시간과 비용부터 살펴보세요."],
    directWealth: ["정재", "계획과 관리", "정해 둔 예산과 실제 지출을 한 번 맞춰 보세요."],
    sevenKillings: ["편관", "부담과 대응", "급한 일과 중요한 일을 구분해 오늘 감당할 범위를 정해 보세요."],
    directOfficer: ["정관", "역할과 약속", "기한이 있는 약속 하나를 확인해 보세요."],
    indirectResource: ["편인", "관찰과 재해석", "막힌 문제에 익숙하지 않은 관점을 하나 적용해 보세요."],
    directResource: ["정인", "배움과 도움", "이미 배운 것을 정리하거나 필요한 도움을 청해 보세요."],
  };

  function fortuneEntries(saju, period, now = new Date()) {
    const today = kstPartsFromUtc(now);
    const dayStart = localTimestamp(today.year, today.month, today.day);
    const entries = [];
    function add(kind, time, since) {
      const date = new Date(time);
      const parts = { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(),
        hour: date.getUTCHours(), minute: date.getUTCMinutes() };
      const pillar = pillarForDateParts(kind, parts);
      const key = tenGod(saju.dayStemIndex, pillar.stemIndex);
      entries.push({ date: isoFromParts(parts.year, parts.month, parts.day), since, kind, pillar, theme: tenGodThemes[key] });
    }
    if (period === "month") {
      const first = localTimestamp(today.year, today.month, 1);
      const end = localTimestamp(today.year, today.month + 1, 1);
      add("month", first, "1일 00:00부터");
      for (const term of solarTermBoundariesAround(today.year)) {
        if (term.localTs > first && term.localTs < end) add("month", term.localTs, formatSolarTerm(term) + "부터");
      }
    } else if (period === "week") {
      const monday = dayStart - mod(new Date(dayStart).getUTCDay() - 1, 7) * 86400000;
      for (let day = 0; day < 7; day += 1) add("day", monday + day * 86400000);
    } else {
      add("day", dayStart + (period === "tomorrow" ? 86400000 : 0));
    }
    return entries;
  }

  function renderFortunePanel(saju) {
    if (!dailyFortune) return;
    const entries = fortuneEntries(saju, activeFortunePeriod);
    const dayMaster = saju.dayMaster;
    dailyFortune.innerHTML = `
      <p class="helper-text">내 일간 ${dayMaster.stem}(${elementLabel(dayMaster.element)})과
        ${activeFortunePeriod === "month" ? "절기에 따른 월간" : "해당 날짜의 일간"}의 관계를 십성으로 읽습니다. 한국 시각 기준입니다.</p>
      ${entries.map(({ date, since, kind, pillar, theme }) => `
        <article class="fortune-reading-card">
          <span class="store-badge">${since || date} · ${pillar.name} ${kind === "month" ? "월주" : "일진"}</span>
          <h3>${theme[0]} · ${theme[1]}</h3>
          <p>${dayMaster.stem} 일간에서 ${pillar.stemName}(${elementLabel(pillar.stemElement)})을 보면 ${theme[0]}에 해당합니다. ${theme[2]}</p>
        </article>`).join("")}`;
  }

  function renderPurchaseReading(saju) {
    const place = userRegionLabel || (userPosition ? `현재 위치 ${coordinateLabel(userPosition)}` : "현재 위치 미확인");
    const stores = buildStoreRecommendations();
    const regionQuery = userRegionLabel || "내 주변";
    const fallbackLinks = [
      {
        name: `${regionQuery} 로또 1등 명당 검색`,
        url: mapSearchUrl(`${regionQuery} 로또 1등 당첨 판매점 명당`, userPosition, 12),
      },
      {
        name: `${regionQuery} 동행복권 판매점 찾기`,
        url: "https://www.dhlottery.co.kr/prchsplcsrch/home",
      },
      {
        name: `${regionQuery} 로또 판매점 지도`,
        url: mapSearchUrl(`${regionQuery} 로또 판매점`, userPosition, 14),
      },
    ];

    const storeCards = stores.length
      ? stores
          .map((store, index) => {
            const maps = `https://www.google.com/maps/search/${encodeURIComponent(store.name + " " + store.address)}`;
            return `
              <article class="store-card">
                <div class="store-rank">${index + 1}</div>
                <div>
                  <div class="store-badge">${store.firstWins}회 1등 배출</div>
                  <strong>${store.name}</strong>
                  <p>${store.address}</p>
                  <div class="store-tags">
                    <span>${distanceLabel(store.km)}</span>
                    <span>${store.region.slice(1, 3).join(" ")}</span>
                    ${store.tags.slice(0, 2).map((tag) => `<span>${tag}</span>`).join("")}
                  </div>
                  <p class="store-reason">${store.reasons.join(" ")}</p>
                  <a class="map-link" href="${maps}" target="_blank" rel="noreferrer">지도에서 열기</a>
                </div>
              </article>
            `;
          })
          .join("")
      : `
          <article class="store-card store-empty">
            <div class="store-rank">!</div>
            <div>
              <div class="store-badge">위치 필요</div>
              <strong>현재 위치를 먼저 반영해 주세요</strong>
              <p>현재 지역명이 확인되면 그 지역의 1등 배출 이력 후보를 먼저 보여줍니다.</p>
              <button id="inlineUseLocation" class="map-link inline-map-button" type="button">현재 위치 반영</button>
            </div>
          </article>
        `;

    document.querySelector("#purchaseReading").innerHTML = `
      <div class="store-section">
        <div class="store-section-head">
          <strong>${place} 추천 TOP 3</strong>
          <span>1등 배출 이력이 많은 판매점 순</span>
        </div>
        ${storeCards}
      </div>
      <div class="store-tags store-link-row">
        ${fallbackLinks
          .map((item) => `<a class="map-link" href="${item.url}" target="_blank" rel="noreferrer">${item.name}</a>`)
          .join("")}
      </div>
    `;

    document.querySelector("#inlineUseLocation")?.addEventListener("click", () => {
      useLocation.click();
    });
  }

  function renderLuckyKit(saju) {
    const picked = saju.favored.slice(0, 2);
    const colorTags = picked.flatMap((element) =>
      luckyCatalog[element].colors.map((color) => `${elementLabel(element)} ${color}`),
    );
    const main = luckyCatalog[picked[0]];
    const sub = luckyCatalog[picked[1] ?? picked[0]];

    document.querySelector("#luckyKit").innerHTML = `
      <div class="kit-card">
        <strong>오늘의 컬러</strong>
        ${renderTags(colorTags.slice(0, 6))}
      </div>
      <div class="kit-card">
        <strong>의상</strong>
        <p>${main.outfit}</p>
      </div>
      <div class="kit-card">
        <strong>아이템</strong>
        <p>${main.item} 또는 ${sub.item}</p>
      </div>
      <div class="kit-card">
        <strong>음식</strong>
        <p>${main.food} 중에서 부담 없는 걸 고르세요. 과한 소비보다 기분 좋은 루틴이 핵심입니다.</p>
      </div>
    `;
  }

  function renderHeatmap(stats) {
    const heatmap = document.querySelector("#numberHeatmap");
    const heat = normalizeMap(stats.frequency, (value) => value);
    heatmap.innerHTML = Array.from({ length: 45 }, (_, index) => {
      const number = index + 1;
      const freq = stats.frequency[number];
      const recent = stats.recentFrequency[number];
      const gap = latest.draw - stats.lastSeen[number];
      return `<span class="heat ${rangeClass(number)}" style="--heat:${heat[number].toFixed(
        3,
      )}" title="${number}번 · 전체 ${freq}회 출현 · 최근 구간 ${recent}회 출현 · 마지막 출현 후 ${gap}회 지남">${number}</span>`;
    }).join("");
  }

  function renderHotCold(result) {
    const { history, scores } = result;
    const hot = document.querySelector("#hotList");
    const cold = document.querySelector("#coldList");
    const caption = document.querySelector("#hotColdCaption");
    if (!history.count) {
      caption.textContent = "선택한 기간에 집계할 추첨 기록이 없습니다.";
      hot.replaceChildren();
      cold.replaceChildren();
      return;
    }
    caption.textContent = `제${formatNumber(history.firstRound)}~${formatNumber(history.lastRound)}회 · ${formatNumber(history.count)}회 집계 · 출현 횟수가 같으면 번호순`;
    for (const [list, direction, style] of [[hot, -1, "hot"], [cold, 1, "cold"]]) {
      list.innerHTML = scores.slice(1)
        .sort((a, b) => direction * (a.hits - b.hits) || a.number - b.number)
        .slice(0, 6)
        .map((entry, index) => {
          const trend = 100 * entry.trend;
          const change = history.count >= 2
            ? ` · 전반 대비 ${trend > 0 ? "+" : ""}${trend.toFixed(1)}%p`
            : "";
          return `
            <li class="hot-cold-item is-${style}">
              <span class="hot-cold-rank">${index + 1}</span>
              <span class="hot-cold-ball">${renderBall(entry.number)}</span>
              <span class="hot-cold-copy"><strong>${entry.number}번</strong><span>${entry.hits}회 출현${change}</span></span>
            </li>`;
        }).join("");
    }
  }

  function renderPatternReport(stats) {
    const balance = stats.balanceProfile;
    const windowLabel = stats.recentWindow >= dataset.count - 1 ? "전체 회차" : `최근 ${stats.recentWindow}회`;

    document.querySelector("#patternReport").innerHTML = `
      <div class="pattern-line">
        <span>데이터</span>
        <strong>${dataset.latestDraw}회(${dataset.latestDate})까지 공개된 ${formatNumber(dataset.count)}개 회차의 1등 당첨번호와 보너스 번호를 모두 분석합니다. 현재 선택한 흐름은 ${windowLabel}입니다.</strong>
      </div>
      <div class="pattern-line">
        <span>균형 기준</span>
        <strong>평균값 하나가 아니라 실제 당첨번호가 많이 몰린 중앙 50% 범위를 봅니다. 현재 데이터 기준 중앙 범위는 합계 ${balance.sumQ25}~${balance.sumQ75}, 홀수 ${balance.oddCommon}개, 저번호 ${balance.lowCommon}개입니다.</strong>
      </div>
      <div class="pattern-line">
        <span>최근 중복</span>
        <strong>직전 회차와 0~2개 겹친 경우가 ${balance.repeatLe2Pct}%이고, 3개 이상 겹친 경우는 ${balance.repeatGe3Pct}%입니다. 그래서 0~2개 중복은 정상 범위로 보고, 3개 이상만 강하게 낮춥니다.</strong>
      </div>
    `;
  }

  function renderLatestDrawResult() {
    if (!latestDrawResult || !latest) return;
    const secondReady =
      latest.secondWinners != null && Number.isFinite(Number(latest.secondWinners));
    const firstWinners = Number(latest.firstWinners ?? 0);
    const secondWinners = Number(latest.secondWinners ?? 0);
    const firstPrize = formatMoney(latest.firstPrize);
    const secondPrize = secondReady ? formatMoney(latest.secondPrize) : "다음 데이터 갱신 후 표시";
    const totalSales = Number(latest.totalSales ?? 0);

    latestDrawResult.innerHTML = `
      <div class="draw-result-card">
        <div class="draw-result-main">
          <strong>${latest.draw}회 당첨결과</strong>
          <span>${latest.date || dataset.latestDate || ""} 추첨</span>
          <div class="draw-balls">
            ${latest.numbers.map(renderBall).join("")}
            <b class="draw-plus">+</b>
            <span class="bonus-wrap">
              <b class="ball bonus-ball ${rangeClass(latest.bonus)}">${latest.bonus}</b>
              <small>보너스</small>
            </span>
          </div>
        </div>
        <div class="draw-prize-grid">
          <div class="draw-prize-card first">
            <span>1등</span>
            <strong>${formatNumber(firstWinners)}명</strong>
            <em>1게임당 ${firstPrize}</em>
          </div>
          <div class="draw-prize-card second">
            <span>2등</span>
            <strong>${secondReady ? `${formatNumber(secondWinners)}명` : "수집 대기"}</strong>
            <em>1게임당 ${secondPrize}</em>
          </div>
          ${
            totalSales > 0
              ? `<div class="draw-prize-card">
                  <span>총 판매금액</span>
                  <strong>${formatMoney(totalSales)}</strong>
                  <em>동행복권 공개값</em>
                </div>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function drawByNumber(drawNo) {
    const parsed = Number(drawNo);
    return draws.find((item) => item.draw === parsed) ?? latest;
  }

  function selectedDrawForResult() {
    return drawByNumber(drawSelect?.value || latest?.draw);
  }

  function renderDrawSelect() {
    if (!drawSelect || !draws.length) return;
    const currentValue = drawSelect.value || String(latest?.draw ?? "");
    drawSelect.innerHTML = draws
      .slice()
      .reverse()
      .map((draw) => `<option value="${draw.draw}">${draw.draw}회</option>`)
      .join("");
    drawSelect.value = draws.some((draw) => String(draw.draw) === currentValue)
      ? currentValue
      : String(latest?.draw ?? "");
  }

  function prizeTierFromDraw(draw, rank) {
    const tier = draw?.prizeTiers?.[String(rank)];
    const prefix = ["", "first", "second", "third", "fourth", "fifth"][rank];
    return {
      rank,
      winners: Number(tier?.winners ?? draw?.[`${prefix}Winners`] ?? 0),
      prize: Number(tier?.prize ?? draw?.[`${prefix}Prize`] ?? 0),
      totalPrize: Number(tier?.totalPrize ?? draw?.[`${prefix}TotalPrize`] ?? 0),
      criteria: tier?.criteria ?? "",
      note: tier?.note ?? "",
      purchaseTypes: tier?.purchaseTypes ?? (rank === 1 ? draw?.firstPurchaseTypes : null),
    };
  }

  function renderFirstPurchaseTypes(tier) {
    const types = tier?.purchaseTypes;
    if (!types) return "";
    const auto = Number(types.auto ?? 0);
    const manual = Number(types.manual ?? 0);
    const semiAuto = Number(types.semiAuto ?? types.semi ?? 0);
    if (!auto && !manual && !semiAuto) return "";
    return `<small class="draw-purchase-types">자동 ${formatNumber(auto)} · 수동 ${formatNumber(manual)} · 반자동 ${formatNumber(semiAuto)}</small>`;
  }

  function renderPrizeTierCard(draw, rank) {
    const tier = prizeTierFromDraw(draw, rank);
    const hasData = tier.winners > 0 || tier.prize > 0 || tier.totalPrize > 0;
    const className = rank === 1 ? " first" : rank === 2 ? " second" : "";
    return `
      <div class="draw-prize-card${className}">
        <span>${rank}등</span>
        <strong>${hasData ? `${formatNumber(tier.winners)}명` : "정보 없음"}</strong>
        <em>${hasData ? `1게임당 ${formatMoney(tier.prize)}` : "동행복권 결과표 갱신 후 표시"}</em>
        ${hasData ? formatPrizeNetLine(tier.prize) : ""}
        ${rank === 1 ? renderFirstPurchaseTypes(tier) : ""}
      </div>
    `;
  }

  function renderDrawResult(draw = selectedDrawForResult()) {
    if (!latestDrawResult || !draw) return;
    latestDrawResult.innerHTML = `
      <div class="draw-result-card">
        <div class="draw-result-main">
          <strong>${draw.draw}회 당첨결과</strong>
          <span>${draw.date || ""} 추첨</span>
          <div class="draw-balls">
            ${draw.numbers.map(renderBall).join("")}
            <b class="draw-plus">+</b>
            <span class="bonus-wrap">
              <b class="ball bonus-ball ${rangeClass(draw.bonus)}">${draw.bonus}</b>
              <small>보너스</small>
            </span>
          </div>
        </div>
        <div class="draw-prize-grid">
          ${[1, 2, 3, 4, 5].map((rank) => renderPrizeTierCard(draw, rank)).join("")}
        </div>
      </div>
    `;
  }

  function renderStaticSummary() {
    document.querySelector("#latestDraw").textContent = `${dataset.latestDraw}회`;
    document.querySelector("#dataCount").textContent = `${formatNumber(dataset.count)}회`;
    document.querySelector("#latestNumbers").innerHTML = latest.numbers
      .map((number) => `<span class="ball ${rangeClass(number)}">${number}</span>`)
      .join("");
    renderDrawSelect();
    renderDrawResult();
  }

  function renderFastPersonalPanels(saju) {
    renderFortunePanel(saju);
    renderPurchaseReading(saju);
    renderLuckyKit(saju);
  }

  function currentReferenceReport() {
    const report = recallProfile?.referencePattern;
    return report && report.lastRound === latest?.draw && report.lastDate === latest?.date &&
      report.rounds === draws.length && report.poolSize === window.LOTTO_TOP_TWO.poolSize ? report : null;
  }

  function renderReferenceReplay(draw = selectedDrawForResult()) {
    const report = ignoreSaju.checked && currentReferenceReport();
    document.querySelector("#referenceReplay").hidden = !report;
    if (!report || !draw) return;
    const chart = buildReferenceChart(report.best.birth);
    const context = topTwoDrawContext(draws, report.windowSize, draw.date);
    const pool = window.LOTTO_TOP_TWO.candidatePool(chartNumberScores(chart, context).values);
    const missing = draw.numbers.filter((n) => !pool.includes(n));
    document.querySelector("#replayNumbers").innerHTML =
      `<p>제${draw.draw}회 · 본번호 6개 중 ${6 - missing.length}개 포함${missing.length ? " · 빠진 번호 " + missing.join(", ") : ""}</p>
       ${renderMiniBalls(pool.sort((a, b) => a - b))}
       <p>전체 기록으로 고른 명식을 이 회차에 다시 적용했습니다. 번호 계산에는 해당 회차 이전 결과만 썼습니다.</p>`;
    document.querySelector("#showHitRound").hidden = !report.best.hits;
    document.querySelector("#showMissRound").hidden = !report.best.firstMiss;
  }

  function referenceModeStatus() {
    const enabled = ignoreSaju.checked;
    const fields = document.querySelector("#personalBirthFields");
    const skipPersonal = enabled || aiFirstMode.checked;
    fields.disabled = skipPersonal;
    fields.hidden = skipPersonal;
    lottoWorkspace.classList.toggle("reference-mode", skipPersonal);
    lottoWorkspace.classList.toggle("ai-first-mode", aiFirstMode.checked);
    document.querySelector("#aiFirstPanel").hidden = !aiFirstMode.checked;
    if (skipPersonal) document.querySelector("#lottoWorkspace .main-panel").hidden = false;
    document.querySelector("#referencePanel").hidden = !enabled;
    lottoWorkspace.classList.remove("reference-pending");
    renderReferenceReplay();
    if (!enabled) return null;

    const report = currentReferenceReport();
    const evidence = document.querySelector("#referenceEvidence");
    document.querySelector("#closestReferenceChoice").hidden = !report || report.perfect > 0;
    if (!report) {
      evidence.textContent = "최신 회차와 일치하는 명식 검증 자료를 기다리는 중입니다.";
    } else {
      const birth = report.best.birth;
      const label = birth.date + " " + String(birth.hour).padStart(2, "0") + ":00 · " +
        (birth.gender === "male" ? "남성" : "여성") + " · 양력·한국 표준시";
      const outcome = report.perfect ? "전 회차 포함 명식 " + report.perfect + "개" : "전 회차 포함 명식 없음";
      evidence.innerHTML = `
        <strong>${outcome}</strong>
        <p>제${report.firstRound}~${formatNumber(report.lastRound)}회 · 가상 명식 ${formatNumber(report.profiles)}개 · 직전 최대 ${report.windowSize}회로 후보 25개 계산</p>
        ${report.impossibleRounds.length ? `<details>
          <summary>어떤 명식도 전 회차를 충족할 수 없는 이유</summary>
          <p>제${report.impossibleRounds.map((row) => row.round).join("·")}회가 반례입니다. 대운이 없는 경우와 천간·지지 오행 25쌍을 각각 계산해도, 본번호 중 가장 낮은 점수보다 높은 다른 번호가 최소 20개입니다. 본번호 6개까지 담으려면 후보 자리가 적어도 26개 필요합니다.</p>
        </details>` : ""}
        <p>전체 기록에서 최다 포함 명식은 ${label}입니다. ${formatNumber(report.rounds)}회 중 ${report.best.hits}회에 본번호 6개를 모두 포함했습니다.</p>
        <details><summary>추첨 전 기준으로 검증한 기록</summary>
          <p>각 회차 직전까지의 1위 명식만 따르면 후보군에 본번호 6개가 모두 들어간 회차는 ${report.prospective.hits}회입니다. 이 방식으로 회차당 5게임을 골랐을 때 1등 ${report.prospective.first}건, 2등 ${report.prospective.second}건이었습니다.</p>
        </details>`;
      if (report.perfect || useClosestReference.checked) return report;
    }
    lottoWorkspace.classList.add("reference-pending");
    lottoState.lastResult = null;
    return null;
  }

  function aiReportMatches(report, target) {
    return report?.version === 2 && report.targetDate === target.date &&
      report.targetRound === target.round && report.basisRound === target.round - 1;
  }

  async function checkAiUpdate(target) {
    if (aiFirstState.fetching || Date.now() < aiFirstState.retryAfter ||
        !["https:", "http:"].includes(window.location.protocol)) return;
    aiFirstState.fetching = true;
    aiFirstState.retryAfter = Date.now() + 300000;
    try {
      const response = await fetch("./data/lotto-recall-profile.json", { cache: "no-store" });
      if (!response.ok) return;
      const report = (await response.json()).aiFirst;
      if (aiReportMatches(report, target)) {
        aiFirstState.report = report;
        if (aiFirstMode.checked && activeGame === "lotto") renderAiFirst();
      }
    } catch {
      // The next check retries when the published snapshot becomes available.
    } finally {
      aiFirstState.fetching = false;
    }
  }

  function renderAiFirst(now = new Date()) {
    const target = nextLottoTarget(latest, now);
    const koreaDate = new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10);
    const report = aiFirstState.report;
    const current = aiReportMatches(report, target);
    const dayIndex = current ? report.days.findIndex(day => day.date === koreaDate) : -1;
    const status = document.querySelector("#aiFirstStatus");
    const results = document.querySelector("#aiFirstResults");
    results.hidden = dayIndex < 0;
    if (dayIndex >= 0) {
      const count = clamp(Math.trunc(Number(setCount.value)) || 5, 1, 10);
      const weekday = "일월화수목금토"[dayIndex];
      const test = report.test;
      const tally = byDay => byDay[dayIndex].slice(0, count).reduce((a, b) => a + b, 0);
      const fraction = reducedFraction(count, 1163580);
      status.textContent = `${koreaDate} (${weekday}) 추천 · 제${formatNumber(target.round)}회 ${target.date} 추첨 · 제${formatNumber(report.basisRound)}회까지 학습`;
      document.querySelector("#aiFirstStats").innerHTML = `
        <div class="candidate-hero-stat"><span>오늘 ${count}게임 중 하나 이상이 1·2등에 들 확률</span>
          <strong>${fraction}</strong><em>공정한 한 회차 기준 · 당첨 경우 ${count * 39}가지 / 전체 45,379,620가지</em></div>
        <div class="candidate-stat-card"><span>과거 1등 적중</span><strong>${formatNumber(tally(test.first))}건</strong><em>본번호 6개</em></div>
        <div class="candidate-stat-card"><span>과거 2등 적중</span><strong>${formatNumber(tally(test.second))}건</strong><em>본번호 5개와 보너스</em></div>
        <div class="candidate-stat-card"><span>검증 구간</span><strong>${formatNumber(test.rounds)}회</strong>
          <em>${test.rounds ? `제${test.fromRound}~${formatNumber(test.throughRound)}회 · 매회 ${weekday}요일 ${count}게임` : "초기 학습 중"}</em></div>
        <div class="candidate-stat-card"><span>균등 추첨 시 기대 적중</span><strong>${(test.rounds * count / 1163580).toFixed(4)}건</strong>
          <em>같은 ${formatNumber(test.rounds * count)}게임의 이론 평균</em></div>`;
      document.querySelector("#aiForecastComparison").textContent = test.rounds
        ? `추첨 전 모델이 실제 7개 번호에 부여한 확률의 평균 로그 손실은 ${test.modelLogLoss.toFixed(5)}, 모든 조합을 똑같이 본 기준은 ${test.uniformLogLoss.toFixed(5)}입니다. 낮을수록 실제 결과에 더 높은 확률을 부여한 것입니다.`
        : "예측 오차를 비교할 회차가 아직 없습니다.";
      document.querySelector("#aiFirstPool").innerHTML = renderMiniBalls([...report.pool].sort((a, b) => a - b));
      document.querySelector("#aiFirstGames").innerHTML = ticketCards(report.days[dayIndex].tickets.slice(0, count));
    } else if (current) {
      status.textContent = `이번 주 판매가 마감됐습니다. 제${formatNumber(target.round)}회 추천은 ${report.days[0].date} 한국시간 0시에 시작합니다.`;
    } else {
      status.textContent = `제${formatNumber(target.round)}회 추천을 위해 직전 회차까지 반영한 학습 자료를 기다리고 있습니다.`;
      checkAiUpdate(target);
    }
    // Advance open tabs at KST midnight and at the Saturday sales cutoff.
    const midnight = Date.parse(koreaDate + "T00:00:00+09:00") + 86400000;
    const cutoff = Date.parse(target.date + "T20:00:00+09:00");
    const nextCheck = Math.min(midnight, cutoff, current ? Infinity : now.getTime() + 300000);
    window.clearTimeout(aiFirstState.timer);
    if (activeGame === "lotto") {
      aiFirstState.timer = window.setTimeout(() => {
        if (aiFirstMode.checked && activeGame === "lotto") renderAiFirst();
      }, Math.max(100, nextCheck - now.getTime() + 50));
    }
  }

  function refresh() {
    const reference = referenceModeStatus();
    window.clearTimeout(aiFirstState.timer);
    if (!draws.length) {
      const status = aiFirstMode.checked ? "#aiFirstStatus" : "#scoreSummary";
      document.querySelector(status).textContent = "당첨 번호 데이터를 찾지 못했습니다.";
      document.querySelector("#aiFirstResults").hidden = true;
      return;
    }
    if (aiFirstMode.checked) {
      lottoState.lastResult = null;
      renderAiFirst();
      return;
    }
    if (ignoreSaju.checked && !reference) return;
    if (!reference && !validateBirthInput()) return;
    const saju = reference ? buildReferenceChart(reference.best.birth) : buildSajuProfile();
    if (!reference) {
      updateTimeCorrectionPreview();
      renderFastPersonalPanels(saju);
      renderElementBars(saju);
    }
    const target = nextLottoTarget(latest);
    const count = clamp(Math.trunc(Number(setCount.value)) || 5, 1, 10);
    const windowSize = reference ? reference.windowSize : currentWindowInfo().size;
    const result = buildTopTwoRecommendation(saju, draws, windowSize, count, target.date);
    result.target.round = target.round;
    lottoState.lastResult = result;
    renderMappingReading(saju, result);
    renderHotCold(result);
    renderRecommendations(result);
  }

  function hideHelp() {
    helpPopover.hidden = true;
    document
      .querySelectorAll(".help-button.is-active")
      .forEach((button) => button.classList.remove("is-active"));
  }

  function showHelp(button) {
    const text = button.dataset.help;
    if (!text) return;

    const rect = button.getBoundingClientRect();
    helpPopover.textContent = text;
    helpPopover.hidden = false;
    button.classList.add("is-active");

    const top = Math.min(rect.bottom + 8, window.innerHeight - helpPopover.offsetHeight - 12);
    const left = Math.min(
      Math.max(14, rect.left - 12),
      window.innerWidth - helpPopover.offsetWidth - 14,
    );

    helpPopover.style.top = `${Math.max(14, top)}px`;
    helpPopover.style.left = `${left}px`;
  }

  function setupHelpButtons() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest(".help-button");

      if (!button) {
        hideHelp();
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const wasActive = button.classList.contains("is-active");
      hideHelp();
      if (!wasActive) showHelp(button);
    });

    window.addEventListener("resize", hideHelp);
    window.addEventListener("scroll", hideHelp, true);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideHelp();
    });
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (!["http:", "https:"].includes(window.location.protocol)) return;

    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      // Service workers are optional; the app still works as a normal static page.
    });
  }

  function formatRegionFromAddress(address = {}) {
    const parts = [
      address.state,
      address.city || address.county || address.municipality,
      address.city_district || address.borough || address.town || address.suburb || address.village,
    ]
      .filter(Boolean)
      .filter((value, index, values) => values.indexOf(value) === index);

    return parts.join(" ");
  }

  async function reverseGeocodePosition(position) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);

    try {
      const url = new URL("https://nominatim.openstreetmap.org/reverse");
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("lat", String(position.lat));
      url.searchParams.set("lon", String(position.lng));
      url.searchParams.set("accept-language", "ko");

      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("reverse geocoding failed");

      const payload = await response.json();
      return formatRegionFromAddress(payload.address) || payload.display_name?.split(",").slice(0, 2).join(" ");
    } catch {
      return "";
    } finally {
      window.clearTimeout(timer);
    }
  }

  function scheduleRefresh(delay = 180) {
    window.clearTimeout(lottoState.refreshTimer);
    lottoState.refreshTimer = window.setTimeout(() => {
      lottoState.refreshTimer = null;
      refresh();
    }, delay);
  }

  function runWhenIdle(callback, timeout = 1400) {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(callback, { timeout });
      return;
    }
    window.setTimeout(callback, 0);
  }

  function switchGame(game) {
    const nextGame = game === "pension" ? "pension" : "lotto";
    const pensionActive = nextGame === "pension";
    activeGame = nextGame;
    lottoState.active = !pensionActive;
    pensionState.active = pensionActive;
    gameTabs.forEach((tab) => {
      const active = tab.dataset.game === nextGame;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    if (lottoWorkspace) lottoWorkspace.hidden = pensionActive;
    if (pensionWorkspace) pensionWorkspace.hidden = !pensionActive;
    hideHelp();

    if (pensionActive) window.clearTimeout(aiFirstState.timer);
    else if (aiFirstMode.checked && latest) renderAiFirst();

    if (pensionActive && !pensionState.lastResult) {
      refreshPension();
    }
  }

  async function applyCurrentLocation(position) {
    userPosition = {
      lat: Number(position.coords.latitude.toFixed(6)),
      lng: Number(position.coords.longitude.toFixed(6)),
    };

    locationStatus.textContent = `현재 위치 확인됨: ${coordinateLabel(userPosition)} · 지역명 확인 중`;
    userRegionLabel = (await reverseGeocodePosition(userPosition)) || "";
    const label = userRegionLabel || "지역명 확인 실패";
    locationStatus.textContent = `현재 위치: ${label} · ${coordinateLabel(userPosition)}`;
    refresh();
  }

  function syncBirthTimeControls() {
    birthTime.disabled = unknownTime.checked;
    birthBranch.disabled = unknownTime.checked || Boolean(birthTime.value);
  }

  function init() {
    setupHelpButtons();
    registerServiceWorker();
    restoreProfile();
    restorePensionProfile();
    syncBirthTimeControls();
    if (latest) renderStaticSummary();
    refresh();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" || !latest || activeGame !== "lotto") return;
      if (aiFirstMode.checked) renderAiFirst();
      else if (nextLottoTarget(latest).date !== lottoState.lastResult?.target.date) refresh();
    });
    drawSelect?.addEventListener("change", () => {
      renderDrawResult();
      renderReferenceReplay();
    });
    for (const id of ["showHitRound", "showMissRound"]) {
      document.getElementById(id).addEventListener("click", () => {
        const best = currentReferenceReport()?.best;
        const round = id === "showHitRound" ? best?.hitRounds.at(-1) : best?.firstMiss;
        if (!round) return;
        drawSelect.value = String(round);
        renderDrawResult();
        renderReferenceReplay();
      });
    }

    for (const control of [aiFirstMode, ignoreSaju, useClosestReference]) {
      control.addEventListener("change", () => {
        if (control === aiFirstMode && control.checked) ignoreSaju.checked = false;
        if (control === ignoreSaju && control.checked) aiFirstMode.checked = false;
        if (!ignoreSaju.checked) useClosestReference.checked = false;
        saveProfile();
        refresh();
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      window.clearTimeout(lottoState.refreshTimer);
      if (!ignoreSaju.checked && !aiFirstMode.checked && !validateBirthInput()) {
        birthDate.reportValidity();
        return;
      }
      saveProfile();
      refresh();
    });

    gameTabs.forEach((button) => {
      button.addEventListener("click", () => switchGame(button.dataset.game || "lotto"));
    });

    pensionForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      window.clearTimeout(pensionState.refreshTimer);
      refreshPension();
    });

    for (const control of [pensionMode]) {
      control?.addEventListener("input", () => {
        savePensionProfile();
        schedulePensionRefresh();
      });
      control?.addEventListener("change", () => {
        savePensionProfile();
        schedulePensionRefresh();
      });
    }

    pensionBirthDate?.addEventListener("focus", () => {
      pensionBirthDate.dataset.previousValue = pensionBirthDate.value || "";
      pensionBirthDate.value = "";
    });

    pensionBirthDate?.addEventListener("input", () => {
      pensionBirthDate.value = normalizeBirthDateText(pensionBirthDate.value);
      pensionBirthDate.setCustomValidity("");
    });

    pensionBirthDate?.addEventListener("blur", () => {
      if (!pensionBirthDate.value.trim()) {
        pensionBirthDate.value = pensionBirthDate.dataset.previousValue || "";
      } else {
        pensionBirthDate.value = normalizeBirthDateText(pensionBirthDate.value);
      }
      savePensionProfile();
      schedulePensionRefresh({}, 80);
    });

    pensionRecommendations?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-pension-reroll-index]");
      if (!button || !pensionState.lastResult) return;
      const index = Number(button.dataset.pensionRerollIndex);
      if (!Number.isInteger(index)) return;
      const replaced = replaceSoldPensionRecommendation(pensionState.lastResult, index);
      if (!replaced) {
        button.disabled = true;
        button.textContent = "교체 후보 없음";
        return;
      }
      renderPensionRecommendations(pensionState.lastResult, { updatedIndex: index });
      const nextButton = pensionRecommendations.querySelector(
        `[data-pension-reroll-index="${index}"]`,
      );
      nextButton?.focus({ preventScroll: true });
    });

    for (const control of [
      recentWindow,
      birthGender,
      birthBranch,
      birthPlace,
      timeCorrection,
      midnightRule,
      setCount,
      minScore,
      topOnly,
      interpretationMode,
      walkRange,
      candidatePoolSize,
    ]) {
      control.addEventListener("input", () => {
        saveProfile();
        scheduleRefresh();
      });
      control.addEventListener("change", () => {
        saveProfile();
        scheduleRefresh();
      });
    }

    function updateBirthControls() {
      syncBirthTimeControls();
      if (validateBirthInput()) {
        saveProfile();
        scheduleRefresh(120);
      }
    }
    for (const input of [birthDate, birthCalendar, birthTime, unknownTime]) {
      input.addEventListener("input", updateBirthControls);
      input.addEventListener("change", updateBirthControls);
    }

    fortuneTabs.forEach((button) => {
      button.addEventListener("click", () => {
        activeFortunePeriod = button.dataset.period || "today";
        fortuneTabs.forEach((tab) => tab.classList.toggle("is-active", tab === button));
        scheduleRefresh(60);
      });
    });

    useLocation.addEventListener("click", () => {
      if (!navigator.geolocation) {
        locationStatus.textContent = "이 브라우저에서는 현재 위치를 불러올 수 없어요.";
        return;
      }

      locationStatus.textContent = "현재 위치를 확인하는 중입니다.";
      navigator.geolocation.getCurrentPosition(
        (position) => {
          applyCurrentLocation(position);
        },
        () => {
          locationStatus.textContent =
            "위치 권한을 받지 못했어요. 현재 위치 기준 지도 추천을 만들려면 브라우저 위치 권한이 필요합니다.";
        },
        { enableHighAccuracy: true, maximumAge: 300000, timeout: 8000 },
      );
    });
  }

  init();
})();
