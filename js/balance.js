// ===== balance.js: バランス確認(自動シミュレーション。?dev のときだけメニューに出る) =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== バランス確認(自動シミュレーション) =====
// ゲーム本体と同じカード・譜面・計算ルールで、画面を使わずにライブを高速に繰り返す
// AIがAPをどれだけ大事にするか(12/22): w=1APの価値(ノーツ○回分) / need=APが半分以上たまると価値が下がり、満タンで0。前は w4・下げない で、AP系のカードを置きすぎていた
const AI_AP={w:2,need:.5};
const SIM = (()=>{
  const DT = 1/60;
  let seed = 1;
  const rnd = ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}; // 再現できる乱数
  const shuf = a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const SKILLS = {perfect:[1,0,0,0], normal:[.8,.13,.04,.03], casual:[.55,.25,.1,.1]}; // PERFECT/GREAT/GOOD/MISSの確率
  const KINDS = ['perfect','great','good','miss'];
  const roll = p=>{const r=rnd();let a=0;for(let i=0;i<4;i++){a+=p[i];if(r<a)return KINDS[i]}return 'miss'};
  // 判定強化(judgeX): 判定の幅が広がった分だけ、GREAT→PERFECT・GOOD→GREAT に上がる(ずれは均等に散らばると考える)
  const judgeUp=(S,k)=>{const x=ENG.hMul(S,'judgeX'); if(x<=1) return k;
    if(k==='great'&&rnd()<Math.min(1,(W.perfect*x-W.perfect)/(W.great-W.perfect))) return 'perfect';
    if(k==='good'&&rnd()<Math.min(1,(Math.min(W.good,W.great*x)-W.great)/(W.good-W.great))) return 'great';
    return k};

  // AI用: このカードがフィールドにあると、1秒あたりどれだけ得か(ノーツ○回分に換算)
  //   nr=1秒あたりのノーツ数 / pr=腕前(PERFECT・GREAT・GOOD・MISSの確率)
  // APの価値(ノーツ○回分/1AP)。APがたまっているほど下がる(あふれる分は役に立たない)
  const apV=S=>AI_AP.w*(AI_AP.need?Math.max(0,Math.min(1,(AP_MAX-S.ap)/(AP_MAX*AI_AP.need))):1);
  function rate(S,id,t,nr,pr,partner){
    const c=C[id], f=fxOf(c,'field'), p=pOf(id,'field'), mood=moodAt(t), L=SONG_LEN, left=Math.max(0,L-t);
    const lowM=S.mental<45, hold=k=>p&&p.on==='hold'&&p.fx[k]!=null?pMul(id,p.fx[k]):null;
    const hit=pr[0]+pr[1]*.6+pr[2]*.2;
    const amt=g=>{ // 量(毎秒)の価値
      let n=g.notes||0;
      if(g.notesPerMental) n+=Math.min(g.notesMax,S.mental/g.notesPerMental);
      if(g.notesPerVlv) n+=S.vlv*g.notesPerVlv;
      if(g.moodHi!=null&&mood>=g.moodHi) n*=g.moodHiX;
      if(g.moodLo!=null&&mood<=g.moodLo) n*=g.moodLoX;
      if(g.feverX&&inFever(t)) n*=g.feverX;
      if(g.selfCharge) n*=1+Math.min(g.selfMax,g.selfCharge*Math.min(left,30)/2); // 置いておく間の平均の育ち
      let v=n*HIT_PER*nr*hit*skMul(id)*ENG.memX(S,c)*ENG.skB(S); // スコアはノーツをたたいたときに入る
      v+=(g.volt||0)*.3+(g.apGain||0)*apV(S)+(g.mental||0)*(lowM?1.2:.08);
      if(g.liveBuff) v+=g.liveBuff*left*1.5;
      return v};
    let v=amt(f);
    if(f.secBuff) v+=(f.secBuff-1)*1.5;               // もう1枚のスコア(毎秒ノーツ約1.5回分)が上がる
    if(f.buffCost) v+=.3;
    if(f.echo&&partner) v+=f.echo*amt(fxOf(C[partner],'field'));
    const sb=subOf(id); if(sb&&sb.on==='with'&&partner&&C[partner].mem===sb.mem) v+=amt(sb.fx);
    // フィールドにある間ずっとの特性
    let x;
    if((x=hold('noteScoreX'))) v+=(x-1)*nr*hit;
    if((x=hold('skillScore'))) v+=(x-1)*1.5;
    if((x=hold('noteAp')))     v+=(x-1)*nr*(pr[0]*.5+pr[1]*.35+pr[2]*.15)*S.apX*apV(S);
    if((x=hold('voltRate')))   v+=(x-1)*nr*1.2*pr[0]*.3;
    if((x=hold('voltPerSec'))) v+=x*.3;
    if((x=hold('mentalRegen')))v+=x*(lowM?1.2:.08);
    if((x=hold('drainX')))     v+=(1-x)*drainOf(STAGE)*(S.mods.drainX??1)*(lowM?1.2:.08);
    if(p&&p.on==='hold'&&p.fx.missHalf) v+=nr*pr[3]*MISS_DMG*.5*(lowM?1.2:.08);
    if((x=hold('judgeX')))     v+=nr*(pr[1]*.4*.4+pr[2]*.7*.4); // GREAT→PERFECT、GOOD→GREAT になる分
    if(f.mentalCost) v-=f.mentalCost*(lowM?1.2:.08);
    return v;
  }
  // AI用: 置いたとき / 外したときのサブの価値(1回分。ノーツ○回分に換算)
  function once(S,id,on,t,nr){
    const sb=subOf(id); if(!sb||sb.on!==on) return 0;
    const g=sb.fx, c=C[id], lowM=S.mental<45;
    let v=(g.notes||0)*skMul(id)*ENG.memX(S,c)*ENG.skB(S)*(on==='unset'?1+(S.charge[id]||0):1);
    v+=(g.volt||0)*.3+(g.apGain||0)*apV(S)+(g.mental||0)*(lowM?1.2:.08)+(g.buffCost||0)*4;
    if(g.secBuff) v+=(g.secBuff-1)*1.5*Math.max(0,Math.min(S.part.t1,SONG_LEN)-t);
    if(g.liveBuff) v+=g.liveBuff*Math.max(0,SONG_LEN-t)*1.5;
    if(g.apBoost) v+=g.apBoost*nr*.5*S.apX*((g.apBoostX||1.5)-1)*apV(S);
    return v;
  }
  // AI用: スペシャルを使うかどうか
  function wantSp(S,t){
    const L=SONG_LEN, late=t>L*.72;
    switch(center){
      case 'tsumugi':return late&&(inFever(t)||t>L*.88)||S.mental<25;
      case 'mio':    return late&&inFever(t);
      case 'hiyori': return t>L*.3&&t-S.part.t0<2&&Math.min(S.part.t1,L)-t>15; // 長いセクションの始めに
      case 'ritsu':  return t>L*.2;
      case 'rena':   return S.mental<35;
      case 'sayo':   return t>8&&S.ap<1.5;
    }
    return t>L-3;
  }

  // ライブ1回(A のルールをエンジンからそのまま使う)
  //   AIの方針: 0.5秒ごとに考える。空きがあれば一番得なカードを置く。
  //   埋まっていれば、一番得でないカードより1.4倍以上得なカードがあり、残りが10秒以上なら入れ替える。
  //   APがあふれそうなら、置いたとき・外したときのサブで得をする入れ替えもする(10秒で取り返せるなら)
  function live(skill,dk,NOTES){
    const S=ENG.makeField(dk,shuf), pr=SKILLS[skill], nr=NOTES.length/SONG_LEN;
    const val=(id,t)=>rate(S,id,t,nr,pr,S.hand.find(h=>h!==id))*ENG.tm(S,id); // 疲れている分だけ価値が下がる
    const think=t=>{
      const cand=S.bench.filter(id=>!S.hand.includes(id)); if(!cand.length) return;
      const best=cand.map(id=>({id,v:val(id,t)})).sort((a,b)=>b.v-a.v)[0];
      if(best.v<=0) return;
      if(S.hand.length<FIELD_N){ ENG.fieldSet(S,best.id,t); return }
      if(SONG_LEN-t<10) return;
      const cur=S.hand.map((id,k)=>({k,v:val(id,t)})).sort((a,b)=>a.v-b.v)[0];
      if(S.ap<ENG.cost(S,C[best.id])) return;
      const sw=(best.v>cur.v*1.4+.05)||(S.ap>=AP_MAX-.5&&once(S,best.id,'set',t,nr)+once(S,S.hand[cur.k],'unset',t,nr)>(cur.v-best.v)*10);
      if(sw){ ENG.fieldUnset(S,cur.k,t); ENG.fieldSet(S,best.id,t) }
    };
    let ni=0, sc0, tk=0, th=0;
    for(let t=0;t<SONG_LEN;t+=DT){
      sc0=S.score;
      ENG.tick(S,t,DT);
      while(ni<NOTES.length&&NOTES[ni].t<=t){ENG.note(S,judgeUp(S,roll(pr)),NOTES[ni].t);ni++}
      if((tk+=DT)>=FIELD_TICK){tk-=FIELD_TICK; ENG.fieldTick(S,t,FIELD_TICK)}
      if(!S.spUsed&&(wantSp(S,t)||t>SONG_LEN-2)) ENG.special(S,t);
      if((th+=DT)>=.5){th-=.5; think(t)}
      S.partScore[S.part.i]+=S.score-sc0;
      if(S.mental<=0){S.failed=true;break}
    }
    return S;
  }
  // 30枚から6枚をランダムに選んだデッキ(カードの強さ比べ用)
  const randDeck=()=>shuf(CARDS.map(c=>c.id)).slice(0,6);
  return {live,randDeck,reseed:v=>seed=v};
})();

const avgOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const fmt=n=>Math.round(n).toLocaleString();
let simRes=null;

// 実行: 画面が固まらないように少しずつ回す
$('simRun').onclick=()=>{
  const prevStage=STAGE.id;      // 終わったら元のステージに戻す
  setStage($('simStage').value); // 選んだステージで回す
  GROW=$('simGrow').value;      // 育成の状態をそろえて回す(終わったら元に戻す)
  const N=+$('simN').value, skill=$('simSkill').value, rnd=$('simDeck').value==='rand', runs=[];
  // 計算中は画面を離れられないようにする(育成画面でセーブが書き換わるのを防ぐ)
  const lock=on=>{for(const b of [$('simRun'),$('simBack')]){b.disabled=on;b.style.opacity=on?.4:1}};
  SIM.reseed(12345); lock(true);
  const NOTES=buildSong(GAME_MODE).notes; // ライブと同じ A の譜面
  $('simOut').innerHTML='<p class="small">計算中…</p>';
  let i=0;
  const step=()=>{
    const end=Math.min(N,i+25);
    for(;i<end;i++){const dk=rnd?SIM.randDeck():deck6(), r=SIM.live(skill,dk,NOTES); r.dk=dk; runs.push(r)}
    $('simBar').firstChild.style.width=`${i/N*100}%`;
    if(i<N) setTimeout(step,0); else {simRes=summarize(runs,rnd);GROW=null;setStage(prevStage);renderSim();lock(false)}
  };
  step();
};

