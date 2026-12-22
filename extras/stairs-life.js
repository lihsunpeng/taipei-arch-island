/* 岸邊階梯生活場景 v76（2026-12-22 立勛實機抓正面階梯全空＋三島統一補令）：
   每子島四層平台環島（①島頂草地邊 ②③④三層階梯平台，平台加寬 .3→.45），
   每層都有人：漫步（真位移＋高度、連通上下慢慢走到水邊再走回、左右換邊、端點轉身）、
   坐平台邊面向水面休息（輕晃）、兩兩面對面聊天（揮手/點頭輪替＋雲朵對話框）。
   每島 24 人（漫步 8 起始分佈四層、坐 8 每層 2、聊 8 每層一對），集中朝初始鏡頭
   （yaw 0.4，正面弧中心約 67°）的正面弧；現代/當代避南向橋頭取正面右弧約 38°。
   比例照立勛補令：v75 放大 2.2 倍（scale .77）太巨大，v76 縮至 scale .33
   （約放大版 0.39、不超過一般島民 .35，與建築協調）；帽子/坐墊隨人縮放，
   對話框高度在 app.js 同步降低不遮人。亮色服裝，手機總覽仍看得到。
   沿用原 Coding：小人加入 window.__agents 由原繪製程式畫（四風格自動跟隨）、
   原更新迴圈走動、坐者用原 ledge 坐姿、對話框用原旗幟雲朵標籤（agent.chat）。
   不攔截建築點擊、不遮建築卡。 */
