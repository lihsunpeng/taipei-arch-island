/* 岸邊階梯生活場景 v75（2026-12-22 立勛實機抓正面階梯全空後修正）：
   根因：app.js 原本只在 ?debug 時才暴露 window.__agents，本模組等不到就永遠不啟動，
   一般模式階梯小人 0 人。v75 已改 app.js 一律暴露 __agents，本模組照常加入。
   四子島每島 14 人，集中在朝初始鏡頭（yaw 0.4，正面弧中心約 67°）的正面岸邊四層階梯：
   沿階梯走上走下 6（真移動、從島頂層下到水邊再走回、左右兩道換邊、端點轉身）、
   坐在階梯邊面向水面休息 4（輕晃）、兩兩面對面交談 4（揮手/點頭輪替＋雲朵對話框）。
   小人放大為原 2 倍（scale .70）＋亮色服裝與帽子，手機總覽一眼看得到；
   現代/當代島正面有南向橋頭，改集中在橋頭旁的正面右弧（約 38°），不站上橋面。
   沿用原 Coding：小人加入 window.__agents 由原繪製程式畫（四風格自動跟隨）、
   原更新迴圈走動（walker 沿 path ping-pong、端點轉身）、坐者用原 ledge 坐姿、
   對話框用原旗幟雲朵標籤系統（agent.chat）。不攔截建築點擊、不遮建築卡。 */
(function () {
  'use strict';
  if (window.__stairsLife) return;
  var XT = [.3, .6, .9], JT = [.7, .45, .2];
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
  var OUTFITS = [
    ['#E63B2E', '#1D4ED8'], ['#F59E0B', '#0F766E'], ['#0EA5A4', '#7C2D12'],
    ['#2563EB', '#FACC15'], ['#16A34A', '#1E3A8A'], ['#F97316', '#164E63'],
    ['#DC2626', '#FDE68A'], ['#0891B2', '#991B1B'], ['#FACC15', '#B91C1C'],
    ['#0D9488', '#F59E0B']
  ];
  var HATS = ['草帽', '棒球帽'];

  function ve(ang) { var m = Math.PI * 2 / 14, u = (ang % m + m) % m; return Math.cos(Math.PI / 14) / Math.cos(u - Math.PI / 14); }
  function pt(isl, tier, ang, inset) {
    var I = window.__taiIsl[isl], t = ve(ang);
    return [I.x + Math.cos(ang) * ((I.rx * .94 + XT[tier]) * t - inset),
            I.h * JT[tier] + .02,
            I.z + Math.sin(ang) * ((I.rz * .94 + XT[tier]) * t - inset)];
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
          /* v75 放大 2.2 倍：原 .35 → .77，總覽看得見 */
          scale: .77 * (role === 'child' ? .72 : .92 + rnd() * .14),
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

      /* ---- 走上走下 6：正面階梯島頂層 → 水邊，兩道換邊、方向交錯 ---- */
      var walkSpecs = [
        { at: -.85, sweep: .5, lane: .1, dir: 1 },
        { at: -.5, sweep: -.45, lane: .24, dir: -1 },
        { at: -.15, sweep: .5, lane: .1, dir: 1 },
        { at: .2, sweep: -.5, lane: .24, dir: -1 },
        { at: .55, sweep: .45, lane: .1, dir: 1 },
        { at: .88, sweep: -.5, lane: .24, dir: -1 }
      ];
      walkSpecs.forEach(function (w, wi) {
        var path = [], ang = frontAng(w.at), dirSign = w.sweep > 0 ? 1 : -1;
        var seg = Math.abs(w.sweep) * F.half * 1.6;
        ang = arc(path, isl, 0, ang, ang + dirSign * seg * .3, w.lane);
        ang = trans(path, isl, 0, 1, ang, dirSign);
        ang = arc(path, isl, 1, ang, ang + dirSign * seg * .3, w.lane);
        ang = trans(path, isl, 1, 2, ang, dirSign);
        ang = arc(path, isl, 2, ang, ang + dirSign * seg * .25, w.lane);
        /* 最後走到水邊：外擴到淺水邊、高度降到近水面 */
        var I = ISL[isl], yTop = I.h * JT[2] + .02;
        for (var i = 1; i <= 3; i++) {
          var f = i / 3, p = pt(isl, 2, ang + dirSign * .04 * f, .1 - .42 * f);
          p[1] = yTop + (.05 - yTop) * f; path.push(p);
        }
        path = dedupe(path);
        var a = make('walker', ROLES[(wi + ii) % ROLES.length], 'walk', path, {
          speed: 1.5 + rnd() * .7, dir: w.dir, tier: true,
          /* 起始位置沿整段散開，進島第一眼每層都有人 */
          t: (wi / walkSpecs.length + rnd() * .1) * Math.max(1, path.length - 1),
          wait: 0,
          stairsLife: { island: isl, pose: 'walk' }
        });
        var p0 = path[Math.min(path.length - 1, Math.floor(a.t))];
        a.x = p0[0]; a.y = p0[1]; a.z = p0[2];
        st.walk++;
      });

      /* ---- 坐在正面階梯邊休息 4：面向水面、原 ledge 坐姿輕晃 ---- */
      [[1, -.72], [2, -.32], [1, .34], [2, .74]].forEach(function (s, si) {
        var ang = frontAng(s[1]), p = pt(isl, s[0], ang, .02);
        make('ambient', ROLES[(si + 2 + ii) % ROLES.length], 'walk',
          [p, [p[0] + .001, p[1], p[2]]], {
            wait: 9999, facing: Math.atan2(Math.cos(ang), Math.sin(ang)),
            ledge: { hy: 0, ph: si * 2.1 + ii, solo: true, gest: 0 },
            stairsLife: { island: isl, pose: 'sit' }
          });
        st.sit++;
      });

      /* ---- 兩兩面對面交談 4（2 對）：站正面階梯、手勢輪替、雲朵對話框 ---- */
      [[1, -.52, 0], [2, .56, 1]].forEach(function (c, ci) {
        var tier = c[0], ang = frontAng(c[1]), lines = PHRASES[isl][c[2]];
        var I = ISL[isl], r = I.rx * .94 + XT[tier];
        var dAng = .27 / r;
        [-1, 1].forEach(function (side, si) {
          var aAng = ang + side * dAng, p = pt(isl, tier, aAng, .18);
          var q = pt(isl, tier, ang - side * dAng, .18);
          var dx = q[0] - p[0], dz = q[2] - p[2], dl = Math.hypot(dx, dz) || 1;
          var phase = ci * 2.7 + ii * 1.3;
          var a = make('ambient', ROLES[(ci * 2 + si + 1 + ii) % ROLES.length], si ? 'look' : 'wave',
            [p, [p[0] + dx / dl * .02, p[1], p[2] + dz / dl * .02]], {
              wait: 9999, chatSeed: 24 + ii * 4 + ci * 2 + si,
              stairsLife: { island: isl, pose: 'chat' }
            });
          a.facing = Math.atan2(dx, dz);
          /* 輪流說話：每 3.6 秒換人，中間停頓 .7 秒；語句輪替在地話 */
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
      version: 75, total: added.length, perIsland: stats,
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