// 集計
function summarize(runs,rnd){
  const sc=runs.map(x=>x.score).sort((a,b)=>a-b), ok=runs.filter(x=>!x.failed);
  const pc=q=>sc[Math.min(sc.length-1,Math.floor(q*sc.length))];
  return {n:runs.length, stName:STAGE.name, center:M[center].name, sp:SPECIAL[center].name, rank:rankOf(STAGE),
    mean:avgOf(sc), p10:pc(.1), p50:pc(.5), p90:pc(.9),
    fail:1-ok.length/runs.length,
    mentalEnd:avgOf(ok.map(x=>x.mental)),
    note:avgOf(runs.map(x=>x.noteScore/Math.max(1,x.score))),
    spShare:avgOf(runs.map(x=>x.spGain/Math.max(1,x.score))),
    vlv:avgOf(runs.map(x=>x.vlv)), skills:avgOf(runs.map(x=>x.skills)),
    rankRate:['S','A','B'].map((k,i)=>[k,runs.filter(x=>!x.failed&&x.score>=rankOf(STAGE)[i]).length/runs.length]),
    parts:PARTS.map((p,i)=>({name:p.name,mods:modText(p.mods)||'効果なし',sc:avgOf(runs.map(x=>x.partScore[i]))})),
    rnd, cards:(rnd?CARDS:deck6().map(id=>C[id])).map(c=>{const inR=runs.filter(x=>x.dk.includes(c.id)), outR=runs.filter(x=>!x.dk.includes(c.id));
      const l=inR.map(x=>x.log[c.id]||{n:0,score:0});
      // 強さ: このカードが入ったデッキの平均 − 入っていないデッキの平均(ランダム編成のときだけ)
      return {c,uses:avgOf(l.map(x=>x.n)),sc:avgOf(l.map(x=>x.score)),n:inR.length,
        diff:rnd&&inR.length&&outR.length?avgOf(inR.map(x=>x.score))/avgOf(outR.map(x=>x.score))-1:null}})};
}

