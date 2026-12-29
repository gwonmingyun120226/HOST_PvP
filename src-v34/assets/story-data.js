'use strict';
const STORY_EPISODES_V35=[
 {
  "id": 0,
  "chapter": "PROLOGUE",
  "ko": "깨어남",
  "en": "Awakening",
  "tasks": [
   {
    "id": "R01",
    "f": 0,
    "room": "medbay",
    "nth": 0,
    "prop": "medcab",
    "ko": "응급 진료 기록",
    "en": "Emergency chart",
    "bodyKo": "환자 M-02. 기억 상실, 외상 없음. 생체 신호가 두 번 등록됐다.",
    "bodyEn": "Patient M-02. Amnesia, no trauma. Two identical biosignatures."
   },
   {
    "id": "R02",
    "f": 0,
    "room": "office",
    "nth": 0,
    "prop": "filing",
    "ko": "근무자 명단",
    "en": "Personnel roster",
    "bodyKo": "마지막 서명은 연구 책임자 M-02. 대피 명단에는 이름이 없다.",
    "bodyEn": "Last signature: director M-02. Absent from evacuation roster."
   },
   {
    "id": "R03",
    "f": 0,
    "room": "control",
    "nth": 0,
    "prop": "console",
    "ko": "격리 방송",
    "en": "Quarantine broadcast",
    "bodyKo": "격리 프로토콜 활성화. 외부 송신 차단. 생물학적 오염 확인.",
    "bodyEn": "Quarantine protocol active. External transmission blocked. Biological contamination confirmed."
   }
  ],
  "opening": [
   "정거장인가? 아무도 없어.",
   "Where am I? No one's here."
  ],
  "closing": [
   "방송을 확인해야겠어.",
   "I need to check that broadcast."
  ]
 },
 {
  "id": 1,
  "chapter": "CHAPTER 01",
  "ko": "침묵의 식당",
  "en": "Silent Mess",
  "tasks": [
   {
    "id": "R04",
    "f": 0,
    "room": "cafeteria",
    "nth": 0,
    "prop": "counter",
    "ko": "식당 인수인계",
    "en": "Mess handover",
    "bodyKo": "마지막 식판의 쪽지: 볼코프에게 실험을 중지하라고 전해줘.",
    "bodyEn": "Note on the last tray: tell Volkov to stop the experiment."
   },
   {
    "id": "R05",
    "f": 0,
    "room": "locker",
    "nth": 0,
    "prop": "lockerrow",
    "ko": "직원의 편지",
    "en": "Crew letter",
    "bodyKo": "알렉세이 볼코프는 같은 꿈을 꾸다가 자신의 이름을 잊기 시작했다.",
    "bodyEn": "Alexei Volkov kept dreaming the same dream, then began forgetting his name."
   },
   {
    "id": "R06",
    "f": 0,
    "room": "comms",
    "nth": 0,
    "prop": "console",
    "ko": "마지막 교신",
    "en": "Last transmission",
    "bodyKo": "구조 요청은 관제실에서 승인되지 않았다. 통신 장비는 정상이다.",
    "bodyEn": "The distress call was denied by Control. The radio is functional."
   }
  ],
  "opening": [
   "식판이 그대로야. 모두 어디로 간 거지?",
   "The trays are still here. Where did everyone go?"
  ],
  "closing": [
   "누군가 송신을 막았어.",
   "Someone blocked the transmission."
  ]
 },
 {
  "id": 2,
  "chapter": "CHAPTER 01",
  "ko": "삭제된 명단",
  "en": "Erased Roster",
  "tasks": [
   {
    "id": "R07",
    "f": 0,
    "room": "office",
    "nth": 1,
    "prop": "desk",
    "ko": "퇴직 처리 기록",
    "en": "Erased employee file",
    "bodyKo": "퇴직 사유가 사망으로 변경됐다. 기록 시간은 사고 하루 전이다.",
    "bodyEn": "Termination reason changed to deceased, one day before the accident."
   },
   {
    "id": "R08",
    "f": 0,
    "room": "storage",
    "nth": 0,
    "prop": "cratestack",
    "ko": "직원 소지품",
    "en": "Personal effects",
    "bodyKo": "가족 사진과 미발송 편지가 밀봉되어 폐기 명령을 기다린다.",
    "bodyEn": "Family photos and unsent letters, sealed for disposal."
   },
   {
    "id": "R09",
    "f": 0,
    "room": "observe",
    "nth": 0,
    "prop": "table_low",
    "ko": "관측 메모",
    "en": "Observation note",
    "bodyKo": "직원은 지구 위의 같은 별자리가 반복된다고 기록했다.",
    "bodyEn": "A crew member recorded the same star positions repeating above Earth."
   }
  ],
  "opening": [
   "사람들을 지워버렸군.",
   "They erased the people."
  ],
  "closing": [
   "이 기록의 시간이 이상해.",
   "These timestamps are wrong."
  ]
 },
 {
  "id": 3,
  "chapter": "CHAPTER 01",
  "ko": "닫힌 관제실",
  "en": "Control Lockdown",
  "tasks": [
   {
    "id": "R10",
    "f": 0,
    "room": "office",
    "nth": 2,
    "prop": "filing",
    "ko": "통제 권한",
    "en": "Control authorization",
    "bodyKo": "긴급 명령 권한은 연구 책임자 M-02에게만 있다.",
    "bodyEn": "Emergency authority belongs to director M-02 alone."
   },
   {
    "id": "R11",
    "f": 0,
    "room": "comms",
    "nth": 1,
    "prop": "serverrack",
    "ko": "송신 차단 로그",
    "en": "Transmission block",
    "bodyKo": "구조 요청 차단은 자동 시스템이 아니라 M-02의 인증으로 실행됐다.",
    "bodyEn": "The distress-call block was authenticated by M-02, not automation."
   },
   {
    "id": "R12",
    "f": 0,
    "room": "control",
    "nth": 0,
    "prop": "screens",
    "ko": "관제 복구",
    "en": "Control recovery",
    "bodyKo": "봉쇄를 해제하려면 명령권자의 기록을 복원하라.",
    "bodyEn": "Restore the authorized command record to lift the block."
   }
  ],
  "opening": [
   "왜 M-02라는 번호가 자꾸 나오는 거지?",
   "Why does M-02 keep appearing?"
  ],
  "closing": [
   "연구 구역으로 내려가야 해.",
   "I need to reach the research deck."
  ]
 },
 {
  "id": 4,
  "chapter": "CHAPTER 02",
  "ko": "프로젝트 호스트",
  "en": "Project HOST",
  "tasks": [
   {
    "id": "R13",
    "f": 1,
    "room": "lab",
    "nth": 0,
    "prop": "bench",
    "ko": "외계 검체 발견",
    "en": "Extraterrestrial specimen",
    "bodyKo": "검체 H-0는 손상된 조직을 복원하며 숙주의 유전자 발현을 바꾼다.",
    "bodyEn": "H-0 repairs tissue and alters host gene expression."
   },
   {
    "id": "R14",
    "f": 1,
    "room": "specimen",
    "nth": 0,
    "prop": "cryotube",
    "ko": "검체 보존 일지",
    "en": "Containment log",
    "bodyKo": "외부 자극 없이 심박이 확인됐다. 죽은 조직에서 움직임이 관측됐다.",
    "bodyEn": "A heartbeat without stimulation. Dead tissue began moving."
   },
   {
    "id": "R15",
    "f": 1,
    "room": "server",
    "nth": 0,
    "prop": "serverrack",
    "ko": "HOST 연구 목적",
    "en": "HOST directive",
    "bodyKo": "연구 목적이 치료에서 적응으로 바뀌었다. 인체 시험 승인서는 암호화됐다.",
    "bodyEn": "Research shifted from treatment to adaptation. Human-trial authorization was encrypted."
   }
  ],
  "opening": [
   "저 안에 있는 건 인간이 아니야.",
   "Whatever's in there isn't human."
  ],
  "closing": [
   "누가 인체 시험을 승인한 거야?",
   "Who authorized human trials?"
  ]
 },
 {
  "id": 5,
  "chapter": "CHAPTER 02",
  "ko": "첫 번째 숙주",
  "en": "First Host",
  "tasks": [
   {
    "id": "R16",
    "f": 1,
    "room": "surgery",
    "nth": 0,
    "prop": "optable",
    "ko": "수술 기록 H-01",
    "en": "Surgery H-01",
    "bodyKo": "시험 대상 A. Volkov. 수술 중단 요청이 묵살됐다.",
    "bodyEn": "Subject A. Volkov. His request to stop was ignored."
   },
   {
    "id": "R17",
    "f": 1,
    "room": "lab",
    "nth": 1,
    "prop": "hood",
    "ko": "적응 반응",
    "en": "Adaptation response",
    "bodyKo": "골격 재구성이 시작됐다. 대상은 의식을 유지한 채 고통을 호소했다.",
    "bodyEn": "Skeletal reconstruction began. The conscious subject reported pain."
   },
   {
    "id": "R18",
    "f": 1,
    "room": "cold",
    "nth": 0,
    "prop": "freezer",
    "ko": "혈청 보관 기록",
    "en": "Serum storage",
    "bodyKo": "안정화 혈청은 변이를 늦추지만 결합을 제거하지 못한다.",
    "bodyEn": "Stabilizer slows mutation but cannot remove the bond."
   }
  ],
  "opening": [
   "볼코프였어. 저 괴물이...",
   "It was Volkov. That thing..."
  ],
  "closing": [
   "감염체: 나를 기억하는군.",
   "Infected: So you remember me."
  ]
 },
 {
  "id": 6,
  "chapter": "CHAPTER 02",
  "ko": "두 번째 파형",
  "en": "Second Signal",
  "tasks": [
   {
    "id": "R19",
    "f": 1,
    "room": "office",
    "nth": 0,
    "prop": "filing",
    "ko": "기억 복원 보고",
    "en": "Memory recovery",
    "bodyKo": "H-02는 외형 변화가 없다. 기억이 이전 상태로 복구된다.",
    "bodyEn": "H-02 has no visible mutation. Memory reverts to an earlier state."
   },
   {
    "id": "R20",
    "f": 1,
    "room": "server",
    "nth": 1,
    "prop": "serverrack",
    "ko": "중복 신호",
    "en": "Duplicate signal",
    "bodyKo": "600초 간격으로 동일 신호가 반복된다.",
    "bodyEn": "The identical signal repeats every 600 seconds."
   },
   {
    "id": "R21",
    "f": 1,
    "room": "lab",
    "nth": 2,
    "prop": "bench",
    "ko": "기억 동기화",
    "en": "Memory synchronization",
    "bodyKo": "H-01은 육체 적응, H-02는 의식 복원. 두 개체는 연결되어 있다.",
    "bodyEn": "H-01 adapts physically; H-02 restores consciousness. They are linked."
   }
  ],
  "opening": [
   "이 복도를 몇 번이나 지나왔지?",
   "How many times have I walked this corridor?"
  ],
  "closing": [
   "감염체: 이번에는... 끝낼 수 있나?",
   "Infected: Can you... end it this time?"
  ]
 },
 {
  "id": 7,
  "chapter": "CHAPTER 03",
  "ko": "전력의 단절",
  "en": "Power Failure",
  "tasks": [
   {
    "id": "R22",
    "f": 2,
    "room": "power",
    "nth": 0,
    "prop": "generator",
    "ko": "보조 발전기",
    "en": "Auxiliary generator",
    "bodyKo": "발전기는 정상. 격리 전력선만 수동으로 분리됐다.",
    "bodyEn": "Generator functional. Only containment power was manually disconnected."
   },
   {
    "id": "R23",
    "f": 2,
    "room": "workshop",
    "nth": 0,
    "prop": "workbench",
    "ko": "정비 작업표",
    "en": "Maintenance sheet",
    "bodyKo": "M-02 인증. 전력 차단 후 수동 복구 금지.",
    "bodyEn": "Authenticated by M-02. Manual restoration forbidden."
   },
   {
    "id": "R24",
    "f": 2,
    "room": "cooling",
    "nth": 0,
    "prop": "pump",
    "ko": "냉각 회로",
    "en": "Cooling circuit",
    "bodyKo": "냉각 펌프 재가동으로 격리 독립 전원을 확인할 수 있다.",
    "bodyEn": "Restart the coolant pump to verify independent containment power."
   }
  ],
  "opening": [
   "전원을 끈 건 사고가 아니었어.",
   "The power failure was deliberate."
  ],
  "closing": [
   "누군가 격리를 해제했어.",
   "Someone opened containment."
  ]
 },
 {
  "id": 8,
  "chapter": "CHAPTER 03",
  "ko": "격리 해제",
  "en": "Containment Breach",
  "tasks": [
   {
    "id": "R25",
    "f": 2,
    "room": "containment",
    "nth": 0,
    "prop": "cell",
    "ko": "격리실 점검",
    "en": "Containment inspection",
    "bodyKo": "문은 내부에서 파괴되지 않았다. 외부 단말에서 열었다.",
    "bodyEn": "The door wasn't broken from inside. An external terminal opened it."
   },
   {
    "id": "R26",
    "f": 2,
    "room": "power",
    "nth": 1,
    "prop": "transformer",
    "ko": "전력 로그",
    "en": "Power log",
    "bodyKo": "격리 해제 직후 M-02의 생체 신호가 사라졌다.",
    "bodyEn": "M-02's biosignature vanished after the breach."
   },
   {
    "id": "R27",
    "f": 2,
    "room": "shelter",
    "nth": 0,
    "prop": "console",
    "ko": "안전구역 기록",
    "en": "Shelter record",
    "bodyKo": "최종 변이 이후 안전지대가 무력화된다. 8분을 넘기지 말 것.",
    "bodyEn": "Shelters fail after final mutation. Do not exceed eight minutes."
   }
  ],
  "opening": [
   "내가 문을 열었다는 건가?",
   "Did I open that door?"
  ],
  "closing": [
   "감염체: 네가... 나를 밖으로 보냈어.",
   "Infected: You... let me out."
  ]
 },
 {
  "id": 9,
  "chapter": "CHAPTER 03",
  "ko": "회복되지 않는 기억",
  "en": "Unrestored Memory",
  "tasks": [
   {
    "id": "R28",
    "f": 2,
    "room": "workshop",
    "nth": 1,
    "prop": "workbench",
    "ko": "손상된 녹음",
    "en": "Corrupted recording",
    "bodyKo": "볼코프: 내 몸이 더는 내 것이 아니야. M-02: 조금만 더 버텨.",
    "bodyEn": "Volkov: My body isn't mine. M-02: Hold on."
   },
   {
    "id": "R29",
    "f": 2,
    "room": "storage",
    "nth": 1,
    "prop": "shelf",
    "ko": "폐기된 실험복",
    "en": "Discarded suit",
    "bodyKo": "명찰은 M-02. 동일 생체 신호의 혈액 검체 두 개가 있다.",
    "bodyEn": "Badge M-02. Two blood samples share a biosignature."
   },
   {
    "id": "R30",
    "f": 2,
    "room": "cooling",
    "nth": 1,
    "prop": "pump",
    "ko": "기억 전력 결합",
    "en": "Memory circuit",
    "bodyKo": "전원 차단은 기록을 지웠지만 숙주의 기억은 지우지 못했다.",
    "bodyEn": "Power loss erased records, not host memories."
   }
  ],
  "opening": [
   "녹음 속의 그 사람은 나였어.",
   "That was my voice in the recording."
  ],
  "closing": [
   "왜 계속 다시 시작되는 거지?",
   "Why does it keep restarting?"
  ]
 },
 {
  "id": 10,
  "chapter": "CHAPTER 04",
  "ko": "화물 목록",
  "en": "Manifest",
  "tasks": [
   {
    "id": "R31",
    "f": 3,
    "room": "logistics",
    "nth": 0,
    "prop": "cratestack",
    "ko": "운송 명세서",
    "en": "Manifest",
    "bodyKo": "H-0 검체의 목적지는 지구. 밀봉 화물 여섯 개가 출항 대기 중이다.",
    "bodyEn": "H-0 destination: Earth. Six sealed containers await departure."
   },
   {
    "id": "R32",
    "f": 3,
    "room": "cargo",
    "nth": 0,
    "prop": "crate",
    "ko": "봉인 기록",
    "en": "Seal record",
    "bodyKo": "출항 승인은 격리 직전에 입력됐다. 검사는 완료되지 않았다.",
    "bodyEn": "Departure authorized before quarantine. Inspection incomplete."
   },
   {
    "id": "R33",
    "f": 3,
    "room": "storage",
    "nth": 0,
    "prop": "shelf",
    "ko": "운송 취소 명령",
    "en": "Shipment cancellation",
    "bodyKo": "감염 확산 위험이 확인됐으나 취소 명령은 처리되지 않았다.",
    "bodyEn": "Spread risk confirmed; cancellation was never processed."
   }
  ],
  "opening": [
   "저 화물이 지구에 도착한다면...",
   "If that shipment reaches Earth..."
  ],
  "closing": [
   "반드시 여기서 멈춰야 해.",
   "I must stop it here."
  ]
 },
 {
  "id": 11,
  "chapter": "CHAPTER 04",
  "ko": "귀환 명령",
  "en": "Return Order",
  "tasks": [
   {
    "id": "R34",
    "f": 3,
    "room": "comms",
    "nth": 0,
    "prop": "console",
    "ko": "지구 수신 기록",
    "en": "Earth relay",
    "bodyKo": "본사: 검체 회수 우선. 연구원 대피는 후순위.",
    "bodyEn": "Headquarters: specimens first. Crew evacuation secondary."
   },
   {
    "id": "R35",
    "f": 3,
    "room": "office",
    "nth": 0,
    "prop": "filing",
    "ko": "출항자 명단",
    "en": "Departure roster",
    "bodyKo": "예약된 좌석은 연구 책임자 한 명뿐. 볼코프는 삭제됐다.",
    "bodyEn": "Only one seat reserved, for the director. Volkov removed."
   },
   {
    "id": "R36",
    "f": 3,
    "room": "observe",
    "nth": 0,
    "prop": "table_low",
    "ko": "마지막 편지",
    "en": "Last letter",
    "bodyKo": "볼코프: 나를 지구로 데려가지 마. 네가 살아서 진실을 전해.",
    "bodyEn": "Volkov: Don't take me to Earth. Survive and tell the truth."
   }
  ],
  "opening": [
   "볼코프는 자신이 어떻게 될지 알고 있었어.",
   "Volkov knew what would happen."
  ],
  "closing": [
   "나 혼자 돌아가는 게 맞는 걸까?",
   "Is going home alone really right?"
  ]
 },
 {
  "id": 12,
  "chapter": "CHAPTER 04",
  "ko": "완전한 혈청",
  "en": "Complete Serum",
  "tasks": [
   {
    "id": "R37",
    "f": 1,
    "room": "lab",
    "nth": 0,
    "prop": "bench",
    "ko": "혈청 배합 이론",
    "en": "Serum theory",
    "bodyKo": "캡슐은 전달체, 치료제는 결합 분리, 안정제는 숙주 보호.",
    "bodyEn": "Capsule: delivery. Cure: bond separation. Stabilizer: host protection."
   },
   {
    "id": "R38",
    "f": 1,
    "room": "cold",
    "nth": 0,
    "prop": "freezer",
    "ko": "복합 치료 시험",
    "en": "Combined treatment",
    "bodyKo": "세 성분으로 H-01을 안정화한다. H-02는 별도 교정이 필요하다.",
    "bodyEn": "Three components stabilize H-01. H-02 requires separate correction."
   },
   {
    "id": "R39",
    "f": 3,
    "room": "workshop",
    "nth": 0,
    "prop": "workbench",
    "ko": "조합 장치 점검",
    "en": "Mixer inspection",
    "bodyKo": "B 링 조합기 정상. 네 잠금장치 해제 후 세 성분을 투입하라.",
    "bodyEn": "B-ring mixer functional. Open four locks, then add three components."
   }
  ],
  "opening": [
   "아직 치료할 수 있어.",
   "There is still a cure."
  ],
  "closing": [
   "감염체: 나를... 잊지 마.",
   "Infected: Don't... forget me."
  ]
 },
 {
  "id": 13,
  "chapter": "CHAPTER 05",
  "ko": "승인자",
  "en": "The Authorizer",
  "tasks": [
   {
    "id": "R40",
    "f": 0,
    "room": "control",
    "nth": 0,
    "prop": "console",
    "ko": "최종 승인서",
    "en": "Final authorization",
    "bodyKo": "PROJECT HOST 최종 승인자 M-02. 인체 실험 전면 승인.",
    "bodyEn": "PROJECT HOST final authorizer: M-02. Human trials approved."
   },
   {
    "id": "R41",
    "f": 0,
    "room": "medbay",
    "nth": 0,
    "prop": "medcab",
    "ko": "환자 확인서",
    "en": "Patient identification",
    "bodyKo": "M-02는 직원 번호가 아니라 두 번째 숙주의 임상 번호다.",
    "bodyEn": "M-02 is the second host's clinical designation, not an employee ID."
   },
   {
    "id": "R42",
    "f": 1,
    "room": "server",
    "nth": 0,
    "prop": "serverrack",
    "ko": "신원 복원",
    "en": "Identity reconstruction",
    "bodyKo": "H-02의 생체 신호와 연구 책임자의 신호가 일치한다.",
    "bodyEn": "H-02's biosignature matches the director."
   }
  ],
  "opening": [
   "내가 이 모든 걸 시작했어.",
   "I started all of this."
  ],
  "closing": [
   "내가 두 번째 숙주였어.",
   "I was the second host."
  ]
 },
 {
  "id": 14,
  "chapter": "CHAPTER 05",
  "ko": "반복의 기원",
  "en": "Origin of the Loop",
  "tasks": [
   {
    "id": "R43",
    "f": 1,
    "room": "specimen",
    "nth": 0,
    "prop": "cryotube",
    "ko": "공생 기록",
    "en": "Symbiosis record",
    "bodyKo": "H-0는 숙주 생존을 위해 의식을 복원한다. 사망이 반복을 유발한다.",
    "bodyEn": "H-0 restores consciousness to preserve the host. Death triggers recurrence."
   },
   {
    "id": "R44",
    "f": 2,
    "room": "containment",
    "nth": 0,
    "prop": "cell",
    "ko": "두 숙주 연결",
    "en": "Linked hosts",
    "bodyKo": "두 숙주 모두 안정화해야 반복이 끊어진다.",
    "bodyEn": "Both hosts must stabilize to end recurrence."
   },
   {
    "id": "R45",
    "f": 3,
    "room": "comms",
    "nth": 0,
    "prop": "console",
    "ko": "원본 기록 송신",
    "en": "Original logs",
    "bodyKo": "네 구역 ORIGIN 기록으로 자기 교정 절차를 복원할 수 있다.",
    "bodyEn": "Four ORIGIN records reconstruct self-correction."
   }
  ],
  "opening": [
   "도망치는 게 아니라 끝내야 해.",
   "I must end it, not run."
  ],
  "closing": [
   "감염체: 우리 둘 다... 아직 살아 있어.",
   "Infected: Both of us... are still alive."
  ]
 },
 {
  "id": 15,
  "chapter": "CHAPTER 05",
  "ko": "최후의 선택",
  "en": "Final Choice",
  "tasks": [
   {
    "id": "R46",
    "f": 0,
    "room": "office",
    "nth": 0,
    "prop": "filing",
    "ko": "자기 교정 절차",
    "en": "Self-correction",
    "bodyKo": "완전한 치료는 두 숙주의 연결을 끊는다. 불완전한 치료는 지구를 위협한다.",
    "bodyEn": "Complete treatment severs both hosts' link. Incomplete treatment endangers Earth."
   },
   {
    "id": "R47",
    "f": 2,
    "room": "power",
    "nth": 0,
    "prop": "generator",
    "ko": "최종 격리 확인",
    "en": "Final quarantine",
    "bodyKo": "격리 유지, 공생 수용, 귀환 중 어떤 선택도 강제되지 않는다.",
    "bodyEn": "Containment, symbiosis, and return remain voluntary."
   },
   {
    "id": "R48",
    "f": 3,
    "room": "cargo",
    "nth": 1,
    "prop": "crate",
    "ko": "출항 확인",
    "en": "Departure check",
    "bodyKo": "도킹 준비 완료. 마지막 루프에서 백신을 제작해 볼코프에게 투여하라.",
    "bodyEn": "Dock ready. In the final loop, make the vaccine and administer it to Volkov."
   }
  ],
  "opening": [
   "알렉세이. 이번에는 약속을 지킬게.",
   "Alexei. This time I'll keep my promise."
  ],
  "closing": [
   "모든 걸 기억해. 이제 내가 선택할 차례야.",
   "I remember everything. Now the choice is mine."
  ]
 }
];
const STORY_ORIGIN_V35=[
 {
  "id": "O1",
  "f": 0,
  "room": "observe",
  "nth": 1,
  "prop": "table_low",
  "ko": "ORIGIN 01 · 인지 기준점",
  "en": "ORIGIN 01 · Cognitive anchor",
  "bodyKo": "의식 복원 기준점은 최초 각성 순간이다. 외부 기록은 반복을 넘어 보존된다.",
  "bodyEn": "The conscious anchor is the first awakening. External records survive recurrence."
 },
 {
  "id": "O2",
  "f": 1,
  "room": "specimen",
  "nth": 1,
  "prop": "cryotube",
  "ko": "ORIGIN 02 · 분리 원리",
  "en": "ORIGIN 02 · Separation",
  "bodyKo": "두 숙주 신호를 동시에 안정화하면 연결을 안전하게 분리할 수 있다.",
  "bodyEn": "Stabilize both host signals to separate the bond safely."
 },
 {
  "id": "O3",
  "f": 2,
  "room": "cooling",
  "nth": 2,
  "prop": "pump",
  "ko": "ORIGIN 03 · 동기화",
  "en": "ORIGIN 03 · Synchronization",
  "bodyKo": "숙주 교정에는 격리 전력의 독립 동기화 기록이 필요하다.",
  "bodyEn": "Host correction requires independent containment-power synchronization."
 },
 {
  "id": "O4",
  "f": 3,
  "room": "comms",
  "nth": 1,
  "prop": "serverrack",
  "ko": "ORIGIN 04 · 귀환 코드",
  "en": "ORIGIN 04 · Return code",
  "bodyKo": "네 원본 기록이 일치하면 자기 교정 명령이 승인된다.",
  "bodyEn": "Self-correction is authorized when all four originals match."
 }
];
const STORY_ENDINGS_V35={
 "escape": {
  "ko": "ESCAPE · 귀환",
  "en": "ESCAPE · Return",
  "lines": [
   [
    "survivor",
    "알렉세이, 이제 끝났어. 지구로 돌아간다.",
    "Alexei, it is over. I am going home."
   ],
   [
    "system",
    "출항 승인. 생체 신호 검사 완료.",
    "Departure authorized. Biosignature scan complete."
   ],
   [
    "infected",
    "아직... 끝나지 않았어.",
    "It is... not over."
   ],
   [
    "survivor",
    "잠깐. 내 손이...",
    "Wait. My hand..."
   ]
  ]
 },
 "sacrifice": {
  "ko": "SACRIFICE · 격리",
  "en": "SACRIFICE · Containment",
  "lines": [
   [
    "survivor",
    "지구로 돌아갈 수는 없어. 내가 여기 남겠다.",
    "I cannot return to Earth. I will stay."
   ],
   [
    "system",
    "외부 출항 중단. 기록 송신 완료.",
    "Departure canceled. Records transmitted."
   ],
   [
    "infected",
    "고맙다... 친구.",
    "Thank you... my friend."
   ],
   [
    "survivor",
    "누군가는 이 기록을 읽겠지.",
    "Someone will read these records."
   ]
  ]
 },
 "evolution": {
  "ko": "EVOLUTION · 공생",
  "en": "EVOLUTION · Symbiosis",
  "lines": [
   [
    "survivor",
    "우리는 끝이 아니라 시작일지도 몰라.",
    "Perhaps we are not the end, but the beginning."
   ],
   [
    "infected",
    "우리의... 목소리가... 하나가 된다.",
    "Our... voices... become one."
   ],
   [
    "system",
    "신규 생체 신호 감지. 분류 불가.",
    "New biosignature detected. Classification unavailable."
   ],
   [
    "survivor",
    "나는 더 이상 혼자가 아니다.",
    "I am no longer alone."
   ]
  ]
 },
 "origin": {
  "ko": "ORIGIN · 기원",
  "en": "ORIGIN · Origin",
  "lines": [
   [
    "system",
    "원본 기록 일치. 두 숙주 교정 절차 승인.",
    "Original records matched. Dual-host correction authorized."
   ],
   [
    "survivor",
    "알렉세이, 이번에는 둘 다 살아서 나가자.",
    "Alexei, this time we both leave alive."
   ],
   [
    "infected",
    "이제... 기억해.",
    "Now... remember."
   ],
   [
    "system",
    "생체 연결 해제. 시간 기록 정상화.",
    "Biological link severed. Time records normalized."
   ],
   [
    "survivor",
    "다시는 이곳에서 깨어나지 않을 거야.",
    "I will never wake up here again."
   ]
  ]
 }
};
const STORY_PUZZLES_V35=[{"question":["기록에 따르면 M-02의 상태는?","What is M-02's condition?"],"options":[["기억 상실","Amnesia"],["골절","Fracture"],["정상 상태","Normal"]],"correct":0},{"question":["볼코프가 잊기 시작한 것은?","What did Volkov begin forgetting?"],"options":[["출입 코드","Access code"],["자신의 이름","His name"],["장비 위치","Equipment location"]],"correct":1},{"question":["사망 기록의 시각은 언제인가?","When was the death record entered?"],"options":[["사고 이후","After the accident"],["사고와 동시에","At the accident"],["사고 하루 전","One day before the accident"]],"correct":2},{"question":["긴급 명령의 인증 주체는?","Who authenticated the emergency order?"],"options":[["M-02","M-02"],["자동 센서","Automatic sensors"],["물류 담당자","Logistics officer"]],"correct":0},{"question":["H-0가 가진 능력은?","What does H-0 do?"],"options":[["전력 생산","Generate power"],["손상 조직 복원","Repair damaged tissue"],["온도 감지","Detect temperature"]],"correct":1},{"question":["H-01의 원래 이름은?","Who was H-01?"],"options":[["연구 책임자","Research director"],["관제 담당자","Control officer"],["알렉세이 볼코프","Alexei Volkov"]],"correct":2},{"question":["H-02의 특화 능력은?","What is H-02's specialization?"],"options":[["의식 복원","Conscious restoration"],["골격 재구성","Skeletal reconstruction"],["열 방출","Heat emission"]],"correct":0},{"question":["격리 전력 차단 원인은?","What cut containment power?"],"options":[["발전기 고장","Generator failure"],["수동 분리","Manual disconnection"],["우주 충돌","Orbital collision"]],"correct":1},{"question":["격리실 문은 어디에서 열렸나?","Where was containment opened from?"],"options":[["내부","Inside"],["자동 타이머","Automatic timer"],["외부 단말","External terminal"]],"correct":2},{"question":["전원 차단 이후에도 남은 것은?","What survived the power loss?"],"options":[["숙주의 기억","Host memory"],["모든 서버 기록","All server logs"],["출입 코드","Access codes"]],"correct":0},{"question":["검체 화물의 목적지는?","Where were the specimens headed?"],"options":[["화성","Mars"],["지구","Earth"],["달","Moon"]],"correct":1},{"question":["출항 좌석은 누구에게 예약됐나?","Who had the reserved seat?"],"options":[["모든 직원","All crew"],["볼코프","Volkov"],["연구 책임자","Research director"]],"correct":2},{"question":["숙주 보호에 필요한 성분은?","Which ingredient protects the host?"],"options":[["안정제","Stabilizer"],["캡슐","Capsule"],["일반 소독제","Disinfectant"]],"correct":0},{"question":["M-02는 무엇을 의미하는가?","What does M-02 designate?"],"options":[["전력 계통 번호","Power circuit ID"],["두 번째 숙주의 임상 번호","Second host's clinical ID"],["화물 식별번호","Cargo ID"]],"correct":1},{"question":["반복을 끊기 위한 조건은?","What ends the recurrence?"],"options":[["정거장 전원 차단","Cut station power"],["H-01만 치료","Treat H-01 alone"],["두 숙주 안정화","Stabilize both hosts"]],"correct":2},{"question":["불완전한 치료의 결과는?","What can incomplete treatment cause?"],"options":[["지구로 감염 위험 전파","Carry infection risk to Earth"],["모든 기억 삭제","Erase all memories"],["자동 격리 해제","Automatic quarantine release"]],"correct":0}];
const STORY_FIELD_V35=[[{"id":"F01","f":0,"room":"control","nth":0,"prop":"console","ko":"진료실 경보 확인","en":"Check medical alarm","kind":"signal","field":true,"order":[0,1,2]},{"id":"F02","f":0,"room":"locker","nth":2,"prop":"lockerrow","ko":"환자 식별표 확보","en":"Recover patient tag","kind":"archive","field":true,"order":[1,2,0]},{"id":"F03","f":0,"room":"observe","nth":1,"prop":"table_low","ko":"궤도 기준 시각 확인","en":"Check orbital reference","kind":"signal","field":true,"order":[2,0,1]},{"id":"F04","f":0,"room":"comms","nth":0,"prop":"console","ko":"비상 채널 동조","en":"Tune emergency channel","kind":"signal","field":true,"order":[0,1,2]}],[{"id":"F05","f":0,"room":"office","nth":3,"prop":"desk","ko":"교대 일정 대조","en":"Compare shift schedule","kind":"archive","field":true,"order":[1,2,0]},{"id":"F06","f":0,"room":"cafeteria","nth":1,"prop":"counter","ko":"식당 전력 복원","en":"Restore mess power","kind":"power","field":true,"order":[2,0,1]},{"id":"F07","f":0,"room":"storage","nth":2,"prop":"shelf","ko":"개인 물품 봉인","en":"Seal personal effects","kind":"seal","field":true,"order":[0,1,2]},{"id":"F08","f":0,"room":"observe","nth":2,"prop":"table_low","ko":"외부 신호 확인","en":"Check external signal","kind":"signal","field":true,"order":[1,2,0]}],[{"id":"F09","f":0,"room":"locker","nth":3,"prop":"lockerrow","ko":"분실 명찰 복구","en":"Recover lost badges","kind":"archive","field":true,"order":[2,0,1]},{"id":"F10","f":0,"room":"office","nth":4,"prop":"filing","ko":"삭제 파일의 백업","en":"Backup erased files","kind":"archive","field":true,"order":[0,1,2]},{"id":"F11","f":0,"room":"comms","nth":0,"prop":"serverrack","ko":"녹음 복호화","en":"Decode crew recording","kind":"signal","field":true,"order":[1,2,0]},{"id":"F12","f":0,"room":"storage","nth":3,"prop":"crate","ko":"폐기 상자 검수","en":"Inspect disposal crate","kind":"seal","field":true,"order":[2,0,1]}],[{"id":"F13","f":0,"room":"office","nth":5,"prop":"desk","ko":"인증 단말 준비","en":"Prepare authorization terminal","kind":"signal","field":true,"order":[0,1,2]},{"id":"F14","f":0,"room":"observe","nth":0,"prop":"table_low","ko":"기록 시각 교차 확인","en":"Cross-check timestamps","kind":"archive","field":true,"order":[1,2,0]},{"id":"F15","f":1,"room":"server","nth":2,"prop":"serverrack","ko":"통신 백업 조회","en":"Query relay backup","kind":"signal","field":true,"order":[2,0,1]},{"id":"F16","f":0,"room":"control","nth":0,"prop":"console","ko":"관제 회로 복구","en":"Restore control circuit","kind":"power","field":true,"order":[0,1,2]}],[{"id":"F17","f":1,"room":"surgery","nth":0,"prop":"medcab","ko":"오염 검사 준비","en":"Prepare contamination check","kind":"sample","field":true,"order":[1,2,0]},{"id":"F18","f":1,"room":"lab","nth":3,"prop":"hood","ko":"배양 장치 환기","en":"Vent culture equipment","kind":"power","field":true,"order":[2,0,1]},{"id":"F19","f":1,"room":"storage","nth":1,"prop":"shelf","ko":"검체 반출 목록 검증","en":"Verify sample manifest","kind":"archive","field":true,"order":[0,1,2]},{"id":"F20","f":1,"room":"server","nth":3,"prop":"serverrack","ko":"연구 데이터 복원","en":"Restore research data","kind":"signal","field":true,"order":[1,2,0]}],[{"id":"F21","f":1,"room":"lab","nth":4,"prop":"bench","ko":"실험 중단 요청 확인","en":"Verify stop request","kind":"archive","field":true,"order":[2,0,1]},{"id":"F22","f":1,"room":"specimen","nth":2,"prop":"cryotube","ko":"숙주 안정성 점검","en":"Check host stability","kind":"sample","field":true,"order":[0,1,2]},{"id":"F23","f":1,"room":"office","nth":1,"prop":"filing","ko":"동의서 원본 대조","en":"Compare original consent","kind":"archive","field":true,"order":[1,2,0]},{"id":"F24","f":2,"room":"containment","nth":0,"prop":"cell","ko":"격리 경보 회수","en":"Recover containment alarm","kind":"signal","field":true,"order":[2,0,1]}],[{"id":"F25","f":1,"room":"server","nth":2,"prop":"serverrack","ko":"기억 파형 채널 선택","en":"Select memory waveform","kind":"signal","field":true,"order":[0,1,2]},{"id":"F26","f":1,"room":"specimen","nth":1,"prop":"cryotube","ko":"중복 검체 검사","en":"Inspect duplicate sample","kind":"sample","field":true,"order":[1,2,0]},{"id":"F27","f":0,"room":"observe","nth":2,"prop":"table_low","ko":"기준 시각 역산","en":"Reconstruct reference time","kind":"archive","field":true,"order":[2,0,1]},{"id":"F28","f":1,"room":"lab","nth":5,"prop":"hood","ko":"기억 관측 장치 보정","en":"Calibrate memory monitor","kind":"power","field":true,"order":[0,1,2]}],[{"id":"F29","f":2,"room":"power","nth":2,"prop":"generator","ko":"예비 전력 회로 검사","en":"Test auxiliary circuit","kind":"power","field":true,"order":[1,2,0]},{"id":"F30","f":2,"room":"workshop","nth":2,"prop":"workbench","ko":"격리 전원 부품 확인","en":"Inspect containment relay","kind":"seal","field":true,"order":[2,0,1]},{"id":"F31","f":2,"room":"cooling","nth":2,"prop":"pump","ko":"냉각 계통 압력 확인","en":"Check coolant pressure","kind":"power","field":true,"order":[0,1,2]},{"id":"F32","f":1,"room":"server","nth":1,"prop":"serverrack","ko":"전원 차단 시각 대조","en":"Compare shutdown timestamp","kind":"archive","field":true,"order":[1,2,0]}],[{"id":"F33","f":2,"room":"power","nth":3,"prop":"transformer","ko":"격리 단말 전원 연결","en":"Reconnect containment terminal","kind":"power","field":true,"order":[2,0,1]},{"id":"F34","f":2,"room":"storage","nth":2,"prop":"crate","ko":"격리 장비 봉인 검사","en":"Inspect containment seal","kind":"seal","field":true,"order":[0,1,2]},{"id":"F35","f":2,"room":"workshop","nth":3,"prop":"workbench","ko":"개방 명령 복구","en":"Recover release command","kind":"signal","field":true,"order":[1,2,0]},{"id":"F36","f":2,"room":"locker","nth":1,"prop":"lockerrow","ko":"보안 직원 기록","en":"Recover security log","kind":"archive","field":true,"order":[2,0,1]}],[{"id":"F37","f":2,"room":"cooling","nth":3,"prop":"pump","ko":"기억 장치 냉각 유지","en":"Maintain memory cooling","kind":"power","field":true,"order":[0,1,2]},{"id":"F38","f":2,"room":"workshop","nth":4,"prop":"workbench","ko":"음성 기록 복원","en":"Recover voice archive","kind":"signal","field":true,"order":[1,2,0]},{"id":"F39","f":0,"room":"office","nth":2,"prop":"filing","ko":"M-02 명찰 대조","en":"Compare M-02 badge","kind":"archive","field":true,"order":[2,0,1]},{"id":"F40","f":1,"room":"specimen","nth":2,"prop":"cryotube","ko":"혈액 검체 이중 검사","en":"Verify paired samples","kind":"sample","field":true,"order":[0,1,2]}],[{"id":"F41","f":3,"room":"logistics","nth":1,"prop":"cratestack","ko":"첫 화물 봉인 검사","en":"Inspect first cargo seal","kind":"seal","field":true,"order":[1,2,0]},{"id":"F42","f":3,"room":"cargo","nth":2,"prop":"crate","ko":"검체 운송번호 대조","en":"Compare shipping IDs","kind":"archive","field":true,"order":[2,0,1]},{"id":"F43","f":3,"room":"storage","nth":3,"prop":"shelf","ko":"예비 검체 보관 확인","en":"Check reserve samples","kind":"sample","field":true,"order":[0,1,2]},{"id":"F44","f":3,"room":"comms","nth":2,"prop":"console","ko":"출항 취소 신호 전송","en":"Transmit cancellation","kind":"signal","field":true,"order":[1,2,0]}],[{"id":"F45","f":3,"room":"office","nth":2,"prop":"filing","ko":"출항 명단 복원","en":"Restore departure roster","kind":"archive","field":true,"order":[2,0,1]},{"id":"F46","f":3,"room":"cargo","nth":3,"prop":"crate","ko":"탈출선 보급품 검수","en":"Inspect shuttle supplies","kind":"seal","field":true,"order":[0,1,2]},{"id":"F47","f":0,"room":"comms","nth":0,"prop":"console","ko":"본사 수신 인증","en":"Authenticate HQ relay","kind":"signal","field":true,"order":[1,2,0]},{"id":"F48","f":3,"room":"logistics","nth":2,"prop":"cratestack","ko":"회수 명령 격리","en":"Isolate recovery order","kind":"seal","field":true,"order":[2,0,1]}],[{"id":"F49","f":1,"room":"lab","nth":6,"prop":"bench","ko":"전달체 검체 검사","en":"Inspect delivery carrier","kind":"sample","field":true,"order":[0,1,2]},{"id":"F50","f":1,"room":"surgery","nth":0,"prop":"medcab","ko":"안정제 원본 검증","en":"Verify stabilizer stock","kind":"sample","field":true,"order":[1,2,0]},{"id":"F51","f":2,"room":"cooling","nth":1,"prop":"pump","ko":"조합기 냉각 시험","en":"Test mixer cooling","kind":"power","field":true,"order":[2,0,1]},{"id":"F52","f":3,"room":"storage","nth":4,"prop":"shelf","ko":"치료제 반출 기록","en":"Recover cure transfer log","kind":"archive","field":true,"order":[0,1,2]}],[{"id":"F53","f":0,"room":"office","nth":4,"prop":"filing","ko":"전자 서명 재구성","en":"Reconstruct signature","kind":"archive","field":true,"order":[1,2,0]},{"id":"F54","f":1,"room":"office","nth":2,"prop":"desk","ko":"임상 번호 확인","en":"Confirm clinical ID","kind":"archive","field":true,"order":[2,0,1]},{"id":"F55","f":2,"room":"power","nth":1,"prop":"transformer","ko":"인증 회로 재시작","en":"Restart authorization circuit","kind":"power","field":true,"order":[0,1,2]},{"id":"F56","f":1,"room":"server","nth":3,"prop":"serverrack","ko":"두 생체 신호 동조","en":"Synchronize biosignatures","kind":"signal","field":true,"order":[1,2,0]}],[{"id":"F57","f":1,"room":"specimen","nth":2,"prop":"cryotube","ko":"공생 반응 대조","en":"Compare symbiosis response","kind":"sample","field":true,"order":[2,0,1]},{"id":"F58","f":2,"room":"workshop","nth":5,"prop":"workbench","ko":"기억 복원 장치 검사","en":"Inspect memory anchor","kind":"power","field":true,"order":[0,1,2]},{"id":"F59","f":0,"room":"control","nth":0,"prop":"console","ko":"원본 기록 인증","en":"Authenticate original logs","kind":"archive","field":true,"order":[1,2,0]},{"id":"F60","f":3,"room":"comms","nth":2,"prop":"console","ko":"외부 기억 송신","en":"Transmit memory archive","kind":"signal","field":true,"order":[2,0,1]}],[{"id":"F61","f":0,"room":"medbay","nth":0,"prop":"medcab","ko":"자기 교정 혈청 검사","en":"Inspect self-correction serum","kind":"sample","field":true,"order":[0,1,2]},{"id":"F62","f":1,"room":"lab","nth":4,"prop":"bench","ko":"이중 숙주 검사","en":"Verify dual-host response","kind":"sample","field":true,"order":[1,2,0]},{"id":"F63","f":2,"room":"cooling","nth":3,"prop":"pump","ko":"독립 격리 전력 동조","en":"Synchronize containment power","kind":"power","field":true,"order":[2,0,1]},{"id":"F64","f":3,"room":"logistics","nth":2,"prop":"cratestack","ko":"마지막 화물 봉인","en":"Seal final cargo","kind":"seal","field":true,"order":[0,1,2]}]];
function storyStepsV35(e){return [e.tasks[0],STORY_FIELD_V35[e.id][0],STORY_FIELD_V35[e.id][1],e.tasks[1],STORY_FIELD_V35[e.id][2],STORY_FIELD_V35[e.id][3],e.tasks[2]];}
function storyRoomV35(rings,t){const rooms=rings[t.f]?.rooms.filter(r=>r.kind===t.room)||[];return rooms.length?rooms[t.nth%rooms.length]:null;}
const STORY_STAGE_SECONDS_V35=24*60;
function storyHasThreatV35(s){return !!s&&s.episode>=1;}
function storyStageV35(s){return storyHasThreatV35(s)?Math.min(4,Math.floor(Math.max(0,s.huntSeconds||0)/STORY_STAGE_SECONDS_V35)):0;}
function storyAdvanceHuntV35(s,dt){if(storyHasThreatV35(s)&&Number.isFinite(dt)&&dt>0)s.huntSeconds+=dt;return storyStageV35(s);}
function storyBlankV35(){return {v:1,episode:0,task:0,records:[],operations:[],loops:1,seconds:0,huntSeconds:0,endings:[],completed:false};}
function storyNormalizeV35(s){const n=storyBlankV35();if(!s||s.v!==1)return n;const allowed=new Set([...STORY_EPISODES_V35.flatMap(e=>e.tasks),...STORY_ORIGIN_V35].map(t=>t.id));n.records=[...new Set((Array.isArray(s.records)?s.records:[]).filter(x=>allowed.has(x)))];const op=new Set(STORY_FIELD_V35.flat().map(t=>t.id));n.operations=[...new Set((Array.isArray(s.operations)?s.operations:[]).filter(x=>op.has(x)))];n.episode=Math.min(STORY_EPISODES_V35.length,Math.max(0,Math.floor(Number(s.episode)||0)));n.task=n.episode===STORY_EPISODES_V35.length?0:Math.min(6,Math.max(0,Math.floor(Number(s.task)||0)));n.loops=Math.max(1,Math.floor(Number(s.loops)||1));n.seconds=Math.max(0,Number(s.seconds)||0);n.huntSeconds=storyHasThreatV35(n)&&Number.isFinite(s.huntSeconds)?Math.max(0,s.huntSeconds):0;n.endings=[...new Set((Array.isArray(s.endings)?s.endings:[]).filter(k=>Object.hasOwn(STORY_ENDINGS_V35,k)))];n.completed=!!s.completed&&n.endings.length>0;n.originReady84=!!s.originReady84;return n;}
function storyCollectV35(s,id){if(s.records.includes(id)||s.operations.includes(id))return false;const ep=STORY_EPISODES_V35[s.episode],step=ep?storyStepsV35(ep)[s.task]:null;if(step?.id!==id&&!STORY_ORIGIN_V35.some(t=>t.id===id))return false;if(step?.id===id&&step.field)s.operations.push(id);else s.records.push(id);if(step?.id===id){s.task++;if(s.task===7){s.episode++;s.task=0;}}return true;}
function storyChoicesV35(s){return ['escape',...(s.originReady84&&STORY_ORIGIN_V35.every(t=>s.records.includes(t.id))?['origin']:[])];}
if(typeof module==='object'&&module.exports)module.exports={STORY_EPISODES_V35,STORY_ORIGIN_V35,STORY_ENDINGS_V35,STORY_PUZZLES_V35,STORY_FIELD_V35,storyStepsV35,storyRoomV35,storyBlankV35,storyNormalizeV35,storyCollectV35,storyChoicesV35,storyHasThreatV35,storyStageV35,storyAdvanceHuntV35};
