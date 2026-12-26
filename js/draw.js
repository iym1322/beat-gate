// ===== draw.js: ライブの描画・HUD・毎フレームの処理・リザルト =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== 描画 =====
const cv=$("cv"), ctx=(cv.getContext?cv.getContext("2d"):{setTransform(){}}); let CW=0,CH=0,DPR=1;
const flash=[0,0];
function resize(){if(S&&S.running)layoutHand();DPR=Math.min(2,window.devicePixelRatio||1);CW=cv.clientWidth;CH=cv.clientHeight;cv.width=CW*DPR;cv.height=CH*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
const ro=new ResizeObserver(resize); ro.observe(cv);

// ノーツの通り道。縦画面: 上から判定ラインへ / 横画面: 左右の端の奥(上の角)から中央の判定の輪へ(距離が長くなる)
function laneGeo(){
  if(LAND.matches){
    const jy=CH*.8, sy=CH*.16;
    return {side:true, jy, r:Math.min(CH*.13,30),
      s:[[CW*.02,sy],[CW*.98,sy]], j:[[CW*.4,jy],[CW*.6,jy]]};
  }
  const lw=CW/LANES, JL=CH*.84;
  return {side:false, jy:JL, r:Math.min(lw*.22,28), s:[[lw*.5,0],[lw*1.5,0]], j:[[lw*.5,JL],[lw*1.5,JL]]};
}
const notePos=(G,lane,p)=>{const [sx,sy]=G.s[lane],[jx,jy]=G.j[lane];return [sx+(jx-sx)*p, sy+(jy-sy)*p]};
const noteR=(G,r,p)=>r*(G.side?.45+.55*Math.min(1,p):.62+.38*Math.min(1,p)); // 奥から手前へ少しずつ大きく
// 長押しの帯: 始まり(p0)から終わりまで。押している間は判定の輪から
function drawHold(G,n,t,p0,r,col,on){
  const p1=Math.max(0,1-(n.tail.t-t)/FALL); p0=Math.min(1,p0); if(p1>=p0) return;
  const [x0,y0]=notePos(G,n.lane,p0), [x1,y1]=notePos(G,n.lane,p1);
  const a=Math.atan2(y1-y0,x1-x0)+Math.PI/2, ox=Math.cos(a), oy=Math.sin(a), w0=noteR(G,r,p0)*.75, w1=noteR(G,r,p1)*.75;
  ctx.globalAlpha=on?.75:.5; ctx.fillStyle=col; ctx.beginPath();
  ctx.moveTo(x0+ox*w0,y0+oy*w0); ctx.lineTo(x1+ox*w1,y1+oy*w1); ctx.lineTo(x1-ox*w1,y1-oy*w1); ctx.lineTo(x0-ox*w0,y0-oy*w0); ctx.fill();
  ctx.globalAlpha=on?.9:.6; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
  ctx.globalAlpha=1; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x1,y1,w1*.8,0,Math.PI*2); ctx.fill(); // 終わりの印
  ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x1,y1,w1*.45,0,Math.PI*2); ctx.fill();
}
const diamond=(x,y,s)=>{ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x+s,y);ctx.lineTo(x,y+s);ctx.lineTo(x-s,y);ctx.closePath()};
function render(t){
  danceMinis(t);
  const fever=inFever(t), G=laneGeo(), JL=G.jy, lw=CW/LANES;
  // 背景は透明(ライブの背景画像と6人が見えるように)
  ctx.clearRect(0,0,CW,CH);
  const JCOL=fever?'#ffd54a':'#ff4fa3';
  if(G.side){
    // 横画面: 奥から手前へ広がる通り道 + 判定の輪
    for(let l=0;l<LANES;l++){
      const a=Math.max(0,1-(performance.now()-flash[l])/180), [sx,sy]=G.s[l], [jx,jy]=G.j[l];
      const ang=Math.atan2(jy-sy,jx-sx)+Math.PI/2, w0=G.r*.35, w1=G.r*1.25;
      const ox=Math.cos(ang), oy=Math.sin(ang), ex=(jx-sx)*.08, ey=(jy-sy)*.08;
      const gr=ctx.createLinearGradient(sx,sy,jx,jy);
      gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(1,`rgba(255,255,255,${.1+a*.25})`);
      ctx.fillStyle=gr; ctx.beginPath();
      ctx.moveTo(sx+ox*w0,sy+oy*w0); ctx.lineTo(jx+ex+ox*w1,jy+ey+oy*w1); ctx.lineTo(jx+ex-ox*w1,jy+ey-oy*w1); ctx.lineTo(sx-ox*w0,sy-oy*w0); ctx.fill();
      ctx.strokeStyle=JCOL; ctx.lineWidth=4+a*3; ctx.shadowColor=JCOL; ctx.shadowBlur=12+a*12;
      ctx.beginPath(); ctx.arc(jx,jy,G.r*1.08,0,Math.PI*2); ctx.stroke(); ctx.shadowBlur=0;
      ctx.fillStyle=`rgba(255,255,255,${.06+a*.3})`; ctx.beginPath(); ctx.arc(jx,jy,G.r*1.08,0,Math.PI*2); ctx.fill();
    }
  } else {
    // レーン
    for(let l=0;l<LANES;l++){
      const a=Math.max(0,1-(performance.now()-flash[l])/180);
      ctx.fillStyle=`rgba(255,255,255,${.04+a*.18})`; ctx.fillRect(l*lw+3,0,lw-6,JL+20);
    }
    // 判定ライン
    ctx.strokeStyle=JCOL; ctx.lineWidth=4; ctx.shadowColor=ctx.strokeStyle; ctx.shadowBlur=12;
    ctx.beginPath(); ctx.moveTo(6,JL); ctx.lineTo(CW-6,JL); ctx.stroke(); ctx.shadowBlur=0;
  }
  // ノーツ
  const r=G.r, NCOL=['#ff6fb5','#4fb3ff'];
  let prev=null;
  for(const q of PRESS.values()) if(q.hold&&!q.hold.tail.judged) drawHold(G,q.hold,t,1,r,NCOL[q.hold.lane],true); // 押している長押し
  // 長押しの帯は、ノーツの丸より先に(奥から順に)描く
  for(const n of S.notes){
    if(n.judged||n.k!=='hold') continue;
    const p=1-(n.t-t)/FALL; if(p<0) break; if(p>1.3) continue;
    drawHold(G,n,t,p,r,NCOL[n.lane],false);
  }
  for(const n of S.notes){
    if(n.judged||n.k==='tail') continue;
    const p=1-(n.t-t)/FALL; if(p<0) break; if(p>1.3) continue;
    const [x,y]=notePos(G,n.lane,p), rr=noteR(G,r,p);
    // 同時押しは線でつなぐ
    if(prev&&prev.n.t===n.t){ctx.strokeStyle='#ffffffaa';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(x,y);ctx.stroke()}
    prev={n,x,y};
    if(n.k==='flick'){ // フリック: ひし形(触れたら少し明るく)
      ctx.globalAlpha=.3; ctx.fillStyle=NCOL[n.lane]; diamond(x,y,rr*1.75); ctx.fill(); ctx.globalAlpha=1;
      ctx.fillStyle=n.armed?'#fff':NCOL[n.lane]; diamond(x,y,rr*1.3); ctx.fill();
      ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.stroke();
      ctx.fillStyle=n.armed?NCOL[n.lane]:'#fff'; diamond(x,y,rr*.5); ctx.fill();
      continue;
    }
    ctx.globalAlpha=.25; ctx.fillStyle=NCOL[n.lane]; ctx.beginPath(); ctx.arc(x,y,rr*1.35,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; // 光のふち
    ctx.beginPath(); ctx.arc(x,y,rr,0,Math.PI*2); ctx.fill();
    if(n.k==='hold'){ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke()} // 長押しの始まり: 白いふち
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x,y,rr*.45,0,Math.PI*2); ctx.fill();
  }
  // エフェクト
  const pn=performance.now();
  for(let i=FX.length-1;i>=0;i--){
    const e=FX[i], a=(pn-e.t0)/e.dur; if(a>=1){FX.splice(i,1);continue}
    if(e.type==='burst'){
      const [x,by]=G.j[e.lane], col=e.kind==='perfect'?'#ffd54a':e.kind==='great'?'#3fe0ff':'#5fe08a';
      ctx.globalAlpha=1-a; ctx.strokeStyle=col; ctx.lineWidth=5*(1-a);
      ctx.beginPath(); ctx.arc(x,by,r*(1+a*1.5),0,Math.PI*2); ctx.stroke();
      ctx.fillStyle=col;
      for(const s of e.sp){const d=r*.8+s.v*a*r*1.6; ctx.beginPath(); ctx.arc(x+Math.cos(s.a)*d,by+Math.sin(s.a)*d,3.5*(1-a),0,Math.PI*2); ctx.fill()}
    } else if(e.type==='flash'){
      ctx.globalAlpha=e.a*(1-a); ctx.fillStyle=e.color; ctx.fillRect(0,0,CW,CH);
    } else if(e.type==='text'){
      ctx.globalAlpha=a<.7?1:(1-a)/.3; ctx.fillStyle=e.color; ctx.textAlign='center';
      ctx.font=`800 ${e.size||20}px "M PLUS Rounded 1c",sans-serif`; ctx.shadowColor='#000a'; ctx.shadowBlur=6;
      ctx.fillText(e.text,CW*e.x,CH*e.y-a*24); ctx.shadowBlur=0;
    }
  }
  ctx.globalAlpha=1;
  // 進行バー
  ctx.fillStyle='#ffffff22'; ctx.fillRect(0,0,CW,4);
  ctx.fillStyle='#3fe0ff'; ctx.fillRect(0,0,CW*Math.max(0,Math.min(1,t/SONG_LEN)),4);
}