// 結果の表示
function renderSim(){
  const R=simRes; if(!R) return;
  const pct=v=>(v*100).toFixed(0)+'%';
  $('simOut').innerHTML=`
  <h3>スコア <span class="small">（${R.stName} / センター ${R.center}・${R.n}回）</span></h3>
  <table><tr><td>平均</td><td class="n">${fmt(R.mean)}</td></tr>
    <tr><td>下位10% / 真ん中 / 上位10%</td><td class="n">${fmt(R.p10)} / ${fmt(R.p50)} / ${fmt(R.p90)}</td></tr>
    ${R.rankRate.map(([k,v],i)=>`<tr><td>${k}ランク以上 (${R.rank[i].toLocaleString()})</td><td class="n">${pct(v)}</td></tr>`).join('')}</table>
  <h3>ライブ全体</h3>
  <table><tr><td>ライブ失敗率</td><td class="n">${pct(R.fail)}</td></tr>
    <tr><td>クリア時の残りメンタル</td><td class="n">${R.mentalEnd.toFixed(0)}</td></tr>
    <tr><td>ノーツのスコアの割合</td><td class="n">${pct(R.note)}</td></tr>
    <tr><td>スペシャル（${R.sp}）の割合</td><td class="n">${pct(R.spShare)}</td></tr>
    <tr><td>最後のボルテージLv</td><td class="n">${R.vlv.toFixed(1)}</td></tr>
    <tr><td>カードを置いた回数</td><td class="n">${R.skills.toFixed(1)}</td></tr></table>
  <h3>セクション別の平均スコア</h3>
  <table>${R.parts.map((p,i)=>`<tr><td>${i+1}. ${p.name}<div class="small">${p.mods}</div></td><td class="n">${fmt(p.sc)}</td></tr>`).join('')}</table>
  <h3>カード別</h3>
  ${R.rnd?'<p class="small">ランダム編成: 毎回、30枚から6枚をランダムに選んで回しました。「強さ」は、そのカードが入ったデッキの平均スコアが、入っていないデッキより何%高いか</p>':''}
  <table><tr><th>カード</th><th class="n">コスト</th><th class="n">置いた/回</th><th class="n">スコア</th>${R.rnd?'<th class="n">強さ</th>':''}</tr>
  ${R.cards.map(x=>`<tr><td>${x.c.name}<div class="small">${M[x.c.mem].name}</div></td>
    <td class="n">${costOf(x.c,GAME_MODE)}</td><td class="n">${x.uses.toFixed(1)}</td><td class="n">${fmt(x.sc)}</td>${R.rnd?`<td class="n">${x.diff==null?'—':(x.diff>=0?'+':'')+(x.diff*100).toFixed(1)+'%'}</td>`:''}</tr>`).join('')}</table>
  <p class="small">自動プレイのAIは単純なので、上手な人よりスコアが低めに出ることがあります。</p>`;
}

$('toSim').onclick=()=>{$('simStage').innerHTML=VISIBLE.map(st=>`<option value="${st.id}" ${st.id===STAGE.id?'selected':''}>${st.name}</option>`).join('');show('sim')};
$('simBack').onclick=()=>show('title');

