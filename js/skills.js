// ===== skills.js: 遊び方(フィールド)・6枚デッキ・カードごとのメイン/サブスキル表 =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== 遊び方: フィールドにセット(A)。6枚のデッキからフィールド2枠に置き、置いている間ずっと効果が出る =====
const GAME_MODE='field'; // 遊び方は A(フィールドにセット)だけ。12/05 に決定(B と 12枚の手札は backup/stage_before_onlyA.html)
const PROTO=()=>true;
// デッキ: 6枚。同じキャラは1枚まで(12/06〜。6人なので、全員1枚ずつになる)。12枚デッキ(シミュレーター用)とは別に保存
const deck6Ok=d=>Array.isArray(d)&&d.length===6&&new Set(d).size===6&&d.every(id=>C[id])&&new Set(d.map(id=>C[id].mem)).size===6;
// 決まりに合わないデッキ(同じキャラが2枚・持っていないカード)を直す: 前から順に残し、足りないキャラは持っているカード(最初の1枚)で埋める
function repairDeck(d){
  d=Array.isArray(d)?d:[]; const out=[], used=new Set();
  for(const id of d){if(out.length<6&&C[id]&&owns(id)&&!used.has(C[id].mem)){out.push(id);used.add(C[id].mem)}}
  for(const m of MEMBERS){if(out.length>=6)break; if(used.has(m.id))continue;
    const id=owns(m.id+'_ur')?m.id+'_ur':CARDS.map(c=>c.id).find(x=>C[x].mem===m.id&&owns(x)); if(id){out.push(id);used.add(m.id)}}
  return deck6Ok(out)?out:[...STARTER];
}
let deck6v=(()=>{const d=fixDeck(store.get('sl_deck6',null)); return deck6Ok(d)&&d.every(owns)?d:repairDeck(d)})();
// デッキは5つまで保存できる(12/06)。deck6v が今使っているデッキ、DECKS[DECK_SEL] と同じ中身
const DECK_N=5;
let DECK_SEL=Math.min(DECK_N-1,Math.max(0,+store.get('sl_deckSel',0)||0));
const DECKS=(()=>{const a=store.get('sl_decks',null), out=[];
  for(let i=0;i<DECK_N;i++){let d=Array.isArray(a)&&fixDeck(a[i]); d=d&&(deck6Ok(d)&&d.every(owns)?d:repairDeck(d)); out.push(d||[...deck6v])}
  out[DECK_SEL]=[...deck6v]; return out})();
