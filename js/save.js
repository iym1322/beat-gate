// ===== save.js: 端末への保存・セーブデータ・12枚デッキ =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== 保存(使えない環境でも動くようにtry/catch) =====
const store = {
  get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
// パッシブスキルの説明文
const pText = p => p.on==='draw'
  ? '引いたとき: '+[p.fx.notes&&`ノーツ${p.fx.notes}回分のスコア`, p.fx.volt&&`ボルテージ+${p.fx.volt}`, p.fx.ap&&`AP+${p.fx.ap}`, p.fx.mental&&`メンタル+${p.fx.mental}`].filter(Boolean).join(' / ')
  : '手札にある間: '+[p.fx.charge&&`ほかのスキルを使うたびにこのカードのスコア+${p.fx.charge*100}%（最大+${p.fx.chargeMax*100}%）`,
      p.fx.skillScore&&`スキルのスコア×${p.fx.skillScore}`, p.fx.voltRate&&`ボルテージ獲得×${p.fx.voltRate}`, p.fx.voltPerSec&&`毎秒ボルテージ+${p.fx.voltPerSec}`,
      p.fx.mentalRegen&&`毎秒メンタル+${p.fx.mentalRegen}`, p.fx.drainX&&`メンタルの減り×${p.fx.drainX}`, p.fx.noteScoreX&&`ノーツのスコア×${p.fx.noteScoreX}`, p.fx.judgeX&&`PERFECT・GREATの判定が${p.fx.judgeX}倍広い`, p.fx.missHalf&&'ミスのダメージ半分', p.fx.noteAp&&`ノーツのAP×${p.fx.noteAp}`].filter(Boolean).join(' / ');

// ===== セーブデータ: 所持カード・ジェム・ガチャ天井 =====
// 端末(ブラウザ)にだけ保存される。データを消すとリセット
const START_GEMS=3000, START_TK=300; // 体験版: はじめのジェム(ガチャ60回分)とレッスンチケット
const SAVE = store.get('sl_save', null) || {gems:START_GEMS, owned:{}, pity:0, pulls:0, cleared:{}};
SAVE.lv=SAVE.lv||{}; SAVE.lb=SAVE.lb||{}; SAVE.tickets=SAVE.tickets??START_TK; // 育成データ(古いセーブにも追加)
SAVE.owned=SAVE.owned||{}; SAVE.cleared=SAVE.cleared||{}; SAVE.pity=SAVE.pity||0; SAVE.pulls=SAVE.pulls||0; SAVE.gems=SAVE.gems??START_GEMS;
// 体験版: 最初は各キャラの1枚目(6枚)だけ持っている。全部持ち・最大育成だった前のテスト用セーブは1回だけ作り直す
const STARTER=MEMBERS.map(m=>m.id+'_ur'), SAVE_VER=2;
if(SAVE.ver!==SAVE_VER){ SAVE.owned=Object.fromEntries(STARTER.map(id=>[id,1])); SAVE.lv={}; SAVE.lb={}; SAVE.gems=START_GEMS; SAVE.tickets=START_TK;
  SAVE.pity=0; SAVE.pulls=0; SAVE.cleared={}; SAVE.ver=SAVE_VER; store.set('sl_deck6',STARTER) }
const saveGame = () => store.set('sl_save', SAVE);
const owns = id => (SAVE.owned[id]||0) > 0;
saveGame();
// デッキ(端末に保存)。センターは曲ごとに決まっている(setStageで設定)
// 正しいデッキ: 12枚・各キャラ2枚・同じカードなし。おかしければ最初のデッキに戻す
// 消したカード(今は各キャラの6枚目)が保存デッキにあれば、同じキャラのまだ入っていないカードに置きかえる
const fixDeck=d=>{if(!Array.isArray(d)) return d; const out=[]; for(const id of d){ if(C[id]){out.push(id);continue}
  const mem=String(id).split('_')[0], alt=CARDS.find(c=>c.mem===mem&&!out.includes(c.id)&&!d.includes(c.id)); if(alt) out.push(alt.id)} return out};
const deckOk=d=>Array.isArray(d)&&d.length===12&&new Set(d).size===12&&d.every(id=>C[id])&&MEMBERS.every(m=>d.filter(id=>C[id].mem===m.id).length===2);
let deck = (()=>{const d=fixDeck(store.get('sl_deck',null));return deckOk(d)?d:[...DEFAULT_DECK]})();
const saveDeck=()=>store.set('sl_deck',deck);
