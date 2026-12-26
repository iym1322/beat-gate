// ===== data.js: メンバー・カード・スペシャル・基礎ポイント・育成の計算 =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== メンバー(すべてオリジナル) =====
// ===== 芸楽部の6人(設定は キャラ設定.md) =====
// 先輩と後輩のペアで活動: 紬と澪 / 日和と律 / 玲奈と小夜
const MEMBERS = [
  {id:'tsumugi',name:'紬',   full:'朝倉 紬',   kana:'つむぎ', grade:'高1', part:'アコースティックギター', color:'#80c8ef'},
  {id:'mio',    name:'澪',   full:'瀬尾 澪',   kana:'みお',   grade:'高2', part:'アコースティックベース', color:'#ff8a7a'},
  {id:'hiyori', name:'日和', full:'成瀬 日和', kana:'ひより', grade:'高1', part:'歌とダンス',             color:'#ffa552'},
  {id:'ritsu',  name:'律',   full:'久世 律',   kana:'りつ',   grade:'高2', part:'歌とダンス',             color:'#a585e6'},
  {id:'rena',   name:'玲奈', full:'藤代 玲奈', kana:'れな',   grade:'高2', part:'ボーカル',               color:'#8fcf7e'},
  {id:'sayo',   name:'小夜', full:'水原 小夜', kana:'さよ',   grade:'高1', part:'ピアノ',                 color:'#e79ab6'},
];
const M = Object.fromEntries(MEMBERS.map(m=>[m.id,m]));

