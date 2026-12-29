// BEAT GATE のサービスワーカー(https のときだけ動く。PCの localhost では使わない → home.js)
// 12/26 オフライン対応: 下の FILES(ゲームに要る全部のファイル)をスマホに保存して、そこから出す。
//   - FILES は tools/make_offline.py が作る(ファイルごとの短いハッシュ付き)。手で書きかえない
//   - 保存は画面から 'fill' と言われたら始める。ハッシュが変わったファイルだけ取り直す(更新が少しで済む)
//   - 保存した物を先に使う(電波が悪くても速い)。更新は、新しい sw.js が来て保存し直したあと、次に開いたときから
//   - 曲(<audio>)は「途中から読む」(Range)で来るので、保存した曲から切り出して返す
//   - フォント(Google Fonts)は一度読めたら保存しておく
//   - 取りに行くときは ?v=ハッシュ を付ける(曲を再生中の<audio>と同じURLだとブラウザが待たされて失敗した・公開先の古い物を避ける)
//   前の版(ネット優先・一度読んだ物だけ保存)は backup/sw_before_offline.js
// @@FILES@@
const VER='0e79c46483', FILES=[
['stage.html','1ae2ae895c'],
['manifest.webmanifest','6f7fbecd6c'],
['css/style.css','199dc81e11'],
['js/audio.js','fb2e833ab3'],
['js/balance.js','dfc9d55190'],
['js/cards.js','2366b07a5b'],
['js/chars.js','8d6e96e50f'],
['js/data.js','9442f7e3d4'],
['js/deck.js','c9cb09e858'],
['js/draw.js','fc95614b10'],
['js/engine.js','dc08d3b34b'],
['js/gacha.js','839f04b0aa'],
['js/home.js','0c6fa0b0ee'],
['js/live.js','620cbe1564'],
['js/missions.js','2eefd63d41'],
['js/save.js','733be491fb'],
['js/skills.js','a336d0e01b'],
['js/songs.js','ae06c3b308'],
['images/backgrounds/live-night-stage.webp','1144a7893e'],
['images/backgrounds/live-school-festival.webp','73b58ab268'],
['images/backgrounds/live-sunset-rooftop.webp','8db10c39f2'],
['images/cards/approved.json','436d909917'],
['images/cards/hiyori/approved/hiyori-1-improv-gloves-palm.webp','6190e3fa92'],
['images/cards/hiyori/approved/hiyori-2-ritsu-diagonal-reach.webp','ad26867021'],
['images/cards/hiyori/approved/hiyori-3-spring-plum-festival.webp','e1d3fd2463'],
['images/cards/hiyori/approved/hiyori-4-black-cape-confetti-turn.webp','18b4ddf0b4'],
['images/cards/hiyori/approved/hiyori-5-easter-bunny-egg-paint.webp','128f796110'],
['images/cards/hiyori/thumb/hiyori-1-improv-gloves-palm.webp','365fa1777d'],
['images/cards/hiyori/thumb/hiyori-2-ritsu-diagonal-reach.webp','638675100a'],
['images/cards/hiyori/thumb/hiyori-3-spring-plum-festival.webp','16c701e39a'],
['images/cards/hiyori/thumb/hiyori-4-black-cape-confetti-turn.webp','cfa528ad9b'],
['images/cards/hiyori/thumb/hiyori-5-easter-bunny-egg-paint.webp','defbc6c04b'],
['images/cards/mio/approved/mio-1-echo-step.webp','d98b1a29a0'],
['images/cards/mio/approved/mio-2-tsumugi-lakeview-diagonal.webp','897caa4dcb'],
['images/cards/mio/approved/mio-3-spring-coral-jacket-breeze.webp','4b7f3c863d'],
['images/cards/mio/approved/mio-4-black-vest-white-steps.webp','b5aeb80786'],
['images/cards/mio/approved/mio-5-retro-kissaten-pour.webp','8a366a6f20'],
['images/cards/mio/thumb/mio-1-echo-step.webp','8dc4efdb54'],
['images/cards/mio/thumb/mio-2-tsumugi-lakeview-diagonal.webp','fa7518e5dc'],
['images/cards/mio/thumb/mio-3-spring-coral-jacket-breeze.webp','4f61a75990'],
['images/cards/mio/thumb/mio-4-black-vest-white-steps.webp','3e83c7acbd'],
['images/cards/mio/thumb/mio-5-retro-kissaten-pour.webp','453b604665'],
['images/cards/rena/approved/rena-1-greenhouse-mic.webp','e05f147cf1'],
['images/cards/rena/approved/rena-2-sayo-garden-piano.webp','ac288f7a89'],
['images/cards/rena/approved/rena-3-spring-strawberry-gift.webp','17624d6df4'],
['images/cards/rena/approved/rena-4-black-olive-ribbon.webp','485d014a6b'],
['images/cards/rena/approved/rena-5-cafe-parfait.webp','e84cc7555a'],
['images/cards/rena/thumb/rena-1-greenhouse-mic.webp','b1884788b4'],
['images/cards/rena/thumb/rena-2-sayo-garden-piano.webp','761f3554fc'],
['images/cards/rena/thumb/rena-3-spring-strawberry-gift.webp','41906f1f68'],
['images/cards/rena/thumb/rena-4-black-olive-ribbon.webp','e62cf5a195'],
['images/cards/rena/thumb/rena-5-cafe-parfait.webp','a0696db38a'],
['images/cards/ritsu/approved/ritsu-1-live-glance-grip-sing.webp','0d55f9a890'],
['images/cards/ritsu/approved/ritsu-2-hiyori-rooftop-expression-duet.webp','2ebc68e68f'],
['images/cards/ritsu/approved/ritsu-3-spring-ume-turn.webp','95cc2c1c35'],
['images/cards/ritsu/approved/ritsu-4-black-cape-reach-close-side-five-original.webp','bae1beb049'],
['images/cards/ritsu/approved/ritsu-5-patisserie-serving-order.webp','0b6c0e0f11'],
['images/cards/ritsu/thumb/ritsu-1-live-glance-grip-sing.webp','b08e91cf0d'],
['images/cards/ritsu/thumb/ritsu-2-hiyori-rooftop-expression-duet.webp','36f5dac6ba'],
['images/cards/ritsu/thumb/ritsu-3-spring-ume-turn.webp','ada747cbb8'],
['images/cards/ritsu/thumb/ritsu-4-black-cape-reach-close-side-five-original.webp','87325244b9'],
['images/cards/ritsu/thumb/ritsu-5-patisserie-serving-order.webp','f237ea2486'],
['images/cards/sayo/approved/sayo-1-recital-front-threequarter.webp','2f2b23aa3b'],
['images/cards/sayo/approved/sayo-2-rena-garden-keys-wide.webp','f2302dbc9e'],
['images/cards/sayo/approved/sayo-3-spring-strawberry-berry.webp','bd2fa72d34'],
['images/cards/sayo/approved/sayo-4-black-sash-window-stair.webp','633214a6bd'],
['images/cards/sayo/approved/sayo-5-easter-bunny-arch-turn-pause.webp','773ea8477b'],
['images/cards/sayo/thumb/sayo-1-recital-front-threequarter.webp','637c517193'],
['images/cards/sayo/thumb/sayo-2-rena-garden-keys-wide.webp','c661f76e32'],
['images/cards/sayo/thumb/sayo-3-spring-strawberry-berry.webp','cc61b43d79'],
['images/cards/sayo/thumb/sayo-4-black-sash-window-stair.webp','826b681f1f'],
['images/cards/sayo/thumb/sayo-5-easter-bunny-arch-turn-pause.webp','c32396f665'],
['images/cards/tsumugi/approved/tsumugi-1-city.webp','4acb41ab4c'],
['images/cards/tsumugi/approved/tsumugi-2-mio-back-to-back-spotlight.webp','31ef777da8'],
['images/cards/tsumugi/approved/tsumugi-3-spring-fresh-leaves-steps.webp','a60cd61f9b'],
['images/cards/tsumugi/approved/tsumugi-4-black-vest-light-turn-half-up.webp','5bba20b286'],
['images/cards/tsumugi/approved/tsumugi-5-easter-bunny-garden-egg.webp','3846699c45'],
['images/cards/tsumugi/thumb/tsumugi-1-city.webp','01639f087a'],
['images/cards/tsumugi/thumb/tsumugi-2-mio-back-to-back-spotlight.webp','c32fe3770e'],
['images/cards/tsumugi/thumb/tsumugi-3-spring-fresh-leaves-steps.webp','d1d2c7a1b4'],
['images/cards/tsumugi/thumb/tsumugi-4-black-vest-light-turn-half-up.webp','04802ba448'],
['images/cards/tsumugi/thumb/tsumugi-5-easter-bunny-garden-egg.webp','47e4aee56b'],
['images/characters/sprites/hiyori/aurora.png','e96c68804f'],
['images/characters/sprites/hiyori/uniform.png','e3d93f8fd7'],
['images/characters/sprites/mio/aurora.png','5e9c8a163e'],
['images/characters/sprites/mio/uniform.png','309793aa4e'],
['images/characters/sprites/rena/aurora.png','bfe8c2adb4'],
['images/characters/sprites/rena/uniform.png','a0aec468bc'],
['images/characters/sprites/ritsu/aurora.png','29154ab4fd'],
['images/characters/sprites/ritsu/uniform.png','6219b43183'],
['images/characters/sprites/sayo/aurora.png','6b28fd1e94'],
['images/characters/sprites/sayo/uniform.png','afa6c03548'],
['images/characters/sprites/tsumugi/aurora.png','a773a6f7d9'],
['images/characters/sprites/tsumugi/uniform.png','f3faecf35a'],
['images/chibi/cards/hiyori_3.webp','497382e298'],
['images/chibi/cards/hiyori_4.webp','d5396538c4'],
['images/chibi/cards/hiyori_5.webp','ccd1100d11'],
['images/chibi/cards/hiyori_sr.webp','65ed237818'],
['images/chibi/cards/hiyori_ur.webp','5e28593244'],
['images/chibi/cards/mio_3.webp','93b0e894a7'],
['images/chibi/cards/mio_4.webp','300a9fec12'],
['images/chibi/cards/mio_5.webp','7864229789'],
['images/chibi/cards/mio_sr.webp','12be7bf21e'],
['images/chibi/cards/mio_ur.webp','fe230d2e47'],
['images/chibi/cards/rena_3.webp','db87d514a2'],
['images/chibi/cards/rena_4.webp','75589c6036'],
['images/chibi/cards/rena_5.webp','43d52e3838'],
['images/chibi/cards/rena_sr.webp','96625228f7'],
['images/chibi/cards/rena_ur.webp','4c06e56c1b'],
['images/chibi/cards/ritsu_3.webp','1d822af2db'],
['images/chibi/cards/ritsu_4.webp','a607906ea3'],
['images/chibi/cards/ritsu_5.webp','e482d7ef03'],
['images/chibi/cards/ritsu_sr.webp','a5eb069d7b'],
['images/chibi/cards/ritsu_ur.webp','7afc0a9538'],
['images/chibi/cards/sayo_3.webp','ed0ee366bb'],
['images/chibi/cards/sayo_4.webp','cf60824b20'],
['images/chibi/cards/sayo_5.webp','4bcf4c0848'],
['images/chibi/cards/sayo_sr.webp','4008fd44c0'],
['images/chibi/cards/sayo_ur.webp','5fd11cdd21'],
['images/chibi/cards/tsumugi_3.webp','b05ec2624d'],
['images/chibi/cards/tsumugi_4.webp','07822459f7'],
['images/chibi/cards/tsumugi_5.webp','79a8062833'],
['images/chibi/cards/tsumugi_sr.webp','7235b47e47'],
['images/chibi/cards/tsumugi_ur.webp','0a3351c52e'],
['images/chibi/hiyori.webp','240b677456'],
['images/chibi/mio.webp','cf996d3f82'],
['images/chibi/rena.webp','c1db1b861b'],
['images/chibi/ritsu.webp','e3f449e0ff'],
['images/chibi/sayo.webp','50a0aba671'],
['images/chibi/tsumugi.webp','2864921176'],
['images/howto/deck.webp','46c2a87b7c'],
['images/howto/field.webp','0bfb6f0d1d'],
['images/howto/flow.webp','ef08c8bf2c'],
['images/howto/gacha.webp','04072f4872'],
['images/howto/hold.webp','59c53ecf5e'],
['images/howto/notes.webp','2cc596c96d'],
['images/howto/status.webp','ded4be114d'],
['images/icons/icon-180.png','384b55c48c'],
['images/icons/icon-192.png','e7559eefd1'],
['images/icons/icon-512.png','00093fb707'],
['images/logos/beat-gate-logo-harmony.png','a5b04054c7'],
['images/title/beat-gate-title-clubroom-night-landscape.png','6ae5285879'],
['images/title/beat-gate-title-night-stairs-landscape.png','53bcf9396b'],
['images/title/beat-gate-title-night-threshold-landscape.png','f2d2c0cfd5'],
['images/title/beat-gate-title-night-window-landscape.png','8317acf4fa'],
['music/aoi-sora-takeoff.mp3','86455ec82d'],
['music/bitter-sugar.mp3','282571dce6'],
['music/freedom-kawaii.mp3','e4ffd2bb6d'],
['music/gekkou-megami.mp3','fc9ff777f2'],
['music/invisible-connect.mp3','b7f4167b84'],
['music/level-up.mp3','d87ed179ed'],
['music/luminous-draw.mp3','dcd74ee686'],
['music/morning-menu.mp3','9b4eaae32a'],
['music/mutsu-no-hohaba.mp3','97567c89a3']];
// @@END@@
const C_FILES='beatgate-files', C_FONT='beatgate-fonts', C_META='beatgate-meta';
const BASE=new URL('./',self.location).href;
const HASH=Object.fromEntries(FILES); // path → hash
const keyOf=url=>{const u=new URL(url); u.search=''; u.hash=''; let p=decodeURIComponent(u.href.slice(BASE.length)); return p===''?'stage.html':p};
const CORE=FILES.map(f=>f[0]).filter(p=>!/^(images|music)\//.test(p));

async function getMeta(){const m=await (await caches.open(C_META)).match('hashes'); return m?await m.json():{}}
async function setMeta(o){await (await caches.open(C_META)).put('hashes',new Response(JSON.stringify(o)))}
let filling=null;
// 1つのファイルを取って保存する。同じファイルを同時に2回取りに行かない(保存の途中と、ページが曲を鳴らすときが重なっても1回)
const storing={};
function store(p,meta){
  return storing[p]||(storing[p]=(async()=>{
    const cache=await caches.open(C_FILES);
    for(let k=0;k<3;k++){ // 途中で切れたら少し待って取り直す(3回まで)
      try{ const r=await fetch(BASE+encodeURI(p)+'?v='+HASH[p],{cache:'no-store'}); if(!r.ok||r.status!==200) throw 0;
        await cache.put(BASE+encodeURI(p),r);
        const m=meta||await getMeta(); m[p]=HASH[p]; if(!meta) await setMeta(m); return true
      }catch(_){ await new Promise(z=>setTimeout(z,800*(k+1))) } }
    return false })().finally(()=>delete storing[p]));
}
async function fill(report){
  const cache=await caches.open(C_FILES), meta=await getMeta();
  const want=FILES.map(f=>f[0]);
  // 要らなくなったファイルを消す
  for(const p of Object.keys(meta)) if(!(p in HASH)){await cache.delete(BASE+encodeURI(p)); delete meta[p]}
  const todo=want.filter(p=>meta[p]!==HASH[p]);
  todo.sort((a,b)=>CORE.includes(b)-CORE.includes(a)); // プログラムを先に
  let done=want.length-todo.length, fail=0;
  report({done,total:want.length,fail});
  let i=0;
  const worker=async()=>{ while(i<todo.length){ const p=todo[i++];
    const ok=await store(p,meta); if(ok) meta[p]=HASH[p];
    ok?done++:fail++;
    if((done+fail)%5===0) await setMeta(meta);
    report({done,total:want.length,fail}); } };
  await Promise.all([worker(),worker(),worker()]);
  await setMeta(meta);
  const res={done,total:want.length,fail,ok:fail===0&&done===want.length,ver:VER};
  report(res); return res;
}
async function broadcast(msg){for(const c of await self.clients.matchAll({includeUncontrolled:true})) c.postMessage(msg)}

self.addEventListener('install',e=>{
  // プログラム(html/js/css)だけは入れてから入れかわる(絵と曲はあとで 'fill' で)
  e.waitUntil((async()=>{ if(FILES.length){ const cache=await caches.open(C_FILES), meta=await getMeta();
    await Promise.all(CORE.filter(p=>meta[p]!==HASH[p]).map(async p=>{const r=await fetch(BASE+encodeURI(p)+'?v='+HASH[p],{cache:'no-store'}); if(r.ok){await cache.put(BASE+encodeURI(p),r); meta[p]=HASH[p]}}));
    await setMeta(meta) } await self.skipWaiting() })());
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(![C_FILES,C_FONT,C_META].includes(k)) await caches.delete(k); // 前の版(beatgate-v1)を消す
  await self.clients.claim() })()));
