/* Lv7-3 판별식 D = b² − 4ac */
(function () {
  const { h, s } = M;
  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  const CSS = `
.dc-shelf { stroke: var(--B); stroke-width: 4; stroke-linecap: round; }
.dc-shelf.ok { stroke: var(--C); }
.dc-ground { stroke: var(--muted); stroke-width: 2; }
.dc-path { fill: none; stroke: var(--A); stroke-width: 2.5; stroke-dasharray: 3 7; stroke-linecap: round; }
.dc-ball { fill: var(--B); }
.dc-lbl { font-family: var(--font-ui); font-size: 14px; font-weight: 700; }
.dc-lbl.a { fill: var(--A); } .dc-lbl.b { fill: var(--B); } .dc-lbl.c { fill: var(--C); } .dc-lbl.m { fill: var(--muted); font-weight: 600; }
.dc-hit { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.dc-zone-neg { fill: var(--fill-b); }
.dc-zone-pos { fill: var(--fill-a); }
.dc-zero { stroke: var(--C); stroke-width: 3; }
.dc-mark { fill: var(--ink); }
.dc-mnum { font-family: var(--font-math); font-size: 13px; fill: var(--muted); }
.curve.dc-pos { stroke: var(--A); } .curve.dc-zero { stroke: var(--C); } .curve.dc-neg { stroke: var(--B); }
.dc-rootdot.pos { fill: var(--A); } .dc-rootdot.zero { fill: var(--C); }
.dc-rootdot { stroke: var(--card); stroke-width: 2; }
.dc-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; font-family: var(--font-math); font-size: 22px; }
.dc-chips > span { padding: 2px 10px; border-radius: 10px; border: 1.5px solid var(--line); white-space: nowrap; }
.dc-chips [data-sym="pos"] { color: var(--A); } .dc-chips [data-sym="zero"] { color: var(--C); } .dc-chips [data-sym="neg"] { color: var(--B); }
.dc-chips [data-sym].lit { background: var(--hi-soft); border-color: var(--hi); }
.formula [data-sym="D"] { color: var(--C); }
.formula [data-sym="disc"] { color: var(--C); }
.dc-tbl td:first-child { white-space: nowrap; }
.dc-found td { color: var(--muted); }
.dc-found td.ok { color: var(--ok); }
.dc-cp[hidden] { display: none; }
`;
  if (!document.getElementById('dc-style')) document.head.append(h('style', { id: 'dc-style', text: CSS }));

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
    return { svg, X, Y, W, H, fnPath, sx, sy, xmin, ymax };
  }
  const sgn = (v) => (v > 0 ? '> 0' : v === 0 ? '= 0' : '< 0');

  /* ① 궁금증 */
  function hook(el, ctx) {
    el.append(
      h('p', { class: 'lead' }, '서현이가 공을 위로 던졌어. 던진 곳에서 x m 떨어진 곳에서 공의 높이는 h = −x² + 4x (m)야.'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '460px' } },
        s(
          'svg',
          { viewBox: '0 0 360 200', class: 'illus', role: 'img', 'aria-label': '공을 던지는 곳과 높이 5 m의 선반' },
          s('line', { x1: 10, y1: 180, x2: 350, y2: 180, class: 'dc-ground' }),
          s('path', { d: 'M40 180 Q 70 110 92 84', class: 'dc-path' }),
          s('circle', { cx: 40, cy: 172, r: 9, class: 'dc-ball' }),
          s('text', { x: 108, y: 80, class: 'dc-lbl a' }, '?'),
          s('line', { x1: 150, y1: 30, x2: 330, y2: 30, class: 'dc-shelf' }),
          s('text', { x: 240, y: 22, class: 'dc-lbl b', 'text-anchor': 'middle' }, '높이 5 m 선반'),
          s('line', { x1: 340, y1: 30, x2: 340, y2: 180, class: 'dc-ground', style: 'stroke-dasharray:4 5' }),
          s('text', { x: 336, y: 110, class: 'dc-lbl m', 'text-anchor': 'end' }, '5 m')
        )
      ),
      h('p', null, '공이 선반 높이에 닿으려면 −x² + 4x = 5 를 만족하는 x가 있어야 해. 그런데 이 방정식을 풀기 전에, 답이 “있는지 없는지”부터 미리 알 수 있을까?')
    );
    M.predict(el, ctx, 'guess', '공은 높이 5 m 선반에 닿을까?', ['두 번 닿는다 (올라갈 때, 내려올 때)', '딱 한 번 스친다', '닿지 않는다', '직접 던져 봐야 안다']);
  }

  /* ② 만지기: 선반 높이를 끌어 올리고 내리기 */
  function concrete(el, ctx) {
    const P = grid({ xmin: -1, xmax: 5, ymin: -2, ymax: 6, W: 360, H: 300 });
    const shelf = s('line', { class: 'dc-shelf' });
    const hits = s('g');
    const knob = s('circle', { r: 17, class: 'handle b' });
    P.svg.append(s('path', { class: 'curve main', d: P.fnPath((x) => -x * x + 4 * x) }), shelf, hits, knob);
    let k = 2;
    const found = {};
    const read = h('div', { class: 'readout' });
    const table = h('table', { class: 'vt dc-found' });
    const check = h('div', { class: 'checkpoint dc-cp', hidden: true });

    function draw() {
      const D = 16 - 4 * k;
      M.attr(shelf, { x1: 0, x2: P.W, y1: P.Y(k), y2: P.Y(k) });
      shelf.setAttribute('class', 'dc-shelf' + (D >= 0 ? ' ok' : ''));
      M.attr(knob, { cx: P.X(4.5), cy: P.Y(k) });
      hits.replaceChildren();
      let cnt = 0;
      if (D >= 0) {
        const r = Math.sqrt(4 - k);
        const xs = D === 0 ? [2] : [2 - r, 2 + r];
        cnt = xs.length;
        xs.forEach((x) => hits.append(s('circle', { cx: P.X(x), cy: P.Y(k), r: 8, class: 'dc-hit' })));
      }
      const key = D > 0 ? 'pos' : D === 0 ? 'zero' : 'neg';
      if (found[key] == null) found[key] = k;
      read.innerHTML =
        `<div class="eqline">−<i>x</i><sup>2</sup> + 4<i>x</i> = ${M.fmt(k)} &nbsp;→&nbsp; <i>x</i><sup>2</sup> − 4<i>x</i> ${k < 0 ? '−' : '+'} ${M.fmt(Math.abs(k))} = 0</div>` +
        `<div class="eqline">D = (−4)<sup>2</sup> − 4·1·${k < 0 ? `(${M.fmt(k)})` : M.fmt(k)} = <b class="${D >= 0 ? 'c' : 'b'}">${M.fmt(D)}</b> ${sgn(D)}</div>` +
        `<p>선반 높이 <b>${M.fmt(k)}</b> m → 공이 <b>${cnt}번</b> 닿아${cnt === 1 ? ' (꼭대기에서 딱 스침)' : cnt === 0 ? ' (선반이 너무 높아)' : ''}.</p>`;
      const row = (k2, name, n) => h('tr', null, h('td', null, name), h('td', { class: found[k2] != null ? 'ok' : '' }, found[k2] != null ? `높이 ${M.fmt(found[k2])}` : '아직'), h('td', { class: found[k2] != null ? 'ok' : '' }, found[k2] != null ? n : '?'));
      table.replaceChildren(h('tr', null, h('th', null, 'D의 부호'), h('th', null, '찾은 예'), h('th', null, '닿는 횟수')), row('pos', 'D > 0', '2번'), row('zero', 'D = 0', '1번'), row('neg', 'D < 0', '0번'));
      if (found.pos != null && found.zero != null && found.neg != null) check.hidden = false;
      requestAnimationFrame(() => M.fitFormulas(read));
    }
    M.draggable(knob, P.svg, {
      onMove: (p) => {
        const v = M.clamp(Math.round((P.ymax - p.y / P.sy) * 2) / 2, -1.5, 5.5);
        if (v !== k) {
          k = v;
          draw();
        }
      },
    });
    const ans = h('p', { class: 'feedback' });
    check.append(
      h('p', null, h('strong', null, '생각해 보기 '), 'D의 부호와 공이 선반에 닿는 횟수는 어떤 관계일까?'),
      h(
        'div',
        { class: 'options' },
        ['D가 양수면 2번, 0이면 1번, 음수면 0번', 'D가 클수록 공이 높이 난다', '관계없다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.className = 'feedback ' + (i === 0 ? 'ok' : 'no');
                ans.textContent = i === 0 ? '맞아! 방정식을 다 풀지 않아도 D의 부호만 보면 몇 번 만나는지 알 수 있어.' : '표를 다시 봐. 공은 항상 같은 길로 날아가. 바뀌는 건 선반 높이와 D뿐이야.';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '주황 손잡이를 위아래로 끌어 선반 높이를 바꿔 봐. 공이 선반에 몇 번 닿는지, 그리고 D라는 수가 어떻게 바뀌는지 같이 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, P.svg), h('div', { class: 'controls' }, read, h('div', { class: 'table-wrap' }, table))),
      check
    );
    draw();
  }

  /* ③ 보기: a, b, c 슬라이더와 D 계기판 */
  function pictorial(el, ctx) {
    const P = grid({ xmin: -6, xmax: 6, ymin: -8, ymax: 8, W: 360, H: 300, xEvery: 2, yEvery: 4 });
    const axis = s('line', { class: 'axis-sym' });
    const curve = s('path', { class: 'curve main' });
    const roots = s('g');
    P.svg.append(axis, curve, roots);
    const meter = s('svg', { viewBox: '0 0 320 76', role: 'img', 'aria-label': 'D의 값을 보여 주는 계기판' });
    const MX = (v) => 160 + (M.clamp(v, -60, 60) / 60) * 144;
    meter.append(
      s('rect', { x: 16, y: 34, width: 144, height: 16, class: 'dc-zone-neg' }),
      s('rect', { x: 160, y: 34, width: 144, height: 16, class: 'dc-zone-pos' }),
      s('line', { x1: 160, x2: 160, y1: 28, y2: 56, class: 'dc-zero' }),
      s('text', { x: 16, y: 72, class: 'dc-mnum' }, 'D < 0: 0개'),
      s('text', { x: 160, y: 72, class: 'dc-mnum', 'text-anchor': 'middle' }, '0: 1개'),
      s('text', { x: 304, y: 72, class: 'dc-mnum', 'text-anchor': 'end' }, 'D > 0: 2개')
    );
    const mark = s('polygon', { class: 'dc-mark' });
    const markTxt = s('text', { y: 14, class: 'dc-lbl', 'text-anchor': 'middle' });
    meter.append(mark, markTxt);
    const read = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    let a = 1,
      b = -2,
      c = -3;
    const done = { pos: false, zero: false, neg: false };

    function draw(user) {
      const f = (x) => a * x * x + b * x + c;
      curve.setAttribute('d', P.fnPath(f));
      const ax = -b / (2 * a);
      const D = b * b - 4 * a * c;
      M.attr(axis, { x1: P.X(ax), x2: P.X(ax), y1: 0, y2: P.H });
      roots.replaceChildren();
      const key = D > 0 ? 'pos' : D === 0 ? 'zero' : 'neg';
      if (user) done[key] = true;
      const d = Math.sqrt(Math.abs(D)) / (2 * Math.abs(a));
      let msg;
      if (D > 0) {
        [ax - d, ax + d].forEach((x) => roots.append(s('circle', { cx: P.X(x), cy: P.Y(0), r: 7, class: 'root' })));
        msg = `±√D 가 서로 다른 두 값 → 근 <b>2개</b>: <b>${M.fmt(ax - d)}</b>, <b>${M.fmt(ax + d)}</b>`;
      } else if (D === 0) {
        roots.append(s('circle', { cx: P.X(ax), cy: P.Y(0), r: 7, class: 'root' }));
        msg = `±√0 = ±0 은 같은 값 → 근 <b>1개</b>(중근): <b>${M.fmt(ax)}</b>. 꼭짓점이 x축에 딱 닿았어.`;
      } else {
        msg = `√(음수)는 실수가 아니야 → 실근 <b>0개</b>. 그래프가 x축과 안 만나.<br>복소수(L7-02)까지 넓히면 근은 <b class="nw">${M.fmt(ax)} ± ${M.fmt(d)}<i>i</i></b>`;
      }
      M.attr(mark, { points: `${MX(D)},32 ${MX(D) - 7},20 ${MX(D) + 7},20` });
      markTxt.setAttribute('x', M.clamp(MX(D), 40, 280));
      markTxt.textContent = 'D = ' + M.fmt(D);
      const A = a === 1 ? '' : a === -1 ? '−' : M.fmt(a);
      read.innerHTML =
        `<div class="eqline">${A}<i>x</i><sup>2</sup> ${b < 0 ? '−' : '+'} ${Math.abs(b)}<i>x</i> ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0</div>` +
        `<div class="eqline">D = (${M.fmt(b)})<sup>2</sup> − 4·(${M.fmt(a)})·(${M.fmt(c)}) = <b class="${D >= 0 ? 'c' : 'b'}">${M.fmt(D)}</b> ${sgn(D)}</div>` +
        `<div class="eqline"><i>x</i> = ${frac(`${M.fmt(-b)} ± √(<b class="${D >= 0 ? 'c' : 'b'}">${M.fmt(D)}</b>)`, M.fmt(2 * a))}</div>` +
        `<p>${msg}</p>`;
      mission.innerHTML =
        `<b>미션</b> 슬라이더를 움직여서 세 경우를 모두 만들어 봐.<br>① D > 0: x축과 <b>두 점</b>에서 만나기 ${done.pos ? '✓' : ''}<br>② D = 0: x축에 <b>딱 한 점</b>만 닿기 ${done.zero ? '✓' : ''}<br>③ D < 0: x축과 <b>안 만나기</b> ${done.neg ? '✓' : ''}`;
      if (done.pos && done.zero && done.neg) ctx.award('draw');
      requestAnimationFrame(() => M.fitFormulas(read));
    }
    const sa = M.slider({
      id: 'dc-a',
      sym: 'a',
      min: -3,
      max: 3,
      step: 0.5,
      value: a,
      color: '--A',
      onInput: (v) => {
        if (v === 0) {
          v = a > 0 ? -0.5 : 0.5;
          sa.set(v);
        }
        a = v;
        draw(true);
      },
    });
    const sb = M.slider({ id: 'dc-b', sym: 'b', min: -8, max: 8, step: 1, value: b, color: '--B', onInput: (v) => ((b = v), draw(true)) });
    const sc = M.slider({ id: 'dc-c', sym: 'c', min: -8, max: 8, step: 1, value: c, color: '--C', onInput: (v) => ((c = v), draw(true)) });

    el.append(
      h('p', { class: 'lead' }, '근의 공식에서 √ 안에 들어가는 b² − 4ac 를 D라고 부르자. 슬라이더로 포물선을 바꾸면서 D의 부호와 x축과 만나는 점의 개수를 비교해 봐.'),
      h('div', { class: 'split' }, h('div', null, h('figure', { class: 'fig' }, P.svg), h('figure', { class: 'fig', style: { maxWidth: '420px' } }, meter)), h('div', { class: 'controls' }, mission, sa, sb, sc, read))
    );
    draw(false);
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formulaWrap = h(
      'div',
      null,
      h('div', { class: 'formula big-formula', html: '<span data-sym="D"><i>D</i></span> = <span data-sym="disc"><i>b</i><sup>2</sup> − 4<i>ac</i></span>' }),
      h('div', { class: 'dc-chips' }, h('span', { 'data-sym': 'pos' }, 'D > 0'), h('span', { 'data-sym': 'zero' }, 'D = 0'), h('span', { 'data-sym': 'neg' }, 'D < 0'))
    );
    const P = grid({ xmin: -2, xmax: 4, ymin: -5, ymax: 5, W: 300, H: 260 });
    const curves = [
      ['pos', (x) => x * x - 2 * x - 3, [-1, 3]],
      ['zero', (x) => x * x - 2 * x + 1, [1]],
      ['neg', (x) => x * x - 2 * x + 3, []],
    ];
    curves.forEach(([k, f, rs]) => {
      P.svg.append(s('path', { class: 'curve hl dc-' + k, d: P.fnPath(f), 'data-sym': k + ' D disc' }));
      rs.forEach((r) => P.svg.append(s('circle', { cx: P.X(r), cy: P.Y(0), r: 7, class: 'dc-rootdot hl ' + k, 'data-sym': k })));
    });
    P.svg.append(
      s('text', { x: P.X(1), y: P.Y(2.4), class: 'dc-lbl b', 'text-anchor': 'middle', 'data-sym': 'neg' }, 'D < 0'),
      s('text', { x: P.X(3.2), y: P.Y(-1), class: 'dc-lbl a', 'data-sym': 'pos' }, 'D > 0'),
      s('text', { x: P.X(1.3), y: P.Y(-0.9), class: 'dc-lbl c', 'data-sym': 'zero' }, 'D = 0')
    );
    const note = h('p', { class: 'sym-note' }, '공식이나 아래 칸을 눌러 봐. 예시는 x² − 2x + c 에서 c만 바꾼 세 포물선이야.');
    M.linkSymbols(
      formulaWrap,
      P.svg,
      {
        D: '<b class="c">D</b>는 판별식(判別式), “가려내는 식”이라는 뜻이야. 영어 Discriminant의 첫 글자.',
        disc: '<b class="c">b² − 4ac</b> = 근의 공식 x = (−b ± √(b² − 4ac)) / 2a 에서 <b>√ 안에 있는 수</b>. 이 부분이 두 근 사이를 벌려 놓아.',
        pos: '<b class="a">D > 0</b>: √D가 양수 → +√D와 −√D가 달라서 근 2개. 예시 x² − 2x − 3: D = 4 + 12 = 16.',
        zero: '<b class="c">D = 0</b>: ±√0 = 0 → 두 근이 겹쳐서 중근 1개. 꼭짓점이 x축에 닿아. 예시 x² − 2x + 1: D = 4 − 4 = 0.',
        neg: '<b class="b">D < 0</b>: 음수의 제곱근은 실수가 아님 → 실근 0개. 그래프가 x축 위에 떠 있어. 예시 x² − 2x + 3: D = 4 − 12 = −8.',
      },
      note
    );

    const guess = ctx.saved('guess');
    el.append(
      h('div', { class: 'split' }, h('div', null, formulaWrap, note), h('figure', { class: 'fig' }, P.svg)),
      h('h3', null, '근의 공식 속에 숨어 있던 D'),
      h('div', { class: 'formula', html: `<i>x</i> = ${frac('−<i>b</i> ± √<b class="c"><i>D</i></b>', '2<i>a</i>')}` }),
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          { class: 'vt dc-tbl' },
          h('tr', null, h('th', null, 'D'), h('th', null, '±√D'), h('th', null, '실근'), h('th', null, '그래프와 x축')),
          h('tr', null, h('td', null, 'D > 0'), h('td', null, '서로 다른 두 값'), h('td', null, '2개'), h('td', null, '두 점에서 만남')),
          h('tr', null, h('td', null, 'D = 0'), h('td', null, '+0 = −0'), h('td', null, '1개 (중근)'), h('td', null, '한 점에서 접함')),
          h('tr', null, h('td', null, 'D < 0'), h('td', null, '실수 아님'), h('td', null, '0개'), h('td', null, '만나지 않음'))
        )
      ),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'c' }, 'b² − 4ac'), '는 근의 공식의 √ 안에 있는 수야. 이 수의 ', h('b', null, '부호'), '만 보면, 근을 다 구하지 않고도 실근이 몇 개인지(그래프가 x축과 몇 번 만나는지) 알 수 있어.'),
      guess != null
        ? h(
            'p',
            { class: 'callback' },
            (guess === 2 ? '궁금증 단계에서 “닿지 않는다”를 골랐지? 정답! ' : '궁금증 단계의 공 문제 답은 “닿지 않는다”야. ') +
              '−x² + 4x = 5 → x² − 4x + 5 = 0 → D = 16 − 20 = −4 < 0. 공은 최고 4 m까지만 올라가.'
          )
        : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: D < 0일 때의 근은 복소수(L7-02)로 구할 수 있어. 그리고 근을 구하지 않고 두 근의 합과 곱을 아는 방법, 근과 계수의 관계(L7-04)!')
    );
  }

  M.concepts['L7-03'] = {
    prereq: ['L6-03', 'L6-04'],
    steps: {
      hook: { goal: '방정식을 풀기 전에 “답이 있는지”부터 알 수 있을까? 짐작해 봐.', render: hook },
      concrete: { goal: '선반을 직접 올리고 내리며 공이 몇 번 닿는지 세어 봐.', render: concrete },
      pictorial: { goal: 'D의 부호와 x축과 만나는 점의 개수를 연결하고, 세 경우를 모두 만들면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '근의 공식 속 √ 안의 수가 왜 근의 개수를 정하는지 기호로 정리하자.', render: abstract },
    },
    teach: {
      prompt: '친구가 “b² − 4ac 하나만 계산하면 근이 몇 개인지 안다고? 어떻게?”라고 물어. 왜 그런지 근의 공식과 그래프로 설명해 줘.',
      starter: '근의 공식에서 √ 안에 있는 게…',
      keyIdeas: [
        '근의 공식의 √ 안에 있는 b² − 4ac(D)가 근이 몇 개인지를 결정한다',
        'D > 0이면 +√D와 −√D가 달라 근 2개, D = 0이면 둘 다 0이라 중근 1개, D < 0이면 음수의 제곱근이라 실근이 없다',
        '근은 그래프가 x축과 만나는 점이므로 D의 부호는 포물선이 x축과 만나는 횟수(2, 1, 0번)와 같다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'x² − 5x + 3 = 0 의 판별식 D의 값은?', answer: 13, hint: 'a = 1, b = −5, c = 3', why: 'D = (−5)² − 4·1·3 = 25 − 12 = 13' },
      { id: 'p2', badge: 'calc', type: 'choice', q: '2x² + 3x + 2 = 0 의 실근은 몇 개?', options: ['2개', '1개 (중근)', '0개'], answer: 2, hint: 'D = b² − 4ac 의 부호만 봐.', why: 'D = 9 − 16 = −7 < 0 → 실근 없음' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'x² + kx + 16 = 0 이 중근을 가질 때, 양수 k는?', answer: 8, hint: '중근 ⇔ D = 0', why: 'D = k² − 64 = 0 → k = ±8, 양수는 8. (x + 4)² = 0 이 돼' },
      { id: 'p4', badge: 'calc', type: 'num', q: 'x² − 4x + k = 0 이 서로 다른 두 실근을 가질 때, 가장 큰 정수 k는?', answer: 3, hint: 'D > 0 이어야 해.', why: 'D = 16 − 4k > 0 → k < 4 → 가장 큰 정수는 3' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '공을 차올리면 t초 뒤 높이가 h = −5t² + 20t (m)야. 공이 높이 20 m 에 닿는 순간은 몇 번일까?', options: ['2번', '1번', '0번'], answer: 1, hint: '−5t² + 20t = 20 을 정리해서 D를 봐.', why: 't² − 4t + 4 = 0 → D = 16 − 16 = 0 → 딱 한 번(t = 2초, 꼭대기)' },
      { id: 'p6', badge: 'apply', type: 'num', q: '롤러코스터 레일이 y = x² 모양이야. 직선 경사로 y = 2x + k 가 레일에 딱 한 점에서 스치듯 닿게(접하게) 하려면 k는?', answer: -1, hint: 'x² = 2x + k 가 중근을 가져야 해.', why: 'x² − 2x − k = 0 → D = 4 + 4k = 0 → k = −1' },
      { id: 'p7', badge: 'apply', type: 'num', q: '둘레가 20 m인 직사각형 울타리로 만들 수 있는 넓이 중 가장 큰 값은 몇 m²일까?', answer: 25, unit: 'm²', hint: '가로를 x라 하면 세로는 10 − x. 넓이 S가 되려면 x(10 − x) = S 의 실근이 있어야 해.', why: 'x² − 10x + S = 0 → D = 100 − 4S ≥ 0 → S ≤ 25. 가로·세로 5 m인 정사각형일 때 25 m²' },
    ],
  };
})();
