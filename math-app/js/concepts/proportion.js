/* Lv4-7 정비례·반비례 y = ax, y = a/x */
(function () {
  const { h, s } = M;
  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  const CSS = `
.pr-pencil { fill: var(--sun); stroke: var(--ink); stroke-width: 1.5; }
.pr-tip { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.pr-coin { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2; }
.pr-coin-t { font: 700 10px var(--font-ui); fill: var(--hi); }
.pr-shelf { stroke: var(--muted); stroke-width: 2; }
.pr-slot { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-dasharray: 4 4; }
.pr-tile { fill: var(--fill-c); stroke: var(--C); stroke-width: 1.5; }
.pr-frame { fill: none; stroke: var(--ink); stroke-width: 2.5; }
.pr-dim { font: 700 15px var(--font-math); }
.pr-dim.a { fill: var(--A); } .pr-dim.b { fill: var(--B); }
.pr-panel { display: grid; gap: 12px; padding: 14px; border-radius: 14px; border: 1.5px solid var(--line); background: var(--card); min-width: 0; }
.pr-panel h3 { margin: 0 !important; }
.pr-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
.pr-two .fig svg { max-height: 300px; }
.pr-modes { display: flex; flex-wrap: wrap; gap: 8px; }
.pr-modes .opt.on { border-color: var(--ink); background: var(--ink); color: var(--paper); }
.pr-rect { fill: var(--fill-b); stroke: var(--B); stroke-width: 1.5; }
.pr-tri { fill: var(--fill-a); stroke: var(--A); stroke-width: 1.5; }
.pr-plbl { font: 700 14px var(--font-math); fill: var(--ink); paint-order: stroke; stroke: var(--card); stroke-width: 4; }
.pr-vt th, .pr-vt td { padding: 4px 6px; min-width: 2em; }
.pr-vt td.hit { background: var(--hi-soft); font-weight: 700; }
.pr-vt td.empty { color: var(--muted); }
.pr-f [data-sym="x"] { color: var(--B); }
.pr-f [data-sym="y"] { color: var(--C); }
.pr-dir { fill: none; stroke: var(--ink); stroke-width: 3; }
.pr-inv { fill: none; stroke: var(--sun); stroke-width: 3.5; }
.pr-glx { stroke: var(--B); stroke-width: 2; stroke-dasharray: 5 4; }
.pr-gly { stroke: var(--C); stroke-width: 2; stroke-dasharray: 5 4; }
.pr-dot { fill: var(--A); stroke: var(--card); stroke-width: 2; }
.pr-dot.x { fill: var(--B); } .pr-dot.y { fill: var(--C); }
.pr-tx { font: 700 13px var(--font-math); }
.pr-tx.a { fill: var(--A); } .pr-tx.x { fill: var(--B); } .pr-tx.y { fill: var(--C); }
.pr-hook .pz { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2; }
.pr-hook .cut { stroke: var(--hi); stroke-width: 1.5; }
.pr-hook .me { fill: var(--sun); opacity: .6; }
.pr-f .frac { font-size: .8em; }
`;
  if (!document.getElementById('pr-style')) document.head.append(h('style', { id: 'pr-style', text: CSS }));

  const checkpoint = (question, options, right, okMsg, noMsg) => {
    const ans = h('p', { class: 'feedback' });
    return h(
      'div',
      { class: 'checkpoint', hidden: true },
      h('p', null, h('strong', null, '생각해 보기 '), question),
      h(
        'div',
        { class: 'options' },
        options.map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.innerHTML = i === right ? okMsg : noMsg;
                M.keepMath(ans);
              },
            },
            o
          )
        )
      ),
      ans
    );
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const pizza = (cx, cy, n, mine) => {
      const g = [s('circle', { cx, cy, r: 46, class: 'pz' })];
      for (let i = 0; i < 8; i++) {
        const t = (i / 8) * Math.PI * 2;
        g.push(s('line', { x1: cx, y1: cy, x2: cx + 46 * Math.cos(t), y2: cy + 46 * Math.sin(t), class: 'cut' }));
      }
      const k = 8 / n;
      const a1 = 0,
        a2 = (k / 8) * Math.PI * 2;
      g.push(
        s('path', {
          d: `M${cx} ${cy} L${cx + 46 * Math.cos(a1)} ${cy + 46 * Math.sin(a1)} A46 46 0 ${a2 > Math.PI ? 1 : 0} 1 ${cx + 46 * Math.cos(a2)} ${cy + 46 * Math.sin(a2)} Z`,
          class: 'me',
        })
      );
      g.push(s('text', { x: cx, y: cy + 72, 'text-anchor': 'middle', class: 'lbl' }, mine));
      return g;
    };
    el.append(
      h('p', { class: 'lead' }, '연필은 2자루 사면 값도 2배, 3자루 사면 3배. 그런데 피자 한 판을 나눠 먹을 땐 사람이 늘어나면 어떻게 될까?'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '440px', width: '100%', justifySelf: 'center' } },
        s(
          'svg',
          { viewBox: '0 0 360 150', class: 'illus pr-hook', role: 'img', 'aria-label': '8조각 피자를 2명, 4명이 나눠 먹는 그림' },
          pizza(80, 56, 2, '2명 → 1명당 4조각'),
          pizza(280, 56, 4, '4명 → 1명당 ?조각'),
          s('text', { x: 180, y: 62, 'text-anchor': 'middle', class: 'lbl b' }, '사람 2배 →')
        )
      ),
      h('p', null, '둘 다 “한쪽이 커지면 다른 쪽이 변하는” 관계야. 그런데 변하는 방식이 정반대야. 어떻게 다른지 직접 만져 보자.')
    );
    M.predict(el, ctx, 'guess', '8조각 피자를 나눠 먹는 사람이 2배가 되면, 한 사람이 먹는 조각 수는?', ['2배가 된다', '그대로다', '절반이 된다', '2조각 줄어든다']);
  }

  /* ② 만지기: 연필 가게 + 넓이 12 직사각형 */
  function concrete(el, ctx) {
    /* 정비례: 연필 */
    const PRICE = 500;
    let n = 1;
    const seenA = new Set([1]);
    const svgA = s('svg', { viewBox: '0 0 320 230', role: 'img', 'aria-label': '연필 개수와 동전 탑' });
    const layerA = s('g');
    const handleA = s('circle', { r: 18, class: 'handle a' });
    svgA.append(s('line', { x1: 20, x2: 300, y1: 100, y2: 100, class: 'pr-shelf' }), layerA, handleA);
    const PX = (i) => 40 + i * 44; // i번째 연필 x
    const tblA = h('div', { class: 'table-wrap' });
    const outA = h('div', { class: 'readout' });

    function drawA() {
      const kids = [];
      for (let i = 0; i < 6; i++) {
        const x = PX(i);
        if (i < n)
          kids.push(
            s('rect', { x: x - 7, y: 22, width: 14, height: 62, rx: 2, class: 'pr-pencil' }),
            s('polygon', { points: `${x - 7},84 ${x + 7},84 ${x},98`, class: 'pr-tip' })
          );
        else kids.push(s('rect', { x: x - 7, y: 22, width: 14, height: 76, rx: 2, class: 'pr-slot' }));
        // 동전 탑: 연필 하나에 500원 동전 하나
        if (i < n) kids.push(s('circle', { cx: x, cy: 200 - 0, r: 15, class: 'pr-coin' }), s('text', { x, y: 204, 'text-anchor': 'middle', class: 'pr-coin-t' }, '500'));
      }
      kids.push(s('text', { x: 160, y: 140, 'text-anchor': 'middle', class: 'pr-dim a' }, `연필 ${n}자루`), s('text', { x: 160, y: 166, 'text-anchor': 'middle', class: 'pr-dim b' }, `${(n * PRICE).toLocaleString()}원`));
      layerA.replaceChildren(...kids);
      M.attr(handleA, { cx: PX(n - 1), cy: 22 });
      const xs = [1, 2, 3, 4, 5, 6];
      tblA.innerHTML =
        '<table class="vt pr-vt"><tr><th>x (자루)</th>' +
        xs.map((v) => `<td class="${v === n ? 'hit' : ''}">${v}</td>`).join('') +
        '</tr><tr><th>y (원)</th>' +
        xs.map((v) => (seenA.has(v) ? `<td class="${v === n ? 'hit' : ''}">${v * PRICE}</td>` : '<td class="empty">?</td>')).join('') +
        '</tr></table>';
      outA.innerHTML = `<b class="a">${n}</b>자루 → <b class="b">${n * PRICE}</b>원. 값 ÷ 개수 = ${n * PRICE} ÷ ${n} = <b>${PRICE}</b> (언제나 같아!)`;
      M.keepMath(outA);
    }
    M.draggable(handleA, svgA, {
      onMove: (p) => {
        const v = M.clamp(Math.round((p.x - 40) / 44) + 1, 1, 6);
        if (v !== n) {
          n = v;
          seenA.add(v);
          drawA();
        }
      },
    });

    /* 반비례: 넓이 12 직사각형 */
    const DIV = [1, 2, 3, 4, 6, 12];
    const U = 21;
    let w = 2;
    const seenB = new Set([2]);
    const svgB = s('svg', { viewBox: '-30 -10 300 300', role: 'img', 'aria-label': '넓이 12인 직사각형' });
    const layerB = s('g');
    const handleB = s('circle', { r: 18, class: 'handle b' });
    svgB.append(layerB, handleB);
    const tblB = h('div', { class: 'table-wrap' });
    const outB = h('div', { class: 'readout' });

    function drawB() {
      const hh = 12 / w;
      const top = 12 * U - hh * U;
      const kids = [];
      for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) kids.push(s('rect', { x: i * U, y: top + j * U, width: U, height: U, class: 'pr-tile' }));
      kids.push(
        s('rect', { x: 0, y: top, width: w * U, height: hh * U, class: 'pr-frame' }),
        s('text', { x: (w * U) / 2, y: 12 * U + 22, 'text-anchor': 'middle', class: 'pr-dim a' }, `가로 ${w}`),
        s('text', { x: -8, y: top + (hh * U) / 2 + 5, 'text-anchor': 'end', class: 'pr-dim b' }, `${hh}`)
      );
      layerB.replaceChildren(...kids);
      M.attr(handleB, { cx: w * U, cy: top });
      const xs = DIV;
      tblB.innerHTML =
        '<table class="vt pr-vt"><tr><th>가로 x</th>' +
        xs.map((v) => `<td class="${v === w ? 'hit' : ''}">${v}</td>`).join('') +
        '</tr><tr><th>세로 y</th>' +
        xs.map((v) => (seenB.has(v) ? `<td class="${v === w ? 'hit' : ''}">${12 / v}</td>` : '<td class="empty">?</td>')).join('') +
        '</tr></table>';
      outB.innerHTML = `가로 <b class="a">${w}</b> × 세로 <b class="b">${hh}</b> = <b>12</b> (타일 12장 그대로!)`;
      M.keepMath(outB);
      if (seenB.size >= 4) q.hidden = false;
    }
    M.draggable(handleB, svgB, {
      onMove: (p) => {
        const raw = p.x / U;
        let best = DIV[0];
        DIV.forEach((d) => Math.abs(d - raw) < Math.abs(best - raw) && (best = d));
        if (best !== w) {
          w = best;
          seenB.add(w);
          drawB();
        }
      },
    });

    const q = checkpoint(
      '두 표를 비교해 봐. 연필이 2자루 → 4자루(2배)면 값은 2배. 그럼 직사각형의 가로가 2 → 4(2배)가 되면 세로는?',
      ['똑같이 2배', '절반(½배)', '변하지 않는다'],
      1,
      '맞아! 넓이 12는 그대로니까, 가로가 2배가 되면 세로는 <b>½배</b>. 연필처럼 함께 커지는 관계가 <b>정비례</b>, 하나가 커지면 다른 하나가 같은 비율로 작아지는 관계가 <b>반비례</b>야.',
      '타일 수를 세 봐. 가로 2일 때 세로 6, 가로 4일 때 세로는? 12장을 그대로 다시 쌓아야 해.'
    );

    el.append(
      h('p', { class: 'lead' }, '두 가게에 가 보자. 파란 손잡이로 연필을 집고, 주황 손잡이로 타일 12장짜리 직사각형의 모서리를 옆으로 당겨 봐. 표에 어떤 수가 채워지는지 봐.'),
      h(
        'div',
        { class: 'pr-two' },
        h('div', { class: 'pr-panel' }, h('h3', null, '① 연필 가게: 한 자루에 500원'), h('figure', { class: 'fig' }, svgA), outA, tblA),
        h('div', { class: 'pr-panel' }, h('h3', null, '② 타일 12장으로 직사각형 만들기'), h('figure', { class: 'fig' }, svgB), outB, tblB)
      ),
      q
    );
    drawA();
    drawB();
  }

  /* ③ 보기: 표 · 그래프 · 식이 함께 움직인다 */
  function pictorial(el, ctx) {
    const P = M.plane({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, width: 360, labelEvery: 2 });
    const { svg, X, Y } = P;
    svg.setAttribute('aria-label', '정비례 또는 반비례 그래프와 움직이는 점');
    const target = s('path', { class: 'curve target' });
    const shade = s('g');
    const curve = s('path', { class: 'curve main' });
    const hp = s('circle', { r: 16, class: 'handle a' });
    const plbl = s('text', { class: 'pr-plbl', 'text-anchor': 'middle' });
    svg.append(target, shade, curve, hp, plbl);

    let mode = 'dir',
      a = 1,
      x = 2;
    const TG = [
      { mode: 'inv', a: 6, hint: '점선 그래프는 점 (2, 3)과 (−3, −2)를 지나는 곡선이야.' },
      { mode: 'dir', a: -2, hint: '점선 그래프는 점 (−1, 2)와 (2, −4)를 지나는 직선이야.' },
    ];
    let k = ctx.rec.badges.draw ? TG.length : 0;
    const f = (v) => (mode === 'dir' ? a * v : a / v);

    const formula = h('div', { class: 'formula live pr-f' });
    const readout = h('div', { class: 'readout' });
    const tbl = h('div', { class: 'table-wrap' });
    const mission = h('div', { class: 'mission' });
    const slotSlider = h('div');
    const modeBtns = h('div', { class: 'pr-modes' });

    function buildSlider() {
      const sl =
        mode === 'dir'
          ? M.slider({ id: 'pr-a', sym: 'a', label: '비례상수', min: -4, max: 4, step: 0.5, value: a, color: '--A', onInput: (v) => ((a = v), draw()) })
          : M.slider({ id: 'pr-a', sym: 'a', label: '비례상수', min: -12, max: 12, step: 1, value: a, color: '--A', onInput: (v) => ((a = v), draw()) });
      slotSlider.replaceChildren(sl);
    }
    function buildModes() {
      modeBtns.replaceChildren(
        ...[
          ['dir', '정비례 y = ax'],
          ['inv', '반비례 y = a/x'],
        ].map(([m, t]) =>
          h(
            'button',
            {
              class: 'opt' + (mode === m ? ' on' : ''),
              type: 'button',
              onclick: () => {
                if (mode === m) return;
                mode = m;
                a = m === 'dir' ? M.clamp(Math.round(a * 2) / 2, -4, 4) : M.clamp(Math.round(a), -12, 12);
                if (a === 0) a = 1;
                buildModes();
                buildSlider();
                draw();
              },
            },
            t
          )
        )
      );
    }

    function clampX(v) {
      v = M.clamp(Math.round(v * 2) / 2, -5.5, 5.5);
      if (mode === 'inv' && Math.abs(v) < 0.5) v = v < 0 ? -0.5 : 0.5;
      if (mode === 'inv' && a !== 0) {
        // y가 화면 밖으로 나가지 않게
        const min = Math.abs(a) / 5;
        if (Math.abs(v) < min) v = Math.sign(v || 1) * Math.ceil(min * 2) / 2;
      }
      if (mode === 'dir' && a !== 0) {
        const lim = 5 / Math.abs(a);
        v = M.clamp(v, -Math.floor(lim * 2) / 2, Math.floor(lim * 2) / 2);
      }
      return v;
    }

    function drawMission() {
      if (k >= TG.length) {
        mission.innerHTML = '<b>미션 완료!</b> 두 그래프의 식을 모두 찾아냈어: <b>y = 6/x</b>, <b>y = −2x</b>. 그래프 위 점 하나만 알면 a를 구할 수 있다는 것도 알았지?';
        target.setAttribute('d', '');
      } else {
        const t = TG[k];
        mission.innerHTML = `<b>미션 ${k + 1}/2</b> 🎨 정비례/반비례를 고르고 a를 맞춰서, 내 그래프를 빨간 점선 그래프에 딱 겹쳐 봐. ${t.hint}`;
        target.setAttribute('d', P.fnPath((v) => (t.mode === 'dir' ? t.a * v : t.a / v), 0.02));
      }
      M.keepMath(mission);
    }

    function draw() {
      x = clampX(x);
      const y = f(x);
      curve.setAttribute('d', a === 0 ? P.fnPath(() => 0) : P.fnPath(f, 0.02));
      M.attr(hp, { cx: X(x), cy: Y(y) });
      M.attr(plbl, { x: M.clamp(X(x) + (x > 0 ? 34 : -34), 30, 330), y: Y(y) + (y >= 0 ? 30 : -18) });
      plbl.textContent = `(${M.fmt(x)}, ${M.fmt(y)})`;
      if (mode === 'inv')
        shade.replaceChildren(s('rect', { x: Math.min(X(0), X(x)), y: Math.min(Y(0), Y(y)), width: Math.abs(X(x) - X(0)), height: Math.abs(Y(y) - Y(0)), class: 'pr-rect' }));
      else shade.replaceChildren(s('polygon', { points: `${X(0)},${Y(0)} ${X(x)},${Y(0)} ${X(x)},${Y(y)}`, class: 'pr-tri' }));

      formula.innerHTML =
        mode === 'dir'
          ? `<span data-sym="y"><i>y</i></span> = <span class="a">${M.fmt(a)}</span><span data-sym="x"><i>x</i></span>`
          : `<span data-sym="y"><i>y</i></span> = ${frac(`<span class="a">${M.fmt(a)}</span>`, '<span data-sym="x"><i>x</i></span>')}`;
      readout.innerHTML =
        a === 0
          ? 'a = 0이면 y가 늘 0이야. 정비례·반비례에서는 <b>a ≠ 0</b>이어야 해.'
          : mode === 'dir'
            ? `x = <b class="b">${M.fmt(x)}</b> → y = ${M.fmt(a)} × ${M.fmt(x)} = <b class="c">${M.fmt(y)}</b><br>y ÷ x = <b class="a">${M.fmt(a)}</b> (점을 어디로 옮겨도 똑같아). 파란 삼각형은 모양이 변하지 않고 크기만 변하지? 그래서 그래프가 <b>원점을 지나는 직선</b>.`
            : `x = <b class="b">${M.fmt(x)}</b> → y = ${M.fmt(a)} ÷ ${M.fmt(x)} = <b class="c">${M.fmt(y)}</b><br>x × y = <b class="a">${M.fmt(x * y)}</b> (점을 어디로 옮겨도 똑같아). 주황 직사각형의 넓이가 늘 |a| = ${Math.abs(a)}! x가 커지면 y는 작아져서 <b>곡선</b>이 돼.`;
      M.keepMath(readout);
      const xs = [-4, -2, -1, 1, 2, 3, 4];
      tbl.innerHTML =
        '<table class="vt pr-vt"><tr><th>x</th>' +
        xs.map((v) => `<td class="${v === x ? 'hit' : ''}">${M.fmt(v)}</td>`).join('') +
        '</tr><tr><th>y</th>' +
        xs.map((v) => `<td class="${v === x ? 'hit' : ''}">${M.fmt(f(v))}</td>`).join('') +
        '</tr></table>';
      if (k < TG.length && TG[k].mode === mode && TG[k].a === a) {
        k++;
        M.toast(k < TG.length ? '딱 겹쳤어! 다음 그래프도 찾아 봐.' : '두 그래프 모두 찾았어!');
        if (k === TG.length) ctx.award('draw');
        drawMission();
      }
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    M.draggable(hp, svg, {
      onMove: (p) => {
        x = p.x / P.unit + P.xmin;
        draw();
      },
    });

    el.append(
      h('p', { class: 'lead' }, '이제 표, 그래프, 식을 한꺼번에 보자. 위 버튼으로 정비례/반비례를 고르고, a를 바꾸고, 파란 점을 끌어 봐.'),
      h(
        'div',
        { class: 'split' },
        h('figure', { class: 'fig' }, svg),
        h('div', { class: 'controls' }, mission, modeBtns, slotSlider, formula, readout, tbl)
      )
    );
    buildModes();
    buildSlider();
    drawMission();
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h(
      'div',
      { class: 'pr-f' },
      h('div', { class: 'formula big-formula', html: '<span data-sym="y"><i>y</i></span> = <span data-sym="a"><i>a</i></span><span data-sym="x"><i>x</i></span>' }),
      h('div', { class: 'formula big-formula', html: `<span data-sym="y"><i>y</i></span> = ${frac('<span data-sym="a"><i>a</i></span>', '<span data-sym="x"><i>x</i></span>')}` })
    );
    const P = M.plane({ xmin: -0.6, xmax: 7, ymin: -0.6, ymax: 7, width: 300, labelEvery: 1 });
    const { svg: fig, X, Y } = P;
    fig.classList.add('linkfig');
    fig.setAttribute('aria-label', 'y = 2x 직선과 y = 6/x 곡선');
    fig.append(
      s('path', { d: P.fnPath((v) => (v >= 0 ? 2 * v : NaN), 0.05), class: 'pr-dir' }),
      s('path', { d: P.fnPath((v) => (v > 0.8 ? 6 / v : NaN), 0.02), class: 'pr-inv' }),
      s('text', { x: X(3.55), y: Y(6.6), class: 'pr-plbl' }, 'y = 2x'),
      s('text', { x: X(5.3), y: Y(1.6), class: 'pr-plbl' }, 'y = 6/x'),
      // x = 3일 때
      s('line', { x1: X(3), y1: Y(0), x2: X(3), y2: Y(6), class: 'pr-glx', 'data-sym': 'x' }),
      s('text', { x: X(3), y: Y(0) + 26, 'text-anchor': 'middle', class: 'pr-tx x', 'data-sym': 'x' }, 'x = 3'),
      s('line', { x1: X(0), y1: Y(6), x2: X(3), y2: Y(6), class: 'pr-gly', 'data-sym': 'y' }),
      s('line', { x1: X(0), y1: Y(2), x2: X(3), y2: Y(2), class: 'pr-gly', 'data-sym': 'y' }),
      s('text', { x: X(1.5), y: Y(6) - 6, 'text-anchor': 'middle', class: 'pr-tx y', 'data-sym': 'y' }, 'y = 6'),
      s('text', { x: X(1.5), y: Y(2) - 6, 'text-anchor': 'middle', class: 'pr-tx y', 'data-sym': 'y' }, 'y = 2'),
      s('circle', { cx: X(3), cy: Y(6), r: 6, class: 'pr-dot y', 'data-sym': 'y' }),
      s('circle', { cx: X(3), cy: Y(2), r: 6, class: 'pr-dot y', 'data-sym': 'y' }),
      // x = 1일 때 y = a
      s('circle', { cx: X(1), cy: Y(2), r: 6, class: 'pr-dot', 'data-sym': 'a' }),
      s('circle', { cx: X(1), cy: Y(6), r: 6, class: 'pr-dot', 'data-sym': 'a' }),
      s('text', { x: X(1) + 10, y: Y(6) + 18, class: 'pr-tx a', 'data-sym': 'a' }, '(1, 6)'),
      s('text', { x: X(1) + 10, y: Y(2) + 18, class: 'pr-tx a', 'data-sym': 'a' }, '(1, 2)')
    );
    const note = h('p', { class: 'sym-note' }, '기호를 눌러 봐. 그래프에서 어디인지 빛날 거야. (검은 직선 y = 2x, 노란 곡선 y = 6/x)');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">a</b> (비례상수): <b>x = 1일 때의 y</b>. 정비례에선 <b>y ÷ x</b>, 반비례에선 <b>x × y</b>가 언제나 a. 연필 가게의 500, 타일 12장의 12가 바로 a였어.',
        x: '<b class="b">x</b>: 내가 정하는 값(연필 개수, 가로 길이). x = 3일 때 두 그래프를 비교해 봐.',
        y: '<b class="c">y</b>: x에 따라 정해지는 값. x = 3일 때 직선은 y = 6(커짐), 곡선은 y = 2(작아짐).',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 2
          ? '궁금증 단계에서 “절반이 된다”고 예측했지? 정답! 사람 수 × 1인당 조각 = 8로 늘 같으니까, 사람이 2배면 조각은 ½배. 피자는 반비례야.'
          : '궁금증 단계의 피자 답: 2명이면 4조각, 4명이면 2조각. 사람 수 × 조각 수 = 8이 그대로니까 사람이 2배면 조각은 <b>절반</b>. 반비례야!';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud', html: '정비례 <b>y = ax</b>: x가 2배, 3배가 되면 y도 2배, 3배. <b>y ÷ x</b>가 늘 a.<br>반비례 <b>y = a/x</b>: x가 2배, 3배가 되면 y는 ½배, ⅓배. <b>x × y</b>가 늘 a.' }),
      h('h3', null, '그래프 모양 정리'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline"><i>y</i> = <i>ax</i></span>: <b>원점을 지나는 직선</b>. a &gt; 0이면 오른쪽 위로(제1·3사분면), a &lt; 0이면 오른쪽 아래로(제2·4사분면). |a|가 클수록 가파르다.' }),
        h('li', { html: '<span class="formula inline"><i>y</i> = <i>a</i>/<i>x</i></span>: 축에 점점 가까워지지만 <b>절대 닿지 않는 두 곡선</b>. a &gt; 0이면 제1·3사분면, a &lt; 0이면 제2·4사분면. x = 0은 안 돼(0으로 나눌 수 없으니까).' }),
        h('li', { html: '그래프 위 점 하나만 알면 a를 구할 수 있어: 정비례는 <span class="formula inline"><i>a</i> = <i>y</i> ÷ <i>x</i></span>, 반비례는 <span class="formula inline"><i>a</i> = <i>x</i> × <i>y</i></span>.' })
      ),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 직선 y = ax를 위아래로 옮기면 일차함수 y = ax + b (Lv5)가 돼.')
    );
    pick(null);
  }

  M.concepts['L4-07'] = {
    prereq: ['L4-06', 'L3-10'],
    steps: {
      hook: { goal: '함께 커지는 관계와 반대로 변하는 관계, 무엇이 다를까?', render: hook },
      concrete: { goal: '연필을 집고 직사각형을 당기면서 표를 채워 봐.', render: concrete },
      pictorial: { goal: '표·그래프·식을 함께 움직여 보고, 점선 그래프의 식을 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: 'y = ax, y = a/x의 a, x, y가 그래프의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “x가 커질 때 y도 커지면 다 정비례 아니야?”라고 물어. 정비례와 반비례가 정확히 무엇이고 어떻게 다른지 설명해 줘.',
      starter: '정비례는 x가 2배가 되면…',
      keyIdeas: [
        '정비례는 x가 2배, 3배가 되면 y도 2배, 3배가 되는 관계라서 y ÷ x가 늘 a로 일정하다 (그냥 함께 커지는 것과 다르다)',
        '반비례는 x가 2배, 3배가 되면 y는 ½배, ⅓배가 되는 관계라서 x × y가 늘 a로 일정하다',
        '정비례 그래프는 원점을 지나는 직선이고, 반비례 그래프는 축에 가까워지는 곡선이며, 점 하나만 알면 a를 구할 수 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'y가 x에 정비례하고, x = 3일 때 y = 12야. x = 5일 때 y는?', answer: 20, hint: '먼저 a = y ÷ x를 구해.', why: 'a = 12 ÷ 3 = 4, y = 4x → 4 × 5 = 20' },
      { id: 'p2', badge: 'calc', type: 'num', q: 'y가 x에 반비례하고, x = 2일 때 y = 9야. x = 6일 때 y는?', answer: 3, hint: '먼저 a = x × y를 구해.', why: 'a = 2 × 9 = 18, y = 18/x → 18 ÷ 6 = 3' },
      { id: 'p3', badge: 'calc', type: 'choice', q: 'y = −3x의 그래프에 대한 설명으로 옳은 것은?', options: ['원점을 지나고 오른쪽 아래로 내려가는 직선', '원점을 지나지 않는 직선', '제1사분면과 제3사분면을 지나는 직선', '축에 가까워지는 곡선'], answer: 0, hint: 'a가 음수인 정비례야.', why: 'y = ax 꼴이니 원점을 지나는 직선, a = −3 < 0이라 오른쪽 아래로(제2·4사분면).' },
      { id: 'p4', badge: 'calc', type: 'num', q: '반비례 y = a/x의 그래프가 점 (−4, 3)을 지나. a는?', answer: -12, hint: '반비례에서는 x × y = a.', why: 'a = (−4) × 3 = −12' },
      { id: 'p5', badge: 'apply', type: 'num', q: '1분에 물이 3 L씩 나오는 수도로 물통을 채워. 물을 42 L 받으려면 몇 분이 걸릴까?', answer: 14, unit: '분', hint: '물의 양 y는 시간 x에 정비례: y = 3x.', why: 'y = 3x에서 42 = 3x → x = 14분' },
      { id: 'p6', badge: 'apply', type: 'num', q: '4명이 하면 6일 걸리는 일이 있어. 모두 같은 빠르기로 일한다면, 8명이 하면 며칠 걸릴까?', answer: 3, unit: '일', hint: '사람 수 × 걸리는 날 = 전체 일의 양 (일정).', why: '4 × 6 = 24 (반비례). 8명이면 24 ÷ 8 = 3일' },
      { id: 'p7', badge: 'apply', type: 'num', q: '톱니 20개인 톱니바퀴 A가 1분에 6바퀴 돌아. A와 맞물린 톱니 40개짜리 바퀴 B는 1분에 몇 바퀴 돌까?', answer: 3, unit: '바퀴', hint: '1분 동안 맞물려 지나가는 톱니 수는 A와 B가 같아.', why: 'A: 20 × 6 = 120개가 지나감. B: 40 × y = 120 → y = 3 (톱니 수와 회전 수는 반비례)' },
    ],
  };
})();
