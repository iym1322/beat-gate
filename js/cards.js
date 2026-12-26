// ===== cards.js: カード一覧・育成 =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== カード一覧・育成 =====
const lvCost=id=>1+Math.floor(lvOf(id)/20); // 体験版: 安め(Lv20まで1枚、そこから2枚…) // 1レベル上げるのに必要なチケット
const spare=id=>(SAVE.owned[id]||0)-1-lbOf(id); // 限界突破に使える余り枚数
let cTab='all', cSort=0, cOpen=null, cGrow=false; // cGrow: 詳細で「育成」を開いている
const C_SORTS=[['レアリティ',(a,b)=>RORD[b.r]-RORD[a.r]||MEM_IDX[a.mem]-MEM_IDX[b.mem]],['レベル',(a,b)=>lvOf(b.id)-lvOf(a.id)||RORD[b.r]-RORD[a.r]],['キャラ',(a,b)=>MEM_IDX[a.mem]-MEM_IDX[b.mem]||RORD[b.r]-RORD[a.r]]];
const canLvUp=id=>lvOf(id)<capOf(id)&&SAVE.tickets>=lvCost(id);
const canLB=id=>lbOf(id)<LB_MAX&&spare(id)>=1;
function levelUp(id,times){
  let n=0;
  for(let i=0;i<times;i++){
    if(!canLvUp(id)) break;
    SAVE.tickets-=lvCost(id); SAVE.lv[id]=lvOf(id)+1; n++;
  }
  if(n){track('levelup',n);sfx('lvup')} // ミッション用
  saveGame(); renderCards();
}
function limitBreak(id){
  if(!canLB(id)) return;
  SAVE.lb[id]=lbOf(id)+1; sfx('fanfare'); saveGame(); renderCards();
}
function renderCards(){
  $('tkNum').textContent=SAVE.tickets.toLocaleString();
  $('cOwn').textContent=CARDS.filter(c=>owns(c.id)).length; $('cTot').textContent=CARDS.length;
  $('cSort').innerHTML=`<i class="si">⇅</i>並び替え：${C_SORTS[cSort][0]}<i class="sv">⌄</i>`;
  $('cTitle').innerHTML=`<i class="cl4">✤</i>${cTab==='all'?'すべてのカード':M[cTab].name+'のカード一覧'}`;
  // 左: キャラのアイコン(全員 + 6人)
  $('cTabs').innerHTML=`<div class="crh">メンバー</div>`+
    MEMBERS.map(m=>`<button data-id="${m.id}" class="mb ${m.id===cTab?'sel':''}" style="--c:${m.color}"><i>${faceImg(m.id)}</i><span>${m.name}</span></button>`).join('')+
    `<button class="all ${cTab==='all'?'sel':''}" data-id="all">すべて</button>`;
  // 右: カードの一覧(持っていないカードも暗くして並べる)
  const list=CARDS.filter(c=>cTab==='all'||c.mem===cTab).sort((a,b)=>(owns(b.id)-owns(a.id))||C_SORTS[cSort][1](a,b));
  $('cList').innerHTML=list.map(c=>{
    const id=c.id, own=owns(id), lb=lbOf(id);
    return `<button class="ct r-${c.r}${own?'':' no'}" data-id="${id}" style="--c:${M[c.mem].color}" aria-label="${c.name}">
      ${artImg(c)}<span class="mdot"></span>
      <span class="rbg">${c.r}</span>${own?`<span class="lvb">Lv${lvOf(id)}${lb?`<span class="pl">${'+'.repeat(lb)}</span>`:''}</span>`:'<span class="nob">未所持</span>'}
      ${own&&canLB(id)?'<span class="bang">!</span>':''}</button>`}).join('');
  renderSheet();
}
// 顔アイコン(images/icons/<キャラID>.webp があればそれ、なければちびキャラの顔あたり)
const faceImg=mem=>`<img src="images/icons/${mem}.webp" alt="" onerror="this.onerror=null;this.className='fc';this.src='images/chibi/${mem}.webp'">`;
const ST_ICO={vo:'<path d="M14.5 4.5a3.5 3.5 0 1 1 5 5l-6.5 3-1.5-1.5z"/><path d="M11.5 11 4 18.5l1.5 1.5L13 12.5"/>',
  da:'<path d="M3 15c0-2 1-3 3-3l3-5 3 2-1 2 6 2c3 .5 5 1.5 5 3v1H3z"/><path d="M3 17h18"/>',
  vi:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>'};
const stIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${ST_ICO[k]}</svg>`;
let ST_MAX=0; // バーの長さの基準(いちばん育ったカードの値)
const stMax=()=>ST_MAX||(ST_MAX=Math.max(...CARDS.flatMap(c=>STATS.map(([k])=>c.st[k])))*(1+(LV_CAP.UR+LB_LV*LB_MAX-1)*LV_GROW));
// カードの詳細(全画面): 左にイラスト、右にガラスのパネル
let cView=[]; // 詳細で◀▶したときに回る順番(一覧の並び)
function renderSheet(){
  const id=cOpen; if(!id){$('cSheet').hidden=true;cGrow=false;return}
  const c=C[id], m=M[c.mem], lv=lvOf(id), cap=capOf(id), own=owns(id), lb=lbOf(id), st=stOf(id), isC=STAGE.center===c.mem;
  if(!own) cGrow=false;
  $('cSheet').hidden=false;
  const pct=Math.round(LB_SKILL*lb*100), mx=stMax();
  const main=[fxTextM(c,'field'),pOf(id,'field')&&pTextM(pOf(id,'field'),'field')].filter(Boolean).join(' / ')+(lb?`（限界突破で+${pct}%）`:'');
  const body=cGrow?`<div class="cdgrow">
      <div class="gl"><span>Lv <b>${lv}</b> / ${cap}</span><span>限界突破 ${lb}/${LB_MAX}</span><span>所持 ${SAVE.owned[id]}枚</span></div>
      <div class="bar"><i style="width:${lv/cap*100}%"></i></div>
      <div class="gl"><span><i class="tkt"></i> レッスンチケット ${SAVE.tickets.toLocaleString()}</span><span>1レベル 券${lvCost(id)}</span></div>
      <div class="ops"><button data-op="lv1" ${canLvUp(id)?'':'disabled'}>Lv+1</button><button data-op="lv10" ${canLvUp(id)?'':'disabled'}>Lv+10</button><button class="bk" data-op="grow">もどる</button></div>
    </div>`:`<div class="cdst">${STATS.map(([k,n])=>`<div class="r s-${k}"><span class="ic">${stIco(k)}</span><span class="k">${n}</span><span class="bar"><i style="width:${Math.min(100,st[k]/mx*100)}%"></i></span><b>${st[k]}</b></div>`).join('')}</div>
    <div class="cdsks"><div class="cdsk mn"><span class="lb">メインスキル</span><span class="tx">${main}</span></div>
    <div class="cdsk sb ${subText(c)?'':'off'}"><span class="lb">サブスキル</span><span class="tx">${subText(c)||'このカードにはありません'}</span></div>
    <div class="cdsk spc ${isC?'':'off'}"><span class="lb">スペシャル</span><span class="tx"><b class="spn">${SPECIAL[c.mem].name}</b>${spText(c.mem)}</span></div></div>`;
  $('cSheetIn').innerHTML=`
    <div class="cdbg" style="--c:${m.color}">${artImg(c)}</div>
    <div class="cdart">${artImg(c,'zoomable')}<div class="dchibi">${chibiImg(c.mem,c.id)}</div><button class="dfull" data-op="full" aria-label="イラスト全体">⤢</button></div>
    <div class="cdhead"><button class="cdback" data-op="close">‹ 戻る</button><i class="sep"></i><h3>カード詳細</h3></div>
    <div class="cdp">
      <div class="cdt"><span class="rar r-${c.r}">${LAUREL}<b>${c.r}</b>${LAUREL}</span><span class="nm">${c.name}</span></div>
      <div class="cdm"><span class="fc" style="--c:${m.color}">${faceImg(c.mem)}</span><b>${m.name}</b>
        ${lb?`<span class="lbs">${'★'.repeat(lb)}</span>`:''}<span class="pill">${own?`Lv.${lv}/${cap}`:'未所持'}</span><span class="pill">AP${costOf(c,'field')}</span></div>
      ${body}
      ${own?`<div class="cdbtn"><button data-op="grow" class="${cGrow?'on':''}" ${lv>=cap&&!cGrow?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-6 7 6M5 18l7-6 7 6"/></svg>育成${canLvUp(id)&&!cGrow?'<span class="bang">!</span>':''}</button>
        <button data-op="lb" ${canLB(id)?'':'disabled'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 5 1.5 12 8 19l6.5-7zM16 5l-6.5 7L16 19l6.5-7z"/></svg>限界突破${canLB(id)?'<span class="bang">!</span>':''}<small>余り${Math.max(0,spare(id))}枚</small></button></div>`
        :'<div class="cdno">まだ持っていません。ガチャで手に入ります。</div>'}
    </div>`;
  // 絵の切り出し: 顔(G_FACE)が左の枠のまん中あたりに来るように(12/06)
  const art=$('cSheetIn').querySelector('.cdart>img'), fit=()=>gFit(art,c,.5,.32);
  art.addEventListener('load',fit); if(art.complete&&art.naturalWidth) fit();
}
$('cTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cTab=b.dataset.id;sfx('click');renderCards()}});
$('cList').addEventListener('click',e=>{const b=e.target.closest('.ct');if(!b)return;cView=[...$('cList').children].map(x=>x.dataset.id);cOpen=b.dataset.id;sfx('click');renderSheet();$('cSheetIn').scrollTop=0});
$('cSort').onclick=()=>{cSort=(cSort+1)%C_SORTS.length;sfx('click');renderCards()};
$('artView').onclick=()=>$('artView').hidden=true;
$('cSheet').addEventListener('click',e=>{
  const b=e.target.closest('button[data-op]');if(!b||b.disabled)return; const id=cOpen, op=b.dataset.op;
  if(op==='grow'){cGrow=!cGrow;sfx('click');renderSheet();return}
  if(op==='full'){const c=C[id],img=$('artViewImg');img.dataset.art=id;img.src=artOf(c);$('artView').hidden=false;return}
  if(op==='close'){cOpen=null;renderSheet();if($('deck').classList.contains('on'))renderDeck(); if($('prep').classList.contains('on'))renderPrep()} if(op==='prev'||op==='next'){cGrow=false;const k=cView.indexOf(id),n=cView.length;cOpen=cView[(k+(op==='next'?1:n-1))%n];sfx('click');renderSheet()} if(op==='lv1')levelUp(id,1); if(op==='lv10')levelUp(id,10); if(op==='lb')limitBreak(id)});
$('toCards').onclick=()=>{cOpen=null;renderCards();show('cardsScr')};
$('cBack').onclick=$('cBack2').onclick=()=>{renderGacha();show('title')};

addEventListener('resize',()=>{const a=cOpen&&$('cSheetIn').querySelector('.cdart>img'); if(a)gFit(a,C[cOpen],.5,.32)});
