/* Lv6-3 근의 공식 x = (−b ± √(b² − 4ac)) / 2a */
(function () {
  const { h, s } = M;
  const frac = (n, d, cls = '') => `<span class="frac ${cls}"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  /* ① 궁금증 */
  function hook(el, ctx) {
    el.append(
      h('p', { class: 'lead' }, 'x² + 5x + 6 = 0 은 인수분해로 풀 수 있었지. (x + 2)(x + 3) = 0. 그런데 x² + 6x = 16 처럼 딱 떨어지지 않으면? x² + 4x − 1 = 0 은?'),
      h('p', null, '약 1200년 전 페르시아의 수학자 알콰리즈미는 기호도 없이 이런 문제를 “그림”으로 풀었어. x²은 한 변이 x인 정사각형, 6x는 가로 6, 세로 x인 직사각형으로 보는 거야.'),
      h(
        'figure',
        { class: 'fig' },
        s(
          'svg',
          { viewBox: '0 0 360 190', class: 'illus', role: 'img', 'aria-label': '정사각형 x²과 직사각형 6x' },
          s('rect', { x: 30, y: 20, width: 150, height: 150, class: 'tile x2' }),
          s('rect', { x: 196, y: 20, width: 90, height: 150, class: 'tile bx' }),
          s('text', { x: 105, y: 100, class: 'tile-lbl', 'text-anchor': 'middle' }, 'x²'),
          s('text', { x: 241, y: 100, class: 'tile-lbl', 'text-anchor': 'middle' }, '6x'),
          s('text', { x: 300, y: 100, class: 'small-lbl' }, '= 16')
        )
      ),
      h('p', null, '두 조각을 합친 넓이가 16이래. 이 조각들을 잘 붙여서 “완전한 정사각형”을 만들 수 있다면, 한 변의 길이는 바로 알 수 있잖아?')
    );
    M.predict(el, ctx, 'guess', 'x² 정사각형과 6x 막대로 큰 정사각형을 만들려면, 어떤 조각이 더 필요할까?', ['아무것도 필요 없다', '작은 정사각형 하나', '막대 하나 더', '모르겠다']);
  }

  /* ② 만지기: 대수 타일로 완전제곱 만들기 */
  function concrete(el, ctx) {
    const X = 150, // x의 길이(모르는 값이라 그냥 이 길이로 그림)
      u = 15,
      g = 18;
    let b = 6,
      k = 16,
      step = 0;
    const svg = s('svg', { viewBox: '-24 -24 380 280', class: 'tiles', role: 'img', 'aria-label': '대수 타일' });
    const eq = h('ol', { class: 'eq-steps' });
    const next = h('button', { class: 'btn primary', type: 'button' });
    const reset = h('button', { class: 'btn ghost', type: 'button' }, '처음부터');
    const LABELS = ['막대를 반으로 자르기', '한 조각을 아래로 옮기기', '빈 모서리 채우기', '한 변의 길이로 풀기', '다 풀었어!'];

    const hb = () => (b / 2) * u;
    const pose = (st) => {
      const H = hb();
      const r1 = st >= 2 ? { cx: X + H / 2, cy: X / 2, r: 0 } : { cx: X + g + H / 2, cy: X / 2, r: 0 };
      const r2 = st >= 2 ? { cx: X / 2, cy: X + H / 2, r: -90 } : st === 1 ? { cx: X + g + H + 10 + H / 2, cy: X / 2, r: 0 } : { cx: X + g + H + H / 2, cy: X / 2, r: 0 };
      return { r1, r2 };
    };
    const lerpP = (A, B, t) => ({ cx: A.cx + (B.cx - A.cx) * t, cy: A.cy + (B.cy - A.cy) * t, r: A.r + (B.r - A.r) * t });
    let cur = pose(0);

    function render() {
      const H = hb();
      const half = b / 2;
      const piece = (P, lbl) =>
        s(
          'g',
          null,
          s('rect', { x: -H / 2, y: -X / 2, width: H, height: X, class: 'tile bx', transform: `translate(${P.cx} ${P.cy}) rotate(${P.r})` }),
          step >= 1 ? s('text', { x: P.cx, y: P.cy + 6, class: 'tile-lbl sm', 'text-anchor': 'middle' }, lbl) : null
        );
      svg.replaceChildren(
        s('rect', { x: 0, y: 0, width: X, height: X, class: 'tile x2' }),
        s('text', { x: X / 2, y: X / 2 + 8, class: 'tile-lbl', 'text-anchor': 'middle' }, 'x²'),
        s('text', { x: -8, y: X / 2 + 5, class: 'side-lbl', 'text-anchor': 'end' }, 'x'),
        piece(cur.r1, `${half}x`),
        piece(cur.r2, `${half}x`),
        step === 0 ? s('text', { x: X + g + H, y: X / 2 + 8, class: 'tile-lbl', 'text-anchor': 'middle' }, `${b}x`) : null,
        step >= 2 ? s('rect', { x: X, y: X, width: H, height: H, class: 'tile corner' + (step >= 3 ? ' filled' : '') }) : null,
        step >= 3 ? s('text', { x: X + H / 2, y: X + H / 2 + 5, class: 'tile-lbl sm', 'text-anchor': 'middle' }, `${half * half}`) : null,
        step >= 2 ? s('text', { x: X + H / 2, y: -8, class: 'side-lbl', 'text-anchor': 'middle' }, `${half}`) : null,
        step >= 4 ? s('text', { x: (X + H) / 2, y: X + H + 22, class: 'side-lbl hl', 'text-anchor': 'middle' }, `한 변 = x + ${half}`) : null
      );
      const sq = half * half,
        rhs = k + sq,
        r = Math.sqrt(rhs);
      const nice = Number.isInteger(r);
      const lines = [
        [`<i>x</i><sup>2</sup> + ${b}<i>x</i> = ${k}`, '정사각형 + 막대 = ' + k],
        [`<i>x</i><sup>2</sup> + ${half}<i>x</i> + ${half}<i>x</i> = ${k}`, '막대를 반으로'],
        [`<i>x</i><sup>2</sup> + ${half}<i>x</i> + ${half}<i>x</i> + ▢ = ${k} + ▢`, `L자 모양: 모서리 하나(${half} × ${half})가 비었어`],
        [`<i>x</i><sup>2</sup> + ${b}<i>x</i> + <b class="c">${sq}</b> = ${k} + <b class="c">${sq}</b>`, '양쪽에 똑같이 더해야 등식 유지'],
        [`(<i>x</i> + ${half})<sup>2</sup> = ${rhs}`, `한 변이 x + ${half}인 정사각형`],
        [`<i>x</i> + ${half} = ±${nice ? r : '√' + rhs}`, '제곱해서 ' + rhs + '이 되는 수는 두 개'],
        [`<i>x</i> = ${nice ? `${M.fmt(r - half)}, ${M.fmt(-r - half)}` : `−${half} ± √${rhs}`}`, '답!'],
      ];
      const shown = step < 4 ? step + 1 : lines.length;
      eq.replaceChildren(
        ...lines.slice(0, shown).map(([m, why], i) =>
          h('li', { class: i === shown - 1 || (step >= 4 && i >= 4) ? 'now' : '' }, h('span', { class: 'eqline', html: m }), h('span', { class: 'why' }, why))
        )
      );
      requestAnimationFrame(() => M.fitFormulas(eq));
      next.textContent = LABELS[step];
      next.disabled = step >= 4;
      if (step >= 4) note.innerHTML = '그림에서는 길이라서 양수 답만 보이지만, 방정식은 음수 답도 성립해. 대입해서 확인해 봐! <br>방금 한 “빈 모서리 채우기”가 근의 공식의 핵심이야.';
      else note.textContent = '';
    }
    const note = h('p', { class: 'readout' });

    next.addEventListener('click', async () => {
      if (step >= 4) return;
      next.disabled = true;
      const from = pose(step);
      step++;
      const to = pose(step);
      if (step <= 2) {
        await M.tween(900, (t) => {
          cur = { r1: lerpP(from.r1, to.r1, t), r2: lerpP(from.r2, to.r2, t) };
          render();
        });
      }
      cur = to;
      render();
    });
    reset.addEventListener('click', () => {
      step = 0;
      cur = pose(0);
      render();
    });
    const sb = M.slider({ id: 'qf-b', sym: 'b', label: '막대 길이', min: 2, max: 10, step: 2, value: b, color: '--B', onInput: (v) => ((b = v), (step = 0), (cur = pose(0)), render()) });
    const sk = M.slider({ id: 'qf-k', label: '오른쪽 수 k', min: 0, max: 40, step: 1, value: k, onInput: (v) => ((k = v), render()) });

    el.append(
      h('p', { class: 'lead' }, '버튼을 한 번씩 눌러 조각을 옮겨 봐. 오른쪽 식이 그림과 같이 한 줄씩 바뀌어.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, h('div', { class: 'row' }, next, reset), eq, note, sb, sk))
    );
    render();
  }

  /* ③ 보기: 그래프에서 근의 공식 읽기 */
  function pictorial(el, ctx) {
    const pl = M.plane({ xmin: -7, xmax: 7, ymin: -8, ymax: 8, width: 360, labelEvery: 2 });
    const curve = s('path', { class: 'curve main' });
    const axis = s('line', { class: 'axis-sym' });
    const arrows = s('g', { class: 'dist-arrows' });
    const roots = s('g');
    pl.svg.append(axis, curve, arrows, roots);
    const read = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    let a = 1,
      b = -2,
      c = -3;
    const done = { two: false, one: false };

    function draw() {
      curve.setAttribute('d', pl.fnPath((x) => a * x * x + b * x + c));
      const ax = -b / (2 * a);
      const D = b * b - 4 * a * c;
      M.attr(axis, { x1: pl.X(ax), x2: pl.X(ax), y1: 0, y2: pl.height });
      arrows.replaceChildren();
      roots.replaceChildren();
      let msg;
      if (D > 0) {
        const d = Math.sqrt(D) / (2 * Math.abs(a));
        const r1 = ax - d,
          r2 = ax + d;
        const y0 = pl.Y(0) - 14;
        arrows.append(
          s('line', { x1: pl.X(ax), x2: pl.X(r1), y1: y0, y2: y0, class: 'arrow' }),
          s('line', { x1: pl.X(ax), x2: pl.X(r2), y1: y0, y2: y0, class: 'arrow' })
        );
        roots.append(s('circle', { cx: pl.X(r1), cy: pl.Y(0), r: 6, class: 'root' }), s('circle', { cx: pl.X(r2), cy: pl.Y(0), r: 6, class: 'root' }));
        msg = `근 두 개: <b>${M.fmt(r1)}</b>, <b>${M.fmt(r2)}</b><br>대칭축 x = <b class="axisc">${M.fmt(ax)}</b>에서 양쪽으로 <b class="distc">${M.fmt(d)}</b>씩`;
        const rs = [M.round(r1, 6), M.round(r2, 6)].sort((p, q) => p - q).join(',');
        if (rs === '1,5') done.two = true;
      } else if (D === 0) {
        roots.append(s('circle', { cx: pl.X(ax), cy: pl.Y(0), r: 6, class: 'root' }));
        msg = `근 하나(중근): <b>${M.fmt(ax)}</b><br>꼭짓점이 x축에 딱 닿았어. 양쪽 거리가 0`;
        done.one = true;
      } else msg = '실근 없음: 그래프가 x축과 만나지 않아.<br>√ 안이 음수라 계산이 안 되는 것과 같은 상황';
      read.innerHTML =
        `<div class="formula inline">${a === 1 ? '' : a === -1 ? '−' : M.fmt(a)}<i>x</i><sup>2</sup> ${b < 0 ? '−' : '+'} ${Math.abs(b)}<i>x</i> ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0</div>` +
        `<p>b² − 4ac = (${M.fmt(b)})² − 4·(${M.fmt(a)})·(${M.fmt(c)}) = <b class="Dc">${M.fmt(D)}</b> ${D > 0 ? '> 0' : D === 0 ? '= 0' : '< 0'}</p><p>${msg}</p>`;
      mission.innerHTML =
        `<b>미션</b> ① 근이 <b>1과 5</b>인 방정식 만들기 ${done.two ? '✓' : ''}<br>② 근이 <b>딱 하나</b>(중근)인 방정식 만들기 ${done.one ? '✓' : ''}`;
      if (done.two && done.one) ctx.award('draw');
    }
    const sa = M.slider({ id: 'qp-a', sym: 'a', min: -3, max: 3, step: 0.5, value: a, color: '--A', onInput: (v) => {
      if (v === 0) {
        v = a > 0 ? -0.5 : 0.5;
        sa.set(v);
      }
      a = v;
      draw();
    } });
    const sb = M.slider({ id: 'qp-b', sym: 'b', min: -10, max: 10, step: 1, value: b, color: '--B', onInput: (v) => ((b = v), draw()) });
    const sc = M.slider({ id: 'qp-c', sym: 'c', min: -10, max: 10, step: 1, value: c, color: '--C', onInput: (v) => ((c = v), draw()) });

    el.append(
      h('p', { class: 'lead' }, '방정식 ax² + bx + c = 0의 근은 그래프 y = ax² + bx + c가 x축과 만나는 곳이야. 두 근은 항상 대칭축(점선)에서 같은 거리만큼 떨어져 있어.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl.svg), h('div', { class: 'controls' }, mission, sa, sb, sc, read))
    );
    draw();
  }

  /* ④ 기호로: 한 줄씩 유도 */
  function abstract(el, ctx) {
    const lines = [
      ['<i>ax</i><sup>2</sup> + <i>bx</i> + <i>c</i> = 0', '출발. 어떤 이차방정식이든 이 모양이야.'],
      [`<i>x</i><sup>2</sup> + ${frac('<i>b</i>', '<i>a</i>')}<i>x</i> = −${frac('<i>c</i>', '<i>a</i>')}`, '양변을 a로 나누고 c를 넘겨. 이제 “x² 정사각형 + 막대” 모양.'],
      [
        `<i>x</i><sup>2</sup> + ${frac('<i>b</i>', '<i>a</i>')}<i>x</i> + <b class="c">(${frac('<i>b</i>', '2<i>a</i>')})<sup>2</sup></b> = −${frac('<i>c</i>', '<i>a</i>')} + <b class="c">(${frac('<i>b</i>', '2<i>a</i>')})<sup>2</sup></b>`,
        '막대를 반(b/2a)으로 잘라 붙이면 빈 모서리는 (b/2a)². 타일에서 했던 그대로! 양쪽에 똑같이 더해.',
      ],
      [`(<i>x</i> + ${frac('<i>b</i>', '2<i>a</i>')})<sup>2</sup> = ${frac('<i>b</i><sup>2</sup> − 4<i>ac</i>', '4<i>a</i><sup>2</sup>')}`, '왼쪽은 한 변이 x + b/2a인 완전한 정사각형. 오른쪽은 통분.'],
      [`<i>x</i> + ${frac('<i>b</i>', '2<i>a</i>')} = ±${frac('√(<i>b</i><sup>2</sup> − 4<i>ac</i>)', '2<i>a</i>')}`, '제곱해서 그 값이 되는 수는 +와 − 두 개.'],
      [`<i>x</i> = ${frac('−<i>b</i> ± √(<i>b</i><sup>2</sup> − 4<i>ac</i>)', '2<i>a</i>')}`, 'b/2a를 넘기면 완성! 이게 근의 공식이야.'],
    ];
    let n = 1;
    const list = h('ol', { class: 'derive' });
    const nextBtn = h('button', { class: 'btn primary', type: 'button' }, '다음 줄');
    const again = h('button', { class: 'btn ghost', type: 'button' }, '처음부터');
    const finale = h('div', { hidden: true });
    const draw = () => {
      list.replaceChildren(...lines.slice(0, n).map(([f, why], i) => h('li', { class: i === n - 1 ? 'now' : '' }, h('div', { class: 'formula', html: f }), h('p', { class: 'why' }, why))));
      nextBtn.disabled = n >= lines.length;
      finale.hidden = n < lines.length;
      requestAnimationFrame(() => (M.fitFormulas(list), M.fitFormulas(finale)));
    };
    nextBtn.addEventListener('click', () => ((n = Math.min(lines.length, n + 1)), draw()));
    again.addEventListener('click', () => ((n = 1), draw()));

    // 완성된 공식의 부분 ↔ 그래프
    const formula = h('div', {
      class: 'formula big-formula fit',
      html: `<i>x</i> = <span class="frac"><span class="num"><span data-sym="axis">−<i>b</i></span> <span data-sym="dist">± √(<span data-sym="D"><i>b</i><sup>2</sup> − 4<i>ac</i></span>)</span></span><span class="den" data-sym="axis dist">2<i>a</i></span></span>`,
    });
    const pl = M.plane({ xmin: -3, xmax: 5, ymin: -5, ymax: 5, width: 300, labelEvery: 1 });
    const y0 = pl.Y(0) - 12;
    pl.svg.append(
      s('path', { class: 'curve main', d: pl.fnPath((x) => x * x - 2 * x - 3) }),
      s('line', { x1: pl.X(1), x2: pl.X(1), y1: 0, y2: pl.height, class: 'axis-sym hl', 'data-sym': 'axis' }),
      s('line', { x1: pl.X(1), x2: pl.X(-1), y1: y0, y2: y0, class: 'arrow hl', 'data-sym': 'dist' }),
      s('line', { x1: pl.X(1), x2: pl.X(3), y1: y0, y2: y0, class: 'arrow hl', 'data-sym': 'dist' }),
      s('circle', { cx: pl.X(-1), cy: pl.Y(0), r: 6, class: 'root hl', 'data-sym': 'D' }),
      s('circle', { cx: pl.X(3), cy: pl.Y(0), r: 6, class: 'root hl', 'data-sym': 'D' }),
      s('text', { x: pl.X(1) + 6, y: 16, class: 'small-lbl' }, 'x = 1')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 부분을 눌러 봐.');
    M.linkSymbols(
      formula,
      pl.svg,
      {
        axis: '<b>−b/2a</b> = 대칭축(꼭짓점의 x좌표). 예시 x² − 2x − 3 = 0 에서는 −(−2)/2 = <b>1</b>.',
        dist: '<b>±√(b² − 4ac)/2a</b> = 대칭축에서 두 근까지의 거리. 예시에서 √16/2 = <b>2</b> → 근은 1 − 2 = −1, 1 + 2 = 3.',
        D: '<b>b² − 4ac</b> = 판별식. 양수면 근 2개, 0이면 1개(중근), 음수면 실근 없음. 그래프가 x축과 몇 번 만나는지와 같아. (Lv7에서 더 자세히)',
      },
      note
    );
    finale.append(h('h3', null, '완성된 공식을 그래프로 읽기'), h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, pl.svg)));

    const guess = ctx.saved('guess');
    el.append(
      h('p', { class: 'lead' }, '만지기 단계에서 숫자로 한 일을 이제 a, b, c 그대로 해 보자. 한 줄씩 넘기면서 각 줄이 타일의 어떤 동작인지 떠올려 봐.'),
      list,
      h('div', { class: 'row' }, nextBtn, again),
      guess != null
        ? h('p', { class: 'callback' }, guess === 1 ? '궁금증 단계에서 “작은 정사각형 하나”를 골랐지? 그게 바로 (b/2a)²이야!' : '궁금증 단계의 답은 “작은 정사각형 하나”. 그 조각이 바로 (b/2a)²야.')
        : '',
      finale
    );
    draw();
  }

  M.concepts['L6-03'] = {
    prereq: ['L6-01', 'L6-02', 'L5-02'],
    steps: {
      hook: { goal: '인수분해가 안 되는 방정식은 어떻게 풀까? 옛날 방식에서 힌트를 얻자.', render: hook },
      concrete: { goal: '타일을 잘라 붙여 “완전한 정사각형”을 직접 만들어 봐.', render: concrete },
      pictorial: { goal: '근이 그래프의 어디인지 보고, 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '타일에서 한 일을 문자로 그대로 따라가면 공식이 저절로 나와.', render: abstract },
    },
    teach: {
      prompt: '근의 공식이 어떻게 만들어지는지(“정사각형 만들기”), 그리고 공식 속 −b/2a 와 ±√(b² − 4ac)/2a 가 그래프에서 무엇을 뜻하는지 설명해 줘.',
      starter: 'x² + bx 에 작은 정사각형을…',
      keyIdeas: [
        'x² + (b/a)x 에 (b/2a)²을 더해 완전제곱식(완전한 정사각형)을 만든다',
        '등식이 유지되도록 양변에 같은 값을 더하고, 제곱근을 취하면 + 와 − 두 값이 나온다',
        '−b/2a는 대칭축(꼭짓점의 x좌표)이고, 두 근은 그로부터 √(b² − 4ac)/2a만큼 양쪽에 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'x² + 4x − 5 = 0 의 두 근 중 큰 것은?', answer: 1, hint: 'a = 1, b = 4, c = −5. 대칭축은 −2.', why: 'b² − 4ac = 16 + 20 = 36 → x = (−4 ± 6)/2 → 1 또는 −5' },
      { id: 'p2', badge: 'calc', type: 'num', q: '2x² − 3x − 2 = 0 의 두 근 중 작은 것은?', answer: -0.5, hint: '분모는 2a = 4.', why: 'b² − 4ac = 9 + 16 = 25 → x = (3 ± 5)/4 → 2 또는 −1/2' },
      { id: 'p3', badge: 'calc', type: 'choice', q: 'x² + 2x + 5 = 0 의 실근은 몇 개?', options: ['0개', '1개', '2개'], answer: 0, why: 'b² − 4ac = 4 − 20 = −16 < 0 → 그래프가 x축과 만나지 않아' },
      { id: 'p4', badge: 'calc', type: 'num', q: 'x² − 6x + c = 0 이 중근을 가지려면 c는?', answer: 9, hint: 'b² − 4ac = 0', why: '36 − 4c = 0 → c = 9. (x − 3)² = 0 이 되는 거야' },
      { id: 'p5', badge: 'apply', type: 'num', q: '직사각형 텃밭의 가로가 세로보다 3 m 길고 넓이가 40 m²야. 세로는 몇 m?', answer: 5, unit: 'm', hint: '세로를 x로 두면 x(x + 3) = 40', why: 'x² + 3x − 40 = 0 → x = (−3 ± 13)/2 → 5 (길이라 양수)' },
      { id: 'p6', badge: 'apply', type: 'num', q: '공을 차올렸을 때 t초 뒤 높이가 h = −5t² + 20t (m)야. 공이 다시 땅에 떨어지는 건 몇 초 뒤?', answer: 4, unit: '초', hint: 'h = 0 인 t를 찾아. t = 0은 출발 순간.', why: '−5t² + 20t = 0 → t = 0 또는 4' },
      { id: 'p7', badge: 'apply', type: 'num', q: '연속하는 두 자연수의 곱이 132야. 둘 중 작은 수는?', answer: 11, why: 'n(n + 1) = 132 → n² + n − 132 = 0 → n = (−1 ± 23)/2 = 11' },
    ],
  };
})();
