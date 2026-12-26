// ===== songs.js: ステージ(曲)のデータと譜面づくり =====
// 読み込む順番は stage.html の <script src> の順(前のファイルの物を使う)
// ===== ステージ(楽曲)データ =====
// 曲はすべてオリジナル。テンポ・コード進行・構成からWebAudioで合成する
const LEAD=2.0, LANES=2; // LEAD: 曲開始までの待ち秒数 / ノーツは2レーン
// mods(曲全体のステージ効果)と parts(4つのセクション。それぞれ独自のステージ効果を上乗せ)
//   効果の種類: memScore=キャラ別のスキル効果倍率(スコア・ボルテージ・メンタル回復・APの量), hand=手札枚数, missDmg=ミスのメンタルダメージ倍率,
//   startAp=開始AP(曲全体のみ), noteAp=ノーツAP倍率, costPlus=全スキルのコスト増, drainX=メンタル自然減少の倍率,
//   skillMul=スキルスコア倍率, voltX=ボルテージ獲得倍率, noteScore=ノーツスコア倍率, regen=毎秒メンタル回復
//   セクションの効果は曲全体の効果を上書きする(同じ種類なら置きかわる)
// mood(ムード値): [小節, 値0〜100] の階段。その小節から次の段まで同じ値で、段の境目で一気に変わる(12/08 大胆に)
//   ムードが低い(しっとり)ほどボーカル、高い(ノリノリ)ほどダンスが基礎スコアに効く
const STAGES=[
  // ===== 六つの歩幅(仮): 音源ファイルを再生する曲 =====
  // bpm・offset(最初の拍の秒)は音源を解析して決めた。譜面(chart)も音の立ち上がりから作った [秒, レーン, 秒, レーン, ...]
  {id:'h1', name:'六つの歩幅（仮）', bg:'night-stage', bpm:132.3, offset:.22, len:90, lv:2, drain:1.5, center:'tsumugi',
    audio:'music/mutsu-no-hohaba.mp3',
    chart:[10.197,1,10.878,1,11.104,0,11.558,1,11.785,1,12.011,0,13.372,1,14.279,0,14.732,1,15.64,1,16.547,1,17,0,17.227,1,17.454,1,17.907,0,18.361,1,19.041,0,19.268,0,19.721,0,20.175,0,20.628,0,21.082,1,21.535,1,21.989,1,22.442,0,22.669,0,23.349,1,23.803,1,24.256,0,24.483,0,24.71,0,25.163,0,25.617,1,28.111,1,28.565,1,28.791,0,29.018,0,29.698,0,29.925,1,30.605,1,31.513,0,32.193,1,32.42,0,32.873,1,33.327,0,33.78,0,34.234,1,34.687,0,35.367,1,35.594,0,36.048,1,36.501,1,36.955,0,37.181,1,37.862,0,38.315,1,39.676,0,39.903,1,40.129,0,41.036,0,41.49,1,41.943,1,43.304,0,43.757,0,43.757,1,44.438,0,44.664,1,45.118,0,45.345,0,45.571,1,46.025,1,46.252,1,46.479,1,46.932,0,47.159,1,47.386,0,47.386,1,47.839,0,48.066,1,48.293,0,48.746,1,48.973,0,49.2,0,49.2,1,49.653,0,49.88,1,50.107,0,50.56,1,50.787,1,51.014,0,51.24,1,51.694,1,52.147,1,55.549,0,56.229,1,56.683,0,57.363,0,57.59,1,58.497,0,59.177,0,59.63,0,59.857,0,60.311,1,60.537,1,60.991,0,61.671,1,63.485,0,63.939,0,64.166,1,64.392,0,66.206,0,66.433,0,67.113,0,67.34,1,67.794,1,68.247,0,68.927,0,69.154,1,69.381,0,70.288,1,70.742,0,70.968,0,71.195,0,71.649,0,72.102,1,72.556,0,72.782,0,73.009,0,73.236,1,73.689,1,73.916,1,74.37,0,74.823,1,75.05,1,75.503,0,75.73,0,75.957,0,76.41,0,76.637,0,76.864,0,77.318,1,77.544,0,77.771,1,78.225,1,78.451,0,78.678,1,79.132,1,79.358,0,79.585,1,80.039,1,80.265,0,80.492,1,80.946,1,81.399,1,81.626,0,82.079,1],
    sections:[[14,'A'],[10,'B'],[16,'fever'],[1,'B'],[8,'fever'],[0.6,'outro']],
    calc:{vo:.5,da:.2,vi:.3}, mods:{}, rank:[34500,19000,12500], rankD:{hard:[30500,17000,11000]}, // ランクはコンボ倍率を入れたあとのシミュレーター(最初の6枚・各100回)で決め直した(12/17)
    mood:[[0,20],[4,35],[8,15],[12,40],[14,55],[18,70],[20,45],[22,75],[24,95],[26,80],[28,100],[30,85],[32,100],[36,70],[38,90],[40,10],[41,90],[43,100],[44,75],[45,100],[46,80],[47,100],[49,40]],
    parts:[
      {name:'ひとりの一歩',   bars:14,  mods:{drainX:0.6}},
      {name:'並んで歩く',     bars:10,  mods:{noteAp:1.2}},
      {name:'六つの歩幅',     bars:16,  mods:{skillMul:1.2, drainX:1.6}},
      {name:'同じステージへ', bars:9.6, mods:{memScore:{tsumugi:1.5}, drainX:1.8}}]},
  // ===== 月光女神: 音源ファイルの曲(12/16 追加) =====
  // bpm 99.3・最初の小節の頭 2.088秒(1拍目は0.275秒、その3拍あとにベースが入るところを小節の頭にした)。譜面は8分音符の位置から強い音を選び、近くの音の立ち上がりにぴったり合わせた(前半はテンポが少しゆれるため)
  {id:'h2', name:'月光女神', bg:'night-stage', bpm:99.3, offset:2.088, len:96.4, lv:2, center:'rena',
    audio:'music/gekkou-megami.mp3',
    chart:[5.492,0,6.56,0,8.406,0,8.696,0,9.938,0,11.471,1,12.074,0,12.992,0,13.595,0,14.512,0,14.826,0,15.105,0,16.625,0,17.229,1,18.75,0,19.087,0,19.702,0,19.958,0,21.827,1,22.047,1,22.291,0,24.114,0,24.543,0,25.937,0,26.842,1,27.446,0,28.41,0,28.572,0,28.909,0,29.278,0,30.987,0,31.44,0,32.206,1,32.52,0,33.414,0,33.89,1,34.609,1,34.934,1,35.817,0,36.444,0,37.477,0,37.976,0,38.243,0,38.87,1,39.486,0,40.356,0,41.703,0,42.017,0,42.504,0,42.783,0,43.712,0,44.025,0,44.292,0,44.919,0,45.534,1,46.15,0,46.452,1,46.719,0,47.38,1,48.599,1,49.215,1,49.505,1,49.818,1,50.097,1,50.422,0,50.736,0,51.026,1,52.245,1,52.547,0,53.441,1,53.766,1,54.335,1,54.66,1,54.973,0,55.263,0,55.867,1,56.494,0,56.738,1,57.075,1,58.282,1,58.584,0,59.13,1,59.49,1,59.78,1,60.697,1,61.336,0,61.579,1,61.893,1,62.241,1,62.508,1,62.798,1,63.123,1,63.437,0,64.331,1,64.923,0,65.225,1,65.538,1,65.794,1,66.746,1,67.349,0,67.953,1,68.557,1,69.103,1,69.462,0,69.764,1,70.322,1,70.693,0,71.471,1,71.889,1,72.179,1,72.783,1,73.073,1,73.677,0,73.979,1,74.594,1,74.873,1,75.128,1,76.08,1,76.405,1,76.997,0,77.624,1,77.926,0,78.518,1,78.832,1,79.424,0,80.039,1,80.329,1,80.898,1,81.235,1,81.85,1,82.454,1,82.756,1,83.081,0,83.638,1,85.461,0,86.042,1,87.307,0,88.538,0,89.803,0,90.604,0,93.333,0,93.669,0,95.666,0],
    sections:[[4,'intro'],[8,'A'],[6,'B'],[16,'fever'],[5,'outro']],
    calc:{vo:.6,da:.1,vi:.3}, mods:{}, rank:[35000,20000,12500], rankD:{hard:[35000,17500,12000]}, // ランクはコンボ倍率を入れたあとのシミュレーター(最初の6枚・各100回)で決め直した(12/17)
    mood:[[0,10],[4,20],[8,30],[12,40],[14,55],[16,35],[18,75],[22,60],[24,85],[26,70],[28,95],[30,80],[32,100],[34,30],[37,10]],
    parts:[
      {name:'眠れない夜', bars:12, mods:{regen:.3}},
      {name:'星屑の願い', bars:6,  mods:{noteAp:1.2, drainX:0.6}},
      {name:'月光女神',   bars:16, mods:{memScore:{rena:1.5}, skillMul:1.2, drainX:1.5}},
      {name:'夜明け前',   bars:5,  mods:{memScore:{tsumugi:1.5}, drainX:1.2}}]},
  // ===== ビターシュガー: 音源ファイルの曲(12/16 追加) =====
  // bpm 114.85・最初の小節の頭 1.97秒(その前はピアノの短い前ふり)。テンポが少しゆれるので、譜面は拍を1つずつ追いかけて8分の位置を出し、近くの音の立ち上がりに合わせた
  {id:'h3', name:'ビターシュガー', bg:'sunset-rooftop', bpm:114.85, offset:1.97, len:77.2, lv:2, center:'hiyori',
    audio:'music/bitter-sugar.mp3',
    chart:[1.95,0,2.485,0,4.04,0,5.631,0,6.153,0,7.721,0,7.964,1,8.243,1,9.021,0,9.822,0,10.333,0,11.401,0,12.179,0,13.514,0,13.781,1,14.013,1,14.559,0,15.592,1,16.405,0,16.649,0,17.45,0,18.239,0,18.75,0,19.04,0,19.307,0,20.364,0,21.409,0,21.664,0,22.465,0,22.721,1,22.883,0,23.232,1,23.975,1,24.207,1,25.089,0,26.134,0,26.54,1,27.469,0,27.736,0,27.968,0,28.514,0,29.048,1,29.292,1,29.838,0,30.093,0,31.951,0,32.194,0,32.705,0,32.996,0,33.251,0,33.762,1,34.83,0,35.097,0,36.003,1,36.571,1,36.815,0,37.071,0,38.092,1,38.51,0,39.033,0,39.3,1,39.799,1,40.333,0,40.879,0,41.32,0,41.657,1,42.179,0,42.446,1,42.969,1,43.224,1,43.758,1,44.002,1,44.28,1,44.791,1,45.337,1,45.859,1,46.382,1,46.614,0,46.916,0,47.438,1,47.961,1,48.472,1,49.273,0,49.54,1,49.807,0,50.074,1,50.596,1,51.107,0,51.653,0,51.873,1,52.419,1,53.232,1,53.464,1,53.754,1,53.998,0,54.277,1,54.799,1,55.333,1,55.867,1,56.099,1,56.378,1,56.912,1,57.144,0,57.411,1,57.969,1,58.491,1,58.723,0,59.025,1,59.257,0,60.082,1,60.604,1,61.127,0,61.661,1,62.183,1,62.45,0,62.705,1,63.228,1,63.437,1,63.762,0,64.273,0,65.608,0,66.339,1,67.57,0,68.499,0,68.743,1,70.333,1,71.901,1,72.446,1,74.025,0,74.815,1,75.082,1,76.138,0],
    sections:[[2,'intro'],[6,'A'],[11,'B'],[11,'fever'],[6,'outro']],
    calc:{vo:.4,da:.2,vi:.4}, mods:{}, rank:[38500,20000,12500], rankD:{hard:[31000,17500,10500]}, // シミュレーター(コンボ倍率入り・各100回): ふつうLv1 11,600 / 上手Lv1 16,000 / 上手・最大育成 34,000
    mood:[[0,10],[2,25],[5,35],[8,45],[12,25],[13,55],[16,65],[18,20],[19,85],[22,70],[24,95],[27,80],[28,100],[30,35],[33,60],[35,15]],
    parts:[
      {name:'初めて会った日',       bars:8,  mods:{drainX:0.6}},
      {name:'それは恋だよ',         bars:11, mods:{memScore:{mio:1.5}, noteAp:1.2}},
      {name:'ビターシュガー',       bars:11, mods:{memScore:{hiyori:1.5}, skillMul:1.2, drainX:1.5}},
      {name:'君という名のフレーバー', bars:6,  mods:{drainX:1.2}}]},
  // ===== 青い空へ Take off: 音源ファイルの曲(12/16 追加) =====
  // bpm 90(テンポはゆれない)・最初の小節の頭 2.008秒(最初の3拍はギターの前ふり)。譜面は8分音符の位置から強い音を選び、近くの音の立ち上がりに合わせた
  {id:'h4', name:'青い空へ Take off', bg:'school-festival', bpm:90, offset:2.008, len:90, lv:2, center:'mio',
    audio:'music/aoi-sora-takeoff.mp3',
    chart:[3.332,0,4.005,0,5.341,0,6.014,1,8.011,0,8.348,0,9.346,1,10.681,1,11.343,1,11.68,1,14.002,1,14.675,0,15,0,15.337,0,16.01,0,16.985,1,18.007,0,19.342,0,20.004,0,21.339,0,22.338,1,22.674,1,24.009,1,24.671,0,25.333,1,25.67,0,26.006,1,26.68,0,27.341,1,28.003,1,28.677,0,29.338,1,30.012,0,30.674,0,31.347,0,32.009,0,32.67,1,33.344,1,34.656,1,35.341,1,36.003,1,36.339,1,36.676,1,37.338,0,37.988,1,38.673,1,39.346,0,39.671,0,40.008,0,40.647,0,41.343,0,42.005,1,42.678,0,43.677,0,44.013,0,44.339,1,44.675,1,45.337,1,45.674,0,46.672,1,47.009,1,48.007,0,48.669,0,48.971,1,49.342,1,49.679,1,50.678,1,51.339,1,51.664,1,52.001,1,52.315,1,52.663,1,53.336,0,54.01,1,54.335,0,54.671,0,55.333,1,56.007,0,56.668,0,57.33,1,57.667,1,58.003,0,58.665,1,58.99,1,59.339,0,59.675,0,60.674,1,60.999,1,61.336,0,62.009,1,62.671,1,63.332,0,64.006,1,64.668,0,65.004,1,65.341,0,66.003,0,66.305,1,66.676,1,67.338,0,68,1,68.673,1,69.01,1,69.335,0,70.008,1,70.67,0,71.668,0,72.667,0,73.004,1,73.34,1,73.665,1,75.627,1,76.336,1,77.009,0,77.671,0,78.007,0,78.669,0,79.006,1,80.004,1,80.678,0,81.003,0,81.34,0,81.676,0,82.001,0,83.336,0,83.673,1,84.01,0,84.335,0,84.672,0,85.008,1,86.007,0,86.668,0,87.005,0,87.342,1,88.004,0,88.34,0,89.339,1],
    sections:[[2,'intro'],[6,'A'],[6,'B'],[13,'fever'],[6,'outro']],
    calc:{vo:.3,da:.4,vi:.3}, mods:{}, rank:[32500,18000,12000], rankD:{hard:[29500,15000,10000]}, // シミュレーター(コンボ倍率入り・各100回): ふつうLv1 12,700 / 上手Lv1 16,100 / 上手・最大育成 31,800
    mood:[[0,10],[2,25],[5,35],[8,50],[12,30],[13,55],[14,85],[17,70],[18,90],[22,80],[24,95],[27,40],[28,100],[32,60]],
    parts:[
      {name:'モノクロの空',   bars:8,  mods:{drainX:0.6}},
      {name:'ガラスのかご',   bars:6,  mods:{memScore:{tsumugi:1.5}, noteAp:1.2}},
      {name:'Take off',       bars:13, mods:{memScore:{mio:1.5}, skillMul:1.2, drainX:1.5}},
      {name:'We can fly',     bars:6,  mods:{skillMul:1.3, drainX:1.8}}]},
  // ===== Invisible Connect: 音源ファイルの曲(12/23 追加) =====
  // bpm 90(テンポはゆれない)・最初の小節の頭 0.28秒(前ふり1小節)。約53.6秒の1小節は音が抜けるブレイク、そのあとサビ。譜面は8分音符の位置から強い音を選び、近くの音の立ち上がりに合わせた
  {id:'h5', name:'Invisible Connect', bg:'night-stage', bpm:90, offset:.28, len:89, lv:3, center:'sayo',
    audio:'music/invisible-connect.mp3',
    chart:[1.614,0,2.287,0,2.949,0,3.622,0,4.284,0,5.283,0,5.619,0,5.944,0,6.281,1,7.616,0,8.29,0,8.615,1,8.94,1,9.613,0,10.948,0,12.283,0,12.945,0,13.27,0,14.28,1,14.942,0,15.279,0,15.604,0,16.277,1,16.939,0,17.601,0,18.274,0,18.936,1,19.609,1,19.946,0,20.944,1,22.941,1,23.278,0,23.603,1,23.951,1,24.276,0,24.95,0,25.612,0,26.285,1,26.947,0,27.62,1,28.282,0,28.944,1,29.605,1,30.279,0,30.952,0,31.614,1,32.276,1,32.578,1,33.948,0,34.284,0,34.621,0,34.911,0,35.271,1,35.619,0,36.281,0,36.955,0,37.918,1,38.29,0,38.951,0,39.253,0,39.903,0,40.287,1,40.565,1,41.564,1,41.947,0,42.284,0,42.945,1,43.607,1,44.28,1,44.617,0,45.256,1,45.616,1,45.941,1,46.277,0,46.614,1,47.613,1,48.274,1,48.611,0,48.948,1,49.621,0,50.283,1,50.945,1,51.281,1,51.618,1,52.28,0,53.278,1,54.277,0,55.612,0,56.575,1,56.947,1,57.272,1,57.62,1,57.945,1,58.282,0,58.944,0,59.617,0,59.954,1,60.279,0,60.616,0,60.952,1,61.614,0,62.288,1,62.949,1,63.286,1,63.611,0,63.948,1,64.273,1,64.61,1,64.946,1,65.62,0,65.945,0,66.281,0,67.257,1,67.617,1,67.93,1,68.278,1,68.952,0,69.254,1,69.613,0,69.95,0,70.287,0,70.949,0,71.61,0,71.901,1,72.284,0,72.586,1,72.945,0,73.619,0,73.944,0,74.281,0,74.954,0,75.279,1,75.616,0,76.278,0,76.951,0,77.276,1,77.613,1,77.926,1,78.274,1,78.959,1,79.25,1,79.61,1,80.62,1,80.945,1,81.618,0,81.955,1,82.28,1,82.605,1,82.953,0,83.278,1,84.614,1,85.937,1,86.947,0,87.62,1,88.282,1],
    sections:[[1,'intro'],[11,'A'],[9,'B'],[10,'fever'],[2,'outro']],
    calc:{vo:.4,da:.35,vi:.25}, mods:{}, rank:[34500,18000,11500], rankD:{hard:[31500,16500,9500]}, // シミュレーター(最初の6枚・各100回): ふつうLv1 13,200 / 上手Lv1 18,000 / 上手・最大育成 38,400
    mood:[[0,10],[1,20],[4,30],[8,40],[12,25],[16,45],[20,15],[21,80],[24,70],[26,90],[29,100],[31,30],[32,15]],
    parts:[
      {name:'見えない糸',         bars:12, mods:{drainX:0.7}},
      {name:'崩れゆく世界',       bars:9,  mods:{memScore:{ritsu:1.5}, missDmg:1.5}},
      {name:'Invisible connect',  bars:5,  mods:{memScore:{sayo:1.5}, skillMul:1.2, drainX:1.5}},
      {name:'誰かに届いて',       bars:7,  mods:{skillMul:1.3, drainX:1.8}}]},
  {id:'s1', bg:'school-festival', name:'はじまりのステージ', bpm:140, seed:7, dens:1, lv:1, center:'hiyori',
    prog:[[48,52,55],[43,47,50],[45,48,52],[41,45,48]],
    sections:[[4,'intro'],[12,'A'],[8,'B'],[16,'fever'],[4,'outro']],
    calc:{vo:1/3,da:1/3,vi:1/3}, mods:{}, rank:[36500,19000,12500], rankD:{hard:[33000,16000,11000]},
    mood:[[0,30],[4,50],[8,40],[12,60],[16,45],[20,75],[24,95],[28,80],[32,100],[36,85],[38,100],[40,55]],
    parts:[
      {name:'オープニング', bars:12, mods:{}},
      {name:'ビルドアップ', bars:12, mods:{noteAp:1.2}},
      {name:'サビ',         bars:16, mods:{skillMul:1.2, drainX:1.5}},
      {name:'フィナーレ',   bars:4,  mods:{memScore:{hiyori:1.5}}}]},
  {id:'s2', bg:'sunset-rooftop', name:'ひだまりアフタヌーン', bpm:116, seed:21, dens:.95, lv:2, center:'tsumugi',
    prog:[[53,57,60],[50,53,57],[46,50,53],[48,52,55]],
    sections:[[4,'intro'],[10,'A'],[8,'B'],[12,'fever'],[4,'outro']],
    calc:{vo:.5,da:.2,vi:.3}, mods:{memScore:{hiyori:1.3,tsumugi:1.3}}, rank:[25500,13500,9500], rankD:{hard:[21500,12000,8000]},
    mood:[[0,10],[4,30],[8,20],[12,40],[14,15],[18,5],[22,55],[26,40],[28,70],[30,50],[32,75],[34,20]],
    parts:[
      {name:'午後のはじまり', bars:14, mods:{regen:.3}},
      {name:'うたた寝',       bars:8,  mods:{missDmg:2, drainX:1.5}},
      {name:'ひだまりのサビ', bars:12, mods:{memScore:{hiyori:1.5,tsumugi:1.5}, drainX:1.5}},
      {name:'夕焼け',         bars:4,  mods:{noteScore:1.5, drainX:1.5}}]},
  {id:'s3', bg:'night-stage', name:'ミッドナイト・ランウェイ', bpm:152, seed:33, dens:1.1, lv:3, center:'rena',
    prog:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]],
    sections:[[4,'intro'],[12,'A'],[8,'B'],[16,'fever'],[4,'outro']],
    calc:{vo:.1,da:.3,vi:.6}, mods:{memScore:{rena:1.4}, hand:2}, rank:[32500,16000,11000], rankD:{hard:[29500,15500,10000]},
    mood:[[0,45],[4,65],[8,50],[12,70],[16,20],[20,40],[24,85],[28,60],[30,90],[32,70],[34,95],[36,75],[38,100],[40,35]],
    parts:[
      {name:'ランウェイ入場', bars:16, mods:{}},
      {name:'ポーズ',         bars:8,  mods:{costPlus:1, skillMul:1.3, drainX:0.5}},
      {name:'ミッドナイト',   bars:16, mods:{voltX:1.5, drainX:1.5}},
      {name:'ラストウォーク', bars:4,  mods:{hand:3, drainX:1.5}}]},
  {id:'s4', bg:'school-festival', name:'フルスロットル・フェス', bpm:168, seed:45, dens:1, lv:4, center:'ritsu',
    prog:[[52,56,59],[47,51,54],[49,52,56],[45,49,52]],
    sections:[[4,'intro'],[12,'A'],[8,'B'],[16,'fever'],[4,'outro']],
    calc:{vo:.2,da:.6,vi:.2}, mods:{memScore:{ritsu:1.3,sayo:1.3}, startAp:0}, rank:[31500,15000,11000], rankD:{hard:[29500,15000,9000]},
    mood:[[0,55],[4,75],[8,60],[12,85],[16,70],[17,95],[18,70],[19,95],[20,75],[22,100],[24,90],[28,100],[32,80],[36,100],[40,65],[42,100]],
    parts:[
      {name:'開場',             bars:16, mods:{}},
      {name:'コール&レスポンス', bars:8,  mods:{voltX:1.5, drainX:1.5}},
      {name:'フェス本番',       bars:16, mods:{noteAp:1.3, missDmg:1.5, drainX:1.5}},
      {name:'アンコール',       bars:4,  mods:{skillMul:1.3, drainX:2}}]},
  {id:'s5', bg:'night-stage', name:'グランドフィナーレ', bpm:144, seed:59, dens:1, lv:4, center:'mio',
    prog:[[50,54,57],[45,49,52],[47,50,54],[43,47,50]],
    sections:[[4,'intro'],[12,'A'],[8,'B'],[12,'fever'],[8,'B'],[16,'fever'],[4,'outro']],
    calc:'min', mods:{costPlus:1}, rank:[57000,28500,19000], rankD:{hard:[51500,27500,16000]},
    mood:[[0,10],[4,30],[10,20],[16,45],[20,30],[24,75],[28,60],[32,90],[36,5],[40,20],[44,55],[48,80],[52,60],[56,100],[58,80],[60,100],[62,50]],
    parts:[
      {name:'開幕',             bars:16, mods:{}},
      {name:'第一のサビ',       bars:20, mods:{skillMul:1.2}},
      {name:'静寂',             bars:8,  mods:{costPlus:0, regen:.6, drainX:0.5}},
      {name:'グランドフィナーレ', bars:20, mods:{skillMul:1.3, voltX:1.3, drainX:1.2}}]},
  // ===== 追加曲(ドラムの型・メロディつき) =====
  {id:'s6', bg:'sunset-rooftop', name:'放課後スターライト', bpm:128, seed:71, dens:1, lv:2, center:'sayo',
    drums:'dance', lead:['A','fever'], leadWave:'square',
    prog:[[53,57,60],[48,52,55],[50,53,57],[46,50,53]],
    sections:[[4,'intro'],[12,'A'],[8,'B'],[16,'fever'],[4,'outro']],
    calc:{vo:.3,da:.3,vi:.4}, mods:{memScore:{mio:1.3,sayo:1.3}}, rank:[39000,18500,12500], rankD:{hard:[32000,16500,11000]},
    mood:[[0,30],[4,50],[8,35],[12,60],[16,40],[20,70],[24,90],[28,70],[32,100],[36,80],[40,50],[42,30]],
    parts:[
      {name:'放課後',     bars:16, mods:{}},
      {name:'部室',       bars:8,  mods:{noteScore:1.4, drainX:0.5}},
      {name:'スターライト', bars:16, mods:{voltX:1.4, drainX:1.5}},
      {name:'帰り道',     bars:4,  mods:{regen:.8}}]},
  {id:'s7', bg:'sunset-rooftop', name:'雨上がりのメロディ', bpm:96, seed:83, dens:1.25, lv:3, center:'tsumugi',
    drums:'half', lead:['A','B','fever'], leadWave:'triangle', off:{A:.12,B:.22,fever:.3},
    prog:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]],
    sections:[[2,'intro'],[8,'A'],[6,'B'],[10,'fever'],[2,'outro']],
    calc:{vo:.6,da:.1,vi:.3}, mods:{memScore:{tsumugi:1.4}, hand:4}, rank:[31500,16000,11500], rankD:{hard:[28500,14000,10000]},
    mood:[[0,5],[2,20],[6,10],[10,35],[13,20],[16,60],[19,45],[22,80],[24,55],[26,25],[27,5]],
    parts:[
      {name:'雨音',     bars:10, mods:{regen:.3}},
      {name:'晴れ間',   bars:6,  mods:{noteAp:1.3, drainX:1.5}},
      {name:'虹',       bars:10, mods:{skillMul:1.25, drainX:1.5}},
      {name:'水たまり', bars:2,  mods:{hand:3, drainX:1.5}}]},
  {id:'s8', bg:'night-stage', name:'ハイパー・ダッシュ!', bpm:184, seed:97, dens:.95, lv:5, center:'ritsu',
    drums:'drive', lead:['fever'], leadWave:'sawtooth', off:{fever:.08},
    prog:[[52,55,59],[48,52,55],[50,54,57],[47,50,54]],
    sections:[[4,'intro'],[16,'A'],[8,'B'],[16,'fever'],[8,'B'],[16,'fever'],[4,'outro']],
    calc:{vo:.15,da:.7,vi:.15}, mods:{memScore:{ritsu:1.4}, missDmg:1.5}, rank:[53500,29000,6500], rankD:{hard:[51000,25500,6500]},
    mood:[[0,60],[4,80],[12,65],[20,90],[24,75],[28,100],[32,85],[36,100],[40,80],[44,40],[48,60],[52,85],[56,100],[58,80],[60,100],[64,85],[66,100],[68,95]],
    parts:[
      {name:'スタート',       bars:20, mods:{}},
      {name:'加速',           bars:24, mods:{voltX:1.3, drainX:1.5}},
      {name:'カーブ',         bars:8,  mods:{costPlus:1}},
      {name:'ラストスパート', bars:20, mods:{skillMul:1.3, missDmg:2, drainX:2}}]},
  // ===== 追加曲(2) =====
  {id:'s9', bg:'sunset-rooftop', name:'温室のララバイ', bpm:88, seed:113, dens:1.2, lv:2, center:'rena',
    drums:'half', lead:['A','fever'], leadWave:'triangle', off:{A:.1,B:.15,fever:.2},
    prog:[[50,53,57],[46,50,53],[48,52,55],[45,48,52]],
    sections:[[2,'intro'],[8,'A'],[6,'B'],[10,'fever'],[2,'outro']],
    calc:{vo:.5,da:.1,vi:.4}, mods:{memScore:{rena:1.3,sayo:1.3}}, rank:[26500,14000,9000], rankD:{hard:[21000,12000,8500]},
    mood:[[0,5],[2,15],[6,5],[10,25],[13,10],[16,40],[20,25],[23,55],[26,10]],
    parts:[
      {name:'おやすみ前', bars:10, mods:{regen:.3}},
      {name:'まどろみ',   bars:6,  mods:{missDmg:2, drainX:1.5}},
      {name:'ララバイ',   bars:10, mods:{memScore:{rena:1.6}, drainX:1.5}},
      {name:'朝の光',     bars:2,  mods:{noteScore:1.5}}]},
  {id:'s10', bg:'school-festival', name:'カウントダウン・ポップ', bpm:136, seed:127, dens:1.05, lv:3, center:'hiyori',
    drums:'dance', lead:['B','fever'], leadWave:'square', off:{B:.12,fever:.15},
    prog:[[48,52,55],[45,48,52],[41,45,48],[43,47,50]],
    sections:[[4,'intro'],[12,'A'],[8,'B'],[12,'fever'],[4,'B'],[12,'fever'],[4,'outro']],
    calc:{vo:.4,da:.4,vi:.2}, mods:{memScore:{hiyori:1.3,mio:1.3}}, rank:[53500,27000,17000], rankD:{hard:[44500,23000,12000]},
    mood:[[0,30],[4,50],[8,35],[12,60],[16,45],[20,70],[24,90],[28,75],[32,100],[36,20],[40,70],[44,90],[46,70],[48,100],[52,85],[54,100]],
    parts:[
      {name:'カウントダウン', bars:16, mods:{}},
      {name:'ポップアップ',   bars:20, mods:{skillMul:1.2, drainX:1.3}},
      {name:'ひと休み',       bars:4,  mods:{regen:.8, drainX:0.5}},
      {name:'クラッカー',     bars:16, mods:{memScore:{hiyori:1.5}, voltX:1.3, drainX:1.6}}]},
];
// ステージ効果の説明文(曲全体・セクションどちらにも使う)
const modText=m=>{const t=[];
  if(m.memScore) t.push(Object.keys(m.memScore).map(k=>M[k].name).join('・')+`のスキル効果×${Object.values(m.memScore)[0]}`);
  if(m.hand) t.push(`手札${m.hand}枚`); if(m.missDmg) t.push(`ミスのダメージ×${m.missDmg}`);
  if(m.startAp!==undefined) t.push(`開始AP ${m.startAp}`); if(m.noteAp) t.push(`ノーツAP×${m.noteAp}`);
  if(m.costPlus) t.push(`スキルのコスト+${m.costPlus}`); else if(m.costPlus===0) t.push('コスト増なし');
  if(m.skillMul) t.push(`スキルスコア×${m.skillMul}`); if(m.voltX) t.push(`ボルテージ×${m.voltX}`);
  if(m.noteScore) t.push(`ノーツスコア×${m.noteScore}`); if(m.regen) t.push(`毎秒メンタル+${m.regen}`);
  if(m.drainX!=null&&m.drainX!==1) t.push(`メンタル減少×${m.drainX}`);
  return t.join(' / ')};