function updateHUD(t){
  $('score').textContent=S.score.toLocaleString();
  const [rS,rA,rB]=rankOf(STAGE), top=rS*1.15;
  $('scoreBar').firstChild.style.width=`${Math.min(100,S.score/top*100)}%`;
  for(const mk of $('scoreBar').querySelectorAll('.mk')) mk.classList.toggle('got',S.score>=+mk.dataset.v);
  $('vlv').textContent=S.vlv; $('voltRing').style.setProperty('--p',S.volt/voltNeed(S.vlv)*100);
  $('mentalNum').textContent=Math.round(S.mental); $('mentalRing').style.setProperty('--p',S.mental); $('mentalRing').classList.toggle('low',S.mental<30);
  $('apNum').textContent=Math.floor(S.ap); $('apRing').style.setProperty('--p',S.ap*10);
  {const cx=ENG.comboX(S), k=S.combo>=5?`${S.combo}|${cx}`:''; if($('combo').dataset.k!==k){$('combo').dataset.k=k; $('combo').innerHTML=k?`${S.combo} COMBO${cx>1?`<small>スコア×${cx.toFixed(2)}</small>`:''}`:''}} // コンボ倍率も出す
  const fv=inFever(t); $('fever').style.opacity=fv?1:0; $('field').classList.toggle('fever',fv);
  const md=moodAt(t); $('moodNum').textContent=Math.round(md);
  $('moodLbl').textContent=md<35?'しっとり':md>65?'ノリノリ':'ムード';
  $('tlNow').style.left=`${Math.max(0,Math.min(1,t/SONG_LEN))*100}%`;
  if(S.mode!=='normal'){
    let info='';
    if(S.mode==='field'){ info=!S.hand.length?'カードを置いてください':S.frate>0?`フィールド ノーツごと+${Math.round(S.frate).toLocaleString()}`:'フィールド 効果中';
      document.querySelectorAll('#hand .lc.fs[data-id]').forEach(b=>{b.classList.add('ok');b.style.setProperty('--fill',1);
        const g=S.fgain[b.dataset.id]||0, tg=b.querySelector('.tag2'); if(tg) tg.textContent=g?`+${Math.round(g).toLocaleString()}`:'ON'});
      // 疲れのゲージ(効果が何%出ているか)。元気なら出さない
      document.querySelectorAll('#hand .lc[data-id]').forEach(b=>{const m=ENG.tm(S,b.dataset.id); b.style.setProperty('--tm',m.toFixed(3)); b.classList.toggle('tired',m<.995)}) }
    $('nextCard').textContent=info;
    document.querySelectorAll('#hand .lc.bn').forEach(b=>{const c=C[b.dataset.id]; if(!c) return; const ec=effCost(c);
      b.classList.toggle('ok',S.ap>=ec); b.querySelector('.cost').textContent=ec; b.style.setProperty('--fill',Math.min(1,ec?S.ap/ec:1))});
    document.querySelectorAll('#hand .lc.fs[data-id]').forEach(b=>{const ch=S.charge[b.dataset.id]; b.querySelector('.chg').textContent=ch?`+${Math.round(ch*100)}%`:''}); // A: 育った分
    return;
  }
  document.querySelectorAll('#hand .lc').forEach(b=>{
    const c=C[S.hand[+b.dataset.i]]; if(!c) return;
    b.classList.toggle('ok',S.ap>=effCost(c)); b.classList.toggle('free',S.costDown>0); // 次のスキルのコストが下がっているときは光らせる
    b.querySelector('.cost').textContent=effCost(c);
    b.style.setProperty('--fill',Math.min(1,effCost(c)?S.ap/effCost(c):1)); // コストまでのAPのたまり具合
    const ch=S.charge[c.id]; b.querySelector('.chg').textContent=ch?`+${Math.round(ch*100)}%`:''; // 貯めたスコア
  });
}

