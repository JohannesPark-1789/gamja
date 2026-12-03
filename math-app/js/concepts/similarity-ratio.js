/* Lv5-9 닮음의 넓이비·부피비 k², k³ */
(function () {
  const { h, s } = M;

  const CSS = `
.sim-grid line { stroke: var(--line); stroke-width: 1; }
.sim-cell { stroke: var(--card); stroke-width: 1.5; }
.sim-cell.a { fill: var(--fill-a); } .sim-cell.b { fill: var(--fill-b); } .sim-cell.c { fill: var(--fill-c); }
.sim-blk { fill: none; stroke-width: 2.5; }
.sim-blk.a { stroke: var(--A); } .sim-blk.b { stroke: var(--B); } .sim-blk.c { stroke: var(--C); }
.sim-orig { fill: none; stroke: var(--ink); stroke-width: 2.5; stroke-dasharray: 6 5; }
.sim-cnt { font: 700 18px var(--font-math); text-anchor: middle; fill: var(--ink); }
.sim-side { font: 600 15px var(--font-math); fill: var(--hi); text-anchor: middle; }
.sim-dim { stroke: var(--hi); stroke-width: 2; }
.sim-face { stroke: var(--ink); stroke-width: 1; stroke-linejoin: round; }
.sim-face.base { fill: var(--card); }
.sim-face.top { fill: var(--fill-c); } .sim-face.r { fill: var(--fill-a); } .sim-face.l { fill: var(--fill-b); }
.sim-face.new.top { fill: var(--C); opacity: .55; }
.sim-ghost { fill: none; stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 4 5; }
.sim-lbl { font-size: 14px; font-weight: 700; text-anchor: middle; fill: var(--muted); }
.sim-hl { fill: none; stroke-width: 5; stroke-linejoin: round; stroke-linecap: round; }
.sim-hl.a { stroke: var(--A); } .sim-hl.b { stroke: var(--B); fill: var(--fill-b); } .sim-hl.c { stroke: var(--C); }
.sim-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.sim-pizza { stroke: var(--sun); stroke-width: 5; fill: var(--hi-soft); }
.sim-top { fill: var(--B); opacity: .8; }
.sim-plbl { font-size: 15px; font-weight: 700; text-anchor: middle; }
.sim-hook { max-width: 460px; width: 100%; justify-self: center; }
.vt tr.sim-cur td { background: var(--hi-soft); font-weight: 700; }
.sim-ask { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.sim-ask .ans { width: 6em; }
`;
  if (!document.getElementById('sim-style')) document.head.append(h('style', { id: 'sim-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const setHTML = (el, html) => {
    el.innerHTML = html;
    M.keepMath(el);
  };
  const pts = (arr) => arr.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

  /** 등각투영: (x, y, z) → 화면 */
  const iso = (ox, oy, c) => (x, y, z) => [ox + (x - y) * c * 0.866, oy + (x + y) * c * 0.5 - z * c];
  /** 단위 정육면체 하나의 보이는 세 면 */
  function cube(P, x, y, z, extra = '') {
    const f = (arr) => pts(arr.map((q) => P(...q)));
    const top = f([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]]);
    const r = f([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]]);
    const l = f([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]]);
    return [top, r, l].flatMap((p, i) => [s('polygon', { points: p, class: 'sim-face base' }), s('polygon', { points: p, class: 'sim-face ' + ['top', 'r', 'l'][i] + extra })]);
  }
  /** k×k×k 중 아래에서 layers층까지 쌓은 큐브들 (그리는 순서대로) */
  function cubes(P, k, layers, newLayer) {
    const list = [];
    for (let z = 0; z < layers; z++) for (let x = 0; x < k; x++) for (let y = 0; y < k; y++) list.push([x, y, z]);
    list.sort((a, b) => a[2] - b[2] || a[0] + a[1] - (b[0] + b[1]));
    return list.map(([x, y, z]) => cube(P, x, y, z, z === newLayer ? ' new' : ''));
  }
  /** k 정육면체의 바깥 윤곽선 (육각형) */
  const outline = (P, k) => pts([P(k, 0, 0), P(k, k, 0), P(0, k, 0), P(0, k, k), P(0, 0, k), P(k, 0, k)]);

  /* ① 궁금증: 피자 */
  function hook(el, ctx) {
    const svg = s(
      'svg',
      { viewBox: '0 0 420 200', class: 'sim-hook', role: 'img', 'aria-label': '지름 20 cm 피자와 지름 40 cm 피자' },
      s('circle', { cx: 80, cy: 100, r: 40, class: 'sim-pizza' }),
      s('circle', { cx: 290, cy: 100, r: 80, class: 'sim-pizza' }),
      [[70, 90], [92, 110], [78, 116], [96, 88]].map(([x, y]) => s('circle', { cx: x, cy: y, r: 5, class: 'sim-top' })),
      [[260, 70], [310, 80], [280, 120], [330, 130], [250, 120], [300, 150], [320, 50], [270, 100]].map(([x, y]) => s('circle', { cx: x, cy: y, r: 7, class: 'sim-top' })),
      s('text', { x: 80, y: 168, class: 'sim-plbl' }, '지름 20 cm'),
      s('text', { x: 80, y: 190, class: 'sim-plbl b' }, '10000원'),
      s('text', { x: 290, y: 196, class: 'sim-plbl' }, '지름 40 cm · 25000원')
    );
    el.append(
      h('p', { class: 'lead' }, '피자 가게 메뉴판이야. 지름 20 cm는 10000원, 지름 40 cm는 25000원. 큰 피자가 2.5배나 비싸네!'),
      h('figure', { class: 'fig sim-hook' }, svg),
      h('p', null, '지름이 2배니까 양도 2배일 것 같은데… 그럼 큰 피자는 바가지일까? 먼저 양(넓이)이 몇 배인지 예측해 봐.')
    );
    M.predict(el, ctx, 'guess', '지름이 2배인 피자는 넓이가 몇 배일까?', ['2배', '3배', '4배', '8배']);
  }

  /* ② 만지기: 타일 도장 키우기 */
  function concrete(el, ctx) {
    const U = 44,
      O = 22;
    const X = (u) => O + u * U,
      Y = (u) => 378 - u * U;
    const CELLS = [
      [0, 0, 'a'],
      [1, 0, 'b'],
      [0, 1, 'c'],
    ];
    let k = 1;
    const svg = s('svg', { viewBox: '0 0 400 400', role: 'img', 'aria-label': '타일 3개짜리 ㄴ자 도형을 k배로 키우기' });
    const grid = s('g', { class: 'sim-grid' });
    for (let i = 0; i <= 8; i++) grid.append(s('line', { x1: X(i), x2: X(i), y1: Y(0), y2: Y(8) }), s('line', { x1: X(0), x2: X(8), y1: Y(i), y2: Y(i) }));
    const layer = s('g');
    const hnd = s('circle', { r: 18, class: 'handle dot' });
    svg.append(grid, layer, hnd);
    const readout = h('p', { class: 'readout' });
    const q = h('div', { class: 'checkpoint', style: { display: 'none' } });
    const seen = new Set([1]);

    function draw() {
      const kids = [];
      CELLS.forEach(([cx, cy, cls]) => {
        for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) kids.push(s('rect', { x: X(cx * k + i), y: Y(cy * k + j + 1), width: U, height: U, class: 'sim-cell ' + cls }));
        kids.push(s('rect', { x: X(cx * k), y: Y(cy * k + k), width: U * k, height: U * k, class: 'sim-blk ' + cls }));
        kids.push(s('text', { x: X(cx * k + k / 2), y: Y(cy * k + k / 2) + 6, class: 'sim-cnt' }, k * k));
      });
      // 원래 도형 윤곽
      kids.push(s('polygon', { points: pts([[X(0), Y(0)], [X(2), Y(0)], [X(2), Y(1)], [X(1), Y(1)], [X(1), Y(2)], [X(0), Y(2)]]), class: 'sim-orig' }));
      kids.push(s('text', { x: X(k), y: Y(0) + 18, class: 'sim-side' }, `가로 ${2 * k}`));
      put(layer, kids);
      M.attr(hnd, { cx: X(2 * k), cy: Y(2 * k) });
      seen.add(k);
      setHTML(
        readout,
        `길이 <b>${k}배</b> (가로 2 → <b>${2 * k}</b>)<br>타일 한 칸이 <b>${k} × ${k} = ${k * k}</b>칸이 됐어.<br>전체 타일: <span class="nw">3 × ${k * k} = <b>${3 * k * k}</b></span>개 → 넓이 <b>${k * k}배</b>`
      );
      if (seen.has(3) && q.style.display === 'none') {
        q.style.display = '';
        M.polish(q);
      }
    }
    M.draggable(hnd, svg, {
      onMove: (p) => {
        const u = ((p.x - O) / U + (378 - p.y) / U) / 2;
        k = M.clamp(Math.round(u / 2), 1, 4);
        draw();
      },
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '길이를 3배로 키웠더니 원래 타일 한 칸이 9칸이 됐어. 왜 3칸이 아니라 9칸일까?'),
      h(
        'div',
        { class: 'options' },
        ['가로도 3배, 세로도 3배라서 3 × 3', '타일이 3개라서', '원래 그런 규칙이라서'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                setHTML(ans, i === 0 ? '맞아! 넓이는 가로 × 세로. 두 방향이 모두 k배가 되니까 넓이는 k × k = k²배. 도형 모양이 어떻든 타일 한 칸 한 칸이 다 k²칸이 되니까 전체도 k²배야.' : '색깔 블록 하나를 봐. 가로로 몇 칸, 세로로 몇 칸이야?');
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '타일 3개짜리 ㄴ자 도형이 있어(점선). 동그란 손잡이를 대각선으로 끌어서 도형을 2배, 3배, 4배로 키워 봐. 타일이 몇 개 필요한지 세어 보자.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout)),
      q
    );
    draw();
  }

  /* ③ 보기: 각설탕 쌓기 */
  function pictorial(el, ctx) {
    let k = 1,
      layers = 0;
    let done = !!ctx.rec.badges.draw;
    const cleared = new Set();
    const svg = s('svg', { viewBox: '0 0 420 330', role: 'img', 'aria-label': '각설탕을 쌓아 만든 정육면체' });
    const g = s('g');
    svg.append(g);
    const P1 = iso(56, 250, 26);
    const ks = M.slider({ id: 'sim-k', sym: 'k', label: '닮음비', min: 1, max: 4, step: 1, value: 1, color: '--hi', fmt: (v) => v + '배', onInput: (v) => ((k = v), (layers = 0), (input.value = ''), (fb.textContent = ''), (fb.className = 'feedback'), draw()) });
    const addBtn = h('button', { class: 'btn primary', type: 'button' }, '한 층 쌓기');
    const resetBtn = h('button', { class: 'btn', type: 'button' }, '다시');
    const readout = h('p', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const input = h('input', { class: 'ans', id: 'sim-count', inputmode: 'numeric', autocomplete: 'off', placeholder: '개수', 'aria-label': '각설탕 개수' });
    const askBtn = h('button', { class: 'btn primary', type: 'button' }, '확인');
    const ask = h('div', { class: 'sim-ask' }, h('span', null, '다 쌓았어! 각설탕은 모두 몇 개?'), input, askBtn);
    const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
    const tableWrap = h('div', { class: 'table-wrap' });

    function draw(newLayer = -1) {
      const P = iso(250, 290 - k * 26, 26);
      put(
        g,
        cube(P1, 0, 0, 0),
        s('text', { x: 56, y: 312, class: 'sim-lbl' }, '처음 1개'),
        s('polygon', { points: outline(P, k), class: 'sim-ghost' }),
        cubes(P, k, layers, newLayer),
        s('text', { x: 250, y: 322, class: 'sim-lbl' }, `한 모서리 ${k}칸 · ${layers}/${k}층`)
      );
      const total = cleared.has(k) || k === 1 ? ` → <span class="nw">${k * k} × ${layers} = <b>${k * k * layers}</b></span>개` : layers >= k ? '' : ` → 지금까지 <b>${k * k * layers}</b>개`;
      setHTML(readout, layers ? `한 층 = <span class="nw">${k} × ${k} = <b>${k * k}</b></span>개, 지금 <b>${layers}</b>층${total}` : `모서리를 ${k}배로 키운 정육면체를 쌓아 보자. 한 층에 몇 개가 들어갈까?`);
      addBtn.disabled = layers >= k;
      ask.style.display = layers >= k ? '' : 'none';
      tableWrap.replaceChildren(
        h(
          'table',
          { class: 'vt' },
          h('tr', null, h('th', null, '닮음비'), h('th', null, '모서리'), h('th', null, '한 면 넓이'), h('th', null, '부피(개수)')),
          [1, 2, 3, 4].map((n) =>
            h(
              'tr',
              { class: n === k ? 'sim-cur' : '' },
              h('td', null, `1 : ${n}`),
              h('td', null, n),
              h('td', null, n * n),
              h('td', null, n === 1 || cleared.has(n) || (done && n <= 3) ? n ** 3 : '?')
            )
          )
        )
      );
      mission.innerHTML = done
        ? '<b>미션 완료!</b> 2배 → 8개, 3배 → 27개. 모서리가 k배면 가로·세로·높이가 모두 k배라 부피는 k × k × k = k³배! 4배도 쌓아 볼래?'
        : `<b>미션</b> 닮음비를 2배, 3배로 정하고 한 층씩 쌓은 다음, 각설탕이 모두 몇 개인지 맞혀 봐. (${[2, 3].filter((n) => cleared.has(n)).length}/2)`;
    }
    addBtn.addEventListener('click', () => {
      layers = Math.min(k, layers + 1);
      draw(layers - 1);
      fb.textContent = '';
      fb.className = 'feedback';
      if (layers >= k) requestAnimationFrame(() => input.focus({ preventScroll: true }));
    });
    resetBtn.addEventListener('click', () => ((layers = 0), (input.value = ''), (fb.textContent = ''), draw()));
    const check = () => {
      const v = Number(String(input.value).trim());
      if (v === k ** 3) {
        cleared.add(k);
        fb.className = 'feedback ok';
        setHTML(fb, `정답! ${k}층 × 한 층 ${k * k}개 = ${k ** 3}개 = ${k}³. 처음 1개의 <b>${k ** 3}배</b>야.`);
        if (!done && cleared.has(2) && cleared.has(3)) {
          done = true;
          ctx.award('draw');
        }
        draw(-1);
      } else {
        fb.className = 'feedback no';
        setHTML(fb, `다시 세어 봐. 한 층에 ${k * k}개, 층은 ${k}개야.`);
      }
    };
    askBtn.addEventListener('click', check);
    input.addEventListener('keydown', (e) => e.key === 'Enter' && check());

    el.append(
      h('p', { class: 'lead' }, '이번엔 입체! 각설탕(단위 정육면체) 하나를 모서리가 k배인 큰 정육면체로 키워 볼 거야. 한 층씩 직접 쌓아 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, ks, h('div', { class: 'sim-btns' }, addBtn, resetBtn), readout, ask, fb, tableWrap))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula fit',
      html: '<span data-sym="a">길이 <i>k</i>배</span> → <span data-sym="b">넓이 <i>k</i><sup>2</sup>배</span> → <span data-sym="c">부피 <i>k</i><sup>3</sup>배</span>',
    });
    const P1 = iso(70, 170, 34),
      P2 = iso(250, 136, 34);
    const fig = s(
      'svg',
      { viewBox: '0 0 420 248', class: 'linkfig', role: 'img', 'aria-label': '작은 정육면체와 모서리가 2배인 정육면체' },
      cube(P1, 0, 0, 0),
      s('text', { x: 70, y: 234, class: 'sim-lbl' }, '처음'),
      cubes(P2, 2, 2, -1),
      s('text', { x: 250, y: 234, class: 'sim-lbl' }, 'k = 2'),
      s('line', { x1: P2(2, 0, 0)[0], y1: P2(2, 0, 0)[1], x2: P2(2, 2, 0)[0], y2: P2(2, 2, 0)[1], class: 'sim-hl a', 'data-sym': 'a' }),
      s('line', { x1: P1(1, 0, 0)[0], y1: P1(1, 0, 0)[1], x2: P1(1, 1, 0)[0], y2: P1(1, 1, 0)[1], class: 'sim-hl a', 'data-sym': 'a' }),
      s('polygon', { points: pts([P2(0, 0, 2), P2(2, 0, 2), P2(2, 2, 2), P2(0, 2, 2)]), class: 'sim-hl b', 'data-sym': 'b' }),
      s('polygon', { points: pts([P1(0, 0, 1), P1(1, 0, 1), P1(1, 1, 1), P1(0, 1, 1)]), class: 'sim-hl b', 'data-sym': 'b' }),
      s('polygon', { points: outline(P2, 2), class: 'sim-hl c', 'data-sym': 'c' }),
      s('polygon', { points: outline(P1, 1), class: 'sim-hl c', 'data-sym': 'c' })
    );
    const note = h('p', { class: 'sym-note' }, '식의 부분을 눌러 봐. 정육면체에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">길이 k배</b>: 모서리, 둘레, 지름처럼 “한 방향”으로 재는 것은 k배. 여기선 1 → 2.',
        b: '<b class="b">넓이 k²배</b>: 넓이는 두 방향(가로 × 세로)이라 k × k. 윗면이 1칸 → 4칸.',
        c: '<b class="c">부피 k³배</b>: 부피는 세 방향(가로 × 세로 × 높이)이라 k × k × k. 각설탕 1개 → 8개.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 2
          ? '궁금증 단계에서 “4배”라고 예측했지? 정답! 지름이 2배면 넓이는 2² = 4배. 그러니 2.5배 가격인 큰 피자가 오히려 이득이야(1원당 양이 4 ÷ 2.5 = 1.6배).'
          : '궁금증 단계의 답: 지름이 2배면 넓이는 2² = <b>4배</b>. 25000원은 2.5배 가격이니까 큰 피자가 오히려 이득이야. 1원당 피자 양이 4 ÷ 2.5 = 1.6배!';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 관계를 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '닮은 두 도형에서 ', h('b', { class: 'a' }, '길이가 k배'), '이면, 두 방향을 곱하는 ', h('b', { class: 'b' }, '넓이는 k²배'), ', 세 방향을 곱하는 ', h('b', { class: 'c' }, '부피는 k³배'), '가 된다.'),
      h('h3', null, '닮음비가 m : n 일 때'),
      h('div', { class: 'formula', html: '길이비 <i>m</i> : <i>n</i> → 넓이비 <i>m</i><sup>2</sup> : <i>n</i><sup>2</sup> → 부피비 <i>m</i><sup>3</sup> : <i>n</i><sup>3</sup>' }),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '예: 닮음비 <span class="nw">2 : 3</span> → 넓이비 <span class="nw">4 : 9</span> → 부피비 <span class="nw">8 : 27</span>' }),
        h('li', { html: '거꾸로: 넓이비 <span class="nw">16 : 25</span> 이면 닮음비는 <span class="nw">4 : 5</span> (제곱근을 생각해)' }),
        h('li', null, '거인 문제: 사람이 키만 10배 커지면 몸무게(부피)는 1000배인데, 몸을 받치는 뼈의 단면(넓이)은 100배뿐이야. 뼈 1 cm²가 버틸 무게가 10배가 되니 뼈가 부러져! 그래서 진짜 거인은 있을 수 없어.')
      ),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 닮은 직각삼각형에서는 변의 비가 늘 같아. 그 비에 이름을 붙인 게 삼각비(L6-06)야.')
    );
    pick(null);
  }

  /** 비(2 : 3)가 줄바꿈에 끊기지 않게 */
  const keepRatio = (str) => str.replace(/(\d+) : (\d+)/g, '<span class="nw">$1 : $2</span>');
  M.concepts['L5-09'] = {
    prereq: ['L3-05', 'L3-09'],
    steps: {
      hook: { goal: '피자 가게에서 출발. 지름이 2배면 양도 2배일까?', render: hook },
      concrete: { goal: '타일 도형을 키워 보며 타일이 몇 개씩 늘어나는지 세어 봐.', render: concrete },
      pictorial: { goal: '각설탕을 한 층씩 쌓아 2배, 3배 정육면체를 만들고 개수를 세어 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! k, k², k³가 도형의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “사진을 2배로 확대하면 종이도 2배 필요하잖아?”라고 말해. 왜 틀렸는지, 길이·넓이·부피가 각각 몇 배가 되는지 설명해 줘.',
      starter: '넓이는 가로 × 세로니까…',
      keyIdeas: [
        '닮은 도형에서 길이가 k배가 되면 넓이는 가로와 세로가 모두 k배라서 k × k = k²배가 된다',
        '부피는 가로, 세로, 높이 세 방향이 모두 k배라서 k³배가 된다 (각설탕 한 층 k²개가 k층)',
        '그래서 닮음비 m : n 이면 넓이비는 m² : n², 부피비는 m³ : n³ 이다 (피자 지름 2배 → 넓이 4배)',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '닮음비가 2 : 3인 두 도형이 있어. 작은 도형의 넓이가 8 cm²이면 큰 도형의 넓이는?', answer: 18, unit: 'cm²', hint: '넓이비는 2² : 3² = 4 : 9', why: '4 : 9 = 8 : x → x = 8 × 9 ÷ 4 = 18' },
      { id: 'p2', badge: 'calc', type: 'num', q: '닮음비가 1 : 3인 두 정육면체가 있어. 작은 것의 부피가 5 cm³이면 큰 것의 부피는?', answer: 135, unit: 'cm³', hint: '부피비는 1³ : 3³', why: '1 : 27 → 5 × 27 = 135' },
      { id: 'p3', badge: 'calc', type: 'choice', q: '닮은 두 원기둥의 부피비가 8 : 27이야. 겉넓이의 비는?', options: ['2 : 3', '4 : 9', '8 : 27', '16 : 81'], answer: 1, hint: '먼저 부피비에서 닮음비를 거꾸로 구해.', why: '8 = 2³, 27 = 3³ → 닮음비 2 : 3 → 넓이비 4 : 9' },
      { id: 'p4', badge: 'calc', type: 'num', q: '넓이의 비가 16 : 25인 닮은 두 삼각형이 있어. 작은 삼각형의 한 변이 8 cm이면 큰 삼각형에서 대응하는 변의 길이는?', answer: 10, unit: 'cm', hint: '넓이비가 m² : n² 이면 길이비는 m : n', why: '16 : 25 = 4² : 5² → 닮음비 4 : 5 → 8 × 5 ÷ 4 = 10' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '지름 20 cm 피자가 9000원, 지름 30 cm 피자가 18000원이야. 같은 18000원으로 더 많이 먹으려면?', options: ['작은 피자 2판', '큰 피자 1판', '똑같다'], answer: 1, hint: '닮음비 2 : 3 → 넓이비는?', why: '넓이비 4 : 9. 작은 피자 2판 = 4 × 2 = 8, 큰 피자 1판 = 9. 큰 피자가 더 많아' },
      { id: 'p6', badge: 'apply', type: 'num', q: '실제 자동차의 1/20 크기로 만든 모형을 칠하는 데 페인트 30 mL가 들었어. 같은 두께로 실제 자동차를 칠하려면 페인트가 몇 L 필요할까? (1 L = 1000 mL)', answer: 12, unit: 'L', hint: '페인트 양은 겉넓이에 비례해. 넓이는 몇 배?', why: '닮음비 1 : 20 → 넓이비 1 : 400. 30 × 400 = 12000 mL = 12 L' },
      { id: 'p7', badge: 'apply', type: 'num', q: '키 1.6 m, 몸무게 50 kg인 사람과 모든 비율이 똑같고 키만 10배인 거인이 있다면 몸무게는 몇 kg일까?', answer: 50000, unit: 'kg', hint: '몸무게는 부피에 비례해.', why: '닮음비 1 : 10 → 부피비 1 : 1000 → 50 × 1000 = 50000 kg (50톤!)' },
    ].map((p) => ({ ...p, q: keepRatio(p.q), why: keepRatio(p.why), hint: keepRatio(p.hint), options: p.options && p.options.map(keepRatio) })),
  };
})();
