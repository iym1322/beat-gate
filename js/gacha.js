// ===== gacha.js: ガチャ =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== ガチャ(スカウト) =====
// ガチャは1種類(12/05): 全30枚から出る。70%で「まだ持っていないカード」の中から出る(体験版なので集めやすく)
// (キャラごとの6種類のピックアップガチャだった版は backup/gacha_before_single.js)
const G_RATE={UR:.10}, G_COST1=50, G_COST10=500, PITY=50, G_NEW=.7;
let gShow=null; // ガチャ画面に大きく出すカード(開くたびに変わる)
// 1枚ごとの出る確率(持っているかどうかで変わる)
const gRateOf=id=>{const nw=CARDS.filter(c=>!owns(c.id)).length, all=CARDS.length; return nw? (owns(id)?0:G_NEW/nw)+(1-G_NEW)/all : 1/all};
const HAS_SR=CARDS.some(c=>c.r==='SR'); // 今はすべてUR(SRがなければ必ずUR)
function rollRarity(){ return !HAS_SR||Math.random()<G_RATE.UR ? 'UR' : 'SR' }
function pull(n){
  const cost=n===10?G_COST10:G_COST1;
  if(SAVE.gems<cost){toastG('ジェムが足りません');return}
  SAVE.gems-=cost;
  track('scout',n); // ミッション用
  const got=[];
  for(let i=0;i<n;i++){
    SAVE.pity++; SAVE.pulls++;
    let r = SAVE.pity>=PITY ? 'UR' : rollRarity();
    if(r==='UR') SAVE.pity=0;
    let c;
    {let pool=CARDS.filter(x=>x.r===r); const nw=pool.filter(x=>!owns(x.id)); if(nw.length&&Math.random()<G_NEW) pool=nw; c=pool[Math.floor(Math.random()*pool.length)]}
    const isNew=!owns(c.id); SAVE.owned[c.id]=(SAVE.owned[c.id]||0)+1;
    got.push({...c,isNew});
  }
  saveGame(); renderGacha();
  gatePlay(got,n);
}
// ===== ガチャ演出「ゲート」(12/24) =====
// 閉じた光の扉 → すき間から出るメンバーの色の光がもれる(誰が来るかのヒント) → 扉が開いて白く光る → 結果
//   10連のヒントの色は「NEWのカード」(なければ1枚目)のメンバー。NEWがあるとき3割で虹色の光になり「NEW 確定!」と出る
//   1回引くときは扉のあとカードを大きく見せる
//   12/24 扉は長めにゆれて(1.6秒)から光り、タップするまで開かない(待っている間はドクン…と鳴る)。
//         光る前にタップしたらすぐ光って0.6秒後に開く。開いている途中のタップは結果へ飛ぶ
let gGT=[];
const gClear=()=>{gGT.forEach(clearTimeout);gGT=[]};
const gAt=(ms,f)=>gGT.push(setTimeout(f,ms));
function gatePlay(got,n){
  gClear();
  const G=$('gGate'), hd=got.find(c=>c.isNew)||got[0], rb=got.some(c=>c.isNew)&&Math.random()<.3;
  $('gResOv').querySelector('.grbox').hidden=true; $('gBig').hidden=true;
  $('gResOv').hidden=false;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){gReveal(got,n);return}
  G.style.setProperty('--gc',M[hd.mem].color);
  G.className='ggate'+(rb?' rain':''); G.hidden=false; $('gGtx').textContent='GATE OPEN';
  initAudio(); ac.resume(); const t0=ac.currentTime;
  [0,.4,.75,1,1.2,1.35,1.48,1.58].forEach(d=>play({type:'kick'},t0+d)); // 扉がゴゴゴ…とゆれる(だんだん速く)
  let st=0; // 0=ゆれている 1=光って待っている 2=開いている
  const beat=()=>{play({type:'kick'},ac.currentTime); gAt(1100,beat)}; // 待っている間のドクン…
  const lit=()=>{ if(st) return; st=1; G.classList.add('lit'); const t=ac.currentTime; play({type:'sparkle',n:rb?91:84},t);
    if(rb){$('gGtx').textContent='NEW 確定!'; play({type:'lvup'},t+.1)} gAt(1100,beat) };
  const open=()=>{ gClear(); st=2; G.classList.add('open'); const t=ac.currentTime; play({type:'snare'},t); play({type:'skill'},t+.02); gAt(1100,()=>gReveal(got,n)) };
  gAt(1600,lit);
  G.onclick=()=>{ if(st===0){gClear(); lit(); gAt(600,open)} else if(st===1) open(); else gReveal(got,n) };
}
function gReveal(got,n){
  gClear(); const G=$('gGate'); G.hidden=true; G.onclick=null;
  if(n!==1){gGrid(got);return}
  const c=got[0], m=M[c.mem], B=$('gBig');
  B.style.setProperty('--gc',m.color);
  B.innerHTML=`<div class="gbw">${artImg(c,'zoomable')}<b class="rar ${c.r}">${c.r}</b>${c.isNew?'<span class="new">NEW</span>':''}</div><div class="gbn"><small>【${m.full}】</small><b>${c.name}</b></div><small class="gskip">タップで次へ</small>`;
  B.hidden=false; initAudio(); ac.resume(); play({type:'sparkle',n:91},ac.currentTime); play({type:'lvup'},ac.currentTime);
  B.onclick=()=>{B.hidden=true; B.onclick=null; gGrid(got)};
}
function gGrid(got){
  const n=got.length;
  // 結果を1枚ずつ表示(URは光る)
  $('gRes').style.gridTemplateColumns=n===1?'minmax(0,140px)':'';
  $('gRes').style.justifyContent=n===1?'center':'';
  $('gRes').innerHTML=got.map((c,i)=>`<div class="gcard ${c.r}" style="--c:${M[c.mem].color};animation-delay:${i*.12}s">${artImg(c)}<b class="rar ${c.r}">${c.r}</b>${c.isNew?'<span class="new">NEW</span>':''}<div class="gi">${M[c.mem].name}・${c.name}</div></div>`).join('');
  $('gResOv').querySelector('.grbox').hidden=false;
  // 1枚ずつ出てくるのに合わせて音を鳴らす(SRは高め、URはきらきら)
  initAudio(); ac.resume();
  got.forEach((c,i)=>{const t=ac.currentTime+i*.12; if(c.r==='UR'){play({type:'sparkle',n:91},t);play({type:'lvup'},t)} else play({type:'sparkle',n:c.r==='SR'?86:79},t)});
}
let gToastT=0;
const toastG=t=>{const m=$('gMsg');m.textContent=t;m.hidden=false;m.className='gtoast';clearTimeout(gToastT);gToastT=setTimeout(()=>m.hidden=true,1800)};
// ピックアップ(画面に大きく出すカード)は4枚。点を押すか、6秒ごとに次へ(まだ持っていないカードを優先)
let gFeat=[], gFk=0, gFT=0;
function pickFeat(){
  const sh=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  const nw=sh(CARDS.filter(c=>!owns(c.id))), ow=sh(CARDS.filter(c=>owns(c.id)));
  gFeat=[...nw,...ow].slice(0,4).map(c=>c.id); gFk=0;
}
function gAuto(){clearTimeout(gFT); gFT=setTimeout(()=>{if(!$('gacha').classList.contains('on'))return; if($('gResOv').hidden&&$('gSheet').hidden){gFk=(gFk+1)%gFeat.length;renderGacha()} else gAuto()},6000)}
// 絵の切り出し: 顔(CARD_FOCUS)が見える所(左の枠の横38%・縦30%)に来るように位置をずらす。
//   カードの絵は横長(16:9)で、ガチャの枠はそれより細いので、顔が右にあると右のぼかしやパネルに隠れていた(12/06)
// 横長の絵(16:9)の中の、そのカードのキャラの顔の位置 [横%, 縦%](12/06 絵を見て測った)。
//   CARD_FOCUS は小さい縦長カードの切り出し用なので、ここでは使わない
const G_FACE={
  tsumugi_ur:[47,20], tsumugi_sr:[38,22], tsumugi_3:[45,22], tsumugi_4:[30,22], tsumugi_5:[57,30],
  mio_ur:[50,17], mio_sr:[69,24], mio_3:[51,11], mio_4:[47,9], mio_5:[48,19],
  hiyori_ur:[50,17], hiyori_sr:[33,30], hiyori_3:[45,11], hiyori_4:[55,20], hiyori_5:[55,33],
  ritsu_ur:[67,20], ritsu_sr:[34,26], ritsu_3:[51,30], ritsu_4:[25,26], ritsu_5:[47,19],
  rena_ur:[45,28], rena_sr:[32,20], rena_3:[55,22], rena_4:[31,22], rena_5:[74,20],
  sayo_ur:[45,28], sayo_sr:[33,26], sayo_3:[47,22], sayo_4:[60,19], sayo_5:[47,22],
};
function gFit(img,c,wx=.38,wy=.3){ // wx,wy = 顔を置きたい場所(枠の横・縦の割合)
  const W=img.clientWidth, H=img.clientHeight, nw=img.naturalWidth, nh=img.naturalHeight; if(!W||!H||!nw) return;
  const f=(ART_FOUND[c.id]&&G_FACE[c.id]||[50,25]).map(v=>v/100), k=Math.max(W/nw,H/nh), dw=nw*k, dh=nh*k;
  const pos=(box,d,fv,want)=>box>=d?50:Math.min(100,Math.max(0,(want*box-fv*d)/(box-d)*100));
  const px=pos(W,dw,f[0],wx), py=pos(H,dh,f[1],wy);
  img.style.objectPosition=`${px}% ${py}%`;
  // 絵の端に顔があって、ずらしきれないときは少し(最大1.35倍)拡大して寄せる
  const fx=f[0]*dw+px/100*(W-dw), want=wx*W; let tr='';
  if(Math.abs(fx-want)>8){
    const room=fx>want?W-fx:fx, need=Math.abs(fx-want), sc=Math.min(1.35,1+need/Math.max(room,1)), t=Math.min(need,(sc-1)*room)*(fx>want?-1:1);
    tr=`translateX(${t}px) scale(${sc})`; img.style.transformOrigin=`${fx}px ${f[1]*dh+py/100*(H-dh)}px`;
  }
  img.style.transform=tr;
}
function renderGacha(){
  if(!gFeat.length) pickFeat();
  gShow=gFeat[gFk];
  const c=C[gShow], m=M[c.mem], own=CARDS.filter(x=>owns(x.id)).length;
  $('gemNum').textContent=SAVE.gems.toLocaleString();
  const img=$('gArt'), src=artOf(c);
  if(img.dataset.art!==c.id){img.classList.remove('in'); void img.offsetWidth; img.classList.add('in')}
  img.onload=()=>gFit(img,c); img.src=src; img.dataset.art=c.id; img.style.objectPosition=focusOf(c); if(img.complete&&img.naturalWidth)gFit(img,c); img.onerror=function(){this.onerror=null;this.src=`images/characters/sprites/${c.mem}/uniform.png`};
  $('gacha').style.setProperty('--c',m.color);
  $('gName').textContent=c.name; $('gAll').textContent=CARDS.length;
  $('gFeat').innerHTML=`<span class="rar r-${c.r}">${LAUREL}<b>${c.r}</b>${LAUREL}</span><span class="fn"><small>【${m.full}】</small><b>${m.id.toUpperCase()}</b></span>${owns(c.id)?'<span class="fo">所持</span>':'<span class="fo nw">NEW</span>'}`;
  $('gOwn').innerHTML=`<b>${own}</b> / ${CARDS.length} 枚`;
  $('gDots').innerHTML=gFeat.map((_,i)=>`<button data-k="${i}" class="${i===gFk?'on':''}" aria-label="${i+1}枚目"></button>`).join('');
  $('gC1').textContent=G_COST1; $('gC10').textContent=G_COST10.toLocaleString();
  $('pull1').disabled=SAVE.gems<G_COST1; $('pull10').disabled=SAVE.gems<G_COST10;
  gAuto();
}
$('gDots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gFk=+b.dataset.k;sfx('click');renderGacha()});
$('gList').onclick=()=>$('toCards').click();
$('pull1').onclick=()=>pull(1);
$('pull10').onclick=()=>pull(10);
$('gResOk').onclick=()=>{gClear();$('gResOv').hidden=true};
// 説明と排出率
const gSheet=html=>{$('gSheetIn').innerHTML=html+'<button class="close" id="gShClose">とじる</button>';$('gSheet').hidden=false;$('gShClose').onclick=()=>$('gSheet').hidden=true};
$('gSheet').addEventListener('click',e=>{if(e.target.id==='gSheet')$('gSheet').hidden=true});
$('gInfoBtn').onclick=()=>gSheet(`<h3>ガチャの説明</h3>
  <div>・全${CARDS.length}枚（6人×5枚）のどれかが出ます</div>
  <div>・${Math.round(G_NEW*100)}%の確率で、まだ持っていないカードの中から出ます（集めやすくしています）</div>
  <div>・かぶったカードは「カード」画面で限界突破に使えます</div>
  <div>・1回 ${G_COST1}ジェム／10回 ${G_COST10.toLocaleString()}ジェム</div>`);
$('gRateBtn').onclick=()=>{
  const pct=v=>(v*100).toFixed(2)+'%', row=c=>`<tr class="${owns(c.id)?'':'pu'}"><td><b class="rar ${c.r}">${c.r}</b>${c.name}<span class="small">（${M[c.mem].name}${owns(c.id)?'':'・未所持'}）</span></td><td class="n">${pct(gRateOf(c.id))}</td></tr>`;
  gSheet(`<h3>排出率 <span class="small">いま持っているカードで変わります</span></h3>
  <table>${CARDS.map(row).join('')}</table>`)};
$('toGacha').onclick=()=>{gClear();$('gResOv').hidden=true;$('gSheet').hidden=true;gFeat=[];renderGacha();show('gacha')};
$('gBack').onclick=()=>{renderGacha();show('title')};
$('gTest').onclick=()=>{SAVE.gems+=3000;SAVE.tickets+=300;saveGame();renderGacha()}; // テスト用(ジェム+3000・チケット+300): 本番では消す

addEventListener('resize',()=>{if($('gacha').classList.contains('on')&&gShow)gFit($('gArt'),C[gShow])});