// メインループ
function loop(){
  if(!S||!S.running){PRESS.clear(); return}
  requestAnimationFrame(loop);
  if(S.paused) return;
  syncBgm();
  const t=now(), tj=judgeT();
  // 伴奏の先読みスケジュール(音の予約は表示より先の時計で行う)
  while(S.evIdx<S.events.length && S.events[S.evIdx].t < clock()+.15){
    const ev=S.events[S.evIdx++]; play(ev, S.t0+ev.t);
  }
  // 時間の経過(AP・メンタルの自然減少・セクション切りかえ)。フレームレートに関係なく一定
  const dt=Math.min(.1,t-(S.lastT??t)); S.lastT=t;
  ENG.tick(S,t,dt);
  if(S.mode==='field'&&t>=0){const k=Math.floor(t/FIELD_TICK); if(k!==S.pulse){if(S.pulse>=0)ENG.fieldTick(S,t,FIELD_TICK); S.pulse=k}}
  // オートプレイ: 判定ラインに来たノーツを自動でPERFECT(カード調整用)
  if(S.auto) for(const n of S.notes){ if(n.t>t) break; if(!n.judged){flash[n.lane]=performance.now();judgeNote(n,'perfect')} }
  updateHolds(tj);
  // 見逃しノーツ(押し続けている長押しの終わりは除く)
  for(const n of S.notes){ if(n.t>tj-W.good) break; if(!n.judged&&!(n.k==='tail'&&n.head.holding)) judgeNote(n,'miss') }
  // 開始前のカウント
  const rd=$('ready'); if(t<.4){rd.textContent=t<-.5?'READY':'GO!';rd.style.opacity=1} else if(rd.style.opacity!=='0') rd.style.opacity=0;
  // フィーバーに入った瞬間の演出
  const fv=inFever(t);
  if(fv&&!S.fv){ play({type:'fever'},ac.currentTime); if(!RM) fx({type:'flash',color:'#ffd54a',a:.35,dur:500});
    anim($('fever'),[{transform:'scale(2.2)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:450,easing:'cubic-bezier(.2,1.5,.4,1)'}) }
  S.fv=fv;
  // セクションの切りかわり(最初のセクションは曲の始まりで表示)
  if(t>=0&&!S.partShown){S.partShown=true;enterPart(S.part)}
  render(t); updateHUD(t);
  if(S.mental<=0) return finish(false);
  if(t>SONG_LEN+.5) finish(true);
}

function finish(clear){
  S.running=false; if(S.bgm&&!clear)S.bgm.pause(); // クリア時は曲を最後まで流す
  const total=S.notes.length, acc=(S.counts.perfect+S.counts.great*.7+S.counts.good*.3)/total;
  const [rS,rA,rB]=rankOf(STAGE), rank=!clear?'F':S.score>=rS?'S':S.score>=rA?'A':S.score>=rB?'B':'C';
  $('rank').textContent=rank; $('result').classList.toggle('fail',!clear); $('result').dataset.rank=rank;
  $('rScore').textContent=clear?S.score.toLocaleString():'LIVE FAILED';
  $('rSong').textContent=STAGE.name+(diffId()==='normal'?'':`（${curDiff().name}）`); $('rCombo').textContent=S.maxCombo;
  $('rsBg').style.backgroundImage=`url(images/backgrounds/live-${liveBgOf()}.webp)`;
  // 左の絵: この曲のセンターがデッキで使っているカードのイラスト。顔が枠の上の方に来るように切り出す
  {const dk=S.bench.length?S.bench:deck6(), cid=dk.find(id=>C[id].mem===STAGE.center)||STAGE.center+'_ur', c=C[cid];
   $('rsArt').innerHTML=`<img src="${artOf(c)}" alt="${M[c.mem].name}「${c.name}」">`;
   const img=$('rsArt').firstChild, fit=()=>gFit(img,c,.5,.3); img.addEventListener('load',fit); resultFit=fit}
  const bk=bestKey(STAGE), best=store.get(bk,0); if(clear&&!S.autoUsed&&S.score>best) store.set(bk,S.score);
  const rows=[['PERFECT',S.counts.perfect],['GREAT',S.counts.great],['GOOD',S.counts.good],['MISS',S.counts.miss],
    ['最大コンボ',S.maxCombo],['ボルテージLv',S.vlv],['カードを置いた回数',S.skills],['精度',(acc*100).toFixed(1)+'%']];
  $('rNote').textContent=S.autoUsed?'オートプレイ':clear&&S.score>best?'ハイスコア更新!':clear&&best?`ハイスコア ${best.toLocaleString()}`:'';
  $('rTable').innerHTML=[0,1,2,3,7].map(i=>`<span>${rows[i][0]}</span><b>${rows[i][1]}</b>`).join('');
  $('rDetT').innerHTML=[...rows.slice(5,7),['ノーツのスコア',S.noteScore.toLocaleString()],['スキルのスコア',(S.skillScore-S.spGain).toLocaleString()],['スペシャル',S.spUsed?S.spGain.toLocaleString():'未使用']]
    .map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('');
  // カードごとの内訳(よく稼いだ順)
  {const L=(S.bench.length?S.bench:deck).map(id=>({c:C[id],l:S.log[id]||{n:0,score:0}})).sort((a,b)=>b.l.score-a.l.score), mx=Math.max(1,...L.map(x=>x.l.score));
   $('rLog').innerHTML=L.map(({c,l})=>`<div class="rr" style="--c:${M[c.mem].color}"><span class="nm"><b>${M[c.mem].name}</b>${c.name}</span><span class="n">${l.n}回</span><span class="v">${l.score.toLocaleString()}</span><i class="bar"><i style="width:${l.score/mx*100}%"></i></i></div>`).join('')}
  // ===== 報酬(ジェム): ランク + お題達成 + 初クリア。オートは報酬なし =====
  let gain=0;
  if(clear&&!S.autoUsed){
    gain={S:190,A:140,B:100,C:70}[rank]; // アピールチャンス撤去の分(平均+40)をランク報酬に上乗せ
    var tk={S:20,A:15,B:10,C:6}[rank]; // レッスンチケット(育成素材)
    if(!SAVE.cleared[STAGE.id]){SAVE.cleared[STAGE.id]=true;gain+=300;tk+=30}
    gain=Math.round(gain*curDiff().gem); tk=Math.round(tk*curDiff().gem); // 難易度で報酬が変わる(初クリアのぶんも)
    SAVE.gems+=gain; SAVE.tickets+=tk;
  }
  // ===== ミッションの記録(オートは記録しない) =====
  let newDone=[];
  if(!S.autoUsed){
    ensureDaily();
    const before=new Set(SAVE.daily.list.filter(m=>m.p>=m.goal).map(m=>m.text));
    track('perfect',S.counts.perfect); track('skills',S.skills);
    if(clear){
      track('clear'); track('stage:'+STAGE.id); track('center:'+center);
      if(rank==='S'||rank==='A') track('rankA');
      if(rank==='S'){SAVE.stats.sRank=SAVE.stats.sRank||{};SAVE.stats.sRank[STAGE.id]=true}
    }
    trackMax('combo',S.maxCombo); trackMax('vlv',S.vlv); trackMax('vlvMax',S.vlv);
    newDone=SAVE.daily.list.filter(m=>m.p>=m.goal&&!before.has(m.text)).map(m=>m.text);
  }
  saveGame();
  $('rReward').innerHTML = (S.autoUsed ? '<span class="off">オートプレイのため報酬・ミッションなし</span>' : clear ? `<span class="it"><i class="gem"></i>ジェム <b>+${gain}</b></span><span class="it"><i class="tkt"></i>レッスンチケット <b>+${tk}</b></span>` : '<span class="off">ライブ失敗のため報酬なし</span>')
    + (newDone.length?`<span class="ms">デイリーミッション達成! ${newDone.join(' ／ ')}</span>`:'');
  $('rDet').hidden=true;
  showBest(); setTimeout(()=>{show('result');resultFit&&resultFit();resultAnim(clear,rank)},clear?600:300);
}
// リザルトの演出: ランクのはんこ・スコアのカウントアップ・ファンファーレ
function resultAnim(clear,rank){
  const sc=S.score, el=$('rScore');
  anim($('rank'),[{transform:'scale(3) rotate(-14deg)',opacity:0},{transform:'scale(1) rotate(0)',opacity:1}],{duration:500,delay:350,easing:'cubic-bezier(.2,1.5,.4,1)',fill:'backwards'});
  if(!clear){play({type:'lose'},ac.currentTime);return}
  play({type:'fanfare'},ac.currentTime);
  if(rank==='S') play({type:'sparkle',n:91},ac.currentTime+.9);
  if(RM) return;
  const t0=performance.now(), D=900;
  const step=()=>{const a=Math.min(1,(performance.now()-t0)/D);el.textContent=Math.round(sc*(1-(1-a)**3)).toLocaleString();if(a<1)requestAnimationFrame(step)};
  step();
}


// リザルトの「詳細」(12/07)
let resultFit=null;
$('rDetBtn').onclick=()=>{$('rDet').hidden=false};
$('rDetX').onclick=()=>{$('rDet').hidden=true};
$('rDet').addEventListener('click',e=>{if(e.target.id==='rDet')$('rDet').hidden=true});
addEventListener('resize',()=>{if(resultFit&&$('result').classList.contains('on'))resultFit()});
