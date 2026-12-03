/* Lv4-3 문자와 식의 값 2x + 1 */
(function () {
  const { h, s } = M;

  const CSS = `
.alg-q[hidden] { display: none; }
.alg-stick { stroke-width: 6; stroke-linecap: round; }
.alg-stick.k { stroke: var(--C); }
.alg-stick.g0 { stroke: var(--A); }
.alg-stick.g1 { stroke: var(--B); }
.alg-head { fill: var(--hi); stroke: none; }
.alg-glbl { font: 600 15px var(--font-math); }
.alg-glbl.g0 { fill: var(--A); } .alg-glbl.g1 { fill: var(--B); } .alg-glbl.k { fill: var(--C); }
.alg-cap { font-size: 14px; fill: var(--muted); text-anchor: middle; }
.alg-bag { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2.5; stroke-linejoin: round; }
.alg-bag.drop { fill: var(--fill-a); stroke: var(--A); stroke-width: 4; }
.alg-tie { fill: none; stroke: var(--hi); stroke-width: 3; stroke-linecap: round; }
.alg-x { font: italic 600 22px var(--font-math); fill: var(--hi); text-anchor: middle; }
.alg-marble { fill: var(--A); stroke: var(--card); stroke-width: 1.5; }
.alg-loose { fill: var(--C); stroke: var(--card); stroke-width: 1.5; }
.alg-tray { fill: var(--paper); stroke: var(--line); stroke-width: 2; }
.alg-traylbl { font-size: 16px; fill: var(--muted); }
.alg-grab { fill: var(--fill-a); stroke: var(--A); stroke-width: 3; }
.alg-step { display: inline-flex; align-items: center; gap: 4px; }
.alg-step .btn { min-height: 44px; min-width: 44px; padding: 0 10px; font-size: 20px; }
.alg-step output { font: 600 26px var(--font-math); min-width: 1.4em; text-align: center; }
.alg-guess { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; font: 24px var(--font-math); }
.alg-guess i { font-style: italic; }
.alg-step.a output { color: var(--A); } .alg-step.c output { color: var(--C); }
.alg-tbl td.no { color: var(--hi); }
.alg-pat { display: flex; flex-wrap: wrap; gap: 8px; }
.alg-hook .lbl { font-size: 15px; font-weight: 700; text-anchor: middle; fill: var(--ink); }
.alg-hook .q { font-size: 20px; font-weight: 700; fill: var(--hi); text-anchor: middle; }
.alg-brace { fill: none; stroke: var(--A); stroke-width: 2.5; }
.alg-blbl { font-size: 16px; font-weight: 700; fill: var(--A); text-anchor: middle; }
.alg-cnt { font-size: 16px; font-weight: 700; fill: var(--ink); }
`;
  if (!document.getElementById('alg-style')) document.head.append(h('style', { id: 'alg-style', text: CSS }));

  const pick = (box, btn) => {
    box.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
    btn.classList.add('picked');
  };
  const coefX = (a) => (a === 1 ? '' : a);
  const exprStr = (a, b) => `${coefX(a)}<i>x</i>${b ? ' + ' + b : ''}`;

  /** 성냥개비 패턴: 막대 목록 [x1,y1,x2,y2,그룹(-1=처음 하나)] */
  function sticks(kind, n, L, ox, oy) {
    const out = [];
    if (kind === 'sq') {
      out.push([ox, oy, ox, oy - L, -1]);
      for (let i = 0; i < n; i++) {
        const x = ox + i * L;
        out.push([x, oy - L, x + L, oy - L, i], [x, oy, x + L, oy, i], [x + L, oy, x + L, oy - L, i]);
      }
    } else {
      const ht = L * 0.866;
      const B = (j) => [ox + j * L, oy];
      const T = (j) => [ox + (j + 0.5) * L, oy - ht];
      out.push([...B(0), ...T(0), -1]);
      for (let i = 0; i < n; i++) {
        const j = Math.floor(i / 2);
        if (i % 2 === 0) out.push([...B(j), ...B(j + 1), i], [...B(j + 1), ...T(j), i]);
        else out.push([...T(j), ...T(j + 1), i], [...B(j + 1), ...T(j + 1), i]);
      }
    }
    return out;
  }
  const drawSticks = (list) =>
    list.map(([x1, y1, x2, y2, g]) => [
      s('line', { x1, y1, x2, y2, class: 'alg-stick ' + (g < 0 ? 'k' : 'g' + (g % 2)) }),
      s('circle', { cx: x2, cy: y2, r: 4.5, class: 'alg-head' }),
    ]);

  /* ① 궁금증 */
  function hook(el, ctx) {
    const figs = [1, 2, 3].map((n, i) => {
      const ox = [20, 120, 250][i];
      return [s('g', null, drawSticks(sticks('tri', n, 50, ox, 100))), s('text', { x: ox + ((n / 2 + 0.5) * 50) / 2, y: 130, class: 'lbl' }, `${n}번째: ${2 * n + 1}개`)];
    });
    el.append(
      h('p', { class: 'lead' }, '성냥개비로 삼각형을 옆으로 이어 붙이고 있어. 1개 만들 때 3개, 2개 만들 때 5개, 3개 만들 때 7개가 들었어.'),
      h('figure', { class: 'fig', style: { maxWidth: '520px' } }, s('svg', { viewBox: '0 0 400 150', class: 'alg-hook', role: 'img', 'aria-label': '성냥개비 삼각형 1, 2, 3개' }, figs)),
      h('p', null, '그럼 삼각형 100개를 이어 붙이려면 성냥개비가 몇 개 필요할까? 100번째 그림까지 다 그려 봐야 할까?')
    );
    M.predict(el, ctx, 'guess', '100번째 그림의 성냥개비 수는?', ['300개', '201개', '200개', '203개']);
  }

  /* ② 만지기: 똑같은 구슬 주머니 */
  function concrete(el, ctx) {
    let k = 2,
      x = 0,
      c = 1,
      changes = 0;
    const W = 420,
      H = 250;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '구슬 주머니와 낱개 구슬' });
    const layer = s('g');
    const grab = s('circle', { r: 18, class: 'alg-grab handle' });
    svg.append(layer, grab);
    const readout = h('div', { class: 'readout' });
    const q = h('div', { class: 'checkpoint alg-q', hidden: true });
    const HOME = [58, 212];
    let bagBoxes = [];
    let xOut = null;
    let hover = -1;

    function draw() {
      const parts = [];
      bagBoxes = [];
      const bw = k > 3 ? 70 : 84;
      for (let i = 0; i < k; i++) {
        const cx = 50 + (k === 1 ? 110 : (i * 220) / (k - 1));
        const top = 34,
          bot = 150;
        bagBoxes.push([cx - bw / 2 - 6, top - 10, cx + bw / 2 + 6, bot + 6]);
        parts.push(
          s('path', {
            d: `M${cx - 14} ${top + 12} C${cx - bw / 2 - 4} ${top + 40}, ${cx - bw / 2 - 6} ${bot}, ${cx} ${bot} C${cx + bw / 2 + 6} ${bot}, ${cx + bw / 2 + 4} ${top + 40}, ${cx + 14} ${top + 12} Z`,
            class: 'alg-bag' + (hover === i ? ' drop' : ''),
          }),
          s('path', { d: `M${cx - 16} ${top + 10} q16 -12 32 0`, class: 'alg-tie' }),
          s('text', { x: cx, y: top + 2, class: 'alg-x' }, 'x')
        );
        for (let m = 0; m < x; m++) {
          const col = m % 3,
            row = Math.floor(m / 3);
          parts.push(s('circle', { cx: cx - 18 + col * 18, cy: bot - 16 - row * 17, r: 7.5, class: 'alg-marble' }));
        }
      }
      // 낱개 구슬
      for (let m = 0; m < c; m++) parts.push(s('circle', { cx: 380, cy: 140 - m * 20, r: 8, class: 'alg-loose' }));
      parts.push(s('text', { x: 380, y: 170, class: 'alg-traylbl', 'text-anchor': 'middle' }, '낱개'));
      // 구슬 더미
      parts.push(s('rect', { x: 16, y: 186, width: 84, height: 52, rx: 12, class: 'alg-tray' }));
      parts.push(s('text', { x: 112, y: 218, class: 'alg-traylbl', 'text-anchor': 'start' }, '← 끌어서 주머니에 쏙'));
      layer.replaceChildren(...parts);
      M.attr(grab, { cx: HOME[0], cy: HOME[1] });

      const total = k * x + c;
      readout.innerHTML =
        `주머니 <b class="a">${k}개</b>, 주머니마다 <b><i>x</i> = ${x}</b>개, 낱개 <b class="c">${c}개</b><br>` +
        `<span class="nw">전체 = <b>${exprStr(k, c)}</b></span> → <span class="nw">${k} × ${x}${c ? ' + ' + c : ''} = <b>${total}</b>개</span>`;
      if (changes >= 2) q.hidden = false;
      if (xOut) xOut.textContent = x;
      M.polish(readout);
    }

    const inBag = (p) => bagBoxes.findIndex(([x1, y1, x2, y2]) => p.x >= x1 && p.x <= x2 && p.y >= y1 && p.y <= y2);
    let last = null;
    M.draggable(grab, svg, {
      onMove: (p) => {
        last = p;
        M.attr(grab, { cx: M.clamp(p.x, 18, W - 18), cy: M.clamp(p.y, 18, H - 18) });
        const hv = inBag(p);
        if (hv !== hover) {
          hover = hv;
          layer.querySelectorAll('.alg-bag').forEach((b, i) => b.classList.toggle('drop', i === hover));
        }
      },
      onEnd: () => {
        const i = last ? inBag(last) : -1;
        hover = -1;
        last = null;
        if (i >= 0 && x < 9) {
          x++;
          changes++;
        }
        draw();
      },
    });

    const stepper = (label, get, set, min, max, cls) => {
      const out = h('output', null, get());
      const mk = (d, t) =>
        h(
          'button',
          {
            class: 'btn',
            type: 'button',
            'aria-label': label + (d > 0 ? ' 늘리기' : '줄이기'),
            onclick: () => {
              set(M.clamp(get() + d, min, max));
              out.textContent = get();
              changes++;
              draw();
            },
          },
          t
        );
      return h('div', { class: 'row' }, h('span', { class: 'muted small', style: { minWidth: '6.5em' } }, label), h('span', { class: 'alg-step ' + cls }, mk(-1, '−'), out, mk(1, '+')));
    };
    const xStep = stepper(
      '주머니 속 x',
      () => x,
      (v) => (x = v),
      0,
      9,
      ''
    );
    const ctrls = h(
      'div',
      { class: 'controls' },
      xStep,
      stepper(
        '주머니 개수',
        () => k,
        (v) => (k = v),
        1,
        4,
        'a'
      ),
      stepper(
        '낱개 구슬',
        () => c,
        (v) => (c = v),
        0,
        4,
        'c'
      ),
      readout
    );
    xOut = xStep.querySelector('output'); // 드래그로 x가 바뀌어도 숫자를 맞춰 준다

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '주머니 2개, 낱개 1개. 주머니 속 구슬 수를 모를 때 x라고 하면, 전체 구슬 수는?'),
      h(
        'div',
        { class: 'options' },
        ['2x + 1', 'x + 3', '3x', '21x'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                pick(e.currentTarget.parentNode, e.currentTarget);
                ans.innerHTML =
                  i === 0
                    ? '맞아! 주머니 2개라서 x가 2번, 거기에 낱개 1. x에 무엇이 들어 있든 이 식 하나로 다 계산돼. 그게 문자의 힘이야.'
                    : '주머니마다 x개씩 들어 있어. 주머니가 몇 개였지? 낱개는 주머니와 따로 세야 해.';
                M.polish(ans);
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '똑같은 주머니에는 언제나 똑같은 개수의 구슬이 들어 있어. 파란 구슬을 끌어서 주머니에 넣어 봐. 한 주머니에 넣으면 무슨 일이 생길까?'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), ctrls),
      q
    );
    draw();
  }

  /* ③ 보기: 성냥개비 패턴의 식 찾기 */
  function pictorial(el, ctx) {
    let kind = 'tri',
      n = 3,
      ga = 1,
      gb = 0;
    let missionDone = !!ctx.rec.badges.draw;
    const count = (kd, m) => (kd === 'sq' ? 3 * m + 1 : 2 * m + 1);
    const svg = s('svg', { viewBox: '0 0 380 150', role: 'img', 'aria-label': '성냥개비 패턴' });
    const table = h('table', { class: 'vt alg-tbl' });
    const live = h('div', { class: 'formula live' });
    const readout = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const sn = M.slider({ id: 'alg-n', sym: 'n', label: '번째', min: 1, max: 8, step: 1, value: n, color: '--hi', onInput: (v) => ((n = v), draw()) });

    const patRow = h('div', { class: 'alg-pat' });
    [
      ['tri', '△ 삼각형 잇기'],
      ['sq', '□ 정사각형 잇기'],
    ].forEach(([kd, t]) =>
      patRow.append(
        h(
          'button',
          {
            class: 'opt' + (kd === kind ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              pick(patRow, e.currentTarget);
              kind = kd;
              draw();
            },
          },
          t
        )
      )
    );
    const step = (get, set, min, max, cls) => {
      const out = h('output', null, get());
      const mk = (d, t) =>
        h(
          'button',
          {
            class: 'btn',
            type: 'button',
            'aria-label': d > 0 ? '늘리기' : '줄이기',
            onclick: () => {
              set(M.clamp(get() + d, min, max));
              out.textContent = get();
              draw();
            },
          },
          t
        );
      return h('span', { class: 'alg-step ' + cls }, mk(-1, '−'), out, mk(1, '+'));
    };
    const guess = h(
      'div',
      { class: 'controls', 'aria-label': '내가 찾은 식' },
      h(
        'div',
        { class: 'row' },
        h('span', { class: 'muted small', style: { minWidth: '6.5em' } }, h('i', null, 'n'), ' 앞에 곱할 수'),
        step(
          () => ga,
          (v) => (ga = v),
          1,
          5,
          'a'
        )
      ),
      h(
        'div',
        { class: 'row' },
        h('span', { class: 'muted small', style: { minWidth: '6.5em' } }, '더하는 수'),
        step(
          () => gb,
          (v) => (gb = v),
          0,
          5,
          'c'
        )
      )
    );

    function draw() {
      const L = kind === 'sq' ? Math.min(66, 340 / n) : Math.min(76, 340 / (n / 2 + 0.5));
      const list = sticks(kind, n, L, 20, 120);
      const labels = [];
      for (let i = 0; i < n; i++) {
        const mine = list.filter((t) => t[4] === i);
        const cx = mine.reduce((t, l) => t + (l[0] + l[2]) / 2, 0) / mine.length;
        labels.push(s('text', { x: cx, y: 144, class: 'alg-glbl g' + (i % 2), 'text-anchor': 'middle' }, i + 1));
      }
      svg.replaceChildren(...[drawSticks(list), labels, s('text', { x: 20, y: 16, class: 'alg-glbl k', 'text-anchor': 'start' }, '처음 1개'), s('text', { x: 360, y: 16, class: 'alg-cnt', 'text-anchor': 'end' }, `모두 ${list.length}개`)].flat(Infinity));

      const rows = [];
      let allOk = true;
      for (let m = 1; m <= 5; m++) {
        const real = count(kind, m),
          mine = ga * m + gb;
        if (real !== mine) allOk = false;
        rows.push(h('tr', null, h('td', { class: m === n ? 'mid' : '' }, m), h('td', null, real), h('td', { class: real === mine ? 'ok' : 'no' }, `${mine} ${real === mine ? '✓' : '✗'}`)));
      }
      table.replaceChildren(h('thead', null, h('tr', null, h('th', null, 'n번째'), h('th', null, '성냥 수'), h('th', null, '내 식'))), h('tbody', null, rows));

      const per = kind === 'sq' ? 3 : 2;
      live.innerHTML = `<span class="a">${ga}</span> × ${n} + <span class="c">${gb}</span> = ${ga * n + gb}` + (ga * n + gb === list.length ? ' ✓' : ` ≠ ${list.length}`);
      readout.innerHTML = allOk
        ? `완벽해! 이 패턴의 식은 <b>${coefX(ga)}<i>n</i>${gb ? ' + ' + gb : ''}</b>. 처음 1개(초록) + 하나 늘 때마다 ${per}개(파랑·주황).`
        : `그림에서 한 칸 늘 때마다 막대가 몇 개 늘어나는지 세어 봐. 같은 색 막대 묶음이 한 칸이야.`;

      if (!missionDone && kind === 'sq' && allOk) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 정사각형 패턴은 3n + 1. 100번째는 3 × 100 + 1 = 301개! 다 그릴 필요가 없지?'
        : '<b>미션</b> <b>정사각형 잇기</b> 패턴의 n번째 성냥 수를 나타내는 식을 찾아서 표의 ✗를 모두 ✓로 바꿔 봐.';
      M.polish(readout);
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    el.append(
      h('p', { class: 'lead' }, '그림, 표, 식을 함께 봐. 그림 속 같은 색 막대 묶음이 “한 칸 늘 때 더해지는 막대”야. 아래 □ 두 칸을 바꿔서 모든 n에 맞는 식을 만들어 봐.'),
      h('div', { class: 'split' }, h('div', { class: 'controls' }, patRow, h('figure', { class: 'fig' }, svg), sn), h('div', { class: 'controls' }, mission, guess, live, h('div', { class: 'table-wrap' }, table), readout))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="a">2</span><span data-sym="b"><i>x</i></span> + <span data-sym="c">1</span>',
    });
    const bag = (cx) => [
      s('path', { d: `M${cx - 14} 52 C${cx - 46} 80, ${cx - 48} 150, ${cx} 150 C${cx + 48} 150, ${cx + 46} 80, ${cx + 14} 52 Z`, class: 'alg-bag' }),
      s('path', { d: `M${cx - 16} 50 q16 -12 32 0`, class: 'alg-tie' }),
    ];
    const fig = s(
      'svg',
      { viewBox: '0 0 320 210', class: 'linkfig', role: 'img', 'aria-label': '주머니 2개와 낱개 구슬 1개' },
      bag(70),
      bag(190),
      s('g', { 'data-sym': 'b' }, s('text', { x: 70, y: 110, class: 'alg-x', style: 'font-size: 34px' }, 'x'), s('text', { x: 190, y: 110, class: 'alg-x', style: 'font-size: 34px' }, 'x')),
      s('g', { 'data-sym': 'a' }, s('path', { d: 'M28 168 q0 12 12 12 L118 180 q12 0 12 10 q0 -10 12 -10 L220 180 q12 0 12 -12', class: 'alg-brace' }), s('text', { x: 130, y: 206, class: 'alg-blbl' }, '주머니 2개')),
      s('g', { 'data-sym': 'c' }, s('circle', { cx: 285, cy: 134, r: 14, class: 'alg-loose' }), s('text', { x: 285, y: 176, class: 'alg-glbl k', 'text-anchor': 'middle', style: 'font-size: 16px' }, '낱개 1'))
    );
    const note = h('p', { class: 'sym-note' }, '식의 부분을 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pickSym = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">2</b>: <b>계수</b>. x가 몇 묶음 있는지, 즉 주머니가 몇 개인지야. 2x는 2 × x에서 곱셈 기호를 뺀 것.',
        b: '<b class="b">x</b>: <b>문자</b>. 아직 모르는 수, 또는 바뀌는 수를 담는 주머니야. 주머니마다 들어 있는 수는 똑같아.',
        c: '<b class="c">1</b>: <b>상수항</b>. x가 몇이든 변하지 않는 낱개야.',
      },
      note
    );

    const g = ctx.saved('guess');
    const guessNote =
      g == null
        ? ''
        : g === 1
          ? '궁금증 단계에서 “201개”를 골랐지? 정답! 삼각형 패턴은 2n + 1이라서 n = 100을 넣으면 2 × 100 + 1 = 201. 100개를 다 그릴 필요가 없었어.'
          : '궁금증 단계의 답은 201개. 삼각형 패턴은 2n + 1 이니까 n = 100을 넣으면 2 × 100 + 1 = 201. 처음 1개를 따로 세는 게 포인트야.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig', style: { maxWidth: '380px' } }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '어떤 수 ', h('b', { class: 'b' }, 'x'), '를 ', h('b', { class: 'a' }, '2배'), ' 하고 ', h('b', { class: 'c' }, '1을 더한'), ' 수. x에 수를 넣으면(대입) ', h('b', null, '식의 값'), '이 나와.'),
      h('h3', null, '식을 쓰고 다루는 약속'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '곱셈 기호는 생략, 숫자를 앞에: <span class="formula inline"><i>x</i> × 3 = 3<i>x</i></span>, <span class="formula inline">1 × <i>x</i> = <i>x</i></span>, <span class="formula inline"><i>a</i> × <i>b</i> = <i>ab</i></span>' }),
        h('li', { html: '식의 값: <i>x</i> = 5이면 <span class="formula inline">2 × 5 + 1 = 11</span>. 음수는 괄호에 넣어서: <i>x</i> = −3이면 <span class="formula inline">2 × (−3) + 1 = −5</span>' }),
        h('li', { html: '동류항끼리만 묶는다: <span class="formula inline">2<i>x</i> + 3<i>x</i> = 5<i>x</i></span> (주머니끼리). 하지만 <i>x</i>와 1은 주머니와 낱개라서 합칠 수 없어.' }),
        h('li', { html: '<span class="formula inline">2<i>x</i> + 1 + 3<i>x</i> + 4 = 5<i>x</i> + 5</span>' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 등식의 성질과 일차방정식(Lv4), 일차함수 y = 2x + 1(Lv5)')
    );
    pickSym(null);
  }

  M.concepts['L4-03'] = {
    prereq: ['L1-08', 'L2-02'],
    steps: {
      hook: { goal: '생활 속 질문에서 출발해. 정답보다 “어떻게 알 수 있을까?”가 중요해.', render: hook },
      concrete: { goal: '똑같은 주머니에 구슬을 넣어 보며 “문자”가 뭔지 손으로 느껴 봐.', render: concrete },
      pictorial: { goal: '그림·표·식을 연결해서 성냥개비 패턴의 식을 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! 2x + 1의 각 부분이 주머니 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '동생이 “수학에 왜 갑자기 x가 나와? 2x + 1이 대체 뭐야?”라고 물어. 주머니나 성냥개비로 설명해 줘.',
      starter: 'x는 아직 모르는 수를 담는 주머니 같은 거야…',
      keyIdeas: [
        '문자 x는 아직 모르거나 바뀔 수 있는 수를 담는 상자(주머니)이고, 같은 문자에는 같은 수가 들어간다',
        '2x + 1은 x를 2번 더하고 1을 더한 것이며, x에 수를 넣으면(대입) 식의 값이 나온다',
        '같은 문자끼리(동류항)만 더할 수 있다: 2x + 3x = 5x 이지만 x와 1은 합칠 수 없다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'x = 4일 때 3x − 5의 값은?', answer: 7, hint: '3x는 3 × x', why: '3 × 4 − 5 = 12 − 5 = 7' },
      { id: 'p2', badge: 'calc', type: 'num', q: 'x = −2일 때 2x + 1의 값은?', answer: -3, hint: '음수는 괄호에 넣어서 대입: 2 × (−2) + 1', why: '2 × (−2) + 1 = −4 + 1 = −3' },
      { id: 'p3', badge: 'calc', type: 'num', q: '2x + 3 + 4x − 1을 간단히 하면 □x + 2야. □에 들어갈 수는?', answer: 6, hint: 'x가 있는 항끼리, 숫자끼리 모아.', why: '2x + 4x = 6x, 3 − 1 = 2 → 6x + 2' },
      { id: 'p4', badge: 'calc', type: 'choice', q: 'a × 3 × b를 곱셈 기호를 생략해서 바르게 쓴 것은?', options: ['a3b', '3ab', '3 + ab', 'ab3'], answer: 1, hint: '숫자를 맨 앞에, 문자는 알파벳 순서로.', why: '숫자 3을 앞에, 문자 a, b를 차례로 → 3ab' },
      { id: 'p5', badge: 'apply', type: 'num', q: '성냥개비로 정사각형을 옆으로 이어 붙여(4개, 7개, 10개, …). 10번째 그림에는 성냥개비가 몇 개?', answer: 31, unit: '개', hint: 'n번째 = 3n + 1', why: '3 × 10 + 1 = 31' },
      { id: 'p6', badge: 'apply', type: 'num', q: '놀이공원 입장료는 10000원이고, 놀이기구 하나 탈 때마다 3000원씩 더 내. 놀이기구 x개를 타면 10000 + 3000x원. 5개를 타면 모두 얼마?', answer: 25000, unit: '원', hint: 'x = 5를 대입', why: '10000 + 3000 × 5 = 25000원' },
      { id: 'p7', badge: 'apply', type: 'num', q: '섭씨 C도를 화씨로 바꾸는 식은 1.8C + 32야. 섭씨 25도는 화씨 몇 도?', answer: 77, unit: '°F', hint: 'C = 25를 대입', why: '1.8 × 25 + 32 = 45 + 32 = 77' },
    ],
  };
})();
