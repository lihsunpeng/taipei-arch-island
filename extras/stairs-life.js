/* 岸邊階梯生活場景 v77（2026-12-22 立勛 14:04 實機截圖重做，照 SOP23 測量後修正）：
   真根因（測量見 your_files/taipei-v77-measure/coords.md）：v76 人座標只用日式原版半徑，
   但島體繪製 E() 在玩具風水平放大 ×1.14、可愛風 ×1.70，階梯人整個人埋進 tier 牆內，
   玩具/可愛風平台面空無一人（立勛截圖為玩具風）；北兩島正面弧中心 38° 又偏離鏡頭朝向面 67°。
   v77 修正：
   1. 人路徑跟隨風格縮放：以島中心為原點水平 ×(玩具1.14/可愛1.70)，可愛風高度同步 ×.82，
      切換風格即時重算路徑（原更新迴圈照常走動），四風格人都在平台面上。
   2. 四島正面弧統一朝鏡頭：中心 62°、半寬 34°（28–96°），正面中央每層都有人、不藏背面。
   3. 每島 28 人：環島漫步 8（每層 2 人沿平台環帶真位移來回、左右換道）、
      下階梯走到水邊 4、坐平台邊休息 8（每層 2）、兩兩聊天 8（每層一對＋雲朵對話框）。
   4. 比例 scale .42（島民 .35 的 1.2 倍，手機總覽與近景一眼看得到），亮色服裝＋亮色帽/黃雨傘。
   5. 船/巴士路徑可愛風自動外擴 ×1.3（島體 ×1.7 時不撞島）；航線半徑在 app.js 同步調整，
      距玩具風島體外緣淨空 ≥2.0（驗證數字見 coords.md / verify.json）。
   沿用原 Coding：小人加入 window.__agents 由原繪製程式畫、原更新迴圈走動、
   坐者用原 ledge 坐姿、對話框用原旗幟雲朵標籤（agent.chat）。不攔截建築點擊。 */
