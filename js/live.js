// ===== live.js: ライブ画面(操作・カードを置く・ちびキャラのダンス) =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== ライブ本体(画面つき) =====
function startLive(){
  initAudio(); ac.resume();
  FALL=OPT.speed; FX.length=0;
  const {notes,events}=buildSong();
  const mode=GAME_MODE, dk=deck6();
  S=Object.assign(ENG.makeField(dk,shuffle,liveEv),{
    notes, events, evIdx:0, t0:ac.currentTime+LEAD,
    lat:Math.min(.3,ac.outputLatency||ac.baseLatency||0), // 音が実際にスピーカーから出るまでの遅れ(ノーツの表示を音に合わせる)
    fv:false, running:true, paused:false, pausedAt:0, auto:$('autoChk').checked, autoUsed:$('autoChk').checked, partShown:false
  });
  if(STAGE.audio){ // 音源の曲: LEAD秒後に再生を始める
    const b=$('bgm'); if(!b.src.endsWith(encodeURI(STAGE.audio))) b.src=STAGE.audio;
    b.pause(); if(b.currentTime>0||b.ended) b.load(); // もう一回: 読み直して頭から(再生位置を動かせないサーバーでも流れるように)
    bgmVol(b); S.bgm=b; S.bgmOn=false; S.p0=performance.now()+LEAD*1000; // 曲の音量は設定の「BGM」に合わせる
  }
  $('secBox').classList.remove('on'); $('pause').classList.remove('on'); $('ready').style.opacity=0;
  ENG.fill(S,-LEAD);
  $('live').style.setProperty('--livebg',`url(${new URL(`images/backgrounds/live-${liveBgOf()}.webp`,location.href).href})`); // 完全なアドレスにする(相対だと css/ から見た場所になって絵が出ない)
  renderHand(); renderSp(); buildLiveDeco(); renderAuto(); show('live'); resize();
  requestAnimationFrame(loop);
}
$('startLive').onclick=()=>startLive();
$('retry').onclick=()=>startLive();