const stageMods=st=>modText(diffMods(st.mods))||'曲全体の効果なし';
// いま遊べる曲(作り込み中は hidden:true の曲を隠す)
const VISIBLE=STAGES.filter(st=>!st.hidden);
const songLen=st=>st.len||st.sections.reduce((s,[l])=>s+l,0)*4*60/st.bpm;
// メンタルの自然減少(毎秒): 難しさ(★)で基本の値が決まり、セクションの drainX をかける
// ランクの基準(rank=[S,A,B])はシミュレーターで決めた: B≒ふつうの腕前・Lv1の平均の85% / A≒上手・Lv1の平均 / S≒上手・最大育成の平均の90%。12/22 カードの見直しとAIの直しのあとで測り直した
const DRAIN={1:.6,2:.8,3:1,4:1.2,5:1.4};
// ===== 難易度(12/21): 譜面は同じ。メンタルの基本の減り・セクション効果・ミスのダメージ・報酬が変わる =====
//   drain=基本の減り× / bad=セクションの「つらい効果」(減り>1・ミス×・コスト+)の強さ / relief=「楽な効果」(減り<1・回復)の強さ
//   add/cap=基本の減りに足す量とその上限(★の低い曲でも効くように。★の高い曲は ×drain のほうが効く)
//   bonus=スコア系の効果(スキルスコア×・ノーツAP×など)の強さ / miss=ミスのダメージ× / gem=報酬×
const DIFFS={
  easy:  {name:'かんたん',   drain:.6,  bad:.5,  relief:1.25, bonus:1,  miss:.6,  gem:.8,  col:'#7fe0a0'},
  normal:{name:'ふつう',     drain:1,   bad:1,   relief:1,    bonus:1,  miss:1,   gem:1,   col:'#7fc8ff'},
  hard:  {name:'むずかしい', drain:1.15,add:.5, cap:1.6, bad:1.15, relief:.75, bonus:.6, miss:2, gem:1.3, col:'#ff7a9a'},
};
const DIFF_IDS=Object.keys(DIFFS);
const diffId=()=>typeof OPT!=='undefined'&&DIFFS[OPT.diff]?OPT.diff:'normal';
const curDiff=()=>DIFFS[diffId()];
const diffMods=(m,d=curDiff())=>{ if(d===DIFFS.normal) return m;
  const o={...m}, up=(v,k)=>+(1+(v-1)*k).toFixed(2);
  if(o.drainX!=null&&o.drainX!==1) o.drainX=o.drainX>1?up(o.drainX,d.bad):+Math.max(.1,1-(1-o.drainX)*d.relief).toFixed(2);
  if(o.missDmg>1) o.missDmg=up(o.missDmg,d.bad);
  if(o.costPlus>0) o.costPlus=Math.max(0,Math.round(o.costPlus*d.bad-.01)); // かんたん 1→0 / むずかしい 1→1
  if(o.regen) o.regen=+(o.regen*d.relief).toFixed(2);
  for(const k of ['skillMul','noteAp','voltX','noteScore']) if(o[k]>1) o[k]=up(o[k],d.bonus);
  if(o.memScore) o.memScore=Object.fromEntries(Object.entries(o.memScore).map(([c,v])=>[c,up(v,d.bonus)]));
  return o};
