/* Lv5-10 확률 = 경우의 수 / 전체 */
(function () {
  const { h, s } = M;

  const CSS = `
.prb-die { fill: var(--card); stroke: var(--ink); stroke-width: 3; }
.prb-die.six { stroke: var(--C); }
.prb-pip { fill: var(--ink); }
.prb-die.six + g .prb-pip, .prb-pips.six .prb-pip { fill: var(--C); }
.prb-grab { cursor: grab; }
.prb-shadow { fill: var(--line); opacity: .6; }
.prb-grid line { stroke: var(--grid); stroke-width: 1; }
.prb-ax { stroke: var(--muted); stroke-width: 1.5; }
.prb-lbl { font-size: 13px; fill: var(--muted); }
.prb-theory { stroke: var(--hi); stroke-width: 2; stroke-dasharray: 6 5; }
.prb-path { fill: none; stroke: var(--C); stroke-width: 2.5; stroke-linejoin: round; }
.prb-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.prb-cell { fill: var(--card); stroke: var(--line); stroke-width: 1.5; cursor: pointer; }
.prb-cell.on { fill: var(--fill-c); stroke: var(--C); stroke-width: 2.5; }
.prb-cell.wrong { fill: var(--fill-b); stroke: var(--B); }
.prb-sum { font: 600 15px var(--font-math); text-anchor: middle; fill: var(--muted); pointer-events: none; }
.prb-sum.on { fill: var(--ink); }
.prb-head { fill: var(--paper); stroke: var(--line); }
.prb-htxt { font: 700 15px var(--font-math); text-anchor: middle; }
.prb-htxt.a { fill: var(--A); } .prb-htxt.b { fill: var(--B); }
.prb-bar { fill: var(--fill-a); stroke: var(--A); stroke-width: 1.5; }
.prb-bar.tgt { fill: var(--fill-c); stroke: var(--C); stroke-width: 2.5; }
.prb-sim { fill: var(--hi); stroke: var(--card); stroke-width: 1.5; }
.prb-blbl { font: 600 14px var(--font-math); text-anchor: middle; fill: var(--muted); }
.prb-blbl.in { fill: var(--A); font-weight: 700; }
.prb-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.prb-chip { font: 600 16px var(--font-math); min-width: 44px; min-height: 44px; border-radius: 10px; border: 1.5px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
.prb-chip.on { border-color: var(--C); background: var(--fill-c); }
.prb-mini .prb-mc { fill: var(--card); stroke: var(--line); stroke-width: 1; }
.prb-mini .prb-mc.seven { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.prb-mini .prb-all { fill: none; stroke: var(--B); stroke-width: 4; }
.prb-mini .prb-p { font: italic 700 22px var(--font-math); fill: var(--C); text-anchor: middle; }
.prb-tree line { stroke: var(--muted); stroke-width: 2; }
.prb-tree .prb-node { font: 700 15px var(--font-ui); text-anchor: middle; }
.prb-tree .prb-leaf { font: 600 14px var(--font-math); text-anchor: start; }
.prb-tree .prb-leaf.hit { fill: var(--C); }
.prb-hook { max-width: 420px; width: 100%; justify-self: center; }
.prb-f [data-sym="c"] { color: var(--C); }
`;
  if (!document.getElementById('prb-style')) document.head.append(h('style', { id: 'prb-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const setHTML = (el, html) => {
    el.innerHTML = html;
    M.keepMath(el);
  };
  const roll = () => 1 + Math.floor(Math.random() * 6);
  const PIPS = {
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  /** 주사위 하나 (중심 cx, cy, 한 변 size) */
  const die = (cx, cy, size, n, rot = 0, cls = '') =>
    s(
      'g',
      { transform: `translate(${cx} ${cy}) rotate(${rot})` },
      s('rect', { x: -size / 2, y: -size / 2, width: size, height: size, rx: size * 0.18, class: 'prb-die ' + cls }),
      s('g', { class: 'prb-pips ' + cls }, PIPS[n].map(([x, y]) => s('circle', { cx: x * size * 0.27, cy: y * size * 0.27, r: size * 0.085, class: 'prb-pip' })))
    );
  /** 두 주사위 합별 경우의 수 */
  const WAYS = {};
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) WAYS[a + b] = (WAYS[a + b] || 0) + 1;

  /* ① 궁금증 */
  function hook(el, ctx) {
    const svg = s(
      'svg',
      { viewBox: '0 0 300 130', class: 'prb-hook', role: 'img', 'aria-label': '주사위 두 개' },
      s('ellipse', { cx: 150, cy: 118, rx: 110, ry: 8, class: 'prb-shadow' }),
      die(105, 62, 80, 3, -10),
      die(200, 66, 80, 4, 12)
    );
    el.append(
      h('p', { class: 'lead' }, '보드게임에서 주사위 두 개를 던져 나온 눈의 합에 내기를 걸어. 맞히면 이기는 거야.'),
      h('figure', { class: 'fig prb-hook' }, svg),
      h('p', null, '합은 2부터 12까지 11가지가 나올 수 있어. 어떤 수에 걸어야 가장 유리할까? 아니면 다 똑같을까?')
    );
    M.predict(el, ctx, 'guess', '어느 합에 걸면 가장 유리할까?', ['2', '7', '12', '다 똑같다']);
  }

  /* ② 만지기: 주사위 던지기 */
  function concrete(el, ctx) {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    let n = 0;
    const hist = []; // 매번 던진 뒤 6의 상대도수
    let face = 6,
      rot = 0,
      busy = false;
    const dsvg = s('svg', { viewBox: '-40 0 280 160', role: 'img', 'aria-label': '끌어서 던지는 주사위' });
    const dg = s('g', { class: 'prb-grab' });
    dsvg.append(s('ellipse', { cx: 100, cy: 146, rx: 60, ry: 7, class: 'prb-shadow' }), dg);
    let pos = [100, 76];
    const drawDie = () => put(dg, die(pos[0], pos[1], 92, face, rot, face === 6 ? 'six' : ''), s('rect', { x: pos[0] - 60, y: pos[1] - 60, width: 120, height: 120, fill: 'transparent' }));

    const W = 420,
      H = 210;
    const CX = (i, N) => 44 + (i / N) * 360,
      CY = (f) => 186 - f * 400;
    const chart = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '던진 횟수에 따른 6이 나온 비율' });
    const cg = s('g');
    chart.append(cg);
    const meter = h('div', { class: 'meter' });
    const readout = h('p', { class: 'readout' });
    const q = h('div', { class: 'checkpoint', style: { display: 'none' } });

    function record(v) {
      counts[v]++;
      n++;
      hist.push(counts[6] / n);
    }
    function draw() {
      const N = Math.max(10, n);
      const step = Math.max(1, Math.floor(hist.length / 300));
      let d = '';
      for (let i = 0; i < hist.length; i += step) d += (d ? 'L' : 'M') + CX(i + 1, N).toFixed(1) + ' ' + CY(Math.min(hist[i], 0.42)).toFixed(1);
      if (hist.length) d += 'L' + CX(hist.length, N).toFixed(1) + ' ' + CY(Math.min(hist[hist.length - 1], 0.42)).toFixed(1);
      put(
        cg,
        s('line', { x1: 44, x2: 404, y1: CY(0), y2: CY(0), class: 'prb-ax' }),
        s('line', { x1: 44, x2: 44, y1: CY(0), y2: CY(0.42), class: 'prb-ax' }),
        [0, 0.1, 0.2, 0.3, 0.4].map((f) => s('text', { x: 38, y: CY(f) + 4, class: 'prb-lbl', 'text-anchor': 'end' }, f)),
        s('line', { x1: 44, x2: 404, y1: CY(1 / 6), y2: CY(1 / 6), class: 'prb-theory' }),
        s('text', { x: 404, y: CY(1 / 6) - 6, class: 'prb-lbl', 'text-anchor': 'end' }, '1/6 ≈ 0.167'),
        s('text', { x: 44, y: CY(0) + 18, class: 'prb-lbl' }, '1번'),
        s('text', { x: 404, y: CY(0) + 18, class: 'prb-lbl', 'text-anchor': 'end' }, `${N}번`),
        s('text', { x: 50, y: 14, class: 'prb-lbl' }, '6이 나온 비율'),
        d ? s('path', { d, class: 'prb-path' }) : ''
      );
      const mx = Math.max(1, ...counts);
      meter.replaceChildren(
        ...[1, 2, 3, 4, 5, 6].map((v) =>
          h(
            'div',
            { class: 'bar-row' },
            h('span', null, `눈 ${v}`),
            h('div', { class: 'bar' }, h('i', { class: 'seg ' + (v === 6 ? 'c' : 'a'), style: { width: (counts[v] / mx) * 100 + '%' } })),
            h('output', null, counts[v])
          )
        )
      );
      setHTML(
        readout,
        n
          ? `던진 횟수 <b>${n}</b>번, 6이 나온 횟수 <b class="c">${counts[6]}</b>번<br>6의 비율(상대도수) = <span class="nw">${counts[6]} ÷ ${n} ≈ <b class="c">${(counts[6] / n).toFixed(3)}</b></span>`
          : '주사위를 손가락으로 휙 끌었다 놓으면 던져져. 몇 번 던져 보고, 버튼으로 한꺼번에도 던져 봐.'
      );
      if (n >= 100 && q.style.display === 'none') {
        q.style.display = '';
        M.polish(q);
      }
    }
    async function throwOne() {
      if (busy) return;
      busy = true;
      const result = roll();
      await M.tween(600, (t) => {
        face = t < 1 ? roll() : result;
        rot = (1 - t) * 540;
        pos = [100, 76 - Math.sin(t * Math.PI) * 30];
        drawDie();
      });
      record(result);
      busy = false;
      draw();
    }
    const many = (k) => {
      for (let i = 0; i < k; i++) record(roll());
      face = roll();
      rot = 0;
      drawDie();
      draw();
    };
    let start = null;
    M.draggable(dg, dsvg, {
      onStart: (p) => (start = p),
      onMove: (p) => {
        if (busy) return;
        pos = [M.clamp(p.x, 50, 150), M.clamp(p.y, 40, 110)];
        rot = (p.x - (start ? start.x : 100)) * 0.8;
        drawDie();
      },
      onEnd: () => {
        pos = [100, 76];
        throwOne();
      },
    });
    const btns = h(
      'div',
      { class: 'prb-btns' },
      h('button', { class: 'btn', type: 'button', onclick: () => many(10) }, '10번'),
      h('button', { class: 'btn', type: 'button', onclick: () => many(100) }, '100번'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => many(1000) }, '1000번'),
      h(
        'button',
        {
          class: 'btn ghost',
          type: 'button',
          onclick: () => {
            counts.fill(0);
            n = 0;
            hist.length = 0;
            draw();
          },
        },
        '처음부터'
      )
    );

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '처음 몇 번은 그래프가 들쭉날쭉했지? 많이 던질수록 6이 나오는 비율은 어떻게 돼?'),
      h(
        'div',
        { class: 'options' },
        ['1/6 근처로 점점 모인다', '점점 커진다', '끝까지 들쭉날쭉하다'].map((o, i) =>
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
                    ? '맞아! 눈은 6가지이고 모두 똑같이 나올 수 있으니까, 오래 던지면 6은 전체의 <b>1/6</b>쯤 나와. 이 “오래 던졌을 때 다가가는 값”이 바로 <b>확률</b>이야. 던지지 않고도 <span class="nw">(6이 나오는 경우 1가지) ÷ (전체 6가지)</span>로 미리 알 수 있지.'
                    : '“1000번” 버튼을 몇 번 더 눌러 봐. 초록 선이 점선(1/6)에서 멀어지니, 가까워지니?'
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
      h('p', { class: 'lead' }, '주사위를 던졌을 때 6이 나올 가능성은 얼마일까? 직접 던져서 6이 나온 비율을 재 보자.'),
      h('div', { class: 'split' }, h('div', { class: 'controls' }, h('figure', { class: 'fig' }, dsvg), btns, meter), h('div', { class: 'controls' }, h('figure', { class: 'fig' }, chart), readout)),
      q
    );
    drawDie();
    draw();
  }

  /* ③ 보기: 두 주사위 표 */
  function pictorial(el, ctx) {
    const C0 = 44,
      CS = 42;
    let target = 7;
    const sel = new Set();
    let done = !!ctx.rec.badges.draw;
    let sim = null;
    const tbl = s('svg', { viewBox: `0 0 ${C0 + 6 * CS + 4} ${C0 + 6 * CS + 4}`, role: 'img', 'aria-label': '두 주사위 눈의 6×6 표' });
    const tg = s('g');
    tbl.append(tg);
    const hsvg = s('svg', { viewBox: '0 0 420 190', role: 'img', 'aria-label': '합별 경우의 수 막대그래프' });
    const hg = s('g');
    hsvg.append(hg);
    const chips = h('div', { class: 'prb-chips' });
    const mission = h('div', { class: 'mission' });
    const readout = h('p', { class: 'readout' });
    const simBtn = h('button', { class: 'btn primary', type: 'button' }, '주사위 2개 1000번 던져서 확인');

    function drawTable() {
      const kids = [s('rect', { x: 0, y: 0, width: C0 - 2, height: C0 - 2, class: 'prb-head' }), s('text', { x: 10, y: 18, class: 'prb-htxt a' }, '가'), s('text', { x: 32, y: 36, class: 'prb-htxt b' }, '나')];
      for (let i = 1; i <= 6; i++) {
        kids.push(
          s('rect', { x: C0 + (i - 1) * CS, y: 0, width: CS - 2, height: C0 - 2, class: 'prb-head' }),
          s('text', { x: C0 + (i - 0.5) * CS - 1, y: 27, class: 'prb-htxt b' }, i),
          s('rect', { x: 0, y: C0 + (i - 1) * CS, width: C0 - 2, height: CS - 2, class: 'prb-head' }),
          s('text', { x: C0 / 2 - 1, y: C0 + (i - 0.5) * CS + 5, class: 'prb-htxt a' }, i)
        );
      }
      for (let a = 1; a <= 6; a++)
        for (let b = 1; b <= 6; b++) {
          const key = a * 10 + b;
          const on = sel.has(key);
          const wrong = on && a + b !== target;
          const r = s('rect', { x: C0 + (b - 1) * CS, y: C0 + (a - 1) * CS, width: CS - 2, height: CS - 2, rx: 6, class: 'prb-cell' + (on ? ' on' : '') + (wrong ? ' wrong' : '') });
          r.addEventListener('click', () => {
            sel.has(key) ? sel.delete(key) : sel.add(key);
            update();
          });
          kids.push(r, s('text', { x: C0 + (b - 0.5) * CS - 1, y: C0 + (a - 0.5) * CS + 5, class: 'prb-sum' + (on ? ' on' : '') }, a + b));
        }
      put(tg, kids);
    }
    function drawHist() {
      const BX = (k) => 30 + (k - 2) * 35,
        BY = (v) => 160 - v * 22;
      put(
        hg,
        s('line', { x1: 20, x2: 410, y1: 160, y2: 160, class: 'prb-ax' }),
        Array.from({ length: 11 }, (_, i) => {
          const k = i + 2;
          return [
            s('rect', { x: BX(k), y: BY(WAYS[k]), width: 28, height: WAYS[k] * 22, rx: 3, class: 'prb-bar' + (k === target ? ' tgt' : '') }),
            s('text', { x: BX(k) + 14, y: 176, class: 'prb-blbl' }, k),
            s('text', { x: BX(k) + 14, y: 155, class: 'prb-blbl in' }, WAYS[k]),
            sim ? s('circle', { cx: BX(k) + 14, cy: BY((sim[k] / sim.n) * 36), r: 6, class: 'prb-sim' }) : '',
          ];
        }),
        s('text', { x: 20, y: 188, class: 'prb-lbl' }, '합'),
        sim ? s('text', { x: 410, y: 14, class: 'prb-lbl', 'text-anchor': 'end' }, `● = ${sim.n}번 던진 결과(36칸 기준으로 환산)`) : ''
      );
    }
    function drawChips() {
      chips.replaceChildren(
        ...Array.from({ length: 11 }, (_, i) => i + 2).map((k) =>
          h(
            'button',
            {
              class: 'prb-chip' + (k === target ? ' on' : ''),
              type: 'button',
              onclick: () => {
                target = k;
                sel.clear();
                update();
              },
            },
            k
          )
        )
      );
    }
    function update() {
      drawTable();
      drawHist();
      drawChips();
      const right = [...sel].filter((key) => Math.floor(key / 10) + (key % 10) === target).length;
      const wrong = sel.size - right;
      const ok = right === WAYS[target] && wrong === 0;
      setHTML(
        readout,
        `합이 <b>${target}</b>인 칸: 지금 <b class="c">${right}</b>칸 골랐어${wrong ? `, 잘못 고른 칸 <b class="b">${wrong}</b>개` : ''}.` +
          (ok ? `<br>그러니까 P(합 = ${target}) = <span class="nw"><b class="c">${WAYS[target]}</b> / <b class="b">36</b> ≈ ${(WAYS[target] / 36).toFixed(3)}</span>` : '')
      );
      if (ok && target === 7 && !done) {
        done = true;
        ctx.award('draw');
      }
      mission.innerHTML = done
        ? '<b>미션 완료!</b> 합이 7인 경우는 (1,6) (2,5) (3,4) (4,3) (5,2) (6,1) 여섯 가지. 대각선 한 줄이 꽉 차지? 다른 합도 눌러 보고, 아래 버튼으로 실제로 던져서 확인해 봐.'
        : '<b>미션</b> 표에서 두 주사위 눈의 합이 <b>7</b>이 되는 칸을 모두 눌러 칠해 봐. (가)와 (나)는 서로 다른 주사위야.';
      M.keepMath(mission);
    }
    simBtn.addEventListener('click', () => {
      sim = sim || { n: 0 };
      for (let i = 0; i < 1000; i++) {
        const v = roll() + roll();
        sim[v] = (sim[v] || 0) + 1;
        sim.n++;
      }
      for (let k = 2; k <= 12; k++) sim[k] = sim[k] || 0;
      drawHist();
      simBtn.textContent = `1000번 더 던지기 (지금 ${sim.n}번)`;
    });

    el.append(
      h('p', { class: 'lead' }, '주사위 두 개를 (가), (나)라고 하면 나올 수 있는 경우는 6 × 6 = 36가지야. 표의 칸 하나가 경우 하나, 칸 안의 수는 두 눈의 합이야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, tbl), h('div', { class: 'controls' }, mission, h('p', { class: 'muted small' }, '찾을 합 고르기'), chips, readout)),
      h('h3', null, '합마다 몇 칸일까?'),
      h('figure', { class: 'fig' }, hsvg),
      h('div', { class: 'prb-btns' }, simBtn)
    );
    update();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula fit prb-f',
      html: '<span data-sym="c"><i>P</i>(A)</span> = <span class="frac"><span class="num" data-sym="a">A가 일어나는 경우의 수</span><span class="den" data-sym="b">모든 경우의 수</span></span>',
    });
    const S = 26,
      O = 10;
    const cells = [];
    for (let a = 1; a <= 6; a++)
      for (let b = 1; b <= 6; b++) {
        const seven = a + b === 7;
        cells.push(s('rect', { x: O + (b - 1) * S, y: O + (a - 1) * S, width: S - 3, height: S - 3, rx: 3, class: 'prb-mc' + (seven ? ' seven' : ''), 'data-sym': seven ? 'a' : null }));
      }
    const fig = s(
      'svg',
      { viewBox: '0 0 300 180', class: 'linkfig prb-mini', role: 'img', 'aria-label': '36칸 중 합이 7인 6칸' },
      s('rect', { x: O - 4, y: O - 4, width: 6 * S + 5, height: 6 * S + 5, rx: 6, class: 'prb-all', 'data-sym': 'b' }),
      cells,
      s('text', { x: 240, y: 84, class: 'prb-p', 'data-sym': 'c' }, '6/36'),
      s('text', { x: 240, y: 112, class: 'prb-p', 'data-sym': 'c' }, '= 1/6')
    );
    const note = h('p', { class: 'sym-note' }, '식의 부분을 눌러 봐. 주사위 두 개 표(합이 7인 사건)에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">A가 일어나는 경우의 수</b>: 내가 원하는 결과의 개수. 합이 7인 칸은 6개.',
        b: '<b class="b">모든 경우의 수</b>: 일어날 수 있는 모든 결과. 두 주사위면 6 × 6 = 36. 단, 모든 경우가 <b>똑같이 일어날 수 있어야</b> 해!',
        c: '<b class="c">P(A)</b>: 사건 A의 확률. 6/36 = 1/6. 많이 던지면 상대도수가 이 값으로 다가가.',
      },
      note
    );

    // 동전 2개 나뭇가지 그림
    const tree = s(
      'svg',
      { viewBox: '0 0 300 150', class: 'prb-tree', role: 'img', 'aria-label': '동전 두 개의 나뭇가지 그림' },
      s('line', { x1: 30, y1: 75, x2: 110, y2: 38 }),
      s('line', { x1: 30, y1: 75, x2: 110, y2: 112 }),
      s('line', { x1: 130, y1: 38, x2: 200, y2: 18 }),
      s('line', { x1: 130, y1: 38, x2: 200, y2: 56 }),
      s('line', { x1: 130, y1: 112, x2: 200, y2: 94 }),
      s('line', { x1: 130, y1: 112, x2: 200, y2: 132 }),
      s('text', { x: 20, y: 80, class: 'prb-node' }, '●'),
      s('text', { x: 120, y: 43, class: 'prb-node' }, '앞'),
      s('text', { x: 120, y: 117, class: 'prb-node' }, '뒤'),
      [
        ['앞', '앞앞', 22, false],
        ['뒤', '앞뒤', 60, true],
        ['앞', '뒤앞', 98, true],
        ['뒤', '뒤뒤', 136, false],
      ].map(([n, leaf, y, hit]) => [s('text', { x: 210, y, class: 'prb-node' }, n), s('text', { x: 232, y, class: 'prb-leaf' + (hit ? ' hit' : '') }, leaf)])
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “7”이라고 예측했지? 정답! 합 7은 36가지 중 6가지(1/6)로 가장 많아. 2와 12는 각각 1가지(1/36)뿐이야.'
          : '궁금증 단계의 답: <b>7</b>에 걸어야 해. 합 7은 36가지 중 6가지(확률 1/6)로 가장 많고, 2와 12는 1가지(1/36)뿐이야. 합 11가지가 똑같이 나오는 게 아니라, 각 합을 만드는 “방법의 수”가 다르거든.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '똑같이 일어날 수 있는 ', h('b', { class: 'b' }, '모든 경우'), ' 가운데 ', h('b', { class: 'a' }, '내가 원하는 경우'), '가 차지하는 비율이 ', h('b', { class: 'c' }, '확률'), '이다.'),
      h('h3', null, '같은 공식, 다른 모양: 나뭇가지 그림'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, tree), h('p', null, '동전 두 개를 던지면 앞앞, 앞뒤, 뒤앞, 뒤뒤 4가지. 앞면이 딱 1개인 경우는 2가지(초록)니까 확률은 2/4 = 1/2. 가지를 끝까지 그리면 빠뜨리는 경우가 없어.')),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline">0 ≤ <i>P</i>(A) ≤ 1</span>. 절대 안 일어나면 0, 반드시 일어나면 1.' }),
        h('li', { html: '<span class="formula inline"><i>P</i>(A가 아님) = 1 − <i>P</i>(A)</span>. 예: 6이 안 나올 확률 = 1 − 1/6 = 5/6.' }),
        h('li', null, '확률은 “다음 한 번”을 맞히는 게 아니라 “오래 반복하면 어느 비율로 나오는지”를 말해.')
      ),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 경우의 수를 빠르게 세는 순열과 조합(L7-09), 그리고 조건이 붙은 확률(L10-02).')
    );
    pick(null);
  }

  M.concepts['L5-10'] = {
    prereq: ['L2-05', 'L3-10'],
    steps: {
      hook: { goal: '주사위 게임에서 출발. 어느 합에 거는 게 유리할까?', render: hook },
      concrete: { goal: '주사위를 직접 던지고, 많이 던질수록 비율이 어디로 가는지 봐.', render: concrete },
      pictorial: { goal: '36칸 표로 모든 경우를 펼쳐 놓고 세어 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! 확률 공식의 분자와 분모가 표의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “주사위 두 개 합은 2부터 12까지 11가지니까 7이 나올 확률은 1/11이지?”라고 해. 왜 틀렸는지, 확률이 무엇인지 설명해 줘.',
      starter: '두 주사위의 경우를 표로 그려 보면…',
      keyIdeas: [
        '확률은 똑같이 일어날 수 있는 모든 경우 중에서 원하는 경우가 차지하는 비율(원하는 경우의 수 ÷ 모든 경우의 수)이다',
        '두 주사위는 6 × 6 = 36가지가 똑같이 일어날 수 있고, 합 7을 만드는 경우는 6가지라서 확률이 6/36 = 1/6이다 (합 11가지는 똑같이 일어나지 않는다)',
        '실제로 많이 던질수록 상대도수(나온 횟수 ÷ 던진 횟수)가 확률에 가까워진다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '주사위 한 개를 던질 때 3의 배수의 눈이 나올 확률은? (분수로 써도 돼, 예: 1/2)', answer: 1 / 3, tol: 0.01, hint: '3의 배수 눈은 몇 개?', why: '3, 6 → 2가지. 2/6 = 1/3' },
      { id: 'p2', badge: 'calc', type: 'num', q: '동전 세 개를 던질 때 모두 앞면이 나올 확률은?', answer: 1 / 8, tol: 0.005, hint: '모든 경우는 2 × 2 × 2', why: '모든 경우 8가지 중 앞앞앞 1가지 → 1/8' },
      { id: 'p3', badge: 'calc', type: 'num', q: '주사위 두 개를 던질 때 두 눈의 합이 5일 확률은?', answer: 4 / 36, tol: 0.005, hint: '(1, 4)부터 세어 봐.', why: '(1,4) (2,3) (3,2) (4,1) → 4가지. 4/36 = 1/9' },
      { id: 'p4', badge: 'calc', type: 'num', q: '내일 비가 올 확률이 0.3이야. 비가 오지 않을 확률은?', answer: 0.7, hint: 'P(A가 아님) = 1 − P(A)', why: '1 − 0.3 = 0.7' },
      { id: 'p5', badge: 'apply', type: 'num', q: '1번부터 20번까지 번호표 중 하나를 뽑아 발표자를 정해. 뽑힌 번호가 4의 배수일 확률은?', answer: 0.25, tol: 0.005, hint: '4의 배수는 4, 8, …', why: '4, 8, 12, 16, 20 → 5가지. 5/20 = 1/4' },
      { id: 'p6', badge: 'apply', type: 'choice', q: '동전을 10번 던졌더니 앞면이 7번 나왔어. 11번째에 앞면이 나올 확률은?', options: ['7/10', '1/2', '3/10', '앞면이 많이 나왔으니 뒷면이 더 잘 나온다'], answer: 1, hint: '동전은 지난 결과를 기억할까?', why: '동전은 앞의 결과를 기억하지 않아. 매번 앞면 1가지 / 전체 2가지 = 1/2. 7/10은 상대도수일 뿐이야' },
      { id: 'p7', badge: 'apply', type: 'num', q: '서현이와 친구가 가위바위보를 한 번 해. 비길 확률은?', answer: 1 / 3, tol: 0.01, hint: '두 사람이 낼 수 있는 경우는 3 × 3', why: '모든 경우 9가지 중 같은 것을 내는 경우 3가지 → 3/9 = 1/3' },
    ],
  };
})();
