(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ---- Data (from the paper; per-player values are anonymous top-flight minutes before 23) ----
  const C = { ESP: { name: 'Spain', col: '#f2937a' }, FRA: { name: 'France', col: '#8cb4f0' }, ITA: { name: 'Italy', col: '#c2f58b' } };
  const ORDER = ['ESP', 'FRA', 'ITA'];
  const PLAYERS = {"ESP":[12470,5721,11160,6117,180,922,6468,0,5330,4797,132,6,930,1795,909,56,4237,0,0,2534,3306,5824,2774,407,7261,0,3657,4120,5158,29,528,0,5906,0,655,133,27,6009,1656,6938,0,395,4244,4329,5289,1652,10027,4648,2556,4232,11232,1990,1459,133,6113,1619,9,9767,7349,1350,2790,4099,0,1675,2159,7195,8,39,1027,2137,12329,2956,207,3047],"FRA":[1719,22,841,11421,2934,4542,421,4509,3870,991,13316,5421,1149,1067,3897,933,990,0,6230,4191,3230,10187,495,6059,2332,1914,6225,1595,2399,5209,6434,1385,688,3790,271,38,15,9472,11869,6921,9292,1360,6801,4121,3346,5201,1334,236,2688,0,0,7444,0,0,2595,825,845,11827,3571,7514,6736,3131,8752,11638,9023,8321,6011,0,7425,4640,621,4804,0,563],"ITA":[246,0,0,1925,0,0,0,1338,922,0,4349,23,0,145,11,2220,3665,325,2430,2975,0,971,1258,0,4858,0,0,1882,1950,270,90,0,1492,2384,0,6821,0,0,4620,0,0,0,974,0,171,179,2389,8,478,5205,0,97,1039,488,3228,70,0,278,4838,9294,16,8221,144,0,0,3660,0,1081,596,589,1973,546,0,0]};
  const D = {
    first23: { ESP: 4371, FRA: 4668, ITA: 4814 },
    top23: { ESP: 2148, FRA: 3181, ITA: 213 },
    byAge: { ESP: [630, 2148, 4402], FRA: [821, 3181, 5588], ITA: [0, 213, 552] },
    thresholds: [
      ['2,700', { ESP: [47, 74], FRA: [49, 73], ITA: [25, 74] }],
      ['4,500', { ESP: [36, 74], FRA: [38, 73], ITA: [18, 74] }],
      ['9,000', { ESP: [17, 74], FRA: [24, 73], ITA: [4, 74] }]
    ],
    cohorts: [2008, 2012, 2016, 2019],
    est: { ESP: [[8, 18], [10, 18], [7, 18], [11, 20]], FRA: [[7, 17], [9, 18], [13, 18], [9, 20]], ITA: [[3, 18], [3, 18], [5, 18], [7, 20]] },
    tiers: { ESP: [42.3, 16.6, 2.0, 0.0, 39.1], FRA: [50.4, 19.3, 3.2, 0.0, 27.1], ITA: [23.2, 51.9, 19.8, 4.1, 1.0] },
    routes: { ESP: [54, 5, 3, 9, 2], FRA: [42, 3, 8, 17, 2], ITA: [2, 46, 15, 5, 4] },
    stepups: { ESP: [31, 62], FRA: [27, 53], ITA: [19, 63] },
    italy: [['B team, fully followed', 7, 28, true], ['Loan, fully followed', 23, 149, false], ['B team, all players', 10, 60, true], ['Loan, all players', 26, 213, false]]
  };

  const fmt = (n) => n.toLocaleString('en-GB');
  const pct = (k, n) => Math.round(100 * k / n);
  const wilson = (k, n) => { const z = 1.959964, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - h, c + h]; };
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const put = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

  // Chart 1: first-team vs top-flight minutes before 23
  (() => {
    const W = 560, x0 = 92, x1 = 430, max = 5000, sx = (v) => x0 + (x1 - x0) * v / max;
    let b = '';
    [0, 1000, 2000, 3000, 4000, 5000].forEach((t) => { b += `<line class="grid" x1="${sx(t)}" x2="${sx(t)}" y1="6" y2="236"/><text x="${sx(t)}" y="254" text-anchor="middle" font-size="11">${t / 1000}k</text>`; });
    ORDER.forEach((k, i) => {
      const y = 14 + i * 76;
      b += `<text class="lbl" x="0" y="${y + 24}" font-size="15" font-weight="600">${C[k].name}</text>`;
      b += `<rect x="${x0}" y="${y}" width="${sx(D.first23[k]) - x0}" height="18" rx="3" fill="#33493a"/><text class="val" x="${sx(D.first23[k]) + 7}" y="${y + 13.5}" font-size="12">${fmt(D.first23[k])} first-team</text>`;
      b += `<rect x="${x0}" y="${y + 24}" width="${Math.max(2, sx(D.top23[k]) - x0)}" height="18" rx="3" fill="${C[k].col}"/><text class="val" x="${sx(D.top23[k]) + 7}" y="${y + 37.5}" font-size="12">${fmt(D.top23[k])} top flight</text>`;
    });
    put('chart-minutes', svg(W, 262, b, 'Median league minutes before 23. First-team: Spain 4,371, France 4,668, Italy 4,814. Top flight: Spain 2,148, France 3,181, Italy 213.'));
  })();

  // Chart 2: median top-flight minutes at 21, 23, 25
  (() => {
    const W = 560, H = 270, x0 = 52, x1 = 430, y0 = 230, y1 = 14, max = 6000;
    const sx = (i) => x0 + (x1 - x0) * i / 2, sy = (v) => y0 - (y0 - y1) * v / max;
    let b = '';
    [0, 2000, 4000, 6000].forEach((t) => { b += `<line class="grid" x1="${x0}" x2="${x1}" y1="${sy(t)}" y2="${sy(t)}"/><text x="${x0 - 10}" y="${sy(t) + 4}" text-anchor="end" font-size="11">${t / 1000}k</text>`; });
    ['21', '23', '25'].forEach((a, i) => { b += `<text x="${sx(i)}" y="${y0 + 22}" text-anchor="middle" font-size="12">age ${a}</text>`; });
    const ends = { ESP: 0, FRA: 0, ITA: 0 };
    ORDER.forEach((k) => {
      const pts = D.byAge[k].map((v, i) => `${sx(i)},${sy(v)}`).join(' ');
      b += `<polyline points="${pts}" fill="none" stroke="${C[k].col}" stroke-width="${k === 'ITA' ? 3.5 : 2.5}"/>`;
      D.byAge[k].forEach((v, i) => { b += `<circle cx="${sx(i)}" cy="${sy(v)}" r="4.5" fill="${C[k].col}"/>`; });
      ends[k] = sy(D.byAge[k][2]);
    });
    ORDER.forEach((k) => { b += `<text class="lbl" x="${x1 + 12}" y="${ends[k] + 5}" font-size="14" font-weight="600" fill="${C[k].col}">${C[k].name} ${fmt(D.byAge[k][2])}</text>`; });
    put('chart-age', svg(W, H, b, 'Median top-flight minutes at ages 21, 23 and 25. Spain 630, 2,148, 4,402. France 821, 3,181, 5,588. Italy 0, 213, 552.'));
  })();

  // Chart 3: share reaching thresholds by 25
  (() => {
    const W = 560, x0 = 92, x1 = 470, sx = (v) => x0 + (x1 - x0) * v / 100;
    let b = '';
    [0, 25, 50, 75, 100].forEach((t) => { b += `<line class="grid" x1="${sx(t)}" x2="${sx(t)}" y1="4" y2="290"/><text x="${sx(t)}" y="308" text-anchor="middle" font-size="11">${t}%</text>`; });
    D.thresholds.forEach(([lab, kv], g) => {
      const y = 8 + g * 98;
      b += `<text class="lbl" x="0" y="${y + 18}" font-size="15" font-weight="600">${lab}</text><text x="0" y="${y + 36}" font-size="11">minutes</text>`;
      ORDER.forEach((k, i) => {
        const [kk, n] = kv[k], p = 100 * kk / n, yy = y + i * 27;
        b += `<rect x="${x0}" y="${yy}" width="${Math.max(2, sx(p) - x0)}" height="19" rx="3" fill="${C[k].col}"/><text class="val" x="${sx(p) + 7}" y="${yy + 14}" font-size="12">${C[k].name} ${kk}/${n} · ${Math.round(p)}%</text>`;
      });
    });
    put('chart-thresholds', svg(W, 316, b, 'Share reaching each top-flight threshold by 25. 2,700 minutes: Spain 47 of 74, France 49 of 73, Italy 25 of 74. 4,500: Spain 36 of 74, France 38 of 73, Italy 18 of 74. 9,000: Spain 17 of 74, France 24 of 73, Italy 4 of 74.'));
  })();

  // Chart 4: established players by cohort
  (() => {
    const W = 560, H = 270, x0 = 52, x1 = 430, y0 = 230, y1 = 14, sx = (i) => x0 + (x1 - x0) * i / 3, sy = (v) => y0 - (y0 - y1) * v / 80;
    let b = '';
    [0, 20, 40, 60, 80].forEach((t) => { b += `<line class="grid" x1="${x0}" x2="${x1}" y1="${sy(t)}" y2="${sy(t)}"/><text x="${x0 - 10}" y="${sy(t) + 4}" text-anchor="end" font-size="11">${t}%</text>`; });
    D.cohorts.forEach((c, i) => { b += `<text x="${sx(i)}" y="${y0 + 22}" text-anchor="middle" font-size="12">${c}</text>`; });
    ORDER.forEach((k) => {
      const v = D.est[k].map(([a, n]) => 100 * a / n);
      b += `<polyline points="${v.map((p, i) => `${sx(i)},${sy(p)}`).join(' ')}" fill="none" stroke="${C[k].col}" stroke-width="${k === 'ITA' ? 3.5 : 2.5}"/>`;
      v.forEach((p, i) => { b += `<circle cx="${sx(i)}" cy="${sy(p)}" r="4.5" fill="${C[k].col}"><title>${C[k].name} ${D.cohorts[i]}: ${D.est[k][i][0]}/${D.est[k][i][1]}</title></circle>`; });
      const last = D.est[k][3];
      b += `<text class="lbl" x="${x1 + 12}" y="${sy(v[3]) + 5 + (k === 'ESP' ? -6 : k === 'FRA' ? 8 : 0)}" font-size="14" font-weight="600" fill="${C[k].col}">${C[k].name} ${last[0]}/${last[1]}</text>`;
    });
    put('chart-cohorts', svg(W, H, b, 'Share reaching 4,500 top-flight minutes by 25 in each cohort. Spain 8/18, 10/18, 7/18, 11/20. France 7/17, 9/18, 13/18, 9/20. Italy 3/18, 3/18, 5/18, 7/20. Italy is lowest in every cohort.'));
  })();

  // Chart 5: where minutes were played
  (() => {
    const W = 560, x0 = 92, x1 = 548, segs = [['Top flight', '#c2f58b', '#132008'], ['Second tier', '#5f8f52', '#eef3ee'], ['Third tier', '#3a5a3c', '#eef3ee'], ['Fourth or lower', '#26392a', '#eef3ee'], ['B teams', '#d9c38a', '#2a2208']];
    let b = '';
    ORDER.forEach((k, i) => {
      const y = 8 + i * 58; let x = x0;
      b += `<text class="lbl" x="0" y="${y + 23}" font-size="15" font-weight="600">${C[k].name}</text>`;
      D.tiers[k].forEach((p, s) => {
        const w = (x1 - x0) * p / 100;
        if (w > 0) b += `<rect x="${x}" y="${y}" width="${w}" height="34" fill="${segs[s][1]}"><title>${segs[s][0]}: ${p}%</title></rect>`;
        if (p >= 7) b += `<text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" font-size="12" style="fill:${segs[s][2]}">${Math.round(p)}%</text>`;
        x += w;
      });
    });
    put('chart-tiers', svg(W, 180, b, 'Share of league minutes before 23 by level. Spain: top flight 42%, second tier 17%, third 2%, B teams 39%. France: 50%, 19%, 3%, B teams 27%. Italy: 23%, 52%, third 20%, fourth or lower 4%, B teams 1%.') +
      `<div class="legend">${segs.map((s) => `<span style="--c:${s[1]}">${s[0]}</span>`).join('')}</div>`);
  })();

  // Chart 6: routes and step-ups
  (() => {
    const W = 560, x0 = 92, x1 = 400, segs = [['B team', '#d9c38a', '#2a2208'], ['Loan', '#c2f58b', '#132008'], ['Permanent / own club', '#5f8f52', '#eef3ee'], ['Direct to top flight', '#8fa39a', '#0d1610'], ['No lower-tier route', '#2b3b2f', '#eef3ee']];
    let b = `<text x="${x1 + 16}" y="10" font-size="11">STEP-UP RATE</text>`;
    ORDER.forEach((k, i) => {
      const y = 22 + i * 58, tot = D.routes[k].reduce((a, c) => a + c, 0); let x = x0;
      b += `<text class="lbl" x="0" y="${y + 23}" font-size="15" font-weight="600">${C[k].name}</text>`;
      D.routes[k].forEach((n, s) => {
        const w = (x1 - x0) * n / tot;
        if (w > 0) b += `<rect x="${x}" y="${y}" width="${w}" height="34" fill="${segs[s][1]}"><title>${segs[s][0]}: ${n} of ${tot}</title></rect>`;
        if (n / tot >= .09) b += `<text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" font-size="12" style="fill:${segs[s][2]}">${n}</text>`;
        x += w;
      });
      const [s, n] = D.stepups[k];
      b += `<text class="val" x="${x1 + 16}" y="${y + 23}" font-size="15" font-weight="600" style="fill:${C[k].col}">${pct(s, n)}%</text><text x="${x1 + 58}" y="${y + 23}" font-size="12">${s}/${n}</text>`;
    });
    put('chart-routes', svg(W, 196, b, 'First route into senior football. Spain: 54 B team, 5 loan, 3 permanent, 9 direct, 2 none. France: 42, 3, 8, 17, 2. Italy: 2 B team, 46 loan, 15 permanent, 5 direct, 4 none. Step-up rates: Spain 31 of 62, France 27 of 53, Italy 19 of 63.') +
      `<div class="legend">${segs.map((s) => `<span style="--c:${s[1]}">${s[0]}</span>`).join('')}</div>`);
  })();

  // Chart 7: Italian B team vs loan with Wilson intervals
  (() => {
    const W = 560, x0 = 190, x1 = 540, sx = (v) => x0 + (x1 - x0) * v / 50;
    let b = '';
    [0, 10, 20, 30, 40, 50].forEach((t) => { b += `<line class="grid" x1="${sx(t)}" x2="${sx(t)}" y1="0" y2="226"/><text x="${sx(t)}" y="244" text-anchor="middle" font-size="11">${t}%</text>`; });
    b += `<line class="axis" x1="0" x2="${x1}" y1="112" y2="112"/>`;
    D.italy.forEach(([lab, k, n, isB], i) => {
      const y = 22 + i * 52 + (i > 1 ? 8 : 0), [lo, hi] = wilson(k, n), col = isB ? '#d9c38a' : '#c2f58b';
      b += `<text class="lbl" x="0" y="${y + 5}" font-size="13">${lab}</text>`;
      b += `<line x1="${sx(lo * 100)}" x2="${sx(hi * 100)}" y1="${y}" y2="${y}" stroke="${col}" stroke-width="2.5"/><line x1="${sx(lo * 100)}" x2="${sx(lo * 100)}" y1="${y - 6}" y2="${y + 6}" stroke="${col}" stroke-width="2"/><line x1="${sx(hi * 100)}" x2="${sx(hi * 100)}" y1="${y - 6}" y2="${y + 6}" stroke="${col}" stroke-width="2"/>`;
      b += `<circle cx="${sx(100 * k / n)}" cy="${y}" r="7" fill="${col}"/><text class="val" x="${sx(100 * k / n)}" y="${y - 13}" text-anchor="middle" font-size="12">${k}/${n} · ${pct(k, n)}%</text>`;
    });
    put('chart-italy', svg(W, 252, b, 'Step-up within three seasons in the Italian samples. Fully followed: B team 7 of 28, 25 percent, interval 13 to 43; loan 23 of 149, 15 percent, interval 11 to 22. All players: B team 10 of 60, 17 percent; loan 26 of 213, 12 percent. The intervals overlap.'));
  })();

  // ---- Motion preference ----
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'nsk-football-motion-v1';
  let paused = reduce.matches; try { paused = paused || localStorage.getItem(KEY) === 'paused'; } catch { /* storage unavailable */ }
  const mb = document.getElementById('motion-toggle'), ml = document.getElementById('motion-label'), mi = mb.querySelector('.motion-icon');
  const applyMotion = () => { root.classList.toggle('motion-paused', paused); mb.setAttribute('aria-pressed', String(paused)); ml.textContent = paused ? 'Resume motion' : 'Pause motion'; mi.textContent = paused ? '▷' : 'Ⅱ'; };
  applyMotion(); mb.hidden = false;
  mb.addEventListener('click', () => { paused = !paused; try { localStorage.setItem(KEY, paused ? 'paused' : 'running'); } catch { /* ignore */ } applyMotion(); if (!paused) requestFrame(); });

  if ('IntersectionObserver' in window && !paused) {
    const io = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-revealed'); o.unobserve(e.target); } }), { threshold: 0.08 });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  } else document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));

  const line = document.getElementById('reading-line');
  const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; if (line) line.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---- 3D pitch: one column per player, height = top-flight minutes before 23 ----
  const stage = document.querySelector('.pitch-stage'), canvas = document.getElementById('pitch');
  let ctx = null; try { ctx = canvas.getContext('2d'); } catch { /* keep fallback */ }
  document.getElementById('pitch-fallback').hidden = Boolean(ctx);
  if (!ctx) return;

  // Pitch 105 x 68 m. Each country gets one third along the length, players on a 7 x 11 grid.
  const cols = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ORDER.forEach((k, ci) => {
    const xs = -35 + ci * 35, vals = PLAYERS[k].slice();
    vals.forEach((v, j) => { const r = Math.floor(j / 7), c = j % 7; cols.push({ k, v, x: xs - 12 + c * 4 + (rnd() - .5) * .8, z: -27 + r * 5.2 + (rnd() - .5) * .8 }); });
  });
  const HS = 26 / 13316; // tallest column 26 m
  const lines = [];
  const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]];
  lines.push(rect(-52.5, -34, 52.5, 34), [[0, -34], [0, 34]], rect(-52.5, -20.15, -36, 20.15), rect(36, -20.15, 52.5, 20.15), rect(-52.5, -9.16, -47, 9.16), rect(47, -9.16, 52.5, 9.16));
  const circ = []; for (let a = 0; a <= 64; a++) circ.push([9.15 * Math.cos(a / 32 * Math.PI), 9.15 * Math.sin(a / 32 * Math.PI)]); lines.push(circ);

  let W = 0, H = 0, dpr = 1, yaw = -0.55, tilt = 0.62, target = yaw, dragging = false, lastX = 0, t0 = 0, raf = 0, visible = true;
  const resize = () => { const r = stage.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); };
  const proj = (x, y, z) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
    const d = 150, f = Math.min(W, H * 1.6) * 1.08;
    const s = f / (d + z2);
    return [W / 2 + x1 * s, H * .5 - y2 * s, z2, s];
  };
  function draw() {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    // grass stripes
    for (let i = 0; i < 10; i++) {
      const xa = -52.5 + i * 10.5, xb = xa + 10.5, p = [proj(xa, 0, -34), proj(xb, 0, -34), proj(xb, 0, 34), proj(xa, 0, 34)];
      ctx.beginPath(); p.forEach(([u, v], j) => (j ? ctx.lineTo(u, v) : ctx.moveTo(u, v))); ctx.closePath();
      ctx.fillStyle = i % 2 ? 'rgba(48,104,58,.30)' : 'rgba(40,90,50,.22)'; ctx.fill();
    }
    ctx.strokeStyle = 'rgba(233,242,230,.55)'; ctx.lineWidth = 1.2;
    lines.forEach((pl) => { ctx.beginPath(); pl.forEach(([x, z], j) => { const [u, v] = proj(x, 0, z); j ? ctx.lineTo(u, v) : ctx.moveTo(u, v); }); ctx.stroke(); });
    // country zones
    ORDER.forEach((k, ci) => {
      const xs = -35 + ci * 35, p = [proj(xs - 14.5, 0, -29.5), proj(xs + 14.5, 0, -29.5), proj(xs + 14.5, 0, 29.5), proj(xs - 14.5, 0, 29.5)];
      ctx.beginPath(); p.forEach(([u, v], j) => (j ? ctx.lineTo(u, v) : ctx.moveTo(u, v))); ctx.closePath();
      ctx.fillStyle = C[k].col + '14'; ctx.fill();
    });
    // columns, far to near
    const items = cols.map((c) => { const b = proj(c.x, 0, c.z), t = proj(c.x, c.v * HS, c.z); return { c, b, t }; }).sort((a, b) => b.b[2] - a.b[2]);
    items.forEach(({ c, b, t }) => {
      const col = C[c.k].col;
      ctx.lineCap = 'round';
      if (c.v > 0) { ctx.strokeStyle = col + 'cc'; ctx.lineWidth = Math.max(1.6, b[3] * 1.15); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(t[0], t[1]); ctx.stroke(); }
      ctx.fillStyle = c.v > 0 ? col : col + '66'; ctx.beginPath(); ctx.arc(t[0], t[1], Math.max(1.6, b[3] * .9), 0, Math.PI * 2); ctx.fill();
    });
    // labels in front of each zone
    ORDER.forEach((k, ci) => {
      const [u, v] = proj(-35 + ci * 35, 0, 33);
      const med = D.top23[k];
      ctx.textAlign = 'center';
      ctx.fillStyle = C[k].col; ctx.font = `700 ${Math.max(13, W / 46)}px 'Barlow Condensed', sans-serif`; ctx.fillText(C[k].name.toUpperCase(), u, v + 22);
      ctx.fillStyle = 'rgba(238,243,238,.8)'; ctx.font = `400 ${Math.max(10, W / 72)}px 'IBM Plex Mono', monospace`; ctx.fillText(`median ${fmt(med)}`, u, v + 22 + Math.max(14, W / 50));
    });
  }
  function frame(t) {
    raf = 0;
    const dt = t0 ? Math.min(50, t - t0) : 16; t0 = t;
    if (!dragging && !paused) target += dt * 0.00008;
    yaw += (target - yaw) * 0.08;
    draw();
    if (visible && (!paused || Math.abs(target - yaw) > 0.001 || dragging)) requestFrame();
  }
  function requestFrame() { if (!raf) { t0 = 0; raf = requestAnimationFrame(frame); } }
  stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; stage.setPointerCapture(e.pointerId); requestFrame(); });
  stage.addEventListener('pointermove', (e) => { if (!dragging) return; target += (e.clientX - lastX) * 0.006; lastX = e.clientX; requestFrame(); });
  const end = () => { dragging = false; };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestFrame(); }).observe(stage);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage); else addEventListener('resize', resize);
  resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  requestFrame();
})();
