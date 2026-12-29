// ===== missions.js: ミッション・ログインボーナス =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== ミッション・ログインボーナス =====
// 日付は端末の時刻で判定(毎日0時に切り替わる)。オートプレイは進行しない
SAVE.stats=SAVE.stats||{}; SAVE.achDone=SAVE.achDone||{}; SAVE.login=SAVE.login||{last:'',days:0};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const rwText=r=>[r.gems&&`ジェム${r.gems}`,r.tk&&`チケット${r.tk}`].filter(Boolean).join(' + ');
const giveRw=r=>{SAVE.gems+=r.gems||0;SAVE.tickets+=r.tk||0};
const sfx=(type,n)=>{if(ac)play({type,n},ac.currentTime)}; // 音の準備前でも安全に鳴らす
// デイリーミッションの候補(毎日この中から3つ + 「ライブを1回クリア」)
// k=記録の種類 / max=trueなら「1回のライブでの最高値」で判定
const DM_FIXED={k:'clear',goal:1,text:'ライブを1回クリア',rw:{gems:30}};
const DM_ALL_BONUS={gems:100}; // ぜんぶ達成したときのボーナス
function dmPool(r){
  const st=VISIBLE[Math.floor(r()*VISIBLE.length)], cs=[...new Set(VISIBLE.map(x=>x.center))], m=M[cs[Math.floor(r()*cs.length)]];
  return [
    {k:'clear',goal:3,text:'ライブを3回クリア',rw:{gems:50}},
    {k:'perfect',goal:200,text:'PERFECTを200回出す',rw:{tk:10}},
    {k:'skills',goal:25,text:'スキルを25回使う',rw:{tk:10}},
    {k:'vlvMax',goal:8,max:true,text:'ボルテージLv8に到達',rw:{gems:40}},
    {k:'rankA',goal:1,text:'Aランク以上でクリア',rw:{gems:50}},
    {k:'combo',goal:60,max:true,text:'1回のライブで60コンボ',rw:{gems:40}},
    {k:'scout',goal:1,text:'ガチャを1回まわす',rw:{tk:10}},
    {k:'levelup',goal:5,text:'カードのレベルを5回上げる',rw:{gems:30}},
    {k:'stage:'+st.id,goal:1,text:`「${st.name}」をクリア`,rw:{gems:50}},
    {k:'center:'+m.id,goal:1,text:`${m.name}がセンターの曲をクリア`,rw:{tk:15}},
  ];
}
// 今日のデイリーを用意(日付が変わっていたら作り直す)
function ensureDaily(){
  const d=today();
  if(SAVE.daily&&SAVE.daily.date===d){ // 旧ルールの「アピールチャンス」ミッションが残っていたら置きかえる
    SAVE.daily.list.forEach((m,i)=>{if(m.k==='acWin')SAVE.daily.list[i]={k:'vlvMax',goal:8,max:true,text:'ボルテージLv8に到達',rw:m.rw,p:0,got:false}
      // 外した曲(12/29)の「○○をクリア」が残っていたら、いまある曲に置きかえる
      if(m.k.startsWith('stage:')&&!VISIBLE.some(st=>'stage:'+st.id===m.k)&&!m.got){const st=VISIBLE[i%VISIBLE.length]; SAVE.daily.list[i]={...m,k:'stage:'+st.id,text:`「${st.name}」をクリア`,p:0}}}); return }
  const r=rng(+d.replace(/-/g,'')), pool=dmPool(r), pick=[];
  while(pick.length<3){const i=Math.floor(r()*pool.length);pick.push(pool.splice(i,1)[0])}
  SAVE.daily={date:d,bonus:false,list:[DM_FIXED,...pick].map(m=>({...m,p:0,got:false}))};
  saveGame();
}
// 記録をつける(デイリーの進行 + 達成ミッション用の累計)
function track(k,n=1){
  ensureDaily(); SAVE.stats[k]=(SAVE.stats[k]||0)+n;
  for(const m of SAVE.daily.list) if(m.k===k&&!m.max) m.p=Math.min(m.goal,m.p+n);
}
function trackMax(k,v){
  ensureDaily(); SAVE.stats['max_'+k]=Math.max(SAVE.stats['max_'+k]||0,v);
  for(const m of SAVE.daily.list) if(m.k===k&&m.max) m.p=Math.max(m.p,Math.min(m.goal,v));
}
// 達成ミッション(ずっと残る。1回だけ受け取れる)
const stat=k=>SAVE.stats[k]||0;
const ACH=[
  ...[1,10,30,100].map(g=>({id:'clear'+g,text:`ライブを${g}回クリア`,val:()=>stat('clear'),goal:g,rw:g>=30?{gems:300}:{gems:100}})),
  ...VISIBLE.map(st=>({id:'s_'+st.id,text:`「${st.name}」でSランク`,val:()=>(SAVE.stats.sRank||{})[st.id]?1:0,goal:1,rw:{gems:150}})),
  ...[50,100].map(g=>({id:'combo'+g,text:`1回のライブで${g}コンボ`,val:()=>stat('max_combo'),goal:g,rw:{tk:30}})),
  ...[5,10,15].map(g=>({id:'vlv'+g,text:`ボルテージLv${g}に到達`,val:()=>stat('max_vlv'),goal:g,rw:{gems:100}})),
  ...[1000,5000].map(g=>({id:'pf'+g,text:`PERFECTを累計${g.toLocaleString()}回`,val:()=>stat('perfect'),goal:g,rw:{tk:50}})),
  ...[100,500].map(g=>({id:'sk'+g,text:`スキルを累計${g}回使う`,val:()=>stat('skills'),goal:g,rw:{gems:150}})),
  ...[1,4].map(g=>({id:'lbur'+g,text:`URのカードを限界突破${g}回`,val:()=>Math.max(0,...CARDS.filter(c=>c.r==='UR').map(c=>(SAVE.lb||{})[c.id]||0)),goal:g,rw:g===4?{gems:500}:{tk:40}})),
  ...[10,50,100].map(g=>({id:'pull'+g,text:`ガチャを累計${g}回`,val:()=>SAVE.pulls||0,goal:g,rw:{tk:30}})),
  {id:'lb1',text:'はじめての限界突破',val:()=>Object.values(SAVE.lb).some(v=>v>0)?1:0,goal:1,rw:{gems:100}},
  {id:'lv20',text:'カードをLv20まで育てる',val:()=>Math.max(0,...Object.values(SAVE.lv)),goal:20,rw:{tk:30}},
];
// 受け取れる数(ホームのバッジ用)
function claimable(){
  ensureDaily(); const D=SAVE.daily;
  return D.list.filter(m=>m.p>=m.goal&&!m.got).length + (!D.bonus&&D.list.every(m=>m.got)?1:0)
    + ACH.filter(a=>!SAVE.achDone[a.id]&&a.val()>=a.goal).length;
}
let mTab='daily';
function renderMissions(){
  ensureDaily(); const D=SAVE.daily;
  $('mGems').textContent=SAVE.gems.toLocaleString(); $('mTk').textContent=SAVE.tickets.toLocaleString();
  const nD=D.list.filter(m=>m.p>=m.goal&&!m.got).length+(!D.bonus&&D.list.every(m=>m.got)?1:0), nA=ACH.filter(a=>!SAVE.achDone[a.id]&&a.val()>=a.goal).length;
  $('mTabs').innerHTML=[['daily','デイリー',nD],['ach','達成ミッション',nA]].map(([k,n,c])=>`<button data-t="${k}" class="${mTab===k?'sel':''}">${n}${c?` (${c})`:''}</button>`).join('');
  const row=(id,text,p,goal,rw,got,cls='')=>{const can=p>=goal&&!got;
    return `<div class="mrow ${cls} ${can?'can':''} ${got?'got':''}"><div><div class="mt">${text}</div><div class="mr">${rwText(rw)}</div></div>
      <button data-id="${id}" ${can?'':'disabled'}>${got?'受け取り済み':can?'受け取る':'未達成'}</button>
      <div class="bar"><i style="width:${Math.min(1,p/goal)*100}%"></i></div><div class="mp">${Math.min(p,goal).toLocaleString()} / ${goal.toLocaleString()}</div></div>`};
  if(mTab==='daily'){
    const end=new Date(); end.setHours(24,0,0,0); const left=end-new Date();
    $('mInfo').textContent=`毎日0時に入れかわります（あと${Math.floor(left/3.6e6)}時間${Math.floor(left/6e4)%60}分）`;
    const done=D.list.filter(m=>m.got).length;
    $('mList').innerHTML=D.list.map((m,i)=>row('d'+i,m.text,m.p,m.goal,m.rw,m.got)).join('')
      +row('dbonus','デイリーミッションをぜんぶ達成',done,D.list.length,DM_ALL_BONUS,D.bonus,'bonus');
  } else {
    $('mInfo').textContent='一度だけ受け取れるミッションです';
    // 受け取れる → 未達成 → 受け取り済み の順に並べる
    const order=a=>SAVE.achDone[a.id]?2:a.val()>=a.goal?0:1;
    $('mList').innerHTML=[...ACH].sort((a,b)=>order(a)-order(b)).map(a=>row(a.id,a.text,a.val(),a.goal,a.rw,!!SAVE.achDone[a.id])).join('');
  }
}
// 受け取り(1つ)。受け取れたらtrue
function claim(id){
  const D=SAVE.daily;
  if(id==='dbonus'){ if(D.bonus||!D.list.every(m=>m.got)) return false; D.bonus=true; giveRw(DM_ALL_BONUS); return true }
  if(id[0]==='d'){ const m=D.list[+id.slice(1)]; if(!m||m.got||m.p<m.goal) return false; m.got=true; giveRw(m.rw); return true }
  const a=ACH.find(x=>x.id===id); if(!a||SAVE.achDone[id]||a.val()<a.goal) return false; SAVE.achDone[id]=true; giveRw(a.rw); return true;
}
$('mList').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b||b.disabled)return;
  if(claim(b.dataset.id)){saveGame();sfx('sparkle',86);renderMissions()}});
