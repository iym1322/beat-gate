// ===== deck.js: プレイ設定・編成画面・カードの絵・曲を選ぶ画面 =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== プレイ設定(端末に保存) =====
// speed=ノーツが降ってくる秒数 / offset=判定タイミングのずらし(ms) / se=効果音の音量 / vib=振動
const OPT = Object.assign({speed:1.5, offset:0, se:.8, vib:true, bg:'auto', diff:'normal'}, store.get('sl_opt',{})); OPT.mode=GAME_MODE;
// ライブの背景(images/backgrounds/live-<名前>.webp)。auto = 曲ごとのおすすめ
const LIVE_BGS=[['auto','曲のおすすめ'],['night-stage','夜のステージ'],['school-festival','学園祭の中庭'],['sunset-rooftop','夕方の屋上']];
const liveBgOf=()=>OPT.bg&&OPT.bg!=='auto'?OPT.bg:(STAGE.bg||'night-stage');
const bgOpts=()=>LIVE_BGS.map(([v,n])=>`<option value="${v}" ${v===OPT.bg?'selected':''}>${n}</option>`).join('');
const saveOpt = () => store.set('sl_opt', OPT);
function renderOpt(){
  $('optBg').value=OPT.bg||'auto'; $('optSpeed').value=String(OPT.speed); $('optOffset').value=OPT.offset; $('optSe').value=OPT.se; $('optBgm').value=OPT.bgm??.5; $('optVib').checked=OPT.vib;
  $('optOffsetV').textContent=(OPT.offset>0?'+':'')+OPT.offset+'ms'; $('optSeV').textContent=Math.round(OPT.se*100)+'%'; $('optBgmV').textContent=Math.round((OPT.bgm??.5)*100)+'%';
}
$('optSpeed').onchange=e=>{OPT.speed=+e.target.value;saveOpt()};
$('optOffset').oninput=e=>{OPT.offset=+e.target.value;saveOpt();renderOpt()};
$('optSe').oninput=e=>{OPT.se=+e.target.value;saveOpt();renderOpt();if(seBus)seBus.gain.value=OPT.se};
$('optBgm').oninput=e=>{OPT.bgm=+e.target.value;saveOpt();renderOpt();syncMenuBgm()}; // 準備画面で流れているサビの音量もすぐ変わる
$('optSe').onchange=()=>{initAudio();play({type:'hitP'},ac.currentTime)}; // 音量を変えたら試しに鳴らす
$('optVib').onchange=e=>{OPT.vib=e.target.checked;saveOpt()};
$('optBg').innerHTML=bgOpts();
$('optBg').onchange=e=>{OPT.bg=e.target.value;saveOpt()};
renderOpt();
const buzz=ms=>{if(OPT.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches; // 動きを減らす設定なら画面のフラッシュを控える
const anim=(el,kf,o)=>{if(el.animate)try{el.animate(kf,o)}catch(e){}};
let show = id => {document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id))};

const showBest = () => {}; // ハイスコアはステージ選択画面に表示
showBest();

// ===== 編成画面 =====
const cardHTML = (c, extra='') => `<div class="cost">${c.cost}</div>
  <div class="nm"><b class="rar ${c.r}">${c.r}</b>${c.name}</div>
  <div class="mem"><i class="dot" style="background:${M[c.mem].color}"></i>${M[c.mem].name}</div>
  <div class="stats">${STATS.map(([k,n,col])=>`<span style="color:${col}">${n[0]}${stOf(c.id)[k]}</span>`).join('')}<span class="lv">Lv${lvOf(c.id)}${lbOf(c.id)?' '+'★'.repeat(lbOf(c.id)):''}</span></div>
  <div class="ef"><b class="tag a">A</b>${fxText(c.fx)}</div>
  ${c.p?`<div class="ef"><b class="tag ${c.p.on==='hold'?'h':'p'}">P</b>${pText(c.p)}</div>`:''}${extra}`;
