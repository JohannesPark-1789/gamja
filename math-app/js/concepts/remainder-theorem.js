/* Lv7-1 나머지정리 f(a) = 나머지 */
(function () {
  const { h, s } = M;

  const CSS = `
.rt-candy { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.rt-candy.rem { fill: var(--fill-b); stroke: var(--B); }
.rt-box { fill: none; stroke: var(--A); stroke-width: 1.5; stroke-dasharray: 5 4; }
.rt-box.rem { stroke: var(--B); }
.rt-nl { stroke: var(--ink); stroke-width: 2.5; }
.rt-tick { stroke: var(--ink); stroke-width: 1.5; }
.rt-num { font-family: var(--font-math); font-size: 15px; fill: var(--muted); }
.rt-num.one { fill: var(--B); font-weight: 700; }
.rt-xlbl { font-family: var(--font-math); font-size: 17px; font-weight: 700; fill: var(--A); }
.rt-gap { stroke: var(--C); stroke-width: 5; stroke-linecap: round; }
.rt-rline { stroke: var(--C); stroke-width: 1.5; stroke-dasharray: 4 5; }
.rt-zero { fill: var(--card); stroke: var(--B); stroke-width: 3; }
.rt-pt { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.rt-lbl { font-family: var(--font-math); font-size: 15px; font-weight: 700; }
.rt-lbl.r { fill: var(--C); } .rt-lbl.d { fill: var(--B); } .rt-lbl.f { fill: var(--A); } .rt-lbl.g { fill: var(--muted); }
.formula [data-sym="f"] { color: var(--A); }
.formula [data-sym="dv"] { color: var(--B); }
.formula [data-sym="rm"] { color: var(--C); }
.rt-zerohit { color: var(--C); font-weight: 700; }
.rt-box-note { display: grid; gap: 8px; padding: 14px 16px; border-radius: 14px; border: 1.5px solid var(--line); background: var(--paper); min-width: 0; }
.rt-box-note > * { min-width: 0; }
.rt-legend { font-size: 14px; color: var(--muted); }
.rt-legend b { font-weight: 700; }
.rt-cp[hidden] { display: none; }
`;
  if (!document.getElementById('rt-style')) document.head.append(h('style', { id: 'rt-style', text: CSS }));

  /* 좌표평면 (가로·세로 눈금 비율이 다를 수 있게) */
  function grid({ xmin, xmax, ymin, ymax, W, H, xEvery = 1, yEvery = 1 }) {
    const sx = W / (xmax - xmin),
      sy = H / (ymax - ymin);
    const X = (x) => (x - xmin) * sx,
      Y = (y) => (ymax - y) * sy;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plane', role: 'img' });
    const g = s('g', { class: 'grid' });
    for (let x = Math.ceil(xmin); x <= xmax; x++) g.append(s('line', { x1: X(x), x2: X(x), y1: 0, y2: H }));
    for (let y = Math.ceil(ymin); y <= ymax; y += yEvery) g.append(s('line', { x1: 0, x2: W, y1: Y(y), y2: Y(y) }));
    const ax = s('g', { class: 'axes' }, s('line', { x1: 0, x2: W, y1: Y(0), y2: Y(0) }), s('line', { x1: X(0), x2: X(0), y1: 0, y2: H }));
    const tk = s('g', { class: 'ticks' });
    for (let x = Math.ceil(xmin / xEvery) * xEvery; x < xmax; x += xEvery)
      if (x !== 0 && x > xmin) tk.append(s('text', { x: X(x), y: Y(0) + 15, 'text-anchor': 'middle' }, M.fmt(x)));
    for (let y = Math.ceil(ymin / yEvery) * yEvery; y < ymax; y += yEvery)
      if (y !== 0 && y > ymin) tk.append(s('text', { x: X(0) - 5, y: Y(y) + 4, 'text-anchor': 'end' }, M.fmt(y)));
    svg.append(g, ax, tk);
    const fnPath = (f) => {
      let d = '';
      for (let x = xmin; x <= xmax + 1e-9; x += 0.04) {
        const y = M.clamp(f(x), ymin - 3, ymax + 3);
        d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1);
      }
      return d;
    };
    return { svg, X, Y, W, H, fnPath };
  }

  /* 다항식 도우미: 계수는 높은 차수부터 */
  const synth = (co, a) => {
    const q = [];
    let acc = 0;
    co.forEach((c) => {
      acc = acc * a + c;
      q.push(acc);
    });
    const r = q.pop();
    return { q, r };
  };
  const evalP = (co, x) => co.reduce((acc, c) => acc * x + c, 0);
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
  const xa = (a) => (a === 0 ? '<i>x</i>' : `(<i>x</i> ${a < 0 ? '+' : '−'} ${Math.abs(a)})`);
  const par = (v) => (v < 0 ? `(${M.fmt(v)})` : M.fmt(v));
  const plusR = (r) => (r < 0 ? ` − ${Math.abs(r)}` : ` + ${r}`);

  /* ① 궁금증 */
  function hook(el, ctx) {
    const candies = [];
    for (let i = 0; i < 17; i++) {
      const g = Math.floor(i / 5);
      const k = i % 5;
      const rem = g >= 3;
      const x = rem ? 268 + (i - 15) * 30 : 40 + g * 78 + (k % 3) * 22;
      const y = rem ? 70 : 52 + Math.floor(k / 3) * 26;
      candies.push(s('circle', { cx: x, cy: y, r: 10, class: 'rt-candy' + (rem ? ' rem' : '') }));
    }
    el.append(
      h('p', { class: 'lead' }, '사탕 17개를 5개씩 봉지에 담으면? 3봉지가 되고 2개가 남지. 초등학교 때 이렇게 썼어: 17 = 5 × 3 + 2'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '460px' } },
        s(
          'svg',
          { viewBox: '0 0 360 120', class: 'illus', role: 'img', 'aria-label': '사탕 17개를 5개씩 세 봉지에 담고 2개가 남은 그림' },
          [0, 1, 2].map((g) => s('rect', { x: 24 + g * 78, y: 34, width: 76, height: 62, rx: 10, class: 'rt-box' })),
          s('rect', { x: 252, y: 50, width: 62, height: 40, rx: 10, class: 'rt-box rem' }),
          candies,
          s('text', { x: 140, y: 116, class: 'rt-lbl f', 'text-anchor': 'middle' }, '5개씩 3봉지'),
          s('text', { x: 283, y: 116, class: 'rt-lbl d', 'text-anchor': 'middle' }, '나머지 2')
        )
      ),
      h('p', null, '고등학교에 가면 수 대신 “식”을 식으로 나눠. 예를 들어 x² + 3x + 1 을 x − 1 로 나누는 거야. 긴 나눗셈을 끝까지 하면 나머지가 나오는데… 그런데 감자가 “나눗셈 안 하고도 나머지를 알 수 있다멍!” 하고 짖고 있어.')
    );
    M.predict(el, ctx, 'guess', 'x² + 3x + 1 을 x − 1 로 나눈 나머지는 얼마일까?', ['1', '3', '5', '긴 나눗셈을 해 봐야 안다']);
  }

  /* ② 만지기: 사탕 묶기 + x 다이얼 돌리기 */
  function concrete(el, ctx) {
    let n = 17,
      d = 5,
      t = 0;
    const svg = s('svg', { viewBox: '0 0 360 222', role: 'img', 'aria-label': '사탕을 d개씩 묶는 그림' });
    const read = h('div', { class: 'readout' });
    const groupBtn = h('button', { class: 'btn primary', type: 'button' }, '묶어 보기');

    const loose = (i) => [24 + (i % 10) * 34, 80 + Math.floor(i / 10) * 34];
    const packed = (i, q) => {
      const g = Math.floor(i / d);
      const k = i % d;
      if (g < q) return [26 + g * 34, 200 - k * 28];
      return [26 + q * 34 + 14, 200 - (i - q * d) * 28];
    };
    function draw() {
      const q = Math.floor(n / d),
        r = n % d;
      const items = [];
      if (t > 0) {
        for (let g = 0; g < q; g++) items.push(s('rect', { x: 26 + g * 34 - 15, y: 200 - (d - 1) * 28 - 15, width: 30, height: (d - 1) * 28 + 30, rx: 9, class: 'rt-box', style: `opacity:${t}` }));
        if (r) items.push(s('rect', { x: 26 + q * 34 - 1, y: 200 - (r - 1) * 28 - 15, width: 30, height: (r - 1) * 28 + 30, rx: 9, class: 'rt-box rem', style: `opacity:${t}` }));
      }
      for (let i = 0; i < n; i++) {
        const A = loose(i),
          B = packed(i, q);
        const rem = t > 0.5 && i >= q * d;
        items.push(s('circle', { cx: A[0] + (B[0] - A[0]) * t, cy: A[1] + (B[1] - A[1]) * t, r: 11, class: 'rt-candy' + (rem ? ' rem' : '') }));
      }
      svg.replaceChildren(...items);
      read.innerHTML =
        t < 1
          ? `사탕 <b>${n}</b>개를 <b class="a">${d}</b>개씩 묶어 보자.`
          : `<span class="formula inline">${n} = <b class="a">${d}</b> × ${q} + <b class="b">${r}</b></span><br>${d}개씩 <b>${q}</b>묶음, 남는 건 <b class="b">${r}</b>개. 나머지는 항상 <b class="a">${d}</b>보다 작아.`;
    }
    groupBtn.addEventListener('click', async () => {
      groupBtn.disabled = true;
      const from = t,
        to = t < 0.5 ? 1 : 0;
      await M.tween(900, (k) => {
        t = from + (to - from) * k;
        draw();
      });
      groupBtn.disabled = false;
      groupBtn.textContent = to === 1 ? '다시 흩기' : '묶어 보기';
    });
    const reset = () => {
      t = 0;
      groupBtn.textContent = '묶어 보기';
      draw();
    };
    const sn = M.slider({ id: 'rt-n', label: '사탕 수', min: 7, max: 29, step: 1, value: n, onInput: (v) => ((n = v), reset()) });
    const sd = M.slider({ id: 'rt-d', label: '몇 개씩', min: 3, max: 6, step: 1, value: d, color: '--A', onInput: (v) => ((d = v), reset()) });

    /* 다이얼: x 값을 끌어서 바꾸기 */
    const DX = (v) => 30 + (v + 4) * 37.5;
    const dial = s('svg', { viewBox: '0 0 360 92', role: 'img', 'aria-label': 'x 값을 고르는 수직선' });
    const knob = s('circle', { r: 17, cy: 44, class: 'handle a' });
    const knobLbl = s('text', { y: 16, class: 'rt-xlbl', 'text-anchor': 'middle' });
    dial.append(s('line', { x1: 20, x2: 340, y1: 44, y2: 44, class: 'rt-nl' }));
    for (let v = -4; v <= 4; v++) dial.append(s('line', { x1: DX(v), x2: DX(v), y1: 38, y2: 50, class: 'rt-tick' }), s('text', { x: DX(v), y: 76, 'text-anchor': 'middle', class: 'rt-num' + (v === 1 ? ' one' : '') }, M.fmt(v)));
    dial.append(knob, knobLbl);
    let xv = 3,
      seen1 = false;
    const dialRead = h('div', { class: 'readout' });
    const check = h('div', { class: 'checkpoint rt-cp', hidden: true });
    function drawDial() {
      M.attr(knob, { cx: DX(xv) });
      M.attr(knobLbl, { x: DX(xv) });
      knobLbl.textContent = 'x = ' + M.fmt(xv);
      const A = xv - 1,
        B = xv + 4,
        P = A * B,
        f = P + 5;
      const zero = A === 0;
      dialRead.innerHTML =
        `<div class="eqline">f(${M.fmt(xv)}) = (${par(xv)} − 1)(${par(xv)} + 4) + 5</div>` +
        `<div class="eqline">= ${zero ? '<b class="rt-zerohit">0</b>' : par(A)} × ${par(B)} + 5 = ${zero ? '<b class="rt-zerohit">0</b>' : M.fmt(P)} + 5 = <b>${M.fmt(f)}</b></div>` +
        (zero
          ? '<p><b class="rt-zerohit">x − 1 = 0</b>이 되는 순간 묶음 부분이 통째로 0! 남는 건 <b class="c">나머지 5</b>뿐이야.</p>'
          : '<p class="muted small">파란 손잡이를 끌어서 x 값을 바꿔 봐. 묶음 부분이 사라지는 x가 있어.</p>');
      if (zero && !seen1) {
        seen1 = true;
        check.hidden = false;
      }
      requestAnimationFrame(() => M.fitFormulas(dialRead));
    }
    M.draggable(knob, dial, {
      onMove: (p) => {
        const v = M.clamp(Math.round(((p.x - 30) / 37.5 - 4) * 2) / 2, -4, 4);
        if (v !== xv) {
          xv = v;
          drawDial();
        }
      },
    });
    const ans = h('p', { class: 'feedback' });
    check.append(
      h('p', null, h('strong', null, '생각해 보기 '), '왜 x = 1 일 때 f(x)가 딱 나머지 5가 됐을까?'),
      h(
        'div',
        { class: 'options' },
        ['x − 1 = 0 이라서 묶음 부분 전체가 0이 되니까', '1이 가장 작은 자연수라서', '그냥 우연이야'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.className = 'feedback ' + (i === 0 ? 'ok' : 'no');
                ans.textContent =
                  i === 0
                    ? '맞아! 0에 무엇을 곱해도 0. 그래서 나누는 식 x − 1 이 0이 되는 x = 1을 넣으면 나머지만 남아.'
                    : '(x − 1)(x + 4) 에 x = 1을 넣으면 첫 괄호가 얼마가 되는지 봐. 0 × (아무 수) = ?';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '① 사탕을 묶어 봐. “전체 = 나누는 수 × 몫 + 나머지” 모양을 기억해 두자.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, sn, sd, h('div', { class: 'row' }, groupBtn), read)),
      h('h3', null, '② 식도 똑같은 모양으로 나눠져'),
      h(
        'div',
        { class: 'rt-box-note' },
        h('p', null, 'x² + 3x + 1 을 x − 1 로 나누면 몫이 x + 4, 나머지가 5야. 사탕처럼 쓰면:'),
        h('div', { class: 'formula', html: '<i>x</i><sup>2</sup> + 3<i>x</i> + 1 = <b class="b">(<i>x</i> − 1)</b>(<i>x</i> + 4) + <b class="c">5</b>' }),
        h('p', { class: 'muted small' }, '확인: (x − 1)(x + 4) = x² + 3x − 4. 여기에 5를 더하면 원래 식이 돼.')
      ),
      h('p', null, '이 식은 x에 어떤 수를 넣어도 성립해. 다이얼을 돌려서 x에 여러 수를 넣어 봐.'),
      h('figure', { class: 'fig', style: { maxWidth: '520px' } }, dial),
      dialRead,
      check
    );
    draw();
    drawDial();
  }

  /* ③ 보기: 그래프에서 나머지 보기 */
  function pictorial(el, ctx) {
    const P = grid({ xmin: -3, xmax: 3, ymin: -12, ymax: 12, W: 360, H: 320, xEvery: 1, yEvery: 4 });
    const ghost = s('path', { class: 'curve ghost' });
    const curve = s('path', { class: 'curve main' });
    const rline = s('line', { class: 'rt-rline' });
    const gap = s('line', { class: 'rt-gap' });
    const zero = s('circle', { r: 6, class: 'rt-zero' });
    const pt = s('circle', { r: 8, class: 'rt-pt' });
    const lbl = s('text', { class: 'rt-lbl r' });
    P.svg.append(ghost, curve, rline, gap, zero, pt, lbl);
    const read = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    let a = 1,
      k = 2;
    const done = { m1: !!ctx.rec.badges.draw, m2: !!ctx.rec.badges.draw };

    function draw() {
      const co = [1, 0, -4, k];
      const { q, r } = synth(co, a);
      const fa = evalP(co, a);
      curve.setAttribute('d', P.fnPath((x) => evalP(co, x)));
      ghost.setAttribute('d', P.fnPath((x) => evalP(co, x) - r));
      M.attr(zero, { cx: P.X(a), cy: P.Y(0) });
      M.attr(pt, { cx: P.X(a), cy: P.Y(fa) });
      M.attr(gap, { x1: P.X(a), x2: P.X(a), y1: P.Y(0), y2: P.Y(fa) });
      M.attr(rline, { x1: P.X(0), x2: P.X(a), y1: P.Y(fa), y2: P.Y(fa) });
      const right = a <= 0;
      M.attr(lbl, { x: P.X(a) + (right ? 14 : -14), y: P.Y(fa / 2) + 5, 'text-anchor': right ? 'start' : 'end' });
      lbl.textContent = 'R = ' + M.fmt(r);
      gap.style.display = r === 0 ? 'none' : '';

      if (a === 2 && r === 0) done.m1 = true;
      if (a === -1 && r === 6) done.m2 = true;
      read.innerHTML =
        `<p class="small muted">나눗셈 결과</p>` +
        `<div class="eqline">${polyHTML(co)} = <b class="b">${xa(a)}</b>(${polyHTML(q)})${r === 0 ? '' : `<b class="c">${plusR(r)}</b>`}</div>` +
        `<p class="small muted">x = ${M.fmt(a)} 을 넣어 보면</p>` +
        `<div class="eqline">f(${M.fmt(a)}) = ${par(a)}<sup>3</sup> − 4·${par(a)} ${k < 0 ? '−' : '+'} ${Math.abs(k)} = <b class="c">${M.fmt(fa)}</b></div>` +
        `<p>나머지 <b class="c">${M.fmt(r)}</b> 와 f(${M.fmt(a)}) = <b class="c">${M.fmt(fa)}</b> 가 똑같지?` +
        (r === 0 ? ` 나머지가 0 → <b class="b">${xa(a)}</b>로 <b>나누어떨어져</b>. 곡선이 x = ${M.fmt(a)}에서 x축을 지나!` : '') +
        '</p>';
      mission.innerHTML =
        `<b>미션</b> 슬라이더로 나누는 식과 k를 바꿔 봐.<br>① f(x)가 <b>x − 2</b>로 <b>나누어떨어지게</b> 만들기 ${done.m1 ? '✓' : ''}<br>② f(x)를 <b>x + 1</b>로 나눈 나머지가 <b>6</b>이 되게 만들기 ${done.m2 ? '✓' : ''}`;
      if (done.m1 && done.m2) ctx.award('draw');
      requestAnimationFrame(() => M.fitFormulas(read));
    }
    const sa = M.slider({ id: 'rt-a', sym: 'a', label: 'x − a의 a', min: -3, max: 3, step: 1, value: a, color: '--B', onInput: (v) => ((a = v), draw()) });
    const sk = M.slider({ id: 'rt-k', sym: 'k', label: '상수항', min: -6, max: 6, step: 1, value: k, color: '--C', onInput: (v) => ((k = v), draw()) });

    el.append(
      h('p', { class: 'lead' }, 'f(x) = x³ − 4x + k 를 (x − a)로 나눠 보자. 진한 곡선이 f(x), 흐린 곡선이 묶음 부분 (x − a)Q(x)야.'),
      h(
        'div',
        { class: 'split' },
        h('div', null, h('figure', { class: 'fig' }, P.svg), h('p', { class: 'rt-legend' }, '두 곡선은 어디서나 위아래로 ', h('b', { class: 'c' }, 'R'), '만큼 떨어져 있어. 흐린 곡선은 항상 ', h('b', { class: 'b' }, 'x = a'), '에서 0(주황 동그라미)이라, 거기서 진한 곡선의 높이가 바로 나머지야.')),
        h('div', { class: 'controls' }, mission, sa, sk, read)
      )
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula fit',
      html: '<span data-sym="f"><i>f</i>(<i>x</i>)</span> = <span data-sym="dv">(<i>x</i> − <i>a</i>)</span><span data-sym="qt"><i>Q</i>(<i>x</i>)</span> + <span data-sym="rm"><i>R</i></span>',
    });
    const P = grid({ xmin: -3, xmax: 3, ymin: -6, ymax: 8, W: 300, H: 280, xEvery: 1, yEvery: 2 });
    const f = (x) => x * x * x - 4 * x + 2;
    P.svg.append(
      s('path', { class: 'curve ghost hl', d: P.fnPath((x) => f(x) - 2), 'data-sym': 'qt dv' }),
      s('path', { class: 'curve main hl', d: P.fnPath(f), 'data-sym': 'f' }),
      s('line', { x1: P.X(2), x2: P.X(2), y1: P.Y(0), y2: P.Y(2), class: 'rt-gap hl', 'data-sym': 'rm' }),
      s('line', { x1: P.X(-1.5), x2: P.X(-1.5), y1: P.Y(f(-1.5) - 2), y2: P.Y(f(-1.5)), class: 'rt-gap hl', 'data-sym': 'rm', style: 'opacity:.55' }),
      s('circle', { cx: P.X(2), cy: P.Y(0), r: 6, class: 'rt-zero hl', 'data-sym': 'dv' }),
      s('circle', { cx: P.X(2), cy: P.Y(2), r: 7, class: 'rt-pt hl', 'data-sym': 'rm f' }),
      s('text', { x: P.X(2) - 10, y: P.Y(1) + 5, class: 'rt-lbl r', 'text-anchor': 'end', 'data-sym': 'rm' }, 'R = 2'),
      s('text', { x: P.X(2) - 12, y: P.Y(0) + 20, class: 'rt-lbl d', 'text-anchor': 'end', 'data-sym': 'dv' }, 'x = 2'),
      s('text', { x: P.X(-2.9), y: P.Y(7), class: 'rt-lbl f', 'data-sym': 'f' }, 'f(x) = x³ − 4x + 2'),
      s('text', { x: P.X(-2.9), y: P.Y(5.8), class: 'rt-lbl g', 'data-sym': 'qt dv' }, '(x − 2)(x² + 2x)')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 부분을 눌러 봐. 그래프(예시: x³ − 4x + 2 를 x − 2로 나누기)에서 어디인지 빛나.');
    M.linkSymbols(
      formula,
      P.svg,
      {
        f: '<b class="a">f(x)</b> = 나누어지는 식. 사탕 17개 자리야. 예시에서는 x³ − 4x + 2 (진한 곡선).',
        dv: '<b class="b">x − a</b> = 나누는 식(사탕 5개씩의 5 자리). 예시에서 x − 2. <b>x = 2에서 0</b>이 되니까 흐린 곡선 (x − 2)Q(x)도 거기서 x축을 지나.',
        qt: '<b>Q(x)</b> = 몫. 예시에서 x² + 2x. 몫이 뭐든 상관없어. 어차피 (x − a)와 곱해져서 x = a에서 0이 되거든.',
        rm: '<b class="c">R</b> = 나머지. x − a처럼 일차식으로 나누면 나머지는 그냥 수(상수)야. 두 곡선의 높이 차가 어디서나 2이고, x = 2에서는 흐린 곡선이 0이라 f(2) = 2 = R이 그대로 보여.',
      },
      note
    );

    const lines = [
      ['<i>f</i>(<i>x</i>) = (<i>x</i> − <i>a</i>)<i>Q</i>(<i>x</i>) + <i>R</i>', '나눗셈의 모양. 17 = 5 × 3 + 2 와 똑같아.'],
      ['<i>f</i>(<i>a</i>) = (<i>a</i> − <i>a</i>)<i>Q</i>(<i>a</i>) + <i>R</i>', 'x 자리에 a를 넣어. 이 식은 모든 x에서 성립하니까 x = a에서도 성립해.'],
      ['<i>f</i>(<i>a</i>) = <b class="b">0</b> × <i>Q</i>(<i>a</i>) + <i>R</i>', 'a − a = 0. 다이얼을 1에 맞췄을 때랑 같아.'],
      ['<i>f</i>(<i>a</i>) = <b class="c"><i>R</i></b>', '나머지정리 완성! 나눗셈 없이 대입 한 번으로 나머지를 알아.'],
    ];
    let n = 1;
    const list = h('ol', { class: 'derive' });
    const nextBtn = h('button', { class: 'btn primary', type: 'button' }, '다음 줄');
    const drawList = () => {
      list.replaceChildren(...lines.slice(0, n).map(([fm, why], i) => h('li', { class: i === n - 1 ? 'now' : '' }, h('div', { class: 'formula', html: fm }), h('p', { class: 'why' }, why))));
      nextBtn.disabled = n >= lines.length;
      M.keepMath(list);
      requestAnimationFrame(() => M.fitFormulas(list));
    };
    nextBtn.addEventListener('click', () => ((n = Math.min(lines.length, n + 1)), drawList()));

    const guess = ctx.saved('guess');
    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, P.svg)),
      h('h3', null, '한 줄씩 따라가 보기'),
      list,
      h('div', { class: 'row' }, nextBtn),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '다항식 f(x)를 ', h('b', { class: 'b' }, 'x − a'), '로 나눈 ', h('b', { class: 'c' }, '나머지'), '는, x 자리에 ', h('b', { class: 'b' }, 'a'), '를 넣은 값 ', h('b', { class: 'a' }, 'f(a)'), '와 같다.'),
      h('h3', null, '나머지가 0이면? 인수정리'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline"><i>f</i>(<i>a</i>) = 0</span> 이면 나머지가 0, 즉 <span class="formula inline"><i>f</i>(<i>x</i>) = (<i>x</i> − <i>a</i>)<i>Q</i>(<i>x</i>)</span> 로 딱 떨어져. <b>x − a는 f(x)의 인수</b>야.' }),
        h('li', { html: '중3 인수분해 기억나? <span class="formula inline"><i>x</i><sup>2</sup> + 5<i>x</i> + 6 = (<i>x</i> + 2)(<i>x</i> + 3)</span>. 실제로 <span class="formula inline"><i>f</i>(−2) = 4 − 10 + 6 = 0</span> 이라 x + 2가 인수!' }),
        h('li', { html: '그래프로는: f(a) = 0 ⇔ 곡선이 <b>x = a에서 x축을 지난다</b> ⇔ (x − a)가 인수.' })
      ),
      guess != null
        ? h(
            'p',
            { class: 'callback' },
            guess === 2
              ? '궁금증 단계에서 “5”를 골랐지? 정답! f(1) = 1 + 3 + 1 = 5. 나눗셈 없이 1을 넣기만 하면 돼.'
              : `궁금증 단계 문제의 답은 5야. 긴 나눗셈 대신 x − 1 = 0 이 되는 x = 1을 넣으면 f(1) = 1 + 3 + 1 = 5.`
          )
        : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 조립제법(몫까지 빠르게 구하기)과 삼차방정식 풀기. 인수정리로 인수 하나를 찾으면 남은 건 이차방정식(근의 공식)이야.')
    );
    drawList();
  }

  M.concepts['L7-01'] = {
    prereq: ['L2-04', 'L6-02'],
    steps: {
      hook: { goal: '나눗셈을 안 하고 나머지를 알 수 있을까? 먼저 짐작해 봐.', render: hook },
      concrete: { goal: '사탕을 묶어 보고, x 다이얼을 돌려 “묶음 부분이 사라지는 순간”을 찾아.', render: concrete },
      pictorial: { goal: '그래프에서 나머지가 어디 보이는지 찾고, 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '대입 한 번으로 나머지가 나오는 이유를 기호로 정리하자.', render: abstract },
    },
    teach: {
      prompt: '친구가 “x³ − 4x + 2를 x − 2로 나눈 나머지를 왜 f(2)로 구할 수 있어? 나눗셈을 해야 하는 거 아냐?”라고 물어. 왜 그런지 설명해 줘.',
      starter: '17 = 5 × 3 + 2 처럼 식도…',
      keyIdeas: [
        '다항식을 x − a로 나누면 f(x) = (x − a)Q(x) + R 꼴이 되고, 일차식으로 나누었으니 나머지 R은 상수다',
        'x = a를 넣으면 x − a = 0이 되어 (x − a)Q(x) 부분이 통째로 0이 되므로 f(a) = R이다',
        '나머지가 0, 즉 f(a) = 0이면 x − a로 나누어떨어지므로 x − a가 f(x)의 인수다(인수정리)',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'f(x) = x² + 3x + 1 을 x − 2 로 나눈 나머지는?', answer: 11, hint: 'x − 2 = 0 이 되는 x를 넣어.', why: 'f(2) = 4 + 6 + 1 = 11' },
      { id: 'p2', badge: 'calc', type: 'num', q: 'f(x) = x³ − 2x + 5 를 x + 1 로 나눈 나머지는?', answer: 6, hint: 'x + 1 = 0 이 되는 x는 −1이야.', why: 'f(−1) = −1 + 2 + 5 = 6' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'x³ + kx − 6 이 x − 2 로 나누어떨어질 때, k는?', answer: -1, hint: '나누어떨어진다 = 나머지 0 = f(2) = 0', why: 'f(2) = 8 + 2k − 6 = 0 → 2k = −2 → k = −1' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '다음 중 x³ − 7x + 6 의 인수인 것은?', options: ['x + 1', 'x − 1', 'x + 2', 'x − 3'], answer: 1, hint: '각각 0이 되는 x를 넣어서 f가 0이 되는지 봐.', why: 'f(1) = 1 − 7 + 6 = 0 → x − 1 이 인수. (f(−1) = 12, f(−2) = 12, f(3) = 12 라서 나머지는 아니야)' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '오늘은 월요일이야. 오늘부터 100일 뒤는 무슨 요일일까?', options: ['월요일', '화요일', '수요일', '목요일'], answer: 2, hint: '7일마다 같은 요일이 돌아와. 100을 7로 나눈 나머지는?', why: '100 = 7 × 14 + 2. 14주 뒤엔 다시 월요일, 거기서 2일 더 → 수요일. 나머지만 알면 돼!' },
      { id: 'p6', badge: 'apply', type: 'num', q: 'x¹⁰⁰ + 2x 를 x + 1 로 나눈 나머지는? (긴 나눗셈은 100번 해야 해!)', answer: -1, hint: 'x = −1 을 넣어. (−1)을 짝수 번 곱하면?', why: 'f(−1) = (−1)¹⁰⁰ + 2·(−1) = 1 − 2 = −1' },
      { id: 'p7', badge: 'apply', type: 'num', q: '비밀 자물쇠는 f(x) = x³ − 2x² + kx + 4 가 x − 2 로 나누어떨어질 때만 열려. k는 얼마여야 할까?', answer: -2, hint: 'f(2) = 0 이 되게 해.', why: 'f(2) = 8 − 8 + 2k + 4 = 2k + 4 = 0 → k = −2' },
    ],
  };
})();
