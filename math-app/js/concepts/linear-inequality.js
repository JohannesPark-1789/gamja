/* Lv5-6 일차부등식 ax + b > c */
(function () {
  const { h, s } = M;

  const CSS = `
.ineq-beam { stroke: var(--ink); stroke-width: 4; stroke-linecap: round; }
.ineq-post { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 3; stroke-linejoin: round; }
.ineq-string { stroke: var(--muted); stroke-width: 1.5; }
.ineq-pan { fill: var(--paper); stroke: var(--ink); stroke-width: 2.5; }
.ineq-box { fill: var(--fill-a); stroke: var(--A); stroke-width: 2.5; }
.ineq-wt { fill: var(--fill-b); stroke: var(--B); stroke-width: 2; }
.ineq-wt.c { fill: var(--fill-c); stroke: var(--C); }
.ineq-boxlbl { font: italic 600 17px var(--font-math); fill: var(--A); text-anchor: middle; }
.ineq-cap { font-size: 14px; font-weight: 700; text-anchor: middle; }
.ineq-ground { stroke: var(--muted); stroke-width: 2; }
.ineq-axis { stroke: var(--ink); stroke-width: 2; }
.ineq-tick { stroke: var(--ink); stroke-width: 1.5; }
.ineq-num { font-size: 13px; fill: var(--muted); text-anchor: middle; }
.ineq-num.zero { fill: var(--ink); font-weight: 700; }
.ineq-ray { stroke: var(--C); stroke-width: 9; stroke-linecap: round; opacity: .75; }
.ineq-ray.bad { stroke: var(--B); }
.ineq-end { stroke: var(--C); stroke-width: 3; fill: var(--card); }
.ineq-end.fill { fill: var(--C); }
.ineq-try { stroke: var(--card); stroke-width: 2; }
.ineq-try.ok { fill: var(--C); } .ineq-try.no { fill: var(--B); }
.ineq-test { fill: var(--hi); stroke: var(--card); stroke-width: 2; }
.ineq-hit { fill: transparent; pointer-events: all; }
.ineq-pt.a { fill: var(--A); } .ineq-pt.b { fill: var(--B); }
.ineq-link { stroke-width: 2; stroke-dasharray: 5 4; }
.ineq-link.a { stroke: var(--A); } .ineq-link.b { stroke: var(--B); }
.ineq-plbl { font: 600 15px var(--font-math); text-anchor: middle; }
.ineq-plbl.a { fill: var(--A); } .ineq-plbl.b { fill: var(--B); }
.ineq-side { font-size: 13px; fill: var(--muted); }
.ineq-sign { font: 700 28px var(--font-math); text-anchor: middle; fill: var(--hi); }
.ineq-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.ineq-btns .btn { min-width: 0; }
.ineq-btns .btn.on { background: var(--hi-soft); border-color: var(--hi); }
.ineq-q { font: 600 24px var(--font-math); text-align: center; padding: 6px; border-radius: 12px; background: var(--paper); }
.ineq-f [data-sym="x"] { color: var(--hi); }
.ineq-f [data-sym="gt"] { color: var(--ink); }
.ineq-rules { display: grid; gap: 8px; }
.ineq-rule { padding: 10px 14px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--paper); }
.ineq-rule.flip { border-color: var(--hi); background: var(--hi-soft); }
.ineq-rule .formula { font-size: 21px; line-height: 1.6; }
.ineq-rule .t { font-size: 14px; color: var(--muted); font-weight: 600; }
.ineq-hook { max-width: 460px; width: 100%; justify-self: center; }
.ineq-item { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.ineq-coin { fill: var(--hi-soft); stroke: var(--sun); stroke-width: 2.5; }
.ineq-big { font-size: 15px; font-weight: 700; text-anchor: middle; }
`;
  if (!document.getElementById('ineq-style')) document.head.append(h('style', { id: 'ineq-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const setHTML = (el, html) => {
    el.innerHTML = html;
    M.keepMath(el);
  };
  const sign = (d) => (Math.abs(d) < 1e-9 ? '=' : d < 0 ? '<' : '>');
  const SIGN_HTML = { '<': '&lt;', '>': '&gt;', '=': '=', '≤': '≤', '≥': '≥' };

  /** 수직선: min..max, 픽셀 폭 W, 높이 y 위치 */
  function numberLine(g, { min, max, W, y, pad = 24, every = 1 }) {
    const X = (v) => pad + ((v - min) / (max - min)) * (W - 2 * pad);
    const kids = [s('line', { x1: pad - 12, x2: W - pad + 12, y1: y, y2: y, class: 'ineq-axis' })];
    for (let v = min; v <= max; v++) {
      kids.push(s('line', { x1: X(v), x2: X(v), y1: y - 6, y2: y + 6, class: 'ineq-tick' }));
      if ((v - min) % every === 0 || v === 0) kids.push(s('text', { x: X(v), y: y + 24, class: 'ineq-num' + (v === 0 ? ' zero' : '') }, M.fmt(v)));
    }
    put(g, kids);
    return X;
  }

  /** 저울 그리기. left: {a 상자 수, b 추 수}, right: c 추 수, tilt(도, +면 왼쪽이 내려감) */
  function drawBalance(g, { a, b, c, tilt, syms }) {
    const P = [200, 92];
    const L = 128;
    const r = (-tilt * Math.PI) / 180;
    const LE = [P[0] - L * Math.cos(r), P[1] - L * Math.sin(r)];
    const RE = [P[0] + L * Math.cos(r), P[1] + L * Math.sin(r)];
    const D = 58;
    const sym = (k) => (syms ? { 'data-sym': k } : {});
    const pan = (E) => [
      s('line', { x1: E[0], y1: E[1], x2: E[0] - 52, y2: E[1] + D, class: 'ineq-string' }),
      s('line', { x1: E[0], y1: E[1], x2: E[0] + 52, y2: E[1] + D, class: 'ineq-string' }),
      s('path', { d: `M${E[0] - 62} ${E[1] + D} h124 q-8 12 -20 12 h-84 q-12 0 -20 -12 z`, class: 'ineq-pan' }),
    ];
    const kids = [
      s('line', { x1: 40, x2: 360, y1: 236, y2: 236, class: 'ineq-ground' }),
      s('polygon', { points: `${P[0]},${P[1]} ${P[0] - 30},236 ${P[0] + 30},236`, class: 'ineq-post', ...sym('gt') }),
      s('line', { x1: LE[0], y1: LE[1], x2: RE[0], y2: RE[1], class: 'ineq-beam' }),
      pan(LE),
      pan(RE),
    ];
    // 왼쪽 접시: 상자 a개 + 추 b개
    const baseL = LE[1] + D;
    const left = [];
    const bw = 28;
    let x = LE[0] - 58;
    for (let i = 0; i < a; i++) {
      left.push(
        s('g', sym('x a'), s('rect', { x, y: baseL - bw, width: bw, height: bw, rx: 4, class: 'ineq-box' }), s('text', { x: x + bw / 2, y: baseL - 8, class: 'ineq-boxlbl' }, 'x'))
      );
      x += bw + 3;
    }
    const wts = [];
    for (let i = 0; i < b; i++) {
      const col = i % 3,
        row = Math.floor(i / 3);
      wts.push(s('rect', { x: x + 2 + col * 14, y: baseL - 13 - row * 14, width: 12, height: 12, rx: 3, class: 'ineq-wt' }));
    }
    left.push(s('g', sym('b'), wts));
    // 오른쪽 접시: 추 c개 (6개씩 줄)
    const baseR = RE[1] + D;
    const rw = [];
    for (let i = 0; i < c; i++) {
      const col = i % 7,
        row = Math.floor(i / 7);
      rw.push(s('rect', { x: RE[0] - 50 + col * 14.5, y: baseR - 13 - row * 14, width: 12, height: 12, rx: 3, class: 'ineq-wt c' }));
    }
    kids.push(left, s('g', sym('c'), rw));
    put(g, kids);
    return { LE, RE };
  }
  const tiltOf = (diff) => M.clamp(diff * 2.2, -13, 13);

  /* ① 궁금증 */
  function hook(el, ctx) {
    const svg = s(
      'svg',
      { viewBox: '0 0 420 170', class: 'ineq-hook', role: 'img', 'aria-label': '용돈 2만 원, 떡볶이 4천 원, 음료수 한 개 2천 원' },
      s('circle', { cx: 60, cy: 70, r: 42, class: 'ineq-coin' }),
      s('text', { x: 60, y: 66, class: 'ineq-big' }, '용돈'),
      s('text', { x: 60, y: 88, class: 'ineq-big' }, '20000원'),
      s('rect', { x: 140, y: 34, width: 100, height: 72, rx: 12, class: 'ineq-item' }),
      s('text', { x: 190, y: 66, class: 'ineq-big' }, '떡볶이'),
      s('text', { x: 190, y: 88, class: 'ineq-big b' }, '4000원'),
      ...[0, 1, 2].map((i) => s('rect', { x: 270 + i * 44, y: 44, width: 34, height: 56, rx: 8, class: 'ineq-box' })),
      s('text', { x: 336, y: 128, class: 'ineq-big a' }, '음료수 1개 2000원 × x개'),
      s('text', { x: 210, y: 160, class: 'ineq-big' }, '다 합쳐서 20000원을 넘으면 안 돼!')
    );
    el.append(
      h('p', { class: 'lead' }, '용돈 20000원으로 친구들과 분식집에 갔어. 떡볶이 하나(4000원)를 사고, 남은 돈으로 2000원짜리 음료수를 x개 사려고 해.'),
      h('figure', { class: 'fig ineq-hook' }, svg),
      h('p', null, '돈이 모자라지 않으려면 x는 얼마여야 할까? 식으로 쓰면 2000x + 4000 ≤ 20000. 방정식이랑 비슷한데 등호(=) 대신 ≤ 가 들어 있어.')
    );
    M.predict(el, ctx, 'guess', '2000x + 4000 ≤ 20000 을 만족하는 x는?', ['x = 8 하나뿐', '0, 1, 2, …, 8 전부', '8 이상이면 다']);
  }

  /* ② 만지기: 기울어진 저울 */
  function concrete(el, ctx) {
    const A = 2,
      B = 3,
      C = 11; // 2x + 3 ? 11
    let x = 1;
    const tried = new Map();
    const svg = s('svg', { viewBox: '0 0 400 250', role: 'img', 'aria-label': '왼쪽에 x 상자 2개와 추 3개, 오른쪽에 추 11개가 있는 저울' });
    const g = s('g');
    svg.append(g);

    const lineSvg = s('svg', { viewBox: '0 0 400 96', role: 'img', 'aria-label': 'x 값을 고르는 수직선' });
    const axis = s('g'),
      shade = s('g'),
      dots = s('g');
    const hit = s('rect', { x: 0, y: 20, width: 400, height: 70, class: 'ineq-hit' });
    const handle = s('circle', { r: 16, cy: 46, class: 'handle a' });
    lineSvg.append(axis, shade, hit, dots, handle);
    const X = numberLine(axis, { min: 0, max: 8, W: 400, y: 46 });
    const toV = (px) => M.clamp(Math.round(((px - 24) / 352) * 8 * 2) / 2, 0, 8);

    const readout = h('p', { class: 'readout' });
    const revealBtn = h('button', { class: 'btn primary', type: 'button', disabled: true }, '해를 수직선에 칠하기');
    const q = h('div', { class: 'checkpoint', style: { display: 'none' } });
    let revealed = false;

    function draw() {
      const L = A * x + B;
      const d = L - C;
      drawBalance(g, { a: A, b: B, c: C, tilt: tiltOf(d) });
      g.append(
        s('text', { x: 80, y: 24, class: 'ineq-cap a' }, `왼쪽 2x + 3 = ${M.fmt(L)}`),
        s('text', { x: 320, y: 24, class: 'ineq-cap c' }, '오른쪽 11')
      );
      M.attr(handle, { cx: X(x) });
      const say = d < 0 ? '왼쪽이 <b>가벼워</b> → 2x + 3 &lt; 11 <b class="c">참</b>' : d === 0 ? '<b>수평</b> → 2x + 3 = 11. “작다”는 아니야' : '왼쪽이 <b>무거워</b> → 2x + 3 &gt; 11. “작다”는 <b class="b">거짓</b>';
      setHTML(readout, `x = <b class="a">${M.fmt(x)}</b>이면 왼쪽은 2 × ${M.fmt(x)} + 3 = <b>${M.fmt(L)}</b>.<br>${say}`);
      tried.set(x, d < 0);
      put(
        dots,
        [...tried].map(([v, good]) => s('circle', { cx: X(v), cy: 46, r: 7, class: 'ineq-try ' + (good ? 'ok' : 'no') }))
      );
      const vals = [...tried.keys()];
      if (!revealed && vals.length >= 4 && vals.some((v) => v < 4) && vals.some((v) => v > 4)) revealBtn.disabled = false;
    }
    function drawShade() {
      put(shade, s('line', { x1: X(0) - 10, x2: X(4), y1: 46, y2: 46, class: 'ineq-ray' }), s('circle', { cx: X(4), cy: 46, r: 9, class: 'ineq-end' }));
    }
    M.draggable(handle, lineSvg, { onMove: (p) => ((x = toV(p.x)), draw()) });
    hit.addEventListener('pointerdown', (e) => {
      x = toV(M.svgPoint(lineSvg, e).x);
      draw();
    });
    revealBtn.addEventListener('click', () => {
      revealed = true;
      revealBtn.disabled = true;
      drawShade();
      q.style.display = '';
      M.polish(q);
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '초록 띠가 2x + 3 < 11 의 해야. 그런데 경계 x = 4에는 속이 빈 동그라미(○)를 그렸어. 왜일까?'),
      h(
        'div',
        { class: 'options' },
        ['x = 4이면 저울이 수평이라 “작다”가 아니니까', 'x = 4는 너무 커서', '그냥 모양이 예뻐서'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                setHTML(
                  ans,
                  i === 0
                    ? '맞아! x = 4이면 2x + 3 = 11, 딱 같아. “&lt;”는 같은 건 빼니까 ○(미포함). 만약 문제가 2x + 3 ≤ 11 이었다면 4도 들어가서 ●(포함)로 칠해.'
                    : 'x = 4를 저울에 올려 봐. 왼쪽과 오른쪽이 어떻게 돼?'
                );
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '왼쪽 접시엔 무게 x인 상자 2개와 1g 추 3개, 오른쪽엔 추 11개. 수직선의 파란 점을 끌어서 상자 무게 x를 바꿔 봐. 왼쪽이 가벼워지는 x를 모두 찾는 게 목표야.'),
      h(
        'div',
        { class: 'split' },
        h('figure', { class: 'fig' }, svg, lineSvg),
        h('div', { class: 'controls' }, readout, h('p', { class: 'muted small' }, '시험해 본 x는 수직선에 점으로 남아. 초록 = 왼쪽이 가벼움(참), 주황 = 아님(거짓). 4번 넘게, 4보다 작은 값과 큰 값을 둘 다 넣어 보면 버튼이 켜져.'), revealBtn)
      ),
      q
    );
    draw();
  }

  /* ③ 보기: 거울 수직선 + 해 칠하기 미션 */
  function pictorial(el, ctx) {
    /* (가) 음수를 곱하면 순서가 뒤집힌다 */
    let k = 2;
    const mir = s('svg', { viewBox: '0 0 420 200', role: 'img', 'aria-label': '2와 5에 k를 곱한 결과를 보여 주는 두 수직선' });
    const topAxis = s('g'),
      botAxis = s('g'),
      links = s('g');
    mir.append(topAxis, botAxis, links);
    const XT = numberLine(topAxis, { min: -15, max: 15, W: 420, y: 52, every: 5 });
    numberLine(botAxis, { min: -15, max: 15, W: 420, y: 150, every: 5 });
    const mirRead = h('p', { class: 'readout' });
    function drawMirror() {
      const a = 2 * k,
        b = 5 * k;
      put(
        links,
        s('text', { x: 6, y: 20, class: 'ineq-side' }, '처음'),
        s('text', { x: 6, y: 118, class: 'ineq-side' }, `× (${M.fmt(k)}) 한 뒤`),
        s('line', { x1: XT(2), y1: 52, x2: XT(a), y2: 150, class: 'ineq-link a' }),
        s('line', { x1: XT(5), y1: 52, x2: XT(b), y2: 150, class: 'ineq-link b' }),
        s('circle', { cx: XT(2), cy: 52, r: 8, class: 'ineq-pt a' }),
        s('circle', { cx: XT(5), cy: 52, r: 8, class: 'ineq-pt b' }),
        s('text', { x: XT(2), y: 36, class: 'ineq-plbl a' }, '2'),
        s('text', { x: XT(5), y: 36, class: 'ineq-plbl b' }, '5'),
        s('circle', { cx: XT(a), cy: 150, r: 8, class: 'ineq-pt a' }),
        s('circle', { cx: XT(b), cy: 150, r: 8, class: 'ineq-pt b' }),
        s('text', { x: XT(a) + (k < 0 ? 10 : k > 0 ? -10 : -10), y: 134, class: 'ineq-plbl a' }, M.fmt(a)),
        s('text', { x: XT(b) + (k < 0 ? -10 : k > 0 ? 10 : 10), y: 134, class: 'ineq-plbl b' }, M.fmt(b))
      );
      const sg = sign(a - b);
      setHTML(
        mirRead,
        `<span class="nw">2 &lt; 5</span> 에 양쪽 모두 <b>${M.fmt(k)}</b>을 곱하면 → <span class="nw"><b class="a">${M.fmt(a)}</b> <b>${SIGN_HTML[sg]}</b> <b class="b">${M.fmt(b)}</b></span><br>` +
          (k > 0 ? '양수를 곱하면 순서 그대로. 파란 점이 여전히 왼쪽.' : k < 0 ? '<b>음수를 곱하면 0을 중심으로 거울처럼 뒤집혀.</b> 파란 점이 오른쪽으로 가서 부등호가 <b>반대</b>가 돼!' : '0을 곱하면 둘 다 0. 같아져 버려.')
      );
    }
    const ks = M.slider({ id: 'ineq-k', sym: 'k', label: '곱할 수', min: -3, max: 3, step: 1, value: k, color: '--hi', onInput: (v) => ((k = v), drawMirror()) });

    /* (나) 해 칠하기 미션 */
    const puzzles = [
      { q: '2x − 1 > 5', v: 3, dir: 'R', inc: false, f: (x) => 2 * x - 1, sub: (t) => `2 × (${M.fmt(t)}) − 1`, rel: '>', rhs: 5, sol: '2x > 6 → x > 3 (양수 2로 나눔: 방향 그대로)' },
      { q: '−3x + 2 ≥ 11', v: -3, dir: 'L', inc: true, f: (x) => -3 * x + 2, sub: (t) => `−3 × (${M.fmt(t)}) + 2`, rel: '≥', rhs: 11, sol: '−3x ≥ 9 → x ≤ −3 (음수 −3으로 나눔: 방향 뒤집힘!)' },
    ];
    let pi = 0;
    let done = !!ctx.rec.badges.draw;
    if (done) pi = 1;
    let v = 0,
      dir = 'R',
      inc = false,
      test = null;
    const sv = s('svg', { viewBox: '0 0 420 110', role: 'img', 'aria-label': '해를 칠하는 수직선' });
    const ax = s('g'),
      sh = s('g'),
      tg = s('g');
    const hitB = s('rect', { x: 0, y: 10, width: 420, height: 90, class: 'ineq-hit' });
    const hb = s('circle', { r: 16, cy: 50, class: 'handle b' });
    sv.append(ax, sh, hitB, tg, hb);
    const XB = numberLine(ax, { min: -8, max: 8, W: 420, y: 50, every: 2 });
    const pxToV = (px) => M.clamp(Math.round(((px - 24) / 372) * 16 - 8), -8, 8);
    const qBox = h('div', { class: 'ineq-q' });
    const cur = h('p', { class: 'readout' });
    const testRead = h('p', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const dirBtn = h('button', { class: 'btn', type: 'button' });
    const incBtn = h('button', { class: 'btn', type: 'button' });
    const checkBtn = h('button', { class: 'btn primary', type: 'button' }, '이렇게 칠했어!');
    const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
    const solved = h('ol', { class: 'eq-steps' });

    function drawLine() {
      const xEnd = dir === 'R' ? 420 : 0;
      put(
        sh,
        s('line', { x1: XB(v), x2: xEnd, y1: 50, y2: 50, class: 'ineq-ray' }),
        s('circle', { cx: XB(v), cy: 50, r: 9, class: 'ineq-end' + (inc ? ' fill' : '') })
      );
      M.attr(hb, { cx: XB(v) });
      put(tg, test == null ? '' : [s('circle', { cx: XB(test), cy: 82, r: 7, class: 'ineq-test' }), s('text', { x: XB(test), y: 104, class: 'ineq-num' }, '검사')]);
      dirBtn.textContent = dir === 'R' ? '방향: 오른쪽 ▶' : '◀ 방향: 왼쪽';
      incBtn.textContent = inc ? '끝점: ● 포함' : '끝점: ○ 미포함';
      const rel = dir === 'R' ? (inc ? '≥' : '>') : inc ? '≤' : '<';
      setHTML(cur, `지금 칠한 해: <b class="nw">x ${SIGN_HTML[rel]} ${M.fmt(v)}</b>`);
      const P = puzzles[pi];
      const T = test == null ? v : test;
      const val = P.f(T);
      const truth = P.rel === '>' ? val > P.rhs : val >= P.rhs;
      setHTML(
        testRead,
        `${test == null ? '경계' : '검사 점'} x = <b>${M.fmt(T)}</b>을 넣어 보면: <span class="nw">${P.sub(T)} = <b>${M.fmt(val)}</b></span> → <span class="nw">${M.fmt(val)} ${SIGN_HTML[P.rel]} ${P.rhs}</span> 는 <b class="${truth ? 'c' : 'b'}">${truth ? '참' : '거짓'}</b>`
      );
    }
    function drawMission() {
      const P = puzzles[pi];
      qBox.textContent = P.q;
      mission.innerHTML = done
        ? '<b>미션 완료!</b> 두 부등식의 해를 모두 정확히 칠했어. 두 번째에서 방향이 뒤집힌 이유, 위 거울 그림과 연결되지?'
        : `<b>미션 ${pi + 1}/2</b> 아래 부등식의 해를 수직선에 칠해 봐. 주황 점(경계)을 끌고, 방향과 ●/○를 정해. 수직선 아무 데나 누르면 그 수를 넣어 검사해 줘.`;
    }
    M.draggable(hb, sv, { onMove: (p) => ((v = pxToV(p.x)), (test = null), drawLine()) });
    hitB.addEventListener('pointerdown', (e) => {
      test = pxToV(M.svgPoint(sv, e).x);
      drawLine();
    });
    dirBtn.addEventListener('click', () => ((dir = dir === 'R' ? 'L' : 'R'), drawLine()));
    incBtn.addEventListener('click', () => ((inc = !inc), drawLine()));
    checkBtn.addEventListener('click', () => {
      const P = puzzles[pi];
      const ok = v === P.v && dir === P.dir && inc === P.inc;
      if (!ok) {
        fb.className = 'feedback no';
        const hint = v !== P.v ? '경계의 위치를 다시 봐. 부등호를 = 로 바꿔 풀면 경계가 나와.' : dir !== P.dir ? '경계는 맞았어! 방향이 반대야. 검사 점으로 한쪽 수를 넣어 봐.' : '거의 다 왔어. 경계의 수 자체가 해에 들어가는지(같아도 되는지) 봐.';
        setHTML(fb, hint);
        return;
      }
      solved.append(h('li', { class: 'now' }, h('span', { class: 'nw' }, P.q), h('span', { class: 'why' }, P.sol)));
      fb.className = 'feedback ok';
      if (pi === 0) {
        setHTML(fb, '정답! 이제 두 번째. 이번엔 x 앞에 음수가 붙어 있어. 조심!');
        pi = 1;
        v = 0;
        dir = 'R';
        inc = false;
        test = null;
      } else {
        setHTML(fb, '완벽해! −3으로 나누는 순간 ≥ 가 ≤ 로 뒤집혔지.');
        if (!done) {
          done = true;
          ctx.award('draw');
        }
      }
      drawMission();
      drawLine();
      M.polish(el);
    });

    el.append(
      h('h3', null, '(가) 곱하기 거울'),
      h('p', { class: 'lead' }, '2 < 5 야. 양쪽에 같은 수 k를 곱해 봐. k가 음수가 되는 순간 무슨 일이 생기는지 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, mir), h('div', { class: 'controls' }, ks, mirRead)),
      h('h3', null, '(나) 해를 칠하기'),
      h('div', { class: 'split' }, h('div', { class: 'controls' }, mission, qBox, h('figure', { class: 'fig' }, sv), h('div', { class: 'ineq-btns' }, dirBtn, incBtn, checkBtn), fb), h('div', { class: 'controls' }, cur, testRead, solved))
    );
    drawMirror();
    drawMission();
    drawLine();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula ineq-f',
      html: '<span data-sym="a"><i>a</i></span><span data-sym="x"><i>x</i></span> + <span data-sym="b"><i>b</i></span> <span data-sym="gt">&gt;</span> <span data-sym="c"><i>c</i></span>',
    });
    const fig = s('svg', { viewBox: '0 0 400 250', class: 'linkfig', role: 'img', 'aria-label': 'ax + b > c 를 나타낸 저울' });
    const g = s('g');
    fig.append(g);
    drawBalance(g, { a: 2, b: 3, c: 6, tilt: 9, syms: true });
    const note = h('p', { class: 'sym-note' }, '식의 기호를 눌러 봐. 저울에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">a</b>: 상자(<i>x</i>)가 몇 개 올라가 있는지. 이 수가 <b>음수</b>면 나눌 때 부등호가 뒤집혀.',
        x: '<b>x</b>: 무게를 모르는 상자. 저울을 “무겁게” 만드는 x를 <b>전부</b> 찾는 게 부등식 풀기야.',
        b: '<b class="b">b</b>: 상자 옆 추. 양쪽에서 똑같이 빼도 저울의 기울기는 안 변해.',
        gt: '<b>&gt;</b>: 저울이 왼쪽으로 기울었다는 뜻. 등식(=)은 수평, 부등식은 기울기를 말해.',
        c: '<b class="c">c</b>: 오른쪽 접시의 무게.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “0, 1, 2, …, 8 전부”라고 예측했지? 정답! 2000x ≤ 16000 → x ≤ 8. 방정식은 답이 하나지만, 부등식은 답이 “범위”야.'
          : '궁금증 단계의 답: 2000x + 4000 ≤ 20000 → 2000x ≤ 16000 → x ≤ 8. 그래서 음료수는 0개부터 8개까지 <b>전부</b> 가능해. 부등식의 답은 하나가 아니라 “범위”야.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '상자 ', h('b', { class: 'a' }, 'a개'), '와 추 ', h('b', { class: 'b' }, 'b'), '를 합친 쪽이 ', h('b', { class: 'c' }, 'c'), '보다 ', h('b', null, '무겁게 되는 x를 모두'), ' 찾아라.'),
      h('h3', null, '풀이는 방정식과 거의 같아. 딱 하나만 달라'),
      h(
        'div',
        { class: 'ineq-rules' },
        h('div', { class: 'ineq-rule' }, h('span', { class: 't' }, '양변에 같은 수를 더하거나 빼도 그대로'), h('div', { class: 'formula', html: '<i>a</i> &lt; <i>b</i> → <i>a</i> + <i>c</i> &lt; <i>b</i> + <i>c</i>' })),
        h('div', { class: 'ineq-rule' }, h('span', { class: 't' }, '양수를 곱하거나 나눠도 그대로 (c > 0)'), h('div', { class: 'formula', html: '<i>a</i> &lt; <i>b</i> → <i>ac</i> &lt; <i>bc</i>' })),
        h('div', { class: 'ineq-rule flip' }, h('span', { class: 't' }, '음수를 곱하거나 나누면 방향이 뒤집힘 (c < 0)'), h('div', { class: 'formula', html: '<i>a</i> &lt; <i>b</i> → <i>ac</i> <b>&gt;</b> <i>bc</i>' }))
      ),
      h('h3', null, '예: −2x + 3 > 11'),
      h(
        'ol',
        { class: 'eq-steps' },
        h('li', { class: 'now' }, h('span', { class: 'eqline' }, '−2x + 3 > 11'), h('span', { class: 'why' }, '시작')),
        h('li', { class: 'now' }, h('span', { class: 'eqline' }, '−2x > 8'), h('span', { class: 'why' }, '양변에서 3 빼기: 방향 그대로')),
        h('li', { class: 'now' }, h('span', { class: 'eqline' }, 'x < −4'), h('span', { class: 'why' }, '양변을 −2로 나누기: 음수니까 > 가 < 로 뒤집힘!'))
      ),
      h('p', { class: 'muted small' }, '수직선에 그릴 때: <, > 는 ○(경계 미포함), ≤, ≥ 는 ●(경계 포함).'),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 일차함수(L5-07). y = ax + b의 그래프가 어떤 높이보다 위에 있는 x의 범위가 바로 부등식의 해야.')
    );
    pick(null);
  }

  M.concepts['L5-06'] = {
    prereq: ['L4-04', 'L4-05'],
    steps: {
      hook: { goal: '용돈 문제에서 출발. 답이 꼭 하나일까?', render: hook },
      concrete: { goal: '저울에 상자 무게를 바꿔 올리며, “작다”가 되는 x를 모두 모아 봐.', render: concrete },
      pictorial: { goal: '음수를 곱하면 왜 부등호가 뒤집히는지 거울로 보고, 해를 직접 칠해. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! ax + b > c 의 기호 하나하나를 저울과 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “부등식도 방정식처럼 풀면 되는데, 왜 음수로 나눌 때만 부등호를 뒤집어?”라고 물어. 부등식의 해가 무엇인지, 그리고 왜 뒤집히는지 설명해 줘.',
      starter: '부등식의 답은 하나가 아니라…',
      keyIdeas: [
        '부등식의 해는 하나의 수가 아니라 부등식을 참으로 만드는 수 전체(범위)이고, 수직선에 칠해서 나타낸다',
        '양변에 같은 수를 더하거나 빼고, 양수를 곱하거나 나눠도 크기 순서는 그대로다',
        '음수를 곱하면 수직선에서 0을 중심으로 뒤집혀(예: 2 < 5 인데 −2 > −5) 순서가 바뀌므로 부등호 방향도 바뀐다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '3x − 4 < 11 을 만족하는 가장 큰 정수 x는?', answer: 4, hint: '먼저 3x < 15 로 바꿔 봐. 경계가 해에 들어갈까?', why: '3x < 15 → x < 5. 5는 들어가지 않으니 가장 큰 정수는 4' },
      { id: 'p2', badge: 'calc', type: 'choice', q: '−2x + 6 ≥ 0 의 해는?', options: ['x ≥ 3', 'x ≤ 3', 'x ≥ −3', 'x ≤ −3'], answer: 1, hint: '−2로 나눌 때를 조심해.', why: '−2x ≥ −6 → 양변을 −2로 나누면 방향이 뒤집혀 x ≤ 3' },
      { id: 'p3', badge: 'calc', type: 'num', q: '5 − x > 2x − 7 을 만족하는 자연수 x는 모두 몇 개?', answer: 3, unit: '개', hint: 'x는 한쪽으로, 수는 다른 쪽으로 모아.', why: '12 > 3x → x < 4. 자연수는 1, 2, 3 → 3개' },
      { id: 'p4', badge: 'calc', type: 'choice', q: 'a < b 일 때 <b>항상</b> 옳은 것은?', options: ['−3a < −3b', 'a − 5 < b − 5', 'a ÷ (−2) < b ÷ (−2)', '−a < −b'], answer: 1, hint: '음수를 곱하거나 나눈 것은 방향이 뒤집혀.', why: '같은 수를 빼는 건 순서를 바꾸지 않아. 나머지는 모두 음수를 곱하거나 나눠서 방향이 반대(>)가 돼' },
      { id: 'p5', badge: 'apply', type: 'num', q: '놀이공원 입장료가 15000원이고 놀이기구는 한 번에 3000원이야. 50000원으로 놀이기구를 최대 몇 번 탈 수 있을까?', answer: 11, unit: '번', hint: '15000 + 3000x ≤ 50000', why: '3000x ≤ 35000 → x ≤ 11.66… 횟수는 자연수라서 최대 11번' },
      { id: 'p6', badge: 'apply', type: 'num', q: '택배 상자는 10 kg 이하만 보낼 수 있어. 빈 상자가 2 kg이고 책 한 권이 0.5 kg이라면 책을 최대 몇 권 넣을 수 있을까?', answer: 16, unit: '권', hint: '0.5x + 2 ≤ 10', why: '0.5x ≤ 8 → x ≤ 16. 16권이면 딱 10 kg이고 “이하”니까 16권까지 OK' },
      { id: 'p7', badge: 'apply', type: 'choice', q: 'A 요금제는 기본 10000원 + 1GB당 2000원, B 요금제는 기본 20000원 + 1GB당 1000원이야. 데이터를 몇 GB보다 많이 써야 B가 더 싸질까?', options: ['5 GB', '10 GB', '15 GB', '20 GB'], answer: 1, hint: 'A 요금 > B 요금 이 되는 x를 찾아.', why: '10000 + 2000x > 20000 + 1000x → 1000x > 10000 → x > 10. 10 GB보다 많이 쓰면 B가 싸' },
    ],
  };
})();