const RORD = {SR:0,UR:1}; // 表示順
const TRAIT = {tsumugi:'スコア', mio:'万能', hiyori:'倍率', ritsu:'ボルテージ', rena:'メンタル', sayo:'手札'};
// ===== カードの絵 =====
// イラストは横長(約3:2。例 1680×1080)で1枚まるごと描き、カードとして出すときは「顔の位置」を中心に切り抜く
// 使うのは承認済みの絵だけ: images/cards/<キャラID>/approved/ に置いた画像
//   ファイル名は「<キャラID>-<カード番号1〜6>-なんでも.webp」(例: tsumugi-1-city.webp → 紬の1枚目、tsumugi-4-black-….webp → 4枚目)
//   前の名前(ur / sr・unit / spring)も読める
//   candidates/ (候補)の絵は使わない。承認済みがないカードはキャラの立ち絵を出す
// 顔の位置: CARD_FOCUS に [横%, 縦%] で書く(左上が0,0 / 右下が100,100)。書かなければ [50,35]
const CARD_FOCUS={
  // 横の値は「顔(gacha.js の G_FACE)が縦長カードのまん中に来る位置」から計算した(12/06)。縦は上の余白の見え方
  // 1枚目
  tsumugi_ur:[45,16], mio_ur:[50,19], hiyori_ur:[50,21], ritsu_ur:[79,22], rena_ur:[41,28], sayo_ur:[41,28],
  // 2枚目(ペアの絵): そのカードのキャラの顔に合わせる
  tsumugi_sr:[29,22], mio_sr:[83,16], hiyori_sr:[21,18], ritsu_sr:[22,18], rena_sr:[19,24], sayo_sr:[21,24],
  // 3枚目(春の絵)
  tsumugi_3:[41,20], mio_3:[52,12], hiyori_3:[41,14], ritsu_3:[52,22], rena_3:[59,28], sayo_3:[45,18],
  // 4枚目(黒のステージ衣装)
  tsumugi_4:[15,16], mio_4:[45,12], hiyori_4:[59,18], ritsu_4:[7,26], rena_4:[17,22], sayo_4:[67,24],
  // 5枚目(イースター・喫茶店など)
  tsumugi_5:[62,20], mio_5:[47,20], hiyori_5:[59,30], ritsu_5:[45,20], rena_5:[92,28], sayo_5:[45,20],
};
const MEM_ART=mem=>`images/characters/sprites/${mem}/aurora.png`;
const ART_FOUND={}; // 承認済みの絵のパス(カードID → パス)
// 承認済みの絵を探す: ①一覧ファイル images/cards/approved.json (tools/update_card_list.py で作る)
//   ②PCのサーバーならフォルダの中身も直接見る(承認フォルダに置くだけで反映される)
const setArt=(id,src)=>{if(!C[id]||ART_FOUND[id]===src)return;ART_FOUND[id]=src;
  document.querySelectorAll(`img[data-art="${id}"]`).forEach(e=>{e.src=e.dataset.th?thumbOf(src):src;e.style.objectPosition=focusOf(C[id])})};
// 小さいカード用の小さい版(tools/make_thumbs.py で作る): approved/xxx.webp → thumb/xxx.webp
const thumbOf=src=>src.replace('/approved/','/thumb/').replace(/\.[^./]+$/,'.webp');
// 絵が読めなかったとき: 小さい版 → 元の絵 → 制服の立ち絵 の順に試す
const artErr=img=>{const c=C[img.dataset.art]; if(!c){img.onerror=null;return}
  if(img.src.includes('/thumb/')&&ART_FOUND[c.id]){img.src=ART_FOUND[c.id];return}
  img.onerror=null; img.src=`images/characters/sprites/${c.mem}/uniform.png`};
// 名前の2つめの言葉でカードを決める: ur→1枚目 / sr・unit(ペアの絵)→2枚目 / spring→3枚目 / 3〜6→その番号
const ART_SLOT={'1':'ur','2':'sr',ur:'ur',sr:'sr',unit:'sr',spring:'3'};
const artIdOf=(mem,file)=>{const m=file.toLowerCase().match(new RegExp(`^${mem}[-_](sr|ur|unit|spring|[1-6])(?:[-_.])`));return m?`${mem}_${ART_SLOT[m[1]]||m[1]}`:null};
(async()=>{
  try{const j=await fetch('images/cards/approved.json',{cache:'no-store'}).then(r=>r.ok?r.json():{});for(const [id,src] of Object.entries(j))setArt(id,src)}catch(_){}
  for(const m of MEMBERS){try{
    const r=await fetch(`images/cards/${m.id}/approved/`,{cache:'no-store'}); if(!r.ok) continue;
    const files=[...(await r.text()).matchAll(/href="([^"?\/]+\.(?:png|jpe?g|webp))"/gi)].map(x=>decodeURIComponent(x[1])).sort();
    const seen={}; for(const f of files){const id=artIdOf(m.id,f); if(id&&!seen[id]){seen[id]=1;setArt(id,`images/cards/${m.id}/approved/${f}`)}}
  }catch(_){}}
})();
const artOf=c=>ART_FOUND[c.id]||MEM_ART(c.mem);
const focusOf=c=>{const f=ART_FOUND[c.id]?(CARD_FOCUS[c.id]||[50,35]):[50,12];return `${f[0]}% ${f[1]}%`};
// 切り抜いたカードの絵(<img>)。小さいカードは小さい版、詳細(zoomable)は元の絵。読めなかったら立ち絵にする
const artImg=(c,cls='')=>{const sm=!cls.includes('zoomable'), th=sm&&ART_FOUND[c.id];
  return `<img class="${cls}" data-art="${c.id}"${sm?' data-th="1"':''} src="${th?thumbOf(ART_FOUND[c.id]):artOf(c)}" style="object-position:${focusOf(c)}" alt="" decoding="async" onerror="artErr(this)">`};
