/* Lv6-2 인수분해 x² + 5x + 6 = (x + 2)(x + 3) */
(function () {
  const { h, s } = M;
  const nw = (t) => `<span class="nw">${t}</span>`;

  if (!document.getElementById('fac-style')) {
    const st = document.createElement('style');
    st.id = 'fac-style';
    st.textContent = `
.tiles .tile.fac-unit { fill: var(--fill-c); stroke: var(--C); }
.tiles .tile.fac-unit.extra { fill: var(--hi-soft); stroke: var(--hi); }
.tiles .tile.bx { cursor: grab; }
.fac-slot { fill: none; stroke: var(--hi); stroke-width: 2; stroke-dasharray: 4 4; }
.fac-tray { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-dasharray: 6 6; }
.fac-traylbl { font-size: 13px; fill: var(--muted); }
.fac-zone { fill: var(--hi-soft); opacity: .55; }
.fac-frame { fill: none; stroke: var(--ok); stroke-width: 4; }
.fac-pick { display: flex; flex-wrap: wrap; gap: 8px; }
.fac-pick .opt { font-family: var(--font-math); font-size: 18px; }
.fac-pick .opt.yes { border-color: var(--ok); background: var(--ok-soft); color: var(--ok); }
.fac-pick .opt.no { border-color: var(--line); color: var(--muted); text-decoration: line-through; }
.formula [data-sym="sum"] { color: var(--hi); }
.formula [data-sym="prod"] { color: var(--C); }
.formula [data-sym="x2"] { color: var(--ink); }
.linkfig .tile { stroke-width: 2; }
.linkfig .tile.x2 { fill: var(--fill-a); stroke: var(--A); }
.linkfig .tile.bx { fill: var(--fill-b); stroke: var(--B); }
.linkfig .tile.fac-unit { fill: var(--fill-c); stroke: var(--C); }
.linkfig [data-sym].lit.tile { stroke-width: 4; }
.fac-root { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.fac-rootlbl { font-family: var(--font-math); font-weight: 700; font-size: 18px; fill: var(--C); paint-order: stroke; stroke: var(--card); stroke-width: 5px; stroke-linejoin: round; }
.fac-arrow { display: grid; gap: 4px; padding: 12px 14px; border-radius: 12px; background: var(--paper); border: 1px solid var(--line); }
.fac-arrow .eqline { font-family: var(--font-math); font-size: 21px; }
.fac-arrow .tag { font-family: var(--font-ui); font-size: 14px; font-weight: 700; color: var(--hi); padding: 0 .4em; }
`;
    document.head.append(st);
  }

  /** x² + bx + c 를 HTML로 */
  const tri = (b, c) => {
    const B = b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}<i>x</i>`;
    const C = c === 0 ? '' : ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}`;
    return `<i>x</i><sup>2</sup>${B}${C}`;
  };
  const fac = (p) => (p === 0 ? '<i>x</i>' : `(<i>x</i> ${p < 0 ? '−' : '+'} ${Math.abs(p)})`);

  /* ① 궁금증 */
  function hook(el, ctx) {
    const X = 96,
      u = 18;
    const bars = [0, 1, 2, 3, 4].map((i) => s('rect', { x: 140 + i * (u + 10), y: 24 + (i % 2) * 14, width: u, height: X, class: 'tile bx' }));
    const units = [0, 1, 2, 3, 4, 5].map((i) => s('rect', { x: 140 + (i % 3) * (u + 10) + (i > 2 ? 14 : 0), y: 152 + Math.floor(i / 3) * (u + 8), width: u, height: u, class: 'tile x2', style: 'fill:var(--fill-c);stroke:var(--C)' }));
    el.append(
      h('p', { class: 'lead' }, '넓이가 x² + 5x + 6인 직사각형이 있어. 가로와 세로는 각각 얼마일까?'),
      h(
        'figure',
        { class: 'fig' },
        s(
          'svg',
          { viewBox: '0 0 360 210', class: 'illus', role: 'img', 'aria-label': 'x² 타일 1개, x 막대 5개, 1 타일 6개' },
          s('rect', { x: 20, y: 30, width: X, height: X, class: 'tile x2' }),
          s('text', { x: 20 + X / 2, y: 30 + X / 2 + 9, class: 'tile-lbl', 'text-anchor': 'middle' }, 'x²'),
          ...bars,
          s('text', { x: 300, y: 92, class: 'small-lbl' }, '5x'),
          ...units,
          s('text', { x: 250, y: 182, class: 'small-lbl' }, '6')
        )
      ),
      h('p', null, '조각은 큰 정사각형(x²) 1개, 긴 막대(x) 5개, 작은 정사각형(1) 6개. 이 조각을 빈틈없이 붙여서 직사각형 하나로 만들 수 있다면, 가로 × 세로로 넓이를 쓸 수 있겠지?')
    );
    M.predict(el, ctx, 'guess', '이 직사각형의 가로와 세로는?', ['x + 1 과 x + 6', 'x + 2 와 x + 3', 'x + 5 와 x + 6', '직사각형을 만들 수 없다']);
  }

  /* ② 만지기: 대수 타일로 직사각형 만들기 */
  function concrete(el, ctx) {
    const X = 120,
      u = 20,
      TY = 292;
    const PROBS = [
      { b: 5, c: 6 },
      { b: 6, c: 8 },
      { b: 7, c: 12 },
    ];
    let P = PROBS[0];
    const svg = s('svg', { viewBox: '-62 -30 356 456', class: 'tiles', role: 'img', 'aria-label': '대수 타일 직사각형 만들기' });
    const back = s('g');
    const unitLayer = s('g');
    const barLayer = s('g');
    const front = s('g');
    svg.append(back, unitLayer, barLayer, front);
    const info = h('div', { class: 'readout' });
    const q = h('div', { class: 'checkpoint', hidden: true });
    let bars = [],
      units = [],
      zone = [],
      order = [],
      drag = null,
      unitsIn = false,
      everDone = false;

    function setup() {
      zone = Array(P.b).fill('tray');
      order = [];
      unitsIn = false;
      bars = Array.from({ length: P.b }, (_, i) => {
        const r = s('rect', { class: 'tile bx', 'data-i': i });
        M.draggable(r, svg, {
          onStart: (p) => {
            drag = { i, p };
            unitsIn = false;
            layout();
          },
          onMove: (p) => {
            drag = { i, p };
            layout();
          },
          onEnd: () => {
            if (!drag) return;
            const z = zoneAt(drag.p);
            order = order.filter((j) => j !== i);
            zone[i] = z;
            if (z !== 'tray') order.push(i);
            drag = null;
            layout();
            if (zone.every((zz) => zz !== 'tray')) fillUnits();
          },
        });
        return r;
      });
      units = Array.from({ length: P.c }, () => s('rect', { width: u - 2, height: u - 2, class: 'tile fac-unit' }));
      barLayer.replaceChildren(...bars);
      unitLayer.replaceChildren(...units);
      layout();
    }
    const zoneAt = (p) => {
      if (p.y > TY - 14) return 'tray';
      return p.x - X >= p.y - X ? 'right' : 'bottom';
    };
    const counts = () => {
      const right = order.filter((i) => zone[i] === 'right');
      const bottom = order.filter((i) => zone[i] === 'bottom');
      return { right, bottom, k: right.length, m: bottom.length };
    };
    const trayUnit = (j) => [182 + (j % 4) * 24, TY + 4 + Math.floor(j / 4) * 24];

    function layout(tUnits = unitsIn ? 1 : 0) {
      const { right, bottom, k, m } = counts();
      bars.forEach((r, i) => {
        let x, y, w, hh;
        if (drag && drag.i === i) {
          const z = zoneAt(drag.p);
          const horiz = z === 'bottom';
          w = horiz ? X : u;
          hh = horiz ? u : X;
          x = drag.p.x - w / 2;
          y = drag.p.y - hh / 2;
        } else if (zone[i] === 'right') {
          const j = right.indexOf(i);
          [x, y, w, hh] = [X + j * u, 0, u, X];
        } else if (zone[i] === 'bottom') {
          const j = bottom.indexOf(i);
          [x, y, w, hh] = [0, X + j * u, X, u];
        } else [x, y, w, hh] = [i * 25, TY, u, X];
        M.attr(r, { x, y, width: w, height: hh });
      });
      const slots = [];
      for (let j = 0; j < m; j++) for (let i = 0; i < k; i++) slots.push([X + i * u, X + j * u]);
      units.forEach((r, j) => {
        const from = trayUnit(j);
        const to = j < slots.length ? slots[j] : from;
        const x = from[0] + (to[0] - from[0]) * tUnits + 1,
          y = from[1] + (to[1] - from[1]) * tUnits + 1;
        M.attr(r, { x, y });
        r.classList.toggle('extra', tUnits === 1 && j >= slots.length);
      });
      const W = X + k * u,
        H = X + m * u;
      const done = unitsIn && zone.every((z) => z !== 'tray') && k * m === P.c;
      back.replaceChildren(
        s('rect', { x: X, y: 0, width: 7 * u, height: X, class: 'fac-zone', style: drag ? '' : 'opacity:0' }),
        s('rect', { x: 0, y: X, width: X, height: 7 * u, class: 'fac-zone', style: drag ? '' : 'opacity:0' }),
        s('rect', { x: -8, y: TY - 10, width: 300, height: X + 20, rx: 10, class: 'fac-tray' }),
        s('rect', { x: 0, y: 0, width: X, height: X, class: 'tile x2' }),
        s('text', { x: X / 2, y: X / 2 + 9, class: 'tile-lbl', 'text-anchor': 'middle' }, 'x²'),
        ...(unitsIn ? slots.slice(P.c).map(([x, y]) => s('rect', { x: x + 1, y: y + 1, width: u - 2, height: u - 2, class: 'fac-slot' })) : []),
        s('text', { x: 286, y: TY - 16, class: 'fac-traylbl', 'text-anchor': 'end' }, '조각 상자')
      );
      front.replaceChildren(
        done ? s('rect', { x: 0, y: 0, width: W, height: H, class: 'fac-frame' }) : null,
        s('text', { x: W / 2, y: -10, class: 'side-lbl' + (done ? ' hl' : ''), 'text-anchor': 'middle' }, k ? `x + ${k}` : 'x'),
        s('text', { x: -10, y: H / 2 + 6, class: 'side-lbl' + (done ? ' hl' : ''), 'text-anchor': 'end' }, m ? `x + ${m}` : 'x')
      );
      drawInfo(k, m, done);
    }

    function drawInfo(k, m, done) {
      const left = zone.filter((z) => z === 'tray').length;
      let msg;
      if (left > 0)
        msg = `막대 <b class="b">${left}개</b>가 아직 상자에 있어. 큰 정사각형의 <b>오른쪽</b>이나 <b>아래</b>로 끌어다 붙여 봐.`;
      else if (!unitsIn) msg = '작은 타일을 채우는 중…';
      else if (k * m === P.c) msg = `딱 맞았어! 빈칸도 남는 타일도 없어.<br>가로 <b>${nw(`x + ${k}`)}</b>, 세로 <b>${nw(`x + ${m}`)}</b> → ${nw(`${tri(P.b, P.c)} = ${fac(k)}${fac(m)}`)}`;
      else if (k * m < P.c) msg = `모서리 칸은 ${k} × ${m} = <b>${k * m}칸</b>인데 작은 타일은 <b>${P.c}개</b>. <b>${P.c - k * m}개</b>가 남아서 직사각형이 안 돼. 막대를 다르게 나눠 봐.`;
      else msg = `모서리 칸은 ${k} × ${m} = <b>${k * m}칸</b>인데 작은 타일은 <b>${P.c}개</b>뿐. <b>${k * m - P.c}칸</b>이 비어. 막대를 다르게 나눠 봐.`;
      info.innerHTML = `<div class="formula inline">${tri(P.b, P.c)}</div><p>${msg}</p>`;
      if (done && !everDone) {
        everDone = true;
        q.hidden = false;
        M.toast('직사각형 완성!');
      }
    }

    async function fillUnits() {
      if (unitsIn) return;
      await M.tween(700, (t) => layout(t));
      unitsIn = true;
      layout();
    }

    const picks = h(
      'div',
      { class: 'options' },
      PROBS.map((pr, i) =>
        h('button', {
          class: 'opt' + (i === 0 ? ' picked' : ''),
          type: 'button',
          html: tri(pr.b, pr.c),
          onclick: (e) => {
            picks.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
            e.currentTarget.classList.add('picked');
            P = pr;
            setup();
          },
        })
      )
    );
    const reset = h('button', { class: 'btn ghost', type: 'button', onclick: setup }, '처음부터');

    const fb = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), 'x² + 5x + 6 에서 막대 5개를 2개와 3개로 나눴을 때만 작은 타일 6개가 딱 맞았지? 2와 3은 5, 6과 어떤 관계일까?'),
      h(
        'div',
        { class: 'options' },
        ['2 + 3 = 5 이고 2 × 3 = 6', '2 + 3 = 6 이고 2 × 3 = 5', '아무 관계 없다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                fb.innerHTML =
                  i === 0
                    ? '맞아! 막대는 두 쪽으로 나뉘니까 <b>합</b>이 5, 모서리는 가로 × 세로라서 <b>곱</b>이 6. “곱해서 6, 더해서 5”인 두 수를 찾으면 돼.'
                    : '그림을 다시 봐. 막대 개수(5)는 오른쪽 + 아래, 모서리 칸 수(6)는 오른쪽 × 아래야.';
                M.keepMath(fb);
              },
            },
            o
          )
        )
      ),
      fb
    );

    el.append(
      h('p', { class: 'lead' }, '파란 x² 타일은 붙어 있어. 주황 막대를 상자에서 끌어다 오른쪽이나 아래에 붙여 봐. 막대를 다 붙이면 초록 1 타일이 모서리를 채우러 와.'),
      picks,
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, info, h('div', { class: 'row' }, reset))),
      q
    );
    setup();
  }

  /* ③ 보기: 곱-합 찾기 + 그래프의 x절편 */
  function pictorial(el, ctx) {
    const MISSION = [
      { b: 7, c: 12 },
      { b: -1, c: -6 },
    ];
    const EXTRA = [
      { b: -6, c: 8 },
      { b: 1, c: -12 },
      { b: 0, c: -9 },
      { b: 6, c: 9 },
    ];
    let mi = 0,
      ei = -1;
    let missionDone = !!ctx.rec.badges.draw;
    const solvedM = [false, false];
    const pl = M.plane({ xmin: -6, xmax: 6, ymin: -10, ymax: 8, width: 360, labelEvery: 2 });
    const curve = s('path', { class: 'curve main' });
    const roots = s('g');
    pl.svg.append(curve, roots);
    const head = h('div', { class: 'formula live' });
    const pairs = h('div', { class: 'fac-pick' });
    const tried = h('table', { class: 'vt' });
    const read = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const nextBtn = h('button', { class: 'btn primary', type: 'button', hidden: true }, '다음 식 →');
    let rows = [],
      solved = false;

    const cur = () => (ei >= 0 ? EXTRA[ei] : MISSION[mi]);
    function pairsOf(c) {
      const out = [];
      const ac = Math.abs(c);
      if (c === 0) return out;
      for (let p = 1; p * p <= ac; p++) {
        if (ac % p) continue;
        const qq = ac / p;
        if (c > 0) out.push([p, qq], [-p, -qq]);
        else {
          out.push([p, -qq]);
          if (p !== qq) out.push([-p, qq]);
        }
      }
      return out;
    }
    const sg = (v) => (v < 0 ? `(${M.fmt(v)})` : String(v));

    function load() {
      const { b, c } = cur();
      solved = false;
      rows = [];
      head.innerHTML = `${tri(b, c)} = (<i>x</i> + ?)(<i>x</i> + ?)`;
      curve.setAttribute('d', pl.fnPath((x) => x * x + b * x + c));
      roots.replaceChildren();
      nextBtn.hidden = true;
      pairs.replaceChildren(
        ...pairsOf(c).map(([p, qq]) =>
          h('button', {
            class: 'opt',
            type: 'button',
            html: `${M.fmt(p)}, ${M.fmt(qq)}`,
            onclick: (e) => tryPair(p, qq, e.currentTarget),
          })
        )
      );
      drawTried();
      read.innerHTML = `곱해서 <b class="c">${M.fmt(c)}</b>이 되는 두 수 후보야. 그중 더해서 <b class="b">${M.fmt(b)}</b>이 되는 짝을 눌러 봐.`;
      M.keepMath(read);
      drawMission();
      requestAnimationFrame(() => M.fitFormulas(el));
    }
    function drawTried() {
      tried.replaceChildren(
        h('tr', null, h('th', null, '두 수'), h('th', null, '곱'), h('th', null, '합')),
        ...rows.map(([p, qq, ok]) => h('tr', null, h('td', null, `${M.fmt(p)}, ${M.fmt(qq)}`), h('td', null, M.fmt(p * qq)), h('td', { class: ok ? 'ok' : '' }, M.fmt(p + qq) + (ok ? ' ✓' : ''))))
      );
    }
    function tryPair(p, qq, btn) {
      if (solved) return;
      const { b, c } = cur();
      const ok = p + qq === b;
      if (!rows.some((r) => r[0] === p && r[1] === qq)) rows.push([p, qq, ok]);
      drawTried();
      btn.classList.add(ok ? 'yes' : 'no');
      if (!ok) {
        read.innerHTML = `${nw(`${sg(p)} × ${sg(qq)} = ${M.fmt(c)}`)} 곱은 맞는데, 합이 ${nw(`${sg(p)} + ${sg(qq)} = ${M.fmt(p + qq)}`)}. 우리는 합이 <b class="b">${M.fmt(b)}</b>인 짝이 필요해.`;
        return;
      }
      solved = true;
      const [r1, r2] = [-p, -qq].sort((x, y) => x - y);
      head.innerHTML = `${tri(b, c)} = ${fac(p)}${fac(qq)}`;
      roots.replaceChildren(
        ...[r1, r2].filter((v, i, a) => a.indexOf(v) === i).map((r, i, a) =>
          s('g', null, s('circle', { cx: pl.X(r), cy: pl.Y(0), r: 8, class: 'fac-root' }), s('text', { x: pl.X(r) + (a.length === 2 ? (i === 0 ? -6 : 6) : 0), y: pl.Y(0) - 14, class: 'fac-rootlbl', 'text-anchor': a.length === 2 ? (i === 0 ? 'end' : 'start') : 'middle' }, M.fmt(r)))
        )
      );
      read.innerHTML =
        `찾았다! 곱 ${M.fmt(c)}, 합 ${M.fmt(b)} → ${nw(`${tri(b, c)} = ${fac(p)}${fac(qq)}`)}<br>` +
        `그래서 ${nw(`${fac(p)}${fac(qq)} = 0`)} 이 되는 건 ${nw(`<i>x</i> = ${M.fmt(r1)}`)}${r1 !== r2 ? ` 또는 ${nw(`<i>x</i> = ${M.fmt(r2)}`)}` : ' (하나)'}. 그래프가 x축과 만나는 곳(초록 점)과 똑같지?`;
      M.keepMath(read);
      if (ei < 0) {
        solvedM[mi] = true;
        if (!missionDone && solvedM.every(Boolean)) {
          missionDone = true;
          ctx.award('draw');
        }
      }
      drawMission();
      nextBtn.hidden = false;
      requestAnimationFrame(() => M.fitFormulas(el));
    }
    function drawMission() {
      const ms = MISSION.map((m, i) => `${nw(tri(m.b, m.c))} ${solvedM[i] ? '✓' : ''}`).join(', ');
      mission.innerHTML = missionDone
        ? `<b>미션 완료!</b> 곱–합으로 인수분해하는 법을 찾았어. ‘다음 식’으로 더 연습해 봐. (${nw('x² − 9')}처럼 x항이 없으면 합이 0!)`
        : `<b>미션</b> 두 식을 인수분해해 봐: ${ms}`;
    }
    nextBtn.addEventListener('click', () => {
      if (ei < 0 && mi === 0 && !solvedM[1]) mi = 1;
      else ei = (ei + 1) % EXTRA.length;
      load();
    });

    el.append(
      h('p', { class: 'lead' }, '타일에서 찾은 규칙: 곱하면 상수항, 더하면 x의 계수인 두 수. 음수까지 넣어서 짝을 찾아 보자. 함께 있는 그래프는 같은 식의 그래프야.'),
      h(
        'div',
        { class: 'split' },
        h('div', { class: 'controls' }, mission, head, pairs, read, h('div', { class: 'row' }, nextBtn), h('div', { class: 'table-wrap' }, tried)),
        h('figure', { class: 'fig' }, pl.svg, h('figcaption', { class: 'muted small', html: `그래프: ${nw('<i>y</i> = (식)')}. 인수분해가 맞으면 x축과 만나는 점이 나타나.` }))
      )
    );
    load();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula fit',
      html:
        '<span data-sym="x2"><i>x</i><sup>2</sup></span> + <span data-sym="sum">(<i>a</i> + <i>b</i>)<i>x</i></span> + <span data-sym="prod"><i>ab</i></span> = <span data-sym="a">(<i>x</i> + <i>a</i>)</span><span data-sym="b">(<i>x</i> + <i>b</i>)</span>',
    });
    const X = 120,
      u = 26,
      A = 2,
      B = 3;
    const units = [];
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) units.push(s('rect', { x: X + i * u + 1, y: X + j * u + 1, width: u - 2, height: u - 2, class: 'tile fac-unit', 'data-sym': 'prod a b' }));
    const fig = s(
      'svg',
      { viewBox: `-46 -34 ${X + A * u + 64} ${X + B * u + 50}`, class: 'linkfig', role: 'img', 'aria-label': '가로 x+a, 세로 x+b 직사각형 타일' },
      s('rect', { x: 0, y: 0, width: X, height: X, class: 'tile x2', 'data-sym': 'x2' }),
      s('text', { x: X / 2, y: X / 2 + 9, class: 'tile-lbl', 'text-anchor': 'middle' }, 'x²'),
      ...Array.from({ length: A }, (_, i) => s('rect', { x: X + i * u, y: 0, width: u, height: X, class: 'tile bx', 'data-sym': 'sum a' })),
      ...Array.from({ length: B }, (_, j) => s('rect', { x: 0, y: X + j * u, width: X, height: u, class: 'tile bx', 'data-sym': 'sum b' })),
      ...units,
      s('text', { x: X / 2, y: -10, class: 'side-lbl', 'text-anchor': 'middle' }, 'x'),
      s('text', { x: X + (A * u) / 2, y: -10, class: 'side-lbl', 'text-anchor': 'middle', 'data-sym': 'a', style: 'fill:var(--A);font-weight:600' }, 'a'),
      s('text', { x: -12, y: X / 2 + 6, class: 'side-lbl', 'text-anchor': 'end' }, 'x'),
      s('text', { x: -12, y: X + (B * u) / 2 + 6, class: 'side-lbl', 'text-anchor': 'end', 'data-sym': 'b', style: 'fill:var(--B);font-weight:600' }, 'b')
    );
    const note = h('p', { class: 'sym-note' }, '식의 부분을 눌러 봐. 그림(a = 2, b = 3)에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        x2: '<b><i>x</i><sup>2</sup></b>: 큰 정사각형 한 개. 가로 x × 세로 x.',
        sum: '<b style="color:var(--hi)">(a + b)x</b>: 막대 전부. 오른쪽에 a개, 아래에 b개 붙으니까 모두 (a + b)개. 그래서 <b>합</b>이 x의 계수가 돼.',
        prod: '<b class="c">ab</b>: 모서리의 작은 타일. 가로 a칸 × 세로 b칸이니까 <b>곱</b>이 상수항이 돼.',
        a: '<b class="a">x + a</b>: 직사각형의 가로. x² 옆에 막대 a개가 붙어서 x보다 a만큼 길어.',
        b: '<b class="b">x + b</b>: 직사각형의 세로. 아래에 막대 b개가 붙어서 x보다 b만큼 길어.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const cb =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “x + 2 와 x + 3”을 골랐지? 정답! 2 + 3 = 5, 2 × 3 = 6 이라서야.'
          : '궁금증 단계의 정답은 “x + 2 와 x + 3”. 곱해서 6, 더해서 5가 되는 두 수가 2와 3이거든. x + 1 과 x + 6 은 곱은 6이지만 합이 7이라 안 돼.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '곱해서 ', h('b', { class: 'c' }, '상수항'), ', 더해서 ', h('b', { style: { color: 'var(--hi)' } }, 'x의 계수'), '가 되는 두 수 ', h('b', { class: 'a' }, 'a'), ', ', h('b', { class: 'b' }, 'b'), '를 찾으면 ', h('b', null, '가로 × 세로'), '로 바꿀 수 있다.'),
      h('h3', null, '인수분해 = 전개를 거꾸로'),
      h(
        'div',
        { class: 'fac-arrow' },
        h('span', { class: 'eqline', html: '(<i>x</i> + 2)(<i>x</i> + 3) <span class="tag">전개 →</span> <i>x</i><sup>2</sup> + 5<i>x</i> + 6' }),
        h('span', { class: 'eqline', html: '<i>x</i><sup>2</sup> + 5<i>x</i> + 6 <span class="tag">인수분해 →</span> (<i>x</i> + 2)(<i>x</i> + 3)' })
      ),
      h('p', null, '전개는 “가로 × 세로 → 넓이”, 인수분해는 “넓이 → 가로 × 세로”. 곱하기로 묶인 각 부분(x + 2, x + 3)을 ', h('b', null, '인수'), '라고 해.'),
      h('h3', null, '왜 쓸모 있을까? 방정식이 바로 풀려'),
      h('div', { class: 'formula', style: { fontSize: '22px' }, html: '(<i>x</i> + 2)(<i>x</i> + 3) = 0 &nbsp;→&nbsp; <i>x</i> = −2 또는 <i>x</i> = −3' }),
      h('p', null, '두 수를 곱해서 0이면, 둘 중 하나는 꼭 0이어야 하거든. 보기 단계에서 그래프가 x축과 만나던 점이 바로 이거야.'),
      h('h3', null, '자주 나오는 모양 (모두 전개 공식을 거꾸로 읽은 것)'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '공통인수 묶기: <span class="formula inline"><i>ma</i> + <i>mb</i> = <i>m</i>(<i>a</i> + <i>b</i>)</span>' }),
        h('li', { html: '완전제곱식: <span class="formula inline"><i>a</i><sup>2</sup> + 2<i>ab</i> + <i>b</i><sup>2</sup> = (<i>a</i> + <i>b</i>)<sup>2</sup></span>, <span class="formula inline"><i>a</i><sup>2</sup> − 2<i>ab</i> + <i>b</i><sup>2</sup> = (<i>a</i> − <i>b</i>)<sup>2</sup></span>' }),
        h('li', { html: '합차: <span class="formula inline"><i>a</i><sup>2</sup> − <i>b</i><sup>2</sup> = (<i>a</i> + <i>b</i>)(<i>a</i> − <i>b</i>)</span>. 예: <span class="formula inline"><i>x</i><sup>2</sup> − 9 = (<i>x</i> + 3)(<i>x</i> − 3)</span>' })
      ),
      cb ? h('p', { class: 'callback' }, cb) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 인수분해가 안 되는 방정식은 근의 공식(Lv6-3)으로!')
    );
    pick(null);
  }

  M.concepts['L6-02'] = {
    prereq: ['L5-02', 'L5-03'],
    steps: {
      hook: { goal: '넓이만 알 때 가로·세로를 찾을 수 있을까? 짐작부터 해 봐.', render: hook },
      concrete: { goal: '타일을 직접 붙여서 빈틈없는 직사각형을 만들어 봐.', render: concrete },
      pictorial: { goal: '곱과 합으로 짝을 찾고, 그래프에서 확인해. 두 식을 인수분해하면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '타일에서 한 일을 a, b로 쓰면 공식이 돼. 기호가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “x² + 5x + 6을 왜 (x + 2)(x + 3)으로 바꿔? 2랑 3은 어떻게 찾아?”라고 물어. 타일 그림을 떠올리면서 설명해 줘.',
      starter: '막대를 오른쪽과 아래로 나눠 붙이면…',
      keyIdeas: [
        '인수분해는 넓이(식)를 직사각형의 가로 × 세로로 바꾸는 것이고, 전개의 거꾸로다',
        '곱해서 상수항, 더해서 x의 계수가 되는 두 수를 찾는다 (모서리 = 곱, 막대 = 합)',
        '인수분해하면 (x + 2)(x + 3) = 0처럼 곱이 0이 되어 방정식의 근을 바로 알 수 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'choice', q: 'x² + 7x + 10 을 인수분해하면?', options: ['(x + 2)(x + 5)', '(x + 1)(x + 10)', '(x + 3)(x + 4)', '(x − 2)(x − 5)'], answer: 0, hint: '곱해서 10, 더해서 7', why: '2 × 5 = 10, 2 + 5 = 7 → (x + 2)(x + 5)' },
      { id: 'p2', badge: 'calc', type: 'choice', q: 'x² − 9 를 인수분해하면?', options: ['(x − 3)²', '(x + 3)(x − 3)', '(x + 9)(x − 1)', '인수분해할 수 없다'], answer: 1, hint: 'x항이 없으니 합이 0인 두 수.', why: '3 × (−3) = −9, 3 + (−3) = 0 → (x + 3)(x − 3). 합차 공식!' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'x² + 2x − 15 = (x + 5)(x + □) 일 때 □ 안의 수는?', answer: -3, hint: '5와 곱해서 −15가 되는 수.', why: '5 × (−3) = −15, 5 + (−3) = 2 ✓' },
      { id: 'p4', badge: 'calc', type: 'num', q: 'x² − 5x + 6 = 0 의 두 근 중 큰 것은?', answer: 3, hint: '곱해서 6, 더해서 −5 → 두 수 모두 음수', why: '(x − 2)(x − 3) = 0 → x = 2 또는 3' },
      { id: 'p5', badge: 'apply', type: 'num', q: '넓이가 x² + 8x + 15 (m²)인 직사각형 화단의 세로가 x + 3 (m)야. x = 4일 때 가로는 몇 m일까?', answer: 9, unit: 'm', hint: '먼저 가로를 x에 대한 식으로 찾아.', why: 'x² + 8x + 15 = (x + 3)(x + 5) → 가로 x + 5 = 9 m' },
      { id: 'p6', badge: 'apply', type: 'num', q: '계산기 없이 101² − 99² 을 계산하면?', answer: 400, hint: 'a² − b² = (a + b)(a − b)', why: '(101 + 99)(101 − 99) = 200 × 2 = 400' },
      { id: 'p7', badge: 'apply', type: 'num', q: '가로가 세로보다 2 m 긴 직사각형 방의 넓이가 35 m²야. 세로는 몇 m일까?', answer: 5, unit: 'm', hint: '세로를 x라 하면 x(x + 2) = 35', why: 'x² + 2x − 35 = (x + 7)(x − 5) = 0 → x = 5 (길이라 양수)' },
    ],
  };
})();
