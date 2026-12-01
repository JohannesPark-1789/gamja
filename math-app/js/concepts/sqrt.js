/* Lv6-1 제곱근 √a */
(function () {
  const { h, s } = M;
  const nw = (t) => `<span class="nw">${t}</span>`;

  /* 이 레슨에서만 쓰는 스타일 (한 번만 넣기) */
  if (!document.getElementById('sqr-style')) {
    const st = document.createElement('style');
    st.id = 'sqr-style';
    st.textContent = `
.sqr-cell { fill: none; stroke: var(--line); stroke-width: 1.5; }
.sqr-outer { fill: none; stroke: var(--ink); stroke-width: 2.5; }
.sqr-tilt { fill: none; stroke: var(--C); stroke-width: 3; stroke-dasharray: 7 6; }
.sqr-tilt.done { fill: var(--fill-c); stroke-dasharray: none; }
.sqr-corner { fill: var(--fill-b); stroke: var(--B); stroke-width: 2; cursor: pointer; transition: fill .2s; }
.sqr-corner.folded { fill: var(--fill-c); stroke: var(--C); cursor: default; }
.sqr-edge { stroke: var(--C); stroke-width: 5; stroke-linecap: round; }
.sqr-tap { font-size: 13px; font-weight: 700; fill: var(--B); pointer-events: none; }
.sqr-area { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.sqr-big { font-family: var(--font-math); font-style: italic; font-weight: 600; font-size: 22px; fill: var(--A); }
.sqr-side { font-family: var(--font-math); font-size: 17px; font-weight: 600; fill: var(--C); }
.sqr-nl { stroke: var(--ink); stroke-width: 2.5; }
.sqr-tick { stroke: var(--ink); stroke-width: 2; }
.sqr-num { font-family: var(--font-math); font-size: 16px; fill: var(--ink); }
.sqr-rect { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.sqr-diag { stroke: var(--C); stroke-width: 4; stroke-linecap: round; }
.sqr-arc { fill: none; stroke: var(--C); stroke-width: 2; stroke-dasharray: 3 6; stroke-linecap: round; }
.sqr-dot { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.sqr-dot.int { fill: var(--ink); }
.sqr-mlbl { font-family: var(--font-math); font-size: 15px; font-weight: 600; fill: var(--C); }
.sqr-inset { max-width: 190px; }
.sqr-inset .sqr-outer { stroke-width: 2; }
.sqr-hi { color: var(--C); font-weight: 700; }
.checkpoint > *, .sqr-zoombox > *, .sqr-zoom li { min-width: 0; }
.sqr-zoombox { display: grid; gap: 10px; min-width: 0; }
.sqr-zoombox[hidden] { display: none; }
.sqr-zoom { margin: 0; padding-left: 1.4em; display: grid; gap: 6px; }
.sqr-zoom li { color: var(--muted); font-family: var(--font-math); font-size: 19px; }
.sqr-zoom li.now { color: var(--ink); }
.sqr-box { display: grid; gap: 8px; padding: 14px 16px; border-radius: 14px; border: 1.5px solid var(--line); background: var(--paper); }
.linkfig .sqr-pm { fill: var(--C); stroke: var(--card); stroke-width: 2; }
`;
    document.head.append(st);
  }

  /* ① 궁금증 */
  function hook(el, ctx) {
    const u = 44,
      base = 170;
    const sq = (x, side, cls, area, sideLbl) => [
      s('rect', { x, y: base - side, width: side, height: side, class: cls }),
      s('text', { x: x + side / 2, y: base - side / 2 + 8, class: 'sqr-big', 'text-anchor': 'middle' }, area),
      s('text', { x: x + side / 2, y: base + 22, class: 'sqr-side', 'text-anchor': 'middle' }, sideLbl),
    ];
    el.append(
      h('p', { class: 'lead' }, '넓이가 4인 정사각형의 한 변은 2, 넓이가 9면 3이지. 그럼 넓이가 딱 2인 정사각형의 한 변은 얼마일까?'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '520px' } },
        s(
          'svg',
          { viewBox: '0 70 360 132', class: 'illus', role: 'img', 'aria-label': '넓이 1, 4, 2인 정사각형' },
          sq(20, u, 'sqr-area', '1', '한 변 1'),
          sq(100, 2 * u, 'sqr-area', '4', '한 변 2'),
          sq(240, Math.SQRT2 * u, 'sqr-area', '2', '한 변 ?'),
          s('rect', { x: 240, y: base - Math.SQRT2 * u, width: Math.SQRT2 * u, height: Math.SQRT2 * u, class: 'sqr-tilt' })
        )
      ),
      h('p', null, '1 × 1 = 1 은 너무 작고, 2 × 2 = 4 는 너무 커. 제곱해서 딱 2가 되는 수가 있긴 할까?')
    );
    M.predict(el, ctx, 'guess', '넓이가 2인 정사각형의 한 변은?', ['1.4쯤', '2', '1', '그런 정사각형은 없다']);
  }

  /* ② 만지기: 모서리 접기로 넓이 2인 정사각형 만들기 + 넓이 슬라이더 */
  function concrete(el, ctx) {
    const U = 110;
    const C = [U, U];
    const corners = [
      { P: [0, 0], m: [[U, 0], [0, U]] },
      { P: [2 * U, 0], m: [[U, 0], [2 * U, U]] },
      { P: [2 * U, 2 * U], m: [[2 * U, U], [U, 2 * U]] },
      { P: [0, 2 * U], m: [[0, U], [U, 2 * U]] },
    ].map((c) => ({ ...c, t: 0, busy: false }));
    const svg = s('svg', { viewBox: '-24 -24 268 268', class: 'puzzle', role: 'img', 'aria-label': '2×2 모눈 위의 기울어진 정사각형' });
    const info = h('p', { class: 'readout' });
    const reset = h('button', { class: 'btn ghost', type: 'button' }, '다시 펼치기');
    const q = h('div', { class: 'checkpoint', hidden: true });
    let revealed = false;

    const pts = (arr) => arr.map((p) => p.join(',')).join(' ');
    const folded = () => corners.filter((c) => c.t >= 1).length;

    function draw() {
      const all = folded() === 4;
      const cells = [];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) cells.push(s('rect', { x: i * U, y: j * U, width: U, height: U, class: 'sqr-cell' }));
      svg.replaceChildren(
        ...cells,
        s('rect', { x: 0, y: 0, width: 2 * U, height: 2 * U, class: 'sqr-outer' }),
        s('polygon', { points: pts([[U, 0], [2 * U, U], [U, 2 * U], [0, U]]), class: 'sqr-tilt' + (all ? ' done' : '') }),
        ...corners.map((c, i) => {
          const apex = [c.P[0] + (C[0] - c.P[0]) * c.t, c.P[1] + (C[1] - c.P[1]) * c.t];
          const g = s('polygon', { points: pts([apex, c.m[0], c.m[1]]), class: 'sqr-corner' + (c.t >= 1 ? ' folded' : ''), 'data-i': i });
          g.addEventListener('click', () => fold(i));
          return g;
        }),
        ...corners
          .filter((c) => c.t === 0)
          .map((c) => s('text', { x: c.P[0] + (C[0] - c.P[0]) * 0.32, y: c.P[1] + (C[1] - c.P[1]) * 0.32 + 5, class: 'sqr-tap', 'text-anchor': 'middle' }, '접기')),
        all ? s('line', { x1: U, y1: 0, x2: 2 * U, y2: U, class: 'sqr-edge' }) : null,
        all ? s('text', { x: 1.5 * U + 14, y: 0.5 * U - 8, class: 'sqr-side' }, revealed ? '√2' : '?') : null,
        all ? s('text', { x: U, y: 0.62 * U, class: 'sqr-big', 'text-anchor': 'middle' }, '넓이 2') : null,
        s('text', { x: U, y: -8, class: 'side-lbl', 'text-anchor': 'middle' }, '2'),
        s('text', { x: -10, y: U + 5, class: 'side-lbl', 'text-anchor': 'end' }, '2')
      );
      const n = folded();
      info.innerHTML =
        n === 0
          ? '큰 정사각형(넓이 <b>4</b>) 안에 초록 점선 정사각형이 있어. 주황 모서리 삼각형을 하나씩 눌러서 안쪽으로 접어 봐.'
          : n < 4
            ? `${n}개 접었어. 접힌 조각이 점선 안쪽에 딱 들어가지? 나머지도 접어 봐.`
            : '네 조각이 초록 정사각형을 <b>빈틈없이</b> 덮었어! 바깥 조각 = 안쪽 정사각형. 그러니까 초록 정사각형 넓이는 4의 절반, <b class="c">2</b>야.';
      if (n === 4 && q.hidden) q.hidden = false;
    }

    async function fold(i) {
      const c = corners[i];
      if (c.t > 0 || c.busy) return;
      c.busy = true;
      await M.tween(650, (k) => {
        c.t = k;
        draw();
      });
      c.t = 1;
      c.busy = false;
      draw();
    }
    reset.addEventListener('click', () => {
      corners.forEach((c) => (c.t = 0));
      draw();
    });

    /* 좁혀 가기: 1 < √2 < 2 → 1.4 < √2 < 1.5 → … */
    const zoom = h('ol', { class: 'sqr-zoom' });
    const more = h('button', { class: 'btn primary', type: 'button' }, '더 좁혀 보기');
    const zoomNote = h('p', { class: 'readout', hidden: true });
    let digits = 0;
    const drawZoom = () => {
      const lines = [];
      for (let d = 0; d <= digits; d++) {
        const lo = Math.floor(Math.SQRT2 * 10 ** d) / 10 ** d;
        const hi = M.round(lo + 1 / 10 ** d, d);
        const sq = (v) => M.round(v * v, 2 * d);
        lines.push(h('li', { class: d === digits ? 'now' : '' }, h('span', { class: 'eqline' }, `${lo}² = ${sq(lo)} < 2 < ${sq(hi)} = ${hi}²`)));
      }
      zoom.replaceChildren(...lines);
      more.disabled = digits >= 4;
      if (digits >= 3) {
        zoomNote.hidden = false;
        zoomNote.innerHTML = '1.41421356… 끝없이 이어지고 반복도 없어. 그래서 이 수에 이름을 붙였어: <b class="c">√2</b> (루트 2). <b>“제곱해서 2가 되는 양수”</b>라는 뜻이야.';
        if (!revealed) {
          revealed = true;
          draw();
        }
      }
      requestAnimationFrame(() => M.fitFormulas(zoom));
    };
    more.addEventListener('click', () => {
      digits = Math.min(4, digits + 1);
      drawZoom();
    });
    const zoomBox = h('div', { class: 'sqr-zoombox', hidden: true }, h('p', null, '제곱해서 2보다 작은 수와 큰 수 사이로 범위를 좁혀 가 보자.'), zoom, h('div', { class: 'row' }, more), zoomNote);

    const fbk = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '그럼 초록 정사각형의 한 변(진한 초록 선)은 얼마쯤일까?'),
      h(
        'div',
        { class: 'options' },
        ['1보다 짧다', '1과 2 사이', '딱 2'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                fbk.innerHTML =
                  i === 1
                    ? `맞아! 한 변이 1이면 넓이 1, 2면 넓이 4. 넓이 2는 그 사이니까 한 변도 1과 2 사이야. ${nw('1² < 2 < 2²')}`
                    : '넓이로 생각해 봐. 한 변이 1이면 넓이 1, 한 변이 2면 넓이 4야. 넓이 2는?';
                if (i === 1) {
                  zoomBox.hidden = false;
                  drawZoom();
                }
              },
            },
            o
          )
        )
      ),
      fbk,
      zoomBox
    );

    /* 넓이 슬라이더 */
    const sv = s('svg', { viewBox: '0 0 200 200', class: 'puzzle', role: 'img', 'aria-label': '넓이에 따라 커지는 정사각형' });
    const aOut = h('p', { class: 'readout' });
    const K = 34;
    const drawA = (a) => {
      const side = Math.sqrt(a);
      const L = side * K;
      const grid = [];
      for (let i = 1; i < 6; i++) grid.push(s('line', { x1: 10 + i * K, y1: 10, x2: 10 + i * K, y2: 190, class: 'sqr-cell' }), s('line', { x1: 10, y1: 10 + i * K, x2: 190, y2: 10 + i * K, class: 'sqr-cell' }));
      sv.replaceChildren(
        ...grid,
        s('rect', { x: 10, y: 190 - L, width: L, height: L, class: 'sqr-area' }),
        s('text', { x: 10 + L / 2, y: 190 - L / 2 + 7, class: 'sqr-big', 'text-anchor': 'middle' }, String(a))
      );
      const n = Math.floor(side + 1e-9);
      aOut.innerHTML = Number.isInteger(side)
        ? `넓이 <b class="a">${a}</b> = ${n} × ${n} → 한 변 <b class="c">${n}</b>. 딱 떨어져!`
        : `넓이 <b class="a">${a}</b> → 한 변 <b class="c">√${a}</b> ≈ ${M.round(side, 3)}<br><span class="muted small">${nw(`${n}² = ${n * n} < ${a} < ${(n + 1) ** 2} = ${n + 1}²`)} 이니까 ${n}과 ${n + 1} 사이</span>`;
    };
    const sa = M.slider({ id: 'sqr-a', sym: 'a', label: '넓이', min: 1, max: 25, step: 1, value: 7, color: '--A', onInput: drawA });
    drawA(7);

    el.append(
      h('p', { class: 'lead' }, '종이접기로 넓이가 2인 정사각형을 만들어 보자. 한 칸이 1 × 1인 모눈 4칸이야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, info, h('div', { class: 'row' }, reset))),
      q,
      h('h3', null, '넓이를 바꾸면 한 변은?'),
      h('div', { class: 'split' }, h('figure', { class: 'fig sqr-inset', style: { maxWidth: '260px' } }, sv), h('div', { class: 'controls' }, sa, aOut))
    );
    draw();
  }

  /* ③ 보기: 컴퍼스로 대각선을 수직선에 눕히기 */
  function pictorial(el, ctx) {
    const U = 64,
      xmin = -0.4,
      xmax = 4.6,
      ymin = -1.05,
      ymax = 3.35;
    const W = (xmax - xmin) * U,
      H = (ymax - ymin) * U;
    const X = (x) => (x - xmin) * U,
      Y = (y) => (ymax - y) * U;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plane', role: 'img', 'aria-label': '직사각형의 대각선을 컴퍼스로 수직선에 옮기기' });
    const grid = s('g', { class: 'grid' });
    for (let x = 0; x <= 4; x++) grid.append(s('line', { x1: X(x), x2: X(x), y1: Y(3.3), y2: Y(0) }));
    for (let y = 1; y <= 3; y++) grid.append(s('line', { x1: X(xmin), x2: X(xmax), y1: Y(y), y2: Y(y) }));
    const line = s('g');
    line.append(s('line', { x1: X(xmin), x2: X(xmax), y1: Y(0), y2: Y(0), class: 'sqr-nl' }));
    for (let x = 0; x <= 4; x++) line.append(s('line', { x1: X(x), x2: X(x), y1: Y(0) - 6, y2: Y(0) + 6, class: 'sqr-tick' }), s('text', { x: X(x), y: Y(0) + 22, class: 'sqr-num', 'text-anchor': 'middle' }, String(x)));
    const rect = s('rect', { class: 'sqr-rect' });
    const arc = s('path', { class: 'sqr-arc' });
    const diag = s('line', { class: 'sqr-diag' });
    const marks = s('g');
    const handle = s('circle', { r: 17, class: 'handle vertex' });
    svg.append(grid, rect, line, arc, diag, marks, handle);

    let w = 1,
      hh = 1,
      th = Math.PI / 4;
    const placed = new Set();
    const mission = h('div', { class: 'mission' });
    const read = h('div', { class: 'readout' });
    const inset = s('svg', { class: 'puzzle sqr-inset', role: 'img', 'aria-label': '대각선 위의 기울어진 정사각형' });
    const table = h('table', { class: 'vt' });
    let missionDone = !!ctx.rec.badges.draw;
    const goals = [5, 8];

    const n = () => w * w + hh * hh;
    const th0 = () => Math.atan2(hh, w);

    function drawInset() {
      const S = w + hh;
      const pts = [[w, 0], [S, w], [hh, S], [0, hh]];
      const tris = [
        [[0, 0], [w, 0], [0, hh]],
        [[w, 0], [S, 0], [S, w]],
        [[S, w], [S, S], [hh, S]],
        [[hh, S], [0, S], [0, hh]],
      ];
      const P = (arr) => arr.map((p) => p.join(',')).join(' ');
      inset.setAttribute('viewBox', `-0.3 -0.3 ${S + 0.6} ${S + 0.6}`);
      inset.replaceChildren(
        ...tris.map((t) => s('polygon', { points: P(t), class: 'sqr-corner folded', style: 'fill:var(--fill-b);stroke:var(--B);stroke-width:1.5' })),
        s('polygon', { points: P(pts), class: 'sqr-tilt done', style: 'stroke-dasharray:none;stroke-width:2' }),
        s('rect', { x: 0, y: 0, width: S, height: S, class: 'sqr-outer' }),
        s('text', { x: S / 2, y: S / 2 + 0.22, 'text-anchor': 'middle', class: 'sqr-big', style: `font-size:${0.7}px;fill:var(--C)` }, String(n()))
      );
    }

    function drawTable() {
      const half = (ns) => [
        h('tr', null, h('th', null, 'a'), ...ns.map((k) => h('td', null, String(k)))),
        h('tr', null, h('th', null, '√a'), ...ns.map((k) => {
          const r = Math.sqrt(k);
          const int = Number.isInteger(r);
          return h('td', { class: placed.has(k) ? 'ok' : int ? 'mid' : '' }, int ? String(r) : M.round(r, 2).toFixed(2));
        })),
      ];
      table.replaceChildren(...half([1, 2, 3, 4, 5]), ...half([6, 7, 8, 9, 10]));
    }

    function draw() {
      const L = Math.sqrt(n());
      const ex = L * Math.cos(th),
        ey = L * Math.sin(th);
      M.attr(rect, { x: X(0), y: Y(hh), width: w * U, height: hh * U });
      M.attr(diag, { x1: X(0), y1: Y(0), x2: X(ex), y2: Y(ey) });
      M.attr(handle, { cx: X(ex), cy: Y(ey) });
      const t0 = th0();
      arc.setAttribute('d', th < t0 - 1e-6 ? `M${X(L * Math.cos(t0))} ${Y(L * Math.sin(t0))} A ${L * U} ${L * U} 0 0 1 ${X(ex)} ${Y(ey)}` : '');
      marks.replaceChildren(
        ...[...placed].sort((p, q) => p - q).map((k, i) => {
          const r = Math.sqrt(k);
          const int = Number.isInteger(r);
          return s('g', null, s('circle', { cx: X(r), cy: Y(0), r: 7, class: 'sqr-dot' + (int ? ' int' : '') }), int ? null : s('text', { x: X(r), y: Y(0) + 40 + (i % 2) * 17, class: 'sqr-mlbl', 'text-anchor': 'middle' }, '√' + k));
        })
      );
      const k = n();
      const landed = th === 0;
      read.innerHTML =
        `가로 <b class="a">${w}</b>, 세로 <b class="a">${hh}</b>인 직사각형의 대각선<br>` +
        `이 대각선을 한 변으로 하는 정사각형(아래 그림) 넓이: ${nw(`(${w} + ${hh})² − 4 × ${w * hh / 2} = <b class="c">${k}</b>`)}<br>` +
        `그래서 대각선 길이 = <b class="c">${Number.isInteger(Math.sqrt(k)) ? Math.sqrt(k) : '√' + k}</b>` +
        (landed ? ` → 수직선의 <b class="c">${M.round(Math.sqrt(k), 3)}</b> 자리에 콕!` : '. 초록 점을 끌어 컴퍼스처럼 눕혀 봐.');
      M.keepMath(read);
    }

    function land() {
      const k = n();
      if (placed.has(k)) return;
      placed.add(k);
      drawTable();
      draw();
      if (goals.includes(k)) M.toast(`√${k}를 수직선에 찍었어!`);
      drawMission();
      if (!missionDone && goals.every((g) => placed.has(g))) {
        missionDone = true;
        ctx.award('draw');
        drawMission();
      }
    }
    function drawMission() {
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 자를 쓰지 않고도 √5, √8을 정확히 찍었어. 다른 직사각형으로 √10, √13도 찍어 봐.'
        : `<b>미션</b> 가로·세로를 골라서 수직선에 <b>√5</b> ${placed.has(5) ? '✓' : ''} 와 <b>√8</b> ${placed.has(8) ? '✓' : ''} 을 찍어 봐.`;
    }

    M.draggable(handle, svg, {
      onMove: (p) => {
        const ux = p.x / U + xmin,
          uy = ymax - p.y / U;
        let t = Math.atan2(uy, ux);
        if (!isFinite(t)) return;
        t = M.clamp(t, 0, th0());
        if (t < 0.07) t = 0;
        th = t;
        draw();
        if (th === 0) land();
      },
    });
    const rotate = h('button', { class: 'btn ghost', type: 'button' }, '컴퍼스 돌리기');
    rotate.addEventListener('click', async () => {
      rotate.disabled = true;
      const from = th;
      await M.tween(900, (k) => {
        th = from * (1 - k);
        draw();
      });
      th = 0;
      draw();
      land();
      rotate.disabled = false;
    });
    const setRect = () => {
      th = th0();
      drawInset();
      draw();
    };
    const sw = M.slider({ id: 'sqr-w', label: '가로', min: 1, max: 3, step: 1, value: w, color: '--A', onInput: (v) => ((w = v), setRect()) });
    const sh = M.slider({ id: 'sqr-h', label: '세로', min: 1, max: 3, step: 1, value: hh, color: '--A', onInput: (v) => ((hh = v), setRect()) });

    el.append(
      h('p', { class: 'lead' }, '√2는 끝없는 소수라서 자로는 못 재. 그런데 컴퍼스로는 수직선에 정확히 찍을 수 있어! 대각선 끝 초록 점을 수직선까지 끌어내려 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, sw, sh, h('div', { class: 'row' }, rotate), read, h('figure', { class: 'fig', style: { maxWidth: '190px' } }, inset))),
      h('h3', null, '찍은 점은 표에서 초록으로'),
      h('div', { class: 'table-wrap' }, table),
      h('p', { class: 'muted small' }, '색칠된 칸(1, 4, 9)은 딱 떨어지는 제곱근. 나머지는 끝없는 소수지만, 수직선 위에 분명히 자리가 있어. a가 커질수록 √a도 커지는 것도 보여?')
    );
    drawInset();
    drawTable();
    drawMission();
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="sq"><i>x</i><sup>2</sup></span> = <span data-sym="a"><i>a</i></span> &nbsp;⇔&nbsp; <i>x</i> = <span data-sym="pm">±</span><span data-sym="root">√<i>a</i></span>',
    });
    const S = 110;
    const fig = s(
      'svg',
      { viewBox: '-30 -30 300 250', class: 'linkfig', role: 'img', 'aria-label': '넓이 a인 정사각형과 수직선 위의 ±√a' },
      s('rect', { x: 70, y: 0, width: S, height: S, class: 'sqr-area', 'data-sym': 'a sq' }),
      s('text', { x: 70 + S / 2, y: S / 2 + 8, class: 'sqr-big', 'text-anchor': 'middle' }, '넓이 a'),
      s('line', { x1: 70, y1: 0, x2: 70 + S, y2: 0, class: 'sqr-diag', 'data-sym': 'root sq' }),
      s('text', { x: 70 + S / 2, y: -10, class: 'sqr-side', 'text-anchor': 'middle' }, '√a'),
      s('line', { x1: -20, y1: 180, x2: 260, y2: 180, class: 'sqr-nl' }),
      s('line', { x1: 125, y1: 173, x2: 125, y2: 187, class: 'sqr-tick' }),
      s('text', { x: 125, y: 206, class: 'sqr-num', 'text-anchor': 'middle' }, '0'),
      s('line', { x1: 125, y1: 165, x2: 125 + S, y2: 165, class: 'sqr-diag', 'data-sym': 'root', style: 'stroke-width:3' }),
      s('line', { x1: 125, y1: 165, x2: 125 - S, y2: 165, class: 'sqr-diag', 'data-sym': 'pm', style: 'stroke-width:3;stroke-dasharray:6 5' }),
      s('circle', { cx: 125 + S, cy: 180, r: 8, class: 'sqr-pm', 'data-sym': 'root pm' }),
      s('circle', { cx: 125 - S, cy: 180, r: 8, class: 'sqr-pm', 'data-sym': 'pm' }),
      s('text', { x: 125 + S, y: 206, class: 'sqr-mlbl', 'text-anchor': 'middle' }, '√a'),
      s('text', { x: 125 - S, y: 206, class: 'sqr-mlbl', 'text-anchor': 'middle' }, '−√a')
    );
    const note = h('p', { class: 'sym-note' }, '식의 기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        sq: '<b><i>x</i><sup>2</sup></b>: 어떤 수 x를 두 번 곱한 것. 그림으로는 한 변이 x인 정사각형의 넓이야.',
        a: '<b class="a">a</b>: 넓이(0 이상인 수). “제곱해서 a가 되는 수”를 찾는 거야.',
        pm: '<b class="c">±</b>: 제곱해서 a가 되는 수는 <b>두 개</b>! (−3)² = 9 처럼 음수도 제곱하면 양수가 되거든. 수직선에서 0을 기준으로 양쪽에 같은 거리.',
        root: '<b class="c">√a</b>: 그중 <b>양수</b> 쪽. 넓이 a인 정사각형의 한 변 길이야. “루트 a”라고 읽어.',
      },
      note
    );

    /* 간단히 하기 */
    const simp = [
      [8, 4, 2],
      [12, 4, 3],
      [18, 9, 2],
      [50, 25, 2],
      [72, 36, 2],
    ];
    const simpOut = h('div', { class: 'formula', style: { fontSize: '24px' } }, ' ');
    const simpBtns = h(
      'div',
      { class: 'options' },
      simp.map(([n, sq, r]) =>
        h(
          'button',
          {
            class: 'opt',
            type: 'button',
            onclick: (e) => {
              simpBtns.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
              e.currentTarget.classList.add('picked');
              simpOut.innerHTML = `√${n} = √(<b class="a">${sq}</b> × ${r}) = √<b class="a">${sq}</b> × √${r} = <b class="c">${Math.sqrt(sq)}√${r}</b>`;
              requestAnimationFrame(() => M.fitFormulas(simpOut.parentNode));
            },
          },
          '√' + n
        )
      )
    );

    const guess = ctx.saved('guess');
    const cb =
      guess == null
        ? ''
        : guess === 0
          ? '궁금증 단계에서 “1.4쯤”을 골랐지? 정답! 정확히는 √2 = 1.41421356… 끝없이 이어지는 수야.'
          : '궁금증 단계의 답: 넓이 2인 정사각형은 분명히 있어(종이접기로 만들었지?). 한 변은 √2 = 1.41421356…, 즉 1.4쯤이야.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '제곱해서 ', h('b', { class: 'a' }, 'a'), '가 되는 수는 ', h('b', { class: 'c' }, '√a'), '와 ', h('b', { class: 'c' }, '−√a'), ' 두 개. ', h('b', { class: 'c' }, '√a'), '는 넓이가 a인 정사각형의 한 변.'),
      h(
        'div',
        { class: 'sqr-box' },
        h('p', null, h('b', null, '헷갈리기 쉬운 말 '), '“9의 제곱근”은 제곱해서 9가 되는 수 → ', h('b', null, '3과 −3'), ' 두 개. 하지만 ', h('b', null, '“√9”'), '는 양수 하나 → ', h('b', null, '3'), '.')
      ),
      h('h3', null, '제곱근의 성질 (모두 “제곱해서 a”라는 뜻에서 나와)'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '정사각형의 넓이로 되돌리기: <span class="formula inline">(√<i>a</i>)<sup>2</sup> = <i>a</i></span>, <span class="formula inline">(−√<i>a</i>)<sup>2</sup> = <i>a</i></span>' }),
        h('li', { html: '제곱한 뒤 루트: <span class="formula inline">√(<i>a</i><sup>2</sup>) = |<i>a</i>|</span>. 루트는 항상 양수라서 <span class="formula inline">√((−3)<sup>2</sup>) = √9 = 3</span>' }),
        h('li', { html: '곱하기: <span class="formula inline">√<i>a</i> × √<i>b</i> = √(<i>ab</i>)</span>. 왜냐하면 <span class="formula inline">(√<i>a</i> × √<i>b</i>)<sup>2</sup> = <i>a</i> × <i>b</i></span>이니까. 넓이가 곱해지면 변의 길이도 곱해져.' }),
        h('li', { html: '예: <span class="formula inline">√2 × √8 = √16 = 4</span>. 끝없는 소수 둘을 곱했는데 딱 4!' })
      ),
      h('h3', null, '거꾸로 쓰면 “간단히 하기”: 안에서 제곱수를 꺼내기'),
      simpBtns,
      simpOut,
      h('p', { class: 'muted small' }, '주의: 더하기는 안 돼! √9 + √16 = 3 + 4 = 7 이지만 √25 = 5.'),
      cb ? h('p', { class: 'callback' }, cb) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 피타고라스 정리(Lv6-5)에서 빗변 길이를 √로 구해. 근의 공식(Lv6-3)의 ±√도 바로 이 ±야.')
    );
    pick(null);
  }

  M.concepts['L6-01'] = {
    prereq: ['L5-01', 'L3-05'],
    steps: {
      hook: { goal: '넓이는 아는데 한 변을 모르는 정사각형. 어떤 수일지 짐작해 봐.', render: hook },
      concrete: { goal: '종이접기로 넓이 2인 정사각형을 직접 만들고, 한 변이 어떤 수인지 좁혀 가 봐.', render: concrete },
      pictorial: { goal: '끝없는 소수도 수직선 위에 정확한 자리가 있어. √5, √8을 찍으면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! √와 ±가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “√2가 뭐야? 그냥 1.4 아니야?”라고 물어. √2가 무엇인지, 그리고 x² = 2의 답이 왜 두 개인지 설명해 줘.',
      starter: '넓이가 2인 정사각형을 생각해 보면…',
      keyIdeas: [
        '√a는 제곱해서 a가 되는 양수, 즉 넓이가 a인 정사각형의 한 변이다',
        '제곱해서 a가 되는 수는 √a와 −√a 두 개다 (음수도 제곱하면 양수)',
        '넓이를 곱하면 변의 길이도 곱해지므로 √a × √b = √(ab)이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '√49 의 값은?', answer: 7, hint: '제곱해서 49가 되는 양수는?', why: '7² = 49 이고 7은 양수 → √49 = 7' },
      { id: 'p2', badge: 'calc', type: 'choice', q: 'x² = 16 을 만족하는 x를 모두 고르면?', options: ['4', '−4', '4와 −4', '8과 −8'], answer: 2, hint: '(−4)²은 얼마일까?', why: '4² = 16, (−4)² = 16 → x = ±4. 답이 두 개!' },
      { id: 'p3', badge: 'calc', type: 'num', q: '√2 × √8 의 값은?', answer: 4, hint: '√a × √b = √(ab)', why: '√2 × √8 = √16 = 4' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '√12 를 간단히 하면?', options: ['2√3', '3√2', '6', '4√3'], answer: 0, hint: '12 안에 숨은 제곱수를 찾아.', why: '√12 = √(4 × 3) = √4 × √3 = 2√3' },
      { id: 'p5', badge: 'apply', type: 'num', q: '넓이가 50 m²인 정사각형 텃밭의 한 변은 몇 m일까? (소수 첫째 자리까지 반올림)', answer: 7.1, tol: 0.05, unit: 'm', hint: '7² = 49 이니까 7보다 조금 길어.', why: '√50 = 5√2 ≈ 7.07 → 7.1 m' },
      { id: 'p6', badge: 'apply', type: 'num', q: '정사각형 피자 상자의 넓이를 딱 2배로 키우려면 한 변을 몇 배로 늘려야 할까? (소수 둘째 자리까지)', answer: 1.41, tol: 0.006, unit: '배', hint: '2배로 늘리면 넓이는 4배가 돼버려. 넓이 2배 → 한 변은 √2배.', why: '넓이가 2배 → 한 변은 √2 ≈ 1.41배. 종이접기에서 본 그대로야' },
      { id: 'p7', badge: 'apply', type: 'choice', q: '넓이가 30 m²인 정사각형 방의 한 변은 어느 두 자연수 사이일까?', options: ['4와 5 사이', '5와 6 사이', '6과 7 사이', '15와 16 사이'], answer: 1, hint: '제곱해서 30 근처가 되는 자연수를 찾아.', why: '5² = 25 < 30 < 36 = 6² 이니까 5 < √30 < 6' },
    ],
  };
})();
