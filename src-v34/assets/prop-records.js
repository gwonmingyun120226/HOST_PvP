'use strict';
// Deterministic per-location records, not random text on every read.
const RECORD_TOPICS_V34={
 filing:['인사·격리 보고서','출입 권한 변경표','분실 장비 신고서','교대 인수인계서'],
 desk:['야간 근무 메모','개인 업무 일지','시설 순찰 기록','통신 보고서'],
 bench:['검체 실험 기록','배양 경과 기록','냉각 시험 기록','연구원 관찰 노트'],
 workbench:['시설 정비 기록','부품 교체 작업표','공구 반출 기록','보조 전력 점검표'],
 table_low:['찢어진 메모','휴게실 낙서','개인 편지','교대 직원 메모'],
 counter:['식당 기록','식재료 검수표','비상 배식표','근무자 식단 메모'],
 crate:['운송 명세서','봉인 검사표','포장 확인서','입고 기록'],
 cratestack:['적재 화물 목록','팔레트 검수표','창고 이동 기록','물류 인계서'],
 shelf:['창고 재고 목록','부품 선반 기록','자재 출고표','재고 차이 보고서'],
 lockerrow:['개인 사물함 기록','분실물 기록','작업복 지급표','직원 메모'],
 medcab:['의약품 점검표','응급 키트 검사','약품 반출 기록','의무실 전달사항'],
 freezer:['냉동 보관 기록','온도 이상 보고','검체 반출표','냉각 장치 점검표'],
 vending:['반환 장치 점검표','매점 재고 기록','고장 신고 메모','결제 장치 기록']
};
const RECORD_LINES_V34={
 filing:['격리 명령 수신 이후 신규 출입 승인은 중지되었다.','근무 명단에서 두 명의 서명이 확인되지 않았다.','분실된 출입증 번호를 보안팀에 전달할 것.','인원 이동은 다음 교대까지 보류한다.'],
 desk:['복도 조명이 불규칙하게 깜박였다.','교대 담당자가 약속된 시각에 돌아오지 않았다.','무전기에 같은 짧은 잡음이 반복된다.','책상 아래에서 정체를 알 수 없는 진동이 느껴졌다.'],
 bench:['검체 용기의 밀봉 상태는 정상이나 표면 온도가 변한다.','센서의 영점이 반복해서 달라진다.','대조군 기록과 실제 관측값이 일치하지 않는다.','관측 장비를 분리하고 추가 시료 채취를 보류한다.'],
 workbench:['교체 부품은 규격이 달라 조립하지 못했다.','정비 완료 후에도 베어링 진동이 남아 있다.','예비 회로를 분리하고 절연 상태를 확인할 것.','공구 세트 중 하나가 회수되지 않았다.'],
 table_low:['창밖을 보고 있으면 시간이 멈춘 것 같다.','다음 근무 때는 같이 식사하기로 했다.','아무도 없는 복도에서 발소리가 들렸다.','여기서 나가면 다시는 야간 근무를 하지 않을 것이다.'],
 counter:['비상 배식 분량을 따로 남겨 두었다.','냉장 보관 물품 검수를 완료하지 못했다.','다음 교대의 식사는 취소되었다.','수거되지 않은 식판을 격리 구역에 두지 말 것.'],
 crate:['외부 봉인에는 손상 흔적이 있으나 완충재는 남아 있다.','예비 기계 부품과 포장재를 분리하여 보관한다.','운송 목적지 표기가 이전 배송 기록과 다르다.','개봉 후 내용물을 다시 포장할 것.'],
 cratestack:['상단 포장재가 느슨해져 재고정이 필요하다.','입고 수량과 실제 적재 수량에 차이가 있다.','다음 운송편까지 팔레트 이동을 보류한다.','화물 목록의 마지막 항목은 확인되지 않았다.'],
 shelf:['재고 실사에서 빈 슬롯이 확인되었다.','회수된 부품은 별도 라벨로 구분한다.','다음 출고 담당자 서명이 누락되었다.','보관 기록과 라벨을 대조할 것.'],
 lockerrow:['작업복 주머니에서 오래된 교대 표가 발견되었다.','사물함 이름표가 떨어져 있다.','분실물은 근무 종료 후 회수할 것.','개인 소지품은 격리 장비와 분리한다.'],
 medcab:['응급 소모품 봉인 상태를 확인했다.','사용한 붕대는 별도 폐기함에 넣을 것.','소독제 보충 요청이 전달되지 않았다.','약품 목록과 유효기간을 다시 대조한다.'],
 freezer:['온도 기록에 짧은 누락 구간이 있다.','보관 용기는 정상이나 내부 센서가 응답하지 않는다.','압력 차이가 안정되기 전에는 이송하지 않는다.','보조 냉각 계통의 경고가 남아 있다.'],
 vending:['반환구에서 구형 토큰 하나가 발견되었다.','결제 장치가 교대 시작부터 응답하지 않는다.','재고 센서와 실제 수량이 다르다.','다음 보급 전까지 기기를 정지한다.']
};
function recordV34(kind,f,x,z,index=0){
 const titles=RECORD_TOPICS_V34[kind],lines=RECORD_LINES_V34[kind];if(!titles)return null;
 const id=String.fromCharCode(65+f)+'-'+Math.round(x*1000).toString(36).toUpperCase()+'-'+Math.round((z+6.5)*1000).toString(36).toUpperCase()+'-'+index.toString(36).toUpperCase();
 let hash=2166136261;for(const ch of id+kind)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;
 const pick=(n,k)=>((hash>>>k)%n),unit=String.fromCharCode(65+f),seq=String(1+hash%96).padStart(2,'0'),minute=String(hash%60).padStart(2,'0');
 return [titles[pick(titles.length,0)],'HOST 시설 내부 기록 / '+id,'구역 '+unit+' · 좌표 '+x.toFixed(2)+' / '+(z+6.5).toFixed(2)+' · 담당 '+unit+'-'+seq,'기록 시각 '+String(1+(hash>>>8)%22).padStart(2,'0')+':'+minute,lines[pick(lines.length,5)],'추가 확인: '+['다음 담당자 확인 대기.','기록 원본을 현 위치에 보관.','인수인계 전까지 상태 유지.','확인 결과는 해당 구역 기록에 별도 기재.'][pick(4,12)],'현장 표식 '+unit+'-'+Math.floor(x).toString().padStart(3,'0')+' / '+['점검표','봉인','명찰','작업번호'][pick(4,18)]+' '+String(100+(hash%900))+' 대조 필요.'];
}
function revealPoseV34(progress){let t=Math.max(0,Math.min(1,progress)),u=t*t*(3-2*t);return {rise:Math.sin(Math.PI*t)*.065,turn:(1-u)*.34,scale:.68+.32*u};}
function storageOpenV34(on,age){let t=Math.max(0,Math.min(1,age/.46)),u=t*t*(3-2*t);return on?u:1-u;}
if(typeof module==='object'&&module.exports)module.exports={recordV34,revealPoseV34,storageOpenV34};