$('mTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){mTab=b.dataset.t;renderMissions()}});
$('mAll').onclick=()=>{ // 両方のタブをまとめて受け取る(デイリーのボーナスは最後に判定)
  let n=0; SAVE.daily.list.forEach((m,i)=>{if(claim('d'+i))n++}); if(claim('dbonus'))n++; ACH.forEach(a=>{if(claim(a.id))n++});
  if(n){saveGame();sfx('fanfare')} renderMissions();
};
$('toMissions').onclick=()=>{renderMissions();show('missions')};
$('mBack').onclick=()=>{renderGacha();show('title')};

// ログインボーナス(7日でひと回り。連続でなくてもOK)
const LOGIN_RW=[{gems:50},{tk:10},{gems:80},{tk:20},{gems:100},{tk:30},{gems:300}];
function checkLogin(){
  const d=today(); if(SAVE.login.last===d) return;
  SAVE.login.last=d; SAVE.login.days++;
  const idx=(SAVE.login.days-1)%7, rw=LOGIN_RW[idx];
  giveRw(rw); ensureDaily(); saveGame();
  $('loginDay').textContent=`累計ログイン ${SAVE.login.days}日目`;
  $('lGrid').innerHTML=LOGIN_RW.map((r,i)=>`<div class="lday ${i<idx?'done':''} ${i===idx?'today':''} ${i===6?'big':''}"><b>${i+1}日目</b>${i<idx?'✓ ':''}${rwText(r)}</div>`).join('');
  $('loginRw').textContent=`${rwText(rw)} をもらいました!`;
  $('loginOv').classList.add('on');
}
$('loginOk').onclick=()=>{$('loginOv').classList.remove('on');renderHome();renderGacha()};