const spText = mem => fxText(SPECIAL[mem].fx);
const fieldWords=t=>t.replace('次のスキルのコスト','次に置くカードのコスト');
// A の説明文: 増える量は「毎秒」、倍率やコスト-は「ずっと」
const RATE_KEYS=['volt','mental','apGain'];
const pc=v=>Math.round(v*HIT_PER*100); // 「毎秒ノーツ○回分」→ たたいたノーツのスコア+○%
// スコアの効果: ノーツをたたくたびに入る(12/16)
const hitText=f=>{const o=[];
  if(f.notes) o.push(`+${pc(f.notes)}%`+(f.moodHi!=null?`（ムード${f.moodHi}以上なら×${f.moodHiX}）`:'')+(f.moodLo!=null?`（ムード${f.moodLo}以下なら×${f.moodLoX}）`:'')+(f.feverX?`（FEVER中は×${f.feverX}）`:''));
  if(f.notesPerVlv) o.push(`ボルテージLv1につき+${pc(f.notesPerVlv)}%`);
  if(f.notesPerMental) o.push(`メンタル${f.notesPerMental}で+${pc(f.notesMax)}%（メンタルが多いほど上がる）`);
  return o.length?'たたいたノーツのスコア '+o.join('・'):''};
const fieldFxText=f=>{const r={}, o=[]; for(const k of RATE_KEYS) if(f[k]!=null) r[k]=f[k];
  const ht=hitText(f); if(ht) o.push(ht);
  const rt=fxText(r); if(rt) o.push('毎秒 '+rt);
  if(f.liveBuff) o.push(`スキルのスコアが毎秒+${+(f.liveBuff*100).toFixed(2)}%ずつ上がる（最大+${Math.round((f.liveBuffMax??1)*100)}%・外しても残る）`);
  if(f.secBuff) o.push(`スキルのスコア×${f.secBuff}`);
  if(f.buffCost) o.push(`次に置くカードのコスト-${f.buffCost}`);
  if(f.echo) o.push(`フィールドのもう1枚の効果を+${Math.round(f.echo*100)}%`);
  if(f.selfCharge) o.push(`この効果が毎秒+${Math.round(f.selfCharge*100)}%ずつ育つ（最大+${Math.round(f.selfMax*100)}%・外すと元に戻る）`);
  return o.join(' / ')};
const fxTextM=(c,md)=>md==='field'?fieldFxText(fxOf(c,md)):fxText(fxOf(c,md));
const pTextM=(p,md)=>md==='field'?pText(p).replace('手札にある間: ',''):pText(p);
const subText=c=>{const sb=modeOf(c,'field').sub; if(!sb) return '';
  if(sb.on==='with') return `${M[sb.mem].name}と一緒にいる間: ${fieldFxText(sb.fx)}`;
  return fieldWords(`${sb.on==='set'?'置いたとき':'外したとき'}: ${fxText(sb.fx)}`)+(c.id==='tsumugi_4'?'（育った分も乗る）':'')};