const drainOf=st=>{const b=st.drain??DRAIN[st.lv]??.6, d=curDiff(); // 曲ごとに drain で直接決めることもできる
  return +Math.max(b*d.drain, d.add?Math.min(b+d.add,d.cap):0).toFixed(2)}; // むずかしい: +add(上限 cap)、ただし最低でも ×drain // 曲ごとに drain で直接決めることもできる
// rank / rankD.hard は、澪・日和・小夜のURを見直したあと(12/22)にシミュレーター各100回で決め直した。s8 の B は前と同じ 6500(ふつうの腕前だと8割落ちるので)
// rankD.hard: むずかしいのランク(シミュレーター各100回・同じ決め方、ふつうより高くはしない 12/21)。かんたんは ふつうと同じ
const rankOf=st=>(st.rankD&&st.rankD[diffId()])||st.rank; // 難易度ごとのランクの基準(なければ ふつう と同じ)
const bestKey=st=>'sl_best_'+st.id+(diffId()==='normal'?'':'_'+diffId()); // ハイスコアは難易度ごと

// 現在のステージ(曲)に合わせて時間やセクションを計算しなおす
let STAGE, BPM, BEAT, SECTIONS, PROG, FEVERS, SONG_LEN, PARTS, STAGE_NOTES;
function setStage(id){
  STAGE=STAGES.find(x=>x.id===id)||STAGES[0];
  center=STAGE.center; // センターは曲ごとに決まっている
  BPM=STAGE.bpm; BEAT=60/BPM; SECTIONS=STAGE.sections; PROG=STAGE.prog;
  FEVERS=[]; let bar=0;
  const OF=STAGE.offset||0; // 最初の拍の位置(音源の曲)
  for(const [len,sec] of SECTIONS){ if(sec==='fever') FEVERS.push([OF+bar*4*BEAT,OF+(bar+len)*4*BEAT]); bar+=len }
  SONG_LEN=STAGE.len||bar*4*BEAT;
  // セクション: 開始・終了時間と、曲全体の効果を上書きした最終的な効果
  let pb=0;
  PARTS=STAGE.parts.map((p,i)=>{const o={...p, i, t0:OF+pb*4*BEAT, t1:OF+(pb+p.bars)*4*BEAT, mods:diffMods({...STAGE.mods, ...p.mods})}; pb+=p.bars; return o});
  PARTS[PARTS.length-1].t1=Infinity; // 曲の終わりのあとも最後のセクション扱い

}
const partAt=t=>PARTS.find(p=>t<p.t1)||PARTS[PARTS.length-1];
// ムード値(0〜100): 小節ごとの点を直線でつなぐ
// 階段 [[小節,値],...] を折れ線の点に直す(境目は同じ小節に2点 → 縦に変わる)
for(const st of STAGES){
  const end=st.sections.reduce((a,[l])=>a+l,0), k=[];
  st.mood.forEach(([b,v],i)=>{if(i)k.push([b,st.mood[i-1][1]]); k.push([b,v])});
  k.push([end,st.mood[st.mood.length-1][1]]); st.mood=k;
}
function moodAt(t){
  const bar=Math.max(0,t-(STAGE.offset||0))/(4*BEAT), k=STAGE.mood;
  for(let i=1;i<k.length;i++) if(bar<=k[i][0]){const [b0,v0]=k[i-1],[b1,v1]=k[i],a=(bar-b0)/(b1-b0);return v0+(v1-v0)*a} // 直線で変わる(12/08 鋭角に)
  return k[k.length-1][1];
}
// ノーツ1つ(PERFECT)の基礎スコア = ステージの計算式(デッキ合計) ÷ 換算値
// calc: {vo,da,vi}=重み(合計1) / 'min'=一番低いポイントで決まる
// ムードで重みが少し動く: ムード0でボーカル+0.12・ダンス-0.12、ムード100でその逆(ビジュアルは変わらない)
const MOOD_SHIFT=.12;
function moodWeights(cf,mood){
  const s=(mood-50)/50*MOOD_SHIFT;
  if(cf==='min') return {vo:1-s,da:1+s,vi:1}; // バランス型: 各ポイントにかける係数
  const w={...cf};
  const d = s>0 ? Math.min(s,w.vo) : -Math.min(-s,w.da); // 重みがマイナスにならない範囲で移す
  w.vo-=d; w.da+=d; return w;
}
function noteBaseOf(t,mood){
  const cf=STAGE.calc, w=moodWeights(cf,mood);
  const v = cf==='min' ? Math.min(t.vo*w.vo,t.da*w.da,t.vi*w.vi) : t.vo*w.vo+t.da*w.da+t.vi*w.vi;
  return v/NOTE_DIV;
}
const noteBase=(d,mood=50)=>noteBaseOf(deckStats(d),mood);
const calcText=st=>st.calc==='min'?'一番低いポイントで決まる（バランス重視）'
  :STATS.filter(([k])=>st.calc[k]).sort((a,b)=>st.calc[b[0]]-st.calc[a[0]]).map(([k,n])=>`${n}×${+st.calc[k].toFixed(2)}`).join(' + ');
