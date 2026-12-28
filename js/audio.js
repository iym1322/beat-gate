// ===== audio.js: 音(効果音・曲) =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== 音 =====
let ac=null, master=null, seBus=null; // master=曲 / seBus=効果音(設定で音量を変えられる)
const mtof=n=>440*2**((n-69)/12);
function initAudio(){
  if(ac) return;
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain(); master.gain.value=.5; master.connect(ac.destination);
  seBus=ac.createGain(); seBus.gain.value=OPT.se; seBus.connect(master);
}
// 短い音を鳴らす(効果音用): 波形・音の高さ(MIDI)・開始のずれ・長さ・音量
function tone(t,type,n,dt,dur,vol,slideTo){
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(mtof(n),t+dt);
  if(slideTo!=null)o.frequency.exponentialRampToValueAtTime(mtof(slideTo),t+dt+dur);
  o.connect(g);g.connect(seBus);env(g,t+dt,.004,dur,vol);o.start(t+dt);o.stop(t+dt+dur+.05);
}
const MUSIC=new Set(['kick','snare','hat','bass','arp','pad','lead']);
function env(g,t,a,d,peak){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.001,t+a+d)}
function noiseBuf(){const b=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
let NB=null;
function play(ev,t,bus){ // bus = 曲の音をつなぐ先(なければ master)。ライブ準備のサビ(12/28)で使う
  if(!ac) return;
  // ===== 効果音 =====
  if(!MUSIC.has(ev.type)&&ev.type!=='tap'&&ev.type!=='skill'){
    const T=ev.type;
    if(T==='hitP'){play({type:'tap'},t);tone(t,'sine',91,0,.09,.16)}          // PERFECT: 高く澄んだ音
    else if(T==='hitG'){play({type:'tap'},t);tone(t,'sine',86,0,.07,.11)}     // GREAT
    else if(T==='hitD'){play({type:'tap'},t)}                                 // GOOD
    else if(T==='miss'){tone(t,'triangle',45,0,.16,.22,38)}                   // MISS: 低くにぶい音
    else if(T==='lvup'){[0,7,12,19].forEach((k,i)=>tone(t,'square',76+k,i*.045,.12,.06))}
    else if(T==='win'){[0,4,7,12,16].forEach((k,i)=>tone(t,'sine',72+k,i*.07,.3,.18))}
    else if(T==='lose'){[7,3,0].forEach((k,i)=>tone(t,'triangle',67+k,i*.12,.25,.16))}
    else if(T==='click'){tone(t,'sine',84,0,.05,.08)}
    else if(T==='fever'){[0,4,7,11,12,16,19,24].forEach((k,i)=>tone(t,'square',67+k,i*.035,.14,.05))}
    else if(T==='sparkle'){[0,7,12].forEach((k,i)=>tone(t,'sine',(ev.n||84)+k,i*.05,.2,.1))}
    else if(T==='fanfare'){[[60,64,67],[62,65,69],[64,67,72,76]].forEach((ch,i)=>ch.forEach(n=>tone(t,'square',n+12,i*.18,i===2?.7:.16,.05)))}
    return;
  }
  const g=ac.createGain(); g.connect(MUSIC.has(ev.type)?(bus||master):seBus);
  if(ev.type==='kick'){const o=ac.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);o.connect(g);env(g,t,.002,.2,.9);o.start(t);o.stop(t+.25)}
  else if(ev.type==='snare'||ev.type==='hat'||ev.type==='tap'){
    const s=ac.createBufferSource();s.buffer=NB||(NB=noiseBuf());const f=ac.createBiquadFilter();
    f.type='highpass';f.frequency.value=ev.type==='snare'?1200:ev.type==='tap'?3000:7000;
    s.connect(f);f.connect(g);env(g,t,.001,ev.type==='snare'?.15:ev.open?.11:.04,ev.type==='snare'?.45:ev.type==='tap'?.35:ev.open?.16:.12);s.start(t);s.stop(t+.2)}
  else if(ev.type==='lead'){ // メロディ: 少しビブラートをかける
    const o=ac.createOscillator(),lfo=ac.createOscillator(),lg=ac.createGain();o.type=ev.w;o.frequency.value=mtof(ev.n);
    lfo.frequency.value=5.5;lg.gain.value=mtof(ev.n)*.006;lfo.connect(lg);lg.connect(o.frequency);
    const f=ac.createBiquadFilter();f.frequency.value=2800;o.connect(f);f.connect(g);
    env(g,t,.01,BEAT*.45,ev.w==='triangle'?.13:.06);o.start(t);lfo.start(t);o.stop(t+BEAT*.55);lfo.stop(t+BEAT*.55)}
  else if(ev.type==='bass'){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=mtof(ev.n);const f=ac.createBiquadFilter();f.frequency.value=600;o.connect(f);f.connect(g);env(g,t,.005,.18,.3);o.start(t);o.stop(t+.22)}
  else if(ev.type==='arp'){const o=ac.createOscillator();o.type='square';o.frequency.value=mtof(ev.n);o.connect(g);env(g,t,.003,.1,.07);o.start(t);o.stop(t+.12)}
  else if(ev.type==='pad'){for(const n of ev.ns){const o=ac.createOscillator();o.type='triangle';o.frequency.value=mtof(n+12);o.connect(g)
    ;o.start(t);o.stop(t+BEAT*4)}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08,t+.1);g.gain.linearRampToValueAtTime(0,t+BEAT*4)}
  else if(ev.type==='skill'){[0,4,7,12].forEach((k,i)=>{const o=ac.createOscillator(),gg=ac.createGain();o.type='sine';o.frequency.value=mtof(72+k);o.connect(gg);gg.connect(seBus);env(gg,t+i*.05,.005,.25,.25);o.start(t+i*.05);o.stop(t+i*.05+.3)})}
}