// ===== スキルカード(30枚: 各キャラ5枚。今はすべてUR相当の強さ) =====
// スコアは「ノーツ○回分」で決まる。ノーツ1回分 = その瞬間にPERFECTを1回出したときのスコア
//   (デッキの基礎ポイント × そのときのムード × ボルテージLvの倍率)
// 強さの目安: スペシャル(ノーツ40〜60回分) > 通常スキル(10〜28回分) > パッシブ(〜6回分)
// デッキは各キャラ2枚ずつ・12枚。カードID: 最初の2枚は前からのID(<キャラ>_ur / <キャラ>_sr)、3枚目からは <キャラ>_3〜_5(6枚目はイラストができたら追加)
// fx(使ったとき): notes=ノーツ○回分 / moodHi,moodHiX=ムードがmoodHi以上なら×moodHiX / moodLo,moodLoX=ムードがmoodLo以下なら×moodLoX
//   feverX=FEVER中なら× / notesPerVlv=ボルテージLv1につきノーツ+○回分
//   notesPerMental,notesMax=メンタルnotesPerMentalにつきノーツ1回分(最大notesMax回分)
//   apGain=AP+ / apBoost,apBoostX=○秒間ノーツのAP×apBoostX / buffCost=次のスキルのコスト-
//   secBuff=このセクションの間スキルのスコア×(重ねると高い方) / liveBuff,liveBuffMax=このライブの間スキルのスコア+○%(重ねがけ可・最大liveBuffMax)
//   mental=メンタル回復 / mentalCost=メンタル消費 / noCostMoodLe=ムードがこれ以下ならメンタル消費なし / noDrain=○秒間メンタルが減らない
//   volt=ボルテージ+ / vlvUp=ボルテージLv+
//   redraw=手札をすべて引き直す / drawN=山札からN枚引く(手札が一時的に増える)
const DRAW=fx=>({on:'draw',fx}), HOLD=fx=>({on:'hold',fx});
// カード名は衣装の名前(同じ衣装ならキャラが違っても同じ名前)。12/05 変更。前の名前は 設計まとめ.md と backup/data_before_costumenames.js
const DEF = {
  // 紬: スコア
  tsumugi:[
    ['UR','オーロラステージ',5,{notes:23},DRAW({notes:4})],
    ['UR','ミッドナイトフリル',3,{notes:14}],
    ['UR','若葉のワンピース',4,{notes:16,moodLo:60,moodLoX:1.5}],
    ['UR','ノワールコート',2,{notes:6},HOLD({charge:.25,chargeMax:1.5})],
    ['UR','イースターバニー',6,{notes:25,feverX:1.4}]],
  // 澪: 万能(少しずつ何でも)
  mio:[
    ['UR','オーロラステージ',3,{notes:7,volt:20,mental:6},DRAW({ap:1})],
    ['UR','ミッドナイトフリル',2,{notes:6,volt:12,mental:4}],
    ['UR','若葉のワンピース',3,{notes:7,apGain:1.5,mental:4}],
    ['UR','ノワールコート',3,{notes:10,volt:20},HOLD({missHalf:true})],
    ['UR','カフェユニフォーム',2,{notes:5,volt:10},DRAW({volt:10,mental:5})]],
  // 日和: 倍率
  hiyori:[
    ['UR','オーロラステージ',3,{liveBuff:.04,liveBuffMax:.2},HOLD({skillScore:1.1})],
    ['UR','クリムゾンジャケット',2,{secBuff:1.25}],
    ['UR','梅花の晴れ着',2,{notes:8,secBuff:1.15}],
    ['UR','ノワールコート',1,{buffCost:1,liveBuff:.02,liveBuffMax:.2}],
    ['UR','イースターバニー',3,{notes:6},HOLD({skillScore:1.15})]],
  // 律: ボルテージ
  ritsu:[
    ['UR','オーロラステージ',4,{volt:60},HOLD({voltRate:1.2})],
    ['UR','クリムゾンジャケット',2,{volt:35}],
    ['UR','梅花の晴れ着',3,{notesPerVlv:2.5}],
    ['UR','ノワールコート',2,{volt:20},HOLD({voltPerSec:1.5})],
    ['UR','カフェユニフォーム',3,{notes:6,volt:30}]],
  // 玲奈: メンタル
  rena:[
    ['UR','オーロラステージ',3,{mental:35},HOLD({mentalRegen:.3})],
    ['UR','ローズガーデンドレス',2,{mental:20,notes:3}],
    ['UR','ストロベリードレス',3,{notesPerMental:6,notesMax:16,mental:5}],
    ['UR','ノワールコート',2,{noDrain:15}],
    ['UR','カフェユニフォーム',3,{mental:15,notes:4},HOLD({missHalf:true})]],
  // 小夜: 手札
  sayo:[
    ['UR','オーロラステージ',1,{drawN:2},DRAW({ap:1})],
    ['UR','ローズガーデンドレス',1,{redraw:true},DRAW({ap:1})],
    ['UR','ストロベリードレス',2,{apGain:2.6}],
    ['UR','ノワールコート',2,{notes:8,drawN:1}],
    ['UR','イースターバニー',2,{apBoost:8,apBoostX:1.6}]]
};
// 定義からカード一覧を作る(id: 1枚目 hiyori_ur / 2枚目 hiyori_sr / 3枚目から hiyori_3〜hiyori_5)
const cardId=(mem,i)=>i===0?mem+'_ur':i===1?mem+'_sr':`${mem}_${i+1}`;
const CARDS = Object.entries(DEF).flatMap(([mem,list])=>list.map(([r,name,cost,fx,p],i)=>({id:cardId(mem,i),idx:i,mem,r,name,cost,fx,p:p||null})));
// ===== スペシャルスキル(センターだけが使える。いつでも使えるが1曲に1回) =====
// fx: notes / apFill=APを満タン / apBoost,apBoostX / secBuff,liveBuff / mental / noDrain / mentalCost / vlvUp
//   short=ライブのボタンに出す短い説明。強さの目安(12/05見直し): どれもライブ全体のスコア+15〜20%くらい(バランス確認で、使う/使わないの差)
//   玲奈はメンタルが減りやすい曲ほど強い(失敗を防ぐ)。小夜の「もう2枚引く」はフィールドの遊び方では意味がないのでやめた
const SPECIAL = {
  tsumugi:{name:'ここから、私の音',   short:'スコア大・10秒メンタル減らない', fx:{notes:28,noDrain:10}},
  mio:    {name:'隣で鳴らす',         short:'スコア・ボルテージ・メンタル',   fx:{notes:16,volt:40,mental:25}},
  hiyori: {name:'もっと近くで!',      short:'カードのスコアアップ',           fx:{secBuff:1.4,liveBuff:.1}},
  ritsu:  {name:'ワン・ツー・ステップ', short:'ボルテージLv+3',               fx:{vlvUp:3}},
  rena:   {name:'空いている温室',     short:'メンタル大回復・スコア',         fx:{mental:50,noDrain:15,notes:14}},
  sayo:   {name:'準備は万端',         short:'AP満タン・APたまりやすい・スコア', fx:{apFill:true,apBoost:20,apBoostX:2,notes:14}},
};

// ===== 基礎ポイント: ボーカル(vo)・ダンス(da)・ビジュアル(vi) =====
// デッキ12枚の合計を、ステージごとの計算式に入れてノーツ1つの基礎スコアを決める
const STATS=[['vo','ボーカル','#ff6fb5'],['da','ダンス','#4fb3ff'],['vi','ビジュアル','#ffd54a']];
const ST_TOTAL={SR:420, UR:540}; // レア別の合計ポイント
// キャラごとの得意な配分(合計1)
const ST_PROFILE={tsumugi:{vo:.35,da:.20,vi:.45}, mio:{vo:.34,da:.33,vi:.33}, hiyori:{vo:.50,da:.25,vi:.25},
                  ritsu:{vo:.25,da:.50,vi:.25}, rena:{vo:.30,da:.20,vi:.50}, sayo:{vo:.40,da:.25,vi:.35}};
