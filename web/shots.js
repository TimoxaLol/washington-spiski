// «Списки Вашингтона» storyboard: 21 plans at 60 fps (62.55 s voice). Pure data (no THREE).
// Framing rule: one fixed lens per plan; inside a plan only a continuous slow dolly
// (cam -> camTo, look -> lookTo); angle changes happen ONLY on the cuts below.
// Acting: dense poseKeys / exprKeys / lookKeys / propKeys so faces and hands move on the beats
// and props appear only at their scripted moment.
export const FPS = 60;
export const END_SEC = 62.55;            // voice length / final frame
export const TOTAL_SEC = END_SEC;
export const TOTAL = 3753;               // 62.55 s @ 60 fps

const F = (t) => Math.round(t * FPS);
const Z = -1.95;                         // where the cast stands behind the long table

const raw = [
  // ---------------- ACT I: the theft, the fake strength, the order ----------------
  // p01 «Шпион украл список армии Вашингтона, где было двенадцать тысяч солдат.»
  { id: 'p01', t0: 0, t1: 4.45, set: 'campNight', fov: 46, cam: [0.6, 1.52, 3.4], look: [0.12, 1.16, -1.8], camTo: [0.48, 1.5, 3.1], lookTo: [0.12, 1.16, -1.8],
    cast: [{ who: 'spy', pos: [0.1, 0, Z], pose: 'hold', expr: 'suspicious', look: 0.25, prop: 'list', propSide: 'R',
      poseKeys: [[0.0, 'hold'], [1.5, 'chest'], [2.7, 'hold'], [3.8, 'pocket'], [4.2, 'hold']],
      exprKeys: [[0.0, 'suspicious'], [1.3, 'smirk'], [2.6, 'suspicious'], [3.6, 'grin'], [4.1, 'suspicious']],
      lookKeys: [[0.0, 0.3], [1.2, -0.35], [2.4, 0.15], [3.4, 0.4], [4.1, -0.2]],
      propKeys: [[0.0, 'list']] }] },
  // p02 «Через неделю враг отказался от нападения.»
  { id: 'p02', t0: 4.45, t1: 7.05, set: 'camp', fov: 46, cam: [0.0, 1.52, 2.9], look: [-0.06, 1.24, -1.85], camTo: [0.0, 1.5, 2.7], lookTo: [-0.06, 1.24, -1.85],
    cast: [{ who: 'washington', pos: [0.4, 0, Z], pose: 'table', expr: 'neutral', look: -0.4,
      poseKeys: [[4.45, 'table'], [5.3, 'chest'], [6.1, 'table'], [6.8, 'chest']],
      exprKeys: [[4.45, 'neutral'], [5.2, 'wary'], [6.0, 'think'], [6.7, 'wary']],
      lookKeys: [[4.45, -0.4], [5.4, -0.45], [6.3, -0.35], [6.9, -0.4]] },
           { who: 'aide', pos: [-0.62, 0, Z], pose: 'hold', expr: 'wary', look: 0.4, prop: 'list', propSide: 'R',
      poseKeys: [[4.45, 'hold'], [5.4, 'give'], [6.2, 'hold'], [6.8, 'give']],
      exprKeys: [[4.45, 'wary'], [5.3, 'doubt'], [6.2, 'neutral'], [6.8, 'wary']],
      lookKeys: [[4.45, 0.4], [5.5, 0.35], [6.4, 0.4]],
      propKeys: [[4.45, 'list']] }] },
  // p03 «А солдат у Вашингтона было три тысячи.»
  { id: 'p03', t0: 7.05, t1: 9.7, set: 'camp', fov: 42, cam: [0.12, 1.5, 2.1], look: [0.02, 1.35, -1.85], camTo: [0.08, 1.48, 1.95], lookTo: [0.02, 1.35, -1.85],
    cast: [{ who: 'washington', pos: [0.02, 0, Z], pose: 'hold', expr: 'suspicious', look: -0.1, prop: 'list', propSide: 'R',
      poseKeys: [[7.05, 'hold'], [7.7, 'holdR'], [8.5, 'hold'], [9.2, 'chest']],
      exprKeys: [[7.05, 'suspicious'], [7.8, 'think'], [8.6, 'tired'], [9.3, 'determined']],
      lookKeys: [[7.05, -0.15], [7.8, 0.15], [8.6, -0.2], [9.3, 0.05]],
      propKeys: [[7.05, 'list']] }] },
  // p04 «Дело в том, что в лагере знали: среди своих есть шпион.»
  { id: 'p04', t0: 9.7, t1: 13.4, set: 'campNight', fov: 46, cam: [-0.08, 1.52, 2.8], look: [0.14, 1.24, -1.85], camTo: [0.0, 1.5, 2.62], lookTo: [0.14, 1.24, -1.85],
    cast: [{ who: 'washington', pos: [-0.36, 0, Z], pose: 'chest', expr: 'wary', look: 0.4,
      poseKeys: [[9.7, 'chest'], [10.6, 'table'], [11.6, 'lean'], [12.6, 'chest']],
      exprKeys: [[9.7, 'wary'], [10.7, 'think'], [11.7, 'suspicious'], [12.7, 'determined']],
      lookKeys: [[9.7, 0.4], [10.7, 0.35], [11.7, 0.45], [12.5, -0.3], [13.1, 0.35]] },
           { who: 'officer1', pos: [0.62, 0, Z], pose: 'side', expr: 'suspicious', look: -0.4,
      poseKeys: [[9.7, 'side'], [10.6, 'hold'], [11.5, 'lean'], [12.4, 'chest'], [13.1, 'side']],
      exprKeys: [[9.7, 'suspicious'], [10.8, 'wary'], [11.8, 'suspicious'], [12.6, 'grin'], [13.1, 'wary']],
      lookKeys: [[9.7, -0.4], [10.7, -0.35], [11.6, -0.45], [12.5, 0.4], [13.1, -0.3]] }] },
  // p05 «Арестовать его — значит показать, что знаешь.»
  { id: 'p05', t0: 13.4, t1: 15.85, set: 'camp', fov: 42, cam: [0.12, 1.5, 2.05], look: [0.02, 1.35, -1.85], camTo: [0.08, 1.48, 1.9], lookTo: [0.02, 1.35, -1.85],
    cast: [{ who: 'washington', pos: [0.02, 0, Z], pose: 'chest', expr: 'think', look: -0.1,
      poseKeys: [[13.4, 'chest'], [14.0, 'palm'], [14.9, 'chest'], [15.5, 'hold']],
      exprKeys: [[13.4, 'think'], [14.1, 'doubt'], [14.8, 'think'], [15.4, 'determined']],
      lookKeys: [[13.4, -0.1], [14.2, 0.15], [14.9, -0.2], [15.5, 0.05]] }] },
  // p06 «Тогда Вашингтон приказал положить на стол фальшивые списки.»
  { id: 'p06', t0: 15.85, t1: 19.45, set: 'camp', fov: 46, cam: [0.02, 1.52, 2.95], look: [0.0, 1.24, -1.85], camTo: [0.0, 1.5, 2.76], lookTo: [0.0, 1.24, -1.85],
    cast: [{ who: 'washington', pos: [0.42, 0, Z], pose: 'point', expr: 'determined', look: -0.35,
      poseKeys: [[15.85, 'point'], [16.7, 'open'], [17.4, 'point'], [18.2, 'table'], [19.0, 'chest']],
      exprKeys: [[15.85, 'determined'], [16.8, 'neutral'], [17.5, 'proud'], [18.4, 'smirk'], [19.1, 'proud']],
      lookKeys: [[15.85, -0.35], [16.8, -0.4], [17.5, -0.2], [18.2, -0.1], [19.0, -0.35]] },
           { who: 'officer2', pos: [-0.62, 0, Z], pose: 'give', expr: 'neutral', look: 0.4, prop: 'list', propSide: 'R',
      poseKeys: [[15.85, 'give'], [16.7, 'hold'], [17.5, 'table'], [18.4, 'hang'], [19.1, 'chest']],
      exprKeys: [[15.85, 'neutral'], [16.7, 'doubt'], [17.6, 'wary'], [18.4, 'smirk'], [19.1, 'neutral']],
      lookKeys: [[15.85, 0.4], [16.8, 0.35], [17.5, -0.25], [18.5, -0.3], [19.1, 0.35]],
      propKeys: [[15.85, 'list'], [17.78, null]] }] },
  // p07 «Ночью шпион украл бумаги и ушёл.»
  { id: 'p07', t0: 19.45, t1: 21.5, set: 'campNight', fov: 44, cam: [0.22, 1.48, 2.6], look: [0.05, 1.24, -1.85], camTo: [0.12, 1.46, 2.45], lookTo: [0.05, 1.24, -1.85],
    cast: [{ who: 'spy', pos: [0.05, 0, Z], pose: 'lean', expr: 'suspicious', look: 0.3,
      poseKeys: [[19.45, 'lean'], [20.0, 'table'], [20.35, 'hold'], [21.0, 'pocket'], [21.35, 'lean']],
      exprKeys: [[19.45, 'suspicious'], [20.1, 'smirk'], [20.7, 'grin'], [21.2, 'smirk']],
      lookKeys: [[19.45, 0.3], [20.0, -0.3], [20.6, 0.25], [21.1, 0.45]],
      propKeys: [[19.45, null], [20.25, 'list']] }] },
  // p08 «В списках стояло двенадцать тысяч человек.»
  { id: 'p08', t0: 21.5, t1: 25.0, set: 'camp', fov: 44, cam: [0.1, 1.5, 2.45], look: [0.06, 1.3, -1.85], camTo: [0.06, 1.48, 2.3], lookTo: [0.06, 1.3, -1.85],
    cast: [{ who: 'officer2', pos: [-0.34, 0, Z], pose: 'hold', expr: 'neutral', look: -0.15, prop: 'list', propSide: 'R',
      poseKeys: [[21.5, 'hold'], [22.2, 'holdR'], [23.2, 'hold'], [24.2, 'give']],
      exprKeys: [[21.5, 'neutral'], [22.4, 'wary'], [23.3, 'shock'], [24.2, 'smirk']],
      lookKeys: [[21.5, -0.35], [22.3, 0.05], [23.3, -0.3], [24.2, 0.3]],
      propKeys: [[21.5, null], [22.05, 'list']] },
           { who: 'officer3', pos: [0.52, 0, Z], pose: 'hang', expr: 'neutral', look: -0.4,
      poseKeys: [[21.5, 'hang'], [22.4, 'lean'], [23.2, 'point'], [24.3, 'chest']],
      exprKeys: [[21.5, 'neutral'], [22.5, 'wary'], [23.3, 'shock'], [24.1, 'grin']],
      lookKeys: [[21.5, -0.4], [22.4, -0.35], [23.3, -0.3], [24.2, -0.25]] }] },
  // p09 «Офицеры смеялись: «Положить фальшивые бумаги?»»  (officer1 speaks words 62-64)
  { id: 'p09', t0: 25.0, t1: 28.68, set: 'camp', fov: 46, cam: [0.0, 1.55, 3.3], look: [0.0, 1.2, -1.8], camTo: [0.0, 1.52, 3.1], lookTo: [0.0, 1.2, -1.8],
    cast: [{ who: 'officer1', pos: [-0.92, 0, Z], pose: 'chest', expr: 'grin', look: 0.3,
      poseKeys: [[25.0, 'chest'], [25.9, 'shrug'], [26.5, 'open'], [27.4, 'palm'], [28.2, 'shrug']],
      exprKeys: [[25.0, 'grin'], [25.9, 'laugh'], [26.6, 'grin'], [27.8, 'laugh']],
      lookKeys: [[25.0, 0.3], [26.0, 0.2], [26.6, 0.35], [27.8, 0.2]] },
           { who: 'officer2', pos: [0.02, 0, Z], pose: 'chest', expr: 'laugh', look: -0.3,
      poseKeys: [[25.0, 'chest'], [25.7, 'hold'], [26.5, 'chest'], [27.3, 'shrug'], [28.1, 'chest']],
      exprKeys: [[25.0, 'grin'], [25.8, 'laugh'], [26.8, 'grin'], [27.5, 'laugh']],
      lookKeys: [[25.0, -0.3], [26.0, -0.35], [27.0, -0.25], [28.0, -0.35]] },
           { who: 'officer3', pos: [0.95, 0, Z], pose: 'chest', expr: 'laugh', look: -0.4,
      poseKeys: [[25.0, 'chest'], [25.8, 'pointL'], [26.7, 'chest'], [27.4, 'shrug'], [28.2, 'chest']],
      exprKeys: [[25.0, 'laugh'], [26.0, 'grin'], [26.8, 'laugh'], [27.7, 'laugh']],
      lookKeys: [[25.0, -0.4], [26.2, -0.35], [27.2, -0.45], [28.1, -0.35]] }] },
  // p10 «Он что, думает, шпион не отличит?»  (officer2 speaks words 65-70)
  { id: 'p10', t0: 28.68, t1: 30.82, set: 'camp', fov: 45, cam: [0.2, 1.5, 2.55], look: [0.18, 1.3, -1.85], camTo: [0.15, 1.48, 2.42], lookTo: [0.18, 1.3, -1.85],
    cast: [{ who: 'officer2', pos: [-0.24, 0, Z], pose: 'palm', expr: 'smirk', look: 0.35,
      poseKeys: [[28.68, 'palm'], [29.2, 'shrug'], [29.8, 'point'], [30.4, 'open']],
      exprKeys: [[28.68, 'smirk'], [29.2, 'grin'], [29.8, 'suspicious'], [30.4, 'laugh']],
      lookKeys: [[28.68, 0.35], [29.3, 0.25], [29.9, 0.4], [30.4, 0.3]] },
           { who: 'officer3', pos: [0.62, 0, Z], pose: 'hold', expr: 'laugh', look: -0.35,
      poseKeys: [[28.68, 'hold'], [29.3, 'chest'], [29.9, 'pointL'], [30.5, 'hold']],
      exprKeys: [[28.68, 'laugh'], [29.4, 'grin'], [29.9, 'laugh'], [30.5, 'laugh']],
      lookKeys: [[28.68, -0.35], [29.5, -0.4], [30.1, -0.35]] }] },
  // p11 «Может, ему ещё и карту нарисовать?»  (officer3 speaks words 71-76)
  { id: 'p11', t0: 30.82, t1: 33.35, set: 'camp', fov: 45, cam: [0.05, 1.5, 2.5], look: [0.1, 1.3, -1.85], camTo: [0.02, 1.48, 2.36], lookTo: [0.1, 1.3, -1.85],
    cast: [{ who: 'officer3', pos: [0.26, 0, Z], pose: 'hold', expr: 'smirk', look: 0.1, prop: 'list', propSide: 'R',
      poseKeys: [[30.82, 'hold'], [31.4, 'give'], [32.0, 'open'], [32.6, 'shrug']],
      exprKeys: [[30.82, 'smirk'], [31.4, 'laugh'], [32.0, 'grin'], [32.6, 'laugh']],
      lookKeys: [[30.82, 0.05], [31.4, -0.35], [32.0, 0.1], [32.6, -0.25]],
      propKeys: [[30.82, 'list']] },
           { who: 'officer2', pos: [-0.72, 0, Z], pose: 'shrug', expr: 'laugh', look: 0.4,
      poseKeys: [[30.82, 'shrug'], [31.5, 'chest'], [32.1, 'palm'], [32.8, 'shrug']],
      exprKeys: [[30.82, 'laugh'], [31.5, 'grin'], [32.1, 'laugh'], [32.8, 'laugh']],
      lookKeys: [[30.82, 0.4], [31.5, 0.35], [32.1, 0.4]] }] },
  // p12 «Но шпион действительно украл.»
  { id: 'p12', t0: 33.35, t1: 35.25, set: 'campNight', fov: 42, cam: [0.12, 1.48, 2.1], look: [0.0, 1.34, -1.85], camTo: [0.08, 1.46, 1.95], lookTo: [0.0, 1.34, -1.85],
    cast: [{ who: 'spy', pos: [0.0, 0, Z], pose: 'hold', expr: 'smirk', look: -0.3, prop: 'list', propSide: 'R',
      poseKeys: [[33.35, 'hold'], [33.9, 'chest'], [34.6, 'holdR']],
      exprKeys: [[33.35, 'smirk'], [34.0, 'grin'], [34.6, 'proud']],
      lookKeys: [[33.35, -0.3], [34.0, 0.2], [34.6, 0.35]],
      propKeys: [[33.35, 'list']] }] },
  // p13 «Через неделю разведка донесла: враг считает, что у Вашингтона двенадцать тысяч.»
  { id: 'p13', t0: 35.25, t1: 39.45, set: 'camp', fov: 46, cam: [0.1, 1.52, 2.8], look: [0.12, 1.26, -1.85], camTo: [0.06, 1.5, 2.64], lookTo: [0.12, 1.26, -1.85],
    cast: [{ who: 'general', pos: [-0.34, 0, Z], pose: 'table', expr: 'neutral', look: 0.3,
      poseKeys: [[35.25, 'table'], [36.1, 'hold'], [37.2, 'holdR'], [38.3, 'chest'], [39.1, 'hold']],
      exprKeys: [[35.25, 'neutral'], [36.2, 'wary'], [37.3, 'proud'], [38.3, 'grin'], [39.1, 'laugh']],
      lookKeys: [[35.25, 0.3], [36.2, 0.0], [37.3, -0.3], [38.3, 0.25], [39.1, 0.1]],
      propKeys: [[35.25, null], [36.05, 'list']] },
           { who: 'spy', pos: [0.62, 0, Z], pose: 'give', expr: 'smirk', look: -0.35, prop: 'list', propSide: 'R',
      poseKeys: [[35.25, 'give'], [36.1, 'hold'], [37.2, 'chest'], [38.2, 'pocket'], [39.0, 'chest']],
      exprKeys: [[35.25, 'smirk'], [36.3, 'proud'], [37.3, 'grin'], [38.3, 'smirk'], [39.1, 'proud']],
      lookKeys: [[35.25, -0.35], [36.3, -0.3], [37.3, 0.3], [38.3, -0.35]],
      propKeys: [[35.25, 'list'], [36.02, null]] }] },
  // p14 «Нападение отложено.»
  { id: 'p14', t0: 39.45, t1: 41.05, set: 'camp', fov: 42, cam: [0.12, 1.5, 2.05], look: [0.0, 1.35, -1.85], camTo: [0.08, 1.48, 1.92], lookTo: [0.0, 1.35, -1.85],
    cast: [{ who: 'washington', pos: [0.0, 0, Z], pose: 'chest', expr: 'proud', look: 0.05,
      poseKeys: [[39.45, 'chest'], [40.0, 'hang'], [40.6, 'chest']],
      exprKeys: [[39.45, 'proud'], [40.1, 'smirk'], [40.6, 'proud']],
      lookKeys: [[39.45, 0.05], [40.1, -0.1], [40.7, 0.1]] }] },
  // p15 «И вот здесь самое странное: Вашингтон не выиграл бой.»
  { id: 'p15', t0: 41.05, t1: 44.45, set: 'camp', fov: 46, cam: [-0.1, 1.55, 3.25], look: [0.0, 1.2, -1.85], camTo: [0.0, 1.52, 2.98], lookTo: [0.0, 1.2, -1.85],
    cast: [{ who: 'washington', pos: [0.0, 0, Z], pose: 'open', expr: 'neutral', look: 0.05,
      poseKeys: [[41.05, 'open'], [42.0, 'shrug'], [42.9, 'chest'], [43.6, 'shrug'], [44.2, 'hang']],
      exprKeys: [[41.05, 'neutral'], [42.0, 'doubt'], [42.9, 'think'], [43.7, 'smirk'], [44.2, 'neutral']],
      lookKeys: [[41.05, 0.05], [42.1, -0.15], [43.0, 0.1], [43.7, -0.1], [44.2, 0.05]] }] },
  // p16 «Он выиграл время.»
  { id: 'p16', t0: 44.45, t1: 45.8, set: 'camp', fov: 42, cam: [0.12, 1.5, 1.98], look: [0.0, 1.37, -1.85], camTo: [0.08, 1.48, 1.88], lookTo: [0.0, 1.37, -1.85],
    cast: [{ who: 'washington', pos: [0.0, 0, Z], pose: 'point', expr: 'think', look: 0.15,
      poseKeys: [[44.45, 'point'], [44.95, 'up'], [45.4, 'chest']],
      exprKeys: [[44.45, 'think'], [44.95, 'proud'], [45.4, 'smirk']],
      lookKeys: [[44.45, 0.15], [44.95, 0.1], [45.4, 0.0]] }] },
  // p17 «Это как если бы ты показал грабителю пустой сейф, а он поверил, что там миллион, и ушёл.»
  { id: 'p17', t0: 45.8, t1: 50.45, set: 'camp', fov: 46, cam: [0.0, 1.52, 2.85], look: [0.0, 1.24, -1.85], camTo: [0.0, 1.5, 2.66], lookTo: [0.0, 1.24, -1.85],
    cast: [{ who: 'washington', pos: [-0.56, 0, Z], pose: 'hold', expr: 'smirk', look: 0.36,
      poseKeys: [[45.8, 'chest'], [46.5, 'hold'], [47.3, 'give'], [48.2, 'chest'], [49.2, 'side'], [50.0, 'chest']],
      exprKeys: [[45.8, 'smirk'], [46.6, 'proud'], [47.4, 'neutral'], [48.3, 'smirk'], [49.3, 'proud']],
      lookKeys: [[45.8, 0.3], [46.6, 0.36], [47.5, 0.4], [48.5, 0.35], [49.5, 0.42]],
      propKeys: [[45.8, 'list'], [48.05, null]] },
           { who: 'spy', pos: [0.52, 0, Z], pose: 'hold', expr: 'suspicious', look: -0.36,
      poseKeys: [[45.8, 'hang'], [46.5, 'lean'], [47.3, 'hold'], [48.2, 'chest'], [49.2, 'holdR'], [50.0, 'pocket']],
      exprKeys: [[45.8, 'suspicious'], [46.7, 'wary'], [47.4, 'grin'], [48.3, 'proud'], [49.3, 'smirk'], [50.0, 'grin']],
      lookKeys: [[45.8, -0.36], [46.7, -0.35], [47.5, -0.3], [48.4, 0.3], [49.4, -0.25], [50.0, 0.4]],
      propKeys: [[45.8, null], [47.72, 'list'], [49.95, null]] }] },
  // p18 «Шпиона так и не арестовали.»
  { id: 'p18', t0: 50.45, t1: 52.75, set: 'campNight', fov: 45, cam: [-0.16, 1.5, 2.55], look: [0.05, 1.28, -1.85], camTo: [-0.08, 1.48, 2.4], lookTo: [0.05, 1.28, -1.85],
    cast: [{ who: 'spy', pos: [0.05, 0, Z], pose: 'hang', expr: 'grin', look: 0.2,
      poseKeys: [[50.45, 'hang'], [51.0, 'chest'], [51.6, 'shrug'], [52.2, 'chest']],
      exprKeys: [[50.45, 'grin'], [51.1, 'proud'], [51.7, 'smirk'], [52.3, 'proud']],
      lookKeys: [[50.45, 0.2], [51.1, -0.25], [51.7, 0.15], [52.3, -0.3]] }] },
  // p19 «Он сам принёс врагу ложь.»
  { id: 'p19', t0: 52.75, t1: 54.55, set: 'camp', fov: 46, cam: [0.0, 1.5, 2.7], look: [0.0, 1.26, -1.85], camTo: [0.0, 1.48, 2.56], lookTo: [0.0, 1.26, -1.85],
    cast: [{ who: 'spy', pos: [-0.5, 0, Z], pose: 'hold', expr: 'smirk', look: 0.35, prop: 'list', propSide: 'R',
      poseKeys: [[52.75, 'hold'], [53.3, 'give'], [53.85, 'chest']],
      exprKeys: [[52.75, 'smirk'], [53.3, 'proud'], [53.9, 'grin']],
      lookKeys: [[52.75, 0.35], [53.4, 0.38], [53.9, 0.3]],
      propKeys: [[52.75, 'list'], [53.82, null]] },
           { who: 'general', pos: [0.46, 0, Z], pose: 'hold', expr: 'proud', look: -0.35,
      poseKeys: [[52.75, 'hold'], [53.4, 'give'], [53.9, 'holdR'], [54.25, 'chest']],
      exprKeys: [[52.75, 'proud'], [53.4, 'wary'], [53.9, 'grin'], [54.25, 'laugh']],
      lookKeys: [[52.75, -0.35], [53.4, -0.25], [53.9, -0.35], [54.25, -0.3]],
      propKeys: [[52.75, null], [53.78, 'list']] }] },
  // p20 «Вашингтон не стал его ловить — он использовал его как курьера.»
  { id: 'p20', t0: 54.55, t1: 57.95, set: 'camp', fov: 46, cam: [0.06, 1.52, 2.8], look: [0.12, 1.26, -1.85], camTo: [0.02, 1.5, 2.64], lookTo: [0.12, 1.26, -1.85],
    cast: [{ who: 'washington', pos: [-0.36, 0, Z], pose: 'table', expr: 'neutral', look: 0.3,
      poseKeys: [[54.55, 'table'], [55.3, 'palm'], [56.0, 'point'], [56.6, 'side'], [57.3, 'chest']],
      exprKeys: [[54.55, 'neutral'], [55.3, 'think'], [56.0, 'determined'], [56.7, 'proud'], [57.3, 'smirk']],
      lookKeys: [[54.55, 0.25], [55.4, 0.35], [56.1, 0.2], [56.8, -0.1], [57.4, 0.3]] },
           { who: 'officer2', pos: [0.56, 0, Z], pose: 'chest', expr: 'neutral', look: -0.35,
      poseKeys: [[54.55, 'chest'], [55.4, 'hold'], [56.2, 'chest'], [57.0, 'pointL'], [57.6, 'chest']],
      exprKeys: [[54.55, 'neutral'], [55.4, 'doubt'], [56.2, 'wary'], [56.9, 'shock'], [57.5, 'proud']],
      lookKeys: [[54.55, -0.35], [55.5, -0.3], [56.3, -0.35], [57.0, -0.3], [57.6, -0.25]] }] },
  // p21 «На столе лежали фальшивые списки, а враг так и не перешёл реку.»
  { id: 'p21', t0: 57.95, t1: TOTAL_SEC, set: 'camp', fov: 46, cam: [0.15, 1.5, 2.8], look: [0.08, 1.22, -1.85], camTo: [0.0, 1.58, 3.65], lookTo: [0.0, 1.2, -1.85],
    cast: [{ who: 'washington', pos: [0.46, 0, Z], pose: 'hold', expr: 'neutral', look: 0.0, prop: 'list', propSide: 'R',
      poseKeys: [[57.95, 'hold'], [58.75, 'table'], [59.5, 'chest'], [60.5, 'side'], [61.3, 'chest'], [62.0, 'hang']],
      exprKeys: [[57.95, 'neutral'], [58.8, 'smirk'], [59.6, 'proud'], [60.6, 'smirk'], [61.4, 'cold'], [62.0, 'proud']],
      lookKeys: [[57.95, -0.15], [58.8, -0.25], [59.6, -0.35], [60.6, 0.1], [61.4, 0.5], [62.1, 0.45]],
      propKeys: [[57.95, 'list'], [58.85, null]] },
           { who: 'officer2', pos: [-0.64, 0, Z], pose: 'hang', expr: 'neutral', look: 0.4,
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