self.addEventListener('message',e=>{
  if(e.data==='fill'){ if(!filling) filling=fill(s=>broadcast({type:'offline',...s})).finally(()=>filling=null); e.waitUntil(filling) }
  if(e.data==='status') e.waitUntil((async()=>{const meta=await getMeta(); const want=FILES.map(f=>f[0]); const done=want.filter(p=>meta[p]===HASH[p]).length;
    broadcast({type:'offline',done,total:want.length,fail:0,ok:done===want.length,ver:VER,idle:!filling})})());
});

async function ranged(req,res){
  const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||''); const b=await res.blob(), size=b.size;
  if(!m) return new Response(b,{status:200,headers:{'Content-Type':res.headers.get('Content-Type')||'',
    'Content-Length':String(size),'Accept-Ranges':'bytes'}});
  let s=m[1]!==''?+m[1]:Math.max(0,size-(+m[2])), en=m[1]!==''&&m[2]!==''?Math.min(+m[2],size-1):size-1;
  if(s>=size) return new Response('',{status:416,headers:{'Content-Range':`bytes */${size}`}});
  return new Response(b.slice(s,en+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg',
    'Content-Range':`bytes ${s}-${en}/${size}`,'Content-Length':String(en-s+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=req.url;
  if(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url)){ // フォント: 保存した物 → なければ取って保存
    e.respondWith((async()=>{const c=await caches.open(C_FONT); const hit=await c.match(req); if(hit) return hit;
      const r=await fetch(req); if(r.ok||r.type==='opaque') c.put(req,r.clone()); return r})()); return }
  if(!url.startsWith(BASE)) return;
  const key=keyOf(url);
  if(!(key in HASH)){ // リストにない物(カードの絵のフォルダ一覧など): ネット → だめなら保存した物
    e.respondWith(fetch(req).catch(async()=>{const h=await caches.match(req,{ignoreSearch:true}); if(h) return h; return new Response('',{status:504})})); return }
  e.respondWith((async()=>{
    const hit=await (await caches.open(C_FILES)).match(BASE+encodeURI(key));
    if(hit) return req.headers.has('range')?ranged(req,hit):hit;
    // 曲はまだ保存していなければ、先に全部取って保存してからそこから出す(<audio>が少しずつ読む通信を作らない)
    if(/^music\//.test(key)&&await store(key)){ const h=await (await caches.open(C_FILES)).match(BASE+encodeURI(key)); if(h) return req.headers.has('range')?ranged(req,h):h }
    return fetch(req);
  })());
});
