/* Lv7-2 복소수 i² = −1 */
(function () {
  const { h, s } = M;

  const CSS = `
.cx-axis { stroke: var(--ink); stroke-width: 2.5; }
.cx-iaxis { stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 5 6; }
.cx-tick { stroke: var(--ink); stroke-width: 1.5; }
.cx-num { font-family: var(--font-math); font-size: 15px; fill: var(--muted); }
.cx-vec { stroke-width: 4; stroke-linecap: round; }
.cx-vec.a { stroke: var(--A); } .cx-vec.b { stroke: var(--B); } .cx-vec.ink { stroke: var(--ink); } .cx-vec.c { stroke: var(--C); }
.cx-vec.ghost { stroke: var(--B); stroke-width: 2.5; stroke-dasharray: 6 6; }
.cx-head.a { fill: var(--A); } .cx-head.b { fill: var(--B); } .cx-head.ink { fill: var(--ink); } .cx-head.c { fill: var(--C); }
.cx-arc { fill: none; stroke: var(--hi); stroke-width: 2.5; stroke-dasharray: 3 6; stroke-linecap: round; }
.cx-arc.solid { stroke-dasharray: none; stroke-width: 3; }
.cx-arc.c { stroke: var(--C); }
.cx-lbl { font-family: var(--font-math); font-size: 17px; font-weight: 700; }
.cx-lbl.a { fill: var(--A); } .cx-lbl.b { fill: var(--B); } .cx-lbl.c { fill: var(--C); } .cx-lbl.hi { fill: var(--hi); } .cx-lbl.m { fill: var(--muted); font-weight: 600; font-size: 14px; }
.cx-star { fill: var(--sun); stroke: var(--ink); stroke-width: 1.5; }
.cx-ghostpt { fill: var(--card); stroke: var(--B); stroke-width: 2.5; }
.cx-hist { display: flex; flex-wrap: wrap; gap: 4px 6px; align-items: center; font-family: var(--font-math); font-size: 18px; }
.cx-hist .op { font-family: var(--font-ui); font-size: 13px; color: var(--hi); font-weight: 700; }
.formula [data-sym="one"] { color: var(--A); }
.formula [data-sym="two"] { color: var(--B); }
.formula [data-sym="neg"] { color: var(--C); }
.formula [data-sym="turn"] { color: var(--hi); }
.cx-tbl td, .cx-tbl th { min-width: 2.2em; }
.cx-cp[hidden] { display: none; }
`;
  if (!document.getElementById('cx-style')) document.head.append(h('style', { id: 'cx-style', text: CSS }));

  const RAD = Math.PI / 180;
  /** 복소수 a + bi 표기 */
  const cfmt = (a, b) => {
    a = M.round(a, 6);
    b = M.round(b, 6);
    const ib = (v) => (Math.abs(v) === 1 ? '' : M.fmt(Math.abs(v))) + '<i>i</i>';
    if (b === 0) return M.fmt(a);
    if (a === 0) return (b < 0 ? '−' : '') + ib(b);
    return `${M.fmt(a)} ${b < 0 ? '−' : '+'} ${ib(b)}`;
  };
  const cplain = (a, b) => cfmt(a, b).replace(/<\/?i>/g, '');
  /** 화살표 (선 + 머리) */
  const arrow = (x1, y1, x2, y2, cls, extra = {}) => {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / L,
      uy = (y2 - y1) / L;
    const hl = 13,
      hw = 7;
    const bx = x2 - ux * hl,
      by = y2 - uy * hl;
    return s(
      'g',
      extra,
      s('line', { x1, y1, x2: bx, y2: by, class: 'cx-vec ' + cls }),
      s('polygon', { points: `${x2},${y2} ${bx - uy * hw},${by + ux * hw} ${bx + uy * hw},${by - ux * hw}`, class: 'cx-head ' + cls })
    );
  };
  /** 원호: 중심 (cx, cy), 반지름 r, 각 a0 → a1 (도, 수학 방향=반시계) */
  const arcD = (cx, cy, r, a0, a1) => {
    const p = (a) => [cx + r * Math.cos(a * RAD), cy - r * Math.sin(a * RAD)];
    const [x0, y0] = p(a0),
      [x1, y1] = p(a1);
    const sweep = a1 - a0;
    if (Math.abs(sweep) < 0.5) return '';
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${Math.abs(sweep) > 180 ? 1 : 0} ${sweep > 0 ? 0 : 1} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const xs = [-3, -2, -1, 0, 1, 2, 3];
    el.append(
      h('p', { class: 'lead' }, '제곱해서 9가 되는 수는 3과 −3. 제곱해서 0이 되는 수는 0. 그럼 제곱해서 −1이 되는 수는?'),
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          { class: 'vt cx-tbl' },
          h('tr', null, h('th', null, 'x'), ...xs.map((x) => h('td', null, M.fmt(x)))),
          h('tr', null, h('th', null, 'x²'), ...xs.map((x) => h('td', { class: 'ok' }, x * x)))
        )
      ),
      h('p', null, '양수를 제곱해도, 음수를 제곱해도(−)×(−) = (+) 라서 결과는 항상 0 이상이야. 수직선 위의 수(실수)를 다 뒤져도 제곱해서 −1이 되는 수는 없어.'),
      h('p', null, '그런데 약 500년 전 이탈리아 수학자들은 삼차방정식을 풀다가 이 수가 꼭 필요해졌어. 그래서 “없으면 새로 만들자!” 했지. 그 수가 사는 곳은 어디일까?')
    );
    M.predict(el, ctx, 'guess', '제곱해서 −1이 되는 수는 어디에 있을까?', ['1이다', '−1이다', '그런 수는 절대 없다', '수직선 밖 어딘가에 있다']);
  }

  /* ② 만지기: 화살표 돌리기 */
  function concrete(el, ctx) {
    const O = [180, 150],
      U = 55,
      R = 2 * U;
    let th = 0,
      iCount = 0,
      animating = false;
    const hist = ['2'];
    const svg = s('svg', { viewBox: '0 0 360 290', role: 'img', 'aria-label': '원점에서 뻗은 화살표를 돌리는 그림' });
    const layer = s('g');
    const tip = s('circle', { r: 17, class: 'handle a' });
    svg.append(
      s('line', { x1: 14, x2: 346, y1: O[1], y2: O[1], class: 'cx-axis' }),
      s('line', { x1: O[0], x2: O[0], y1: 18, y2: 282, class: 'cx-iaxis' }),
      ...[-2, -1, 1, 2].flatMap((v) => [s('line', { x1: O[0] + v * U, x2: O[0] + v * U, y1: O[1] - 6, y2: O[1] + 6, class: 'cx-tick' }), s('text', { x: O[0] + v * U, y: O[1] + 24, 'text-anchor': 'middle', class: 'cx-num' }, M.fmt(v))]),
      s('text', { x: O[0] - 8, y: O[1] + 24, 'text-anchor': 'end', class: 'cx-num' }, '0'),
      layer,
      tip
    );
    const read = h('div', { class: 'readout' });
    const histBox = h('div', { class: 'cx-hist', 'aria-live': 'polite' });
    const NAMES = { 0: '2', 90: '2<i>i</i>', 180: '−2', 270: '−2<i>i</i>' };
    const norm = (a) => ((Math.round(a) % 360) + 360) % 360;

    function draw() {
      const x = O[0] + R * Math.cos(th * RAD),
        y = O[1] - R * Math.sin(th * RAD);
      const n = norm(th);
      const nm = NAMES[n];
      const shown = iCount > 0 || n === 90 || n === 270;
      layer.replaceChildren(
        s('path', { d: arcD(O[0], O[1], 34, 0, n === 0 ? 0 : n), class: 'cx-arc' }),
        n !== 0 ? s('text', { x: O[0] + 40 * Math.cos((n / 2) * RAD) + 4, y: O[1] - 40 * Math.sin((n / 2) * RAD) + (n > 300 ? 14 : -2), class: 'cx-lbl hi' }, n + '°') : null,
        arrow(O[0], O[1], x, y, 'a'),
        shown ? s('text', { x: O[0] + 8, y: 30, class: 'cx-lbl m' }, '새로운 방향 (90°)') : null,
        nm ? s('text', { x: x + (Math.cos(th * RAD) >= -0.1 ? 22 : -22), y: y + (Math.sin(th * RAD) > 0.5 ? -4 : Math.sin(th * RAD) < -0.5 ? 6 : -18), 'text-anchor': Math.cos(th * RAD) >= -0.1 ? 'start' : 'end', class: 'cx-lbl a' }, nm.replace('<i>i</i>', 'i')) : null
      );
      M.attr(tip, { cx: x, cy: y });
      read.innerHTML =
        n === 0
          ? '화살표가 <b class="a">2</b>를 가리키고 있어. 0을 중심으로 돌려 봐.'
          : n === 180
            ? '<b>180°</b> 돌았어 → <b class="a">−2</b>. 이게 바로 <b>× (−1)</b>이야! (중1 때 배운 “뒤로 돌기”)'
            : n === 90
              ? '<b>90°</b>만 돌았어. 수직선 위가 아니라 <b>위쪽</b>을 가리켜. 이 방향을 <b class="a">2<i>i</i></b>라고 부르자.'
              : n === 270
                ? '<b>270°</b>(= −90°) → 아래쪽 <b class="a">−2<i>i</i></b>.'
                : `<b>${n}°</b> 돌았어.`;
      histBox.replaceChildren(...hist.flatMap((t, i) => (i === 0 ? [h('span', { html: t })] : [h('span', { class: 'op' }, t.split('|')[0]), h('span', { html: t.split('|')[1] })])));
    }
    async function turn(deg, label) {
      if (animating) return;
      animating = true;
      const from = th;
      await M.tween(650, (t) => {
        th = from + deg * t;
        draw();
      });
      th = from + deg;
      animating = false;
      const n = norm(th);
      hist.push(`${label} →|${NAMES[n] || n + '°'}`);
      if (hist.length > 7) hist.splice(1, 2);
      if (label === '× i') {
        iCount++;
        if (iCount >= 2) check.hidden = false;
      }
      draw();
    }
    let dragFrom = 0;
    M.draggable(tip, svg, {
      onStart: () => (dragFrom = norm(th)),
      onMove: (p) => {
        if (animating) return;
        let a = Math.atan2(-(p.y - O[1]), p.x - O[0]) / RAD;
        a = Math.round(a / 45) * 45;
        a = ((a % 360) + 360) % 360;
        if (a !== norm(th)) {
          th = a;
          draw();
        }
      },
      onEnd: () => {
        const n = norm(th);
        if (n !== dragFrom) {
          hist.push(`손으로 →|${NAMES[n] || n + '°'}`);
          if (hist.length > 7) hist.splice(1, 2);
          draw();
        }
      },
    });
    const bNeg = h('button', { class: 'btn', type: 'button', onclick: () => turn(180, '× (−1)') }, '× (−1): 180° 돌기');
    const bI = h('button', { class: 'btn primary', type: 'button', onclick: () => turn(90, '× i') }, '× i: 90° 돌기');
    const bReset = h(
      'button',
      {
        class: 'btn ghost',
        type: 'button',
        onclick: () => {
          th = 0;
          hist.splice(0, hist.length, '2');
          draw();
        },
      },
      '처음으로'
    );

    const check = h('div', { class: 'checkpoint cx-cp', hidden: true });
    const ans = h('p', { class: 'feedback' });
    check.append(
      h('p', null, h('strong', null, '생각해 보기 '), '× i 를 두 번 하면 모두 몇 도 돌아? 그건 무엇을 곱한 것과 같아?'),
      h(
        'div',
        { class: 'options' },
        ['90°, × i 와 같다', '180°, × (−1) 과 같다', '360°, × 1 과 같다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.className = 'feedback ' + (i === 1 ? 'ok' : 'no');
                ans.innerHTML =
                  i === 1
                    ? '맞아! 90° + 90° = 180° = × (−1). 그러니까 <b>i × i = −1</b>, 즉 <b>i² = −1</b>. 제곱해서 −1이 되는 수를 찾았어!'
                    : '× i 버튼을 처음 상태에서 두 번 눌러 봐. 2에서 출발해서 어디에 도착해?';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '중1 때 × (−1)은 수직선에서 0을 중심으로 “뒤로 돌기(180°)”였지. 그럼 반만 돌기(90°)는 무엇을 곱하는 걸까? 파란 손잡이를 직접 돌리거나 버튼을 눌러 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, h('div', { class: 'row' }, bNeg, bI, bReset), read, h('p', { class: 'small muted' }, '지나온 길'), histBox)),
      check
    );
    draw();
  }

  /* ③ 보기: 복소평면 */
  function pictorial(el, ctx) {
    const pl = M.plane({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, width: 360, labelEvery: 2 });
    pl.svg.querySelectorAll('.ticks text[text-anchor="end"]').forEach((t) => {
      if (t.textContent !== '0') t.textContent = t.textContent === '1' ? 'i' : t.textContent + 'i';
    });
    pl.svg.append(s('text', { x: pl.width - 6, y: pl.Y(0) - 8, 'text-anchor': 'end', class: 'cx-lbl m' }, '실수'), s('text', { x: pl.X(0) + 8, y: 16, class: 'cx-lbl m' }, '허수 (i 방향)'));
    const S = [-2, 3];
    const star = s('polygon', {
      class: 'cx-star',
      points: Array.from({ length: 10 }, (_, k) => {
        const r = k % 2 ? 6 : 14,
          a = (k * 36 - 90) * RAD;
        return `${(pl.X(S[0]) + r * Math.cos(a)).toFixed(1)},${(pl.Y(S[1]) + r * Math.sin(a)).toFixed(1)}`;
      }).join(' '),
    });
    const layer = s('g');
    const hz = s('circle', { r: 16, class: 'handle a' });
    pl.svg.append(star, layer, hz);
    const read = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    let z = [2, 1],
      busy = false;
    let chain = 0,
      chainStart = null;
    const done = { m1: !!ctx.rec.badges.draw, m2: !!ctx.rec.badges.draw };

    function draw(zz = z) {
      const iz = [-zz[1], zz[0]];
      const zx = pl.X(zz[0]),
        zy = pl.Y(zz[1]);
      const ang = Math.atan2(zz[1], zz[0]) / RAD;
      const at0 = Math.abs(zz[0]) < 0.01 && Math.abs(zz[1]) < 0.01;
      layer.replaceChildren(
        at0 ? '' : s('path', { d: arcD(pl.X(0), pl.Y(0), 30, ang, ang + 90), class: 'cx-arc' }),
        at0 ? '' : arrow(pl.X(0), pl.Y(0), pl.X(iz[0]), pl.Y(iz[1]), 'ghost b'),
        s('circle', { cx: pl.X(iz[0]), cy: pl.Y(iz[1]), r: 6, class: 'cx-ghostpt' }),
        s('text', { x: pl.X(iz[0]) + 10, y: pl.Y(iz[1]) - 10, class: 'cx-lbl b' }, 'iz'),
        at0 ? '' : arrow(pl.X(0), pl.Y(0), zx, zy, 'a'),
        s('text', { x: zx + 14, y: zy + (zz[1] >= 0 ? -16 : 28), class: 'cx-lbl a' }, 'z')
      );
      M.attr(hz, { cx: zx, cy: zy });
    }
    function report() {
      const [a, b] = z;
      read.innerHTML =
        `<div class="eqline"><b class="a">z</b> = ${cfmt(a, b)} &nbsp;→ 점 (${M.fmt(a)}, ${M.fmt(b)})</div>` +
        `<div class="eqline"><b class="b"><i>i</i>z</b> = <i>i</i>(${cfmt(a, b)}) = ${expand(a, b)}<b class="b">${cfmt(-b, a)}</b></div>` +
        '<p class="small muted">i² = −1 이라서 bi²는 −b가 돼. 그 결과 점이 원점을 중심으로 90° 돌아가.</p>';
      mission.innerHTML =
        `<b>미션</b><br>① 마지막 동작을 <b>× i</b>로 해서 별 ★(${cplain(S[0], S[1])})에 도착하기 ${done.m1 ? '✓' : ''}<br>② z를 <b>1</b>에 놓고 <b>× i</b>를 두 번 눌러 <b>−1</b>로 만들기 (i² = −1 눈으로 보기) ${done.m2 ? '✓' : ''}`;
      if (done.m1 && done.m2) ctx.award('draw');
      requestAnimationFrame(() => M.fitFormulas(read));
    }
    /** i(a + bi) = ai + bi² 전개 부분 */
    const expand = (a, b) => {
      if (b === 0) return '';
      const first = a !== 0 ? cfmt(0, a) : '';
      const coef = Math.abs(b) === 1 ? '' : Math.abs(b);
      const second = `${coef}<i>i</i><sup>2</sup>`;
      return (first ? `${first} ${b < 0 ? '−' : '+'} ${second}` : `${b < 0 ? '−' : ''}${second}`) + ' = ';
    };
    const same = (p, q) => p && q && Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;

    M.draggable(hz, pl.svg, {
      onMove: (p) => {
        if (busy) return;
        const nz = [M.clamp(Math.round(p.x / pl.unit + pl.xmin), -4, 4), M.clamp(Math.round(pl.ymax - p.y / pl.unit), -4, 4)];
        if (!same(nz, z)) {
          z = nz;
          chain = 0;
          draw();
          report();
        }
      },
    });
    async function timesI() {
      if (busy) return;
      busy = true;
      const z0 = z.slice();
      if (chain === 0) chainStart = z0;
      await M.tween(600, (t) => {
        const a = 90 * t * RAD;
        draw([z0[0] * Math.cos(a) - z0[1] * Math.sin(a), z0[0] * Math.sin(a) + z0[1] * Math.cos(a)]);
      });
      z = [-z0[1], z0[0]];
      chain++;
      busy = false;
      if (same(z, S)) done.m1 = true;
      if (chain === 2 && same(chainStart, [1, 0]) && same(z, [-1, 0])) done.m2 = true;
      draw();
      report();
    }
    const move = (dx, dy, label) => {
      if (busy) return;
      const nz = [z[0] + dx, z[1] + dy];
      if (Math.abs(nz[0]) > 4 || Math.abs(nz[1]) > 4) {
        M.toast('그쪽은 판 밖이야. 다른 방향으로!', 'think');
        return;
      }
      z = nz;
      chain = 0;
      draw();
      report();
    };
    const btns = h(
      'div',
      { class: 'row' },
      h('button', { class: 'btn primary', type: 'button', onclick: timesI }, '× i (90° 회전)'),
      h('button', { class: 'btn', type: 'button', onclick: () => move(1, 0) }, '+ 1'),
      h('button', { class: 'btn', type: 'button', onclick: () => move(-1, 0) }, '− 1'),
      h('button', { class: 'btn', type: 'button', onclick: () => move(0, 1) }, '+ i'),
      h('button', { class: 'btn', type: 'button', onclick: () => move(0, -1) }, '− i')
    );

    el.append(
      h('p', { class: 'lead' }, '가로는 보통 수(실수), 세로는 i 방향. 그러면 a + bi는 평면 위의 점 (a, b)가 돼. 파란 점 z를 끌거나 버튼을 눌러 봐. + 는 “이동”, × i 는 “90° 회전”이야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl.svg), h('div', { class: 'controls' }, mission, btns, read))
    );
    draw();
    report();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="one"><i>i</i></span> × <span data-sym="two"><i>i</i></span> = <span data-sym="turn"><i>i</i><sup>2</sup></span> = <span data-sym="neg">−1</span>',
    });
    const U = 90;
    const fig = s(
      'svg',
      { viewBox: '-130 -128 260 170', class: 'linkfig', role: 'img', 'aria-label': '1에서 90도씩 두 번 돌아 −1이 되는 그림' },
      s('line', { x1: -122, x2: 122, y1: 0, y2: 0, class: 'cx-axis' }),
      s('line', { x1: 0, x2: 0, y1: -122, y2: 36, class: 'cx-iaxis' }),
      s('path', { d: arcD(0, 0, 66, 0, 180), class: 'cx-arc', 'data-sym': 'turn' }),
      s('text', { x: -46, y: -50, class: 'cx-lbl hi', 'text-anchor': 'end', 'data-sym': 'turn' }, '180°'),
      s('path', { d: arcD(0, 0, 40, 0, 90), class: 'cx-arc solid', style: 'stroke:var(--A)', 'data-sym': 'one' }),
      s('path', { d: arcD(0, 0, 40, 90, 180), class: 'cx-arc solid', style: 'stroke:var(--B)', 'data-sym': 'two' }),
      arrow(0, 0, U, 0, 'ink'),
      s('text', { x: U, y: 24, class: 'cx-lbl', 'text-anchor': 'middle' }, '1'),
      arrow(0, 0, 0, -U, 'a', { 'data-sym': 'one' }),
      s('text', { x: 10, y: -U + 6, class: 'cx-lbl a', 'data-sym': 'one' }, 'i  (× i 한 번)'),
      arrow(0, 0, -U, 0, 'c', { 'data-sym': 'neg turn' }),
      s('text', { x: -U, y: 24, class: 'cx-lbl c', 'text-anchor': 'middle', 'data-sym': 'neg' }, '−1'),
      s('text', { x: -8, y: -12, class: 'cx-lbl b', 'text-anchor': 'end', style: 'font-size:13px', 'data-sym': 'two' }, '× i')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 부분을 눌러 봐. 그림에서 어디인지 빛날 거야.');
    M.linkSymbols(
      formula,
      fig,
      {
        one: '<b class="a">첫 번째 i</b>: 1에 i를 곱하면 90° 돌아서 위쪽 i에 도착해.',
        two: '<b class="b">두 번째 i</b>: 거기서 한 번 더 × i, 또 90° 돌아.',
        turn: '<b>i²</b> = i를 두 번 곱하기 = 90° + 90° = <b>180° 회전</b>.',
        neg: '<b class="c">−1</b>: 180° 회전은 원래 × (−1)이었지. 그래서 i² = −1.',
      },
      note
    );

    const guess = ctx.saved('guess');
    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'a' }, 'i'), '는 “제곱하면 −1이 되는 수”. 수직선에서 ', h('b', null, '90° 돌린 방향'), '에 사는 수야. 90°를 두 번 돌면 180°, 즉 ', h('b', { class: 'c' }, '× (−1)'), '이니까 i² = −1.'),
      h('h3', null, '복소수 a + bi 다루기'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '복소수: <span class="formula inline"><i>a</i> + <i>bi</i></span> (a는 실수 부분, b는 허수 부분) = 평면 위의 점 (a, b)' }),
        h('li', { html: '더하기 = 이동: <span class="formula inline">(<i>a</i> + <i>bi</i>) + (<i>c</i> + <i>di</i>) = (<i>a</i> + <i>c</i>) + (<i>b</i> + <i>d</i>)<i>i</i></span>' }),
        h('li', { html: '× i = 90° 회전: <span class="formula inline"><i>i</i>(<i>a</i> + <i>bi</i>) = −<i>b</i> + <i>ai</i></span>' }),
        h('li', { html: '음수의 제곱근: <span class="formula inline">√(−4) = 2<i>i</i></span> (확인: <span class="formula inline">(2<i>i</i>)<sup>2</sup> = 4<i>i</i><sup>2</sup> = −4</span>)' }),
        h('li', { html: '계산은 문자식처럼 하고, <i>i</i><sup>2</sup>이 나오면 −1로 바꾸면 돼.' })
      ),
      guess != null
        ? h(
            'p',
            { class: 'callback' },
            guess === 3
              ? '궁금증 단계에서 “수직선 밖 어딘가”를 골랐지? 정답! 수직선에서 90° 돌린 곳에 i가 있어.'
              : guess === 2
                ? '궁금증 단계에서 “없다”를 골랐지? 수직선 위(실수)에는 정말 없어. 그래서 수직선 밖, 90° 돌린 곳에 새 수 i를 만든 거야.'
                : '궁금증 단계의 답: 1² = 1, (−1)² = 1 이라 둘 다 아니야. 제곱해서 −1이 되는 수 i는 수직선 밖, 90° 돌린 곳에 있어.'
          )
        : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 판별식(Lv7) — 근의 공식에서 √ 안이 음수일 때 근이 복소수가 돼. 그리고 먼 훗날 오일러 공식 e^(iπ) + 1 = 0 (Lv10)에서 “회전”이 다시 등장해.')
    );
  }

  M.concepts['L7-02'] = {
    prereq: ['L4-02', 'L6-01'],
    steps: {
      hook: { goal: '제곱해서 −1이 되는 수가 있을까? 먼저 짐작해 봐.', render: hook },
      concrete: { goal: '화살표를 직접 돌려서 “× (−1) = 180° 회전”의 절반을 찾아.', render: concrete },
      pictorial: { goal: '복소평면에서 더하기와 × i를 해 보고, 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: 'i² = −1을 회전으로 읽고, 복소수 계산 규칙을 정리하자.', render: abstract },
    },
    teach: {
      prompt: '친구가 “제곱해서 −1이 되는 수는 없잖아. i² = −1은 그냥 억지 아니야?”라고 물어. i가 무엇이고 왜 i² = −1이 말이 되는지 설명해 줘.',
      starter: '× (−1)은 180° 돌기였으니까…',
      keyIdeas: [
        '실수는 제곱하면 항상 0 이상이라 제곱해서 −1이 되는 실수는 없어서, 새로운 수 i를 정했다',
        '× (−1)이 180° 회전이므로 × i는 그 절반인 90° 회전이고, 두 번 하면 180° = × (−1)이라 i² = −1이다',
        '복소수 a + bi는 평면 위의 점 (a, b)이고, 더하기는 이동, × i는 원점 중심 90° 회전이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'i⁴ 의 값은?', answer: 1, hint: 'i⁴ = i² × i²', why: 'i⁴ = (−1) × (−1) = 1. 90°를 네 번 돌면 한 바퀴(360°)!' },
      { id: 'p2', badge: 'calc', type: 'num', q: '(2 + 3i) + (1 − 5i) = a + bi 일 때, b는?', answer: -2, hint: 'i끼리 모아.', why: '(2 + 1) + (3 − 5)i = 3 − 2i → b = −2' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'i(3 + 2i) = a + bi 일 때, a는?', answer: -2, hint: '분배하고 i² = −1.', why: 'i(3 + 2i) = 3i + 2i² = −2 + 3i → a = −2. 점 (3, 2)가 90° 돌아서 (−2, 3)!' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '(1 + i)² 은?', options: ['2', '2i', '−2', '2 + 2i'], answer: 1, hint: '(a + b)² = a² + 2ab + b²', why: '1 + 2i + i² = 1 + 2i − 1 = 2i' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '이차방정식 x² + 4 = 0 의 근은?', options: ['x = ±2', 'x = ±2i', 'x = ±4i', '복소수에서도 근이 없다'], answer: 1, hint: 'x² = −4. 제곱해서 −4가 되는 수는?', why: '(2i)² = 4i² = −4, (−2i)² = −4 → x = ±2i' },
      { id: 'p6', badge: 'apply', type: 'num', q: '게임 로봇이 점 (4, 1)에 있어. “× i” 명령은 원점을 중심으로 90° 돌리기야. 명령을 세 번 받으면 로봇의 x좌표는?', answer: 1, hint: '(4, 1) → (−1, 4) → … 한 번씩 돌려 봐.', why: '(4, 1) → (−1, 4) → (−4, −1) → (1, −4). 식으로는 (4 + i)·i³ = (4 + i)(−i) = 1 − 4i' },
      { id: 'p7', badge: 'apply', type: 'num', q: '1에서 출발해 × i 를 102번 하면 어떤 수가 될까?', answer: -1, hint: '4번마다 제자리(한 바퀴). 102를 4로 나눈 나머지는?', why: '102 = 4 × 25 + 2 → i¹⁰² = i² = −1' },
    ],
  };
})();