function renderDeck(){
  const md=OPT.mode;
  $('dkTabs').innerHTML=DECKS.map((d,k)=>`<button class="${k===DECK_SEL?'on':''}" data-dk="${k}">デッキ${k+1}</button>`).join('');
  $('pool').innerHTML=`<div class="d6">${deck6v.map((id,k)=>{const c=C[id];
    return `<button class="ct r-${c.r}" data-k="${k}" style="--c:${M[c.mem].color}" aria-label="${c.name}">${artImg(c)}<span class="cst">${Math.ceil(costOf(c,md))}</span><span class="rbg">${c.r}</span><span class="lvb">Lv.${lvOf(id)}</span>${k===0?'':''}</button>`}).join('')}</div>`;
  // 総合力(ボーカル+ダンス+ビジュアル) と それぞれの合計、APコストの平均
  const dt=deckStats(deck6v), tot=dt.vo+dt.da+dt.vi, costs=deck6v.map(id=>Math.ceil(costOf(C[id],md)));
  $('dStat').innerHTML=`<div class="tot"><span>総合力</span><b>${tot.toLocaleString()}</b></div>
    ${STATS.map(([k,n])=>`<div class="sr s-${k}"><span>${n}</span><b>${dt[k].toLocaleString()}</b></div>`).join('')}
    <div class="ap"><span>コスト(AP)平均</span><b>${(costs.reduce((a,b)=>a+b,0)/costs.length).toFixed(1)}</b></div>`;
  $('dChL').innerHTML=deck6v.map((id,k)=>`<button class="dcc" data-k="${k}" style="--c:${M[C[id].mem].color}" aria-label="${M[C[id].mem].name}">${chibiImg(C[id].mem,id)}</button>`).join('');
  $('deckNote').textContent='カードを押すと入れかえ';
  $('dkUndo').disabled=!deckAtOpen||deckAtOpen.join()===deck6v.join();
}
// ===== ライブ準備(12/06 編成画面と分けた) =====
// センターなどに出すちびキャラ: デッキに入っているそのキャラのカードの衣装。いなければ持っている中でいちばんレアなカード(12/16)
const cardOfMem=mem=>deck6v.find(x=>C[x].mem===mem)||CARDS.filter(c=>c.mem===mem&&owns(c.id)).sort((a,b)=>RORD[b.r]-RORD[a.r])[0]?.id;
const memChibi=mem=>{const id=cardOfMem(mem);
  return id?`<img src="images/chibi/cards/${id}.webp" alt="" onerror="this.onerror=()=>this.remove();this.src='images/chibi/${mem}.webp'">`:`<img src="images/chibi/${mem}.webp" alt="" onerror="this.remove()">`};
