/* Lv5-7 일차함수와 기울기 y = ax + b */
(function () {
  const { h, s } = M;

  const CSS = `
.lf-road { fill: var(--paper); stroke: var(--line); stroke-width: 2; }
.lf-lane { stroke: var(--line); stroke-width: 3; stroke-dasharray: 14 10; }
.lf-km { font-size: 13px; fill: var(--muted); text-anchor: middle; }
.lf-kmtick { stroke: var(--muted); stroke-width: 1.5; }
.lf-car { fill: var(--sun); stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; }
.lf-win { fill: var(--card); stroke: var(--ink); stroke-width: 1.5; }
.lf-wheel { fill: var(--ink); }
.lf-sign { fill: var(--ink); }
.lf-signtxt { font-size: 10px; font-weight: 700; fill: var(--sun); text-anchor: middle; }
.lf-hit { fill: transparent; stroke: none; }
.lf-meter { fill: var(--ink); }
.lf-metertxt { font: 700 18px var(--font-math); fill: var(--sun); text-anchor: middle; }
.lf-grid line { stroke: var(--grid); stroke-width: 1; }
.lf-ax { stroke: var(--muted); stroke-width: 1.5; }
.lf-lbl { font-size: 11px; fill: var(--muted); }
.lf-pt { fill: var(--A); stroke: var(--card); stroke-width: 2; }
.lf-pt.now { fill: var(--sun); stroke: var(--ink); }
.lf-base { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.lf-step { fill: none; stroke-width: 3; stroke-linecap: round; }
.lf-step.run { stroke: var(--B); } .lf-step.rise { stroke: var(--A); }
.lf-step.faint { opacity: .3; stroke-width: 2; }
.lf-tlbl { font: italic 700 16px var(--font-math); }
.lf-tlbl.a { fill: var(--A); } .lf-tlbl.b { fill: var(--B); } .lf-tlbl.c { fill: var(--C); }
.lf-tgt { fill: var(--card); stroke: var(--no); stroke-width: 3; }
.lf-icpt { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.lf-ok { color: var(--ok); font-weight: 700; }
.lf-hook { max-width: 460px; width: 100%; justify-self: center; }
.lf-big { font-size: 15px; font-weight: 700; text-anchor: middle; }
.lf-f [data-sym="x"], .lf-f [data-sym="y"] { color: var(--ink); }
.lf-diff td { color: var(--A); font-weight: 600; }
.vt td.lf-cur { background: var(--hi-soft); font-weight: 700; }
`;
  if (!document.getElementById('lf-style')) document.head.append(h('style', { id: 'lf-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const setHTML = (el, html) => {
    el.innerHTML = html;
    M.keepMath(el);
  };
  const won = (v) => v.toLocaleString('ko-KR') + '원';
  /** y = ax + b 를 읽기 좋게 */
  const lineTxt = (a, b, html = true) => {
    const A = a === 0 ? '' : a === 1 ? 'x' : a === -1 ? '−x' : `${M.fmt(a)}x`;
    const B = b === 0 ? '' : (A ? (b > 0 ? ' + ' : ' − ') : b < 0 ? '−' : '') + M.fmt(Math.abs(b));
    const body = A + B || '0';
    return html ? `<i>y</i> = ${body.replace(/x/g, '<i>x</i>')}` : `y = ${body}`;
  };

  function taxi(x, y) {
    return s(
      'g',
      { transform: `translate(${x} ${y})` },
      s('rect', { x: -10, y: -40, width: 20, height: 9, rx: 2, class: 'lf-sign' }),
      s('text', { x: 0, y: -32.5, class: 'lf-signtxt' }, 'TAXI'),
      s('path', { d: 'M-36 -6 v-14 q0-6 6-7 l10-1 l8-10 h26 l10 10 l10 1 q6 1 6 7 v14 z', class: 'lf-car' }),
      s('rect', { x: -10, y: -34, width: 9, height: 9, rx: 1, class: 'lf-win' }),
      s('rect', { x: 2, y: -34, width: 9, height: 9, rx: 1, class: 'lf-win' }),
      s('circle', { cx: -20, cy: -4, r: 6, class: 'lf-wheel' }),
      s('circle', { cx: 20, cy: -4, r: 6, class: 'lf-wheel' })
    );
  }

  /* ① 궁금증 */
  function hook(el, ctx) {
    const svg = s(
      'svg',
      { viewBox: '0 0 420 160', class: 'lf-hook', role: 'img', 'aria-label': '택시 요금: 기본요금 4000원, 1 km마다 1000원' },
      s('rect', { x: 10, y: 100, width: 400, height: 46, rx: 6, class: 'lf-road' }),
      s('line', { x1: 20, x2: 400, y1: 123, y2: 123, class: 'lf-lane' }),
      taxi(110, 118),
      s('rect', { x: 210, y: 14, width: 190, height: 70, rx: 10, class: 'lf-meter' }),
      s('text', { x: 305, y: 42, class: 'lf-metertxt' }, '기본 4,000원'),
      s('text', { x: 305, y: 70, class: 'lf-metertxt' }, '+ 1 km마다 1,000원')
    );
    el.append(
      h('p', { class: 'lead' }, '택시를 타면 일단 기본요금 4000원이 붙고, 1 km 갈 때마다 1000원씩 올라간대.'),
      h('figure', { class: 'fig lf-hook' }, svg),
      h('p', null, '학원까지 5 km 가는 요금이 9000원이었어. 그럼 두 배 거리인 10 km를 가면 요금도 두 배인 18000원일까?')
    );
    M.predict(el, ctx, 'guess', '10 km 요금은 5 km 요금(9000원)의…', ['정확히 두 배', '두 배보다 적다', '두 배보다 많다']);
  }

  /* ② 만지기: 택시를 끌며 요금 기록 */
  function concrete(el, ctx) {
    const RX = (k) => 40 + k * 44; // km → 도로 px
    let km = 0;
    const seen = new Set([0]);
    const road = s('svg', { viewBox: '0 0 420 142', role: 'img', 'aria-label': '택시를 끌어 옮기는 도로' });
    const roadBase = s(
      'g',
      null,
      s('rect', { x: 10, y: 70, width: 400, height: 46, rx: 6, class: 'lf-road' }),
      s('line', { x1: 20, x2: 400, y1: 93, y2: 93, class: 'lf-lane' }),
      Array.from({ length: 9 }, (_, k) => [s('line', { x1: RX(k), x2: RX(k), y1: 116, y2: 124, class: 'lf-kmtick' }), s('text', { x: RX(k), y: 139, class: 'lf-km' }, k === 0 ? '0 km' : k)])
    );
    const carG = s('g', { class: 'lf-cargrab' });
    const meterG = s('g');
    road.append(roadBase, meterG, carG);

    const W = 420,
      H = 240;
    const GX = (k) => 46 + k * 44,
      GY = (v) => 210 - v * 15; // v: 천 원
    const chart = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '거리와 요금 그래프' });
    const grid = s('g', { class: 'lf-grid' });
    for (let k = 0; k <= 8; k++) grid.append(s('line', { x1: GX(k), x2: GX(k), y1: GY(13), y2: GY(0) }));
    for (let v = 0; v <= 13; v++) grid.append(s('line', { x1: GX(0), x2: GX(8.4), y1: GY(v), y2: GY(v) }));
    const axes = s(
      'g',
      null,
      s('line', { x1: GX(0), x2: GX(8.5), y1: GY(0), y2: GY(0), class: 'lf-ax' }),
      s('line', { x1: GX(0), x2: GX(0), y1: GY(0), y2: GY(13.3), class: 'lf-ax' }),
      Array.from({ length: 9 }, (_, k) => s('text', { x: GX(k), y: GY(0) + 16, class: 'lf-lbl', 'text-anchor': 'middle' }, k)),
      [0, 2, 4, 6, 8, 10, 12].map((v) => s('text', { x: GX(0) - 6, y: GY(v) + 4, class: 'lf-lbl', 'text-anchor': 'end' }, v ? v + '천' : '0')),
      s('text', { x: GX(8.4), y: GY(0) - 6, class: 'lf-lbl', 'text-anchor': 'end' }, '거리(km)'),
      s('text', { x: GX(0) + 6, y: GY(13) + 4, class: 'lf-lbl' }, '요금(원)')
    );
    const pts = s('g');
    chart.append(grid, axes, pts);

    const readout = h('p', { class: 'readout' });
    const tableWrap = h('div', { class: 'table-wrap' });
    const q = h('div', { class: 'checkpoint', style: { display: 'none' } });

    function draw() {
      put(carG, taxi(RX(km), 112), s('rect', { x: RX(km) - 44, y: 60, width: 88, height: 62, class: 'lf-hit' }));
      const fare = 4000 + 1000 * km;
      put(meterG, s('rect', { x: 120, y: 6, width: 180, height: 40, rx: 8, class: 'lf-meter' }), s('text', { x: 210, y: 33, class: 'lf-metertxt' }, won(fare)));
      seen.add(km);
      const ks = [...seen].sort((a, b) => a - b);
      put(
        pts,
        ks.map((k) => s('circle', { cx: GX(k), cy: GY(4 + k), r: k === km ? 9 : 7, class: k === 0 ? 'lf-base' : 'lf-pt' + (k === km ? ' now' : '') }))
      );
      setHTML(readout, `<b>${km} km</b> → 요금 = <span class="nw">4000 + 1000 × ${km} = <b>${won(fare)}</b></span>`);
      tableWrap.replaceChildren(
        h(
          'table',
          { class: 'vt' },
          h('tr', null, h('th', null, '거리(km)'), ks.map((k) => h('td', { class: k === km ? 'lf-cur' : '' }, k))),
          h('tr', null, h('th', null, '요금(천 원)'), ks.map((k) => h('td', { class: k === km ? 'lf-cur' : '' }, 4 + k)))
        )
      );
      if (seen.size >= 5 && q.style.display === 'none') {
        q.style.display = '';
        M.polish(q);
      }
    }
    M.draggable(carG, road, { onMove: (p) => ((km = M.clamp(Math.round((p.x - 40) / 44), 0, 8)), draw()) });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '그래프의 점들이 어떻게 늘어서 있어? 1 km 더 갈 때마다 요금은?'),
      h(
        'div',
        { class: 'options' },
        ['한 줄(직선)로 서고, 1 km마다 1000원씩 똑같이 오른다', '점점 가파르게 오른다', '들쭉날쭉하다'].map((o, i) =>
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
                    ? '맞아! 오른쪽으로 1칸 갈 때마다 위로 똑같이 1칸(1000원). 그래서 점들이 계단처럼 일정하게 올라가 <b>직선</b>이 돼. 그리고 0 km에서 이미 4000원(초록 점)에서 출발하지.'
                    : '표에서 요금끼리 빼 봐. 4 → 5 → 6 … 얼마씩 늘어?'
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
      h('p', { class: 'lead' }, '택시를 손가락으로 끌어 도로 위를 달려 봐. 거리마다 요금이 아래 그래프에 점으로 찍혀. 여러 곳에 세워 보자.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, road, chart), h('div', { class: 'controls' }, readout, tableWrap)),
      q
    );
    draw();
  }

  /* ③ 보기: 기울기 삼각형 */
  function pictorial(el, ctx) {
    const P = M.plane({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, width: 400, labelEvery: 2 });
    const { svg, X, Y } = P;
    const tgt = s('g'),
      steps = s('g'),
      lineG = s('g');
    const hB = s('circle', { r: 16, class: 'handle b' });
    const hA = s('circle', { r: 16, class: 'handle a' });
    svg.append(tgt, lineG, steps, hB, hA);
    let a = 1,
      b = 0;

    const goals = [
      { a: 2, b: -1, text: '빨간 점선과 딱 겹치게 만들어 봐.' },
      { a: -0.5, b: 3, text: '이번엔 내려가는 점선! 딱 겹치게.' },
      { a: -2, b: 1, pts: [[-2, 5], [2, -3]], text: '두 빨간 점 (−2, 5)와 (2, −3)을 모두 지나는 직선을 만들어 봐.' },
    ];
    let gi = 0;
    let done = !!ctx.rec.badges.draw;
    if (done) gi = goals.length;

    const sa = M.slider({ id: 'lf-a', sym: 'a', label: '기울기', min: -4, max: 4, step: 0.5, value: a, color: '--A', onInput: (v) => ((a = v), draw()) });
    const sb = M.slider({ id: 'lf-b', sym: 'b', label: 'y절편', min: -5, max: 5, step: 1, value: b, color: '--B', onInput: (v) => ((b = v), draw()) });
    const eq = h('div', { class: 'formula live' });
    const mission = h('div', { class: 'mission' });
    const tableWrap = h('div', { class: 'table-wrap' });
    const readout = h('p', { class: 'readout' });

    function drawTarget() {
      const G = goals[gi];
      if (!G) return put(tgt);
      put(
        tgt,
        G.pts ? G.pts.map(([x, y]) => s('circle', { cx: X(x), cy: Y(y), r: 8, class: 'lf-tgt' })) : s('path', { d: P.fnPath((x) => G.a * x + G.b), class: 'curve target' })
      );
    }
    function draw() {
      put(lineG, s('path', { d: P.fnPath((x) => a * x + b), class: 'curve main' }));
      // 계단: x = -3..2 에서 오른쪽 1, 위로 a
      const st = [];
      for (let k = -4; k <= 4; k++) {
        const y0 = a * k + b;
        if (Math.abs(y0) > 6.5 || Math.abs(y0 + a) > 6.5) continue;
        const faint = k !== 1 ? ' faint' : '';
        st.push(
          s('line', { x1: X(k), y1: Y(y0), x2: X(k + 1), y2: Y(y0), class: 'lf-step run' + faint }),
          s('line', { x1: X(k + 1), y1: Y(y0), x2: X(k + 1), y2: Y(y0 + a), class: 'lf-step rise' + faint })
        );
      }
      st.push(
        Math.abs(a + b) <= 6 && Math.abs(2 * a + b) <= 6.5
          ? [
              s('text', { x: X(1.5), y: Y(a + b) + (a >= 0 ? 20 : -9), class: 'lf-tlbl b', 'text-anchor': 'middle' }, '1'),
              a !== 0 ? s('text', { x: X(2) + 8, y: Y(b + 1.5 * a) + 5, class: 'lf-tlbl a' }, M.fmt(a)) : '',
            ]
          : ''
      );
      put(steps, st);
      M.attr(hB, { cx: X(0), cy: Y(b) });
      M.attr(hA, { cx: X(1), cy: Y(b + a) });
      sa.set(a);
      sb.set(b);
      eq.innerHTML = lineTxt(a, b).replace(/(<i>x<\/i>)/, '$1').replace(/^(<i>y<\/i> = )(−?[\d.]*)(<i>x<\/i>)/, '$1<span class="a">$2</span>$3');
      const xs = [-2, -1, 0, 1, 2, 3];
      tableWrap.replaceChildren(
        h(
          'table',
          { class: 'vt' },
          h('tr', null, h('th', null, 'x'), xs.map((x) => h('td', { class: x === 0 ? 'lf-cur' : '' }, M.fmt(x)))),
          h('tr', null, h('th', null, 'y'), xs.map((x) => h('td', { class: x === 0 ? 'lf-cur' : '' }, M.fmt(a * x + b)))),
          h('tr', { class: 'lf-diff' }, h('th', null, '늘어난 양'), h('td', null, ''), xs.slice(1).map(() => h('td', null, (a >= 0 ? '+' : '') + M.fmt(a))))
        )
      );
      setHTML(
        readout,
        `오른쪽으로 <b class="b">1</b>칸 갈 때마다 ${a > 0 ? '위로' : a < 0 ? '아래로' : '위아래로'} <b class="a">${M.fmt(Math.abs(a))}</b>칸 → 기울기 <b class="a">${M.fmt(a)}</b>. ` +
          `x = 0일 때 y = <b class="b">${M.fmt(b)}</b> → y절편 <b class="b">${M.fmt(b)}</b>.`
      );
      check();
      requestAnimationFrame(() => M.fitFormulas(el));
    }
    function check() {
      const G = goals[gi];
      if (G && a === G.a && b === G.b) {
        gi++;
        M.toast(gi < goals.length ? `${gi}번 성공! 다음 목표로` : '세 목표 모두 성공!');
        if (gi === goals.length && !done) {
          done = true;
          ctx.award('draw');
        }
        drawTarget();
      }
      drawMission();
    }
    function drawMission() {
      const G = goals[gi];
      mission.innerHTML = G
        ? `<b>미션 ${gi + 1}/3</b> ${G.text} 파란 점(기울기)과 주황 점(y절편)을 끌거나 슬라이더를 써.`
        : '<b>미션 완료!</b> 기울기는 “오른쪽 1칸에 위로 몇 칸”, y절편은 “y축과 만나는 높이”. 두 점이 주어지면 (y 차이) ÷ (x 차이)로 기울기를 구할 수 있어: (−3 − 5) ÷ (2 − (−2)) = −2.';
      M.keepMath(mission);
    }
    M.draggable(hB, svg, { onMove: (p) => ((b = M.clamp(Math.round(6 - p.y / P.unit), -5, 5)), draw()) });
    M.draggable(hA, svg, { onMove: (p) => ((a = M.clamp(Math.round((6 - p.y / P.unit - b) * 2) / 2, -4, 4)), draw()) });

    el.append(
      h('p', { class: 'lead' }, '주황 점은 y축 위에서, 파란 점은 x = 1 위에서 위아래로 끌 수 있어. 직선과 계단, 식, 표가 함께 움직여.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, eq, sa, sb, readout, tableWrap))
    );
    drawTarget();
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula lf-f',
      html: '<span data-sym="y"><i>y</i></span> = <span data-sym="a"><i>a</i></span><span data-sym="x"><i>x</i></span> + <span data-sym="b"><i>b</i></span>',
    });
    const P = M.plane({ xmin: -3, xmax: 4, ymin: -2, ymax: 8, width: 300, labelEvery: 2, cls: 'linkfig' });
    const { svg: fig, X, Y } = P;
    fig.setAttribute('aria-label', 'y = 2x + 1 의 그래프와 기울기 삼각형');
    fig.append(
      s('path', { d: P.fnPath((x) => 2 * x + 1), class: 'curve main', 'data-sym': 'y x' }),
      s('line', { x1: X(1), y1: Y(3), x2: X(2), y2: Y(3), class: 'lf-step run', 'data-sym': 'a x' }),
      s('line', { x1: X(2), y1: Y(3), x2: X(2), y2: Y(5), class: 'lf-step rise', 'data-sym': 'a y' }),
      s('text', { x: X(1.5), y: Y(3) + 18, class: 'lf-tlbl b', 'text-anchor': 'middle', 'data-sym': 'a' }, '1'),
      s('text', { x: X(2) + 8, y: Y(4) + 5, class: 'lf-tlbl a', 'data-sym': 'a' }, '2'),
      s('circle', { cx: X(0), cy: Y(1), r: 7, class: 'lf-icpt', 'data-sym': 'b' }),
      s('text', { x: X(0) - 10, y: Y(1) - 8, class: 'lf-tlbl c', 'text-anchor': 'end', 'data-sym': 'b' }, '(0, 1)')
    );
    const note = h('p', { class: 'sym-note' }, '식의 기호를 눌러 봐. 그래프 y = 2x + 1 에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">a</b> = 기울기: x가 1 늘 때 y가 늘어나는 양. 여기선 오른쪽 1칸에 위로 2칸 → a = 2. 음수면 오른쪽 아래로 내려가.',
        b: '<b class="b">b</b> = y절편: x = 0일 때의 y, 즉 직선이 y축과 만나는 높이. 택시의 기본요금 같은 “출발값”이야.',
        x: '<b>x</b>: 내가 고르는 값(거리, 시간…). x가 1씩 늘 때마다 y는 a씩 똑같이 늘어.',
        y: '<b>y</b>: x에 따라 정해지는 값. (x, y)를 모두 찍으면 직선이 돼.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “두 배보다 적다”고 예측했지? 정답! y = 1000x + 4000 에서 10 km는 14000원. 거리에 비례하는 1000x 부분만 두 배가 되고, 기본요금 b = 4000은 그대로라서야.'
          : '궁금증 단계의 답: y = 1000x + 4000 → 5 km는 9000원, 10 km는 14000원. 두 배(18000원)보다 적어. 기본요금 b는 거리가 늘어도 그대로니까 두 배가 되지 않아. (b = 0인 정비례 y = ax 일 때만 딱 두 배!)';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'b' }, 'b'), '에서 출발해서, x가 1 늘 때마다 y가 ', h('b', { class: 'a' }, 'a'), '씩 ', h('b', null, '똑같이'), ' 늘어나는 관계.'),
      h('h3', null, '기울기 구하기'),
      h('div', { class: 'formula', html: '기울기 <i>a</i> = <span class="frac"><span class="num">(<i>y</i>의 증가량)</span><span class="den">(<i>x</i>의 증가량)</span></span> = <span class="frac"><span class="num"><i>y</i>₂ − <i>y</i>₁</span><span class="den"><i>x</i>₂ − <i>x</i>₁</span></span>' }),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<i>a</i> &gt; 0 이면 오른쪽 위로, <i>a</i> &lt; 0 이면 오른쪽 아래로. |<i>a</i>|가 클수록 가파름.' }),
        h('li', { html: '<i>b</i> = 0 이면 <span class="formula inline"><i>y</i> = <i>ax</i></span> (정비례, L4-07). 일차함수는 정비례 그래프를 위아래로 <i>b</i>만큼 옮긴 것.' }),
        h('li', { html: '표에서 <i>y</i>의 차이가 늘 같으면 일차함수. 그 차이가 바로 기울기!' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 이차함수의 그래프(L6-04)에서는 기울기가 일정하지 않고 계속 변해. 직선의 방정식과 수직 조건(L7-06)도 이 기울기로 시작해.')
    );
    pick(null);
  }

  M.concepts['L5-07'] = {
    prereq: ['L4-06', 'L4-07'],
    steps: {
      hook: { goal: '택시 요금에서 출발. 거리가 두 배면 요금도 두 배일까?', render: hook },
      concrete: { goal: '택시를 직접 끌고 다니며 거리와 요금을 그래프에 찍어 봐.', render: concrete },
      pictorial: { goal: '기울기와 y절편을 바꾸면서 직선, 계단, 식, 표가 함께 변하는 걸 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! y = ax + b 의 a와 b가 그래프의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “y = ax + b 에서 a가 기울기, b가 y절편이라는데 그게 무슨 뜻이야? 그리고 왜 그래프가 꼭 직선이야?”라고 물어. 택시 요금 같은 예를 들어 설명해 줘.',
      starter: 'x가 1 늘어날 때마다…',
      keyIdeas: [
        '기울기 a는 x가 1 늘어날 때 y가 늘어나는 양이고, 어디서 재도 같다 (y의 증가량 ÷ x의 증가량)',
        'y절편 b는 x = 0일 때의 값, 즉 출발값(기본요금)이고 그래프가 y축과 만나는 점이다',
        '변화량이 늘 일정해서 점들이 똑같은 계단을 따라 올라가므로 그래프가 직선이 된다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'y = 3x − 2 에서 x = 4 일 때 y의 값은?', answer: 10, hint: 'x 자리에 4를 넣어.', why: '3 × 4 − 2 = 10' },
      { id: 'p2', badge: 'calc', type: 'num', q: '두 점 (1, 2), (3, 8)을 지나는 직선의 기울기는?', answer: 3, hint: '(y의 증가량) ÷ (x의 증가량)', why: '(8 − 2) ÷ (3 − 1) = 6 ÷ 2 = 3' },
      { id: 'p3', badge: 'calc', type: 'num', q: '기울기가 −2이고 y절편이 5인 직선이 x축과 만나는 점의 x좌표는?', answer: 2.5, hint: 'y = −2x + 5 에서 x축 위의 점은 y = 0이야.', why: '0 = −2x + 5 → x = 2.5' },
      { id: 'p4', badge: 'calc', type: 'choice', q: 'y = −½x + 3 에 대한 설명으로 옳은 것은?', options: ['x가 2 늘면 y는 1 줄어든다', '오른쪽 위로 올라가는 직선이다', 'y절편은 −½이다', '점 (2, 4)를 지난다'], answer: 0, hint: '기울기 −½은 “오른쪽 2칸에 아래로 1칸”이야.', why: '기울기 −½ → x가 2 늘면 y는 1 줄어. y절편은 3이고, x = 2이면 y = 2라서 (2, 4)는 지나지 않아' },
      { id: 'p5', badge: 'apply', type: 'num', q: '어떤 택시는 기본요금 4800원에 1 km마다 900원이 붙어. 요금이 13800원 나왔다면 몇 km를 간 걸까?', answer: 10, unit: 'km', hint: '900x + 4800 = 13800', why: '900x = 9000 → x = 10 km' },
      { id: 'p6', badge: 'apply', type: 'num', q: '길이 20 cm인 양초가 1분에 0.5 cm씩 일정하게 타. 몇 분 뒤에 다 탈까?', answer: 40, unit: '분', hint: 'y = 20 − 0.5x 에서 y = 0', why: '20 − 0.5x = 0 → x = 40분. 기울기 −0.5는 “1분에 0.5 cm씩 줄어든다”는 뜻' },
      { id: 'p7', badge: 'apply', type: 'num', q: '냄비 물의 온도가 처음 15°C였고 2분 뒤 27°C가 됐어. 온도가 일정하게 오른다면 몇 분 뒤에 87°C가 될까?', answer: 12, unit: '분', hint: '먼저 1분에 몇 °C씩 오르는지(기울기)를 구해.', why: '기울기 = (27 − 15) ÷ 2 = 6 → y = 6x + 15. 6x + 15 = 87 → x = 12분' },
    ],
  };
})();
