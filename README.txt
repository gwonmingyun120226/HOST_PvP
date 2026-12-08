HOST V13 — 공용 서버 연결용 패키지
=====================================
이 패키지는 공개 서버에 아직 배포되지 않았습니다.

[배포 후 플레이]
1. 모두 동일한 공개 게임 사이트 접속.
2. ONLINE PVP에서 닉네임과 역할 선택 후 방 만들기.
3. 방 코드 복사 또는 초대 링크 복사. 친구는 코드 입력 후 방 참가.
4. 생존자 4명 및 감염자 1명이 충족되면 자동 시작.
게임 이용자는 Node.js 또는 BAT를 실행할 필요가 없습니다.
HTML을 직접 열 경우 공용 서버 주소 또는 친구 초대 링크로 연결할 수 있습니다.

[서버 운영자 — 최초 배포 1회]
이 폴더를 웹 호스팅에 배포합니다. Render용 render.yaml 및 Dockerfile 포함.
Render는 이 폴더를 저장소 루트로 업로드한 후 Node web service 설정: npm install --omit=dev / npm start / health check /health.
Docker: docker build -t host-pvp . / docker run --rm -p 8080:8080 host-pvp
다른 Node.js 호스팅: npm start, 호스팅이 정한 PORT 사용.
서버는 한 인스턴스로 운영해야 합니다(메모리 기반 방 상태). 재시작하면 방이 소멸됩니다.
공개 서비스용 보안·부하 검증 및 실제 인터넷 배포는 별도입니다. 무료 호스팅의 절전 및 제한에 유의하세요.

HOST V12 — ONLINE PARTY
=======================
[다른 집/인터넷에서 친구와 플레이]
1. 압축 전체 해제. 호스트 PC에 Node.js 20 이상(LTS)을 설치합니다.
2. 호스트 1명만 START_ONLINE.bat를 실행합니다. 첫 실행 시 공식 cloudflared 도구를 다운로드합니다(Windows x64, ARM64는 x64 에뮬레이션 필요). 이미 설치된 도구도 사용 가능합니다.
3. 임시 HTTPS 공개 주소가 생성됩니다. 브라우저에서 ONLINE PVP > 닉네임과 역할 > 방 만들기를 선택합니다.
4. 초대 링크 복사를 누르고 친구 4명에게 보내세요. 링크를 열면 방 코드가 자동 입력됩니다. 친구는 닉네임/역할을 선택하고 방 참가를 누릅니다.
5. 생존자 4명과 감염자 1명이 모이면 자동 시작합니다. 자동 배정도 가능. 호스트는 창을 닫지 마세요.
6. 게임을 끝내면 Ctrl+C로 임시 서버와 터널을 종료합니다.
같은 서버 주소를 열었다면 6자리 코드만으로 참가할 수 있습니다. 다른 서버에서는 전체 초대 링크를 사용합니다.
친구는 설치할 필요가 없습니다. Chrome/Edge 및 WebGL2 지원 PC 권장.
Cloudflare Quick Tunnel은 계정/이메일 인증이 필요 없는 임시 개발용 공개 주소입니다. 주소는 재실행 시 바뀌고 서비스 가용성은 보장되지 않습니다. 링크를 가진 사람이 접근할 수 있으니 지인에게만 공유하세요.
공개 서버는 이 컴퓨터의 게임 포트만 노출합니다. 파일 폴더 등은 공개되지 않습니다. Node.js 서버를 종료하면 주소도 사용할 수 없습니다.
실제 외부 인터넷 접속 및 Windows 실행 스크립트는 이 개발 환경에서 테스트하지 못했습니다.

[기존 V11 이하 설명 / LAN 방식]
HOST — PvP Edition V7
====================
실제 사람 5인 대전: 생존자 4명 + 감염자 1명. AI가 채우지 않습니다.
기존 오프라인 스토리/자유탐색/AI 테스트 모드는 그대로 있습니다.

[같은 네트워크에서 실행 — 호스트 PC 1대만 Node.js 필요]
1. ZIP 압축을 모두 해제합니다. 파일을 한 폴더에 유지하세요.
2. 호스트 PC에서 Node.js LTS가 없으면 https://nodejs.org/ 에서 설치합니다.
3. START_HOST.bat 실행. Windows 방화벽에서 신뢰하는 개인 네트워크 액세스 허용.
4. 호스트는 http://localhost:8080/ 에 접속합니다.
5. 다른 4명은 브라우저 주소창에 http://호스트PC의IPv4주소:8080/ 을 입력합니다.
   예: http://192.168.0.12:8080/ (예시일 뿐 실제 IPv4 주소는 실행 창에서 확인)