// 曲・センター・スペシャルと、デッキ6枚(押すと編成へ)・ポイント・コストを見て、ライブ開始
function renderPrep(){
  const md=OPT.mode, m=M[center], st=STAGE, best=bestOf(st), rk=rankOfScore(st,best);
  $('pGems').textContent=SAVE.gems.toLocaleString();
  // 曲の帯: ジャケットをぼかして背景に、★・曲名・センターとスペシャル・難易度
  $('pBan').innerHTML=`<div class="pbg">${jkImg(st)}</div><span class="plv">${starsOf(st.lv)}</span><span class="pnm">${st.name}</span><i class="peq" aria-hidden="true"></i>
    <span class="pcen"><i style="--c:${m.color}">${memChibi(center)}</i><span><small>センター</small>${m.name}<em>SP ${SPECIAL[center].name}</em></span></span>
    <span class="pdsel" role="group" aria-label="難易度">${DIFF_IDS.map(k=>`<button data-df="${k}" class="${k===diffId()?'on':''}" style="--dc:${DIFFS[k].col}">${DIFFS[k].name}</button>`).join('')}</span>`;
  $('pTabs').innerHTML=DECKS.map((d,k)=>`<button class="${k===DECK_SEL?'on':''}" data-dk="${k}">デッキ<b>${k+1}</b></button>`).join('');
  $('p6').innerHTML=deck6v.map((id,k)=>{const c=C[id], ce=c.mem===center;
    return `<button class="ct r-${c.r}${ce?' cen':''}" data-k="${k}" style="--c:${M[c.mem].color}" aria-label="${c.name}">${ce?'<span class="crib">♛センター</span>':''}${artImg(c)}<span class="rbg">${c.r}</span><span class="cst">${Math.ceil(costOf(c,md))}</span><span class="lvb">Lv.${lvOf(id)}</span></button>`}).join('');
  const dt=deckStats(deck6v), dt2=Object.fromEntries(Object.entries(dt).map(([k,v])=>[k,v*2]));
  $('pTot').innerHTML=`<span class="lb">総合力</span><span class="tv">${LAUREL}<b>${(dt.vo+dt.da+dt.vi).toLocaleString()}</b>${LAUREL}</span>
    <span class="ps">${STATS.map(([k,n,col])=>`<span><i style="background:${col}"></i>${n}<b>${dt[k].toLocaleString()}</b></span>`).join('')}</span>`;
  // ランクのゲージ: C〜S の目安とハイスコア
  const top=rankOf(st)[0]*1.25, pct=v=>Math.min(100,v/top*100);
  $('pGauge').innerHTML=`<div class="gbar"><i style="width:${pct(best)}%"></i>${[['C',0],['B',rankOf(st)[2]],['A',rankOf(st)[1]],['S',rankOf(st)[0]]].map(([r,v])=>`<span class="mk" style="left:${v?pct(v):3}%">${r}</span>`).join('')}</div>
    <div class="glg"><span><i></i>ハイスコア ${best?best.toLocaleString():'まだなし'}${rk?`（${rk}）`:''}</span><span class="gsm">S ${rankOf(st)[0].toLocaleString()}・A ${rankOf(st)[1].toLocaleString()}・B ${rankOf(st)[2].toLocaleString()}</span></div>`;
  $('modeHelp').textContent=MODE_HELP;
  $('spInfo').innerHTML=`<div class="small">この曲のセンター</div><b style="color:${m.color}">${m.name}</b>（${TRAIT[center]}）<br>
    <b class="tag sp">SP</b><b>${SPECIAL[center].name}</b>: ${spText(center)}<div class="small">いつでも使えるが、1曲に1回だけ</div>`;
  $('stInfo').innerHTML=`<b>${st.name}</b>　${'★'.repeat(st.lv)}<br>難易度: <b style="color:${curDiff().col}">${curDiff().name}</b><br>${stageMods(st)}<br>メンタル減少: 毎秒${drainOf(st)}（セクションで変わる）<br>スコアの決まり方: ${calcText(st)}${DEV?`<br>デッキ合計: ${STATS.map(([k,n,col])=>`<span style="color:${col}">${n} ${dt[k]}</span>`).join(' ')}<br>→ ノーツ1回分のスコア <b>${noteBaseOf(dt2,0).toFixed(1)}〜${noteBaseOf(dt2,100).toFixed(1)}</b>（ムード0〜100、ボルテージLvでさらに増える）<br><span class="small">カードのスコアは「ノーツ○回分」。ムードが低いほどボーカル、高いほどダンスが効きます</span>`:''}`;
}
// ===== 曲を選ぶ =====
// 一覧には遊べる曲と、まだ遊べない曲(近日追加・名前は伏せる)を並べる。真ん中に来た曲が選ばれる
// ジャケット: STAGE.jacket があればそれ、なければライブの背景
let stSel=null;
const SONG_LIST=()=>[...VISIBLE, ...STAGES.filter(st=>st.hidden)];
const jacketOf=st=>st.jacket||`images/backgrounds/live-${st.bg||'night-stage'}.webp`;
// 曲ごとのジャケット(images/jackets/<曲ID>.webp)。まだない曲はステージの背景で代わりに
const JK_MISS=new Set(); // ジャケットがなかった曲(何度も読みに行かない)
const jkImg=st=>JK_MISS.has(st.id)?`<img src="${jacketOf(st)}" alt="">`:`<img src="images/jackets/${st.id}.webp" alt="" onerror="JK_MISS.add('${st.id}');this.onerror=null;this.src='${jacketOf(st)}'">`;
const starsOf=lv=>`<span class="on">${'★'.repeat(lv)}</span><span class="off">${'☆'.repeat(5-lv)}</span>`;
const LAUREL='<svg class="lr" viewBox="0 0 12 28" fill="currentColor"><path d="M10 27C3 23 1 15 4 6" fill="none" stroke="currentColor" stroke-width="1.3"/><ellipse cx="3" cy="8" rx="1.6" ry="3" transform="rotate(-25 3 8)"/><ellipse cx="2.2" cy="14" rx="1.6" ry="3" transform="rotate(-10 2.2 14)"/><ellipse cx="3" cy="20" rx="1.6" ry="3" transform="rotate(15 3 20)"/><ellipse cx="6" cy="25" rx="1.5" ry="2.8" transform="rotate(45 6 25)"/></svg>';
const bestOf=st=>store.get(bestKey(st),0);
const rankOfScore=(st,sc)=>!sc?'':sc>=rankOf(st)[0]?'S':sc>=rankOf(st)[1]?'A':sc>=rankOf(st)[2]?'B':'C';
function renderStages(){
  const list=SONG_LIST();
  if(!stSel||!list.some(x=>x.id===stSel)) stSel=STAGE.hidden?VISIBLE[0].id:STAGE.id;
  $('stGems').textContent=SAVE.gems.toLocaleString();
  $('stList').innerHTML=list.map(st=>{const lock=!!st.hidden;
    return `<button class="wi ${lock?'lock':''}" data-id="${st.id}">
      <span class="th">${lock?'':jkImg(st)}</span>
      <span class="nm">${lock?'？？？':st.name}</span>
      <span class="st">${starsOf(st.lv)}</span></button>`}).join('');
  renderStageSel();
  requestAnimationFrame(()=>{padWheel(); const el=$('stList').querySelector(`[data-id="${stSel}"]`); if(el) el.scrollIntoView({block:'center'}); curveWheel()});
}
function renderStageSel(){
  const st=STAGES.find(x=>x.id===stSel), lock=!!st.hidden, best=bestOf(st), rk=rankOfScore(st,best), m=M[st.center];
  $('stList').querySelectorAll('.wi').forEach(b=>b.classList.toggle('sel',b.dataset.id===stSel));
  $('stJk').innerHTML=`<div class="jk ${lock?'lock':''}">${jkImg(st)}${lock?'<div class="lk">🔒</div>':''}</div>
    <div class="jtab">
      <span class="k">ハイスコア<small style="color:${curDiff().col}">${curDiff().name}</small></span><span class="v num">${!lock&&best?best.toLocaleString():'—'}</span>
      <span class="k">ベストランク</span><span class="v">${rk?`<span class="rkS rk-${rk}">${LAUREL}<b>${rk}</b>${LAUREL}</span>`:'<span class="dim">—</span>'}</span>
      <span class="k">センター</span><span class="v">${lock?'？？？':`<span class="cen"><i style="--c:${m.color}">${memChibi(st.center)}</i>${m.full}</span>`}</span>
    </div>`;
  $('stGo').disabled=lock; $('stInfoBtn').disabled=lock;
}
// 一番上と一番下の曲も真ん中まで来られるように、上下に余白を足す
const padWheel=()=>{const w=$('stList'),h=(w.querySelector('.wi:not(.sel)')||{offsetHeight:68}).offsetHeight;const p=Math.max(0,w.clientHeight/2-h/2-6)+'px';w.style.paddingTop=p;w.style.paddingBottom=p};
addEventListener('resize',()=>{if($('stages').classList.contains('on')){padWheel();curveWheel()}});
// 一覧を弧の形にする(真ん中からの距離で右へずらして小さく)
function curveWheel(){
  const w=$('stList'), mid=w.scrollTop+w.clientHeight/2;
  let best=null,bd=1e9;
  for(const el of w.children){const c=el.offsetTop+el.offsetHeight/2, k=(c-mid)/62;
    el.style.setProperty('--k',k.toFixed(2)); el.style.setProperty('--ka',Math.abs(k).toFixed(2));
    if(Math.abs(c-mid)<bd){bd=Math.abs(c-mid);best=el}}
  if(best&&best.dataset.id!==stSel){stSel=best.dataset.id;renderStageSel();sfx('click')}
}
$('stList').addEventListener('scroll',()=>requestAnimationFrame(curveWheel),{passive:true});
$('stList').addEventListener('click',e=>{const b=e.target.closest('.wi');if(!b)return;
  if(b.dataset.id===stSel){$('stGo').click();return} b.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})});