const deck6=()=>deck6v, saveDeck6=()=>{DECKS[DECK_SEL]=[...deck6v]; store.set('sl_deck6',deck6v); store.set('sl_decks',DECKS); store.set('sl_deckSel',DECK_SEL)};
function selectDeck(k){DECKS[DECK_SEL]=[...deck6v]; DECK_SEL=k; const d=DECKS[k]; deck6v=deck6Ok(d)&&d.every(owns)?[...d]:repairDeck(d); saveDeck6()}
// A のスキル。DEF(前の遊び方のカード定義)の コスト(cost)・効果(fx)・特性(p) を置きかえる
//   例: field:{ tsumugi_ur:{cost:4, fx:{notes:6}, p:null} }   (p:null で特性なし)
const MODE_SKILL={
  // A: スキルは2種類。
  //   メイン(fx と p) = フィールドにある間ずっと働く。fx の数字は「1秒あたり」(スコア・ボルテージ・メンタル・APは毎秒これだけ増える。倍率やコスト-は置いている間ずっと)
  //                     p(手札にある間の特性)は「フィールドにある間ずっと」
  //   サブ(sub)      = おまけの効果。メインより弱い。 on:'set'=置いたとき / on:'unset'=外したとき(入れ替えで押し出されたときも) / on:'with',mem=○○と一緒にフィールドにいる間ずっと(毎秒)
  //   キャラの役割(12/05): 紬・澪=スコア(獲得 or アップ。紬が強い) / 日和=バフ(弱め・対象いろいろ) / 律=ボルテージ / 玲奈=メンタル(+メンタルでスコア) / 小夜=いろいろ(AP・判定・コスト-・もう1枚)
  //   コストの重さ: AP系=重め6 / スコア系=少し重め5〜8 / そのほか=軽め2〜5
  //   selfCharge,selfMax=毎秒このカードのスコア+○%(外すとリセット) / echo=フィールドのもう1枚の効果+○%
  //   特性: noteScoreX=ノーツのスコア× / judgeX=PERFECT・GREATの判定の幅× / drainX=メンタルの減り×
  field:{
    // 紬: スコア(獲得・アップ)。高いが強い
    tsumugi_ur:{cost:8, fx:{notes:1.2}, p:null,                             sub:{on:'set', fx:{volt:10}}},
    tsumugi_sr:{cost:5, fx:{notes:.4}, p:HOLD({noteScoreX:1.4}),             sub:{on:'with',mem:'mio', fx:{notes:.3}}},      // 澪とのペアの絵。12/22 ×1.1→×1.4・スコア.4を足した(いちばん弱かった)
    tsumugi_3: {cost:6, fx:{notes:.9,moodLo:60,moodLoX:1.6},                 sub:{on:'unset', fx:{mental:8}}},
    tsumugi_4: {cost:6, fx:{notes:.6,selfCharge:.08,selfMax:2}, p:null,      sub:{on:'unset', fx:{notes:3}}},                // 育った分も乗る(最大9回分)。12/22 疲れるようにした代わりに スコア.5→.6・育ち.06→.08(強すぎた)
    tsumugi_5: {cost:8, fx:{notes:1,feverX:1.8},                             sub:{on:'with',mem:'hiyori', fx:{notes:.3}}},
    // 澪: スコア(獲得・アップ)。紬より弱くて安い
    mio_ur:{cost:4, fx:{notes:.8}, p:null,                                   sub:{on:'set', fx:{volt:8}}},                   // 12/22 コスト5→4・スコア.6→.8(ほとんど置かれなかった)
    mio_sr:{cost:4, fx:{notes:.5},                                           sub:{on:'with',mem:'tsumugi', fx:{notes:.16}}}, // 紬とのペアの絵
    mio_3: {cost:4, fx:{}, p:HOLD({noteScoreX:1.45}),                        sub:{on:'unset', fx:{notes:2}}},                // 12/22 コスト5→4・×1.07→×1.45(置かれなかった)
    mio_4: {cost:5, fx:{notes:.7},                                           sub:{on:'with',mem:'ritsu', fx:{volt:.75}}},     // 特性: ミスのダメージ半分
    mio_5: {cost:4, fx:{notes:.3}, p:HOLD({noteScoreX:1.1}),                 sub:{on:'set', fx:{mental:8}}},
    // 日和: バフ(弱め・対象いろいろ)
    hiyori_ur:{cost:4, fx:{notes:.55}, p:HOLD({skillScore:1.3}),             sub:{on:'set', fx:{secBuff:1.1}}},              // スキルのスコア。12/22 コスト5→4・×1.1→×1.3・スコア.55を足した(一度も置かれなかった)
    hiyori_sr:{cost:5, fx:{}, p:HOLD({noteScoreX:1.4}),                      sub:{on:'with',mem:'ritsu', fx:{volt:1}}},      // ノーツのスコア / 律とのペアの絵。12/22 ×1.05→×1.4
    hiyori_3: {cost:4, fx:{notes:.35}, p:HOLD({voltRate:1.3}),              sub:{on:'unset', fx:{liveBuff:.02,liveBuffMax:.2}}}, // ボルテージ。12/22 ×1.15→×1.3・スコア.35を足した(置かれなかった)
    hiyori_4: {cost:4, fx:{buffCost:1,notes:.3}, p:null,                     sub:{on:'set', fx:{apGain:1}}},                 // コスト。12/22 コスト5→4・スコア.3を足した
    hiyori_5: {cost:3, fx:{echo:.6}, p:null,                                 sub:{on:'with',mem:'tsumugi', fx:{notes:.24}}}, // もう1枚の効果。12/22 コスト5→3・+20%→+60%
    // 律: ボルテージ
    ritsu_ur:{cost:5, fx:{volt:3.5},                                         sub:{on:'set', fx:{volt:15}}},                  // 特性: ボルテージ獲得×1.2
    ritsu_sr:{cost:3, fx:{volt:2.2},                                         sub:{on:'with',mem:'hiyori', fx:{notes:.3}}},   // 日和とのペアの絵
    ritsu_3: {cost:6, fx:{notesPerVlv:.12},                                  sub:{on:'with',mem:'mio', fx:{notes:.24}}},     // ボルテージでスコア
    ritsu_4: {cost:3, fx:{volt:1},                                           sub:{on:'unset', fx:{volt:12}}},                // 特性: 毎秒ボルテージ+1.5
    ritsu_5: {cost:3, fx:{volt:2},                                           sub:{on:'set', fx:{volt:12}}},
    // 玲奈: メンタル(+メンタルでスコア)
    rena_ur:{cost:4, fx:{mental:1.5},                                        sub:{on:'set', fx:{mental:10}}},                // 特性: 毎秒メンタル+0.3
    rena_sr:{cost:2, fx:{mental:1},                                          sub:{on:'with',mem:'sayo', fx:{mental:.5,notes:.12}}}, // 小夜とのペアの絵
    rena_3: {cost:6, fx:{notesPerMental:100,notesMax:1,mental:.25},          sub:{on:'unset', fx:{mental:10}}},              // メンタルでスコア
    rena_4: {cost:4, fx:{}, p:HOLD({drainX:.4}),                             sub:{on:'set', fx:{mental:8}}},
    rena_5: {cost:3, fx:{mental:.75},                                        sub:{on:'with',mem:'mio', fx:{mental:.5}}},     // 特性: ミスのダメージ半分
    // 小夜: いろいろ(AP・判定・コスト-・もう1枚)
    sayo_ur:{cost:4, fx:{apGain:.12,notes:.6}, p:HOLD({noteAp:1.25}),        sub:{on:'set', fx:{apGain:2}}},                 // AP。12/22 コスト6→4・スコア.6を足した・サブを「外したときコスト-1」→「置いたときAP+2」(置くと損だった)
    sayo_sr:{cost:3, fx:{echo:.5}, p:null,                                   sub:{on:'with',mem:'rena', fx:{mental:.5}}},     // もう1枚 / 玲奈とのペアの絵
    sayo_3: {cost:4, fx:{notes:.4}, p:HOLD({judgeX:1.3}),                   sub:{on:'set', fx:{mental:6}}},                 // 判定 + 少しスコア(判定だけでは弱いので 12/05)
    sayo_4: {cost:4, fx:{buffCost:1,notes:.35}, p:null,                      sub:{on:'with',mem:'hiyori', fx:{notes:.24}}},  // コスト-。12/22 コスト6→4・スコア.35を足した(置かれなかった)
    sayo_5: {cost:5, fx:{notes:.45}, p:HOLD({noteAp:1.4}),                   sub:{on:'unset', fx:{apGain:2}}}}};             // AP。12/22 コスト6→5・AP×1.6→×1.4・スコア.45を足した・外したときAP+1→+2(入れると点が下がった)