// ムードの変化を小さなグラフ(SVG)にする。セクションの区切りに縦線
function moodSVG(st,w=300,h=44){
  const total=st.sections.reduce((s,[l])=>s+l,0), X=b=>b/total*w, Y=v=>h-4-v/100*(h-8);
  // 区切りの点を直線でつなぐ(角がとがる)
  const k=st.mood, pts=[[0,k[0][1]],...k,[total,k[k.length-1][1]]].map(([b,v])=>`${X(Math.min(b,total)).toFixed(1)},${Y(v).toFixed(1)}`);
  let pb=0;const lines=st.parts.slice(0,-1).map(p=>{pb+=p.bars;return `<line x1="${X(pb)}" x2="${X(pb)}" y1="0" y2="${h}" stroke="#ffffff33" stroke-dasharray="3 3"/>`}).join('');
  return `<svg class="moodsvg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="ムードの変化">${lines}<polyline points="${pts.join(' ')}" fill="none" stroke="url(#moodg)" stroke-width="3" stroke-linejoin="miter" stroke-miterlimit="10"/></svg>`;
}
setStage(VISIBLE.some(st=>st.id===store.get('sl_stage',''))?store.get('sl_stage',''):VISIBLE[0].id); // 前回選んだステージ(隠した曲なら最初の曲)
// 乱数(シード固定で毎回同じ譜面)
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}