$('stGo').onclick=()=>{const st=STAGES.find(x=>x.id===stSel); if(!st||st.hidden) return;
  setStage(st.id);store.set('sl_stage',STAGE.id);openPrep()};
// 編成画面: ホームから来たときはデッキを組むだけ(曲の情報・ライブ開始なし、もどる→ホーム)。曲を選んで来たときはライブの前の確認
let deckFrom='live';
let deckAtOpen=null; // 「元に戻す」用: 編成画面を開いたときのデッキ
function openDeck(from){deckFrom=from; $('swap').hidden=true; deckAtOpen=[...deck6v]; renderDeck(); show('deck')} // from: 'home' か 'prep'
function openPrep(){ $('dInfo').hidden=true; renderPrep(); show('prep')}
// 曲の詳細(ムードの変化・セクションの効果など)
$('stInfoBtn').onclick=()=>{const st=STAGES.find(x=>x.id===stSel); if(!st||st.hidden) return;
  $('stSheetIn').innerHTML=`<h3>${st.name}</h3>
    <div class="small">${'★'.repeat(st.lv)}　センター ${M[st.center].name}</div>
    <div class="mod" style="color:var(--gold)">${stageMods(st)}</div>
    <div class="small">基礎スコア: ${calcText(st)}　／　ランク S ${rankOf(st)[0].toLocaleString()}・A ${rankOf(st)[1].toLocaleString()}・B ${rankOf(st)[2].toLocaleString()}</div>
    <div class="small">ムードの変化（点線はセクションの区切り）</div>${moodSVG(st)}
    <dl class="parts">${st.parts.map((p,i)=>`<dt>${i+1}. ${p.name}</dt><dd>${modText(diffMods(p.mods))||'効果なし'}</dd>`).join('')}</dl>
    <button class="close" id="stShClose">とじる</button>`;
  $('stSheet').hidden=false; $('stShClose').onclick=()=>$('stSheet').hidden=true};