6. ONLINE PVP에서 닉네임/역할 선택, 방 만들기 → 6자리 방 코드 공유.
   나머지는 역할과 방 코드를 입력하고 방 참가. 생존자 4명/감염자 1명이면 자동 시작.
7. 호스트는 서버 창을 닫지 마세요. 25초 이상 연결 끊김 또는 참가자의 방 나가기는 경기 무효.

[서로 다른 인터넷에서 접속]
현재 파일은 서버 소스까지 포함한 배포 가능 패키지이며 공개 서버에 배포되어 있지 않습니다.
Node.js를 지원하는 웹 호스팅에 이 폴더 전체를 올리고 시작 명령을 node server.js 로 설정합니다.
서버는 PORT 환경변수를 사용하며, 공개 HTTPS 주소를 호스팅 서비스에서 발급받으면 5명에게 공유할 수 있습니다.
인증/랭킹/영구 데이터/서비스용 보안·부하 테스트는 포함하지 않았습니다. 개인 테스트용입니다.

[조작]
WASD 이동, 마우스 시점, Q/Z 승강기, E 상호작용, H 소리, R 화질.
생존자: Shift 달리기, C 웅크리기, 1~3 아이템 선택, G 내려놓기,
F 백신, T 석궁/마취제. 감염자: Space/E 공격, T 특수능력.
Esc 메뉴: 온라인 경기는 일시정지되지 않습니다. CONTINUE 복귀.

[검증 범위]
Node.js 서버 5개 독립 HTTP 클라이언트 접속, 역할 제한, 이동·공격·공유 아이템,
잠금장치, 백신 및 승강기 로직 테스트. 실제 브라우저 WebGL2 화면과 인터넷 외부 접속 검증은 미완료.
HTML을 직접 열면 오프라인 모드만 가능합니다. 온라인은 서버 주소에서 실행합니다.

[V7 변경]
감염자 높이 축소 제거, 문 앞 골반/척추/무릎 굽힘과 부드러운 복귀.
원격 감염자 위치·방향·보행 위상 보간, 공격 자세 동기화.
작업복, 장비, 기생조직 추가 메시와 재질 개선. 기존 PvP 서버 실행 방법 동일.

감염자 검사 모드: J 키로 숙이기/일어서기, K 키로 보행 테스트. 기존 [ / ] 단계 변경.

V8: E opens/closes drawers and doors; V collects items from open drawers or the floor. Blackout lasts 8 seconds (L flashlight). Story infected uses elevator travel (5 seconds before destination doors open). Multiplayer drawer state and blackout synchronized.

[V8 변경 사항]
E: 서랍과 일반 문 열기/닫기. V: 열린 서랍 또는 바닥의 아이템 수집. L: 손전등. 정전은 처음 55~80초, 이후 55~90초 간격으로 발생하며 8초 동안 지속. 스토리 감염자는 승강기 탑승 후 5초에 도착 문을 열기 시작하며 1.05초 후 운행 종료. 도착 직후 1.15초 공격 유예. 점프스케어는 양팔의 접근 동작과 이중 턱 돌출, 암전으로 구성.
테스트: JS 구문, OpenGL ES 셰이더 컴파일/링크, 로컬 로직, 서버 상태 및 HTTP 5인 접속. 실제 브라우저 전체 그래픽 검증 및 외부 서버 배포는 미완료.


V9 changes:
- Filing cabinets now open one drawer at a time from bottom to top with animation.
- Darker corridor lighting with intermittent flicker.

V9.1: Fixed JavaScript startup syntax error; synchronized three drawer slots; corrected drawer open/close cycle. Browser end-to-end verification unavailable in test environment.


V9.2: cinematic jumpscare with stage-specific mesh clearance, smooth camera turn, attached secondary jaw, 1.8s sequence. P in INFECTED INSPECTION previews it without losing life.

V10: B (2F) and D (B1) use finite building-style service corridors. P in inspection previews the new mouth lunge.

V11: Focus & Lockdown
- Continuous opaque backup floor slabs on all four decks; straight deck geometry no longer relies on a huge-radius approximation. Long floor runs split into short slabs for visibility culling.
- Center crosshair selects the visible rendered object (one-pixel GPU picking). Yellow outline highlights the object; E interacts and V collects the visible item. Aim at the actual item in an open drawer. Aim at the green terminal to craft or exit.
- In multiplayer the server validates selected object ID, deck, distance and approximate facing/occlusion. All players must use this V11 build/server.
- A lift transporting the infected now rattles, lights up red and produces a nearby warning before arrival. Normal elevator behavior retained.
- JS syntax, four-deck floor coverage, selected-object server actions with 5 players, lift warning generation and OpenGL ES shader compile/link checked. Full WebGL browser run not verified (local browser navigation blocked in test environment).