// 譜面と伴奏イベントを作る
// 曲ごとの追加設定(なければ従来どおり):
//   drums: 'four'=基本 / 'dance'=4つ打ち+裏拍ハイハット / 'half'=ゆったりハーフ / 'drive'=疾走(キック多め)
//   lead: メロディを鳴らすセクション / leadWave: メロディの音色 / off: セクションごとの裏拍ノーツの確率
// メロディは2小節のフレーズをくり返し、コードに合わせて音を変える(覚えやすくするため)
function makeMotif(r){return Array.from({length:16},(_,i)=>(i%2===0?r()<.8:r()<.35)?Math.floor(r()*5):null)}
function buildSong(md=PROTO()?OPT.mode:'normal'){
  // 音源の曲: 譜面は chart から、伴奏は鳴らさない(音源を再生する)
  if(STAGE.chart){const c=STAGE.chart,notes=[];for(let i=0;i<c.length;i+=2)notes.push({t:c[i],lane:c[i+1],hit:false,judged:false});return {notes:assignKinds(notes),events:[]}}
  const r=rng(STAGE.seed), notes=[], events=[], X=MODE_CHART[md]||MODE_CHART.normal;
  const drums=STAGE.drums||'four', lr=rng(STAGE.seed*31+7), motifs={};
  let bar=0;
  for(const [len,sec] of SECTIONS){
    for(let b=0;b<len;b++,bar++){
      const chord=PROG[bar%4];
      const motif=(STAGE.lead||[]).includes(sec)?(motifs[sec]||(motifs[sec]=makeMotif(lr))):null;
      for(let st=0;st<8;st++){ // 8分音符単位
        const t=(bar*4+st/2)*BEAT;
        // 伴奏
        if(sec!=='intro'||b>=2){
          const kick = drums==='half' ? (st===0||st===3||st===5) : drums==='drive' ? (st%2===0||st===7) : st%2===0;
          if(kick) events.push({t,type:'kick'});
          if(drums==='half' ? st===4 : (st===2||st===6)) events.push({t,type:'snare'});
        }
        if(drums!=='dance'||st%2===1||sec==='intro') events.push({t,type:'hat',open:drums==='dance'&&st%2===1});
        // メロディ
        if(motif&&b<len-(sec==='outro'?1:0)){const m=motif[(b%2)*8+st]; if(m!=null) events.push({t,type:'lead',n:chord[m%3]+12*(1+Math.floor(m/3)),w:STAGE.leadWave||'triangle'})}
        if(st%2===0) events.push({t,type:'bass',n:chord[0]-12});
        if(sec==='fever'||sec==='B') events.push({t,type:'arp',n:chord[st%3]+12});
        if(st===0) events.push({t,type:'pad',ns:chord});
        // ノーツ配置(セクションで密度を変える)
        // 密度は控えめ。裏拍ノーツはサビのみ少しだけ
        const dens = Math.min(.95,{intro:0,A:.45,B:.55,fever:.65,outro:.3}[sec]*STAGE.dens*X.d);
        const onBeat = st%2===0;
        const off = dens ? (STAGE.off ? (STAGE.off[sec]||0) : (sec==='fever'?.12:0))*X.off+(sec==='A'||sec==='B'||sec==='fever'?X.offAdd:0) : 0; // 裏拍ノーツの確率
        if(dens && (onBeat ? r()<dens : (off>0 && r()<off))){
          notes.push({t, lane:Math.floor(r()*LANES), hit:false, judged:false});
          // サビの小節頭でたまに同時押し
          if(sec==='fever' && st===0 && r()<X.dbl){
            notes.push({t, lane:1-notes[notes.length-1].lane, hit:false, judged:false});
          }
        }
      }
    }
  }
  return {notes:assignKinds(notes), events};
}
// ノーツの種類を決める(譜面から自動で)
//   長押し(hold): 次のノーツまで1.5拍以上あくノーツ。次のノーツの半拍前まで(最大4拍)押し続ける。終わりも1回の判定(tail)
//   フリック(flick): 速い連打の最後で、次まで1拍以上あくノーツ。触れて、どの方向に払ってもOK
//   同時押しと最後のノーツは、ふつうのタップ
function assignKinds(notes){
  notes.sort((a,b)=>a.t-b.t);
  const tails=[];
  for(let i=0;i<notes.length;i++){
    const n=notes[i], a=notes[i-1], b=notes[i+1]; n.k='tap';
    if(!b||(a&&a.t===n.t)||b.t===n.t) continue;
    const gn=(b.t-n.t)/BEAT, gp=a?(n.t-a.t)/BEAT:9;
    if(gn>=1.5){
      const tl={t:n.t+Math.min(4,gn-.5)*BEAT, lane:n.lane, k:'tail', head:n, hit:false, judged:false};
      n.k='hold'; n.tail=tl; tails.push(tl);
    } else if(gn>=.95&&gp<=.55) n.k='flick';
  }
  notes.push(...tails); notes.sort((a,b)=>a.t-b.t);
  return notes;
}