$('stSheet').addEventListener('click',e=>{if(e.target.id==='stSheet')$('stSheet').hidden=true});
$('toDeck').onclick=()=>{$('stSheet').hidden=true;renderStages();show('stages')};
$('stBack').onclick=()=>{renderGacha();show('title')};
$('stGemPlus').onclick=()=>$('toGacha').click();
// 上下の矢印: 1曲ずつ動かす
const stStep=d=>{const l=[...$('stList').children],i=l.findIndex(b=>b.dataset.id===stSel),b=l[Math.max(0,Math.min(l.length-1,i+d))]; if(b) b.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})};
$('stUp').onclick=()=>stStep(-1); $('stDn').onclick=()=>stStep(1);
$('toStages2').onclick=()=>{renderStages();show('stages')};
$('back1').onclick=()=>{if(deckFrom==='home'){show('title');return} openPrep()};
$('pBack').onclick=()=>{renderStages();show('stages')};
$('pEdit').onclick=()=>openDeck('prep');
// 難易度を切り替える: メンタルの減り・セクション効果・ランクの基準・ハイスコアが切り替わる
$('pBan').addEventListener('click',e=>{const b=e.target.closest('[data-df]'); if(!b||b.dataset.df===diffId()) return;
  OPT.diff=b.dataset.df; saveOpt(); setStage(STAGE.id); sfx('click'); renderPrep()});
