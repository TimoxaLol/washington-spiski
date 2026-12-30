// «Списки Вашингтона» v2 storyboard: 21 plans at 60 fps (62.55 s voice). Pure data (no THREE).
// v2 staging: the 2D cast cards live inside six deep 3D "painted dioramas" —
//   hq / hqNight (Washington's headquarters room), mess (tavern hall with fireplace),
//   brit (British command with the Union Jack), vault (candlelit cellar + huge empty safe),
//   river (dusk bluff over the river, enemy camp on the far bank), campExt (night camp exterior).
// Framing rule: one fixed lens per plan; inside a plan only a continuous slow dolly
// (cam -> camTo, look -> lookTo); angle / place changes happen ONLY on the cuts below.
// Acting: dense poseKeys / exprKeys / lookKeys / propKeys so faces and hands move on the beats
// and props appear only at their scripted moment.
export const FPS = 60;
export const END_SEC = 62.55;            // voice length / final frame
export const TOTAL_SEC = END_SEC;
export const TOTAL = 3753;               // 62.55 s @ 60 fps

const F = (t) => Math.round(t * FPS);

const raw = [
  // ---------------- ACT I: the theft, the fake strength, the order ----------------
  // p01 «Шпион украл список армии Вашингтона, где было двенадцать тысяч солдат.»
  // campExt: night camp with the glowing commander's tent; camera drifts back & left to reveal the whole camp.
  { id: 'p01', t0: 0, t1: 4.45, set: 'campExt', fov: 46, cam: [0.5, 1.5, 2.2], look: [0.28, 1.28, -2.1], camTo: [-0.4, 1.58, 3.6], lookTo: [-0.12, 1.22, -2.8],
    cast: [{ who: 'spy', pos: [0.1, 0, -1.85], pose: 'hold', expr: 'suspicious', look: 0.25, prop: 'list', propSide: 'R',
      poseKeys: [[0.0, 'hold'], [1.5, 'chest'], [2.7, 'hold'], [3.8, 'pocket'], [4.2, 'hold']],
      exprKeys: [[0.0, 'suspicious'], [1.3, 'smirk'], [2.6, 'suspicious'], [3.6, 'grin'], [4.1, 'suspicious']],
      lookKeys: [[0.0, 0.3], [1.2, -0.35], [2.4, 0.15], [3.4, 0.4], [4.1, -0.2]],
      propKeys: [[0.0, 'list']] }] },
  // p02 «Через неделю враг отказался от нападения.»
  // brit: British command — crimson room, great Union Jack, King's portrait, moonlit window.
  { id: 'p02', t0: 4.45, t1: 7.05, set: 'brit', fov: 46, cam: [0.05, 1.52, 3.05], look: [0.0, 1.26, -2.2], camTo: [0.14, 1.5, 2.85], lookTo: [0.0, 1.26, -2.2],
    cast: [{ who: 'general', pos: [-0.44, 0, -2.25], pose: 'table', expr: 'neutral', look: 0.35,
      poseKeys: [[4.45, 'table'], [5.3, 'hold'], [6.1, 'table'], [6.8, 'chest']],
      exprKeys: [[4.45, 'neutral'], [5.2, 'wary'], [6.0, 'think'], [6.7, 'proud']],
      lookKeys: [[4.45, 0.35], [5.4, 0.4], [6.3, 0.3], [6.9, 0.35]] },
           { who: 'spy', pos: [0.46, 0, -2.25], pose: 'hold', expr: 'wary', look: -0.4, prop: 'list', propSide: 'L',
      poseKeys: [[4.45, 'hold'], [5.4, 'give'], [6.2, 'hold'], [6.8, 'give']],
      exprKeys: [[4.45, 'wary'], [5.3, 'doubt'], [6.2, 'neutral'], [6.8, 'smirk']],
      lookKeys: [[4.45, -0.4], [5.5, -0.35], [6.4, -0.4]],
      propKeys: [[4.45, null]] }] },
  // p03 «А солдат у Вашингтона было три тысячи.»
  // hq: Washington's headquarters, close — windows, flag & map behind; he weighs the list.
  { id: 'p03', t0: 7.05, t1: 9.7, set: 'hq', fov: 42, cam: [0.15, 1.5, 1.98], look: [0.02, 1.32, -2.2], camTo: [0.08, 1.48, 1.82], lookTo: [0.02, 1.32, -2.2],
    cast: [{ who: 'washington', pos: [0.02, 0, -2.25], pose: 'hold', expr: 'suspicious', look: -0.1, prop: 'list', propSide: 'R',
      poseKeys: [[7.05, 'hold'], [7.7, 'holdR'], [8.5, 'hold'], [9.2, 'chest']],
      exprKeys: [[7.05, 'suspicious'], [7.8, 'think'], [8.6, 'tired'], [9.3, 'determined']],
      lookKeys: [[7.05, -0.15], [7.8, 0.15], [8.6, -0.2], [9.3, 0.05]],
      propKeys: [[7.05, 'list']] }] },
  // p04 «Дело в том, что в лагере знали: среди своих есть шпион.»
  // campExt: by the campfire (right), the commander's tent glow behind; Washington & officer1 talk it over.
  { id: 'p04', t0: 9.7, t1: 13.4, set: 'campExt', fov: 50, cam: [0.6, 1.5, 3.4], look: [1.35, 1.28, -2.4], camTo: [0.75, 1.48, 3.22], lookTo: [1.35, 1.28, -2.4],
    cast: [{ who: 'washington', pos: [1.0, 0, -1.95], pose: 'chest', expr: 'wary', look: 0.4,
      poseKeys: [[9.7, 'chest'], [10.6, 'table'], [11.6, 'lean'], [12.6, 'chest']],
      exprKeys: [[9.7, 'wary'], [10.7, 'think'], [11.7, 'suspicious'], [12.7, 'determined']],
      lookKeys: [[9.7, 0.4], [10.7, 0.35], [11.7, 0.45], [12.5, -0.3], [13.1, 0.35]] },
           { who: 'officer1', pos: [1.85, 0, -1.95], pose: 'side', expr: 'suspicious', look: -0.4,
      poseKeys: [[9.7, 'side'], [10.6, 'hold'], [11.5, 'lean'], [12.4, 'chest'], [13.1, 'side']],
      exprKeys: [[9.7, 'suspicious'], [10.8, 'wary'], [11.8, 'suspicious'], [12.6, 'grin'], [13.1, 'wary']],
      lookKeys: [[9.7, -0.4], [10.7, -0.35], [11.6, -0.45], [12.5, 0.4], [13.1, -0.3]] }] },
  // p05 «Арестовать его — значит показать, что знаешь.»
  // hq side angle from the right: the bookshelf, globe & flag across the room; officer2 listens.
  { id: 'p05', t0: 13.4, t1: 15.85, set: 'hq', fov: 44, cam: [2.45, 1.55, 1.75], look: [-0.22, 1.18, -2.3], camTo: [2.2, 1.52, 1.9], lookTo: [-0.22, 1.18, -2.3],
    cast: [{ who: 'washington', pos: [0.18, 0, -2.25], pose: 'chest', expr: 'think', look: -0.15,
      poseKeys: [[13.4, 'chest'], [14.0, 'palm'], [14.9, 'chest'], [15.5, 'hold']],
      exprKeys: [[13.4, 'think'], [14.1, 'doubt'], [14.8, 'think'], [15.4, 'determined']],
      lookKeys: [[13.4, -0.1], [14.2, 0.15], [14.9, -0.2], [15.5, 0.05]] },
           { who: 'officer2', pos: [-0.52, 0, -2.3], pose: 'side', expr: 'wary', look: 0.35,
      poseKeys: [[13.4, 'side'], [14.2, 'hold'], [15.0, 'lean'], [15.5, 'chest']],
      exprKeys: [[13.4, 'wary'], [14.3, 'suspicious'], [15.0, 'think'], [15.5, 'determined']],
      lookKeys: [[13.4, 0.35], [14.3, 0.3], [15.0, 0.4], [15.5, 0.3]] }] },
  // p06 «Тогда Вашингтон приказал положить на стол фальшивые списки.»
  // hq: the long table with map, candles, chandelier; officer2 lays the fake lists down.
  { id: 'p06', t0: 15.85, t1: 19.45, set: 'hq', fov: 46, cam: [-0.1, 1.5, 2.95], look: [0.0, 1.24, -2.05], camTo: [0.0, 1.48, 2.75], lookTo: [0.0, 1.24, -2.05],
    cast: [{ who: 'washington', pos: [0.42, 0, -2.25], pose: 'point', expr: 'determined', look: -0.35,
      poseKeys: [[15.85, 'point'], [16.7, 'open'], [17.4, 'point'], [18.2, 'table'], [19.0, 'chest']],
      exprKeys: [[15.85, 'determined'], [16.8, 'neutral'], [17.5, 'proud'], [18.4, 'smirk'], [19.1, 'proud']],
      lookKeys: [[15.85, -0.35], [16.8, -0.4], [17.5, -0.2], [18.2, -0.1], [19.0, -0.35]] },
           { who: 'officer2', pos: [-0.6, 0, -2.25], pose: 'give', expr: 'neutral', look: 0.4, prop: 'list', propSide: 'R',
      poseKeys: [[15.85, 'give'], [16.7, 'hold'], [17.5, 'table'], [18.4, 'hang'], [19.1, 'chest']],
      exprKeys: [[15.85, 'neutral'], [16.7, 'doubt'], [17.6, 'wary'], [18.4, 'smirk'], [19.1, 'neutral']],
      lookKeys: [[15.85, 0.4], [16.8, 0.35], [17.5, -0.25], [18.5, -0.3], [19.1, 0.35]],
      propKeys: [[15.85, 'list'], [17.78, null]] }] },
  // p07 «Ночью шпион украл бумаги и ушёл.»
  // campExt medium: the spy plucks the papers and slips away past the big tent.
  { id: 'p07', t0: 19.45, t1: 21.5, set: 'campExt', fov: 44, cam: [0.55, 1.48, 2.6], look: [0.05, 1.3, -2.0], camTo: [0.35, 1.46, 2.42], lookTo: [0.05, 1.3, -2.0],
    cast: [{ who: 'spy', pos: [0.05, 0, -1.9], pose: 'lean', expr: 'suspicious', look: 0.3,
      poseKeys: [[19.45, 'lean'], [20.0, 'table'], [20.35, 'hold'], [21.0, 'pocket'], [21.35, 'lean']],
      exprKeys: [[19.45, 'suspicious'], [20.1, 'smirk'], [20.7, 'grin'], [21.2, 'smirk']],
      lookKeys: [[19.45, 0.3], [20.0, -0.3], [20.6, 0.25], [21.1, 0.45]],
      propKeys: [[19.45, null], [20.25, 'list']] }] },
  // p08 «В списках стояло двенадцать тысяч человек.»
  // mess: tavern hall — fireplace left, hanging lantern, mugs & bottles; officer2 shows the list, officer3 reads it.
  { id: 'p08', t0: 21.5, t1: 25.0, set: 'mess', fov: 46, cam: [0.1, 1.5, 2.75], look: [0.04, 1.3, -2.2], camTo: [0.06, 1.48, 2.58], lookTo: [0.04, 1.3, -2.2],
    cast: [{ who: 'officer2', pos: [-0.4, 0, -2.2], pose: 'hold', expr: 'neutral', look: -0.15, prop: 'list', propSide: 'R',
      poseKeys: [[21.5, 'hold'], [22.2, 'holdR'], [23.2, 'hold'], [24.2, 'give']],
      exprKeys: [[21.5, 'neutral'], [22.4, 'wary'], [23.3, 'shock'], [24.2, 'smirk']],
      lookKeys: [[21.5, -0.35], [22.3, 0.05], [23.3, -0.3], [24.2, 0.3]],
      propKeys: [[21.5, null], [22.05, 'list']] },
           { who: 'officer3', pos: [0.46, 0, -2.2], pose: 'hang', expr: 'neutral', look: -0.4,
      poseKeys: [[21.5, 'hang'], [22.4, 'lean'], [23.2, 'point'], [24.3, 'chest']],
      exprKeys: [[21.5, 'neutral'], [22.5, 'wary'], [23.3, 'shock'], [24.1, 'grin']],
      lookKeys: [[21.5, -0.4], [22.4, -0.35], [23.3, -0.3], [24.2, -0.25]] }] },
  // p09 «Офицеры смеялись: «Положить фальшивые бумаги?»»  (officer1 speaks words 62-64)
  // mess wide: all three officers around the oak table, fire & lantern glowing.
  { id: 'p09', t0: 25.0, t1: 28.68, set: 'mess', fov: 50, cam: [0.0, 1.55, 3.4], look: [0.0, 1.2, -2.2], camTo: [0.0, 1.52, 3.15], lookTo: [0.0, 1.2, -2.2],
    cast: [{ who: 'officer1', pos: [-0.72, 0, -2.2], pose: 'chest', expr: 'grin', look: 0.3,
      poseKeys: [[25.0, 'chest'], [25.9, 'shrug'], [26.5, 'open'], [27.4, 'palm'], [28.2, 'shrug']],
      exprKeys: [[25.0, 'grin'], [25.9, 'laugh'], [26.6, 'grin'], [27.8, 'laugh']],
      lookKeys: [[25.0, 0.3], [26.0, 0.2], [26.6, 0.35], [27.8, 0.2]] },
           { who: 'officer2', pos: [0.0, 0, -2.2], pose: 'chest', expr: 'laugh', look: -0.3,
      poseKeys: [[25.0, 'chest'], [25.7, 'hold'], [26.5, 'chest'], [27.3, 'shrug'], [28.1, 'chest']],
      exprKeys: [[25.0, 'grin'], [25.8, 'laugh'], [26.8, 'grin'], [27.5, 'laugh']],
      lookKeys: [[25.0, -0.3], [26.0, -0.35], [27.0, -0.25], [28.0, -0.35]] },
           { who: 'officer3', pos: [0.72, 0, -2.2], pose: 'chest', expr: 'laugh', look: -0.4,
      poseKeys: [[25.0, 'chest'], [25.8, 'pointL'], [26.7, 'chest'], [27.4, 'shrug'], [28.2, 'chest']],
      exprKeys: [[25.0, 'laugh'], [26.0, 'grin'], [26.8, 'laugh'], [27.7, 'laugh']],
      lookKeys: [[25.0, -0.4], [26.2, -0.35], [27.2, -0.45], [28.1, -0.35]] }] },
  // p10 «Он что, думает, шпион не отличит?»  (officer2 speaks words 65-70)
  // mess closer: officer2 mid-joke, officer3 cracking up.
  { id: 'p10', t0: 28.68, t1: 30.82, set: 'mess', fov: 45, cam: [0.2, 1.5, 2.6], look: [0.15, 1.3, -2.2], camTo: [0.16, 1.48, 2.46], lookTo: [0.15, 1.3, -2.2],
    cast: [{ who: 'officer2', pos: [-0.24, 0, -2.2], pose: 'palm', expr: 'smirk', look: 0.35,
      poseKeys: [[28.68, 'palm'], [29.2, 'shrug'], [29.8, 'point'], [30.4, 'open']],
      exprKeys: [[28.68, 'smirk'], [29.2, 'grin'], [29.8, 'suspicious'], [30.4, 'laugh']],
      lookKeys: [[28.68, 0.35], [29.3, 0.25], [29.9, 0.4], [30.4, 0.3]] },
           { who: 'officer3', pos: [0.55, 0, -2.2], pose: 'hold', expr: 'laugh', look: -0.35,
      poseKeys: [[28.68, 'hold'], [29.3, 'chest'], [29.9, 'pointL'], [30.5, 'hold']],
      exprKeys: [[28.68, 'laugh'], [29.4, 'grin'], [29.9, 'laugh'], [30.5, 'laugh']],
      lookKeys: [[28.68, -0.35], [29.5, -0.4], [30.1, -0.35]] }] },
  // p11 «Может, ему ещё и карту нарисовать?»  (officer3 speaks words 71-76)
  // mess closer, from the other side: officer3 waving the list, officer2 beside him.
  { id: 'p11', t0: 30.82, t1: 33.35, set: 'mess', fov: 45, cam: [0.05, 1.5, 2.55], look: [0.1, 1.3, -2.2], camTo: [0.04, 1.48, 2.4], lookTo: [0.1, 1.3, -2.2],
    cast: [{ who: 'officer3', pos: [0.26, 0, -2.2], pose: 'hold', expr: 'smirk', look: 0.1, prop: 'list', propSide: 'R',
      poseKeys: [[30.82, 'hold'], [31.4, 'give'], [32.0, 'open'], [32.6, 'shrug']],
      exprKeys: [[30.82, 'smirk'], [31.4, 'laugh'], [32.0, 'grin'], [32.6, 'laugh']],
      lookKeys: [[30.82, 0.05], [31.4, -0.35], [32.0, 0.1], [32.6, -0.25]],
      propKeys: [[30.82, 'list']] },
           { who: 'officer2', pos: [-0.66, 0, -2.2], pose: 'shrug', expr: 'laugh', look: 0.4,
      poseKeys: [[30.82, 'shrug'], [31.5, 'chest'], [32.1, 'palm'], [32.8, 'shrug']],
      exprKeys: [[30.82, 'laugh'], [31.5, 'grin'], [32.1, 'laugh'], [32.8, 'laugh']],
      lookKeys: [[30.82, 0.4], [31.5, 0.35], [32.1, 0.4]] }] },
  // p12 «Но шпион действительно украл.»
  // campExt close: the spy alone in the moonlight, the stolen list in his fist, campfire glow far right.
  { id: 'p12', t0: 33.35, t1: 35.25, set: 'campExt', fov: 42, cam: [0.15, 1.48, 1.98], look: [0.0, 1.34, -1.9], camTo: [0.08, 1.46, 1.86], lookTo: [0.0, 1.34, -1.9],
    cast: [{ who: 'spy', pos: [0.0, 0, -1.9], pose: 'hold', expr: 'smirk', look: -0.3, prop: 'list', propSide: 'R',
      poseKeys: [[33.35, 'hold'], [33.9, 'chest'], [34.6, 'holdR']],
      exprKeys: [[33.35, 'smirk'], [34.0, 'grin'], [34.6, 'proud']],
      lookKeys: [[33.35, -0.3], [34.0, 0.2], [34.6, 0.35]],
      propKeys: [[33.35, 'list']] }] },
  // p13 «Через неделю разведка донесла: враг считает, что у Вашингтона двенадцать тысяч.»
  // brit: the general reads the list by candelabra light, the spy stands by — Union Jack & map behind.
  { id: 'p13', t0: 35.25, t1: 39.45, set: 'brit', fov: 46, cam: [-0.3, 1.5, 2.75], look: [0.05, 1.28, -2.2], camTo: [-0.14, 1.48, 2.55], lookTo: [0.05, 1.28, -2.2],
    cast: [{ who: 'general', pos: [-0.42, 0, -2.25], pose: 'table', expr: 'neutral', look: 0.3,
      poseKeys: [[35.25, 'table'], [36.1, 'hold'], [37.2, 'holdR'], [38.3, 'chest'], [39.1, 'hold']],
      exprKeys: [[35.25, 'neutral'], [36.2, 'wary'], [37.3, 'proud'], [38.3, 'grin'], [39.1, 'laugh']],
      lookKeys: [[35.25, 0.3], [36.2, 0.0], [37.3, -0.3], [38.3, 0.25], [39.1, 0.1]],
      propKeys: [[35.25, null], [36.05, 'list']] },
           { who: 'spy', pos: [0.48, 0, -2.25], pose: 'give', expr: 'smirk', look: -0.35, prop: 'list', propSide: 'R',
      poseKeys: [[35.25, 'give'], [36.1, 'hold'], [37.2, 'chest'], [38.2, 'pocket'], [39.0, 'chest']],
      exprKeys: [[35.25, 'smirk'], [36.3, 'proud'], [37.3, 'grin'], [38.3, 'smirk'], [39.1, 'proud']],
      lookKeys: [[35.25, -0.35], [36.3, -0.3], [37.3, 0.3], [38.3, -0.35]],
      propKeys: [[35.25, 'list'], [36.02, null]] }] },
  // p14 «Нападение отложено.»
  // river: dusk bluff above the river — sun setting behind the far bank with the enemy camp; general & spy.
  { id: 'p14', t0: 39.45, t1: 41.05, set: 'river', fov: 48, cam: [0.32, 1.62, 3.95], look: [0.0, 1.36, -2.0], camTo: [0.22, 1.62, 3.78], lookTo: [0.0, 1.36, -2.0],
    cast: [{ who: 'general', pos: [-0.42, 0, -0.8], pose: 'table', expr: 'proud', look: 0.25,
      poseKeys: [[39.45, 'table'], [40.0, 'point'], [40.6, 'chest']],
      exprKeys: [[39.45, 'proud'], [40.1, 'grin'], [40.6, 'smirk']],
      lookKeys: [[39.45, 0.2], [40.1, -0.25], [40.7, 0.3]] },
           { who: 'spy', pos: [0.5, 0, -0.8], pose: 'chest', expr: 'smirk', look: -0.35,
      poseKeys: [[39.45, 'chest'], [40.0, 'side'], [40.55, 'hang']],
      exprKeys: [[39.45, 'smirk'], [40.05, 'proud'], [40.6, 'grin']],
      lookKeys: [[39.45, -0.35], [40.1, -0.3], [40.6, 0.15]] }] },
  // p15 «И вот здесь самое странное: Вашингтон не выиграл бой.»
  // hqNight wide/low: the headquarters by candle & moon; Washington alone behind the map table.
  { id: 'p15', t0: 41.05, t1: 44.45, set: 'hqNight', fov: 48, cam: [-0.25, 1.3, 3.35], look: [0.05, 1.28, -2.4], camTo: [0.05, 1.38, 2.85], lookTo: [0.05, 1.28, -2.4],
    cast: [{ who: 'washington', pos: [0.05, 0, -2.3], pose: 'open', expr: 'neutral', look: 0.05,
      poseKeys: [[41.05, 'open'], [42.0, 'shrug'], [42.9, 'chest'], [43.6, 'shrug'], [44.2, 'hang']],
      exprKeys: [[41.05, 'neutral'], [42.0, 'doubt'], [42.9, 'think'], [43.7, 'smirk'], [44.2, 'neutral']],
      lookKeys: [[41.05, 0.05], [42.1, -0.15], [43.0, 0.1], [43.7, -0.1], [44.2, 0.05]] }] },
  // p16 «Он выиграл время.»
  // hqNight close: "up" gesture; the hourglass on the table beside him.
  { id: 'p16', t0: 44.45, t1: 45.8, set: 'hqNight', fov: 42, cam: [0.18, 1.48, 2.1], look: [0.02, 1.38, -2.3], camTo: [0.1, 1.46, 1.98], lookTo: [0.02, 1.38, -2.3],
    cast: [{ who: 'washington', pos: [0.02, 0, -2.3], pose: 'point', expr: 'think', look: 0.15,
      poseKeys: [[44.45, 'point'], [44.95, 'up'], [45.4, 'chest']],
      exprKeys: [[44.45, 'think'], [44.95, 'proud'], [45.4, 'smirk']],
      lookKeys: [[44.45, 0.15], [44.95, 0.1], [45.4, 0.0]] }] },
  // p17a «Это как если бы ты показал грабителю пустой сейф...»
  // vault wide: the candlelit cellar, the giant safe standing WIDE OPEN and EMPTY, blue stair behind.
  { id: 'p17a', t0: 45.8, t1: 48.2, set: 'vault', fov: 60, cam: [0.45, 1.52, 4.05], look: [1.08, 1.27, -2.7], camTo: [0.38, 1.49, 3.88], lookTo: [1.08, 1.27, -2.7],
    cast: [{ who: 'washington', pos: [-0.28, 0, -2.35], pose: 'hold', expr: 'smirk', look: 0.36,
      poseKeys: [[45.8, 'chest'], [46.5, 'hold'], [47.3, 'give'], [48.0, 'side']],
      exprKeys: [[45.8, 'smirk'], [46.6, 'proud'], [47.4, 'neutral'], [48.0, 'smirk']],
      lookKeys: [[45.8, 0.3], [46.6, 0.36], [47.5, 0.42], [48.0, 0.35]],
      propKeys: [[45.8, 'list'], [48.05, null]] },
           { who: 'spy', pos: [0.36, 0, -2.35], pose: 'hang', expr: 'suspicious', look: -0.36,
      poseKeys: [[45.8, 'hang'], [46.5, 'lean'], [47.3, 'hold'], [47.9, 'holdR']],
      exprKeys: [[45.8, 'suspicious'], [46.7, 'wary'], [47.4, 'shock'], [48.0, 'grin']],
      lookKeys: [[45.8, -0.36], [46.4, 0.3], [47.0, -0.3], [47.6, 0.35], [48.0, -0.3]],
      propKeys: [[45.8, null], [47.72, 'list']] }] },
  // p17b «...а он поверил, что там миллион, и ушёл.»
  // vault closer from the right: the "robber" pockets the list in front of the empty safe, grinning.
  { id: 'p17b', t0: 48.2, t1: 50.45, set: 'vault', fov: 52, cam: [1.25, 1.48, 3.3], look: [0.82, 1.27, -2.7], camTo: [1.15, 1.46, 3.12], lookTo: [0.82, 1.27, -2.7],
    cast: [{ who: 'washington', pos: [-0.12, 0, -2.35], pose: 'side', expr: 'smirk', look: 0.38,
      poseKeys: [[48.2, 'side'], [49.2, 'chest'], [50.0, 'chest']],
      exprKeys: [[48.2, 'smirk'], [49.3, 'proud'], [50.0, 'smirk']],
      lookKeys: [[48.2, 0.38], [49.3, 0.35], [50.0, 0.42]] },
           { who: 'spy', pos: [0.42, 0, -2.5], pose: 'hold', expr: 'grin', look: -0.34,
      poseKeys: [[48.2, 'hold'], [48.9, 'holdR'], [49.5, 'chest'], [49.9, 'pocket'], [50.3, 'chest']],
      exprKeys: [[48.2, 'grin'], [48.9, 'proud'], [49.5, 'smirk'], [50.0, 'grin'], [50.3, 'proud']],
      lookKeys: [[48.2, 0.2], [48.8, 0.35], [49.4, -0.3], [49.9, 0.35], [50.3, -0.25]],
      propKeys: [[48.2, 'list'], [49.68, null]] }] },
  // p18 «Шпиона так и не арестовали.»
  // campExt: the spy strolls off, hands in pockets, past the campfire & big tent — a free man.
  { id: 'p18', t0: 50.45, t1: 52.75, set: 'campExt', fov: 46, cam: [-0.55, 1.5, 2.75], look: [0.05, 1.28, -2.1], camTo: [-0.25, 1.48, 2.58], lookTo: [0.05, 1.28, -2.1],
    cast: [{ who: 'spy', pos: [0.05, 0, -2.0], pose: 'hang', expr: 'grin', look: 0.2,
      poseKeys: [[50.45, 'hang'], [51.0, 'chest'], [51.6, 'shrug'], [52.2, 'chest']],
      exprKeys: [[50.45, 'grin'], [51.1, 'proud'], [51.7, 'smirk'], [52.3, 'proud']],
      lookKeys: [[50.45, 0.2], [51.1, -0.25], [51.7, 0.15], [52.3, -0.3]] }] },
  // p19 «Он сам принёс врагу ложь.»
  // brit closer: the spy hands the fake list to the general under the Union Jack.
  { id: 'p19', t0: 52.75, t1: 54.55, set: 'brit', fov: 44, cam: [0.22, 1.48, 2.55], look: [0.0, 1.28, -2.2], camTo: [0.12, 1.46, 2.42], lookTo: [0.0, 1.28, -2.2],
    cast: [{ who: 'spy', pos: [-0.44, 0, -2.25], pose: 'hold', expr: 'smirk', look: 0.35, prop: 'list', propSide: 'R',
      poseKeys: [[52.75, 'hold'], [53.3, 'give'], [53.85, 'chest']],
      exprKeys: [[52.75, 'smirk'], [53.3, 'proud'], [53.9, 'grin']],
      lookKeys: [[52.75, 0.35], [53.4, 0.38], [53.9, 0.3]],
      propKeys: [[52.75, 'list'], [53.82, null]] },
           { who: 'general', pos: [0.46, 0, -2.25], pose: 'hold', expr: 'proud', look: -0.35,
      poseKeys: [[52.75, 'hold'], [53.4, 'give'], [53.9, 'holdR'], [54.25, 'chest']],
      exprKeys: [[52.75, 'proud'], [53.4, 'wary'], [53.9, 'grin'], [54.25, 'laugh']],
      lookKeys: [[52.75, -0.35], [53.4, -0.25], [53.9, -0.35], [54.25, -0.3]],
      propKeys: [[52.75, null], [53.78, 'list']] }] },
  // p20 «Вашингтон не стал его ловить — он использовал его как курьера.»
  // hq from the right: Washington & officer2 by the table, the dusk window glowing behind.
  { id: 'p20', t0: 54.55, t1: 57.95, set: 'hq', fov: 46, cam: [2.0, 1.55, 2.75], look: [-0.15, 1.24, -2.2], camTo: [1.75, 1.52, 2.55], lookTo: [-0.15, 1.24, -2.2],
    cast: [{ who: 'washington', pos: [-0.12, 0, -2.3], pose: 'table', expr: 'neutral', look: 0.3,
      poseKeys: [[54.55, 'table'], [55.3, 'palm'], [56.0, 'point'], [56.6, 'side'], [57.3, 'chest']],
      exprKeys: [[54.55, 'neutral'], [55.3, 'think'], [56.0, 'determined'], [56.7, 'proud'], [57.3, 'smirk']],
      lookKeys: [[54.55, 0.25], [55.4, 0.35], [56.1, 0.2], [56.8, -0.1], [57.4, 0.3]] },
           { who: 'officer2', pos: [0.56, 0, -2.2], pose: 'chest', expr: 'neutral', look: -0.35,
      poseKeys: [[54.55, 'chest'], [55.4, 'hold'], [56.2, 'chest'], [57.0, 'pointL'], [57.6, 'chest']],
      exprKeys: [[54.55, 'neutral'], [55.4, 'doubt'], [56.2, 'wary'], [56.9, 'shock'], [57.5, 'proud']],
      lookKeys: [[54.55, -0.35], [55.5, -0.3], [56.3, -0.35], [57.0, -0.3], [57.6, -0.25]] }] },
  // p21 «На столе лежали фальшивые списки, а враг так и не перешёл реку.»
  // river finale: start low on the papers on the table, pull back & up to reveal the bluff, the wide river,
  // the far bank with the enemy camp & the setting sun.
  { id: 'p21', t0: 57.95, t1: TOTAL_SEC, set: 'river', fov: 46, cam: [0.15, 1.62, 2.35], look: [0.12, 1.02, -0.1], camTo: [0.35, 2.45, 5.9], lookTo: [0.1, 1.42, -3.2],
    cast: [{ who: 'washington', pos: [0.44, 0, -0.75], pose: 'hold', expr: 'neutral', look: 0.0, prop: 'list', propSide: 'R',
      poseKeys: [[57.95, 'hold'], [58.75, 'table'], [59.5, 'chest'], [60.5, 'side'], [61.3, 'chest'], [62.0, 'hang']],
      exprKeys: [[57.95, 'neutral'], [58.8, 'smirk'], [59.6, 'proud'], [60.6, 'smirk'], [61.4, 'cold'], [62.0, 'proud']],
      lookKeys: [[57.95, -0.15], [58.8, -0.25], [59.6, -0.35], [60.6, 0.1], [61.4, 0.5], [62.1, 0.45]],
      propKeys: [[57.95, 'list'], [58.85, null]] },
           { who: 'officer2', pos: [-0.68, 0, -0.8], pose: 'hang', expr: 'neutral', look: 0.4,
      poseKeys: [[57.95, 'hang'], [58.9, 'table'], [59.7, 'chest'], [60.7, 'hold'], [61.5, 'chest'], [62.2, 'hang']],
      exprKeys: [[57.95, 'neutral'], [58.9, 'wary'], [59.7, 'smirk'], [60.7, 'neutral'], [61.5, 'proud']],
      lookKeys: [[57.95, 0.4], [58.9, -0.25], [59.7, 0.35], [60.8, 0.1], [61.6, 0.35]] }] },
].filter(s => !s.skip);

export const SHOTS = raw.map((s, i) => ({ ...s, idx: i, s: F(s.t0), e: i === raw.length - 1 ? TOTAL : F(s.t1) }));
// contiguous coverage check
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].s !== SHOTS[i - 1].e) { console.warn('SHOT GAP', SHOTS[i - 1].id, SHOTS[i].id, SHOTS[i - 1].e, SHOTS[i].s); SHOTS[i].s = SHOTS[i - 1].e; }
SHOTS[SHOTS.length - 1].e = TOTAL;

// Voiced lines: [first word index, last word index, who speaks].
// ONLY the real on-screen quoted lines of the laughing officers move the lips; the narrator is
// off-screen voice-over, so every other character keeps the mouth closed.
export const TALK_LINES = [
  [62, 64, 'officer1'], // «Положить фальшивые бумаги?» (p09)
  [65, 70, 'officer2'], // «Он что, думает, шпион не отличит?» (p10)
  [71, 76, 'officer3'], // «Может, ему ещё и карту нарисовать?» (p11)
];
