// ===== home.js: ホーム画面・画面の向き・ホーム画面に追加・スタート画面 =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== ホーム画面: キャラの立ち絵(images/characters/sprites/ の共通衣装) =====
const charaImg=mem=>`<img src="images/characters/sprites/${mem}/aurora.png" alt="${M[mem].full}">`;
// ホームのセリフ(すべてオリジナル)
const LINES={ // セリフはすべてオリジナル(性格は キャラ設定.md より)
  tsumugi:['……あ、えっと。ギター、持ってきました','雨の音って、ちょっと伴奏みたいですよね','ステージの上だと、不思議と声が出るんです'],
  mio:    ['お、来たね。隣、空いてるよ','今日はギターが入る余白、多めの曲にしよっか','無理しないこと。……って、私が言うのも変か'],
  hiyori: ['律先輩、今日もいますか!?','替え歌できた! ねえ聞いて聞いて!','紬ちゃん、行こ! 寄り道は帰りにね'],
  ritsu:  ['……練習、6時から。来るなら','一歩ずつでいい。同じ向きで踏むから','今日の床、いい音がする'],
  rena:   ['……ここから、風が冷たくなるの','雲、きょうはゆっくりだね〜','小夜ちゃん、髪……ちょっと変えた?'],
  sayo:   ['譜面と椅子の高さ、確認おっけーです♪','玲奈先輩、また忘れ物ですよ〜','えっ、ありがとうって……そ、そういうのいいですから!'],
};
let homeMem=center, lineIdx=0;
// 線のアイコン(色は文字色)
const ICO={
  back:'<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3"/>',
  menu:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>', close:'<path d="M6 6l12 12M18 6 6 18"/>',
  home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
  help:'<path d="M9 9a3 3 0 1 1 4.2 2.75c-.75.35-1.2.95-1.2 1.75v.8"/><circle cx="12" cy="17.6" r=".5" fill="currentColor"/>',
  medal:'<circle cx="12" cy="9" r="5.5"/><path d="m12 6 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2L8.8 8.3 11 8z"/><path d="M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5"/>',
  card:'<rect x="5" y="3" width="11" height="15" rx="2"/><path d="M9 21h8a2 2 0 0 0 2-2V7"/><path d="M8 7h5M8 10h5"/>',
  chart:'<path d="M4 20h16M7 17v-5M12 17V7M17 17v-8"/>',
  news:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 12h10M7 15h8"/>',
  gift:'<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>',
  cart:'<path d="M3 4h3l2.4 11h10l2-8H7"/><circle cx="10" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  note:'<path d="M9 18V5l11-2v12"/><ellipse cx="6" cy="18" rx="3" ry="2.4"/><ellipse cx="17" cy="15" rx="3" ry="2.4"/>',
  cards:'<rect x="3.5" y="6" width="9" height="13" rx="1.5" transform="rotate(-14 8 12.5)"/><rect x="10" y="4" width="10" height="14" rx="1.6" transform="rotate(10 15 11)"/><path d="m15 8.2.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L12.1 10.3l2-.3z"/>',
  bookopen:'<path d="M3 6c3-1.5 6-1.5 9 .5v13c-3-2-6-2-9-.5zM21 6c-3-1.5-6-1.5-9 .5v13c3-2 6-2 9-.5z"/>',
  team:'<circle cx="12" cy="7.5" r="2.6"/><circle cx="5.5" cy="9" r="2.2"/><circle cx="18.5" cy="9" r="2.2"/><path d="M7.5 19v-1.5a4.5 4.5 0 0 1 9 0V19zM2 19v-1a3.5 3.5 0 0 1 5-3.2M22 19v-1a3.5 3.5 0 0 0-5-3.2"/>',
  person:'<circle cx="12" cy="7.5" r="3.6"/><path d="M4.5 20.5v-.8a7.5 7.5 0 0 1 15 0v.8z"/><path d="m17.6 3.2.5 1 1.1.2-.8.8.2 1.1-1-.5-1 .5.2-1.1-.8-.8 1.1-.2z"/>',
  clip:'<rect x="5" y="4.5" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="4" rx="1"/><path d="M8.5 11h1M11.5 11h4M8.5 15h1M11.5 15h4"/>',
  helpc:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.65.3-1.1.85-1.1 1.6v.5"/><circle cx="12" cy="17" r=".5" fill="currentColor"/>',
  book:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 3v18M12 7h4M12 10h4"/>',
};
const icoSvg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg>`;
document.querySelectorAll('[data-ico]').forEach(el=>el.outerHTML=icoSvg(el.dataset.ico));
$('hSet').innerHTML=icoSvg('gear'); $('hHelp').innerHTML=icoSvg('help');
// プレイヤーLv: クリアした回数で上がる(3回ごとに+1)
const fanLv=()=>1+Math.floor((SAVE.stats.clear||0)/3);
// スタート画面とホームの絵(1/2): 部室・階段の踊り場・ピアノの部屋・屋上のベンチの4枚から日替わり。スタート画面はホームと別の絵にする
// wl: 左があいている絵(ホームの時計を左に出す)
const WALLS=[['beat-gate-title-clubroom-night',0],['beat-gate-title-night-landing',1],['beat-gate-title-night-piano',1],['beat-gate-title-night-rooftop',1]];
const wallDay=()=>{const d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate()};
const wallAt=k=>WALLS[k%WALLS.length];
const wallOf=()=>`images/title/${wallAt(wallDay())[0]}-landscape.png`; // すべて横画面なので横長の絵(12/05)
{ const [n,l]=wallAt(wallDay()+1), kv=$('kvImg'), w=`images/title/${n}-landscape.png`; if(!kv.src.endsWith(w)) kv.src=w; kv.classList.toggle('flip',!l); } // 左がうまっている絵(部室)は左右反転して、ロゴの下をあける
function renderHome(){
  const w=wallOf(); if(!$('wallImg').src.endsWith(w)) $('wallImg').src=w;
  $('title').classList.toggle('wl',!!wallAt(wallDay())[1]); // 左があいている絵では時計を左に(キャラの顔にかからないように)
  const pc=`images/chibi/cards/${cardOfMem(center)}.webp`; if(!$('pPic').querySelector(`img[src="${pc}"]`)) $('pPic').innerHTML=memChibi(center); // アイコン: センターのキャラ(デッキのカードの衣装)
  $('pName').textContent=SAVE.name||'マネージャー'; $('pLv').textContent=fanLv();
  $('hGems').textContent=SAVE.gems.toLocaleString(); $('hTk').textContent=SAVE.tickets.toLocaleString();
  const n=claimable(); $('mBadge').hidden=!n; $('mBadge').textContent=n; $('hDot').hidden=!n; // 受け取れるミッションの数
  $('bnSong').textContent=`次の曲：${STAGE.name}`;
  tickClock();
}
// 大きな時計(時・分を縦に、下に日付と曜日)
const WD=['SUN','MON','TUE','WED','THU','FRI','SAT'];
function tickClock(){const d=new Date(),z=n=>String(n).padStart(2,'0');
  $('clkH').textContent=z(d.getHours()); $('clkM').textContent=z(d.getMinutes());
  $('clkD').textContent=`${z(d.getMonth()+1)}/${z(d.getDate())} ${WD[d.getDay()]}`+(d.getDay()===5?' ・GATE OPEN':'');}
setInterval(()=>{if($('title').classList.contains('on'))tickClock()},10000);
// メニューの開け閉め(☰ ⇔ ✕)
const setHMenu=on=>{$('hMenu').hidden=!on; $('hMenuBtn').querySelector('svg').outerHTML=icoSvg(on?'close':'menu'); $('hMenuBtn').setAttribute('aria-label',on?'メニューを閉じる':'メニュー'); $('hMenuTx').textContent=on?'とじる':'メニュー'};
$('hLive').onclick=()=>{setHMenu(false);$('toDeck').click()}; // 右下のライブボタン = メニューのライブと同じ
$('hMenuBtn').onclick=()=>setHMenu($('hMenu').hidden);
$('hHome').onclick=()=>setHMenu(false);
$('hBack').onclick=()=>{if(!$('hMenu').hidden){setHMenu(false);return} show('start')};
$('hMenu').addEventListener('click',e=>{if(e.target.id==='hMenu')setHMenu(false)});
$('hSet').onclick=$('hSet2').onclick=()=>openMenu('set');
$('hHelp').onclick=$('hHelp2').onclick=()=>openMenu('how');
$('gemBtn').onclick=()=>$('toGacha').click();
$('toDeckH').onclick=()=>openDeck('home');
$('profBtn').onclick=()=>{const v=prompt('名前（10文字まで）',SAVE.name||'マネージャー'); if(v==null)return;
  const t=v.trim().slice(0,10); if(t){SAVE.name=t;saveGame();renderHome()}};
// ほかの画面からホームに戻ったときも数字を更新
const _show=show; show=id=>{_show(id); if(id==='title'){renderHome();checkLogin()} else setHMenu(false)};
// ===== 画面の向き: ライブは横、それ以外は縦 =====
// Androidの全画面では向きを固定する。固定できない端末(iPhoneなど)では、縦向きのときにライブ画面を回して横画面にし、
// ライブ以外を横向きで開いたら「縦向きにしてください」を出す。PC(マウス)では何もしない
const PHONE=matchMedia('(pointer:coarse)').matches;
function applyOrient(){
  const de=document.documentElement, liveOn=$('live').classList.contains('on'), portrait=innerHeight>=innerWidth;
  // iPhoneのホーム画面アプリ: ページの高さが画面より短く出ることがあるので、画面そのものの大きさを使う
  //   → 試したが、iPhone側がページを描ける範囲そのものが短く、広げると下が切れるだけだった(12/05)。広げるのはやめ、余りは地の色(syncEdge)で目立たなくする
  let W=innerWidth, H=innerHeight;
  // 下に描けない帯があるとき(ページが画面より短い)は、帯がホームバーをよけてくれるので、ページの下の余白(--sab)はいらない
  const scrLong=Math.max(screen.width,screen.height), scrShort=Math.min(screen.width,screen.height);
  de.classList.toggle('shortvp',navigator.standalone===true&&(portrait?innerHeight<scrLong-8:innerHeight<scrShort-8));
  de.classList.toggle('fullh',H>innerHeight); de.style.setProperty('--appH',H+'px');
  de.style.setProperty('--vw',W+'px'); de.style.setProperty('--vh',H+'px');
  // すべての画面を横画面にする(12/05): 縦向きのスマホでは全体を回す(rotlive)。land = いま横画面として出している
  const rot=PHONE&&portrait, was=de.classList.contains('rotlive');
  de.classList.toggle('rotlive',rot); de.classList.toggle('land',rot||!portrait);
  // web版(ブラウザ)は画面の大きさがばらばらなので、アプリ版の基準(横812×高さ375)に合わせて画面全体を拡大・縮小する(12/06)
  //   z = 基準に対する倍率。ライブ画面は自分で大きさを合わせているので対象外
  const LW=rot?H:W, LH=rot?W:H; let z=1;
  if(de.classList.contains('inbrowser')){z=Math.min(LH/375,LW/812); if(z>.97&&z<1.08)z=1; z=Math.max(.7,z)}
  // 12/28 タブレット: ホーム画面のアプリ版でも、画面がずっと大きいとき(1.08倍以上)は拡大する(しないとiPadで全部が小さく、すき間だらけだった)。
  //   スマホのアプリ版はほぼ基準どおり(1倍)なので今までと同じ
  else{const zz=Math.min(LH/375,LW/812); if(zz>=1.08) z=zz}
  // 縦に長い横画面(iPadなど 4:3〜16:10)。スマホ(約2.1:1)より縦に余るので、CSSで並べ方を変える(html.tall)
  de.classList.toggle('tall',LW/LH<1.75);
  de.classList.toggle('zm',z!==1); de.style.setProperty('--z',z);
  de.style.setProperty('--lh',LH/z+'px'); // 横画面として出しているときの高さ(CSSで大きさを合わせる。拡大中は基準の大きさで)
  $('rotOv').hidden=true;
  if(rot!==was&&S&&S.running){layoutHand();resize()}
}
const lockOri=o=>{try{if(PHONE&&document.fullscreenElement&&screen.orientation&&screen.orientation.lock)screen.orientation.lock(o).catch(()=>{})}catch(_){}};
// iPhoneのSafariは画面の上下のバーの裏まで画面を広げないので、そこにページの地の色が見えて帯になる。
// 下の帯 = ページの地の色を「いま出ている画面のいちばん下の色」に、上の帯 = theme-color を「いちばん上の色」にそろえて目立たなくする
function edgeColor(y,bottom){
  for(let e=document.elementFromPoint(innerWidth/2,y);e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){
    if(e.getBoundingClientRect().width<innerWidth*.9) continue; // ボタンではなく横いっぱいの帯の色を見る
    const cs=getComputedStyle(e), b=cs.backgroundColor;
    if(b&&b!=='transparent'&&!/,\s*0\)$/.test(b)) return b.replace(/^rgba\(([^,]+,[^,]+,[^,]+),[^)]*\)/,'rgb($1)');
    const g=cs.backgroundImage.match(/linear-gradient\(.*\)/); // グラデーションなら、端の色
    if(g){const all=g[0].match(/rgba?\([^)]*\)/g); if(all) return all[bottom?all.length-1:0]}
  }
  return '';
}
function syncEdge(){
  const bc=edgeColor(innerHeight-1,true), tc=edgeColor(1,false);
  document.documentElement.style.backgroundColor=bc; document.body.style.backgroundColor=bc;
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content=tc||'#0b0620';
}
const _show2=show; show=id=>{_show2(id); lockOri('landscape'); applyOrient(); setTimeout(syncEdge,30)};
addEventListener('resize',()=>setTimeout(syncEdge,30));
addEventListener('resize',applyOrient); addEventListener('orientationchange',()=>setTimeout(applyOrient,200));
// 確認用: アドレスの最後に ?dbg を付けて開くか、スタート画面の右下の版の表示を3回タップすると、画面の大きさや余白の値を小さく表示する
//   (ホーム画面のアイコンから開いたときは ?dbg を付けられないので、タップで切り替える。もう一度3回タップで消える)
$('verTxt').addEventListener('click',e=>{e.stopPropagation(); const n=(+e.currentTarget.dataset.n||0)+1; e.currentTarget.dataset.n=n;
  clearTimeout(e.currentTarget._t); e.currentTarget._t=setTimeout(()=>e.currentTarget.dataset.n=0,1200);
  if(n>=3){store.set('sl_dbg',!store.get('sl_dbg',false)); location.reload()}});
if(/[?&]dbg/.test(location.search)||store.get('sl_dbg',false)){
  const pr=document.createElement('div'); pr.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  const box=document.createElement('div'); box.style.cssText='position:fixed;left:8px;top:45%;z-index:99999;background:#000c;color:#0f0;font:12px/1.5 monospace;padding:8px;border-radius:6px;pointer-events:none;white-space:pre';
  document.body.append(pr,box);
  const upd=()=>{const cs=getComputedStyle(pr), vv=window.visualViewport, sc=document.querySelector('.screen.on');
    box.textContent=[$("verTxt").textContent,
      `mode: ${['standalone','fullscreen','minimal-ui','browser'].find(m=>matchMedia(`(display-mode: ${m})`).matches)} / navigator.standalone=${navigator.standalone}`,
      `inbrowser: ${document.documentElement.classList.contains('inbrowser')}`,
      `inner ${innerWidth}x${innerHeight} / screen ${screen.width}x${screen.height}`,
      `visualViewport ${vv?Math.round(vv.width)+'x'+Math.round(vv.height)+' top '+Math.round(vv.offsetTop):'-'}`,
      `html ${document.documentElement.clientHeight} / screen要素 ${sc?Math.round(sc.getBoundingClientRect().height):'-'}`,
      `safe-area 上${cs.paddingTop} 下${cs.paddingBottom} 左${cs.paddingLeft} 右${cs.paddingRight}`,
      `地の色 ${document.documentElement.style.backgroundColor||'-'} / theme ${document.querySelector('meta[name="theme-color"]').content}`].join('\n')};
  upd(); setInterval(upd,1000);
}
applyOrient(); setTimeout(syncEdge,30); // ホームに戻るたびに日付をチェック(日をまたいで遊んでいた場合)
// ===== アプリとして遊ぶ(ホーム画面に追加) =====
const IS_APP=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone===true;
let instEvt=null; // Android Chrome の「アプリとして追加」
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e;showInst()});
const showInst=()=>{$('instBtn').hidden=IS_APP||!(PHONE||instEvt)};
const promptInstall=()=>{if(!instEvt){openMenu('inst');return}instEvt.prompt();instEvt.userChoice.finally(()=>{instEvt=null;showInst();$('menuOv').hidden=true})};
$('instBtn').onclick=e=>{e.stopPropagation();instEvt?promptInstall():openMenu('inst')};
showInst();
// ===== オフライン(12/26) =====
// https のとき(公開した所)だけ sw.js を使い、ゲームの全部(約57MB)をスマホに保存する。進み具合はスタート画面の下に出す。
// PCの localhost では使わない(作っている途中の変更がすぐ見えるように)。前に入れた物があれば外す
const SW_LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&!/[?&]sw\b/.test(location.search); // PCで試すときは ?sw を付ける
if('serviceWorker' in navigator&&isSecureContext){
  if(SW_LOCAL) navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister())).catch(()=>{});
  else{
    const offTxt=$('offTxt');
    navigator.serviceWorker.addEventListener('message',e=>{const d=e.data; if(!d||d.type!=='offline'||!d.total) return;
      offTxt.hidden=false;
      offTxt.textContent=d.ok?'✓ オフラインで遊べます':d.idle===false||d.done+d.fail<d.total?`オフライン用に保存中… ${Math.floor(d.done/d.total*100)}%`
        :'保存できなかったファイルがあります(電波のよい所で開き直してください)';
      offTxt.className=d.ok?'ok':'';
    });
    navigator.serviceWorker.addEventListener('controllerchange',()=>{const c=navigator.serviceWorker.controller; c&&c.postMessage('fill')}); // 新しい版に入れかわったら、その版で保存し直す
    navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{
      r.active&&r.active.postMessage('fill');
      if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(()=>{}); // 消されにくくする
    }).catch(()=>{});
  }
}
// ブラウザの邪魔な動き(長押しメニュー・2本指の拡大・ダブルタップ拡大・ライブ中のスクロール)を止める
addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,select'))e.preventDefault()});
for(const t of ['gesturestart','gesturechange']) document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.target.closest('#live'))e.preventDefault()},{passive:false});
// ===== スタート画面 =====
// どこをタップしてもスタート(右上のメニューは除く)。最初のタップで音の準備もする
let started=false;
// スタート画面からホームへ(スタート画面が出ているときだけ。遅れて呼ばれても他の画面を邪魔しない)
const goHome=()=>{if($('start').classList.contains('on'))show('title');started=false};
$('start').addEventListener('click',e=>{
  if(started||e.target.closest('#menuBtn,#instBtn,#verTxt')) return; started=true;
  if(PHONE&&document.documentElement.requestFullscreen&&!document.fullscreenElement) document.documentElement.requestFullscreen().then(()=>lockOri('landscape')).catch(()=>{});
  initAudio(); ac.resume(); play({type:'fanfare'},ac.currentTime);
  $('start').animate([{opacity:1,filter:'brightness(1)'},{opacity:0,filter:'brightness(2.2)'}],{duration:RM?1:450,easing:'ease-in'})
    .onfinish=goHome;
  setTimeout(goHome,600); // アニメが止まっている(画面が裏にある)ときの保険
});
// メニュー: 設定 / 遊び方 / クレジット / データを消す
const MENU={
  top:()=>`<div class="mh"><h2>MENU</h2><button class="mx" data-m="close" aria-label="閉じる">✕</button></div>
    <button class="mi" data-m="set">⚙ 設定</button>
    <button class="mi" data-m="how">🎵 遊び方</button>
    <button class="mi" data-m="inst">📲 ホーム画面に追加</button>
    <button class="mi" data-m="credit">✦ クレジット</button>
    <button class="mi danger" data-m="reset">🗑 データを消す</button>`,
  set:()=>`<div class="mh"><h2>設定</h2><button class="mx" data-m="close" aria-label="閉じる">✕</button></div>
    <div class="pg">
      <label class="row">BGM <input type="range" id="mBgm" min="0" max="1" step="0.1" value="${OPT.bgm}"><b id="mBgmV">${Math.round(OPT.bgm*100)}%</b></label>
      <label class="row">効果音 <input type="range" id="mSe" min="0" max="1" step="0.1" value="${OPT.se}"><b id="mSeV">${Math.round(OPT.se*100)}%</b></label>
      <label class="row">ライブの背景 <select id="mBg">${bgOpts()}</select></label>
      <label class="row">ノーツの速さ <select id="mSpeed">${[['2','ゆっくり'],['1.5','ふつう'],['1.15','はやい'],['0.9','とてもはやい']].map(([v,n])=>`<option value="${v}" ${+v===OPT.speed?'selected':''}>${n}</option>`).join('')}</select></label>
      <label class="row">タップで振動 <input type="checkbox" id="mVib" ${OPT.vib?'checked':''}></label>
      <p class="small" style="margin:0">タイミング調整はライブ前の「プレイ設定」にあります</p>
    </div><button class="back" data-m="top">もどる</button>`,
  how:()=>`<div class="mh"><h2>遊び方</h2><button class="mx" data-m="close" aria-label="閉じる">✕</button></div>
    <div class="pg">
      <div>・ノーツが判定の輪に重なったら、画面の<b>左半分／右半分</b>をタップ。手札より上ならどこでもOK</div>
      <div>・<b>ひし形</b>はフリック: 触れて、どの方向でもいいので払う</div>
      <div>・<b>白いふちと帯</b>は長押し: 帯の終わりまで押し続ける</div>
      <div>・ノーツを叩くとAPがたまる。APを使って<b>手札のカード</b>を出すとスコアや回復</div>
      <div>・<b>メンタル</b>は時間とともに減り、0になるとライブ失敗</div>
      <div>・センターは1曲に1回だけ<b>スペシャル</b>が使える</div>
      <div>・ライブは横画面、それ以外は縦画面で遊びます</div>
    </div><button class="back" data-m="top">もどる</button>`,
  inst:()=>`<div class="mh"><h2>ホーム画面に追加</h2><button class="mx" data-m="close" aria-label="閉じる">✕</button></div>
    <div class="pg">
      <div>ホーム画面に追加すると、アドレスバーのない<b>全画面のアプリ</b>として起動できます。画面が広くなり、誤操作も減ります。</div>
      ${IS_APP?'<div><b>✓ いまはアプリとして起動しています</b></div>':''}
      ${instEvt?'<button class="dz" data-m="instGo" style="background:var(--pink)">アプリとして追加する</button>':''}
      <div><b>iPhone（Safari）</b><br>下の共有ボタン（□に↑）→「ホーム画面に追加」→「追加」</div>
      <div><b>Android（Chrome）</b><br>右上の︙ →「ホーム画面に追加」または「アプリをインストール」</div>
      <div class="small">追加したら、ホーム画面の BEAT GATE のアイコンから起動してください。セーブはブラウザで遊んだときと別になることがあります。</div>
    </div><button class="back" data-m="top">もどる</button>`,
  credit:()=>`<div class="mh"><h2>CREDIT</h2><button class="mx" data-m="close" aria-label="閉じる">✕</button></div>
    <div class="pg"><div><b>BEAT GATE</b><br>金曜の夜、芸楽部はログインする</div>
      <div>楽曲「六つの歩幅（仮）」</div><div>キャラクター・イラスト・ロゴ：BEAT GATE Project</div>
      <div class="small">ver 0.1.0</div></div><button class="back" data-m="top">もどる</button>`,
  reset:()=>`<div class="mh"><h2>データを消す</h2><button class="mx" data-m="close" aria-label="閉じる">✕</button></div>
    <div class="pg"><div>カード・レベル・ジェム・ミッション・ハイスコア・設定がすべて消え、最初からになります。<b>元には戻せません。</b></div></div>
    <button class="dz" data-m="resetGo">すべて消す</button><button class="back" data-m="top">やめる</button>`,
};
const openMenu=pg=>{if(pg==='how'){$('menuOv').hidden=true;openHow();return} $('menuPanel').innerHTML=MENU[pg](); $('menuOv').hidden=false;
  if(pg==='set'){
    $('mSe').oninput=e=>{OPT.se=+e.target.value;saveOpt();renderOpt();$('mSeV').textContent=Math.round(OPT.se*100)+'%';if(seBus)seBus.gain.value=OPT.se};
    $('mBgm').oninput=e=>{OPT.bgm=+e.target.value;saveOpt();$('mBgmV').textContent=Math.round(OPT.bgm*100)+'%';syncMenuBgm()};
    $('mSe').onchange=()=>{initAudio();play({type:'hitP'},ac.currentTime)};
    $('mSpeed').onchange=e=>{OPT.speed=+e.target.value;saveOpt();renderOpt()};
    $('mBg').onchange=e=>{OPT.bg=e.target.value;saveOpt();renderOpt()};
    $('mVib').onchange=e=>{OPT.vib=e.target.checked;saveOpt();renderOpt()};
  }};
$('menuBtn').onclick=e=>{e.stopPropagation();openMenu('top')};
$('menuOv').addEventListener('click',e=>{
  if(e.target.id==='menuOv'){$('menuOv').hidden=true;return}
  const b=e.target.closest('[data-m]'); if(!b) return; const m=b.dataset.m;
  if(m==='close'){$('menuOv').hidden=true;return}
  if(m==='instGo'){promptInstall();return}
  if(m==='resetGo'){ // ゲームのデータ(sl_で始まるもの)だけを消して読み直す
    try{Object.keys(localStorage).filter(k=>k.startsWith('sl_')).forEach(k=>localStorage.removeItem(k))}catch(_){}
    location.reload(); return;
  }
  openMenu(m);
});
// ボタンを押したときの小さな音(ライブ中の手札は除く)
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled||b.closest('#hand')||b.closest('#live .field')) return;
  initAudio(); if(ac.state==='suspended'&&!(S&&S.paused)) ac.resume(); play({type:'click'},ac.currentTime);
});
renderHome();

// ===== 遊び方(ページ式・スクショつき 12/06) =====
// img: images/howto/ の絵。mk: 絵の上の番号 [番号, 横%, 縦%]。items: [番号(なければ0), 文]
const HOW=[
  {t:'ゲームの流れ',img:'flow',mk:[[1,71,49],[2,85,92]],items:[
    [1,'ホームの<b>「ライブ」</b>から曲を選びます。曲ごとにセンター（主役）が決まっています'],
    [2,'<b>「決定」</b>でライブ準備へ。デッキを選んで<b>「ライブスタート」</b>'],
    [0,'ライブでは、ノーツを叩きながらカードを置いてスコアをかせぎます'],
    [0,'クリアでもらえる<b>ジェム</b>でガチャ、<b>チケット</b>でカードを育てます']],
    tip:'次のページから、ライブの遊び方です'},
  {t:'ノーツを叩く',img:'notes',mk:[[1,45,57],[2,32,43],[3,82,37]],items:[
    [1,'ノーツが<b>判定の輪</b>に重なったら、画面の<b>左半分／右半分</b>をタップ。手札より上なら、どこを叩いてもOK'],
    [2,'<b>丸</b>のノーツ＝タップ'],
    [3,'<b>ひし形</b>のノーツ＝フリック。触れて、どの方向でもいいので払います'],
    [0,'PERFECT → GREAT → GOOD。<b>10コンボごとにスコア+2%</b>（最大+20%）。ミスするとコンボが切れて、メンタルも減ります']]},
  {t:'長押しノーツ',img:'hold',mk:[[1,16,26],[2,92,26]],items:[
    [1,'<b>白いふちの丸</b>が来たら押して…'],
    [2,'<b>帯の終わり</b>まで押し続けます。早く離すと終わりがミスに'],
    [0,'始まりをミスすると、終わりもミスになります']],
    tip:'ノーツの速さはメニューの「設定」、タイミング調整はライブ準備の「ライブ設定」で変えられます'},
  {t:'カードをフィールドに置く',img:'field',mk:[[1,5,82],[2,52,82],[3,19,82]],items:[
    [1,'<b>AP</b>は時間とノーツでたまります（最大10）'],
    [2,'<b>カード</b>を押すと、左上の数字のAPを使って置けます'],
    [3,'<b>フィールド</b>（2枠）のカードは、ノーツを<b>たたくたび</b>にスコアを足します'],
    [0,'置いたカードは<b>だんだん疲れて</b>効果が下がります。外して休ませると戻るので、ときどき入れかえましょう（空きがなければ先に置いた方と入れかわり）']]},
  {t:'メンタル・ボルテージ・スペシャル',img:'status',mk:[[1,5,25],[2,5,54],[3,93,85]],items:[
    [1,'<b>メンタル</b>は時間とミスで減り、<b>0になるとライブ失敗</b>。玲奈のカードなどで回復'],
    [2,'<b>ボルテージ</b>をためるとLvが上がり、スコアの倍率がアップ'],
    [3,'<b>スペシャル</b>はセンターの大技。<b>1曲に1回</b>、好きなときに押せます'],
    [0,'上のバーはスコアとランク（B・A・S）の目盛りです']]},
  {t:'デッキ編成',img:'deck',mk:[[1,39,18],[2,35,37],[3,9,56]],items:[
    [1,'デッキは<b>5つ</b>まで作っておけます'],
    [2,'カードは<b>6枚</b>。<b>同じキャラは1枚まで</b>です。カードを押すと入れかえ'],
    [3,'<b>おすすめ編成</b>で、その曲に合うカードを自動で選びます'],
    [0,'右の総合力が高いほど、スコアが出やすくなります']]},
  {t:'ガチャと育成',img:'gacha',mk:[[1,54,86],[2,84,86],[3,10,91]],items:[
    [1,`<b>1回引く</b>：ジェム${G_COST1}`],
    [2,`<b>10回引く</b>：ジェム${G_COST10.toLocaleString()}`],
    [3,'<b>カード一覧</b>でカードを押すと詳細。「育成」でチケットを使ってレベルアップ、「限界突破」は同じカードが2枚以上で'],
    [0,'ジェムとチケットは、ライブのクリア・ミッション・ログインボーナスでもらえます']]},
];
let howP=0;
function renderHow(dx){
  const p=HOW[howP];
  $('howNo').textContent=`${howP+1} / ${HOW.length}`;
  $('howBody').innerHTML=`<div class="hwi"><img src="images/howto/${p.img}.webp" alt="${p.t}の画面">${p.mk.map(([n,x,y])=>`<span class="hring" style="left:${x}%;top:${y}%"></span><span class="mk${x<10?' r':''}" style="left:${x}%;top:${y}%">${n}</span>`).join('')}</div>
    <div class="hwt"><h3>${p.t}</h3>${p.items.map(([n,t])=>`<div class="it ${n?'':'pl'}"><i>${n||'・'}</i><span>${t}</span></div>`).join('')}${p.tip?`<div class="tip">💡 ${p.tip}</div>`:''}</div>`;
  if(dx&&!RM){const b=$('howBody'); b.style.setProperty('--dx',dx>0?'18px':'-18px'); b.classList.remove('pgIn'); void b.offsetWidth; b.classList.add('pgIn')}
  $('howDots').innerHTML=HOW.map((_,i)=>`<button data-i="${i}" class="${i===howP?'on':''}" aria-label="${i+1}ページ"></button>`).join('');
  $('howPrev').disabled=howP===0;
  $('howNext').textContent=howP===HOW.length-1?'とじる':'次へ ›';
}
const howGo=i=>{if(i<0)return; if(i>=HOW.length){$('howOv').hidden=true;return} const d=i-howP; howP=i; renderHow(d)};
function openHow(){howP=0; renderHow(); $('howOv').hidden=false; HOW.forEach(p=>{new Image().src=`images/howto/${p.img}.webp`})}
$('howPrev').onclick=()=>howGo(howP-1);
$('howNext').onclick=()=>howGo(howP+1);
$('howX').onclick=()=>$('howOv').hidden=true;
$('howOv').addEventListener('click',e=>{if(e.target.id==='howOv'){$('howOv').hidden=true;return} const b=e.target.closest('#howDots button'); if(b) howGo(+b.dataset.i)});
// 左右にスワイプしてもページ送り
{let sx=null; const b=$('howBody');
  b.addEventListener('pointerdown',e=>{sx=e.clientX});
  b.addEventListener('pointerup',e=>{if(sx==null)return; const d=e.clientX-sx; sx=null; if(Math.abs(d)>50) howGo(howP+(d<0?1:-1))});}
addEventListener('keydown',e=>{if($('howOv').hidden)return; if(e.key==='ArrowRight')howGo(howP+1); else if(e.key==='ArrowLeft')howGo(howP-1); else if(e.key==='Escape')$('howOv').hidden=true});

// 開発モード(12/06): スタート画面の右下の版の表示を1秒長押しで ON/OFF(オートタップ・バランス・テスト用ボタンが出る)。3回タップは画面サイズ表示(上)
{let lt=0; const v=$('verTxt');
  v.addEventListener('pointerdown',()=>{clearTimeout(lt); lt=setTimeout(()=>{
    DEV=!DEV; try{DEV?localStorage.setItem('sl_dev','1'):localStorage.removeItem('sl_dev')}catch(_){}
    document.documentElement.classList.toggle('dev',DEV); const o=v.dataset.o||(v.dataset.o=v.textContent);
    v.textContent=DEV?'開発モード ON':'開発モード OFF'; v.dataset.n=-9; setTimeout(()=>{v.textContent=o;v.dataset.n=0},1500)},1000)});
  for(const t of ['pointerup','pointerleave','pointercancel']) v.addEventListener(t,()=>clearTimeout(lt));
  v.addEventListener('contextmenu',e=>e.preventDefault())}

// ===== メニューBGM「Morning Menu」: ライブ・結果画面以外でループ再生 / ガチャ画面は「Level Up!」/ ガチャの結果が出ている間は「Luminous Draw」(12/22) =====
if(OPT.bgm==null) OPT.bgm=.5;
const MBGM=new Audio('music/morning-menu.mp3'); MBGM.loop=true; MBGM.preload='auto';
const GBGM=new Audio('music/level-up.mp3'); GBGM.loop=true; GBGM.preload='auto';
const DBGM=new Audio('music/luminous-draw.mp3'); DBGM.loop=true; DBGM.preload='auto';
let mbgmLive=false, gbgmOn=false, dbgmOn=false;
// ===== ライブ準備のBGM = その曲のサビをループ(12/28) =====
// 曲を選んでライブ準備に来たら、メニューのBGMを止めて、その曲の最初のサビ(FEVERS[0])の頭から曲の最後までをくり返す(12/29: 終わりは曲の最後まで流す)。
//   音源の曲: mp3 を読んで(オフラインでも保存した物から)、サビの所だけを切れ目なくループ(AudioBuffer の loopStart/loopEnd)
//   音源のない曲: 伴奏(buildSong の events)のサビの所を、先に少しずつ予約してくり返す
//   ライブ準備から「デッキ編成」に行ってもそのまま流す。曲選び・ホームなどに戻ったら止めて、メニューのBGMに戻す
//   読んだ曲は1曲分だけ覚えておく(スマホのメモリを使いすぎないように)
let pvId=null, pvNode=null, pvGain=null, pvTimer=0, pvTok=0, pvVol=-1, pvBuf=null, pvBufSrc='', prepFlow=false;
function pvStop(fade=.35){
  pvTok++; clearInterval(pvTimer); pvTimer=0; pvId=null;
  const n=pvNode, g=pvGain; pvNode=null; pvGain=null;
  if(g&&ac){ const t=ac.currentTime; try{g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value,t); g.gain.linearRampToValueAtTime(0,t+fade)}catch(e){}
    setTimeout(()=>{try{n&&n.stop()}catch(e){} try{g.disconnect()}catch(e){}},fade*1000+80) }
}
// 曲の最後の無音を切った終わりの位置(ループの切れ目で長く黙らないように)
function pvEnd(bf){ if(bf._end) return bf._end; let e=0; const th=.003;
  for(let c=0;c<bf.numberOfChannels;c++){ const d=bf.getChannelData(c); for(let i=d.length-1;i>e;i-=64) if(Math.abs(d[i])>th){e=i;break} }
  return bf._end=Math.min(bf.duration,e/bf.sampleRate+.15) }
async function pvStart(){
  if(typeof STAGE==='undefined'||!STAGE||pvId===STAGE.id) return;
  pvStop(); const tok=pvTok, st=STAGE; pvId=st.id;
  initAudio(); try{ if(ac.state!=='running') await ac.resume() }catch(e){}
  if(tok!==pvTok) return;
  if(ac.state!=='running'){ pvId=null; return } // まだタップしていない(次のタップでまた試す)
  const a=(FEVERS[0]||[0])[0], b=SONG_LEN, L=b-a;
  const g=ac.createGain(); g.gain.value=0; pvGain=g; pvVol=OPT.bgm;
  const fadeIn=()=>{const t=ac.currentTime; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(Math.min(1,OPT.bgm),t+.8)};
  if(st.audio){
    g.connect(ac.destination);
    if(pvBufSrc!==st.audio){
      pvBuf=null; pvBufSrc='';
      try{ const ab=await (await fetch(st.audio)).arrayBuffer(); const bf=await new Promise((res,rej)=>ac.decodeAudioData(ab,res,rej)); pvBuf=bf; pvBufSrc=st.audio }
      catch(e){ if(tok===pvTok) pvStop(0); return }
    }
    if(tok!==pvTok) return;
    const s=ac.createBufferSource(); s.buffer=pvBuf; s.loop=true; s.loopStart=a; s.loopEnd=pvEnd(pvBuf);
    s.connect(g); s.start(ac.currentTime+.05,a); pvNode=s; fadeIn();
  }else{
    g.connect(master);
    const evs=buildSong().events.filter(e=>e.t>=a&&e.t<b).sort((p,q)=>p.t-q.t);
    if(!evs.length||L<=0){ pvStop(0); return }
    const t0=ac.currentTime+.15; let k=0, i=0;
    const pump=()=>{ const until=ac.currentTime+.6; // 0.6秒先まで予約
      for(;;){ if(i>=evs.length){i=0;k++} const at=t0+k*L+evs[i].t-a; if(at>until) break; if(at>=ac.currentTime-.02) play(evs[i],at,g); i++ } };
    pump(); pvTimer=setInterval(pump,200); fadeIn();
  }
}
// メニューのBGMの音量(12/29): iPhone は <audio> の volume を変えられないので、WebAudio の音量(GainNode)を通して下げる
function bgmVol(a){ const v=Math.min(1,Math.max(0,OPT.bgm));
  if(typeof ac!=='undefined'&&ac&&!a._g){ try{ const s=ac.createMediaElementSource(a); a._g=ac.createGain(); s.connect(a._g); a._g.connect(ac.destination) }catch(e){} }
  if(a._g){ a._g.gain.value=v; a.volume=1 } else a.volume=v }
function syncMenuBgm(){
  const live=$('live').classList.contains('on')||$('result').classList.contains('on');
  const gacha=$('gacha').classList.contains('on'), draw=gacha&&!$('gResOv').hidden;
  const all=[MBGM,GBGM,DBGM];
  for(const a of all) bgmVol(a);
  if($('prep').classList.contains('on')) prepFlow=true;
  else if(!$('deck').classList.contains('on')) prepFlow=false; // デッキ編成はライブ準備から来たときだけ続ける
  const prev=prepFlow&&!live;
  if(!prev&&pvId) pvStop();
  if(live){ mbgmLive=true; for(const a of all) if(!a.paused) a.pause(); return }
  if(prev){ for(const a of all) if(!a.paused) a.pause();
    if(document.hidden||OPT.bgm<=0){ if(pvId) pvStop(.1); return }
    if(pvGain&&pvVol!==OPT.bgm){ pvVol=OPT.bgm; const gg=pvGain.gain, t=ac.currentTime; gg.cancelScheduledValues(t); gg.setValueAtTime(gg.value,t); gg.setTargetAtTime(Math.min(1,OPT.bgm),t,.05) } // 設定で音量を変えたとき
    pvStart(); return }
  if(mbgmLive){ mbgmLive=false; try{MBGM.currentTime=0}catch(e){} } // ライブのあとは頭から
  if(gacha&&!gbgmOn){ try{GBGM.currentTime=0}catch(e){} } // ガチャ画面に来るたびに頭から
  if(draw&&!dbgmOn){ try{DBGM.currentTime=0}catch(e){} }  // 引くたびに頭から
  gbgmOn=gacha; dbgmOn=draw;
  const cur=draw?DBGM:gacha?GBGM:MBGM;
  for(const a of all) if(a!==cur&&!a.paused) a.pause();
  if(document.hidden||OPT.bgm<=0){ if(!cur.paused) cur.pause(); return }
  initAudio(); bgmVol(cur); if(ac.state==='suspended') ac.resume().catch(()=>{}); // WebAudioを通すので、止まっていたら動かす(タップのときに呼ばれる)
  if(cur.paused) cur.play().catch(()=>{});
}
// ガチャの結果が出た・閉じたときにも切りかえる
new MutationObserver(()=>syncMenuBgm()).observe($('gResOv'),{attributes:true,attributeFilter:['hidden']});
const _show3=show; show=id=>{_show3(id); syncMenuBgm()};
document.addEventListener('visibilitychange',syncMenuBgm);
// ブラウザは最初のタップまで音を出せないので、タップのたびに確認する
addEventListener('pointerdown',syncMenuBgm,true); addEventListener('click',syncMenuBgm,true);
