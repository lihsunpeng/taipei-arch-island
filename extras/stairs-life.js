/* 岸邊階梯生活場景 v73（2026-12-22 立勛指示）：
   四子島每個岸邊階梯新增 14 人：沿階梯走上走下 6（真移動、上下台階高度變化、
   左右兩道換邊、到端點轉身）、坐在階梯邊面向水面看風景 4（輕晃）、
   兩兩面對面交談 4（揮手/點頭手勢輪替＋雲朵對話框輪替在地語句）。
   沿用原 Coding：小人直接加入 window.__agents，由原繪製程式畫（四風格參數自動跟隨）、
   原更新迴圈走動（walker 沿 path ping-pong、端點轉身）、坐者用原 ledge 坐姿、
   對話框用原旗幟雲朵標籤系統（app.js 標籤迴圈支援 agent.chat）。
   階梯幾何與原程式一致：三層 tier 高度 h*[.7,.45,.2]、外擴 [.3,.6,.9]、14 邊形修正；
   角度避開橋頭與既有岸邊活動角（同原 To() 缺口計算），不攔截建築點擊。 */
(function () {
  'use strict';
  if (window.__stairsLife) return;
  var XT = [.3, .6, .9], JT = [.7, .45, .2];
  var NEIGH = { history: ['dining', 'modern'], dining: ['history', 'contemporary'], modern: ['history', 'contemporary'], contemporary: ['dining', 'modern'] };
  var PHRASES = {
    history: [['龍山寺前好熱鬧', '北門又露臉了', '老街慢慢逛', '紅樓市集開了'], ['剝皮寮的紅磚真美', '來去華山看展', '保安宮好莊嚴', '霞海城隍保平安']],
    dining: [['珍奶半糖少冰', '夜市先吃哪一攤？', '滷肉飯加蛋！', '小籠包十八摺'], ['士林夜市人擠人', '永康街吃芒果冰', '寧夏夜市走起', '鼎泰豐要排隊囉']],
    modern: [['圓山飯店好壯觀', '故宮白菜在那邊', '老建築真有味道', '中山堂看電影'], ['臺大傅鐘響了', '松菸散步去', '王大閎的飛簷好美', '國父紀念館看夕陽']],
    contemporary: [['101 今天好清楚', '河邊風好舒服', '夕陽快來了', '北投圖書館好綠'], ['陶朱隱園像棵樹', '大巨蛋看球去', '表演藝術中心好酷', '淡水河邊吹吹風']]
  };
  var ROLES = ['citizen', 'elder', 'office', 'hiker', 'child', 'worker'];

  function ve(ang) { var m = Math.PI * 2 / 14, u = (ang % m + m) % m; return Math.cos(Math.PI / 14) / Math.cos(u - Math.PI / 14); }
  function pt(isl, tier, ang, inset) {
    var I = window.__taiIsl[isl], t = ve(ang);
    return [I.x + Math.cos(ang) * ((I.rx * .94 + XT[tier]) * t - inset),
            I.h * JT[tier] + .02,
            I.z + Math.sin(ang) * ((I.rz * .94 + XT[tier]) * t - inset)];
  }
  /* 可用角度缺口：避橋頭 ±.55 與岸邊活動角 ±.2（同原 To()） */
  function gaps(isl) {
    var I = window.__taiIsl[isl], u = Math.PI * 2, y = [];
    NEIGH[isl].forEach(function (n) {
      var L = window.__taiIsl[n], w = Math.atan2(L.z - I.z, L.x - I.x);
      y.push([w - .55, w + .55]);
    });
    [.22, .78, 1.22, 1.78].forEach(function (s) { var l = s * Math.PI; y.push([l - .2, l + .2]); });
    var k = y.map(function (p) { var w = (p[0] % u + u) % u; return [w, w + (p[1] - p[0])]; })
             .sort(function (a, b) { return a[0] - b[0]; }), c = [];
    k.forEach(function (p) {
      if (c.length && p[0] <= c[c.length - 1][1]) c[c.length - 1][1] = Math.max(c[c.length - 1][1], p[1]);
      else c.push([p[0], p[1]]);
    });
    var t = [];
    for (var i = 0; i < c.length; i++) {
      var l = c[i][1], w = i + 1 < c.length ? c[i + 1][0] : c[0][0] + u;
      if (w - l > .45) t.push([l, w]);
    }
    return t;
  }
  function arc(path, isl, tier, a0, a1, inset) {
    var n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / .14));
    for (var i = 0; i <= n; i++) path.push(pt(isl, tier, a0 + (a1 - a0) * i / n, inset));
    return a1;
  }
  /* 上下台階：角度掃 .55/半徑、高度在兩層間漸變（同原 Ae() 階梯段） */
  function trans(path, isl, fromTier, toTier, ang, inset, dirSign) {
    var I = window.__taiIsl[isl], r = I.rx * .94 + XT[Math.max(fromTier, toTier)] - .24;
    var sweep = dirSign * .55 / r, y0 = I.h * JT[fromTier] + .02, y1 = I.h * JT[toTier] + .02;
    for (var i = 1; i <= 4; i++) {
      var f = i / 4, p = pt(isl, toTier, ang + sweep * f, .24);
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
    if (!A || !ISL) return false;
    var donors = {};
    A.forEach(function (a) {
      if (a.look && a.look.home && (a.kind === 'walker' || a.kind === 'ambient')) {
        (donors[a.look.home] = donors[a.look.home] || []).push(a);
      }
    });
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var stats = {}, added = [];

    Object.keys(ISL).forEach(function (isl, ii) {
      var gs = gaps(isl), pool = donors[isl] || A.filter(function (a) { return a.look; });
      var di = ii * 5;
      function make(kind, role, pose, path, extra) {
        var d = pool[di++ % pool.length];
        var a = {
          kind: kind, role: role, pose: pose, path: path, t: 0,
          speed: 0, stride: rnd() * 6, color: d.color, pants: d.pants,
          skin: d.skin, hair: d.hair, glasses: !!d.glasses,
          scale: .35 * (role === 'child' ? .72 : .92 + rnd() * .14),
          facing: 0, x: path[0][0], y: path[0][1], z: path[0][2],
          dir: 1, wait: 0, amp: kind === 'walker' ? 1 : 0,
          look: JSON.parse(JSON.stringify(d.look))
        };
        a.look.home = isl;
        Object.assign(a, extra || {});
        A.push(a); added.push(a);
        return a;
      }
      /* 角度取點：在缺口內依比例取，避開既有坐者（缺口起點 +.12 處） */
      function angAt(frac) {
        var total = gs.reduce(function (s, g) { return s + (g[1] - g[0]); }, 0), want = frac * total;
        for (var i = 0; i < gs.length; i++) {
          var len = gs[i][1] - gs[i][0];
          if (want <= len) return gs[i][0] + Math.max(.18, Math.min(len - .18, want));
          want -= len;
        }
        return gs[0][0] + .3;
      }
      var st = stats[isl] = { walk: 0, sit: 0, chat: 0 };

      /* ---- 走上走下 6：兩道（inset .08/.22 左右換邊）、方向交錯 ---- */
      var walkSpecs = [
        { from: 0, to: 1, at: .06, span: .85, lane: .08, dir: 1 },
        { from: 1, to: 2, at: .34, span: .8, lane: .22, dir: -1 },
        { from: 2, to: 0, at: .58, span: .95, lane: .1, dir: 1 },
        { from: 0, to: 2, at: .82, span: .12, lane: .2, dir: -1 },
        { from: 1, to: 0, at: .2, span: .7, lane: .22, dir: 1 },
        { from: 2, to: 1, at: .46, span: .75, lane: .08, dir: -1 }
      ];
      walkSpecs.forEach(function (w, wi) {
        var a0 = angAt(w.at), path = [], ang = a0, tiers = [];
        var step = w.to > w.from ? 1 : -1;
        for (var t = w.from; ; t += step) { tiers.push(t); if (t === w.to) break; }
        tiers.forEach(function (tier, ti) {
          var seg = w.span / tiers.length;
          ang = arc(path, isl, tier, ang, ang + seg * .72, w.lane);
          if (ti < tiers.length - 1) ang = trans(path, isl, tier, tiers[ti + 1], ang, w.lane, 1);
        });
        path = dedupe(path);
        var a = make('walker', ROLES[(wi + ii) % ROLES.length], 'walk', path, {
          speed: 2.1 + rnd() * .9, dir: w.dir, tier: true,
          t: rnd() * Math.max(1, path.length - 1), wait: rnd() * 1.2,
          stairsLife: { island: isl, pose: 'walk' }
        });
        var p = path[Math.min(path.length - 1, Math.floor(a.t))];
        a.x = p[0]; a.y = p[1]; a.z = p[2];
        st.walk++;
      });

      /* ---- 坐在階梯邊看風景 4：面向水面、原 ledge 坐姿輕晃 ---- */
      [[0, .16], [1, .42], [2, .68], [1, .9]].forEach(function (s, si) {
        var ang = angAt(s[1]), p = pt(isl, s[0], ang, .03);
        make('ambient', ROLES[(si + 2 + ii) % ROLES.length], 'walk',
          [p, [p[0] + .001, p[1], p[2]]], {
            wait: 9999, facing: Math.atan2(Math.cos(ang), Math.sin(ang)),
            ledge: { hy: 0, ph: si * 2.1 + ii, solo: true, gest: 0 },
            stairsLife: { island: isl, pose: 'sit' }
          });
        st.sit++;
      });

      /* ---- 兩兩面對面交談 4（2 對）：站階梯上、手勢輪替、雲朵對話框 ---- */
      [[1, .28, 0], [2, .76, 1]].forEach(function (c, ci) {
        var tier = c[0], ang = angAt(c[1]), lines = PHRASES[isl][c[2]];
        var I = ISL[isl], r = I.rx * .94 + XT[tier];
        var dAng = .17 / r;
        [-1, 1].forEach(function (side, si) {
          var aAng = ang + side * dAng, p = pt(isl, tier, aAng, .16);
          /* 面向對方：path 方向＝切線朝向夥伴，ambient 更新以此定 facing 並輕晃 */
          var q = pt(isl, tier, ang - side * dAng, .16);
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
            var idx = Math.floor((performance.now() / 7200 + phase) ) % lines.length;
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
      version: 73, total: added.length, perIsland: stats,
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