// A: フィールドに置く(空きがなければ、いちばん前に置いたカードと入れ替え)。ルールは ENG.fieldSet、ここは演出
const subCutin=(id,on,g)=>{if(g!=null){const c=C[id]; skillCutin(`${c.name}（${on==='set'?'置いたとき':'外したとき'}）`,c.mem,g)}};
function setField(id){
  if(!S||S.paused||!S.running||!id) return;
  if(S.hand.includes(id)) return toast('もうフィールドにあります');
  const c=C[id], k=S.bench.indexOf(id), r=ENG.fieldSet(S,id,now());
  if(!r){const b=$('hand').querySelector(`[data-b="${k}"]`); if(b) anim(b,[{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:150}); return}
  if(r.out) subCutin(r.out.id,'unset',r.out.g);
  subCutin(id,'set',r.gSet);
  play({type:'skill'},ac.currentTime); setCostume(c.mem,id); miniAct(c.mem); buzz(15); toast(`${M[c.mem].name}「${c.name}」をセット`); renderHand(S.hand.length-1);
}
function unsetField(k){
  if(!S||S.paused||!S.running||S.hand[k]==null) return;
  const r=ENG.fieldUnset(S,k,now()); subCutin(r.id,'unset',r.g); play({type:'tap'},ac.currentTime); renderHand();
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// 今のステージ効果(ライブ中はセクションごと、それ以外は最初のセクション)
const curMods=()=>S&&S.running?S.mods:PARTS[0].mods;
const handSize=()=>curMods().hand||HAND_SIZE;
// エンジンからの知らせ → 演出
function liveEv(type,a,b){
  if(type==='vlv') vlvUp();
  else if(type==='draw') skillCutin(a.name,a.mem,b);
  else if(type==='reshuffle') shufflePop(a);
  else if(type==='part'){ if(S.partShown) enterPart(a); renderHand(-1) }
}
// セクションが切りかわったときの演出
function enterPart(p){
  $('secName').textContent=`SECTION ${p.i+1}/${PARTS.length}　${p.name}`;
  $('secMods').textContent=modText(p.mods)||'ステージ効果なし';
  const b=$('secBox'); b.classList.add('on');
  anim(b,[{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  clearTimeout(enterPart.t); enterPart.t=setTimeout(()=>b.classList.remove('on'),2200);
  $('secChip').textContent=`S${p.i+1} ${p.name}`;
  if(p.i>0){play({type:'sparkle',n:84},ac.currentTime); if(!RM) fx({type:'flash',color:'#3fe0ff',a:.15,dur:350})}
}
function toast(msg){const e=$('toast');e.textContent=msg;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,1200)}

// 曲の経過時間: clock=音の予約に使う時計 / now=実際に音が聞こえている位置(ノーツの表示) / judgeT=判定用(設定でずらせる)
const clock=()=>S.paused?S.pausedAt:S.bgm?(performance.now()-S.p0)/1000:ac.currentTime-S.t0;
// 音源の曲: 時計を音源の再生位置に合わせ続ける(ずれが50msを超えたら直す)
function syncBgm(){
  const b=S.bgm; if(!b) return; const c=clock();
  if(!S.bgmOn){ if(c>=0){ S.bgmOn=true; if(c>.05) try{b.currentTime=c}catch(e){} b.play().catch(()=>{}) } return }
  if(!b.paused&&b.currentTime>.3){ const d=c-b.currentTime; if(Math.abs(d)>.05) S.p0+=d*1000 }
}
const now=()=>clock()-S.lat;
const judgeT=()=>now()-OPT.offset/1000;

// ボルテージLvが上がったときの演出
function vlvUp(){
  anim($('vlv'),[{transform:'scale(1.6)',color:'#fff'},{transform:'scale(1)'}],{duration:400,easing:'ease-out'});
  fx({type:'text',text:`Vo.Lv ${S.vlv}!`,color:'#ffd54a',x:.5,y:.3,dur:800,size:24});
  const p=performance.now(); if(p-(vlvUp.t||0)>250){vlvUp.t=p;play({type:'lvup'},ac.currentTime)}
}
function popJudge(text,color,big){const j=$('judge');j.textContent=text;j.style.color=color;j.style.opacity=1;clearTimeout(popJudge.t);popJudge.t=setTimeout(()=>j.style.opacity=0,350);
  anim(j,[{transform:`scale(${big?1.45:1.25})`},{transform:'scale(1)'}],{duration:150,easing:'ease-out'})}
function fastLate(d){const e=$('fastlate');e.textContent=d<0?'FAST':'LATE';e.style.color=d<0?'#3fe0ff':'#ff8a5c';e.style.opacity=1;clearTimeout(fastLate.t);fastLate.t=setTimeout(()=>e.style.opacity=0,400)}

// ノーツ判定(計算はエンジン、ここでは演出)
function judgeNote(n,kind,diff){
  n.judged=true; n.armed=false;
  if(kind==='miss'&&n.tail&&!n.tail.judged){n.tail.judged=true; ENG.note(S,'miss',n.tail.t)} // 長押しの始まりをミスしたら、終わりもミス
  if(kind==='miss'){
    if(S.combo>=20) fx({type:'text',text:'COMBO BREAK',color:'#b9a8e8',x:.5,y:.45,dur:700,size:16});
    ENG.note(S,'miss',n.t); popJudge('MISS','#8a8aa8');
    if(!RM) fx({type:'flash',color:'#ff2a4a',a:.16,dur:220});
    anim($('mentalRing'),[{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:160});
    play({type:'miss'},ac.currentTime); return}
  n.hit=true; ENG.note(S,kind,n.t);
  fx({type:'burst',lane:n.lane,kind,dur:kind==='perfect'?420:320,
    sp:kind==='perfect'?Array.from({length:10},(_,i)=>({a:i/10*Math.PI*2+Math.random()*.4,v:1.6+Math.random()*1.4})):[]});
  if(diff!=null&&kind!=='perfect') fastLate(diff);
  buzz(kind==='perfect'?12:8);
  popJudge(kind.toUpperCase(),{perfect:'#ffd54a',great:'#3fe0ff',good:'#5fe08a'}[kind],kind==='perfect');
  play({type:{perfect:'hitP',great:'hitG',good:'hitD'}[kind]},ac.currentTime);
  // コンボの節目(50ごと)
  if(S.combo%50===0){
    fx({type:'text',text:`${S.combo} COMBO!`,color:'#fff',x:.5,y:.36,dur:900,size:28});
    if(!RM) fx({type:'flash',color:'#ffd54a',a:.12,dur:300});
    play({type:'sparkle',n:88},ac.currentTime);
  }
  if(S.combo>=5&&S.combo%10===0) anim($('combo'),[{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:220,easing:'ease-out'});
}

// レーンに触れる(画面タッチ・キーボード共通)。id=指(pointerId)かキー。x,y=触れた位置(キーボードはなし)
// タップ: 触れた瞬間に判定 / 長押し: 始まりを判定して、離すか終わりまで押し続けると終わりを判定
// フリック: 触れたあと、どの方向でも少し払った瞬間に判定(触れた時と払った時の、ノーツに近い方のタイミング)
const PRESS=new Map(), FLICK_PX=22;
const kindOf=d=>{const x=S&&S.running?ENG.hMul(S,'judgeX'):1; return d<=W.perfect*x?'perfect':d<=Math.min(W.good,W.great*x)?'great':'good'}; // judgeX=判定を広げる特性(A の小夜)
function pressLane(lane,id,x,y){
  if(!S||!S.running||S.paused) return;
  const t=judgeT(); flash[lane]=performance.now();
  let best=null,bd=1;
  for(const n of S.notes){ if(n.judged||n.armed||n.k==='tail'||n.lane!==lane) continue; const d=Math.abs(n.t-t); if(d<bd){bd=d;best=n} if(n.t>t+W.good) break }
  if(!best||bd>W.good) return;
  if(best.k==='flick'&&x!=null){best.armed=true; PRESS.set(id,{lane,x,y,flick:best,t0:t}); return} // 払うのを待つ(キーボードは押しただけでOK)
  judgeNote(best,kindOf(bd),t-best.t);
  if(best.k==='hold'){best.holding=true; PRESS.set(id,{lane,hold:best})}
}
function movePress(id,x,y){
  const p=PRESS.get(id); if(!p||!p.flick||!S||S.paused) return;
  if(Math.hypot(x-p.x,y-p.y)<FLICK_PX) return;
  const n=p.flick, t=judgeT(); PRESS.delete(id); n.armed=false; if(n.judged) return;
  const tt=Math.abs(n.t-t)<Math.abs(n.t-p.t0)?t:p.t0;
  if(Math.abs(n.t-tt)>W.good) return judgeNote(n,'miss');
  judgeNote(n,kindOf(Math.abs(n.t-tt)),tt-n.t);
}
function releasePress(id){
  const p=PRESS.get(id); if(!p) return; PRESS.delete(id);
  if(p.flick){p.flick.armed=false; return} // 払わずに離した: もう一度触れて払える(間に合わなければMISS)
  if(p.hold&&S&&S.running){
    const n=p.hold, tl=n.tail; n.holding=false; if(tl.judged) return;
    const d=tl.t-judgeT(); judgeNote(tl, d<=W.good?kindOf(Math.abs(d)):'miss', d<=W.good?-d:null); // 早く離しすぎたらMISS
  }
}
// 長押しを終わりまで押し続けたら、終わりはPERFECT。押している間は判定の輪を光らせる
function updateHolds(tj){
  for(const p of PRESS.values()) if(p.hold){
    flash[p.lane]=performance.now();
    const tl=p.hold.tail; if(!tl.judged&&tj>=tl.t){p.hold.holding=false; judgeNote(tl,'perfect')}
  }
}
// 手札より上なら、どこを叩いてもノーツの判定(譜面の外のゲージや進行グラフの上でもOK)。左右は譜面の真ん中で分ける
// 画面の座標 → ライブ画面の中の座標(縦向きのスマホで回しているときは x と y を入れ替える)
const livePt=e=>{const r=$('live').getBoundingClientRect(); return document.documentElement.classList.contains('rotlive')?{x:e.clientY-r.top,y:r.right-e.clientX}:{x:e.clientX-r.left,y:e.clientY-r.top}};
// ライブ画面の中での位置(回していても使える)
const liveBox=el=>{let x=0,y=0,n=el;while(n&&n.id!=='live'){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return {x,y,w:el.offsetWidth,h:el.offsetHeight}};
$('live').addEventListener('pointerdown',e=>{
  if(e.target.closest('#hand .lc,#spBtn,#pauseBtn,#autoBtn')) return; // ボタンとカード以外は、どこを叩いてもノーツの判定
  const p=livePt(e);
  const c=liveBox($('cv'));
  pressLane(p.x<c.x+c.w/2?0:1,e.pointerId,e.clientX,e.clientY);
});
addEventListener('pointermove',e=>{if(PRESS.size) movePress(e.pointerId,e.clientX,e.clientY)});
addEventListener('pointerup',e=>releasePress(e.pointerId));
addEventListener('pointercancel',e=>releasePress(e.pointerId));

// スキルカード・スペシャルの使用
$('hand').addEventListener('pointerdown',e=>{const b=e.target.closest('.lc'); if(!b) return;
  if(S&&S.mode==='field'){ if(b.dataset.b!=null) setField(S.bench[+b.dataset.b]); else if(b.dataset.f!=null) unsetField(+b.dataset.f); return }
  useCard(+b.dataset.i)});
$('spBtn').addEventListener('pointerdown',()=>useSpecial());
// キーボード操作(PC)
const LANE_KEYS={KeyD:0,KeyF:0,ArrowLeft:0,KeyJ:1,KeyK:1,ArrowRight:1};
document.addEventListener('keydown',e=>{
  if(!S||!$('live').classList.contains('on')||e.repeat) return;
  if(e.code==='Space'||e.code==='Escape'){e.preventDefault(); if(S.paused) $('resume').click(); else pauseLive(); return}
  if(e.code in LANE_KEYS){e.preventDefault(); pressLane(LANE_KEYS[e.code],'k'+e.code); return}
  if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault(); useSpecial(); return}
  if(e.code==='KeyA'&&DEV){e.preventDefault(); toggleAuto(); return}
  const m=/^(?:Digit|Numpad)([1-6])$/.exec(e.code); if(m){e.preventDefault(); const k=+m[1]-1; if(S.mode==='field') setField(S.bench[k]); else useCard(k)}
});
document.addEventListener('keyup',e=>releasePress('k'+e.code));
function useCard(i){
  if(!S||S.paused||!S.running||S.hand[i]==null) return;
  const r=ENG.use(S,i,now());
  if(!r){ // APが足りない: カードを小さく揺らして知らせる
    const b=$('hand').children[i]; if(b) anim(b,[{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:150}); return }
  play({type:'skill'},ac.currentTime);
  renderHand(i); skillCutin(r.c.name,r.c.mem,r.gain); miniAct(r.c.mem); buzz(20);
}
function useSpecial(){
  if(!S||S.paused||!S.running||S.spUsed) return;
  const r=ENG.special(S,now()); if(!r) return;
  play({type:'fanfare'},ac.currentTime); renderHand(-1); renderSp();
  skillCutin('★ '+SPECIAL[center].name,center,r.gain,true); MEMBERS.forEach(m=>miniAct(m.id));
  if(!RM) fx({type:'flash',color:'#ffd54a',a:.35,dur:600});
  buzz(40);
}
// スキル発動のカットイン(キャラの色の帯がすべり込む)
// 山札がなくなって、使ったカードをシャッフルしたとき
function shufflePop(n){
  const box=$('skillPop'), el=document.createElement('div');
  el.className='sp shuf'; el.innerHTML=`<i>⟳</i><b>シャッフル！ 山札${n}枚</b>`;
  box.prepend(el); while(box.children.length>3) box.lastChild.remove();
  setTimeout(()=>el.remove(),1900); play({type:'sparkle',n:80},ac.currentTime);
}
function skillCutin(name,mem,gain,special=false){
  const box=$('skillPop'), el=document.createElement('div');
  el.className='sp'+(special?' special':''); el.style.setProperty('--c',M[mem].color);
  el.innerHTML=`<i>${charaImg(mem)}</i><b>${name}</b>${gain>0?`<span class="g">+${gain.toLocaleString()}</span>`:''}`;
  box.prepend(el); while(box.children.length>3) box.lastChild.remove();
  setTimeout(()=>el.remove(),1900);
}
// ライブ画面の飾り: ステージに並ぶ6人・スコアバーのランクの印・曲の進行グラフ
// 並び: センターが真ん中、ペアが隣り合うように
const STAGE_ORDER={tsumugi:['rena','hiyori','tsumugi','mio','ritsu','sayo']};
function buildLiveDeco(){
  const order=STAGE_ORDER[center]||(()=>{const o=MEMBERS.map(m=>m.id).filter(id=>id!==center);o.splice(2,0,center);return o})();
  $('stageView').innerHTML=order.map((id,i)=>{const big=id===center,x=4+i*15.4;
    return `<div class="mini" id="mini_${id}" data-i="${i}" style="left:${x}%;--c:${M[id].color};${big?'height:66%;z-index:1;':''}">
      <div class="body">${chibiImg(id,costumeOf(id))}</div><span class="ml">${M[id].name}</span></div>`}).join('');
  MINIS=order.map((id,i)=>({id,i,el:$('mini_'+id),body:$('mini_'+id).firstElementChild,act:-1e9,seed:i*1.7+(id===center?0:.4)}));
  const [rS,rA,rB]=rankOf(STAGE), top=rS*1.15;
  $('scoreBar').innerHTML='<i></i>'+[['B',rB],['A',rA],['S',rS]].map(([k,v])=>`<b class="mk" data-v="${v}" style="left:${v/top*100}%"><span>${k}</span></b>`).join('');
  $('timeline').innerHTML=timelineSVG()+'<i class="now" id="tlNow"></i>';
}
// 曲の進行グラフ: ムードの線・FEVERの区間・セクションの区切り
function timelineSVG(){
  const W=300,H=38,X=t=>t/SONG_LEN*W,Y=v=>H-3-v/100*(H-6);
  const pts=STAGE.mood.map(([b,v])=>`${X(Math.min(SONG_LEN,(STAGE.offset||0)+b*4*BEAT)).toFixed(1)},${Y(v).toFixed(1)}`); // 階段の角をそのまま描く
  const fev=FEVERS.map(([a,b])=>`<rect x="${X(a)}" y="0" width="${X(Math.min(b,SONG_LEN))-X(a)}" height="${H}" fill="#ffd54a22"/>`).join('');
  const sep=PARTS.slice(1).map(p=>`<line x1="${X(p.t0)}" x2="${X(p.t0)}" y1="0" y2="${H}" stroke="#ffffff55" stroke-dasharray="3 3"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="曲の進行とムード">${fev}${sep}<polyline points="${pts.join(' ')}" fill="none" stroke="url(#moodg)" stroke-width="2.5"/></svg>`;
}
// スキルを使ったキャラをステージで目立たせる
function miniAct(mem){const e=$('mini_'+mem); if(!e) return; e.classList.add('act');
  const m=MINIS.find(x=>x.id===mem); if(m) m.act=performance.now();
  clearTimeout(e._t); e._t=setTimeout(()=>e.classList.remove('act'),900)}
// ===== ちびキャラのダンス(曲の拍に合わせて毎フレーム動かす) =====
// 通常: 拍ごとに小さく弾んで左右に揺れる / セクションが進むほど大きく / FEVER: 2拍ごとに大ジャンプ+手前に乗り出す
// センターは少し大きく動き、スキルを使ったキャラはその場で高くジャンプする
let MINIS=[];
// ちびキャラ(12/05): カードごとの衣装の絵 images/chibi/cards/<カードID>.webp(正方形・640px)。id がない・読めないときはキャラの絵 → 立ち絵
const chibiImg=(mem,id)=>id?`<img class="cc" src="images/chibi/cards/${id}.webp" alt="${M[mem].full}" onerror="this.onerror=null;this.className='';this.src='images/chibi/${mem}.webp'">`
  :`<img src="images/chibi/${mem}.webp" alt="${M[mem].full}" onerror="this.onerror=null;this.src='images/characters/sprites/${mem}/aurora.png'">`;
// ライブのステージ: 6人はデッキに入れたカードの衣装で出る(そのキャラのカードがなければふだんの絵)。カードを置くと、その衣装に着がえる
const costumeOf=mem=>deck6v.find(x=>C[x].mem===mem);
function setCostume(mem,id){const b=$('mini_'+mem)&&$('mini_'+mem).querySelector('.body'); if(b&&!b.querySelector(`img[src$="/${id}.webp"]`)) b.innerHTML=chibiImg(mem,id)}
function danceMinis(t){
  if(!MINIS.length) return;
  const now=performance.now(), live=t>=0, ph=live?(t-(STAGE.offset||0))/BEAT:now/1000/BEAT*.5;
  const fever=live&&inFever(t), pi=S&&S.part?S.part.i:0, mood=live?moodAt(t):30;
  const energy=RM?0:(.45+pi*.15+mood/250)*(fever?1.4:1);
  for(const m of MINIS){
    const isC=m.id===center, k=isC?1.2:1, p=ph+(m.i%2?.5:0)*(pi>=2?0:1); // 前半は交互に、サビはそろって弾む
    const b=((p%1)+1)%1;
    let y=-Math.abs(Math.sin(Math.PI*p))*4*energy*k;                 // 拍ごとの弾み(%)
    let rot=Math.sin(Math.PI*p/2+m.seed)*5*energy*k;                  // 左右の揺れ(度)
    let sx=1+(b<.12?(.12-b)*.5*energy:0), sy=1/sx;                    // 着地でつぶれる
    if(fever){const p2=((ph/2)%1+1)%1; y-=Math.max(0,Math.sin(Math.PI*p2))**2*9*k; rot*=.6; sx*=1+.04*Math.sin(Math.PI*ph)}
    const ad=(now-m.act)/450; if(ad>=0&&ad<1){y-=Math.sin(Math.PI*ad)*16; sx*=1+.08*Math.sin(Math.PI*ad); sy=1/sx}
    m.body.style.transform=`translateY(${y.toFixed(2)}%) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    const lift=Math.min(1,-y/14); m.el.style.setProperty('--sh',(1-lift*.45).toFixed(2)); m.el.style.setProperty('--sho',(.8-lift*.5).toFixed(2));
  }
}
// スペシャルのボタン
function renderSp(){
  const b=$('spBtn'), m=M[center];
  b.innerHTML=S.spUsed?`<span>スペシャル使用済み</span>`:`<b>★ ${SPECIAL[center].name}</b><span class="small">${SPECIAL[center].short||spText(center)}</span>`;
  b.disabled=S.spUsed; b.style.setProperty('--c',m.color);
}
// 実際に払うコスト
const effCost=c=>ENG.cost(S,c);



// ライブの手元: フィールド2枠+6枚
const pcard=(c,attr,cls,extra='')=>`<button class="lc r-${c.r} ${cls}" ${attr} data-id="${c.id}" style="--c:${M[c.mem].color}" aria-label="${c.name}（${M[c.mem].name}）コスト${costOf(c,S.mode)}">
  <div class="art">${artImg(c)}</div><div class="cost">${costOf(c,S.mode)}</div><span class="chg" data-id="${c.id}"></span>${extra}</button>`;
function renderHandProto(usedIdx){
  if(S.mode==='field'){
    const slots=Array.from({length:FIELD_N},(_,k)=>{const id=S.hand[k];
      return id?pcard(C[id],`data-f="${k}"`,'fs'+(k===usedIdx?' used':''),'<span class="tag2">ON</span><span class="tire" aria-hidden="true"><i></i></span>'):`<button class="lc fs empty" data-f="${k}">空き</button>`});
    $('hand').innerHTML=slots.join('')+'<i class="fdiv"></i>'+S.bench.map((id,k)=>pcard(C[id],`data-b="${k}"`,'bn'+(S.hand.includes(id)?' set':''),'<span class="tire" aria-hidden="true"><i></i></span>')).join('');
  }
  layoutHand();
}
function layoutHandProto(h){
  const cards=[...h.querySelectorAll('.lc')], n=cards.length, gap=6, ex=S.mode==='field'?18:0, W=h.clientWidth;
  const cw=Math.min(78,(W-28-gap*(n-1)-ex)/n), ch=Math.round(cw*1.3); h.style.height=`${ch+18}px`;
  let x=(W-(cw*n+gap*(n-1)+ex))/2;
  cards.forEach((b,i)=>{ if(ex&&i===FIELD_N){const d=h.querySelector('.fdiv'); if(d){d.style.left=`${x+ex/2-gap/2-1}px`;d.style.height=`${ch}px`} x+=ex}
    b.style.width=`${cw}px`; b.style.height=`${ch}px`; b.style.left=`${x}px`; b.style.zIndex=1;
    b.style.setProperty('--r','0deg'); b.style.setProperty('--y','0px'); x+=cw+gap});
}
function renderHand(usedIdx){
  if(S.mode&&S.mode!=='normal') return renderHandProto(usedIdx);
  // 手札は絵つきのカードを扇形に重ねて持つ
  $('hand').innerHTML=S.hand.map((id,i)=>{const c=C[id],m=M[c.mem];
    return `<button class="lc r-${c.r} ${i===usedIdx?'used':''}" data-i="${i}" style="--c:${m.color}" aria-label="${c.name}（${m.name}）コスト${c.cost}">
      <div class="art">${artImg(c)}</div>
      <div class="cost">${c.cost}</div><b class="rar ${c.r} rr">${c.r}</b><span class="chg" data-id="${id}"></span>
      </button>`}).join('');
  layoutHand();
  // 次に来るカード(山札の一番上)
  const nx=S.pile[S.pile.length-1];
  $('nextCard').innerHTML=(nx?`NEXT <span class="nxa" style="--c:${M[C[nx].mem].color}">${artImg(C[nx])}</span>`:`NEXT <b class="nxs">⟳</b>`)+`<span class="pcnt">山札${S.pile.length}・捨て札${S.disc.length}</span>`;
}
// 扇形の並べ方: 枚数が多いほど重なりを深くし、外側ほど傾けて少し下げる
const LAND={matches:true}; // ライブはいつも横画面のレイアウト(縦向きのスマホでは画面ごと回す)
function layoutHand(){
  const h=$('hand'); if(S&&S.mode&&S.mode!=='normal') return layoutHandProto(h);
  const cards=[...h.children], n=cards.length; if(!n) return;
  const land=LAND.matches; // 横画面: カードを小さく・平たくして譜面の高さを残す
  const M_=14, W=h.clientWidth-M_*2, cw=land?Math.min(76,Math.max(58,W/(n*.9+.1))):Math.min(92,Math.max(66,W/(n*.78+.22))); // 左右に余白(傾けたカードがはみ出さないように)
  const step=n>1?Math.min(cw*(land?1.02:.94),(W-cw)/(n-1)):0, left0=M_+(W-(cw+step*(n-1)))/2, ch=Math.round(cw*(land?1.25:1.38));
  h.style.height=`${ch+16}px`;
  cards.forEach((b,i)=>{const k=i-(n-1)/2;
    b.style.width=`${cw}px`; b.style.height=`${ch}px`; b.style.left=`${left0+step*i}px`; b.style.zIndex=i+1;
    b.style.setProperty('--r',`${k*3.5}deg`); b.style.setProperty('--y',`${Math.round(k*k*2.5)-12}px`)});
}

// 一時停止
const pauseLive=()=>{if(!S||!S.running||S.paused)return;
  for(const p of PRESS.values()){ if(p.flick) p.flick.armed=false; if(p.hold&&!p.hold.tail.judged){p.hold.holding=false;judgeNote(p.hold.tail,'perfect')} } PRESS.clear();S.pausedAt=clock();S.paused=true;ac.suspend();if(S.bgm)S.bgm.pause();$('pause').classList.add('on')};
// 触れた瞬間に止める(click だと、ほかの指が画面に触れているときや指が少しずれたときに起きないことがある)
$('pauseBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pauseLive()});
$('pauseBtn').onclick=pauseLive; // キーボードで押したとき用(止まっていれば何もしない)
// アプリを切り替えた・画面を消したときは自動で一時停止(戻ったらノーツが全部ミスになるのを防ぐ)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseLive()});
window.addEventListener('blur',pauseLive);
$('resume').onclick=()=>{ac.resume().then(()=>{S.t0=ac.currentTime-S.pausedAt;S.p0=performance.now()-S.pausedAt*1000;S.paused=false;if(S.bgm&&S.bgmOn)S.bgm.play().catch(()=>{});$('pause').classList.remove('on')})};
$('quit').onclick=()=>{S.running=false;if(S.bgm)S.bgm.pause();ac.resume();$('pause').classList.remove('on');openPrep()};


// ===== デバッグ用オートタップ(12/06): ?dev(または開発モード)のときライブ右上に AUTO。押すとノーツを自動でPERFECT。途中で切りかえOK =====
// 一度でもオートにしたライブは、ハイスコア・報酬・ミッションの対象外(S.autoUsed)
function renderAuto(){const b=$('autoBtn'),on=!!(S&&S.auto); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on)}
function toggleAuto(){if(!S||!S.running) return; S.auto=!S.auto; if(S.auto) S.autoUsed=true; $('autoChk').checked=S.auto; renderAuto(); toast(S.auto?'オートタップ ON（報酬なし）':'オートタップ OFF')}
$('autoBtn').addEventListener('pointerdown',e=>{e.stopPropagation(); toggleAuto()});
