/* Lv7-9 순열과 조합 nPr, nCr */
(function () {
  const { h, s } = M;

  const CSS = `
.pm-seat { fill: var(--paper); stroke: var(--line); stroke-width: 2.5; stroke-dasharray: 7 5; }
.pm-seat.full { stroke: var(--ink); stroke-dasharray: none; }
.pm-seatlbl { font: 600 13px var(--font-ui); fill: var(--muted); }
.pm-chip circle { stroke-width: 3; }
.pm-chip text { font: 700 14px var(--font-ui); pointer-events: none; }
.pm-chip.dragging circle { stroke-width: 5; }
.pm-k0 { fill: var(--fill-a); stroke: var(--A); } .pm-k1 { fill: var(--fill-b); stroke: var(--B); } .pm-k2 { fill: var(--fill-c); stroke: var(--C); }
.pm-tree line { stroke: var(--line); stroke-width: 2; }
.pm-tree line.on { stroke: var(--hi); stroke-width: 3.5; }
.pm-tree circle { stroke-width: 2; opacity: .35; }
.pm-tree circle.on { opacity: 1; stroke-width: 3; }
.pm-tree text { font: 700 12px var(--font-ui); pointer-events: none; }
.pm-tree .root { fill: var(--ink); opacity: 1; }
.pm-tree .lvl { font: 600 12px var(--font-ui); fill: var(--muted); }
.pm-found { display: flex; flex-wrap: wrap; gap: 6px; }
.pm-found span { padding: 2px 10px; border-radius: 999px; border: 1.5px solid var(--ok); color: var(--ok); background: var(--ok-soft); font-size: 14px; font-weight: 600; }
.pm-f0 { fill: var(--fill-b); stroke: var(--B); } .pm-f1 { fill: var(--paper); stroke: var(--ink); } .pm-f2 { fill: var(--fill-c); stroke: var(--C); }
.pm-f3 { fill: var(--hi-soft); stroke: var(--sun); } .pm-f4 { fill: var(--fill-a); stroke: var(--A); }
.pm-sc { stroke-width: 2; }
.pm-sl { font: 700 11px var(--font-ui); pointer-events: none; }
.pm-ord { transition: opacity .35s; }
.pm-grid.gone .pm-ord.rest { opacity: .1; }
.pm-brace { fill: none; stroke: var(--hi); stroke-width: 1.5; stroke-dasharray: 4 4; }
.pm-cup { fill: var(--card); stroke: var(--ink); stroke-width: 2; }
.pm-arrow { stroke: var(--muted); stroke-width: 2; }
.pm-flav { display: flex; flex-wrap: wrap; gap: 8px; }
.pm-flav button { min-width: 64px; min-height: 56px; border-radius: 999px; font: 700 16px var(--font-ui); cursor: pointer; border: 2.5px solid var(--line); background: var(--card); color: var(--ink); }
.pm-flav button.sel { box-shadow: 0 0 0 3px var(--hi); }
.pm-flav .c0 { border-color: var(--B); } .pm-flav .c1 { border-color: var(--ink); } .pm-flav .c2 { border-color: var(--C); } .pm-flav .c3 { border-color: var(--sun); }
.pm-cups { display: flex; flex-wrap: wrap; gap: 8px; min-height: 40px; }
.pm-cups span { padding: 4px 12px; border-radius: 10px 10px 18px 18px; border: 2px solid var(--ink); font-weight: 600; font-size: 15px; background: var(--paper); }
.pm-f [data-sym="r"] { color: var(--A); }
.linkfig .pm-ord, .linkfig .pm-cupg { transition: opacity .25s; }
.pm-hook text { font: 700 15px var(--font-ui); }
.pm-cone { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2; }
`;
  if (!document.getElementById('pm-style')) document.head.append(h('style', { id: 'pm-style', text: CSS }));

  const FL = ['딸기', '초코', '민트', '바닐라', '블루'];
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
  const P = (n, r) => (r === 0 ? 1 : n * P(n - 1, r - 1));
  /** n개 중 r개 조합 (사전순) */
  const combos = (n, r, start = 0) => (r === 0 ? [[]] : Array.from({ length: n - start }, (_, i) => start + i).flatMap((i) => combos(n, r - 1, i + 1).map((c) => [i, ...c])));
  const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
  const scoop = (x, y, f, r = 9) => [s('circle', { cx: x, cy: y, r, class: 'pm-sc pm-f' + f }), s('text', { x, y: y + r * 0.4, 'text-anchor': 'middle', class: 'pm-sl', style: r > 12 ? 'font-size:15px' : null }, FL[f][0])];
  /** 한 줄에 조합 하나: 순서 바꾼 것들 + 화살표 + 컵 */
  const orderingRow = (cmb, y, opt = {}) => {
    const r = cmb.length;
    const w = r * 20 + 14;
    const ps = perms(cmb);
    const g = [];
    ps.forEach((p, j) => {
      const x0 = 14 + j * w;
      g.push(s('g', { class: 'pm-ord' + (j ? ' rest' : ''), 'data-sym': opt.sym ? 'p' : null }, p.map((f, k) => scoop(x0 + 10 + k * 20, y, f))));
    });
    const endX = 14 + ps.length * w;
    if (opt.brace) g.push(s('rect', { x: 8, y: y - 13, width: endX - 8, height: 26, rx: 8, class: 'pm-brace', 'data-sym': 'r' }));
    g.push(s('line', { x1: endX + 4, y1: y, x2: endX + 22, y2: y, class: 'pm-arrow' }));
    const cx = endX + 30;
    g.push(
      s(
        'g',
        { class: 'pm-cupg', 'data-sym': opt.sym ? 'c' : null },
        s('path', { d: `M${cx} ${y - 4} h${r * 14 + 8} l-5 16 h${-(r * 14 - 2)} Z`, class: 'pm-cup' }),
        cmb.map((f, k) => scoop(cx + 11 + k * 14, y - 8, f, 7))
      )
    );
    return { g, width: cx + r * 14 + 16 };
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const svg = s(
      'svg',
      { viewBox: '0 0 360 222', class: 'illus pm-hook', role: 'img', 'aria-label': '세 가지 맛을 담은 컵과 3단 콘' },
      // 컵
      s('path', { d: 'M40 110 h110 l-14 70 h-82 Z', class: 'pm-cup' }),
      scoop(68, 98, 0, 18),
      scoop(122, 98, 2, 18),
      scoop(95, 78, 3, 18),
      s('text', { x: 95, y: 212, 'text-anchor': 'middle' }, '컵: 순서 상관없음'),
      // 콘
      s('path', { d: 'M240 120 h56 l-28 72 Z', class: 'pm-cone' }),
      scoop(268, 106, 0, 18),
      scoop(268, 72, 2, 18),
      scoop(268, 38, 3, 18),
      s('text', { x: 315, y: 112, class: 'pm-seatlbl' }, '1층'),
      s('text', { x: 315, y: 78, class: 'pm-seatlbl' }, '2층'),
      s('text', { x: 315, y: 44, class: 'pm-seatlbl' }, '3층'),
      s('text', { x: 268, y: 212, 'text-anchor': 'middle' }, '콘: 순서가 있어')
    );
    el.append(
      h('p', { class: 'lead' }, '아이스크림 가게에 맛이 5가지 있어. 서로 다른 맛 3개를 고르는데, 컵에 담으면 섞여서 순서가 상관없고, 콘에 3단으로 쌓으면 아래부터 순서가 보여.'),
      h('figure', { class: 'fig', style: { maxWidth: '420px' } }, svg),
      h('p', null, '딸기·민트·바닐라 콘과 바닐라·민트·딸기 콘은 다른 콘이야. 그런데 컵이면? 같은 컵이지. 그럼 가능한 콘과 컵의 가짓수는 얼마나 차이 날까? 하나하나 다 세지 않고 알 수 있을까?')
    );
    M.predict(el, ctx, 'guess', '5가지 맛 중 3개를 고를 때, 3단 콘의 가짓수는 컵의 가짓수와 비교해서?', ['같다', '콘이 6배 많다', '콘이 3배 많다', '컵이 더 많다']);
  }

  /* ② 만지기: 3명을 3자리에 줄 세우기 + 나뭇가지 그림 */
  const KIDS = ['민지', '지우', '하준'];
  function concrete(el, ctx) {
    const svg = s('svg', { viewBox: '0 0 400 220', class: 'illus', role: 'img', 'aria-label': '세 자리에 친구 세 명 줄 세우기' });
    const SEAT = [
      [80, 70],
      [200, 70],
      [320, 70],
    ];
    const HOME = [
      [120, 180],
      [200, 180],
      [280, 180],
    ];
    const seatEls = SEAT.map(([x, y], i) => s('rect', { x: x - 42, y: y - 38, width: 84, height: 76, rx: 14, class: 'pm-seat' }));
    svg.append(...seatEls, ...SEAT.map(([x, y], i) => s('text', { x, y: y - 44, 'text-anchor': 'middle', class: 'pm-seatlbl' }, `${i + 1}번 자리`)));
    svg.append(s('text', { x: 200, y: 140, 'text-anchor': 'middle', class: 'pm-seatlbl' }, '대기석'));
    const seatOf = [null, null, null]; // 자리 → 아이
    const pos = HOME.map((p) => p.slice());
    const chips = KIDS.map((k, i) => s('g', { class: 'pm-chip' }, s('circle', { r: 28, class: 'pm-k' + i }), s('text', { y: 5, 'text-anchor': 'middle' }, k)));
    svg.append(...chips);

    const tree = s('svg', { viewBox: '0 0 400 232', class: 'illus pm-tree', role: 'img', 'aria-label': '줄 세우기 나뭇가지 그림' });
    const found = new Set();
    const list = h('div', { class: 'pm-found' });
    const readout = h('div', { class: 'readout' });
    const q = h('div', { class: 'checkpoint', hidden: true });
    const reset = h('button', { class: 'btn ghost', type: 'button' }, '다시 비우기');

    function drawTree() {
      const L1 = [96, 218, 340];
      const nodes = [],
        edges = [];
      [0, 1, 2].forEach((a, i) => {
        const x1 = L1[i];
        const on1 = [...found].some((k) => k[0] === String(a));
        edges.push(s('line', { x1: 218, y1: 22, x2: x1, y2: 82, class: on1 ? 'on' : '' }));
        nodes.push([x1, 82, a, on1]);
        [0, 1, 2]
          .filter((b) => b !== a)
          .forEach((b, j) => {
            const x2 = x1 + (j ? 30 : -30);
            const c = 3 - a - b;
            const on2 = [...found].some((k) => k.startsWith(`${a}${b}`));
            const on3 = found.has(`${a}${b}${c}`);
            edges.push(s('line', { x1, y1: 82, x2, y2: 142, class: on2 ? 'on' : '' }), s('line', { x1: x2, y1: 142, x2, y2: 198, class: on3 ? 'on' : '' }));
            nodes.push([x2, 142, b, on2], [x2, 198, c, on3]);
          });
      });
      put(
        tree,
        s('text', { x: 4, y: 86, class: 'lvl' }, '1번'),
        s('text', { x: 4, y: 146, class: 'lvl' }, '2번'),
        s('text', { x: 4, y: 202, class: 'lvl' }, '3번'),
        edges,
        s('circle', { cx: 218, cy: 22, r: 7, class: 'root' }),
        nodes.map(([x, y, k, on]) => [s('circle', { cx: x, cy: y, r: 15, class: 'pm-k' + k + (on ? ' on' : '') }), s('text', { x, y: y + 4, 'text-anchor': 'middle', style: { opacity: on ? 1 : 0.4 } }, KIDS[k][0])]),
        s('text', { x: 200, y: 226, 'text-anchor': 'middle', class: 'lvl' }, `고를 수 있는 사람: 1번 자리 3명 → 2번 자리 2명 → 3번 자리 1명`)
      );
    }
    function place() {
      chips.forEach((g, i) => g.setAttribute('transform', `translate(${pos[i][0]} ${pos[i][1]})`));
      seatEls.forEach((r, i) => r.classList.toggle('full', seatOf[i] != null));
    }
    function update() {
      if (seatOf.every((x) => x != null)) {
        const key = seatOf.join('');
        const fresh = !found.has(key);
        found.add(key);
        readout.innerHTML = fresh
          ? `새로운 줄 발견! <b>${seatOf.map((k) => KIDS[k]).join(' → ')}</b>. 다시 비우거나 두 친구 자리를 바꿔 봐.`
          : `<b>${seatOf.map((k) => KIDS[k]).join(' → ')}</b>는 이미 찾은 줄이야. 다른 순서를 찾아 봐.`;
      } else readout.innerHTML = `찾은 줄 세우기: <b>${found.size}</b>가지. 세 자리를 다 채워 봐.`;
      list.replaceChildren(...[...found].map((k) => h('span', null, [...k].map((c) => KIDS[+c][0]).join(''))));
      drawTree();
      if (found.size === 6 && q.hidden) q.hidden = false;
    }
    chips.forEach((g, i) => {
      let off = [0, 0];
      M.draggable(g, svg, {
        onStart: (p) => (off = [pos[i][0] - p.x, pos[i][1] - p.y]),
        onMove: (p) => {
          pos[i] = [M.clamp(p.x + off[0], 30, 370), M.clamp(p.y + off[1], 30, 192)];
          place();
        },
        onEnd: () => {
          const from = seatOf.indexOf(i);
          let best = -1,
            bd = 60;
          SEAT.forEach(([x, y], k) => {
            const d = Math.hypot(pos[i][0] - x, pos[i][1] - y);
            if (d < bd) (bd = d), (best = k);
          });
          if (from >= 0) seatOf[from] = null;
          if (best >= 0) {
            const other = seatOf[best];
            if (other != null) {
              // 자리에 있던 친구는 내가 있던 곳(자리 또는 대기석)으로
              if (from >= 0) {
                seatOf[from] = other;
                pos[other] = SEAT[from].slice();
              } else pos[other] = HOME[other].slice();
            }
            seatOf[best] = i;
            pos[i] = SEAT[best].slice();
          } else pos[i] = HOME[i].slice();
          place();
          update();
        },
      });
    });
    reset.addEventListener('click', () => {
      seatOf.fill(null);
      HOME.forEach((p, i) => (pos[i] = p.slice()));
      place();
      update();
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '6가지를 다 찾았어! 왜 딱 6가지일까?'),
      h(
        'div',
        { class: 'options' },
        ['3 × 2 × 1', '3 + 2 + 1', '3 × 3'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.innerHTML =
                  i === 0
                    ? '맞아! 1번 자리에 올 사람 3명, 그 각각마다 2번 자리 2명, 마지막 자리는 남은 1명. 나뭇가지가 3갈래 → 2갈래 → 1갈래로 뻗으니 3 × 2 × 1 = 6. 이걸 <b>3!</b>(3 팩토리얼)이라고 써.'
                    : i === 1
                      ? '3 + 2 + 1도 6이지만 우연이야! 4명이면 4 + 3 + 2 + 1 = 10인데 실제로는 24가지야. 나뭇가지 그림에서 가지가 “각각마다” 갈라지는 걸 봐.'
                      : '3 × 3이면 9가지인데, 한 사람이 두 자리에 앉을 수는 없잖아. 앉은 사람은 빠져.';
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
      h('p', { class: 'lead' }, '민지, 지우, 하준이를 끌어서 1·2·3번 자리에 앉혀 봐. 앉히는 순서를 바꿔 가며 서로 다른 줄 세우기를 모두 찾아. 아래 나뭇가지 그림에 찾은 길이 표시돼.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, list, reset)),
      h('figure', { class: 'fig', style: { maxWidth: '480px' } }, tree),
      q
    );
    place();
    update();
  }

  /* ③ 보기: 순서 있는 줄 세우기를 같은 팀끼리 묶기 + 컵 만들기 미션 */
  function pictorial(el, ctx) {
    let n = 4,
      r = 2,
      gone = false;
    const grid = s('svg', { class: 'illus pm-grid', role: 'img', 'aria-label': '순서 있는 줄 세우기를 같은 맛 조합끼리 한 줄로 묶은 그림' });
    const readout = h('div', { class: 'readout' });
    const toggle = h('button', { class: 'btn primary', type: 'button' }, '순서 지우기');
    const sn = M.slider({ id: 'pm-n', sym: 'n', label: '맛 개수', min: 3, max: 5, step: 1, value: n, color: '--B', onInput: (v) => ((n = v), draw()) });
    const sr = M.slider({ id: 'pm-r', sym: 'r', label: '고를 개수', min: 1, max: 3, step: 1, value: r, color: '--A', onInput: (v) => ((r = v), draw()) });

    function draw() {
      const cs = combos(n, r);
      let W = 0;
      const rows = cs.map((c, i) => {
        const row = orderingRow(c, 20 + i * 30);
        W = Math.max(W, row.width);
        return row.g;
      });
      grid.setAttribute('viewBox', `0 0 ${Math.max(W, 260)} ${cs.length * 30 + 10}`);
      put(grid, rows);
      grid.classList.toggle('gone', gone);
      const np = P(n, r),
        rf = fact(r),
        nc = np / rf;
      readout.innerHTML =
        `<span class="formula inline">순서 있게: <sub>${n}</sub>P<sub>${r}</sub> = ${Array.from({ length: r }, (_, k) => n - k).join(' × ')} = <b class="b">${np}</b></span><br>` +
        `같은 맛 조합이 한 줄에 <span class="formula inline"><b class="a">${r}! = ${rf}</b></span>번씩 나와.<br>` +
        `<span class="formula inline">컵(순서 없이): <sub>${n}</sub>C<sub>${r}</sub> = ${np} ÷ ${rf} = <b class="c">${nc}</b></span>`;
      requestAnimationFrame(() => M.fitFormulas(readout));
    }
    toggle.addEventListener('click', () => {
      gone = !gone;
      toggle.textContent = gone ? '순서 되살리기' : '순서 지우기';
      grid.classList.toggle('gone', gone);
    });

    // 미션: 4가지 맛 중 2가지 컵 모두 만들기
    let missionDone = !!ctx.rec.badges.draw;
    const cups = new Map();
    let sel = [];
    const mission = h('div', { class: 'mission' });
    const flav = h('div', { class: 'pm-flav' });
    const cupBox = h('div', { class: 'pm-cups' });
    const fb = h('p', { class: 'feedback' });
    const add = h('button', { class: 'btn primary', type: 'button' }, '컵에 담기');
    const fbtn = [0, 1, 2, 3].map((f) =>
      h(
        'button',
        {
          type: 'button',
          class: 'c' + f,
          onclick: () => {
            sel = sel.includes(f) ? sel.filter((x) => x !== f) : [...sel, f].slice(-2);
            drawMission();
          },
        },
        FL[f]
      )
    );
    flav.append(...fbtn);
    add.addEventListener('click', () => {
      if (sel.length !== 2) {
        fb.className = 'feedback no';
        fb.textContent = '맛을 2개 골라 줘.';
        return;
      }
      const key = [...sel].sort().join('');
      const name = sel.map((f) => FL[f]).join('+');
      if (cups.has(key)) {
        fb.className = 'feedback no';
        fb.innerHTML = cups.get(key) === name ? '이미 만든 컵이야.' : `<b>${name}</b>은 이미 만든 <b>${cups.get(key)}</b>랑 순서만 바뀐 같은 컵이야! 컵에서는 순서가 상관없지.`;
      } else {
        cups.set(key, name);
        fb.className = 'feedback ok';
        fb.textContent = `${name} 컵 완성!`;
      }
      sel = [];
      if (!missionDone && cups.size === 6) {
        missionDone = true;
        ctx.award('draw');
      }
      drawMission();
    });
    function drawMission() {
      fbtn.forEach((b, f) => b.classList.toggle('sel', sel.includes(f)));
      cupBox.replaceChildren(...[...cups.values()].map((v) => h('span', null, v)));
      mission.innerHTML =
        missionDone && cups.size >= 6
          ? '<b>미션 완료!</b> 4가지 맛으로 만들 수 있는 2가지 맛 컵 6개를 다 만들었어. 순서 있게는 4 × 3 = 12인데, 같은 컵이 2! = 2번씩이라 12 ÷ 2 = 6!'
          : `<b>미션</b> 딸기·초코·민트·바닐라 중 2가지를 골라 컵을 만들어. 서로 다른 컵을 <b>모두</b> 만들어 봐. (지금 ${cups.size}개)`;
    }

    el.append(
      h('p', { class: 'lead' }, '왼쪽 그림의 한 줄 한 줄은 “같은 맛 조합”이야. 순서만 다른 줄 세우기들이 한 줄에 모여 있어. 맛 개수와 고를 개수를 바꿔 보고, ‘순서 지우기’를 눌러 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, grid), h('div', { class: 'controls' }, sn, sr, toggle, readout)),
      h('div', { class: 'controls' }, mission, flav, h('div', { class: 'row' }, add), fb, cupBox)
    );
    draw();
    drawMission();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula pm-f',
      html: '<span data-sym="c"><sub>n</sub>C<sub>r</sub></span> = <span class="frac"><span class="num" data-sym="p"><sub>n</sub>P<sub>r</sub></span><span class="den" data-sym="r"><i>r</i>!</span></span>',
    });
    const cs = combos(4, 2);
    let W = 0;
    const rows = cs.map((c, i) => {
      const row = orderingRow(c, 22 + i * 32, { sym: true, brace: true });
      W = Math.max(W, row.width);
      return row.g;
    });
    const fig = s('svg', { viewBox: `0 0 ${W + 4} ${cs.length * 32 + 12}`, class: 'illus linkfig', role: 'img', 'aria-label': '4가지 맛 중 2가지: 순서 있는 12가지가 6개의 컵으로 묶이는 그림' }, rows);
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 오른쪽 그림(맛 4개 중 2개)에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        p: '<b class="b">ₙPᵣ</b>: 순서까지 따져서 r개를 줄 세우는 가짓수 = n × (n − 1) × … (r개 곱). 그림의 작은 묶음 전부: 4 × 3 = 12개.',
        r: '<b class="a">r!</b>: 고른 r개를 줄 세우는 방법 수 = 한 컵이 몇 번 중복으로 세어졌는지. 그림의 점선 상자 하나에 2! = 2개씩.',
        c: '<b class="c">ₙCᵣ</b>: 순서 없이 r개를 고르는 가짓수 = 컵의 개수. 12 ÷ 2 = 6개.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “콘이 6배 많다”고 예측했지? 정답! 콘은 ₅P₃ = 5 × 4 × 3 = 60, 컵은 60 ÷ 3! = 10. 한 컵이 콘으로는 3! = 6가지라서 딱 6배야.'
          : '궁금증 단계의 답: 콘은 ₅P₃ = 5 × 4 × 3 = 60가지, 컵은 ₅C₃ = 60 ÷ 3! = 10가지. 같은 세 맛을 콘에 쌓는 순서가 3! = 6가지라서 콘이 6배야.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'c' }, '순서 없이 고르는 가짓수'), '는 ', h('b', { class: 'b' }, '순서 있게 줄 세운 가짓수'), '를 ', h('b', { class: 'a' }, '한 팀이 중복으로 세어진 횟수(r!)'), '로 나눈 것이다. 즉 조합 = 순열에서 순서를 지운 것.'),
      h('h3', null, '계산 순서'),
      h(
        'ol',
        { class: 'derive' },
        h('li', { class: 'now' }, '자리 채우기: ', h('span', { class: 'formula inline', html: '<sub>5</sub>P<sub>3</sub> = 5 × 4 × 3 = 60' }), h('span', { class: 'why' }, '첫 자리 5가지, 다음 4가지, 다음 3가지: 3개를 곱해')),
        h('li', { class: 'now' }, '한 팀의 순서 수: ', h('span', { class: 'formula inline', html: '3! = 3 × 2 × 1 = 6' })),
        h('li', { class: 'now' }, '순서 지우기: ', h('span', { class: 'formula inline', html: '<sub>5</sub>C<sub>3</sub> = 60 ÷ 6 = 10' }))
      ),
      h('h3', null, '같은 공식, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline"><i>n</i>! = <i>n</i> × (<i>n</i> − 1) × … × 2 × 1</span> : n명 모두 줄 세우기' }),
        h('li', { html: '<span class="formula inline"><sub>n</sub>P<sub>r</sub> = <i>n</i>! ÷ (<i>n</i> − <i>r</i>)!</span> : 다 줄 세운 뒤 뒤쪽 (n − r)자리 순서는 안 따지기' }),
        h('li', { html: '<span class="formula inline"><sub>n</sub>C<sub>r</sub> = <sub>n</sub>C<sub>n−r</sub></span> : r개를 뽑는 것 = 남길 (n − r)개를 고르는 것. 예) <span class="formula inline"><sub>7</sub>C<sub>5</sub> = <sub>7</sub>C<sub>2</sub> = 21</span>' }),
        h('li', null, '언제 순열? 반장·부반장처럼 ', h('b', null, '자리(역할)가 다를 때'), '. 언제 조합? 대표 3명처럼 ', h('b', null, '그냥 뽑기만 할 때'), '.')
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 확률에서 경우의 수 세기(L5-10 복습), 이항정리와 파스칼 삼각형(Lv10)의 계수가 바로 ₙCᵣ이야.')
    );
    pick(null);
  }

  M.concepts['L7-09'] = {
    prereq: ['L5-10'],
    steps: {
      hook: { goal: '아이스크림 가게에서 출발해. 순서가 있을 때와 없을 때, 가짓수가 얼마나 다를까?', render: hook },
      concrete: { goal: '친구들을 직접 자리에 앉혀 보며 줄 세우기를 모두 찾아. 나뭇가지 그림이 왜 곱셈인지 보여 줘.', render: concrete },
      pictorial: { goal: '순서만 다른 것들을 한 묶음으로 보면 조합이 보여. 컵 만들기 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 공식 등장! nCr = nPr ÷ r!의 기호가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “순열은 곱하기만 하는데 조합은 왜 r!로 나눠?”라고 물어. 줄 세우기와 아이스크림 컵 예로 설명해 줘.',
      starter: '첫 자리에 올 수 있는 건 n가지, 그다음은…',
      keyIdeas: [
        '자리를 하나씩 채울 때 각 경우마다 다음 자리 선택지가 하나씩 줄어서, 나뭇가지처럼 곱해진다 (nPr = n × (n − 1) × …)',
        '조합은 순서를 따지지 않으므로, 같은 r개가 순열에서는 r!가지 순서로 중복해서 세어진다',
        '그래서 순열의 개수를 r!로 나누면 서로 다른 팀(조합)의 개수가 된다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '₅P₂의 값은?', answer: 20, hint: '5부터 1씩 줄이며 2개를 곱해.', why: '5 × 4 = 20' },
      { id: 'p2', badge: 'calc', type: 'num', q: '₆C₂의 값은?', answer: 15, hint: '₆P₂를 2!로 나눠.', why: '6 × 5 = 30, 30 ÷ 2 = 15' },
      { id: 'p3', badge: 'calc', type: 'num', q: '4명을 한 줄로 세우는 방법은 몇 가지?', answer: 24, unit: '가지', hint: '4!', why: '4 × 3 × 2 × 1 = 24' },
      { id: 'p4', badge: 'calc', type: 'num', q: '₇C₅의 값은?', answer: 21, hint: '5개 뽑기 = 남길 2개 고르기: ₇C₂', why: '₇C₅ = ₇C₂ = (7 × 6) ÷ 2 = 21' },
      { id: 'p5', badge: 'apply', type: 'num', q: '10명 중에서 반장 1명, 부반장 1명을 뽑는 방법은 몇 가지?', answer: 90, unit: '가지', hint: '반장과 부반장은 역할이 달라: 순서가 중요해.', why: '₁₀P₂ = 10 × 9 = 90' },
      { id: 'p6', badge: 'apply', type: 'num', q: '6명 중에서 대회에 나갈 대표 3명을 뽑는 방법은 몇 가지?', answer: 20, unit: '가지', hint: '대표는 역할 구분이 없어: 조합', why: '₆P₃ = 120, 3! = 6 → 120 ÷ 6 = 20' },
      { id: 'p7', badge: 'apply', type: 'num', q: '8명이 모여서 서로 한 번씩 악수를 했어. 악수는 모두 몇 번?', answer: 28, unit: '번', hint: '악수 한 번 = 2명 고르기. 민지-지우와 지우-민지는 같은 악수!', why: '₈C₂ = (8 × 7) ÷ 2 = 28' },
    ],
  };
})();
