// ===== キャラ紹介(12/28): 左=メンバー / 中=立ち絵(衣装を切り替え) / 右=プロフィール =====
// 文は キャラ設定.md より。採寸と裏設定は載せない
const PROFILE={
  tsumugi:{pair:'mio',  unit:'アコースティックギターとベース', h:158,
    intro:'入学式の夜、迷い込んだ電脳世界で澪の演奏を見て一目ぼれ。また聴きたくて部室に通っている。',
    trait:'人に話しかけたり、すぐに返事をしたりするのが苦手。ギターは小さい頃からの友達のような存在。とっさに自分が動く必要があるときには腹が据わる。',
    like:'雨の日、クリームパン、誰もいない屋上', dislike:'急に名前を呼ばれること、電話で用件を伝えること',
    skill:'一度聴いた短い旋律をギターで拾える'},
  mio:{pair:'tsumugi', unit:'アコースティックギターとベース', h:165,
    intro:'紬のギターをまた聴きたいし、いつか一緒に弾きたい。紬が隣で聴く日は、ギターが入る余白のある曲を選ぶ。',
    trait:'面倒見のいいお姉さんタイプ。紬が部室に来ると、さりげなく隣の椅子を空ける。自分の気持ちを真っすぐ聞かれると、冗談が増える。',
    like:'深煎りのコーヒー、閉店間際の楽器屋、誰かと並んで歩く帰り道', dislike:'体調を崩したときに人を頼ること',
    skill:'裁縫。衣装の留め具や楽器のストラップを手早く直せる'},
  hiyori:{pair:'ritsu', unit:'歌とダンス', h:155,
    intro:'自分で曲を選んで歌える場所を探して、紬を誘って見学へ。踊る律がふっと笑った瞬間に一目ぼれした。',
    trait:'気になる人には自分から近づく。勢いで言ったことを帰り道で思い返して恥ずかしくなる。紬が返事に詰まると、答えやすい話題を出せる。',
    like:'カラオケ、いちごのお菓子、寄り道', dislike:'苦い飲み物、メッセージの返事を待つ時間',
    skill:'聴いた曲の歌い回しを覚えるのが早い。替え歌を即興で作れる'},
  ritsu:{pair:'hiyori', unit:'歌とダンス', h:171,
    intro:'日和の押しの強さに少し驚きつつ、また来ると言われたら練習時間を教える。踊りながらでも歌声がぶれない。',
    trait:'口数は少なめで、後輩の面倒見がいい。教えるときは相手と同じ向きで一歩ずつ踏む。提出期限を勘違いすることもある。',
    like:'朝の体育館、炭酸水、床を踏んだときの音が気持ちいいスニーカー', dislike:'英単語の小テスト',
    skill:'振りを覚えるのが早い。難しい振りを初心者が踊れる形に組み直せる'},
  rena:{pair:'sayo', unit:'ボーカルとピアノ', h:151,
    intro:'入学前から小夜と音楽を合わせてきた。歌で出したい響きは、本人の中ではっきりしている。',
    trait:'ゆるふわでマイペースな不思議ちゃん。会話が先に進んだ頃にぽつりと返事をする。譜面に「ここから風が冷たくなる」と書く感覚派。',
    like:'雲を眺めること、はちみつトースト、空いている温室', dislike:'せかされて支度すること、ドアが勢いよく閉まる音',
    skill:'チャイムや鳥の声の節回しを鼻歌で拾い、曲の出だしにできる'},
  sayo:{pair:'rena', unit:'ボーカルとピアノ', h:158,
    intro:'昔から玲奈の面倒を見ていて、周りから「先輩どっちだっけ」といじられる。',
    trait:'可愛い見せ方が分かっているぶりっこ系。根はまじめで、練習時間や提出物をきっちり管理する。舞台に上がる前には譜面と椅子の高さを確認する。',
    like:'リボン、可愛い文房具、硬めのプリン', dislike:'寝坊、準備していたことを面と向かって感謝されること',
    skill:'人の忘れ物によく気づく。玲奈の旋律に、その場でピアノ伴奏をつけられる'},
};
let chMem='tsumugi', chLine=0; // 立ち絵は制服で固定(12/28)
function renderCharas(){
  const m=M[chMem], p=PROFILE[chMem], pr=M[p.pair];
  const scr=$('charScr'); scr.style.setProperty('--c',m.color);
  $('chRail').innerHTML=MEMBERS.map(x=>`<button class="mb${x.id===chMem?' sel':''}" data-m="${x.id}" style="--c:${x.color}"><i><img src="images/chibi/${x.id}.webp" alt="" onerror="this.onerror=null;this.src='images/characters/sprites/${x.id}/uniform.png'"></i>${x.name}</button>`).join('');
  const img=$('chArt'); img.alt=`${m.full}(制服)`;
  img.src=`images/characters/sprites/${chMem}/uniform.png`;
  const lines=LINES[chMem]||[];
  $('chInfo').innerHTML=`
    <div class="chk">${m.kana}</div>
    <h3 class="chn">${m.full}</h3>
    <div class="chtags"><span>${m.grade}</span><span>${m.part}</span></div>
    ${lines.length?`<button class="chq" id="chQ">「${lines[chLine%lines.length]}」</button>`:''}
    <p class="chi">${p.intro}</p>
    <dl class="chdl">
      <dt>身長</dt><dd>${p.h} cm</dd>
      <dt>好き</dt><dd>${p.like}</dd>
      <dt>苦手</dt><dd>${p.dislike}</dd>
      <dt>特技</dt><dd>${p.skill}</dd>
      <dt>性格</dt><dd>${p.trait}</dd>
    </dl>
    <button class="chpair" data-m="${pr.id}" style="--c:${pr.color}"><small>ペア・${p.unit}</small><i><img src="images/chibi/${pr.id}.webp" alt=""></i><b>${pr.full}</b><span>${pr.grade} ›</span></button>`;
  $('chInfo').scrollTop=0;
}
function chPick(id){ if(!M[id]||id===chMem)return; chMem=id; chLine=0; sfx('click'); renderCharas() }
$('chRail').addEventListener('click',e=>{const b=e.target.closest('[data-m]'); if(b)chPick(b.dataset.m)});
$('chInfo').addEventListener('click',e=>{
  const b=e.target.closest('[data-m]'); if(b){chPick(b.dataset.m);return}
  if(e.target.closest('#chQ')){chLine++; sfx('click'); const l=LINES[chMem]; $('chQ').textContent=`「${l[chLine%l.length]}」`}
});
// 立ち絵を左右にスワイプしてもキャラを変えられる
{ let x0=null;
  $('chStage').addEventListener('pointerdown',e=>{x0=e.clientX});
  $('chStage').addEventListener('pointerup',e=>{ if(x0===null)return; const dx=e.clientX-x0; x0=null; if(Math.abs(dx)<40)return;
    const i=MEMBERS.findIndex(x=>x.id===chMem), n=MEMBERS.length; chPick(MEMBERS[(i+(dx<0?1:-1)+n)%n].id) });
}
$('toCharas').onclick=()=>{chMem=homeMem||chMem; renderCharas(); show('charScr')};
$('chBack').onclick=()=>show('title');
