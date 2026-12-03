/* Lv4-2 음수와 (−)×(−) = (+) */
(function () {
  const { h, s } = M;

  const CSS = `
.neg-q[hidden] { display: none; }
.neg-axis { stroke: var(--ink); stroke-width: 2.5; }
.neg-tick { stroke: var(--ink); stroke-width: 1.5; }
.neg-num { font: 16px var(--font-math); fill: var(--muted); text-anchor: middle; }
.neg-num.zero { fill: var(--ink); font-weight: 700; }
.neg-hop { fill: none; stroke-width: 3; stroke-linecap: round; }
.neg-hop.b { stroke: var(--B); } .neg-hop.c { stroke: var(--C); } .neg-hop.a { stroke: var(--A); }
.neg-hop.ghost { stroke-dasharray: 5 5; opacity: .55; }
.neg-head.b { fill: var(--B); } .neg-head.c { fill: var(--C); } .neg-head.a { fill: var(--A); }
.neg-head.ghost { opacity: .55; }
.neg-dot { fill: var(--C); stroke: var(--card); stroke-width: 2; }
.neg-walker { cursor: pointer; }
.neg-walker .hit { fill: transparent; }
.neg-face { fill: var(--hi); }
.neg-lbl { font-size: 16px; font-weight: 700; text-anchor: middle; }
.neg-lbl.a { fill: var(--A); } .neg-lbl.b { fill: var(--B); } .neg-lbl.c { fill: var(--C); }
.neg-tap { font-size: 15px; font-weight: 700; fill: var(--hi); text-anchor: middle; }
.neg-pick { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.neg-pick .opt { font-family: var(--font-math); font-size: 18px; min-width: 2.8em; padding: 6px 10px; }
.neg-pick .lab { font-size: 14px; color: var(--muted); min-width: 4.5em; }
.neg-therm .tube { fill: var(--card); stroke: var(--ink); stroke-width: 2.5; }
.neg-therm .mer { fill: var(--B); }
.neg-therm .tk { stroke: var(--ink); stroke-width: 1.5; }
.neg-therm .tn { font: 13px var(--font-math); fill: var(--muted); }
.neg-therm .now { font-size: 15px; font-weight: 700; fill: var(--ink); }
.neg-therm .dn { stroke: var(--A); stroke-width: 3; fill: none; }
.neg-therm .dnl { font-size: 14px; font-weight: 700; fill: var(--A); }
.neg-therm .q { font-size: 22px; font-weight: 700; fill: var(--hi); }
.neg-tbl td.hid { color: var(--muted); }
.neg-tbl td.d { color: var(--hi); font-size: 14px; }
.neg-tbl tr.cur td { background: var(--hi-soft); font-weight: 600; }
`;
  if (!document.getElementById('neg-style')) document.head.append(h('style', { id: 'neg-style', text: CSS }));

  const P = (v) => (v < 0 ? `(${M.fmt(v)})` : String(v));
  const sgn = (v) => (v > 0 ? '+' + v : M.fmt(v));
  const pick = (box, btn) => {
    box.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
    btn.classList.add('picked');
  };

  /** 수직선 그리기 도우미: X(v) 좌표와 축 요소 */
  const numberLine = (lo, hi, unit, cx, y) => {
    const X = (v) => cx + v * unit;
    const g = [s('line', { x1: X(lo) - 10, x2: X(hi) + 10, y1: y, y2: y, class: 'neg-axis' })];
    for (let v = lo; v <= hi; v++) {
      g.push(s('line', { x1: X(v), x2: X(v), y1: y - 5, y2: y + 5, class: 'neg-tick' }));
      g.push(s('text', { x: X(v), y: y + 22, class: 'neg-num' + (v === 0 ? ' zero' : '') }, M.fmt(v)));
    }
    return { X, axis: g };
  };
  /** from → to 로 뛰는 곡선 화살표 */
  const hop = (X, y, from, to, cls, lift = 26) => {
    const x1 = X(from),
      x2 = X(to);
    const dir = Math.sign(x2 - x1) || 1;
    const top = y - lift;
    return [
      s('path', { d: `M${x1} ${y - 4} Q${(x1 + x2) / 2} ${top - lift * 0.4} ${x2 - dir * 3} ${y - 6}`, class: 'neg-hop ' + cls }),
      s('polygon', { points: `${x2},${y - 3} ${x2 - dir * 10},${y - 13} ${x2 - dir * 2},${y - 15}`, class: 'neg-head ' + cls }),
    ];
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const Y = (t) => 130 - t * 12; // 온도 → y
    const ticks = [];
    for (let t = -8; t <= 8; t += 2) {
      ticks.push(s('line', { x1: 122, x2: 134, y1: Y(t), y2: Y(t), class: 'tk' }));
      ticks.push(s('text', { x: 116, y: Y(t) + 4, 'text-anchor': 'end', class: 'tn' }, M.fmt(t)));
    }
    el.append(
      h('p', { class: 'lead' }, '요즘 날씨가 하루에 2°C씩 꾸준히 내려가고 있어. 오늘 아침 기온이 0°C야. 그럼 3일 전 아침엔 몇 도였을까?'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '420px' } },
        s(
          'svg',
          { viewBox: '0 0 360 260', class: 'neg-therm', role: 'img', 'aria-label': '온도계와 하루 2도씩 내려가는 화살표' },
          s('rect', { x: 134, y: 20, width: 26, height: 210, rx: 13, class: 'tube' }),
          s('circle', { cx: 147, cy: 238, r: 18, class: 'mer' }),
          s('rect', { x: 141, y: Y(0), width: 12, height: 238 - Y(0), class: 'mer' }),
          ticks,
          s('text', { x: 172, y: Y(0) + 5, class: 'now' }, '← 오늘 0°C'),
          s('path', { d: `M282 ${Y(0)} L282 ${Y(-2) - 2}`, class: 'dn' }),
          s('polygon', { points: `275,${Y(-2) - 8} 289,${Y(-2) - 8} 282,${Y(-2)}`, style: 'fill: var(--A)' }),
          s('text', { x: 294, y: Y(-1) - 4, class: 'dnl' }, '하루에'),
          s('text', { x: 294, y: Y(-1) + 14, class: 'dnl' }, '−2°C'),
          s('text', { x: 180, y: 40, class: 'q' }, '3일 전엔 몇 도?')
        )
      ),
      h('p', null, '하루 변화는 −2, 시간은 “3일 전”이니까 −3. 그럼 답은 (−2) × (−3)일까? 음수끼리 곱하면 어떻게 될지 짐작해 봐.')
    );
    M.predict(el, ctx, 'guess', '3일 전 아침 기온은?', ['−6°C', '6°C', '−5°C', '0°C']);
  }

  /* ② 만지기: 수직선 위를 걷는 감자 */
  function concrete(el, ctx) {
    let b = -2,
      n = 3,
      turns = 0,
      pos = 0,
      trail = [],
      busy = false;
    const W = 440,
      AY = 140;
    const { X, axis } = numberLine(-9, 9, 22, W / 2, AY);
    const svg = s('svg', { viewBox: `0 0 ${W} 180`, role: 'img', 'aria-label': '수직선 위의 감자' });
    const readout = h('div', { class: 'readout' });
    const walkBtn = h('button', { class: 'btn primary', type: 'button' }, '걷기!');
    const turnBtn = h('button', { class: 'btn', type: 'button' }, '↺ 뒤로 돌기');
    const resetBtn = h('button', { class: 'btn ghost', type: 'button' }, '0으로');
    const q = h('div', { class: 'checkpoint neg-q', hidden: true });
    const facing = () => Math.sign(b) * (turns % 2 ? -1 : 1);
    const a = () => (turns % 2 ? -n : n);

    const bRow = h('div', { class: 'neg-pick' }, h('span', { class: 'lab' }, '한 걸음'));
    [-3, -2, -1, 1, 2, 3].forEach((v) =>
      bRow.append(
        h(
          'button',
          {
            class: 'opt' + (v === b ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              if (busy) return;
              pick(bRow, e.currentTarget);
              b = v;
              clear();
            },
          },
          sgn(v)
        )
      )
    );
    const nRow = h('div', { class: 'neg-pick' }, h('span', { class: 'lab' }, '몇 번'));
    [1, 2, 3].forEach((v) =>
      nRow.append(
        h(
          'button',
          {
            class: 'opt' + (v === n ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              if (busy) return;
              pick(nRow, e.currentTarget);
              n = v;
              clear();
            },
          },
          v + '번'
        )
      )
    );

    function clear() {
      pos = 0;
      trail = [];
      draw();
    }
    function turn() {
      if (busy) return;
      turns++;
      clear();
    }

    function draw(px) {
      const x = X(px == null ? pos : px);
      const f = facing();
      const walker = s(
        'g',
        { class: 'neg-walker', role: 'button', 'aria-label': '감자: 눌러서 뒤로 돌기', onclick: turn },
        s('rect', { x: x - 30, y: 14, width: 60, height: 104, class: 'hit' }),
        s('image', { href: 'img/gamja-star.png', x: -26, y: 0, width: 52, height: 52, transform: `translate(${x} 40) scale(${f} 1)` }),
        s('polygon', { points: f > 0 ? `${x - 14},104 ${x + 6},104 ${x + 6},97 ${x + 20},110 ${x + 6},123 ${x + 6},116 ${x - 14},116` : `${x + 14},104 ${x - 6},104 ${x - 6},97 ${x - 20},110 ${x - 6},123 ${x - 6},116 ${x + 14},116`, class: 'neg-face' }),
        s('text', { x, y: 30, class: 'neg-tap' }, '톡: 뒤로 돌기')
      );
      svg.replaceChildren(...[axis, trail.map(([p, q2]) => hop(X, AY, p, q2, turns % 2 ? 'c' : 'b', 18)), walker].flat(Infinity));

      const dirWord = f > 0 ? '오른쪽(+)' : '왼쪽(−)';
      const turnWord = turns === 0 ? '뒤로 안 돎' : turns % 2 ? `뒤로 ${turns}번 돎 → 반대 방향` : `뒤로 ${turns}번 돎 → 다시 원래 방향!`;
      if (!trail.length) readout.innerHTML = `한 걸음 <b class="b">${sgn(b)}</b> · <b>${n}번</b> · ${turnWord}<br>감자는 지금 <b>${dirWord}</b>을 보고 있어. “걷기!”를 눌러 봐.`;
      else if (trail.length === n && px == null) {
        const res = a() * b;
        readout.innerHTML = `도착: <b class="c">${sgn(res)}</b><br>식으로 쓰면 <span class="nw"><b class="a">${P(a())}</b> × <b class="b">${P(b)}</b> = <b class="c">${res}</b></span>` + (turns % 2 ? '<br><span class="muted small">음수 번 걷기 = 뒤로 돌아서 걷기</span>' : '');
        if (a() < 0 && b < 0) q.hidden = false;
        M.polish(readout);
      }
    }

    walkBtn.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      pos = 0;
      trail = [];
      const step = facing() * Math.abs(b);
      for (let i = 0; i < n; i++) {
        const from = pos,
          to = pos + step;
        await M.tween(420, (t) => draw(from + (to - from) * t));
        trail.push([from, to]);
        pos = to;
      }
      busy = false;
      draw();
    });
    turnBtn.addEventListener('click', turn);
    resetBtn.addEventListener('click', () => !busy && ((turns = 0), clear()));

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '한 걸음은 왼쪽(−)인데, 감자가 뒤로 돌았어(−). 결국 감자는 어느 쪽으로 갔지?'),
      h(
        'div',
        { class: 'options' },
        ['오른쪽 (+)', '왼쪽 (−)', '제자리'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                pick(e.currentTarget.parentNode, e.currentTarget);
                ans.innerHTML = i === 0 ? '맞아! 왼쪽으로 가는 걸음을 <b>뒤집으면</b> 오른쪽. “반대의 반대”는 원래 방향이야. 그래서 (−) × (−) = (+).' : '감자 그림을 다시 봐. 걸음 방향이 왼쪽이었는데 뒤로 돌았으니…';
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
      h('p', { class: 'lead' }, '감자가 수직선 위를 걸어. “한 걸음”의 부호는 방향(+ 오른쪽, − 왼쪽)이야. 감자를 톡 누르면 뒤로 돌아. 뒤로 돌고 걸으면 어떻게 될까?'),
      h('figure', { class: 'fig', style: { maxWidth: '640px' } }, svg),
      h('div', { class: 'split' }, h('div', { class: 'controls' }, bRow, nRow, h('div', { class: 'row' }, walkBtn, turnBtn, resetBtn)), readout),
      q
    );
    draw();
  }

  /* ③ 보기: 패턴 표 + 수직선 + 식 */
  function pictorial(el, ctx) {
    let a = 3,
      b = -2;
    let missionDone = !!ctx.rec.badges.draw;
    const seen = new Set();
    const W = 440,
      AY = 120;
    const { X, axis } = numberLine(-9, 9, 22, W / 2, AY);
    const svg = s('svg', { viewBox: `0 0 ${W} 160`, role: 'img', 'aria-label': '곱셈을 수직선 위 뜀으로' });
    const table = h('table', { class: 'vt neg-tbl' });
    const live = h('div', { class: 'formula live' });
    const readout = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const sa = M.slider({ id: 'neg-a', sym: 'a', label: '몇 번', min: -3, max: 3, step: 1, value: a, color: '--A', onInput: (v) => ((a = v), draw()) });
    const bRow = h('div', { class: 'neg-pick' }, h('span', { class: 'lab b' }, h('i', { class: 'm' }, 'b'), ' 한 걸음'));
    [-3, -2, -1, 1, 2, 3].forEach((v) =>
      bRow.append(
        h(
          'button',
          {
            class: 'opt' + (v === b ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              pick(bRow, e.currentTarget);
              b = v;
              draw();
            },
          },
          sgn(v)
        )
      )
    );

    function draw() {
      seen.add(a + ',' + b);
      const res = a * b;
      // 수직선
      const parts = [];
      if (a > 0) for (let i = 0; i < a; i++) parts.push(hop(X, AY, i * b, (i + 1) * b, 'b'));
      else if (a < 0) {
        parts.push(hop(X, AY, 0, b, 'b ghost', 40));
        for (let i = 0; i < -a; i++) parts.push(hop(X, AY, -i * b, -(i + 1) * b, 'c'));
      }
      parts.push(s('circle', { cx: X(res), cy: AY, r: 7, class: 'neg-dot' }));
      parts.push(s('text', { x: X(res), y: AY - (a > 0 ? 48 : 46), class: 'neg-lbl c' }, sgn(res)));
      if (a < 0) parts.push(s('text', { x: X(b), y: AY - 52, class: 'neg-lbl b' }, '뒤집기 전'));
      svg.replaceChildren(...[axis, parts].flat(Infinity));

      // 패턴 표
      const rows = [];
      for (let r = 3; r >= -3; r--) {
        const show = r >= 0 || seen.has(r + ',' + b);
        rows.push(
          h(
            'tr',
            { class: r === a ? 'cur' : '' },
            h('td', null, `${P(r)} × ${P(b)}`),
            h('td', { class: show ? '' : 'hid' }, show ? M.fmt(r * b) : '?'),
            h('td', { class: 'd' }, r < 3 ? (b < 0 ? `↓ +${-b}` : `↓ ${M.fmt(-b)}`) : '')
          )
        );
      }
      table.replaceChildren(h('thead', null, h('tr', null, h('th', null, '식'), h('th', null, '곱'), h('th', null, '변화'))), h('tbody', null, rows));

      live.innerHTML = `<span class="a">${P(a)}</span> × <span class="b">${P(b)}</span> = <span class="c">${M.fmt(res)}</span>`;
      readout.innerHTML =
        a > 0
          ? `<b class="b">${sgn(b)}</b>씩 <b class="a">${a}번</b> 그대로 걸어서 <b class="c">${sgn(res)}</b>.`
          : a === 0
            ? '0번 걸으면 제자리. 곱은 0.'
            : `음수 번 = <b>뒤로 돌아서</b> <b class="a">${-a}번</b>. <b class="b">${sgn(b)}</b> 방향이 뒤집혀서 <b class="c">${sgn(res)}</b>.` +
              (b < 0 ? ' 표에서도 한 줄 내려갈 때마다 곱이 ' + -b + '씩 커지지?' : '');

      if (!missionDone && a < 0 && b < 0 && res === 6) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 음수 두 개를 곱해서 +6을 만들었어. 표의 ? 칸도 슬라이더로 모두 열어 봐.'
        : '<b>미션</b> 곱하는 두 수를 <b>모두 음수</b>로 골라서 곱이 <b>+6</b>이 되게 만들어 봐.';
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    el.append(
      h('p', { class: 'lead' }, '슬라이더로 “몇 번”을 3에서 하나씩 줄여 봐. 0을 지나 음수가 되면 표와 수직선이 어떻게 이어지는지 지켜 봐.'),
      h('figure', { class: 'fig', style: { maxWidth: '640px' } }, svg),
      h('div', { class: 'split' }, h('div', { class: 'controls' }, mission, sa, bRow, live, readout), h('div', { class: 'table-wrap' }, table))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="a">(−)</span> × <span data-sym="b">(−)</span> = <span data-sym="c">(+)</span>',
    });
    const W = 440,
      AY = 150;
    const { X, axis } = numberLine(-4, 7, 34, 166, AY);
    const fig = s(
      'svg',
      { viewBox: `0 0 ${W} 190`, class: 'linkfig', role: 'img', 'aria-label': '(−3) × (−2) = 6 을 수직선에서' },
      axis,
      s('g', { 'data-sym': 'b' }, hop(X, AY, 0, -2, 'b', 34), s('text', { x: X(-1), y: AY - 50, class: 'neg-lbl b' }, '한 걸음 −2')),
      s('g', { 'data-sym': 'a' }, s('path', { d: `M${X(0) - 16} 52 a 16 16 0 1 1 32 0`, class: 'neg-hop a' }), s('polygon', { points: `${X(0) + 10},50 ${X(0) + 22},50 ${X(0) + 16},62`, class: 'neg-head a' }), s('text', { x: X(0), y: 22, class: 'neg-lbl a' }, '× (−3): 뒤로 돌아 3번')),
      s('g', { 'data-sym': 'c' }, hop(X, AY, 0, 2, 'c'), hop(X, AY, 2, 4, 'c'), hop(X, AY, 4, 6, 'c'), s('circle', { cx: X(6), cy: AY, r: 7, class: 'neg-dot' }), s('text', { x: X(6), y: AY - 40, class: 'neg-lbl c' }, '+6'))
    );
    const note = h('p', { class: 'sym-note' }, '식의 부호를 눌러 봐. 수직선에서 어디인지 빛날 거야.');
    const pickSym = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">첫 번째 (−)</b>: 음수를 곱한다 = <b>뒤로 돌아서</b> 걷는다. ×(−1)은 방향 뒤집기 스위치야.',
        b: '<b class="b">두 번째 (−)</b>: 원래 걸음이 왼쪽(−) 방향이라는 뜻.',
        c: '<b class="c">(+)</b>: 왼쪽 걸음을 뒤집었으니 오른쪽! 뒤집기를 두 번 하면 원래대로 돌아와.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “6°C”를 골랐지? 정답! 하루 변화 −2에 시간 −3(3일 전)을 곱하면 (−2) × (−3) = +6. 시간을 거꾸로 돌리면 내려가던 기온이 올라가는 거야.'
          : '궁금증 단계의 답은 6°C. 하루 변화 −2에 시간 −3(3일 전)을 곱하면 (−2) × (−3) = +6. 시간을 거꾸로 돌리면 내려가던 기온이 거꾸로 올라가지.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'b' }, '반대 방향'), '을 ', h('b', { class: 'a' }, '한 번 더 뒤집으면'), ' ', h('b', { class: 'c' }, '원래 방향'), '이 된다.'),
      h('h3', null, '부호 규칙 한눈에'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline">(+) × (+) = (+)</span>, <span class="formula inline">(−) × (−) = (+)</span>: 부호가 같으면 양수' }),
        h('li', { html: '<span class="formula inline">(+) × (−) = (−)</span>, <span class="formula inline">(−) × (+) = (−)</span>: 부호가 다르면 음수' }),
        h('li', { html: '여러 개를 곱할 때: 음수가 <b>짝수 개</b>면 +, <b>홀수 개</b>면 −. 뒤집기를 짝수 번 하면 원래대로니까.' }),
        h('li', { html: '나눗셈도 같은 규칙: <span class="formula inline">(−6) ÷ (−2) = 3</span>. 왜냐하면 <span class="formula inline">3 × (−2) = −6</span>이니까.' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 문자와 식(Lv4), 일차방정식의 이항(Lv4), 기울기가 음수인 일차함수(Lv5)')
    );
    pickSym(null);
  }

  M.concepts['L4-02'] = {
    prereq: ['L1-08', 'L1-04'],
    steps: {
      hook: { goal: '생활 속 질문에서 출발해. 정답보다 “어떻게 알 수 있을까?”가 중요해.', render: hook },
      concrete: { goal: '감자를 수직선 위에서 걷게 하고 뒤로 돌려 봐. 뒤로 돌기가 곱셈에서 뭘 뜻할까?', render: concrete },
      pictorial: { goal: '곱하는 수를 하나씩 줄이며 표와 수직선의 규칙을 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! (−) × (−) = (+)의 각 부호가 수직선의 무엇인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “빚에 빚을 곱하면 더 큰 빚이어야지, 왜 음수 곱하기 음수가 양수야?”라고 물어. 수직선이나 패턴으로 설명해 줘.',
      starter: '음수를 곱한다는 건 방향을…',
      keyIdeas: [
        '음수를 곱하는 것은 수직선에서 방향을 반대로 뒤집는 것이다',
        '방향을 두 번 뒤집으면 원래 방향이 되므로 (−) × (−) = (+)이다',
        '3 × (−2), 2 × (−2), 1 × (−2)… 처럼 곱하는 수가 1씩 줄면 곱이 2씩 커지는 규칙을 0 아래로 이어 가면 (−1) × (−2) = 2가 된다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '(−4) × (−5) = ?', answer: 20, hint: '부호가 같으면?', why: '부호가 같으니 양수, 4 × 5 = 20' },
      { id: 'p2', badge: 'calc', type: 'num', q: '(−3) × 7 = ?', answer: -21, hint: '부호가 다르면 음수. 답은 -21처럼 적어.', why: '부호가 다르니 음수: −21' },
      { id: 'p3', badge: 'calc', type: 'num', q: '(−1) × (−1) × (−1) × (−1) × (−1) = ?', answer: -1, hint: '뒤집기를 몇 번 했지?', why: '음수가 5개(홀수 개) → 뒤집기 5번 → −1' },
      { id: 'p4', badge: 'calc', type: 'num', q: '(−12) ÷ (−4) = ?', answer: 3, hint: '□ × (−4) = −12 가 되는 □는?', why: '3 × (−4) = −12 이므로 (−12) ÷ (−4) = 3' },
      { id: 'p5', badge: 'apply', type: 'num', q: '기온이 한 시간에 3°C씩 내려가고 있어. 지금 0°C라면 4시간 전에는 몇 °C였을까?', answer: 12, unit: '°C', hint: '변화 −3, 시간 −4', why: '(−3) × (−4) = +12 → 4시간 전엔 12°C' },
      { id: 'p6', badge: 'apply', type: 'num', q: '서현이는 매주 저금통에서 5천 원씩 꺼내 써(−5). 3주 전(−3)의 저금통에는 지금보다 몇 천 원이 더 있었을까?', answer: 15, unit: '천 원', hint: '(−5) × (−3)', why: '(−5) × (−3) = +15 → 3주 전엔 1만 5천 원 더 있었어' },
      { id: 'p7', badge: 'apply', type: 'num', q: '퀴즈에서 맞히면 +3점, 틀리면 −2점이야. 10문제 중 6개 맞히고 4개 틀렸다면 총점은?', answer: 10, unit: '점', hint: '6 × 3 + 4 × (−2)', why: '18 + (−8) = 10점' },
    ],
  };
})();
