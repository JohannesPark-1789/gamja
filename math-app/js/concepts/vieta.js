/* Lv7-4 근과 계수의 관계 α + β = −b/a, αβ = c/a */
(function () {
  const { h, s } = M;
  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const AL = 'α',
    BE = 'β';

  const CSS = `
.vi-nl { stroke: var(--ink); stroke-width: 2.5; }
.vi-tick { stroke: var(--ink); stroke-width: 1.5; }
.vi-num { font-family: var(--font-math); font-size: 15px; fill: var(--muted); }
.vi-lbl { font-family: var(--font-math); font-size: 16px; font-weight: 700; }
.vi-lbl.a { fill: var(--A); } .vi-lbl.b { fill: var(--B); } .vi-lbl.c { fill: var(--C); } .vi-lbl.hi { fill: var(--hi); } .vi-lbl.m { fill: var(--muted); }
.vi-cell { stroke: var(--card); stroke-width: 2; }
.vi-cell.x2 { fill: var(--fill-a); stroke: var(--A); }
.vi-cell.bx { fill: var(--fill-b); stroke: var(--B); }
.vi-cell.k { fill: var(--fill-c); stroke: var(--C); }
.vi-cell-t { font-family: var(--font-math); font-size: 19px; font-weight: 600; fill: var(--ink); }
.vi-head { font-family: var(--font-math); font-size: 17px; fill: var(--muted); font-weight: 600; }
.vi-yint { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.vi-vtx { fill: var(--hi); stroke: var(--card); stroke-width: 2; }
.formula [data-sym="sum"] { color: var(--A); }
.formula [data-sym="prod"] { color: var(--C); }
.formula [data-sym="bco"] { color: var(--B); }
.formula [data-sym="cco"] { color: var(--C); }
.vi-tbl td.now { background: var(--hi-soft); }
.vi-cp[hidden] { display: none; }
`;
  if (!document.getElementById('vi-style')) document.head.append(h('style', { id: 'vi-style', text: CSS }));

  function grid({ xmin, xmax, ymin, ymax, W, H, xEvery = 1, yEvery = 1 }) {
    const sx = W / (xmax - xmin),
      sy = H / (ymax - ymin);
    const X = (x) => (x - xmin) * sx,
      Y = (y) => (ymax - y) * sy;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plane', role: 'img' });
    const g = s('g', { class: 'grid' });
    for (let x = Math.ceil(xmin); x <= xmax; x++) g.append(s('line', { x1: X(x), x2: X(x), y1: 0, y2: H }));
    for (let y = Math.ceil(ymin); y <= ymax; y++) g.append(s('line', { x1: 0, x2: W, y1: Y(y), y2: Y(y) }));
    const ax = s('g', { class: 'axes' }, s('line', { x1: 0, x2: W, y1: Y(0), y2: Y(0) }), s('line', { x1: X(0), x2: X(0), y1: 0, y2: H }));
    const tk = s('g', { class: 'ticks' });
    for (let x = Math.ceil(xmin / xEvery) * xEvery; x < xmax; x += xEvery) if (x !== 0 && x > xmin) tk.append(s('text', { x: X(x), y: Y(0) + 15, 'text-anchor': 'middle' }, M.fmt(x)));
    for (let y = Math.ceil(ymin / yEvery) * yEvery; y < ymax; y += yEvery) if (y !== 0 && y > ymin) tk.append(s('text', { x: X(0) - 5, y: Y(y) + 4, 'text-anchor': 'end' }, M.fmt(y)));
    svg.append(g, ax, tk);
    const fnPath = (f) => {
      let d = '';
      for (let x = xmin; x <= xmax + 1e-9; x += 0.04) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(M.clamp(f(x), ymin - 3, ymax + 3)).toFixed(1);
      return d;
    };
    return { svg, X, Y, W, H, fnPath, sx, sy, xmin, xmax, ymin, ymax };
  }
  /** 계수(높은 차수부터)로 다항식 HTML */
  const polyHTML = (co) => {
    const n = co.length - 1;
    let out = '';
    co.forEach((c, i) => {
      const p = n - i;
      if (Math.abs(c) < 1e-9) return;
      const abs = Math.abs(c);
      const coef = p > 0 && abs === 1 ? '' : M.fmt(abs);
      const xs = p === 0 ? '' : '<i>x</i>' + (p > 1 ? `<sup>${p}</sup>` : '');
      out += out ? (c < 0 ? ' − ' : ' + ') + coef + xs : (c < 0 ? '−' : '') + coef + xs;
    });
    return out || '0';
  };
  const lin = (r) => (r === 0 ? '<i>x</i>' : `(<i>x</i> ${r < 0 ? '+' : '−'} ${M.fmt(Math.abs(r))})`);
  const par = (v) => (v < 0 ? `(${M.fmt(v)})` : M.fmt(v));

  /* ① 궁금증 */
  function hook(el, ctx) {
    el.append(
      h('p', { class: 'lead' }, '감자가 수 두 개를 생각했대. 힌트는 “두 수를 더하면 7, 곱하면 12”. 무슨 수일까?'),
      h('p', null, '조금 생각해 보면 3과 4야. 그런데 신기한 게 있어. 이차방정식 x² − 7x + 12 = 0 을 인수분해하면 (x − 3)(x − 4) = 0, 근이 바로 3과 4야. 방정식 안에 7과 12가 그대로 들어 있지?'),
      h('p', null, '그렇다면 근을 직접 구하지 않고도, 방정식만 보고 두 근의 합과 곱을 바로 알 수 있지 않을까?')
    );
    M.predict(el, ctx, 'guess', 'x² − 7x + 12 = 0 의 두 근의 합은?', ['−7', '7', '12', '근을 다 구해야 안다']);
  }

  /* ② 만지기: 두 근을 끌어서 식 만들기 */
  function concrete(el, ctx) {
    const NX = (v) => 30 + (v + 5) * 30;
    let al = -1,
      be = 3;
    const recs = [];
    const nl = s('svg', { viewBox: '0 0 360 96', role: 'img', 'aria-label': '두 근 α, β를 고르는 수직선' });
    nl.append(s('line', { x1: 18, x2: 342, y1: 52, y2: 52, class: 'vi-nl' }));
    for (let v = -5; v <= 5; v++) nl.append(s('line', { x1: NX(v), x2: NX(v), y1: 46, y2: 58, class: 'vi-tick' }), s('text', { x: NX(v), y: 82, 'text-anchor': 'middle', class: 'vi-num' }, M.fmt(v)));
    const hA = s('circle', { r: 16, class: 'handle a' });
    const hB = s('circle', { r: 16, class: 'handle b' });
    const tA = s('text', { class: 'vi-lbl a', 'text-anchor': 'middle' });
    const tB = s('text', { class: 'vi-lbl b', 'text-anchor': 'middle' });
    nl.append(hA, hB, tA, tB);

    const area = s('svg', { viewBox: '0 0 240 236', role: 'img', 'aria-label': '(x − α)(x − β)를 넓이 모형으로 펼친 그림' });
    const steps = h('ol', { class: 'eq-steps' });
    const table = h('table', { class: 'vt vi-tbl' });
    const check = h('div', { class: 'checkpoint vi-cp', hidden: true });

    function draw() {
      const same = al === be;
      M.attr(hA, { cx: NX(al), cy: same ? 38 : 52 });
      M.attr(hB, { cx: NX(be), cy: same ? 66 : 52 });
      M.attr(tA, { x: NX(al), y: same ? 14 : 24 });
      M.attr(tB, { x: NX(be) + (same ? 26 : 0), y: same ? 14 : 24 });
      tA.textContent = `${AL} = ${M.fmt(al)}`;
      tB.textContent = same ? '' : `${BE} = ${M.fmt(be)}`;
      if (same) tA.textContent = `${AL} = ${BE} = ${M.fmt(al)}`;

      // 넓이 모형: 열 = x, −β / 행 = x, −α
      const B = 120,
        S = 70,
        o = 36;
      const sgnTxt = (v) => (v < 0 ? '− ' + M.fmt(-v) : '+ ' + M.fmt(v));
      const cell = (x, y, w, hh, cls, txt) => [s('rect', { x, y, width: w, height: hh, class: 'vi-cell ' + cls }), s('text', { x: x + w / 2, y: y + hh / 2 + 7, 'text-anchor': 'middle', class: 'vi-cell-t' }, txt)];
      const t = (v) => (v === 0 ? '0' : (v < 0 ? '−' : '') + (Math.abs(v) === 1 ? '' : M.fmt(Math.abs(v))) + 'x');
      area.replaceChildren(
        s('text', { x: o + B / 2, y: 22, 'text-anchor': 'middle', class: 'vi-head' }, 'x'),
        s('text', { x: o + B + S / 2, y: 22, 'text-anchor': 'middle', class: 'vi-head' }, sgnTxt(-be)),
        s('text', { x: o - 8, y: o + B / 2 + 6, 'text-anchor': 'end', class: 'vi-head' }, 'x'),
        s('text', { x: o - 4, y: o + B + S / 2 + 6, 'text-anchor': 'end', class: 'vi-head' }, sgnTxt(-al)),
        ...cell(o, o, B, B, 'x2', 'x²'),
        ...cell(o + B, o, S, B, 'bx', t(-be)),
        ...cell(o, o + B, B, S, 'bx', t(-al)),
        ...cell(o + B, o + B, S, S, 'k', M.fmt(al * be))
      );

      const sum = al + be,
        prod = al * be;
      const one = (v) => (Math.abs(v) === 1 ? '' : Math.abs(v));
      const lines = [
        [`${lin(al)}${lin(be)}`, `근이 ${M.fmt(al)}, ${M.fmt(be)}이면 이렇게 곱한 식이 0이 돼`],
        [`<i>x</i><sup>2</sup> ${-be < 0 ? '−' : '+'} ${one(be)}<i>x</i> ${-al < 0 ? '−' : '+'} ${one(al)}<i>x</i> ${prod < 0 ? '−' : '+'} ${Math.abs(prod)}`, '넓이 모형의 네 조각을 모두 더해'],
        [`<i>x</i><sup>2</sup> − (<b class="a">${par(al)} + ${par(be)}</b>)<i>x</i> + <b class="c">${par(al)} × ${par(be)}</b>`, '가운데 두 조각을 묶어'],
        [polyHTML([1, -sum, prod]), `x 앞의 수 = −(${AL} + ${BE}), 상수항 = ${AL}${BE}`],
      ];
      steps.replaceChildren(...lines.map(([f, why], i) => h('li', { class: i === lines.length - 1 ? 'now' : '' }, h('span', { class: 'eqline', html: f }), h('span', { class: 'why' }, why))));

      const head = h('tr', null, ...['α', 'β', 'α + β', 'αβ', '만들어진 식'].map((x) => h('th', null, x)));
      const row = (r, now) => h('tr', null, h('td', { class: now ? 'now' : '' }, M.fmt(r[0])), h('td', { class: now ? 'now' : '' }, M.fmt(r[1])), h('td', { class: now ? 'now' : '' }, M.fmt(r[0] + r[1])), h('td', { class: now ? 'now' : '' }, M.fmt(r[0] * r[1])), h('td', { class: now ? 'now' : '', html: polyHTML([1, -(r[0] + r[1]), r[0] * r[1]]) + ' = 0' }));
      const isRec = recs.some((r) => r[0] === al && r[1] === be);
      table.replaceChildren(head, ...recs.map((r) => row(r, false)), isRec ? '' : row([al, be], true));
      requestAnimationFrame(() => M.fitFormulas(steps));
    }
    const pick = (p) => M.clamp(Math.round((p.x - 30) / 30 - 5), -5, 5);
    M.draggable(hA, nl, { onMove: (p) => ((al = pick(p)), draw()) });
    M.draggable(hB, nl, { onMove: (p) => ((be = pick(p)), draw()) });
    const recBtn = h('button', { class: 'btn primary', type: 'button' }, '이 식 기록하기');
    recBtn.addEventListener('click', () => {
      if (recs.some((r) => (r[0] === al && r[1] === be) || (r[0] === be && r[1] === al))) {
        M.toast('근을 옮겨서 다른 식을 만든 다음 기록해 봐.', 'think');
        return;
      }
      recs.push([al, be]);
      if (recs.length > 4) recs.shift();
      if (recs.length >= 3) check.hidden = false;
      draw();
    });

    const ans = h('p', { class: 'feedback' });
    check.append(
      h('p', null, h('strong', null, '생각해 보기 '), '표를 봐. x² + bx + c = 0 에서 b와 c는 두 근과 어떤 관계야?'),
      h(
        'div',
        { class: 'options' },
        ['b = 두 근의 합, c = 두 근의 곱', 'b = −(두 근의 합), c = 두 근의 곱', 'b = 두 근의 곱, c = 두 근의 합'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.className = 'feedback ' + (i === 1 ? 'ok' : 'no');
                ans.textContent =
                  i === 1
                    ? '맞아! (x − α)(x − β)를 펼치면 x² − (α + β)x + αβ. 빼기 부호 때문에 b는 합에 −를 붙인 값이야.'
                    : '부호를 잘 봐. 근이 −1, 3이면 합은 2인데 식은 x² − 2x − 3 이야.';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '수직선 위의 파란 점(α)과 주황 점(β)을 끌어서 두 근을 정해 봐. 그 두 근을 갖는 방정식이 넓이 모형과 함께 바로 만들어져.'),
      h('figure', { class: 'fig', style: { maxWidth: '560px' } }, nl),
      h('div', { class: 'split' }, h('figure', { class: 'fig', style: { maxWidth: '300px' } }, area), h('div', { class: 'controls' }, steps)),
      h('div', { class: 'row' }, recBtn, h('span', { class: 'muted small' }, '근을 바꿔 가며 3번 이상 기록해 봐.')),
      h('div', { class: 'table-wrap' }, table),
      check
    );
    draw();
  }

  /* ③ 보기: 근을 끌면 포물선이 따라온다 */
  function pictorial(el, ctx) {
    const P = grid({ xmin: -6, xmax: 6, ymin: -10, ymax: 8, W: 360, H: 324, xEvery: 2, yEvery: 2 });
    const axis = s('line', { class: 'axis-sym' });
    const curve = s('path', { class: 'curve main' });
    const yint = s('circle', { r: 7, class: 'vi-yint' });
    const yintT = s('text', { class: 'vi-lbl c' });
    const vtx = s('circle', { r: 6, class: 'vi-vtx' });
    const axT = s('text', { class: 'vi-lbl hi', y: 18 });
    const hA = s('circle', { r: 16, class: 'handle a' });
    const hB = s('circle', { r: 16, class: 'handle b' });
    const tA = s('text', { class: 'vi-lbl a', 'text-anchor': 'middle' }, AL);
    const tB = s('text', { class: 'vi-lbl b', 'text-anchor': 'middle' }, BE);
    P.svg.append(axis, curve, vtx, yint, yintT, axT, hA, hB, tA, tB);
    const read = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    let al = -1,
      be = 3,
      a = 1;
    const done = { m1: !!ctx.rec.badges.draw, m2: !!ctx.rec.badges.draw };

    function draw(user) {
      const sum = al + be,
        prod = al * be;
      const b = -a * sum,
        c = a * prod;
      const f = (x) => a * (x - al) * (x - be);
      curve.setAttribute('d', P.fnPath(f));
      const mx = sum / 2;
      M.attr(axis, { x1: P.X(mx), x2: P.X(mx), y1: 0, y2: P.H });
      M.attr(axT, { x: P.X(mx) + (mx > 3 ? -6 : 6), 'text-anchor': mx > 3 ? 'end' : 'start' });
      axT.textContent = `x = ${M.fmt(mx)}`;
      const vy = f(mx);
      M.attr(vtx, { cx: P.X(mx), cy: P.Y(M.clamp(vy, P.ymin - 1, P.ymax + 1)) });
      const inView = c > P.ymin + 1 && c < P.ymax - 1;
      yint.style.display = yintT.style.display = inView ? '' : 'none';
      M.attr(yint, { cx: P.X(0), cy: P.Y(c) });
      M.attr(yintT, { x: P.X(0) + 10, y: P.Y(c) + (c > 0 ? -10 : 20) });
      yintT.textContent = `c = ${M.fmt(c)}`;
      const same = al === be;
      M.attr(hA, { cx: P.X(al), cy: P.Y(0) - (same ? 14 : 0) });
      M.attr(hB, { cx: P.X(be), cy: P.Y(0) + (same ? 14 : 0) });
      M.attr(tA, { x: P.X(al), y: P.Y(0) - (same ? 36 : 22) });
      M.attr(tB, { x: P.X(be), y: P.Y(0) + (same ? 46 : 34) });

      if (user) {
        if (sum === 2 && prod === -8) done.m1 = true;
        if (sum === -2 && prod === -3) done.m2 = true;
      }
      const A = a === 1 ? '' : a === -1 ? '−' : M.fmt(a);
      read.innerHTML =
        `<div class="eqline">${A}${lin(al)}${lin(be)} = ${polyHTML([a, b, c])}</div>` +
        `<div class="eqline"><b class="a">${AL} + ${BE}</b> = ${M.fmt(sum)} &nbsp; −<span class="b">b</span>/a = −(${M.fmt(b)})/${par(a)} = ${M.fmt(-b / a)}</div>` +
        `<div class="eqline"><b class="c">${AL}${BE}</b> = ${M.fmt(prod)} &nbsp; <span class="c">c</span>/a = ${M.fmt(c)}/${par(a)} = ${M.fmt(c / a)}</div>` +
        `<p class="small">대칭축은 두 근의 한가운데: <b class="axisc nw">x = (${AL} + ${BE})/2 = ${M.fmt(mx)}</b></p>`;
      mission.innerHTML =
        `<b>미션</b> 두 근을 끌어서 방정식을 만들어 봐.<br>① 두 근의 <b>합이 2</b>, <b>곱이 −8</b>인 방정식 ${done.m1 ? '✓' : ''}<br>② <b>대칭축이 x = −1</b>, 두 근의 <b>곱이 −3</b>인 방정식 ${done.m2 ? '✓' : ''}`;
      if (done.m1 && done.m2) ctx.award('draw');
      requestAnimationFrame(() => M.fitFormulas(read));
    }
    const pick = (p) => M.clamp(Math.round(p.x / P.sx + P.xmin), -5, 5);
    M.draggable(hA, P.svg, { onMove: (p) => ((al = pick(p)), draw(true)) });
    M.draggable(hB, P.svg, { onMove: (p) => ((be = pick(p)), draw(true)) });
    const sa = M.slider({
      id: 'vi-a',
      sym: 'a',
      label: 'x² 앞의 수',
      min: -2,
      max: 2,
      step: 0.5,
      value: a,
      color: '--A',
      onInput: (v) => {
        if (v === 0) {
          v = a > 0 ? -0.5 : 0.5;
          sa.set(v);
        }
        a = v;
        draw(false);
      },
    });

    el.append(
      h('p', { class: 'lead' }, 'x축 위의 두 점(근)을 끌어 봐. 포물선과 식이 따라 바뀌어. a를 바꾸면 포물선 모양은 변해도 근은 그대로야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, P.svg), h('div', { class: 'controls' }, mission, sa, read))
    );
    draw(false);
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula fit',
      html:
        `<span data-sym="sum"><i>α</i> + <i>β</i></span> = <span data-sym="bco">−${frac('<i>b</i>', '<i>a</i>')}</span>,&nbsp;&nbsp; ` +
        `<span data-sym="prod"><i>αβ</i></span> = <span data-sym="cco">${frac('<i>c</i>', '<i>a</i>')}</span>`,
    });
    const P = grid({ xmin: -3, xmax: 5, ymin: -5, ymax: 4, W: 300, H: 270 });
    const f = (x) => x * x - 2 * x - 3;
    P.svg.append(
      s('line', { x1: P.X(1), x2: P.X(1), y1: 0, y2: P.H, class: 'axis-sym hl', 'data-sym': 'sum bco' }),
      s('path', { class: 'curve main hl', d: P.fnPath(f), 'data-sym': 'bco cco' }),
      s('circle', { cx: P.X(-1), cy: P.Y(0), r: 8, class: 'root hl', 'data-sym': 'sum prod' }),
      s('circle', { cx: P.X(3), cy: P.Y(0), r: 8, class: 'root hl', 'data-sym': 'sum prod' }),
      s('text', { x: P.X(-1) - 6, y: P.Y(0) - 12, class: 'vi-lbl a', 'text-anchor': 'end', 'data-sym': 'sum prod' }, 'α = −1'),
      s('text', { x: P.X(3) + 6, y: P.Y(0) - 12, class: 'vi-lbl b', 'data-sym': 'sum prod' }, 'β = 3'),
      s('text', { x: P.X(1) + 6, y: 18, class: 'vi-lbl hi', 'data-sym': 'sum bco' }, 'x = 1'),
      s('circle', { cx: P.X(0), cy: P.Y(-3), r: 7, class: 'vi-yint hl', 'data-sym': 'prod cco' }),
      s('text', { x: P.X(0) - 12, y: P.Y(-3) + 5, class: 'vi-lbl c', 'text-anchor': 'end', 'data-sym': 'prod cco' }, 'c = −3'),
      s('text', { x: P.X(2.4), y: P.Y(-3.6), class: 'vi-lbl m', 'data-sym': 'bco cco' }, 'x² − 2x − 3')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 부분을 눌러 봐. 예시는 x² − 2x − 3 = 0 (근 −1, 3).');
    M.linkSymbols(
      formula,
      P.svg,
      {
        sum: '<b class="a">α + β</b> = −1 + 3 = <b>2</b>. 두 근의 한가운데가 대칭축이니까, 대칭축 x = (α + β)/2 = 1.',
        bco: '<b class="b">−b/a</b> = −(−2)/1 = <b>2</b>. 근을 구하지 않아도 x 앞의 수만 보면 합이 나와.',
        prod: '<b class="c">αβ</b> = (−1) × 3 = <b>−3</b>.',
        cco: '<b class="c">c/a</b> = −3/1 = <b>−3</b>. 그래프에서는 y축과 만나는 점 (0, c)! x = 0을 넣으면 a·(−α)(−β) = aαβ = c 이니까.',
      },
      note
    );

    const lines = [
      ['<i>ax</i><sup>2</sup> + <i>bx</i> + <i>c</i> = <i>a</i>(<i>x</i> − <i>α</i>)(<i>x</i> − <i>β</i>)', '두 근이 α, β이면 이렇게 인수분해돼 (만지기 단계의 넓이 모형).'],
      ['<i>a</i>(<i>x</i> − <i>α</i>)(<i>x</i> − <i>β</i>) = <i>ax</i><sup>2</sup> − <i>a</i>(<i>α</i> + <i>β</i>)<i>x</i> + <i>aαβ</i>', '오른쪽을 펼쳐.'],
      ['<i>b</i> = −<i>a</i>(<i>α</i> + <i>β</i>), &nbsp; <i>c</i> = <i>aαβ</i>', '양쪽은 같은 식이니까 같은 차수끼리 계수가 같아야 해.'],
      [`<i>α</i> + <i>β</i> = −${frac('<i>b</i>', '<i>a</i>')}, &nbsp; <i>αβ</i> = ${frac('<i>c</i>', '<i>a</i>')}`, 'a로 나누면 완성!'],
    ];
    const list = h('ol', { class: 'derive' }, ...lines.map(([fm, why], i) => h('li', { class: i === lines.length - 1 ? 'now' : '' }, h('div', { class: 'formula', html: fm }), h('p', { class: 'why' }, why))));

    if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(() => M.fitFormulas(el)));
    const guess = ctx.saved('guess');
    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, P.svg)),
      h('h3', null, '왜 그런지 한 줄씩'),
      list,
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '이차방정식 ax² + bx + c = 0의 ', h('b', { class: 'a' }, '두 근의 합은 −b/a'), ', ', h('b', { class: 'c' }, '두 근의 곱은 c/a'), '. 근을 직접 구하지 않아도 계수만 보면 알 수 있어.'),
      h('h3', null, '거꾸로도 쓸 수 있어'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '합이 p, 곱이 q인 두 수를 근으로 하는 방정식: <span class="formula inline"><i>x</i><sup>2</sup> − <i>px</i> + <i>q</i> = 0</span>' }),
        h('li', { html: '근 없이 계산: <span class="formula inline"><i>α</i><sup>2</sup> + <i>β</i><sup>2</sup> = (<i>α</i> + <i>β</i>)<sup>2</sup> − 2<i>αβ</i></span>' }),
        h('li', { html: '대칭축: <span class="formula inline"><i>x</i> = (<i>α</i> + <i>β</i>)/2 = −<i>b</i>/2<i>a</i></span> (근의 공식의 −b/2a와 같지?)' })
      ),
      guess != null ? h('p', { class: 'callback' }, guess === 1 ? '궁금증 단계에서 “7”을 골랐지? 정답! −b/a = −(−7)/1 = 7. 실제 근 3 + 4 = 7.' : '궁금증 단계의 답은 7이야. x² − 7x + 12 에서 −b/a = −(−7)/1 = 7. 부호가 바뀌는 데 주의!') : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 판별식이 음수여도(복소수 근, L7-02) 이 관계는 그대로 성립해. 그리고 좌표평면으로 넘어가 두 점 사이의 거리(L7-05)를 배울 거야.')
    );
  }

  M.concepts['L7-04'] = {
    prereq: ['L6-02', 'L6-03'],
    steps: {
      hook: { goal: '합과 곱 힌트로 두 수 맞히기. 방정식 속에 힌트가 숨어 있을까?', render: hook },
      concrete: { goal: '두 근을 직접 골라 방정식을 만들고, 계수가 어떻게 정해지는지 찾아.', render: concrete },
      pictorial: { goal: '근을 끌어 포물선을 바꾸고, 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '인수분해를 펼쳐 계수를 비교하면 공식이 나와.', render: abstract },
    },
    teach: {
      prompt: '친구가 “근을 구하지도 않았는데 두 근의 합이 −b/a라는 걸 어떻게 알아?”라고 물어. 왜 그런지 설명해 줘.',
      starter: '두 근이 α, β이면 식을 (x − α)(x − β)로…',
      keyIdeas: [
        '두 근이 α, β이면 ax² + bx + c = a(x − α)(x − β)로 인수분해된다',
        '오른쪽을 펼치면 ax² − a(α + β)x + aαβ이므로 계수를 비교하면 α + β = −b/a, αβ = c/a',
        '그래서 근을 직접 구하지 않아도 합과 곱을 알 수 있고, 거꾸로 합과 곱으로 방정식 x² − (합)x + (곱) = 0을 만들 수 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'x² − 9x + 14 = 0 의 두 근의 합은?', answer: 9, hint: '−b/a', why: '−(−9)/1 = 9 (실제 근 2와 7)' },
      { id: 'p2', badge: 'calc', type: 'num', q: '2x² + 6x − 5 = 0 의 두 근의 곱은?', answer: -2.5, hint: 'c/a. 분수나 소수로 써도 돼.', why: 'c/a = −5/2 = −2.5' },
      { id: 'p3', badge: 'calc', type: 'num', q: '두 근이 3, −5 인 이차방정식 x² + bx + c = 0 에서 c는?', answer: -15, hint: 'c = 두 근의 곱 (a = 1)', why: 'c = 3 × (−5) = −15. (b = −(3 + (−5)) = 2)' },
      { id: 'p4', badge: 'calc', type: 'num', q: 'x² − 4x + 1 = 0 의 두 근을 α, β라 할 때, α² + β² 의 값은?', answer: 14, hint: 'α² + β² = (α + β)² − 2αβ', why: 'α + β = 4, αβ = 1 → 16 − 2 = 14. 근(2 ± √3)을 구하지 않아도 돼!' },
      { id: 'p5', badge: 'apply', type: 'num', q: '둘레가 14 cm, 넓이가 12 cm²인 직사각형이 있어. 긴 변의 길이는?', answer: 4, unit: 'cm', hint: '가로 + 세로 = 7, 가로 × 세로 = 12 → 두 변은 x² − 7x + 12 = 0 의 근.', why: 'x² − 7x + 12 = (x − 3)(x − 4) = 0 → 3 cm, 4 cm. 긴 변은 4 cm' },
      { id: 'p6', badge: 'apply', type: 'num', q: '언니와 내 한 달 용돈(만 원)은 x² − 8x + k = 0 의 두 근이고, 언니 용돈이 내 용돈의 3배야. k는?', answer: 12, hint: '내 용돈을 α라 하면 언니는 3α. 합 = 8', why: 'α + 3α = 8 → α = 2, 언니 6 → k = 2 × 6 = 12' },
      { id: 'p7', badge: 'apply', type: 'num', q: '포물선 모양 아치 다리의 양 끝이 x = −2, x = 6 인 지점에서 땅에 닿아. 아치가 가장 높은 곳의 x좌표는?', answer: 2, hint: '가장 높은 곳은 대칭축 위. 대칭축은 두 근의 한가운데.', why: '(−2 + 6)/2 = 2' },
    ],
  };
})();