// カードごとに「得意なポイント」を1つ持たせる(キャラの配分と半々で混ぜる)
const MEM_IDX=Object.fromEntries(MEMBERS.map((m,i)=>[m.id,i]));
CARDS.forEach(c=>{
  const pf=ST_PROFILE[c.mem], focus=STATS[(c.idx+MEM_IDX[c.mem])%3][0];
  c.focus=focus;
  const raw=Object.fromEntries(STATS.map(([k])=>[k, pf[k]*.5+(k===focus?.7:.15)*.5]));
  const sum=raw.vo+raw.da+raw.vi;
  c.st=Object.fromEntries(STATS.map(([k])=>[k,Math.round(ST_TOTAL[c.r]*raw[k]/sum)]));
});
// ===== 育成 =====
// レベル: 基礎ポイントが上がる(1レベルごとに初期値の+1.25%) / 限界突破: スキルが1回ごとに+3%(最大4回)
const LV_CAP={SR:30,UR:40}, LB_MAX=4, LB_LV=10, LV_GROW=.0125, LB_SKILL=.03;
let GROW=null; // バランス確認用: 'min'=全カードLv1・突破なし / 'max'=全カード最大育成 / null=セーブデータ通り
const lbOf=id=>GROW==='max'?LB_MAX:GROW==='min'?0:Math.min(LB_MAX,(SAVE.lb||{})[id]||0);
const capOf=id=>LV_CAP[C[id].r]+LB_LV*lbOf(id);
const lvOf=id=>GROW==='max'?capOf(id):GROW==='min'?1:Math.min(capOf(id),(SAVE.lv||{})[id]||1);
// レベル込みの基礎ポイント
const stOf=id=>{const m=1+(lvOf(id)-1)*LV_GROW;return Object.fromEntries(STATS.map(([k])=>[k,Math.round(C[id].st[k]*m)]))};
// 限界突破込みのスキル倍率
const skMul=id=>1+LB_SKILL*lbOf(id);
// 手札パッシブの倍率(×1.1 なら上乗せ分の0.1が強化される)
const pMul=(id,v)=>1+(v-1)*skMul(id);
const deckStats=d=>d.reduce((t,id)=>{const st=stOf(id);for(const [k] of STATS)t[k]+=st[k];return t},{vo:0,da:0,vi:0});
const NOTE_DIV=60; // 合計ポイント → ノーツ基礎スコアの換算
const HAND_SIZE = 5;
// デッキ = 12枚すべて(固定)
// デッキ = 各キャラ2枚ずつ・12枚(編成画面で選ぶ)。最初は各キャラの1・2枚目
const DEFAULT_DECK = MEMBERS.flatMap(m=>[m.id+'_ur',m.id+'_sr']);
const C = Object.fromEntries(CARDS.map(c=>[c.id,c]));
// 効果の説明文を作る
const fxText = f => [
  f.notes && `ノーツ${f.notes}回分のスコア`+(f.moodHi!=null?`（ムード${f.moodHi}以上なら×${f.moodHiX}）`:'')+(f.moodLo!=null?`（ムード${f.moodLo}以下なら×${f.moodLoX}）`:'')+(f.feverX?`（FEVER中なら×${f.feverX}）`:''),
  f.notesPerVlv && `ボルテージLv1につきノーツ${f.notesPerVlv}回分のスコア`,
  f.notesPerMental && `メンタル${f.notesPerMental}につきノーツ1回分（最大${f.notesMax}回分）`,
  f.apFill && 'APを満タンに', f.apGain && `AP+${f.apGain}`, f.apBoost && `${f.apBoost}秒間ノーツのAP×${f.apBoostX||1.5}`,
  f.secBuff && `このセクションの間、スキルのスコア×${f.secBuff}`, f.liveBuff && `このライブの間、スキルのスコア+${Math.round(f.liveBuff*100)}%`+(f.liveBuffMax?`（重ねがけ可・最大+${Math.round(f.liveBuffMax*100)}%）`:''), f.buffCost && `次のスキルのコスト-${f.buffCost}`,
  f.volt && `ボルテージ+${f.volt}`, f.vlvUp && `ボルテージLv+${f.vlvUp}`,
  f.mental && `メンタル+${f.mental}`, f.noDrain && `${f.noDrain}秒間メンタルが減らない`,
  f.redraw && '手札をすべて引き直す', f.drawN && `山札から${f.drawN}枚引く`,
  f.selfCharge && `発動するたびにこのカードのスコア+${Math.round(f.selfCharge*100)}%（最大+${Math.round(f.selfMax*100)}%・外すと元に戻る）`,
  f.echo && `フィールドのもう1枚の効果をもう一度（×${f.echo}）`,
  f.mentalCost && `メンタル-${f.mentalCost}`+(f.noCostMoodLe!=null?`（ムード${f.noCostMoodLe}以下なら減らない）`:'')
].filter(Boolean).join(' / ');

