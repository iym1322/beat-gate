// ===== engine.js: ライブの計算(ゲーム本体とバランス確認で共通) =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== ライブ本体 =====
const W={perfect:.07,great:.13,good:.19}; // 判定幅(秒) 少し甘め
let FALL=1.5; // ノーツが降ってくる時間(プレイ設定の「ノーツの速さ」で変わる)
let S=null; // ライブ状態
// 画面エフェクト(キャンバスに描く): burst=ノーツを叩いた光 / flash=画面全体の光 / text=浮かぶ文字
const FX=[];
const fx=o=>{FX.push({t0:performance.now(),dur:400,...o}); if(FX.length>60)FX.shift()};

// ===== ライブの計算(エンジン) =====
// ゲーム本体とバランス確認(シミュレーター)で同じ計算を使う。画面の演出は ev(種類, ...) で外に知らせる
// S=ライブの状態 / t=曲の経過秒
const inFever=t=>FEVERS.some(([a,b])=>t>=a&&t<b);
const voltNeed=lv=>30+lv*12; // 次のボルテージLvに必要なpt
const AP_MAX=10, AP_REGEN=.24, MISS_DMG=3, NOTE_AP={perfect:.5,great:.35,good:.15}; // ノーツ1つで増えるAP
const ENG={
  make(dk,shuf,ev){
    return {t:0, score:0, noteScore:0, skillScore:0, combo:0, maxCombo:0, mental:100, ap:STAGE.mods.startAp??3,
      volt:0, vlv:0, secBuff:1, secBuffI:-1, liveBuff:0, costDown:0, apBoostUntil:-1, apBoostX:1.5, noDrainUntil:-1,
      pile:shuf([...dk]), disc:[], shuf, hand:[], skills:0, log:{}, charge:{}, spUsed:false, spGain:0,
      part:PARTS[0], mods:PARTS[0].mods, dst:deckStats(dk), counts:{perfect:0,great:0,good:0,miss:0},
      partScore:PARTS.map(()=>0), failed:false, ev:ev||(()=>{})};
  },
  mult:S=>1+S.vlv*.12,
  // コンボ倍率: 10コンボごとに+2%、100コンボで最大+20%。たたいたノーツの点(ノーツ自身と、フィールドのカードの「ノーツごと」の点)にだけ掛かる。MISSで0に戻る(12/17)
  comboX:S=>1+Math.min(COMBO_MAX,Math.floor(S.combo/COMBO_STEP)*COMBO_ADD),
  // ノーツ1回分(PERFECT)のスコア
  noteVal:(S,t)=>noteBaseOf(S.dst,moodAt(t))*ENG.mult(S),
  memX:(S,c)=>((S.mods.memScore||{})[c.mem]||1), // キャラ別のスキル効果倍率(セクション)
  hs:S=>S.mods.hand||HAND_SIZE,
  cost:(S,c)=>Math.max(0,costOf(c,S.mode)+(S.mods.costPlus||0)-S.costDown),
  hMul(S,k,ex=-1){return S.hand.reduce((m,id,i)=>{const p=pOf(id,S.mode);return(i!==ex&&p&&p.on==='hold'&&p.fx[k])?m*(1+(pMul(id,p.fx[k])-1)*ENG.tm(S,id)):m},1)},
  hSum(S,k){return S.hand.reduce((s,id)=>{const p=pOf(id,S.mode);return(p&&p.on==='hold'&&p.fx[k])?s+p.fx[k]*skMul(id)*ENG.tm(S,id):s},0)},
  // 疲れによる効果の倍率(A のフィールドだけ。1=元気 〜 1-TIRE_DROP)
  tm(S,id){return S.tired?1-TIRE_DROP*(S.tired[id]||0):1}, // 12/22〜 育つカードも疲れる
  hHas(S,k){return S.hand.some(id=>{const p=pOf(id,S.mode);return p&&p.on==='hold'&&p.fx[k]})},
  addScore(S,g,id,isNote){S.score+=g; if(isNote)S.noteScore+=g; else {S.skillScore+=g; if(id){const l=S.log[id]||(S.log[id]={n:0,score:0});l.score+=g}}},
  addVolt(S,p,t){
    if(inFever(t)) p*=2; // FEVER中はボルテージ2倍
    p*=ENG.hMul(S,'voltRate')*(S.mods.voltX||1);
    S.volt+=p; let up=0;
    while(S.volt>=voltNeed(S.vlv)){S.volt-=voltNeed(S.vlv);S.vlv++;up++}
    if(up) S.ev('vlv');
  },
  heal(S,v){S.mental=Math.min(100,S.mental+v)},
  // 山札の上から1枚引く。山札がなくなったら、使ったカード(捨て札)をシャッフルして新しい山札にする
  draw(S,t){
    if(!S.pile.length&&S.disc.length){S.pile=S.shuf(S.disc.splice(0));S.ev('reshuffle',S.pile.length)}
    const id=S.pile.pop(); if(!id) return; S.hand.push(id); S.charge[id]=0;
    const c=C[id];
    if(c.p&&c.p.on==='draw'){
      const f=c.p.fx, k=skMul(id), mx=ENG.memX(S,c); let g=0;
      if(f.notes){g=Math.round(f.notes*k*mx*(S.mods.skillMul||1)*ENG.skB(S)*ENG.noteVal(S,t));ENG.addScore(S,g,id)}
      if(f.volt) ENG.addVolt(S,f.volt*k*mx,t);
      if(f.ap) S.ap=Math.min(AP_MAX,S.ap+f.ap*k*mx);
      if(f.mental) ENG.heal(S,f.mental*k*mx);
      S.ev('draw',c,g);
    }
  },
  fill(S,t){while(S.hand.length<ENG.hs(S)&&(S.pile.length||S.disc.length))ENG.draw(S,t)},
  // 日和の倍率: このセクションの間(セクションが変わると切れる) × このライブの間(重ねがけ)
  skB:S=>(S.secBuffI===S.part.i?S.secBuff:1)*(1+S.liveBuff),
  addBuff(S,f,k=1,dt=1){
    if(f.secBuff){const v=1+(f.secBuff-1)*k; if(S.secBuffI!==S.part.i||v>S.secBuff){S.secBuff=v;S.secBuffI=S.part.i}}
    if(f.liveBuff) S.liveBuff=Math.min(f.liveBuffMax??1,S.liveBuff+f.liveBuff*k*dt);
    if(f.secBuff||f.liveBuff) S.ev('buff');
  },
  // 手札のi番目を使う(APが足りなければnull)
  use(S,i,t){
    const id=S.hand[i]; if(id==null) return null;
    const c=C[id], cost=ENG.cost(S,c); if(S.ap<cost) return null;
    S.ap-=cost; S.costDown=0; S.skills++;
    const g=ENG.fx(S,id,t,1,i);
    S.hand.splice(i,1); delete S.charge[id]; S.disc.push(id); // 使ったカードは捨て札へ
    if(c.fx.redraw){ for(const h of S.hand.splice(0)){delete S.charge[h];S.disc.push(h)} } // 手札をすべて捨て札にして引き直す
    ENG.fill(S,t);
    if(c.fx.drawN) for(let k2=0;k2<c.fx.drawN;k2++) ENG.draw(S,t); // 決まった枚数より多く持てる(使うまで補充はしない)
    return {c,gain:g};
  },
  // カードの効果だけを出す(コストや手札の出し入れはしない)。mul=効果の強さ / ex=手札の何番目か(自分のパッシブを除く)
  // dt=量の倍率(A でずっと出すとき、1秒あたりの数字×dt秒分)。倍率・コスト-などの「状態」には掛けない
  fx(S,id,t,mul=1,ex=-1,fo=null,dt=1){
    const c=C[id], f=fo||fxOf(c,S.mode), k=skMul(id)*mul, ka=k*dt, mx=ENG.memX(S,c), mood=moodAt(t), i=ex;
    if(f.mental&&!S.scoreOnly) ENG.heal(S,f.mental*ka*mx);
    let n=f.notes||0;
    if(f.notesPerMental) n+=Math.min(f.notesMax,S.mental/f.notesPerMental);
    if(f.notesPerVlv) n+=S.vlv*f.notesPerVlv;
    if(f.moodHi!=null&&mood>=f.moodHi) n*=f.moodHiX;
    if(f.moodLo!=null&&mood<=f.moodLo) n*=f.moodLoX;
    if(f.feverX&&inFever(t)) n*=f.feverX;
    n*=1+(S.charge[id]||0);           // 手札で貯めた分
    const b=ENG.skB(S);
    // A のフィールドでは、ずっと続くスコアは時間では入らず、ノーツをたたいたときに入る(hitBonus)。12/16
    const g=n>0&&!S.ticking?Math.round(n*ka*mx*(S.mods.skillMul||1)*ENG.hMul(S,'skillScore',i)*b*ENG.noteVal(S,t)):0;
    if(g) ENG.addScore(S,g,id);
    if(S.scoreOnly){let ge=0; if(f.echo&&!S.echoing){S.echoing=true; for(const h of [...S.hand]) if(h!==id) ge+=ENG.fx(S,h,t,f.echo*mul*ENG.tm(S,h),S.hand.indexOf(h),null,dt); S.echoing=false} return g+ge}
    if(f.volt) ENG.addVolt(S,f.volt*ka*mx,t);
    if(f.mentalCost&&!(f.noCostMoodLe!=null&&mood<=f.noCostMoodLe)) S.mental=Math.max(0,S.mental-f.mentalCost);
    if(f.apGain) S.ap=Math.min(AP_MAX,S.ap+f.apGain*mx*dt*mul); // mul: 疲れ(と、もう1枚を強める効果)
    if(f.apBoost){S.apBoostUntil=t+f.apBoost;S.apBoostX=f.apBoostX||1.5}
    ENG.addBuff(S,f,k,dt);
    if(f.buffCost) S.costDown=f.buffCost;
    if(f.noDrain) S.noDrainUntil=Math.max(S.noDrainUntil,t)+f.noDrain*ka;
    if(f.vlvUp){S.vlv+=f.vlvUp;S.ev('vlv')}
    if(f.selfCharge&&!S.echoing) S.charge[id]=Math.min(f.selfMax,(S.charge[id]||0)+f.selfCharge*dt);
    let ge=0;
    if(f.echo&&!S.echoing){S.echoing=true; for(const h of [...S.hand]) if(h!==id) ge+=ENG.fx(S,h,t,f.echo*mul*ENG.tm(S,h),S.hand.indexOf(h),null,dt); S.echoing=false}
    // 手札に残ったカードの「貯める」パッシブ
    for(const h of S.hand){const p=pOf(h,S.mode);if(h!==id&&p&&p.on==='hold'&&p.fx.charge)S.charge[h]=Math.min(p.fx.chargeMax,(S.charge[h]||0)+p.fx.charge*skMul(h))}
    const lg=S.log[id]||(S.log[id]={n:0,score:0}); if(S.mode!=='field') lg.n++;
    return g+ge;
  },
  // ===== A(フィールドにセット)のルール =====
  // ライブの状態を作る: 山札なし・6枚がいつも手元(bench)・フィールド(hand)は空から。基礎ポイントは6枚の合計の2倍(前の12枚と同じ大きさ)
  makeField(dk,shuf,ev){
    const S=Object.assign(ENG.make(dk,shuf,ev),{mode:GAME_MODE, apX:MODE_AP[GAME_MODE], bench:[...dk], pulse:-1, fgain:{}, frate:0, tired:{}});
    const d=deckStats(dk); for(const k in d) d[k]*=2; S.dst=d;
    S.pile=[]; S.disc=[]; S.hand=[];
    return S;
  },
  // サブスキル(置いたとき / 外したとき)。外したときは、育った分(charge)が消える前に出す
  fieldSub(S,id,on,i,t){const sb=subOf(id); return sb&&sb.on===on?ENG.fx(S,id,t,1,i,sb.fx):null},
  // 置く(APが足りない・もう置いてあるならnull)。空きがなければ、いちばん前に置いたカードを外す
  fieldSet(S,id,t){
    if(!id||S.hand.includes(id)) return null;
    const c=C[id], cost=ENG.cost(S,c); if(S.ap<cost) return null;
    S.ap-=cost; S.costDown=0; S.skills++; const lg=S.log[id]||(S.log[id]={n:0,score:0}); lg.n++; S.fgain[id]=0;
    const out=S.hand.length>=FIELD_N?ENG.fieldUnset(S,0,t):null;
    S.hand.push(id); S.charge[id]=0;
    return {out, gSet:ENG.fieldSub(S,id,'set',S.hand.length-1,t)};
  },
  // k番目を外す。{id, g=外したときのサブのスコア(なければnull)}
  fieldUnset(S,k,t){
    const id=S.hand[k]; if(id==null) return null;
    const g=ENG.fieldSub(S,id,'unset',k,t); S.hand.splice(k,1); delete S.charge[id];
    return {id,g};
  },
  // フィールドのカードの効果を dt 秒分出す(数字は1秒あたり)。○○と一緒のサブもここ
  fieldTick(S,t,dt){
    let sum=0; S.ticking=true;
    S.hand.forEach((id,i)=>{const sb=subOf(id), m=ENG.tm(S,id); let g=ENG.fx(S,id,t,m,i,null,dt);
      if(sb&&sb.on==='with'&&S.hand.some(h=>h!==id&&C[h].mem===sb.mem)) g+=ENG.fx(S,id,t,m,i,sb.fx,dt);
      S.fgain[id]=(S.fgain[id]||0)+g; sum+=g});
    S.ticking=false; return sum;
  },
  // A: ノーツをたたいたとき、フィールドのカードのスコア効果が入る。
  //   カードの数字は「毎秒ノーツ○回分」のまま持ち、1回たたくごとに その HIT_PER 倍 × 判定(PERFECT 1 / GREAT .6 / GOOD .2) が入る
  hitBonus(S,kind,nt){
    const jk={perfect:1,great:.6,good:.2}[kind]; if(!jk||!S.hand.length) return 0;
    let sum=0; S.scoreOnly=true;
    S.hand.forEach((id,i)=>{const sb=subOf(id), m=ENG.tm(S,id)*ENG.comboX(S); let g=ENG.fx(S,id,nt,m,i,null,HIT_PER*jk);
      if(sb&&sb.on==='with'&&S.hand.some(h=>h!==id&&C[h].mem===sb.mem)) g+=ENG.fx(S,id,nt,m,i,sb.fx,HIT_PER*jk);
      S.fgain[id]=(S.fgain[id]||0)+g; sum+=g});
    S.scoreOnly=false; S.frate=sum; return sum;
  },
  // センターのスペシャル(1曲に1回)
  special(S,t){
    if(S.spUsed) return null; S.spUsed=true;
    const f=SPECIAL[center].fx, mc={mem:center};
    let g=0;
    if(f.notes){g=Math.round(f.notes*ENG.memX(S,mc)*(S.mods.skillMul||1)*ENG.skB(S)*ENG.noteVal(S,t));ENG.addScore(S,g,'sp')}
    if(f.volt) ENG.addVolt(S,f.volt,t);
    if(f.apFill) S.ap=AP_MAX;
    if(f.drawN) for(let k2=0;k2<f.drawN;k2++) ENG.draw(S,t);
    if(f.apBoost){S.apBoostUntil=t+f.apBoost;S.apBoostX=f.apBoostX||1.5}
    ENG.addBuff(S,f);
    if(f.mental) ENG.heal(S,f.mental);
    if(f.noDrain) S.noDrainUntil=t+f.noDrain;
    if(f.mentalCost) S.mental=Math.max(0,S.mental-f.mentalCost);
    if(f.vlvUp){S.vlv+=f.vlvUp;S.ev('vlv')}
    S.spGain=g; return {gain:g};
  },
  // ノーツ1つの判定結果を反映
  note(S,kind,nt){
    S.counts[kind]++;
    if(kind==='miss'){S.combo=0;S.mental=Math.max(0,S.mental-MISS_DMG*curDiff().miss*(S.mods.missDmg||1)*(ENG.hHas(S,'missHalf')?.5:1));return}
    S.combo++; S.maxCombo=Math.max(S.maxCombo,S.combo);
    ENG.addScore(S,Math.round(ENG.noteVal(S,nt)*{perfect:1,great:.6,good:.2}[kind]*(S.mods.noteScore||1)*ENG.hMul(S,'noteScoreX')*ENG.comboX(S)),null,true);
    let ap=NOTE_AP[kind];
    if(nt<S.apBoostUntil) ap*=S.apBoostX;
    ap*=ENG.hMul(S,'noteAp')*(S.mods.noteAp||1)*(S.apX||1);
    S.ap=Math.min(AP_MAX,S.ap+ap);
    ENG.addVolt(S,kind==='perfect'?1.2:kind==='great'?.6:0,nt);
    if(S.mode==='field') ENG.hitBonus(S,kind,nt);
  },
  // 時間の経過: セクションの切りかわり・AP・メンタルの自然減少と回復・毎秒ボルテージ
  tick(S,t,dt){
    const p=partAt(t); if(p!==S.part){S.part=p;S.mods=p.mods;ENG.fill(S,t);S.ev('part',p)}
    if(t<0||dt<=0) return;
    S.ap=Math.min(AP_MAX,S.ap+AP_REGEN*dt*(S.apX||1));
    const drain = t<S.noDrainUntil ? 0 : drainOf(STAGE)*(S.mods.drainX??1)*ENG.hMul(S,'drainX');
    S.mental=Math.max(0,Math.min(100,S.mental+(ENG.hSum(S,'mentalRegen')+(S.mods.regen||0)-drain)*dt));
    const v=ENG.hSum(S,'voltPerSec'); if(v) ENG.addVolt(S,v*dt,t);
    if(S.tired) for(const id of S.bench){const on=S.hand.includes(id); S.tired[id]=Math.max(0,Math.min(1,(S.tired[id]||0)+(on?dt/TIRE_T:-dt/REST_T)))} // 疲れ: フィールドで増え、外すと回復
  },
};