(function () {
  'use strict';
  if (window.__stairsLife) return;
  var XT = [.45, .9, 1.35], JT = [.7, .45, .2]; /* 與 app.js 島體生成一致：平台環帶寬 .45 */
  /* 正面弧中心/半寬（弧度）：四島統一朝初始鏡頭（yaw .4 → 朝向面 67°），中心 62° 半寬 34° */
  var FRONT = { c: 1.08, half: .60 };
  var PHRASES = {
    history: [['龍山寺前好熱鬧', '北門又露臉了', '老街慢慢逛', '紅樓市集開了'], ['剝皮寮的紅磚真美', '來去華山看展', '保安宮好莊嚴', '霞海城隍保平安']],
    dining: [['珍奶半糖少冰', '夜市先吃哪一攤？', '滷肉飯加蛋！', '小籠包十八摺'], ['士林夜市人擠人', '永康街吃芒果冰', '寧夏夜市走起', '鼎泰豐要排隊囉']],
    modern: [['圓山飯店好壯觀', '故宮白菜在那邊', '老建築真有味道', '中山堂看電影'], ['臺大傅鐘響了', '松菸散步去', '王大閎的飛簷好美', '國父紀念館看夕陽']],
    contemporary: [['101 今天好清楚', '河邊風好舒服', '夕陽快來了', '北投圖書館好綠'], ['陶朱隱園像棵樹', '大巨蛋看球去', '表演藝術中心好酷', '淡水河邊吹吹風']]
  };
  var ROLES = ['citizen', 'elder', 'office', 'hiker', 'child', 'worker'];
  var OUTFITS = [ /* 與沙色平台/草地高對比，總覽看得到；不用粉紅 */
    ['#D92323', '#1D4ED8'], ['#F97316', '#123B7A'], ['#0B7A75', '#7C2D12'],
    ['#1D4ED8', '#F8FAFC'], ['#15803D', '#1E3A8A'], ['#EA580C', '#164E63'],
    ['#B91C1C', '#0F766E'], ['#0369A1', '#991B1B'], ['#6D28D9', '#F8FAFC'],
    ['#0F766E', '#B91C1C']
  ];
  var HATS = ['草帽', '棒球帽', '黃雨傘', '棒球帽'];
  var BOAT_KINDS = ['junk', 'steamer', 'hongtou', 'shuangjiang', 'sanban', 'tiaobai',
    'tankerEG', 'tankerYM', 'ferry', 'speed', 'sail', 'bus'];

  function ve(ang) { var m = Math.PI * 2 / 14, u = (ang % m + m) % m; return Math.cos(Math.PI / 14) / Math.cos(u - Math.PI / 14); }
  /* 路徑點格式 [x, y, z, yCute]：y=日式/玩具/積木高度，yCute=可愛風高度（島體高×.8） */
  function pt(isl, tier, ang, inset) {
    var I = window.__taiIsl[isl], t = ve(ang);
    return [I.x + Math.cos(ang) * ((I.rx * .94 + XT[tier]) * t - inset),
            I.h * JT[tier] + .02,
            I.z + Math.sin(ang) * ((I.rz * .94 + XT[tier]) * t - inset),
            I.h * JT[tier] * .82 + .02];
  }
  /* 四層平台：layer 0=島頂草地邊（h+.12），1/2/3=三層階梯平台 */
  function lpt(isl, layer, ang, inset) {
    if (layer === 0) {
      var I = window.__taiIsl[isl], t = ve(ang);
      return [I.x + Math.cos(ang) * (I.rx * .94 * t - .18 - inset), I.h + .12,
              I.z + Math.sin(ang) * (I.rz * .94 * t - .18 - inset), I.h + .07];
    }
    return pt(isl, layer - 1, ang, inset);
  }
  function larc(path, isl, layer, a0, a1, inset) {
    var n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / .07));
    for (var i = 0; i <= n; i++) path.push(lpt(isl, layer, a0 + (a1 - a0) * i / n, inset));
    return a1;
  }
  function ltrans(path, isl, fromLayer, toLayer, ang, dirSign, inset) {
    var I = window.__taiIsl[isl], r = I.rx * .94 + 1;
    var sweep = dirSign * .55 / r;
    var p0 = lpt(isl, fromLayer, ang, inset);
    for (var i = 1; i <= 4; i++) {
      var f = i / 4, p = lpt(isl, toLayer, ang + sweep * f, inset);
      p[0] = p0[0] + (p[0] - p0[0]) * f;
      p[1] = p0[1] + (p[1] - p0[1]) * f;
      p[2] = p0[2] + (p[2] - p0[2]) * f;
      p[3] = p0[3] + (p[3] - p0[3]) * f;
      path.push(p);
    }
    return ang + sweep;
  }
  function dedupe(path) {
    return path.filter(function (p, i) {
      if (!i) return true;
      var q = path[i - 1];
      return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > .03;
    });
  }

  /* ---- 風格縮放同步：人以島中心、船以原點為原點重算路徑 ---- */
  var registry = []; /* {agent, cx, cz, base:[[x,y,z,yCute]...], boat:bool} */
  var curStyle = null;
  function styleFactor(style, boat) {
    if (boat) return style === 'cute' ? 1.3 : 1;
    return style === 'cute' ? 1.7 : style === 'toy' ? 1.14 : 1;
  }
  function applyStyle(style) {
    curStyle = style;
    registry.forEach(function (e) {
      var f = styleFactor(style, e.boat);
      e.agent.path.forEach(function (p, i) {
        var b = e.base[i];
        p[0] = e.cx + (b[0] - e.cx) * f;
        p[2] = e.cz + (b[2] - e.cz) * f;
        if (!e.boat) p[1] = style === 'cute' ? b[3] : b[1];
      });
      /* 立即把人/船移到新路徑對應位置，不等下一幀 */
      var a = e.agent, path = a.path;
      var idx = Math.max(0, Math.min(path.length - 1, Math.floor(a.t || 0)));
      if (a.kind === 'ambient' || a.ledge) idx = 0;
      a.x = path[idx][0]; a.y = path[idx][1]; a.z = path[idx][2];
    });
  }
  function register(agent, cx, cz, boat) {
    registry.push({
      agent: agent, cx: cx, cz: cz, boat: !!boat,
      base: agent.path.map(function (p) { return [p[0], p[1], p[2], p[3] !== undefined ? p[3] : p[1]]; })
    });
  }

  function start() {
    var A = window.__agents, ISL = window.__taiIsl;
    if (!A || !ISL || !A.length) return false;
    var donors = {};
    A.forEach(function (a) {
      if (a.look && a.look.home && (a.kind === 'walker' || a.kind === 'ambient')) {
        (donors[a.look.home] = donors[a.look.home] || []).push(a);
      }
    });
    var seed = 11, outfitIdx = 0;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var stats = {}, added = [];

    Object.keys(ISL).forEach(function (isl, ii) {
      var F = FRONT, pool = donors[isl] || A.filter(function (a) { return a.look; });
      var di = ii * 5;
      function make(kind, role, pose, path, extra) {
        var d = pool[di++ % pool.length];
        var outfit = OUTFITS[outfitIdx % OUTFITS.length];
        var a = {
          kind: kind, role: role, pose: pose, path: path, t: 0,
          speed: 0, stride: rnd() * 6, color: outfit[0], pants: outfit[1],
          skin: d.skin, hair: d.hair, glasses: !!d.glasses,
          /* v77 scale .42：島民 .35 的 1.2 倍，總覽/近景一眼看得到又不巨大 */
          scale: .42 * (role === 'child' ? .72 : .95 + rnd() * .1),
          facing: 0, x: path[0][0], y: path[0][1], z: path[0][2],
          dir: 1, wait: 0, amp: kind === 'walker' ? 1 : 0,
          look: JSON.parse(JSON.stringify(d.look))
        };
        a.look.home = isl;
        a.look.acc = HATS[outfitIdx % HATS.length];
        a.look.accCol = outfit[0];
        outfitIdx++;
        Object.assign(a, extra || {});
        A.push(a); added.push(a);
        register(a, ISL[isl].x, ISL[isl].z, false);
        return a;
      }
      var st = stats[isl] = { ring: 0, descend: 0, sit: 0, chat: 0 };
      function frontAng(frac) { return F.c + frac * F.half; }

      /* ---- 環島漫步 8：每層 2 人沿平台環帶真位移來回（左右換道、端點轉身） ---- */
      for (var layer = 0; layer <= 3; layer++) {
        [0, 1].forEach(function (lane) {
          var inset = layer === 0 ? (lane ? .16 : 0) : (lane ? .31 : .13); /* 島頂道含 lpt 的 .18，總 inset ≤.34 在環帶內 */
          var path = [];
          larc(path, isl, layer, frontAng(-1), frontAng(1), inset);
          path = dedupe(path);
          var frac = (layer * 2 + lane + ii) / 8;
          var a = make('walker', ROLES[(layer * 2 + lane + ii) % ROLES.length], 'walk', path, {
            speed: 1.05 + rnd() * .45, dir: lane ? -1 : 1, tier: true,
            t: frac * Math.max(1, path.length - 1), wait: 0,
            stairsLife: { island: isl, pose: 'ring', layer: layer }
          });
          var p0 = path[Math.min(path.length - 1, Math.floor(a.t))];
          a.x = p0[0]; a.y = p0[1]; a.z = p0[2];
          st.ring++;
        });
      }

      /* ---- 下階梯走到水邊 4：島頂邊 → 三層平台 → 水邊，連通上下慢慢走 ---- */
      [-.75, -.25, .25, .75].forEach(function (at, wi) {
        var path = [], ang = frontAng(at), dirSign = wi % 2 ? -1 : 1;
        var seg = F.half * .62;
        for (var l = 0; l <= 3; l++) {
          ang = larc(path, isl, l, ang, ang + dirSign * seg * .22, .2);
          if (l < 3) ang = ltrans(path, isl, l, l + 1, ang, dirSign, .2);
        }
        var I = ISL[isl], yTop = I.h * JT[2] + .02, yTopC = I.h * JT[2] * .82 + .02;
        for (var i = 1; i <= 3; i++) {
          var f = i / 3, p = pt(isl, 2, ang + dirSign * .04 * f, .12 - .55 * f);
          p[1] = yTop + (.05 - yTop) * f;
          p[3] = yTopC + (.05 - yTopC) * f;
          path.push(p);
        }
        path = dedupe(path);
        var a = make('walker', ROLES[(wi + 2 + ii) % ROLES.length], 'walk', path, {
          speed: 1.0 + rnd() * .4, dir: wi % 2 ? -1 : 1, tier: true,
          t: ((wi + ii) / 4 + .08) % 1 * Math.max(1, path.length - 1), wait: 0,
          stairsLife: { island: isl, pose: 'descend', layer: wi % 4 }
        });
        var p0 = path[Math.min(path.length - 1, Math.floor(a.t))];
        a.x = p0[0]; a.y = p0[1]; a.z = p0[2];
        st.descend++;
      });

      /* ---- 坐休息 8：每層 2 人，坐平台邊面向水面、原 ledge 坐姿輕晃 ---- */
      [[0, -.85], [0, .72], [1, -.5], [1, .9], [2, -.92], [2, .45], [3, -.62], [3, .82]].forEach(function (sp, si) {
        var layer = sp[0], ang = frontAng(sp[1]), p = lpt(isl, layer, ang, layer === 0 ? -.08 : .06);
        make('ambient', ROLES[(si + 2 + ii) % ROLES.length], 'walk',
          [p, [p[0] + .001, p[1], p[2], p[3]]], {
            wait: 9999, facing: Math.atan2(Math.cos(ang), Math.sin(ang)),
            ledge: { hy: 0, ph: si * 2.1 + ii, solo: true, gest: 0 },
            stairsLife: { island: isl, pose: 'sit', layer: layer }
          });
        st.sit++;
      });

      /* ---- 兩兩聊天 8：每層一對，站平台中間面對面、手勢輪替、雲朵對話框 ---- */
      [[0, -.12, 0], [1, .28, 1], [2, -.38, 0], [3, .5, 1]].forEach(function (c, ci) {
        var layer = c[0], ang = frontAng(c[1]), lines = PHRASES[isl][c[2]];
        var I = ISL[isl], r = I.rx * .94 + (layer === 0 ? 0 : XT[layer - 1]);
        var dAng = .19 / r;
        [-1, 1].forEach(function (side, si) {
          var aAng = ang + side * dAng, p = lpt(isl, layer, aAng, layer === 0 ? .04 : .22);
          var q = lpt(isl, layer, ang - side * dAng, layer === 0 ? .04 : .22);
          var dx = q[0] - p[0], dz = q[2] - p[2], dl = Math.hypot(dx, dz) || 1;
          var phase = ci * 2.7 + ii * 1.3;
          var a = make('ambient', ROLES[(ci * 2 + si + 1 + ii) % ROLES.length], si ? 'look' : 'wave',
            [p, [p[0] + dx / dl * .02, p[1], p[2] + dz / dl * .02, p[3]]], {
              wait: 9999, chatSeed: 24 + ii * 4 + ci * 2 + si,
              stairsLife: { island: isl, pose: 'chat', layer: layer }
            });
          a.facing = Math.atan2(dx, dz);
          a.chat = function () {
            var cyc = (performance.now() / 1000 + phase) % 7.2;
            var turn = cyc < 3.6 ? 0 : 1, local = cyc % 3.6;
            if (turn !== si || local > 2.9) return '';
            var idx = Math.floor((performance.now() / 7200 + phase)) % lines.length;
            return lines[(idx + si * 2) % lines.length];
          };
          a.__chatSide = si; a.__chatPhase = phase;
          st.chat++;
        });
      });
    });

    /* 船/巴士登記：可愛風島體 ×1.7 時路徑外擴 ×1.3 不撞島 */
    var boats = A.filter(function (a) { return BOAT_KINDS.indexOf(a.kind) >= 0; });
    boats.forEach(function (b) { register(b, 0, .2, true); });

    /* 交談手勢輪替：說話的人揮手/比劃，聽的人看著點頭 */
    setInterval(function () {
      added.forEach(function (a) {
        if (!a.stairsLife || a.stairsLife.pose !== 'chat') return;
        var cyc = (performance.now() / 1000 + a.__chatPhase) % 7.2;
        var speaking = (cyc < 3.6 ? 0 : 1) === a.__chatSide;
        a.pose = speaking ? 'wave' : 'look';
      });
    }, 450);

    /* 風格同步：載入即套用目前風格，之後切換即時跟隨 */
    applyStyle(window.__taiStyle || 'japanese');
    setInterval(function () {
      var s = window.__taiStyle || 'japanese';
      if (s !== curStyle) applyStyle(s);
    }, 250);

    window.__stairsLife = {
      version: 77, total: added.length, perIsland: stats,
      agents: added, boats: boats.length,
      applyStyle: applyStyle, styleFactor: styleFactor,
      currentStyle: function () { return curStyle; }
    };
    return true;
  }

  if (!start()) {
    var tries = 0;
    var iv = setInterval(function () {
      if (start() || ++tries > 2400) clearInterval(iv);
    }, 250);
  }
})();
