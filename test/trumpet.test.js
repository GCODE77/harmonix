/* 트럼펫 연습 테스트 (v163). 앱을 http 로 열고 콘솔에:
   const m=await import('./test/trumpet.test.js'); await m.default(); */
export default async function trumpetTest(){
  const T=[]; let pass=0, fail=0;
  const ok=(n,c,i)=>{ T.push({name:n,cond:c}); if(c)pass++; else{ fail++; console.warn('✗',n,i); } };
  showScreen('tp');
  ok('트럼펫 화면이 보인다',!document.getElementById('tp').hidden);
  ok('연습곡 5곡 이상',TP_SONGS.length>=5,TP_SONGS.length);
  ok('악보 음표가 그려졌다',document.querySelectorAll('.tpnote').length===TP.notes.length,TP.notes.length);
  ok('운지법: 도(60) 열림',TP_VALVES[60]==='');
  ok('운지법: 레(62) 1·3',TP_VALVES[62]==='13');
  ok('운지법: 미(64) 1·2',TP_VALVES[64]==='12');
  ok('운지법: 솔(67) 열림',TP_VALVES[67]==='');
  tpShowNote(1);
  ok('현재 음표 하이라이트',document.querySelectorAll('.tpnote.cur').length===1);
  ok('밸브 1·3 표시',document.getElementById('tpv1').classList.contains('on')&&document.getElementById('tpv3').classList.contains('on'));
  showScreen('home');
  ok('홈으로 나가면 트럼펫 화면 숨김',document.getElementById('tp').hidden);
  console.log('trumpet',pass+'/'+(pass+fail),T);
  return {pass,fail,T};
}
