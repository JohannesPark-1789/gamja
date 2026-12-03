/* Lv7-5 두 점 사이의 거리 √((x₂−x₁)² + (y₂−y₁)²) */
(function () {
  const { h, s } = M;

  const CSS = `
.df-street { stroke: var(--line); stroke-width: 6; stroke-linecap: round; }
.df-taxi { fill: none; stroke: var(--muted); stroke-width: 3; stroke-dasharray: 8 6; stroke-linecap: round; }
.df-leg { stroke-width: 5; stroke-linecap: round; }
.df-leg.x { stroke: var(--A); } .df-leg.y { stroke: var(--B); }
.df-hyp { stroke: var(--C); stroke-width: 5; stroke-linecap: round; }
.df-hyp.dash { stroke-dasharray: 2 9; }
.df-lbl { font-family: var(--font-math); font-size: 16px; font-weight: 700; paint-order: stroke; stroke: var(--card); stroke-width: 4px; stroke-linejoin: round; }
.df-lbl.a { fill: var(--A); } .df-lbl.b { fill: var(--B); } .df-lbl.c { fill: var(--C); } .df-lbl.m { fill: var(--ink); font-family: var(--font-ui); font-size: 14px; }
.df-house { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.df-school { fill: var(--fill-b); stroke: var(--B); stroke-width: 2; }
.df-right { fill: none; stroke: var(--ink); stroke-width: 1.5; }
.formula [data-sym="d"] { color: var(--C); }
.formula [data-sym="dx"] { color: var(--A); }
.formula [data-sym="dy"] { color: var(--B); }
.df-tbl td.now { background: var(--hi-soft); }
.df-cp[hidden] { display: none; }
`;
  if (!document.getElementById('df-style')) document.head.append(h('style', { id: 'df-style', text: CSS }));

  const par = (v) => (v < 0 ? `(${M.fmt(v)})` : M.fmt(v));
  /** √n을 a√b 꼴로 */
  const simp = (n) => {
    let a = 1,
      b = n;
    for (let k = Math.floor(Math.sqrt(n)); k > 1; k--)
      if (n % (k * k) === 0) {
        a = k;
        b = n / (k * k);
        break;
      }
    if (b === 1) return String(a);
    return (a > 1 ? a : '') + '√' + b;
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const U = 28,
      O = [44, 238];
    const P = (x, y) => [O[0] + x * U, O[1] - y * U];
    const streets = [];
    for (let x = 0; x <= 6; x++) streets.push(s('line', { x1: P(x, 0)[0], y1: P(x, 0)[1], x2: P(x, 8)[0], y2: P(x, 8)[1], class: 'df-street' }));
    for (let y = 0; y <= 8; y++) streets.push(s('line', { x1: P(0, y)[0], y1: P(0, y)[1], x2: P(6, y)[0], y2: P(6, y)[1], class: 'df-street' }));
    const [hx, hy] = P(0, 0),
      [sx, sy] = P(6, 8);
    el.append(
      h('p', { class: 'lead' }, '감자랑 산책하는 동네는 길이 바둑판처럼 나 있어. 집에서 학교까지 길을 따라가면 오른쪽으로 6블록, 위로 8블록, 모두 14블록이야.'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '420px' } },
        s(
          'svg',
          { viewBox: '0 0 360 262', class: 'illus', role: 'img', 'aria-label': '바둑판 길 위의 집과 학교, 길을 따라가는 경로와 직선 경로' },
          streets,
          s('polyline', { points: `${hx},${hy} ${sx},${hy} ${sx},${sy}`, class: 'df-taxi' }),
          s('line', { x1: hx, y1: hy, x2: sx, y2: sy, class: 'df-hyp dash' }),
          s('rect', { x: hx - 13, y: hy - 13, width: 26, height: 26, rx: 4, class: 'df-house' }),
          s('rect', { x: sx - 13, y: sy - 13, width: 26, height: 26, rx: 4, class: 'df-school' }),
          s('text', { x: hx + 18, y: hy + 18, class: 'df-lbl a' }, '집'),
          s('text', { x: sx + 18, y: sy + 6, class: 'df-lbl b' }, '학교'),
          s('text', { x: (hx + sx) / 2 + 52, y: hy - 6, class: 'df-lbl m', 'text-anchor': 'middle' }, '길: 6 + 8 = 14블록'),
          s('text', { x: (hx + sx) / 2 - 8, y: (hy + sy) / 2 - 8, class: 'df-lbl c', 'text-anchor': 'end' }, '드론: ?')
        )
      ),
      h('p', null, '그런데 택배 드론은 건물 위로 곧장 날아가. 드론이 날아가는 거리는 몇 블록일까? 자로 재지 않고 알 수 있을까?')
    );
    M.predict(el, ctx, 'guess', '드론이 집에서 학교까지 곧장 날아가는 거리는?', ['14블록', '10블록', '12블록', '7블록']);
  }

  /* ② 만지기: 집과 학교 옮기기 */
  function concrete(el, ctx) {
    const pl = M.plane({ xmin: -0.5, xmax: 10.5, ymin: -0.5, ymax: 8.5, width: 360, labelEvery: 2 });
    const layer = s('g');
    const hA = s('circle', { r: 17, class: 'handle a' });
    const hB = s('circle', { r: 17, class: 'handle b' });
    pl.svg.append(layer, hA, hB);
    let A = [1, 1],
      B = [7, 5],
      moves = 0;
    const read = h('div', { class: 'readout' });
    const meter = h('div', { class: 'meter' });
    const check = h('div', { class: 'checkpoint df-cp', hidden: true });

    function draw() {
      const dx = B[0] - A[0],
        dy = B[1] - A[1];
      const C = [B[0], A[1]];
      const X = pl.X,
        Y = pl.Y;
      layer.replaceChildren(
        dx ? s('line', { x1: X(A[0]), y1: Y(A[1]), x2: X(C[0]), y2: Y(C[1]), class: 'df-leg x' }) : '',
        dy ? s('line', { x1: X(C[0]), y1: Y(C[1]), x2: X(B[0]), y2: Y(B[1]), class: 'df-leg y' }) : '',
        dx && dy ? s('polyline', { points: `${X(C[0]) - 12 * Math.sign(dx)},${Y(C[1])} ${X(C[0]) - 12 * Math.sign(dx)},${Y(C[1]) - 12 * Math.sign(dy)} ${X(C[0])},${Y(C[1]) - 12 * Math.sign(dy)}`, class: 'df-right' }) : '',
        s('line', { x1: X(A[0]), y1: Y(A[1]), x2: X(B[0]), y2: Y(B[1]), class: 'df-hyp' }),
        dx ? s('text', { x: (X(A[0]) + X(C[0])) / 2, y: Y(C[1]) + (dy > 0 ? 22 : -10), class: 'df-lbl a', 'text-anchor': 'middle' }, `가로 ${Math.abs(dx)}`) : '',
        dy ? s('text', { x: X(C[0]) + (dx >= 0 ? 10 : -10), y: (Y(C[1]) + Y(B[1])) / 2 + 5, class: 'df-lbl b', 'text-anchor': dx >= 0 ? 'start' : 'end' }, `세로 ${Math.abs(dy)}`) : ''
      );
      M.attr(hA, { cx: X(A[0]), cy: Y(A[1]) });
      M.attr(hB, { cx: X(B[0]), cy: Y(B[1]) });
      const taxi = Math.abs(dx) + Math.abs(dy);
      const d2 = dx * dx + dy * dy;
      const d = Math.sqrt(d2);
      read.innerHTML =
        `<p>택시(길 따라) 거리 = <b class="a">${Math.abs(dx)}</b> + <b class="b">${Math.abs(dy)}</b> = <b>${taxi}</b>블록</p>` +
        `<p>직선 거리는 <b class="c">빗변</b>! 피타고라스 정리로:</p>` +
        `<div class="eqline"><b class="c">직선</b><sup>2</sup> = <b class="a">${Math.abs(dx)}</b><sup>2</sup> + <b class="b">${Math.abs(dy)}</b><sup>2</sup> = ${dx * dx} + ${dy * dy} = ${d2}</div>` +
        `<div class="eqline"><b class="c">직선</b> = √${d2}${Number.isInteger(d) ? ` = <b class="c">${d}</b>` : ` ≈ <b class="c">${M.fmt(d, 2)}</b>`}블록</div>`;
      const max = Math.max(taxi, 1);
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', null, '택시'), h('div', { class: 'bar' }, h('i', { class: 'seg a', style: { width: (Math.abs(dx) / max) * 100 + '%' } }), h('i', { class: 'seg b', style: { width: (Math.abs(dy) / max) * 100 + '%' } })), h('output', null, taxi)),
        h('div', { class: 'bar-row' }, h('span', null, '직선'), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: (d / max) * 100 + '%' } })), h('output', null, M.fmt(d, 1)))
      );
      requestAnimationFrame(() => M.fitFormulas(read));
    }
    const pick = (p) => [M.clamp(Math.round(p.x / pl.unit + pl.xmin), 0, 10), M.clamp(Math.round(pl.ymax - p.y / pl.unit), 0, 8)];
    const end = () => {
      moves++;
      if (moves >= 3) check.hidden = false;
    };
    M.draggable(hA, pl.svg, {
      onMove: (p) => {
        const q = pick(p);
        if (q[0] === B[0] && q[1] === B[1]) return;
        A = q;
        draw();
      },
      onEnd: end,
    });
    M.draggable(hB, pl.svg, {
      onMove: (p) => {
        const q = pick(p);
        if (q[0] === A[0] && q[1] === A[1]) return;
        B = q;
        draw();
      },
      onEnd: end,
    });

    const ans = h('p', { class: 'feedback' });
    check.append(
      h('p', null, h('strong', null, '생각해 보기 '), '택시 거리와 직선 거리가 똑같아지는 건 언제일까?'),
      h(
        'div',
        { class: 'options' },
        ['두 점이 같은 가로줄이나 세로줄 위에 있을 때', '항상 같다', '절대 같아지지 않는다'].map((o, i) =>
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
                    ? '맞아! 가로나 세로 중 하나가 0이면 삼각형이 납작해져서 둘이 같아. 그 밖에는 빗변이 두 변의 합보다 항상 짧아.'
                    : '두 점을 같은 가로줄에 놓아 봐. 그리고 대각선으로 놓았을 때와 비교해 봐.';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '파란 점(집)과 주황 점(학교)을 끌어서 옮겨 봐. 가로 길, 세로 길, 그리고 곧장 가는 초록 선이 직각삼각형을 만들어.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl.svg), h('div', { class: 'controls' }, read, meter)),
      check
    );
    draw();
  }

  /* ③ 보기: 좌표평면 어디서든 */
  function pictorial(el, ctx) {
    const pl = M.plane({ xmin: -7, xmax: 7, ymin: -7, ymax: 7, width: 360, labelEvery: 2 });
    const layer = s('g');
    const hA = s('circle', { r: 16, class: 'handle a' });
    const hB = s('circle', { r: 16, class: 'handle b' });
    pl.svg.append(layer, hA, hB);
    let A = [-2, -1],
      B = [3, 2];
    const read = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const done = { m5: !!ctx.rec.badges.draw, m13: !!ctx.rec.badges.draw };

    function draw(user) {
      const X = pl.X,
        Y = pl.Y;
      const dx = B[0] - A[0],
        dy = B[1] - A[1];
      const C = [B[0], A[1]];
      const d2 = dx * dx + dy * dy;
      const side = (x) => (x > 0 ? -1 : 1); // 오른쪽 반이면 라벨을 왼쪽으로
      const lblA = [X(A[0]) + side(A[0]) * 16, Y(A[1]) + (dy >= 0 ? 30 : -22)];
      const lblB = [X(B[0]) + side(B[0]) * 16, Y(B[1]) + (dy >= 0 ? -22 : 32)];
      layer.replaceChildren(
        dx ? s('line', { x1: X(A[0]), y1: Y(A[1]), x2: X(C[0]), y2: Y(C[1]), class: 'df-leg x' }) : '',
        dy ? s('line', { x1: X(C[0]), y1: Y(C[1]), x2: X(B[0]), y2: Y(B[1]), class: 'df-leg y' }) : '',
        dx && dy ? s('polyline', { points: `${X(C[0]) - 10 * Math.sign(dx)},${Y(C[1])} ${X(C[0]) - 10 * Math.sign(dx)},${Y(C[1]) - 10 * Math.sign(dy)} ${X(C[0])},${Y(C[1]) - 10 * Math.sign(dy)}`, class: 'df-right' }) : '',
        s('line', { x1: X(A[0]), y1: Y(A[1]), x2: X(B[0]), y2: Y(B[1]), class: 'df-hyp' }),
        dx ? s('text', { x: (X(A[0]) + X(C[0])) / 2, y: Y(C[1]) + (dy > 0 ? 22 : -10), class: 'df-lbl a', 'text-anchor': 'middle' }, M.fmt(Math.abs(dx))) : '',
        dy ? s('text', { x: X(C[0]) + (dx >= 0 ? 10 : -10), y: (Y(C[1]) + Y(B[1])) / 2 + 5, class: 'df-lbl b', 'text-anchor': dx >= 0 ? 'start' : 'end' }, M.fmt(Math.abs(dy))) : '',
        s('text', { x: lblA[0], y: lblA[1], class: 'df-lbl a', 'text-anchor': A[0] > 0 ? 'end' : 'start' }, `A(${M.fmt(A[0])}, ${M.fmt(A[1])})`),
        s('text', { x: lblB[0], y: lblB[1], class: 'df-lbl b', 'text-anchor': B[0] > 0 ? 'end' : 'start' }, `B(${M.fmt(B[0])}, ${M.fmt(B[1])})`)
      );
      M.attr(hA, { cx: X(A[0]), cy: Y(A[1]) });
      M.attr(hB, { cx: X(B[0]), cy: Y(B[1]) });
      if (user) {
        if (d2 === 25 && dx !== 0 && dy !== 0) done.m5 = true;
        if (d2 === 169) done.m13 = true;
      }
      const d = Math.sqrt(d2);
      read.innerHTML =
        `<div class="eqline"><b class="a">x<sub>2</sub> − x<sub>1</sub></b> = ${M.fmt(B[0])} − ${par(A[0])} = <b class="a">${M.fmt(dx)}</b></div>` +
        `<div class="eqline"><b class="b">y<sub>2</sub> − y<sub>1</sub></b> = ${M.fmt(B[1])} − ${par(A[1])} = <b class="b">${M.fmt(dy)}</b></div>` +
        `<div class="eqline"><b class="c">AB</b> = √(${par(dx)}<sup>2</sup> + ${par(dy)}<sup>2</sup>) = √${d2}${Number.isInteger(d) ? ` = <b class="c">${d}</b>` : ` ${simp(d2) !== '√' + d2 ? '= ' + simp(d2) + ' ' : ''}≈ <b class="c">${M.fmt(d, 2)}</b>`}</div>` +
        (dx < 0 || dy < 0 ? '<p class="small muted">차가 음수여도 제곱하면 양수가 돼. 그래서 길이는 그대로야.</p>' : '');
      mission.innerHTML =
        `<b>미션</b> 두 점을 끌어서<br>① 거리가 정확히 <b>5</b>인 두 점 만들기 (가로·세로 모두 0이 아니게, 비스듬히!) ${done.m5 ? '✓' : ''}<br>② 거리가 정확히 <b>13</b>인 두 점 만들기 ${done.m13 ? '✓' : ''}`;
      if (done.m5 && done.m13) ctx.award('draw');
      requestAnimationFrame(() => M.fitFormulas(read));
    }
    const pick = (p) => [M.clamp(Math.round(p.x / pl.unit + pl.xmin), -6, 6), M.clamp(Math.round(pl.ymax - p.y / pl.unit), -6, 6)];
    M.draggable(hA, pl.svg, {
      onMove: (p) => {
        const q = pick(p);
        if (q[0] === B[0] && q[1] === B[1]) return;
        A = q;
        draw(true);
      },
    });
    M.draggable(hB, pl.svg, {
      onMove: (p) => {
        const q = pick(p);
        if (q[0] === A[0] && q[1] === A[1]) return;
        B = q;
        draw(true);
      },
    });

    el.append(
      h('p', { class: 'lead' }, '이제 음수 좌표까지! A와 B를 끌어 봐. 가로 길이는 x좌표의 차, 세로 길이는 y좌표의 차야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl.svg), h('div', { class: 'controls' }, mission, read))
    );
    draw(false);
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula fit',
      html: '<span data-sym="d">AB</span> = √(<span data-sym="dx">(<i>x</i><sub>2</sub> − <i>x</i><sub>1</sub>)<sup>2</sup></span> + <span data-sym="dy">(<i>y</i><sub>2</sub> − <i>y</i><sub>1</sub>)<sup>2</sup></span>)',
    });
    const pl = M.plane({ xmin: -1, xmax: 6, ymin: -1, ymax: 7, width: 300, labelEvery: 1 });
    const X = pl.X,
      Y = pl.Y;
    pl.svg.append(
      s('line', { x1: X(1), y1: Y(2), x2: X(4), y2: Y(2), class: 'df-leg x hl', 'data-sym': 'dx' }),
      s('line', { x1: X(4), y1: Y(2), x2: X(4), y2: Y(6), class: 'df-leg y hl', 'data-sym': 'dy' }),
      s('polyline', { points: `${X(4) - 10},${Y(2)} ${X(4) - 10},${Y(2) - 10} ${X(4)},${Y(2) - 10}`, class: 'df-right' }),
      s('line', { x1: X(1), y1: Y(2), x2: X(4), y2: Y(6), class: 'df-hyp hl', 'data-sym': 'd' }),
      s('circle', { cx: X(1), cy: Y(2), r: 7, class: 'root' }),
      s('circle', { cx: X(4), cy: Y(6), r: 7, class: 'root' }),
      s('text', { x: X(1) - 6, y: Y(2) + 22, class: 'df-lbl a', 'text-anchor': 'middle' }, 'A(1, 2)'),
      s('text', { x: X(4) - 10, y: Y(6) - 10, class: 'df-lbl b', 'text-anchor': 'end' }, 'B(4, 6)'),
      s('text', { x: X(2.5), y: Y(2) + 22, class: 'df-lbl a', 'text-anchor': 'middle', 'data-sym': 'dx' }, '4 − 1 = 3'),
      s('text', { x: X(4) + 8, y: Y(4) + 5, class: 'df-lbl b', 'data-sym': 'dy' }, '6 − 2 = 4'),
      s('text', { x: X(2.3) - 8, y: Y(4.3), class: 'df-lbl c', 'text-anchor': 'end', 'data-sym': 'd' }, 'AB = 5')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 부분을 눌러 봐. 예시는 A(1, 2), B(4, 6).');
    M.linkSymbols(
      formula,
      pl.svg,
      {
        d: '<b class="c">AB</b> = 두 점을 잇는 선분 = 직각삼각형의 <b>빗변</b>. 예시에서 √(9 + 16) = √25 = 5.',
        dx: '<b class="a">x₂ − x₁</b> = 가로 길이(x좌표의 차). 4 − 1 = 3. 제곱하면 9. 순서를 바꿔 1 − 4 = −3이어도 제곱하면 똑같이 9!',
        dy: '<b class="b">y₂ − y₁</b> = 세로 길이(y좌표의 차). 6 − 2 = 4. 제곱하면 16.',
      },
      note
    );
    const guess = ctx.saved('guess');
    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, pl.svg)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '두 점 사이의 거리는, ', h('b', { class: 'a' }, 'x좌표의 차'), '를 가로, ', h('b', { class: 'b' }, 'y좌표의 차'), '를 세로로 하는 직각삼각형의 ', h('b', { class: 'c' }, '빗변'), '이야. 그래서 피타고라스 정리 그대로: 빗변 = √(가로² + 세로²).'),
      h('h3', null, '같은 공식, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '원점 O와 점 P(x, y) 사이: <span class="formula inline">OP = √(<i>x</i><sup>2</sup> + <i>y</i><sup>2</sup>)</span>' }),
        h('li', { html: '수직선 위 두 점 사이: <span class="formula inline">√((<i>x</i><sub>2</sub> − <i>x</i><sub>1</sub>)<sup>2</sup>) = |<i>x</i><sub>2</sub> − <i>x</i><sub>1</sub>|</span> (세로가 0인 경우)' }),
        h('li', { html: '빼는 순서는 상관없어: <span class="formula inline">(−3)<sup>2</sup> = 3<sup>2</sup> = 9</span>' })
      ),
      guess != null ? h('p', { class: 'callback' }, guess === 1 ? '궁금증 단계에서 “10블록”을 골랐지? 정답! √(6² + 8²) = √100 = 10. 길로 가는 14블록보다 4블록 짧아.' : '궁금증 단계의 드론 문제 답은 10블록이야. 가로 6, 세로 8인 직각삼각형의 빗변: √(36 + 64) = √100 = 10.') : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 원의 방정식(L7-07). 한 점에서 거리가 r인 점들을 모두 모으면 원이 되거든. 이 거리 공식을 그대로 쓰면 원의 방정식이 나와!')
    );
  }

  M.concepts['L7-05'] = {
    prereq: ['L6-05', 'L4-06'],
    steps: {
      hook: { goal: '길을 따라가는 거리와 곧장 날아가는 거리, 얼마나 다를까? 짐작해 봐.', render: hook },
      concrete: { goal: '집과 학교를 직접 옮겨 보며 직각삼각형을 찾아.', render: concrete },
      pictorial: { goal: '좌표평면 어디서든 거리를 구해 보고, 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '피타고라스 정리를 좌표로 쓰면 거리 공식이 돼.', render: abstract },
    },
    teach: {
      prompt: '친구가 “두 점 사이의 거리 공식 √((x₂ − x₁)² + (y₂ − y₁)²)는 어디서 나온 거야?”라고 물어. 왜 이렇게 되는지 설명해 줘.',
      starter: '두 점을 잇고 가로, 세로로 선을 그으면…',
      keyIdeas: [
        '두 점을 잇는 선분을 빗변으로 하고, 가로선과 세로선으로 직각삼각형을 만들 수 있다',
        '가로는 x좌표의 차 x₂ − x₁, 세로는 y좌표의 차 y₂ − y₁이고, 피타고라스 정리로 빗변 = √(가로² + 세로²)',
        '차가 음수여도 제곱하면 양수라서 두 점의 순서는 상관없다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '두 점 (1, 2)와 (7, 10) 사이의 거리는?', answer: 10, hint: '가로 7 − 1, 세로 10 − 2', why: '√(6² + 8²) = √100 = 10' },
      { id: 'p2', badge: 'calc', type: 'num', q: '두 점 (−2, 3)과 (3, −9) 사이의 거리는?', answer: 13, hint: '3 − (−2) = 5, −9 − 3 = −12', why: '√(5² + (−12)²) = √(25 + 144) = √169 = 13' },
      { id: 'p3', badge: 'calc', type: 'choice', q: '원점 (0, 0)과 점 (2, 2) 사이의 거리는?', options: ['4', '2√2', '2', '√2'], answer: 1, hint: '√(2² + 2²) = √8', why: '√8 = √(4 × 2) = 2√2 (약 2.83)' },
      { id: 'p4', badge: 'calc', type: 'num', q: '두 점 (1, k)와 (4, 5) 사이의 거리가 5이고 k > 5 일 때, k는?', answer: 9, hint: '3² + (5 − k)² = 25', why: '(5 − k)² = 16 → 5 − k = ±4 → k = 1 또는 9. k > 5 이니까 9' },
      { id: 'p5', badge: 'apply', type: 'num', q: '지도에서 한 칸이 100 m야. 집이 (0, 0), 공원이 (9, 12)에 있을 때, 드론으로 곧장 날아가면 몇 m일까?', answer: 1500, unit: 'm', hint: '먼저 칸 수로 거리를 구해.', why: '√(81 + 144) = √225 = 15칸 → 1500 m' },
      { id: 'p6', badge: 'apply', type: 'num', q: '집 (2, 1)에서 학교 (8, 9)까지 바둑판 길을 따라가면, 곧장 가는 것보다 몇 블록 더 걸을까?', answer: 4, unit: '블록', hint: '길 따라: 가로 + 세로. 곧장: 빗변.', why: '길 따라 6 + 8 = 14, 곧장 √(36 + 64) = 10 → 4블록 더' },
      { id: 'p7', badge: 'apply', type: 'choice', q: '와이파이 공유기가 (1, 1)에 있고 신호는 거리 5까지 닿아. 내 책상이 (5, 5)에 있으면 신호가 잡힐까?', options: ['잡힌다', '안 잡힌다'], answer: 1, hint: '공유기와 책상 사이 거리를 5와 비교해.', why: '√(4² + 4²) = √32 ≈ 5.66 > 5 → 안 잡혀. (가로·세로가 4뿐이라도 대각선은 더 멀어!)' },
    ],
  };
})();
