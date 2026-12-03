/* Lv7-10 합성함수·역함수 f∘g, f⁻¹ */
(function () {
  const { h, s } = M;

  const CSS = `
.ci-slot { fill: var(--paper); stroke: var(--line); stroke-width: 2.5; stroke-dasharray: 7 5; }
.ci-slot.full { stroke: var(--ink); }
.ci-pipe { stroke: var(--muted); stroke-width: 3; stroke-dasharray: 2 6; stroke-linecap: round; }
.ci-card rect { stroke-width: 3; }
.ci-card.f rect { fill: var(--fill-b); stroke: var(--B); }
.ci-card.g rect { fill: var(--fill-a); stroke: var(--A); }
.ci-card text { font: 700 17px var(--font-math); pointer-events: none; }
.ci-card .nm { font-style: italic; font-size: 20px; }
.ci-card.dragging rect { stroke-width: 5; }
.ci-ball { fill: var(--fill-c); stroke: var(--C); stroke-width: 3; }
.ci-bval { font: 700 16px var(--font-math); pointer-events: none; }
.ci-lbl { font: 600 13px var(--font-ui); fill: var(--muted); }
.ci-log { margin: 0; padding-left: 1.2em; display: grid; gap: 4px; font-size: 15px; }
.ci-f { stroke: var(--A); stroke-width: 3.5; }
.ci-inv { stroke: var(--B); stroke-width: 3.5; }
.ci-yx { stroke: var(--muted); stroke-width: 2; stroke-dasharray: 8 6; }
.ci-mirror { stroke: var(--hi); stroke-width: 2; stroke-dasharray: 4 5; }
.ci-img { fill: var(--B); stroke: var(--card); stroke-width: 2; }
.ci-trail { fill: var(--B); opacity: .45; }
.ci-hit { fill: var(--ok); stroke: var(--card); stroke-width: 2; }
.ci-tl { font: 700 14px var(--font-ui); paint-order: stroke; stroke: var(--card); stroke-width: 4px; }
.ci-tl.a { fill: var(--A); } .ci-tl.b { fill: var(--B); } .ci-tl.m { fill: var(--muted); }
.ci-mach { display: grid; gap: 6px; }
.ci-box { fill: var(--card); stroke-width: 3; }
.ci-box.f { stroke: var(--B); fill: var(--fill-b); } .ci-box.inv { stroke: var(--C); fill: var(--fill-c); }
.ci-bigball { stroke-width: 3; }
.ci-bigball.x { fill: var(--fill-a); stroke: var(--A); } .ci-bigball.fx { fill: var(--fill-b); stroke: var(--B); }
.ci-mt { font: 700 17px var(--font-math); }
.ci-arrow { stroke: var(--muted); stroke-width: 2.5; }
.ci-fm [data-sym="a"] { color: var(--A); }
.ci-fm [data-sym="b"] { color: var(--B); }
.ci-fm [data-sym="c"] { color: var(--C); }
.ci-hook text { font: 700 15px var(--font-ui); }
.ci-sock { fill: var(--fill-a); stroke: var(--A); stroke-width: 2.5; }
.ci-shoe { fill: var(--fill-b); stroke: var(--B); stroke-width: 2.5; }
`;
  if (!document.getElementById('ci-style')) document.head.append(h('style', { id: 'ci-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));

  /* ① 궁금증 */
  function hook(el, ctx) {
    const svg = s(
      'svg',
      { viewBox: '0 0 360 192', class: 'illus ci-hook', role: 'img', 'aria-label': '양말을 신고 신발을 신는 순서와 벗는 순서' },
      s('path', { d: 'M40 40 h34 v62 q0 18 18 18 h30 v26 h-62 q-20 0 -20 -20 Z', class: 'ci-sock' }),
      s('text', { x: 80, y: 30, 'text-anchor': 'middle' }, '① 양말'),
      s('line', { x1: 140, y1: 95, x2: 200, y2: 95, class: 'ci-arrow' }),
      s('path', { d: 'M192 89 l10 6 l-10 6', class: 'ci-arrow', fill: 'none' }),
      s('path', { d: 'M226 70 h40 v38 q4 10 24 14 q30 6 30 18 v6 h-110 q-6 0 -6 -10 Z', class: 'ci-shoe' }),
      s('text', { x: 270, y: 50, 'text-anchor': 'middle' }, '② 신발'),
      s('text', { x: 180, y: 184, 'text-anchor': 'middle', class: 'ci-lbl' }, '벗을 때는? 신발 먼저, 양말 나중!')
    );
    el.append(
      h('p', { class: 'lead' }, '아침에 양말을 신고, 그다음 신발을 신지. 순서를 바꾸면? 신발 위에 양말… 이상하지! 그리고 집에 와서 벗을 때는 신은 순서의 거꾸로야.'),
      h('figure', { class: 'fig', style: { maxWidth: '420px' } }, svg),
      h('p', null, '수학의 함수도 기계처럼 차례로 이어 붙일 수 있고(합성), 거꾸로 되돌릴 수도 있어(역함수). 숫자로 해 보자.')
    );
    M.predict(el, ctx, 'guess', '어떤 수에 2를 곱하고 3을 더했더니 11이 됐어. 처음 수를 찾으려면 무엇부터 해야 할까?', ['3을 뺀다', '2로 나눈다', '어느 쪽을 먼저 해도 같다']);
  }

  /* ② 만지기: 함수 기계 카드를 끼워 넣고 숫자 공을 통과시키기 */
  const CARDS = [
    { k: 'f', name: 'f', rule: '× 2', fn: (x) => 2 * x, txt: '2x' },
    { k: 'g', name: 'g', rule: '+ 3', fn: (x) => x + 3, txt: 'x + 3' },
  ];
  function concrete(el, ctx) {
    const svg = s('svg', { viewBox: '0 0 400 260', class: 'illus', role: 'img', 'aria-label': '함수 기계 두 개를 차례로 이어 숫자를 통과시키기' });
    const SLOT = [
      [140, 90],
      [270, 90],
    ];
    const HOME = [
      [140, 212],
      [270, 212],
    ];
    svg.append(
      s('line', { x1: 40, y1: 90, x2: 370, y2: 90, class: 'ci-pipe' }),
      ...SLOT.map(([x, y], i) => s('rect', { x: x - 52, y: y - 36, width: 104, height: 72, rx: 12, class: 'ci-slot', 'data-i': i })),
      s('text', { x: 140, y: 42, 'text-anchor': 'middle', class: 'ci-lbl' }, '첫 번째 기계'),
      s('text', { x: 270, y: 42, 'text-anchor': 'middle', class: 'ci-lbl' }, '두 번째 기계'),
      s('text', { x: 30, y: 135, 'text-anchor': 'middle', class: 'ci-lbl' }, '넣는 수'),
      s('text', { x: 372, y: 135, 'text-anchor': 'middle', class: 'ci-lbl' }, '나온 수'),
      s('text', { x: 205, y: 172, 'text-anchor': 'middle', class: 'ci-lbl' }, '기계 보관함')
    );
    const slotEls = [...svg.querySelectorAll('.ci-slot')];
    const out = s('text', { x: 372, y: 96, 'text-anchor': 'middle', class: 'ci-bval' }, '?');
    const ball = s('circle', { cx: 30, cy: 90, r: 20, class: 'ci-ball' });
    const bval = s('text', { x: 30, y: 96, 'text-anchor': 'middle', class: 'ci-bval' });
    svg.append(out);
    const slotOf = [null, null];
    const pos = HOME.map((p) => p.slice());
    const cards = CARDS.map((c) => s('g', { class: 'ci-card ' + c.k }, s('rect', { x: -46, y: -30, width: 92, height: 60, rx: 10 }), s('text', { y: -5, 'text-anchor': 'middle', class: 'nm' }, c.name), s('text', { y: 18, 'text-anchor': 'middle' }, c.rule)));
    svg.append(...cards, ball, bval);

    let x = 3,
      busy = false;
    const tried = new Set();
    const log = h('ol', { class: 'ci-log' });
    const readout = h('div', { class: 'readout' }, '기계 카드 f와 g를 끌어서 두 칸에 끼워 넣고 ‘넣기!’를 눌러 봐.');
    const run = h('button', { class: 'btn primary', type: 'button' }, '넣기!');
    const sx = M.slider({ id: 'ci-x', sym: 'x', label: '넣는 수', min: 1, max: 6, step: 1, value: x, color: '--C', onInput: (v) => ((x = v), resetBall()) });
    const q = h('div', { class: 'checkpoint', hidden: true });

    const place = () => {
      cards.forEach((g, i) => g.setAttribute('transform', `translate(${pos[i][0]} ${pos[i][1]})`));
      slotEls.forEach((r, i) => r.classList.toggle('full', slotOf[i] != null));
    };
    const resetBall = () => {
      M.attr(ball, { cx: 30 });
      M.attr(bval, { x: 30 });
      bval.textContent = x;
      out.textContent = '?';
    };
    cards.forEach((g, i) => {
      let off = [0, 0];
      M.draggable(g, svg, {
        onStart: (p) => (off = [pos[i][0] - p.x, pos[i][1] - p.y]),
        onMove: (p) => {
          if (busy) return;
          pos[i] = [M.clamp(p.x + off[0], 50, 350), M.clamp(p.y + off[1], 40, 228)];
          place();
        },
        onEnd: () => {
          const from = slotOf.indexOf(i);
          let best = -1,
            bd = 70;
          SLOT.forEach(([sx2, sy], k) => {
            const d = Math.hypot(pos[i][0] - sx2, pos[i][1] - sy);
            if (d < bd) (bd = d), (best = k);
          });
          if (from >= 0) slotOf[from] = null;
          if (best >= 0) {
            const other = slotOf[best];
            if (other != null) {
              if (from >= 0) {
                slotOf[from] = other;
                pos[other] = SLOT[from].slice();
              } else pos[other] = HOME[other].slice();
            }
            slotOf[best] = i;
            pos[i] = SLOT[best].slice();
          } else pos[i] = HOME[i].slice();
          place();
          resetBall();
        },
      });
    });

    run.addEventListener('click', async () => {
      if (busy) return;
      if (slotOf.some((v) => v == null)) {
        readout.innerHTML = '두 칸에 기계를 하나씩 다 끼워야 해.';
        return;
      }
      busy = true;
      run.disabled = true;
      const [a, b] = slotOf.map((k) => CARDS[k]);
      const mid = a.fn(x),
        end = b.fn(mid);
      const stops = [30, 140, 270, 372];
      const vals = [x, mid, end];
      for (let k = 0; k < 3; k++) {
        await M.tween(500, (t) => {
          const cx = stops[k] + (stops[k + 1] - stops[k]) * t;
          M.attr(ball, { cx });
          M.attr(bval, { x: cx });
          if (t > 0.5) bval.textContent = vals[Math.min(k + 1, 2)];
        });
      }
      out.textContent = end;
      // 수식 표기: 먼저 들어간 기계가 안쪽
      const nota = `(${b.name} ∘ ${a.name})(${x}) = ${b.name}(${a.name}(${x})) = ${b.name}(${mid}) = ${end}`;
      readout.innerHTML = `<b>${x}</b> → ${a.name}(${a.rule}) → <b>${mid}</b> → ${b.name}(${b.rule}) → <b>${end}</b><br><span class="formula inline">${nota}</span><br><span class="small muted">먼저 통과한 기계가 괄호 안쪽(오른쪽)에 와.</span>`;
      log.append(h('li', null, `${x}을 ${a.name} 먼저, ${b.name} 나중 → ${end}`));
      tried.add(a.k + b.k + x);
      const both = [...tried].some((t) => tried.has(t[1] + t[0] + t.slice(2)));
      if (both && q.hidden) q.hidden = false;
      M.attr(ball, { cx: 30 });
      M.attr(bval, { x: 30 });
      bval.textContent = x;
      busy = false;
      run.disabled = false;
      requestAnimationFrame(() => M.fitFormulas(el));
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '같은 수를 넣고 기계 순서만 바꿔 봤지? 결과가 어땠어?'),
      h(
        'div',
        { class: 'options' },
        ['순서를 바꾸면 결과가 달라질 수 있다', '순서는 상관없이 항상 같다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((y) => y.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.innerHTML =
                  i === 0
                    ? '맞아! g 먼저면 2(x + 3) = 2x + 6, f 먼저면 2x + 3. 그래서 f∘g ≠ g∘f. 양말·신발처럼 순서가 중요해.'
                    : '아래 기록을 다시 봐. 3을 넣었을 때 g 먼저는 12, f 먼저는 9였을 거야.';
                M.keepMath(ans);
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '기계 f는 2를 곱하고, 기계 g는 3을 더해. 카드를 끌어서 두 칸에 끼우고 숫자 공을 넣어 봐. 그다음 두 기계의 순서를 바꿔서 같은 수를 넣어 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, sx, run, readout, log)),
      q
    );
    place();
    resetBall();
  }

  /* ③ 보기: y = x에 비춰 역함수 찾기 */
  function pictorial(el, ctx) {
    const Pl = M.plane({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, width: 400, labelEvery: 2 });
    const f = (x) => 2 * x - 2;
    const finv = (x) => (x + 2) / 2;
    const layer = s('g');
    const hP = s('circle', { r: 15, class: 'handle a' });
    const hQ = s('circle', { r: 15, class: 'handle b' });
    Pl.svg.append(layer, hP, hQ);
    Pl.svg.setAttribute('aria-label', 'y = 2x − 2 그래프와 y = x에 대칭인 점');
    let px = 2.5,
      Q = [5, -4];
    const trail = new Map();
    const hits = new Map();
    let missionDone = !!ctx.rec.badges.draw;
    const mission = h('div', { class: 'mission' });
    const mach = h('div', { class: 'readout ci-mach' });
    const line = (fn, cls) => s('line', { x1: Pl.X(-6), y1: Pl.Y(fn(-6)), x2: Pl.X(6), y2: Pl.Y(fn(6)), class: cls });

    function draw() {
      const py = f(px);
      trail.set(px, [py, px]);
      const show = missionDone;
      put(
        layer,
        line((x) => x, 'ci-yx'),
        s('text', { x: Pl.X(5.2), y: Pl.Y(5.6), 'text-anchor': 'end', class: 'ci-tl m' }, 'y = x'),
        line(f, 'ci-f'),
        s('text', { x: Pl.X(3.9), y: Pl.Y(5.2), 'text-anchor': 'end', class: 'ci-tl a' }, 'y = f(x)'),
        show ? line(finv, 'ci-inv') : null,
        show ? s('text', { x: Pl.X(-5.8), y: Pl.Y(-2.9), class: 'ci-tl b' }, 'y = f⁻¹(x)') : null,
        [...trail.values()].map(([tx, ty]) => s('circle', { cx: Pl.X(tx), cy: Pl.Y(ty), r: 4, class: 'ci-trail' })),
        [...hits.values()].map(([tx, ty]) => s('circle', { cx: Pl.X(tx), cy: Pl.Y(ty), r: 8, class: 'ci-hit' })),
        Math.abs(py - px) > 1e-9 ? s('line', { x1: Pl.X(px), y1: Pl.Y(py), x2: Pl.X(py), y2: Pl.Y(px), class: 'ci-mirror' }) : null,
        s('circle', { cx: Pl.X(py), cy: Pl.Y(px), r: 7, class: 'ci-img' }),
        s('text', { x: Pl.X(px) - 18, y: Pl.Y(py) + 5, 'text-anchor': 'end', class: 'ci-tl a' }, `(${M.fmt(px)}, ${M.fmt(py)})`),
        s('text', { x: Pl.X(py) + 12, y: Pl.Y(px) + 20, class: 'ci-tl b' }, `(${M.fmt(py)}, ${M.fmt(px)})`)
      );
      M.attr(hP, { cx: Pl.X(px), cy: Pl.Y(py) });
      M.attr(hQ, { cx: Pl.X(Q[0]), cy: Pl.Y(Q[1]) });
      mach.innerHTML =
        `<span class="formula inline"><b class="a">${M.fmt(px)}</b> → [ f: ×2, −2 ] → <b class="b">${M.fmt(py)}</b></span>` +
        `<span class="formula inline"><b class="b">${M.fmt(py)}</b> → [ f⁻¹: +2, ÷2 ] → <b class="a">${M.fmt(px)}</b></span>` +
        `<span class="small">f의 점 (x, y)를 y = x에 비추면 (y, x): 입력과 출력이 자리를 바꾼 점이 f⁻¹의 점이야.</span>`;
      const onInv = Math.abs(finv(Q[0]) - Q[1]) < 1e-9;
      if (onInv) hits.set(Q.join(','), Q.slice());
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 역함수 위의 점을 찾았어. 주황 직선이 f⁻¹(x) = ½x + 1. 파란 직선과 y = x에 대해 거울 대칭이지?'
        : `<b>미션</b> 주황 점을 끌어서, <b>f⁻¹</b>의 그래프(아직 숨어 있어) 위에 있는 격자점을 <b>3개</b> 찾아 봐. 파란 점을 움직여 비춰 보면 힌트! (${hits.size}/3)` +
          (onInv ? '<br>지금 점은 f⁻¹ 위에 있어!' : '');
      if (!missionDone && hits.size >= 3) {
        missionDone = true;
        ctx.award('draw');
        draw();
        return;
      }
      requestAnimationFrame(() => M.fitFormulas(el));
    }
    M.draggable(hP, Pl.svg, {
      onMove: (p) => {
        px = M.clamp(Math.round((p.x / Pl.unit + Pl.xmin) * 2) / 2, -2, 4);
        draw();
      },
    });
    M.draggable(hQ, Pl.svg, {
      onMove: (p) => {
        Q = [M.clamp(Math.round(p.x / Pl.unit + Pl.xmin), -6, 6), M.clamp(Math.round(Pl.ymax - p.y / Pl.unit), -6, 6)];
        draw();
      },
    });

    el.append(
      h('p', { class: 'lead' }, '파란 직선은 f(x) = 2x − 2. 파란 점을 직선 위로 끌면, y = x 거울에 비친 주황 점이 함께 움직이며 자국을 남겨. 그 자국이 바로 되돌리는 함수 f⁻¹야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, Pl.svg), h('div', { class: 'controls' }, mission, mach))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula ci-fm',
      html: '<span data-sym="c"><i>f</i><sup>−1</sup></span>(<span data-sym="b"><i>f</i>(<span data-sym="a"><i>x</i></span>)</span>) = <span data-sym="a"><i>x</i></span>',
    });
    const ballG = (cx, cy, cls, t, sym) => s('g', { 'data-sym': sym }, s('circle', { cx, cy, r: 24, class: 'ci-bigball ' + cls }), s('text', { x: cx, y: cy + 6, 'text-anchor': 'middle', class: 'ci-mt' }, t));
    const boxG = (cx, cy, cls, t1, t2, sym) =>
      s('g', { 'data-sym': sym }, s('rect', { x: cx - 46, y: cy - 34, width: 92, height: 68, rx: 12, class: 'ci-box ' + cls }), s('text', { x: cx, y: cy - 6, 'text-anchor': 'middle', class: 'ci-mt' }, t1), s('text', { x: cx, y: cy + 20, 'text-anchor': 'middle', class: 'ci-lbl' }, t2));
    const arrow = (x1, y1, x2, y2) => s('line', { x1, y1, x2, y2, class: 'ci-arrow' });
    const fig = s(
      'svg',
      { viewBox: '0 0 300 220', class: 'illus linkfig', role: 'img', 'aria-label': '3이 f를 지나 4가 되고, f⁻¹를 지나 다시 3이 되는 기계 그림' },
      ballG(34, 50, 'x', '3', 'a'),
      arrow(60, 50, 86, 50),
      boxG(136, 50, 'f', 'f', '×2 → −2', 'b'),
      arrow(184, 50, 220, 50),
      ballG(250, 50, 'fx', '4', 'b'),
      arrow(250, 76, 250, 112),
      boxG(250, 148, 'inv', 'f⁻¹', '+2 → ÷2', 'c'),
      arrow(202, 148, 160, 148),
      ballG(134, 148, 'x', '3', 'a'),
      s('text', { x: 150, y: 208, 'text-anchor': 'middle', class: 'ci-lbl' }, '되돌릴 때는 마지막에 한 일부터 거꾸로!')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">x</b>: 처음 넣은 수. 기계 두 대를 지나도 그대로 돌아와.',
        b: '<b class="b">f(x)</b>: 기계 f가 만든 결과. 3 → 2를 곱하고 2를 빼서 4.',
        c: '<b class="c">f⁻¹</b>: f를 되돌리는 기계. f가 “×2 다음 −2”였으니 거꾸로 “+2 다음 ÷2”. 4 → 6 → 3.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 0
          ? '궁금증 단계에서 “3을 뺀다”를 골랐지? 정답! 마지막에 한 “+3”부터 되돌려야 해. 11 − 3 = 8, 그다음 8 ÷ 2 = 4. 신발을 먼저 벗는 것과 같아.'
          : '궁금증 단계의 답은 “3을 뺀다”야. 마지막에 한 “+3”부터 거꾸로 되돌려. 11 − 3 = 8, 그다음 8 ÷ 2 = 4. 2로 먼저 나누면 5.5 − 3 = 2.5로 틀려져.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'a' }, 'x'), '를 ', h('b', { class: 'b' }, '기계 f'), '에 넣고, 나온 값을 ', h('b', { class: 'c' }, '되돌리는 기계 f⁻¹'), '에 넣으면 처음의 ', h('b', { class: 'a' }, 'x'), '로 돌아온다. 역함수는 입력과 출력의 자리를 바꾼 함수.'),
      h('h3', null, '역함수 구하는 법 (f(x) = 2x − 2)'),
      h(
        'ol',
        { class: 'derive' },
        h('li', { class: 'now' }, h('span', { class: 'formula inline', html: '<i>y</i> = 2<i>x</i> − 2' })),
        h('li', { class: 'now' }, 'x와 y의 자리를 바꾸기: ', h('span', { class: 'formula inline', html: '<i>x</i> = 2<i>y</i> − 2' }), h('span', { class: 'why' }, '입력과 출력을 바꾸는 것 = 그래프를 y = x에 비추는 것')),
        h('li', { class: 'now' }, 'y에 대해 풀기: ', h('span', { class: 'formula inline', html: '<i>y</i> = ½<i>x</i> + 1' }), ' 이게 ', h('span', { class: 'formula inline', html: '<i>f</i><sup>−1</sup>(<i>x</i>)' }))
      ),
      h('h3', null, '합성함수와 함께'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline">(<i>f</i> ∘ <i>g</i>)(<i>x</i>) = <i>f</i>(<i>g</i>(<i>x</i>))</span> : 오른쪽 g가 먼저! 안쪽 괄호부터 계산해.' }),
        h('li', { html: '대부분 <span class="formula inline"><i>f</i> ∘ <i>g</i> ≠ <i>g</i> ∘ <i>f</i></span> (만지기 단계의 ×2, +3 기계)' }),
        h('li', { html: '양말·신발 규칙: <span class="formula inline">(<i>f</i> ∘ <i>g</i>)<sup>−1</sup> = <i>g</i><sup>−1</sup> ∘ <i>f</i><sup>−1</sup></span> 되돌릴 땐 순서도 거꾸로.' }),
        h('li', { html: '그래프: <span class="formula inline"><i>y</i> = <i>f</i><sup>−1</sup>(<i>x</i>)</span>는 <span class="formula inline"><i>y</i> = <i>f</i>(<i>x</i>)</span>를 직선 y = x에 대해 뒤집은 모양.' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 로그(L8-02)는 지수함수의 역함수야. y = 2ˣ를 y = x에 비추면 y = log₂x가 돼.')
    );
    pick(null);
  }

  M.concepts['L7-10'] = {
    prereq: ['L5-07', 'L4-03'],
    steps: {
      hook: { goal: '양말과 신발에서 출발해. 순서가 왜 중요할까? 되돌릴 때는?', render: hook },
      concrete: { goal: '함수 기계를 직접 끼워 넣고 순서를 바꿔 봐. 결과가 같을까?', render: concrete },
      pictorial: { goal: '그래프를 y = x 거울에 비춰서 되돌리는 함수를 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! f⁻¹(f(x)) = x 의 기호가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “f∘g랑 g∘f는 왜 달라? 그리고 역함수 그래프는 왜 y = x에 대칭이야?”라고 물어. 함수 기계와 양말·신발 예로 설명해 줘.',
      starter: '함수를 기계라고 생각하면, f∘g는 g 기계를 먼저 지나고…',
      keyIdeas: [
        '(f∘g)(x) = f(g(x))는 g를 먼저 하고 그 결과에 f를 하는 것이라, 순서를 바꾸면 결과가 달라질 수 있다',
        '역함수 f⁻¹는 f가 한 일을 되돌리는 함수로, f가 한 계산을 마지막 것부터 거꾸로 반대로 하면 된다 (f⁻¹(f(x)) = x)',
        '역함수는 입력과 출력을 바꾼 것이라 점 (a, b)가 (b, a)로 바뀌고, 그래서 그래프는 직선 y = x에 대해 대칭이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'f(x) = 2x + 1, g(x) = x²일 때, (f∘g)(3)의 값은?', answer: 19, hint: 'g 먼저! g(3)부터.', why: 'g(3) = 9, f(9) = 2 × 9 + 1 = 19' },
      { id: 'p2', badge: 'calc', type: 'num', q: '같은 f(x) = 2x + 1, g(x) = x²에서 (g∘f)(3)의 값은?', answer: 49, hint: '이번엔 f 먼저.', why: 'f(3) = 7, g(7) = 49. 1번 답 19와 달라: f∘g ≠ g∘f' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'f(x) = 3x − 6일 때, f⁻¹(9)의 값은?', answer: 5, hint: 'f(?) = 9 가 되는 ?를 찾아.', why: '3x − 6 = 9 → x = 5. 또는 거꾸로: 9 + 6 = 15, 15 ÷ 3 = 5' },
      {
        id: 'p4',
        badge: 'calc',
        type: 'choice',
        q: 'f(x) = 2x + 4의 역함수는?',
        options: ['y = ½x − 2', 'y = −2x − 4', 'y = 2x − 4', 'y = ½x + 4'],
        answer: 0,
        why: 'x = 2y + 4 → 2y = x − 4 → y = ½x − 2. 확인: f(1) = 6, ½ × 6 − 2 = 1 ✓',
      },
      { id: 'p5', badge: 'apply', type: 'num', q: '섭씨를 화씨로 바꾸는 식은 F = 1.8C + 32야. 미국 일기예보에서 화씨 50도라면 섭씨로 몇 도?', answer: 10, unit: '°C', hint: '거꾸로: 32를 빼고, 1.8로 나눠.', why: '(50 − 32) ÷ 1.8 = 18 ÷ 1.8 = 10' },
      { id: 'p6', badge: 'apply', type: 'num', q: '20,000원짜리 옷에 “10% 할인”과 “2,000원 쿠폰”을 둘 다 쓸 수 있어. 할인 먼저 하고 쿠폰을 쓰면, 쿠폰 먼저 쓰고 할인할 때보다 몇 원 더 싸?', answer: 200, unit: '원', hint: '할인 = ×0.9, 쿠폰 = −2000. 두 순서로 각각 계산해.', why: '할인 먼저: 18,000 − 2,000 = 16,000. 쿠폰 먼저: 18,000 × 0.9 = 16,200. 차이 200원. 합성 순서가 중요해!' },
      { id: 'p7', badge: 'apply', type: 'num', q: '비밀 암호 규칙: 수에 3을 곱하고 5를 더해서 보내. 친구에게서 26을 받았다면 원래 수는?', answer: 7, hint: '마지막에 한 +5부터 되돌려.', why: '26 − 5 = 21, 21 ÷ 3 = 7' },
    ],
  };
})();