$('p6').addEventListener('click',e=>{if(e.target.closest('.ct'))openDeck('prep')});
$('pTabs').addEventListener('click',e=>{const b=e.target.closest('[data-dk]');if(!b)return;selectDeck(+b.dataset.dk);sfx('click');renderPrep()});
document.querySelectorAll('#prep .pta').forEach(b=>b.onclick=()=>{selectDeck((DECK_SEL+(+b.dataset.d)+DECK_N)%DECK_N);sfx('click');renderPrep()});
$('toDeck2').onclick=()=>openDeck('prep');
// 下のちびキャラを押すと、ぴょんと跳ねる
for(const w of ['dChL','dChR']) $(w).addEventListener('click',e=>{const b=e.target.closest('.dcc'); if(!b) return; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop')});
$('dInfoBtn').onclick=()=>{$('dInfo').hidden=false};
$('dInfoClose').onclick=()=>{$('dInfo').hidden=true};
$('dInfo').addEventListener('click',e=>{if(e.target.id==='dInfo')$('dInfo').hidden=true});
// ===== 入れかえ画面(12/06): 左=今のカード→選んだカード と 総合力などの前→後、右=カードの一覧、決定で入れかえ =====
let swSlot=0, swPick=null, swSort=0;
const SW_SORTS=[['レアリティ',(a,b)=>RORD[b.r]-RORD[a.r]||MEM_IDX[a.mem]-MEM_IDX[b.mem]],['総合力',(a,b)=>stSum(b.id)-stSum(a.id)],['レベル',(a,b)=>lvOf(b.id)-lvOf(a.id)||RORD[b.r]-RORD[a.r]],['キャラ',(a,b)=>MEM_IDX[a.mem]-MEM_IDX[b.mem]||RORD[b.r]-RORD[a.r]]];
const stSum=id=>{const t=stOf(id);return t.vo+t.da+t.vi};
// 同じキャラは1枚まで: デッキに入っていないカードで、そのキャラが別の枠にいるときは選べない(その枠の番号を返す。選べるなら-1)
const swDup=id=>{if(deck6v.includes(id))return -1; const k=deck6v.findIndex(x=>C[x].mem===C[id].mem); return k===swSlot?-1:k};
const swDeckAfter=()=>{const d=[...deck6v]; if(swPick&&swPick!==d[swSlot]){const b=d.indexOf(swPick); if(b>=0) d[b]=d[swSlot]; d[swSlot]=swPick} return d};
function openSwap(k){swSlot=k; swPick=deck6v[k]; renderSwap(); $('swap').hidden=false; $('swG').scrollTop=0}
function renderSwap(){
  const md=OPT.mode, cur=C[deck6v[swSlot]], nx=C[swPick], a=deckStats(deck6v), b=deckStats(swDeckAfter());
  const ta=a.vo+a.da+a.vi, tb=b.vo+b.da+b.vi;
  const cmp=(x,y)=>`<span class="bf">${x.toLocaleString()}</span><i class="ar">▶</i><span class="af ${y>x?'up':y<x?'dn':''}">${y.toLocaleString()}</span>`;
  const big=c=>`<div class="swc ct r-${c.r}" style="--c:${M[c.mem].color}">${artImg(c)}<span class="rbg">${c.r}</span><span class="cst">${Math.ceil(costOf(c,md))}</span><span class="lvb">Lv.${lvOf(c.id)}</span></div>`;
  $('swL').innerHTML=`<div class="swcards">${big(cur)}<i class="ar">▶</i>${big(nx)}</div>
    <div class="swt"><span class="k">総合力</span>${cmp(ta,tb)}</div>
    ${STATS.map(([k,n])=>`<div class="sws s-${k}"><span class="k">${n}</span>${cmp(a[k],b[k])}</div>`).join('')}
    <div class="swsk"><b>${nx.name}</b>${[fxTextM(nx,'field'),pOf(nx.id,'field')&&pTextM(pOf(nx.id,'field'),'field')].filter(Boolean).join(' / ')}</div>`;
  $('swSort').textContent='並び: '+SW_SORTS[swSort][0];
  const sm=cur.mem, list=[...CARDS].sort((x,y)=>(owns(y.id)-owns(x.id))||((y.mem===sm)-(x.mem===sm))||SW_SORTS[swSort][1](x,y));
  $('swG').innerHTML=list.map(c=>{const k=deck6v.indexOf(c.id), own=owns(c.id), dup=swDup(c.id);
    return `<button class="ct r-${c.r}${own?'':' no'}${dup>=0?' dup':''}${c.id===swPick?' pick':''}" data-id="${c.id}" style="--c:${M[c.mem].color}" aria-label="${c.name}">${artImg(c)}<span class="rbg">${c.r}</span>
      ${own?`<span class="lvb">Lv.${lvOf(c.id)}</span>`:'<span class="nob">未所持</span>'}${k>=0?`<span class="inb">${k===swSlot?'この枠':k+1+'枚目'}</span>`:''}${c.id===swPick?'<span class="selb">選択中</span>':''}${own&&dup>=0?`<span class="dupb">${dup+1}枚目と<br>同じキャラ</span>`:''}</button>`}).join('');
  $('swOk').disabled=!swPick||swPick===deck6v[swSlot];
}
$('pool').addEventListener('click',e=>{const b=e.target.closest('.ct');if(!b)return;sfx('click');openSwap(+b.dataset.k)});
$('swG').addEventListener('click',e=>{const b=e.target.closest('.ct');if(!b||!owns(b.dataset.id))return; if(swDup(b.dataset.id)>=0){sfx('miss');return}swPick=b.dataset.id;sfx('click');renderSwap()});
$('swSort').onclick=()=>{swSort=(swSort+1)%SW_SORTS.length;sfx('click');renderSwap()};
$('swBack').onclick=()=>{$('swap').hidden=true};
$('swOk').onclick=()=>{deck6v=swDeckAfter(); saveDeck6(); sfx('click'); $('swap').hidden=true; renderDeck()};
$('swInfo').onclick=()=>{cView=CARDS.map(c=>c.id); cOpen=swPick; renderSheet()};
// デッキ1〜5の切りかえ・おすすめ編成・元に戻す
$('dkTabs').addEventListener('click',e=>{const b=e.target.closest('[data-dk]');if(!b)return;selectDeck(+b.dataset.dk);deckAtOpen=[...deck6v];sfx('click');renderDeck()});
// おすすめ: 持っているカードから、この曲で効くポイント(倍率つき。一番低いポイントで決まる曲は3つの合計)が高い6枚
$('dkAuto').onclick=()=>{const w=STAGE.calc==='min'?{vo:1,da:1,vi:1}:STAGE.calc, sc=id=>{const t=stOf(id);return STATS.reduce((s,[k])=>s+t[k]*(w[k]||0),0)};
  // 同じキャラは1枚までなので、キャラごとにいちばん良いカードを選ぶ(並びは今の枠のキャラの順のまま)
  const best=m=>CARDS.map(c=>c.id).filter(x=>owns(x)&&C[x].mem===m).sort((x,y)=>sc(y)-sc(x))[0];
  const d=deck6v.map(id=>best(C[id].mem)||id); deck6v=deck6Ok(d)?d:repairDeck(d); saveDeck6(); sfx('click'); renderDeck()};
$('dkUndo').onclick=()=>{if(!deckAtOpen)return; deck6v=[...deckAtOpen]; saveDeck6(); sfx('click'); renderDeck()};