const subOf=id=>modeOf(C[id],'field').sub; // A のサブスキル
const modeOf=(c,mode)=>(MODE_SKILL[mode]||{})[c.id]||{};
const fxOf=(c,mode)=>modeOf(c,mode).fx||c.fx;
const costOf=(c,mode)=>modeOf(c,mode).cost??c.cost;
const pOf=(id,mode)=>{const o=modeOf(C[id],mode);return 'p' in o?o.p:C[id].p};
const COMBO_STEP=10, COMBO_ADD=.02, COMBO_MAX=.2; // コンボ倍率(12/17): 10コンボごとに+2%、最大+20%
const HIT_PER=.55; // A: スコア効果は「毎秒ノーツ○回分」の数字を、ノーツ1回たたくごとに×0.55 で入れる(12/16)。上手な人(PERFECTばかり)の点が前とほぼ同じになる値。表示は +○%(○×55)
// A の疲れ(12/16): フィールドにいる間、メインの効果がだんだん下がる。TIRE_T秒で最低(1-TIRE_DROP)まで。外すと REST_T 秒で元に戻る
//   置いて10秒で80%・20秒で60%・25秒以上で50%。「育つ」カード(selfCharge)も疲れる(12/22〜。前は疲れなくて強すぎた)
const TIRE_T=25, TIRE_DROP=.5, REST_T=10;
const FIELD_N=2, FIELD_TICK=.5;                         // A: 枠の数 / 効果を細かく出す間隔(秒)。数字は1秒あたりなので、間隔を変えても強さは同じ
// AP のたまる速さ(前の遊び方の何倍か)と、譜面の濃さ
//   d=表拍ノーツの密度の倍率 / off=裏拍ノーツの確率の倍率 / offAdd=裏拍ノーツの確率に足す分(Aメロ・Bメロにも裏拍が入る) / dbl=サビの同時押しの確率
const MODE_AP={normal:1, field:.5}; // field: 疲れで入れ替えが増えたので .35→.5 (12/16) // normal はシミュレーター用
const MODE_CHART={normal:{d:1,off:1,offAdd:0,dbl:.3}, field:{d:1.15,off:1.5,offAdd:.03,dbl:.35}};
let DEV=/[?&]dev=0/.test(location.search)?false:/[?&]dev(=|&|$)/.test(location.search)||localStorage.getItem('sl_dev')==='1'; document.documentElement.classList.toggle('dev',DEV); // ?dev を付けると開発用(バランス・テスト用ボタン・オート・準備中)を出す
const MODE_HELP=`ライブでは、6枚のカードを押すとフィールド(2枠)に置きます(APを使う)。置いたカードは、フィールドにある間ずっと効果を出し続けます。フィールドのカードを押すと外せます。`;
let center = 'hiyori';

const $ = id => document.getElementById(id);