(function () {
  'use strict';
  if (window.__stairsLife) return;
  var XT = [.45, .9, 1.35], JT = [.7, .45, .2]; /* v76 平台加寬：每層 .45 寬，站人漫步不擠 */
  /* 正面弧中心/半寬（弧度）：時光/美食朝初始鏡頭 67°；現代/當代避南向橋頭取 38° */
  var FRONT = {
    history: { c: 1.17, half: .68 },
    dining: { c: 1.17, half: .68 },
    modern: { c: .66, half: .34 },
    contemporary: { c: .66, half: .34 }
  };
  var PHRASES = {
    history: [['龍山寺前好熱鬧', '北門又露臉了', '老街慢慢逛', '紅樓市集開了'], ['剝皮寮的紅磚真美', '來去華山看展', '保安宮好莊嚴', '霞海城隍保平安']],
    dining: [['珍奶半糖少冰', '夜市先吃哪一攤？', '滷肉飯加蛋！', '小籠包十八摺'], ['士林夜市人擠人', '永康街吃芒果冰', '寧夏夜市走起', '鼎泰豐要排隊囉']],
    modern: [['圓山飯店好壯觀', '故宮白菜在那邊', '老建築真有味道', '中山堂看電影'], ['臺大傅鐘響了', '松菸散步去', '王大閎的飛簷好美', '國父紀念館看夕陽']],
    contemporary: [['101 今天好清楚', '河邊風好舒服', '夕陽快來了', '北投圖書館好綠'], ['陶朱隱園像棵樹', '大巨蛋看球去', '表演藝術中心好酷', '淡水河邊吹吹風']]
  };
  var ROLES = ['citizen', 'elder', 'office', 'hiker', 'child', 'worker'];
  /* 亮色服裝（上衣/褲子），總覽也看得見；不用粉紅 */
  var OUTFITS = [ /* 與沙色平台/草地高對比，總覽看得到 */
    ['#D92323', '#1D4ED8'], ['#F97316', '#123B7A'], ['#0B7A75', '#7C2D12'],
    ['#1D4ED8', '#F8FAFC'], ['#15803D', '#1E3A8A'], ['#EA580C', '#164E63'],
    ['#B91C1C', '#0F766E'], ['#0369A1', '#991B1B'], ['#6D28D9', '#F8FAFC'],
    ['#0F766E', '#B91C1C']
  ];
  var HATS = ['草帽', '棒球帽'];

  function ve(ang) { var m = Math.PI * 2 / 14, u = (ang % m + m) % m; return Math.cos(Math.PI / 14) / Math.cos(u - Math.PI / 14); }
  function pt(isl, tier, ang, inset) {
    var I = window.__taiIsl[isl], t = ve(ang);
    return [I.x + Math.cos(ang) * ((I.rx * .94 + XT[tier]) * t - inset),
            I.h * JT[tier] + .02,
            I.z + Math.sin(ang) * ((I.rz * .94 + XT[tier]) * t - inset)];
  }
  /* 四層平台：layer 0=島頂草地邊（h+.12，草地緣內 .18），1/2/3=三層階梯平台 */
  function lpt(isl, layer, ang, inset) {
    if (layer === 0) {
      var I = window.__taiIsl[isl], t = ve(ang);
      return [I.x + Math.cos(ang) * (I.rx * .94 * t - .18 - inset), I.h + .12,
              I.z + Math.sin(ang) * (I.rz * .94 * t - .18 - inset)];
    }
    return pt(isl, layer - 1, ang, inset);
  }
  function larc(path, isl, layer, a0, a1, inset) {
    var n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / .08));
    for (var i = 0; i <= n; i++) path.push(lpt(isl, layer, a0 + (a1 - a0) * i / n, inset));
    return a1;
  }
  /* 下一層：角度小掃、半徑與高度在兩層間漸變（真走下台階） */
  function ltrans(path, isl, fromLayer, toLayer, ang, dirSign, inset) {
    var I = window.__taiIsl[isl], r = I.rx * .94 + 1;
    var sweep = dirSign * .55 / r;
    var p0 = lpt(isl, fromLayer, ang, inset);
    for (var i = 1; i <= 4; i++) {
      var f = i / 4, p = lpt(isl, toLayer, ang + sweep * f, inset);
      p[0] = p0[0] + (p[0] - p0[0]) * f;
      p[1] = p0[1] + (p[1] - p0[1]) * f;
      p[2] = p0[2] + (p[2] - p0[2]) * f;
      path.push(p);
    }
    return ang + sweep;
  }
  function arc(path, isl, tier, a0, a1, inset) {
    var n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / .1));
    for (var i = 0; i <= n; i++) path.push(pt(isl, tier, a0 + (a1 - a0) * i / n, inset));
    return a1;
  }
  /* 下一層台階：角度小掃、高度在兩層間漸變 */
  function trans(path, isl, fromTier, toTier, ang, dirSign) {
    var I = window.__taiIsl[isl], r = I.rx * .94 + XT[Math.max(fromTier, toTier)] - .2;
    var sweep = dirSign * .5 / r, y0 = I.h * JT[fromTier] + .02, y1 = I.h * JT[toTier] + .02;
    for (var i = 1; i <= 4; i++) {
      var f = i / 4, p = pt(isl, toTier, ang + sweep * f, .2);
      p[1] = y0 + (y1 - y0) * f; path.push(p);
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

  function start() {
    var A = window.__agents, ISL = window.__taiIsl;
    if (!A || !ISL || !A.length) return false;
    var donors = {};
    A.forEach(function (a) {
      if (a.look && a.look.home && (a.kind === 'walker' || a.kind === 'ambient')) {
        (donors[a.look.home] = donors[a.look.home] || []).push(a);
      }
    });
    var seed = 7, outfitIdx = 0;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var stats = {}, added = [];

    Object.keys(ISL).forEach(function (isl, ii) {
      var F = FRONT[isl], pool = donors[isl] || A.filter(function (a) { return a.look; });
      var di = ii * 5;
      function make(kind, role, pose, path, extra) {
        var d = pool[di++ % pool.length];
        var outfit = OUTFITS[outfitIdx++ % OUTFITS.length];
        var a = {
          kind: kind, role: role, pose: pose, path: path, t: 0,
          speed: 0, stride: rnd() * 6, color: outfit[0], pants: outfit[1],
          skin: d.skin, hair: d.hair, glasses: !!d.glasses,
          /* v76 比例協調：scale .33，不超過一般島民 .35（v75 .77 太巨大已縮） */
          scale: .33 * (role === 'child' ? .72 : .92 + rnd() * .14),
          facing: 0, x: path[0][0], y: path[0][1], z: path[0][2],
          dir: 1, wait: 0, amp: kind === 'walker' ? 1 : 0,
          look: JSON.parse(JSON.stringify(d.look))
        };
        a.look.home = isl;
        a.look.acc = HATS[outfitIdx % HATS.length];
        a.look.accCol = outfit[0];
        Object.assign(a, extra || {});
        A.push(a); added.push(a);
        return a;
      }
      var st = stats[isl] = { walk: 0, sit: 0, chat: 0 };
      /* 正面弧取角：frac -1..1 對應中心±半寬 */
      function frontAng(frac) { return F.c + frac * F.half; }

      /* ---- 漫步 8：島頂邊 → 三層平台 → 水邊，連通上下慢慢走、兩道換邊 ----
         起始位置沿整段散開，進島第一眼四層都有人在走 */
      var walkSpecs = [
        { at: -.88, sweep: .5, lane: .08, dir: 1 }, { at: -.62, sweep: -.45, lane: .26, dir: -1 },
        { at: -.36, sweep: .5, lane: .08, dir: 1 }, { at: -.12, sweep: -.5, lane: .26, dir: -1 },
        { at: .12, sweep: .5, lane: .08, dir: 1 }, { at: .36, sweep: -.45, lane: .26, dir: -1 },
        { at: .62, sweep: .45, lane: .08, dir: 1 }, { at: .88, sweep: -.5, lane: .26, dir: -1 }
      ];
      walkSpecs.forEach(function (w, wi) {
        var path = [], ang = frontAng(w.at), dirSign = w.sweep > 0 ? 1 : -1;
        var seg = Math.abs(w.sweep) * F.half * 1.35;
        for (var layer = 0; layer <= 3; layer++) {
          ang = larc(path, isl, layer, ang, ang + dirSign * seg * .22, w.lane);
          if (layer < 3) ang = ltrans(path, isl, layer, layer + 1, ang, dirSign, w.lane);
        }
        /* 最後走到水邊：外擴到淺水邊、高度降到近水面 */
        var I = ISL[isl], yTop = I.h * JT[2] + .02;
        for (var i = 1; i <= 3; i++) {
          var f = i / 3, p = pt(isl, 2, ang + dirSign * .04 * f, .1 - .5 * f);
          p[1] = yTop + (.05 - yTop) * f; path.push(p);
        }
        path = dedupe(path);
        var a = make('walker', ROLES[(wi + ii) % ROLES.length], 'walk', path, {
          speed: 1.1 + rnd() * .5, dir: w.dir, tier: true,
          t: (wi / walkSpecs.length + rnd() * .06) * Math.max(1, path.length - 1),
          wait: 0,
          stairsLife: { island: isl, pose: 'walk', layer: wi % 4 }
        });
        var p0 = path[Math.min(path.length - 1, Math.floor(a.t))];
        a.x = p0[0]; a.y = p0[1]; a.z = p0[2];
        st.walk++;
      });

      /* ---- 坐休息 8：每層 2 人，坐平台邊面向水面、原 ledge 坐姿輕晃 ---- */
      [[0, -.7], [0, .55], [1, -.45], [1, .8], [2, -.8], [2, .4], [3, -.55], [3, .7]].forEach(function (sp, si) {
        var layer = sp[0], ang = frontAng(sp[1]), p = lpt(isl, layer, ang, layer === 0 ? -.1 : .05);
        make('ambient', ROLES[(si + 2 + ii) % ROLES.length], 'walk',
          [p, [p[0] + .001, p[1], p[2]]], {
            wait: 9999, facing: Math.atan2(Math.cos(ang), Math.sin(ang)),
            ledge: { hy: 0, ph: si * 2.1 + ii, solo: true, gest: 0 },
            stairsLife: { island: isl, pose: 'sit', layer: layer }
          });
        st.sit++;
      });

      /* ---- 兩兩聊天 8：每層一對，站平台中間面對面、手勢輪替、雲朵對話框 ---- */
      [[0, .05, 0], [1, -.15, 1], [2, .15, 0], [3, -.05, 1]].forEach(function (c, ci) {
        var layer = c[0], ang = frontAng(c[1]), lines = PHRASES[isl][c[2]];
        var I = ISL[isl], r = I.rx * .94 + (layer === 0 ? 0 : XT[layer - 1]);
        var dAng = .16 / r;
        [-1, 1].forEach(function (side, si) {
          var aAng = ang + side * dAng, p = lpt(isl, layer, aAng, layer === 0 ? .05 : .2);
          var q = lpt(isl, layer, ang - side * dAng, layer === 0 ? .05 : .2);
          var dx = q[0] - p[0], dz = q[2] - p[2], dl = Math.hypot(dx, dz) || 1;
          var phase = ci * 2.7 + ii * 1.3;
          var a = make('ambient', ROLES[(ci * 2 + si + 1 + ii) % ROLES.length], si ? 'look' : 'wave',
            [p, [p[0] + dx / dl * .02, p[1], p[2] + dz / dl * .02]], {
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

    /* 交談手勢輪替：說話的人揮手/比劃，聽的人看著點頭（pose look 輕晃） */
    setInterval(function () {
      added.forEach(function (a) {
        if (!a.stairsLife || a.stairsLife.pose !== 'chat') return;
        var cyc = (performance.now() / 1000 + a.__chatPhase) % 7.2;
        var speaking = (cyc < 3.6 ? 0 : 1) === a.__chatSide;
        a.pose = speaking ? 'wave' : 'look';
      });
    }, 450);

    window.__stairsLife = {
      version: 76, total: added.length, perIsland: stats,
      agents: added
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
