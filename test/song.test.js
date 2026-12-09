/* 노래 만들기 회귀 테스트 (v108).  앱을 http 로 열고 콘솔에:  const m=await import('./test/song.test.js'); await m.default();
   합성한 "허밍"(배음·비브라토·숨소리 잡음, 박자를 살짝 흔듦)을 분석에 넣어 음·박·조·코드가 나오는지, 편곡·WAV·MIDI·악보 보내기가 도는지 본다.
   사용자의 지난 노래(konti:smlast)는 갈무리했다 되돌린다. */
function smChartName0(){ const c=SM.chords[0]; return showChord({root:mod(c.root+SM.transp),suffix:c.suffix,bass:c.bass==null?null:mod(c.bass+SM.transp)},0,smPref()); }
export default async function songTest(){
  const T=[]; let pass=0, fail=0; const ok=(n,c,i)=>{ T.push({name:n,cond:c}); if(c)pass++; else{ fail++; console.warn('✗',n,i); } };
  const keep=localStorage.getItem('konti:smlast'), shown=KB.shown, snap=JSON.parse(JSON.stringify({notes:SM.notes,chords:SM.chords,bpm:SM.bpm,recBpm:SM.recBpm,key:SM.key,style:SM.style,tr:SM.tr,lyric:SM.lyric,transp:SM.transp}));
  const realSave=window.scheduleSave; window.scheduleSave=()=>{};
  const keepRaw=S.raw, keepTitle=$('title').value;
  try{
    showScreen('sm');
    // 학교종이 앞부분: 솔솔라라 솔솔미- 솔솔미미 레--  (4분=1박, 96bpm)
    const mel=[[67,1],[67,1],[69,1],[69,1],[67,1],[67,1],[64,2],[67,1],[67,1],[64,1],[64,1],[62,3]];
    const bpm=96, spb=60/bpm, sr=44100, lead=.6, tot=lead+mel.reduce((a,b)=>a+b[1],0)*spb+.6;
    const ctx=AC(), buf=ctx.createBuffer(1,Math.ceil(tot*sr),sr), d=buf.getChannelData(0);
    let t=lead, seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
    for(const [m,b] of mel){ const f0=440*Math.pow(2,(m-69+.18)/12), dur=b*spb*.9, st=Math.floor((t+(rnd()-.5)*.05)*sr), n=Math.floor(dur*sr); let ph=0;
      for(let i=0;i<n;i++){ const tt=i/sr, vib=1+.004*Math.sin(2*Math.PI*5.5*tt), env=Math.min(1,tt/.03)*Math.min(1,(dur-tt)/.05);
        ph+=2*Math.PI*f0*vib/sr; d[st+i]+=env*(.25*Math.sin(ph)+.12*Math.sin(2*ph)+.06*Math.sin(3*ph))+(rnd()-.5)*.01; }
      t+=b*spb; }
    SM.metro=true; SM.bpm=SM.recBpm=bpm; SM.sttText='학교 종이 땡 땡 땡 어서 모이 자 선생 님이'; SM.snap=true;
    await smFromBuffer(buf,lead,false);
    const got=SM.notes.map(n=>n.m), want=mel.map(x=>x[0]);
    ok('음 개수가 맞다(12)',SM.notes.length===12,got);
    ok('음 높이가 맞다(살짝 높게 부른 것을 보정)',JSON.stringify(got)===JSON.stringify(want),got);
    ok('박자가 맞다(1·1·…·2·…·3)',JSON.stringify(SM.notes.map(n=>n.dur))===JSON.stringify(mel.map(x=>x[1])),SM.notes.map(n=>n.on+':'+n.dur));
    ok('첫 음이 0박',SM.notes[0]&&SM.notes[0].on===0,SM.notes[0]);
    ok('조의 음계가 멜로디 음을 다 담는다',SM.notes.every(n=>smScale().includes(mod(n.m-SM.key.pc))),SM.key);
    ok('마디 4개, 코드 4개',SM.nb===4&&SM.chords.length===4&&SM.chords.every(c=>c&&c.root!==undefined),[SM.nb,SM.chords]);
    ok('가사가 음에 붙는다',SM.notes[0].ly==='학'&&SM.notes[3].ly==='이',SM.notes.map(n=>n.ly).join(''));
    // v126: 음정 보정 · 허밍 곡선 · 마디 안 코드 바꾸기
    ok('살짝 높게 부른 목소리는 되돌려 튼다(재생 속도 ≈ 2^(-0.18/12))',Math.abs(SM.vrate-Math.pow(2,-.18/12))<.004&&Math.abs(smSpb()*SM.bpm/60*(SM.vrate)-1)<1e-9,SM.vrate);
    ok('허밍 음높이 곡선이 있다',(SM.curve||[]).filter(Boolean).length>60&&SM.curve.filter(Boolean).every(q=>q.m>55&&q.m<75),(SM.curve||[]).length);
    ok('멜로디 오선보에 주황 곡선·마디선이 그려진다',/rgba\(232,120,40/.test($('smscorestaff').innerHTML)&&$('smscorestaff').querySelectorAll('line[stroke="#8a8a8a"]').length===SM.nb+1);
    { const keepN=SM.notes, keepC=SM.chords, keepK=SM.key, keepTs=SM.ts; SM.ts=4; SM.key={pc:0,minor:false}; let tt=0;
      SM.notes='E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2'.split(' ').map(x=>{ const [nm,d]=x.split(':'); const m={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[nm[0]]+12*(+nm[1]+1), o={m,on:tt,dur:+d,ly:''}; tt+=+d; return o; });
      smFixBars(true); const sp=SM.chords.filter(c=>c.c2).length; ok('마디 안에서 멜로디가 화음을 옮기면 코드를 둘로 쪼갠다',sp>=1,SM.chords);
      const E=smEvents(), bars4=E.ev.filter(e=>e.inst==='strings'); ok('쪼갠 마디는 반주도 두 번 친다',bars4.length>0);
      SM.chords=keepC; SM.notes=keepN; SM.key=keepK; SM.ts=keepTs; }
    // v128: 녹음 시작 직후 실시간 음표·곡선이 오류 없이 도는지(v126 에서 녹음 시작이 이 초기값을 빠뜨려 녹음이 오류로 멈췄다)
    { SM.lv=null; let err=null; try{ for(let i=0;i<12;i++){ smLiveNote(67+Math.sin(i)*.3,.1); } smLiveStaff(); }catch(e){ err=e; } ok('녹음 중 실시간 오선지가 오류 없이 그려진다',!err&&SM.lv.curve.length>0,err&&err.message); SM.lv=null; }
    ok('편집 화면이 보인다',!$('smedit').hidden&&$('smroll').querySelectorAll('[data-i]').length===12);
    // 편곡
    const A=smEvents();
    ok('전주·1절·2절·후주 네 구간',A.secs.map(s=>s.k).join(',')==='intro,v1,v2,outro',A.secs.map(s=>s.k));
    ok('반주·드럼 이벤트가 있다',A.ev.length>60&&A.dr.length>20,[A.ev.length,A.dr.length]);
    const lead1=A.ev.filter(e=>e.inst===SM.lead&&e.t>=A.secs[1].t-1e-6&&e.t<A.secs[2].t-1e-6);
    ok('1절 멜로디 악기가 12음을 친다',lead1.length===12,lead1.length);
    ok('내 목소리가 들어간다(빠르기·조 그대로)',smVoiceOk());
    SM.style='pop'; const B=smEvents(); ok('스타일을 바꾸면 편성이 바뀐다',B.ev.some(e=>e.inst==='guitar')&&!A.ev.some(e=>e.inst==='guitar'));
    SM.style='ballad';
    // 편집
    SM.sel=0; $('smup').click(); ok('음 고치기: 반음 올리기',SM.notes[0].m===68); $('smdn').click();
    SM.sel=11; $('smadd').click(); ok('음 넣기',SM.notes.length===13); $('smdel').click(); ok('음 지우기',SM.notes.length===12);
    smChordPop(0); $('smchin').value='Am'; $('smchok').click(); ok('코드 직접 바꾸기',SM.chords[0].root===9&&SM.chords[0].suffix==='m'&&$('smpop').hidden);
    SM.transp=2; ok('조를 옮기면 내 목소리는 빠진다',!smVoiceOk()); SM.transp=0;
    // 코드 악보
    smRender(); const cb=document.querySelectorAll('#smchart .smcbar');
    ok('코드 악보: 마디 4칸에 코드·가사',cb.length===4&&cb[0].querySelector('b').textContent===smChartName0()&&cb[0].querySelector('span').textContent==='학교종이',cb.length&&cb[0].textContent);
    // 듣기 — 녹음 뒤(오디오 엔진을 새로 띄운 뒤)에도 실제로 소리가 나온다
    smFreshAudio();
    const sound=async()=>{ const c=AC(), an=c.createAnalyser(); an.fftSize=2048; master.connect(an); await smPlay(); let pk=0;
      for(let i=0;i<12;i++){ await new Promise(r=>setTimeout(r,200)); const b=new Float32Array(2048); an.getFloatTimeDomainData(b); for(const v of b)pk=Math.max(pk,Math.abs(v)); } smStop(); return pk; };
    const pk=await sound(); ok('노래 듣기: 소리가 나온다(엔진을 새로 띄운 뒤)',pk>.03,pk);
    // 내려받기
    let blobs=[]; const realDl=window.smDownload; window.smDownload=(b,n)=>blobs.push({b,n});
    try{
      smExportMidi(); ok('MIDI 파일',blobs[0]&&blobs[0].n.endsWith('.mid')&&blobs[0].b.size>200,blobs[0]&&blobs[0].b.size);
      SM.tr.intro=false; SM.tr.verse2=false; await smExportWav(); SM.tr.intro=true; SM.tr.verse2=true;
      const w=blobs[1]; ok('WAV 파일',w&&w.n.endsWith('.wav')&&w.b.size>100000,w&&w.b.size);
      if(w){ const ab=await AC().decodeAudioData(await w.b.arrayBuffer()), x=ab.getChannelData(0); let pk=0; for(let i=0;i<x.length;i+=7)pk=Math.max(pk,Math.abs(x[i])); ok('WAV 에 소리가 들어 있다',pk>.05,pk); }
    }finally{ window.smDownload=realDl; }
    smToScore();
    ok('악보 연주로 보내기',KB.shown==='score'&&/^♪ G4:1 G4:1 A4:1 A4:1/.test(S.raw)&&/\|\[Am\]학교종이/.test(S.raw),S.raw.slice(0,120));
    /* v151 옥타브 튐 바로잡기 */
    { const mk=a=>a.map((m,k)=>({t:k*.01,mf:m}));
      const glitch=mk([...Array(20).fill(60),...Array(4).fill(72),...Array(20).fill(60)]); smFixOctaves(glitch);
      ok('한 음 중간에 옥타브 위로 튄 4프레임이 되돌려진다',glitch.every(q=>Math.abs(q.mf-60)<.01),glitch.map(q=>q.mf).join());
      const low=mk([...Array(20).fill(64),...Array(3).fill(52),...Array(20).fill(65)]); smFixOctaves(low);
      ok('옥타브 아래로 튄 것도(앞뒤가 비슷할 때)',low.every(q=>q.mf>=63),low.map(q=>q.mf).join());
      const leap=mk([...Array(25).fill(60),...Array(25).fill(72)]); smFixOctaves(leap);
      ok('진짜 옥타브 도약은 건드리지 않는다',leap.slice(0,25).every(q=>q.mf===60)&&leap.slice(25).every(q=>q.mf===72));
      const longer=mk([...Array(20).fill(60),...Array(15).fill(72),...Array(20).fill(60)]); smFixOctaves(longer);
      ok('15프레임(0.15초) 넘게 이어진 것은 진짜 높은 음으로 본다',longer[25].mf===72);
      const sil=mk([...Array(10).fill(60),NaN,NaN,...Array(10).fill(60)]); ok('무성 프레임이 있어도 오류 없이 돈다',smFixOctaves(sil)===0); }
    /* v152 음정 점검 */
    { const good=smPitchReport([{mf:60.02},{mf:62.98},{mf:64.1}],0); ok('정확하게 부르면 높은 점수·전부 정확',good.score>=90&&good.acc===3&&good.bad===0,good);
      const off=smPitchReport([{mf:60.5},{mf:62.45},{mf:64.3}],.3); ok('반음 사이로 부르면 점수가 낮고 벗어남으로 센다',off.score<50&&off.bad>=1&&off.offCents===30,off);
      ok('음마다 센트를 돌려준다(높음 +·낮음 −)',smPitchReport([{mf:60.3},{mf:61.8}],0).items.map(x=>Math.round(x.dev)).join()==='30,-20');
      $('smpitch').checked=true; SM.pitchRep=smPitchReport([{mf:60.4},{mf:62.0},{mf:64.0}],.2); smPitchRender(); ok('옵션을 켜면 점검 결과가 화면에 뜬다',!$('smpitchrep').hidden&&/음정 점검/.test($('smpitchrep').textContent));
      $('smpitch').checked=false; smPitchRender(); ok('옵션을 끄면 숨긴다',$('smpitchrep').hidden); }
    /* v159 합성 허밍 세트 — 학교종이 12음을 여러 방식으로 부른다(W2 음정 보정 · W3 카운트인·짧은 음 · W4 빠른 YIN · W5 비터비 음표 나누기) */
    { const MEL=[[67,1],[67,1],[69,1],[69,1],[67,1],[67,1],[64,2],[67,1],[67,1],[64,1],[64,1],[62,3]], want=MEL.map(x=>x[0]).join();
      const syn=o=>{ o=Object.assign({off:0,vibC:7,gap:null,glide:0,oct:false,jit:.05,lead:.6,att:.03,rel:.05,floor:0,cons:0,blip:false},o); const spb=60/96, sr=44100, n0=Math.ceil((o.lead+15*spb+.6)*sr);
        const b=new AudioBuffer({length:n0,sampleRate:sr,numberOfChannels:1}), d=b.getChannelData(0); let t=o.lead, sd=7, pf=null; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
        MEL.forEach(([m,bt],k)=>{ const f0=440*Math.pow(2,(m-69+o.off)/12), dur=o.gap==null?bt*spb*.9:bt*spb-o.gap, st=Math.floor((t+(o.jit?(rnd()-.5)*o.jit:0))*sr), n=Math.floor(dur*sr), fs=o.glide&&pf&&Math.abs(pf/f0-1)>.01?pf:f0, gs=o.oct&&k===4?Math.floor(dur*.4*sr):-1; let ph=0;
          for(let i=0;i<n;i++){ const tt=i/sr, e0=Math.min(1,tt/o.att)*Math.min(1,Math.max(0,dur-tt)/o.rel), env=o.floor?o.floor+(1-o.floor)*e0:e0, fb=o.glide&&tt<o.glide?fs*Math.pow(f0/fs,tt/o.glide):f0;
            ph+=2*Math.PI*fb*Math.pow(2,o.vibC/1200*Math.sin(2*Math.PI*5.5*tt))/sr; const s=i>=gs&&i<gs+.06*sr?.3*Math.sin(2*ph)+.1*Math.sin(4*ph):.25*Math.sin(ph)+.12*Math.sin(2*ph)+.06*Math.sin(3*ph);
            if(st+i<n0)d[st+i]+=env*s+(rnd()-.5)*.01+(o.cons&&tt<.015?(rnd()-.5)*o.cons:0); }
          pf=f0; t+=bt*spb; });
        if(o.blip){ let ph=0; const st=Math.floor(.4*sr); for(let i=0;i<.35*sr;i++){ const tt=i/sr; ph+=2*Math.PI*220/sr; d[st+i]+=Math.min(1,tt/.03)*Math.min(1,(.35-tt)/.05)*.25*Math.sin(ph); } }
        return {b,lead:o.lead}; };
      const keepSeg=SM.seg, run=async(o,seg)=>{ SM.seg=seg||'hmm'; const s=syn(o); SM.metro=true; SM.bpm=SM.recBpm=96; SM.sttText=''; SM.snap=true; await smFromBuffer(s.b,s.lead,false); return SM.notes.map(n=>n.m).join(); };
      try{
        // W2: 0.18반음 높게 · ±60센트 비브라토 — 옛 길(문턱)로도 12음, 음정 보정 0.18±0.05
        const r2=await run({off:.18,vibC:60},'old'), off2=smSegment(smPitchTrack(syn({off:.18,vibC:60}).b).fr).off;
        ok('W2 비브라토 ±60센트·0.18반음 높게: 옛 길도 12음 정답',r2===want,r2); ok('W2 음정 보정이 0.18±0.05',Math.abs(off2-.18)<=.05,off2);
        // W3: 카운트인 동안 낸 소리는 버린다 · 짧은 스쿱은 이웃에 흡수
        const r3=await run({off:.1,lead:.6+4*.625,blip:true}); ok('W3 카운트인 중 소리는 음표가 안 된다',r3===want,r3);
        { const sg=[{s:0,e:.6,mf:64},{s:.6,e:.7,mf:65.5},{s:.7,e:1.6,mf:67}]; sg.off=0; const a=smAbsorb(sg,.625); ok('W3 0.1초짜리 사이 음은 긴 음 쪽으로 흡수된다',a.length===2&&Math.abs(a[1].s-.6)<1e-9&&a[1].mf===67,a);
          const sg2=[{s:0,e:.6,mf:60},{s:.6,e:.7,mf:65},{s:.7,e:1.6,mf:70}]; sg2.off=0; ok('W3 이웃과 2반음 넘게 떨어지면 흡수하지 않는다',smAbsorb(sg2,.625).length===3); }
        // W4: 노래 만들기 전용 YIN 은 공용 yinPitch 와 같은 답
        { const s=syn({off:.18,vibC:30}).b, x=s.getChannelData(0); let same=0, tot=0; for(let p=0;p+4096<=x.length;p+=2205){ const w=new Float32Array(1024); for(let i=0;i<1024;i++)w[i]=x[p+i*4]; const a=yinPitch(w,11025,0), c=smYin(w,11025); tot++; if(a.f===c.f&&(a.prob||0)===(c.prob||0))same++; }
          ok('W4 smYin 이 yinPitch 와 프레임마다 같은 답',same===tot&&tot>50,same+'/'+tot);
          const A=smPitchTrack(s), B=await smPitchTrackAsync(s,()=>{}); ok('W4 나눠 재기(양보)도 결과가 같다',A.fr.length===B.fr.length&&A.fr.every((q,i)=>q.f===B.fr[i].f)); }
        // W5: 비터비 음표 나누기 — 모두 12음 정답
        for(const [nm,o] of [['비브라토 ±100센트',{vibC:100}],['레가토 반복음(끊김 20ms)',{gap:.02,att:.012,rel:.008,jit:0}],['부드럽게 이어 부른 반복음(소리 30%까지만 줄고 자음)',{gap:0,att:.012,rel:.008,jit:0,floor:.3,cons:.08}],['글라이드 80ms',{gap:.03,glide:.08,att:.02,rel:.02}],['옥타브 튐',{oct:true}],['0.3반음 낮게',{off:-.3}]]){
          const r=await run(o); ok('W5 '+nm+': 12음 정답',r===want,r); }
        ok('W5 옛 길은 ±100센트 비브라토에서 음이 쪼개진다(새 길이 필요한 근거)',(await run({vibC:100},'old'))!==want);
        { const mk=a=>a.map((m,k)=>({t:k*.01,mf:m,sm:m,prob:.9,e:.2,e2:.2,hf:.1})); const g=smSegHmm(mk([...Array(30).fill(60),...Array(4).fill(72),...Array(30).fill(60)])); ok('W5 한 음 안의 4프레임 옥타브 튐은 한 음으로',g.length===1&&Math.round(g[0].mf)===60,g.map(x=>x.mf)); }
        // B5: 분석이 실패하면 지난 노래의 빠르기가 그대로
        { const bp=SM.bpm, sil=new AudioBuffer({length:44100,sampleRate:44100,numberOfChannels:1}); await smFromBuffer(sil,null,true,140); ok('B5 실패한 분석은 SM.bpm 을 바꾸지 않는다',SM.bpm===bp,[bp,SM.bpm]); }
      }finally{ SM.seg=keepSeg; }
      // B9: 예시로 해 보기는 지난 녹음의 곡선·음정 점검을 지운다
      SM.curve=[{b:0,m:60}]; SM.pitchRep={score:50,items:[]}; $('smdemo').click(); ok('B9 예시를 넣으면 곡선·음정 점검이 비워진다',SM.curve.length===0&&SM.pitchRep===null);
    }
  }finally{
    window.scheduleSave=realSave; S.raw=keepRaw; $('title').value=keepTitle; try{ reparse(); renderAll(); }catch(e){}
    Object.assign(SM,snap); if(keep===null)localStorage.removeItem('konti:smlast'); else localStorage.setItem('konti:smlast',keep);
    smStop(); showScreen(shown==='sm'?'home':(shown||'home'));
  }
  console.table(T.map(t=>({검사:t.name,결과:t.cond?'통과':'실패'})));
  console.log((fail?'✗ ':'✓ ')+'song: '+pass+' 통과 / '+fail+' 실패');
  return {pass,fail};
}
