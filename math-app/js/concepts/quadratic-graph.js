/* Lv6-4 이차함수의 그래프 y = a(x − p)² + q */
(function () {
  const { h, s } = M;

  /** y = a(x − p)² + q 를 보기 좋게 (색 입힌 HTML) */
  M.quadVertexHTML = (a, p, q) => {
    const A = a === 1 ? '' : a === -1 ? '−' : M.fmt(a);
    const inner = p === 0 ? '<i>x</i>' : `(<i>x</i> ${p > 0 ? '−' : '+'} <span class="p">${M.fmt(Math.abs(p))}</span>)`;
    const Q = q === 0 ? '' : ` ${q > 0 ? '+' : '−'} <span class="q">${M.fmt(Math.abs(q))}</span>`;
    return `<i>y</i> = <span class="a">${A}</span>${inner}<sup>2</sup>${Q}`;
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const arc = (x0, w, hgt, cls) => s('path', { d: `M${x0} 200 Q ${x0 + w / 2} ${200 - 2 * hgt} ${x0 + w} 200`, class: cls });
    el.append(
      h('p', { class: 'lead' }, '농구공이 날아가는 길, 분수대 물줄기, 다리를 매다는 케이블… 모두 같은 가족의 곡선이야. 이 곡선을 포물선이라고 해.'),
      h(
        'figure',
        { class: 'fig' },
        s(
          'svg',
          { viewBox: '0 0 360 220', class: 'illus', role: 'img', 'aria-label': '높이와 위치가 다른 포물선 세 개' },
          s('line', { x1: 0, y1: 200, x2: 360, y2: 200, class: 'ground' }),
          arc(20, 150, 90, 'arc a'),
          arc(140, 120, 150, 'arc b'),
          arc(220, 120, 50, 'arc c'),
          s('circle', { cx: 95, cy: 110, r: 6, class: 'ball' })
        )
      ),
      h('p', null, '위치도 다르고, 높이도 다르고, 폭도 달라. 그런데 이 모든 포물선이 단 하나의 식 모양으로 표현돼. 숫자 세 개만 바꾸면 돼. 어떤 숫자가 무엇을 바꾸는지 찾아보자.')
    );
    M.predict(el, ctx, 'guess', 'y = x² 그래프를 오른쪽으로 2칸 옮긴 그래프의 식은 무엇일까?', ['y = (x + 2)²', 'y = (x − 2)²', 'y = x² + 2', 'y = x² − 2']);
  }

  /* ② 만지기: 점을 직접 찍어 y = x² 만들기 → 포물선을 통째로 끌기 */
  function concrete(el, ctx) {
    // 1부: 점 찍기
    const pl = M.plane({ xmin: -4.5, xmax: 4.5, ymin: -1, ymax: 10, width: 360, labelEvery: 1, cls: 'tall' });
    const curve = s('path', { class: 'curve main', d: '' });
    pl.svg.append(curve);
    const xs = [-3, -2, -1, 0, 1, 2, 3];
    const ys = Object.fromEntries(xs.map((x) => [x, 0]));
    const table = h('table', { class: 'vt' });
    const dots = {};
    const part2 = h('div', { hidden: true });
    let finished = false;

    const drawTable = () =>
      table.replaceChildren(
        h('tr', null, h('th', null, 'x'), ...xs.map((x) => h('td', null, M.fmt(x)))),
        h('tr', null, h('th', null, 'y = x²'), ...xs.map((x) => h('td', { class: ys[x] === x * x ? 'ok' : '' }, ys[x] === x * x ? String(x * x) : '?')))
      );
    xs.forEach((x) => {
      const g = s('circle', { r: 13, class: 'handle dot' });
      dots[x] = g;
      const place = () => {
        M.attr(g, { cx: pl.X(x), cy: pl.Y(ys[x]) });
        g.classList.toggle('ok', ys[x] === x * x);
      };
      M.draggable(g, pl.svg, {
        onMove: (p) => {
          ys[x] = M.clamp(Math.round(pl.ymax - p.y / pl.unit), 0, 9);
          place();
          drawTable();
          if (!finished && xs.every((v) => ys[v] === v * v)) {
            finished = true;
            M.attr(curve, { d: pl.fnPath((v) => v * v), pathLength: 1, 'stroke-dasharray': 1 });
            M.tween(900, (t) => curve.setAttribute('stroke-dashoffset', 1 - t));
            note1.innerHTML = '완성! 점들을 이으면 매끈한 U자, <b>포물선</b>이 돼. 그리고 x = 0을 기준으로 양쪽이 <b>대칭</b>인 것도 보이지? (−2와 2의 값이 같아)';
            part2.hidden = false;
          }
        },
      });
      pl.svg.append(g);
      place();
    });
    drawTable();
    const note1 = h('p', { class: 'readout' }, '각 x 위의 점을 위로 끌어올려서 y = x² 값에 맞춰 봐. 맞으면 초록색이 돼.');

    // 2부: 포물선 통째로 끌기
    const pl2 = M.plane({ xmin: -6, xmax: 6, ymin: -4, ymax: 8, width: 360, labelEvery: 2 });
    const ghost = s('path', { class: 'curve ghost', d: pl2.fnPath((x) => x * x) });
    const live = s('path', { class: 'curve main' });
    const axis = s('line', { class: 'axis-sym' });
    const vh = s('circle', { r: 16, class: 'handle vertex' });
    pl2.svg.append(ghost, axis, live, vh);
    const formula = h('div', { class: 'formula live' });
    const why = h('p', { class: 'readout' });
    let p = 0,
      q = 0;
    const draw2 = () => {
      live.setAttribute('d', pl2.fnPath((x) => (x - p) ** 2 + q));
      M.attr(axis, { x1: pl2.X(p), x2: pl2.X(p), y1: 0, y2: pl2.height });
      M.attr(vh, { cx: pl2.X(p), cy: pl2.Y(q) });
      formula.innerHTML = M.quadVertexHTML(1, p, q);
      why.innerHTML =
        p === 0 && q === 0
          ? '초록 꼭짓점을 끌어서 포물선을 옮겨 봐.'
          : `꼭짓점이 (<span class="p">${M.fmt(p)}</span>, <span class="q">${M.fmt(q)}</span>)로 갔어. 식에서 x 옆의 숫자는 <b>${p > 0 ? '−' : p < 0 ? '+' : ''}${p ? M.fmt(Math.abs(p)) : '없음'}</b>이야. x = ${M.fmt(p)}를 넣으면 괄호 안이 0이 되는 게 보여?`;
    };
    M.draggable(vh, pl2.svg, {
      onMove: (pt) => {
        p = M.clamp(Math.round(pt.x / pl2.unit + pl2.xmin), -4, 4);
        q = M.clamp(Math.round(pl2.ymax - pt.y / pl2.unit), -3, 6);
        draw2();
      },
    });
    draw2();
    part2.append(
      h('h3', null, '이번엔 포물선을 통째로 옮겨 보자'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl2.svg), h('div', { class: 'controls' }, formula, why, h('p', { class: 'muted small' }, '흐린 곡선은 원래의 y = x²야.')))
    );

    el.append(
      h('p', { class: 'lead' }, '공식부터 보지 말고, 점을 하나씩 찍어서 그래프를 직접 만들어 보자.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl.svg), h('div', { class: 'controls' }, note1, h('div', { class: 'table-wrap' }, table))),
      part2
    );
  }

  /* ③ 보기: 슬라이더 세 개 + 목표 포물선 맞히기 */
  function pictorial(el, ctx) {
    const pl = M.plane({ xmin: -6, xmax: 6, ymin: -6, ymax: 8, width: 360, labelEvery: 2 });
    const ghost = s('path', { class: 'curve ghost', d: pl.fnPath((x) => x * x) });
    const target = s('path', { class: 'curve target' });
    const live = s('path', { class: 'curve main' });
    const axis = s('line', { class: 'axis-sym' });
    const qline = s('line', { class: 'q-line' });
    const vtx = s('circle', { r: 6, class: 'vertex-dot' });
    pl.svg.append(ghost, target, axis, qline, live, vtx);
    const formula = h('div', { class: 'formula live' });
    const table = h('table', { class: 'vt' });
    const mission = h('div', { class: 'mission' });
    const targets = [
      { a: -1, p: 2, q: 3 },
      { a: 0.5, p: -1, q: -2 },
      { a: 2, p: 1, q: -3 },
    ];
    let ti = 0,
      matched = 0;
    let a = 1,
      p = 0,
      q = 0;

    function draw() {
      live.setAttribute('d', pl.fnPath((x) => a * (x - p) ** 2 + q));
      M.attr(axis, { x1: pl.X(p), x2: pl.X(p), y1: 0, y2: pl.height });
      M.attr(qline, { x1: 0, x2: pl.width, y1: pl.Y(q), y2: pl.Y(q) });
      M.attr(vtx, { cx: pl.X(p), cy: pl.Y(q) });
      formula.innerHTML = M.quadVertexHTML(a, p, q);
      const xs = [p - 2, p - 1, p, p + 1, p + 2];
      table.replaceChildren(
        h('tr', null, h('th', null, 'x'), ...xs.map((x) => h('td', { class: x === p ? 'mid' : '' }, M.fmt(x)))),
        h('tr', null, h('th', null, 'y'), ...xs.map((x) => h('td', { class: x === p ? 'mid' : '' }, M.fmt(a * (x - p) ** 2 + q))))
      );
      const T = targets[ti];
      if (T && a === T.a && p === T.p && q === T.q) {
        matched++;
        M.toast('목표 포물선과 똑같아!');
        ti++;
        if (matched >= 2) ctx.award('draw');
        setTarget();
      }
    }
    function setTarget() {
      const T = targets[ti];
      if (!T) {
        target.setAttribute('d', '');
        mission.innerHTML = '<b>미션 완료!</b> 이제 자유롭게 바꿔 보며 규칙을 확인해 봐. a가 음수면? a가 0에 가까우면?';
        return;
      }
      target.setAttribute('d', pl.fnPath((x) => T.a * (x - T.p) ** 2 + T.q));
      mission.innerHTML = `<b>미션 ${ti + 1}/3</b> 빨간 점선 포물선과 똑같이 만들어 봐. (2개 성공하면 ‘그림’ 배지)`;
    }

    const sa = M.slider({ id: 'qg-a', sym: 'a', label: '모양', min: -3, max: 3, step: 0.5, value: a, color: '--A', onInput: (v) => {
      if (v === 0) {
        v = a > 0 ? -0.5 : 0.5;
        sa.set(v);
      }
      a = v;
      draw();
    } });
    const sp = M.slider({ id: 'qg-p', sym: 'p', label: '좌우', min: -4, max: 4, step: 1, value: p, color: '--B', onInput: (v) => ((p = v), draw()) });
    const sq = M.slider({ id: 'qg-q', sym: 'q', label: '위아래', min: -4, max: 5, step: 1, value: q, color: '--C', onInput: (v) => ((q = v), draw()) });

    el.append(
      h('p', { class: 'lead' }, '슬라이더 a, p, q를 움직여 봐. 그래프, 식, 표가 함께 움직여. 표에서 꼭짓점 양옆 값이 똑같은 것도 확인해.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl.svg), h('div', { class: 'controls' }, mission, formula, sa, sp, sq, h('div', { class: 'table-wrap' }, table)))
    );
    setTarget();
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<i>y</i> = <span data-sym="a"><i>a</i></span>(<i>x</i> − <span data-sym="p"><i>p</i></span>)<sup>2</sup> + <span data-sym="q"><i>q</i></span>',
    });
    const pl = M.plane({ xmin: -4, xmax: 6, ymin: -5, ymax: 7, width: 300, labelEvery: 2 });
    const A = 1,
      P = 2,
      Q = -3;
    pl.svg.append(
      s('path', { class: 'curve ghost', d: pl.fnPath((x) => x * x) }),
      s('line', { x1: pl.X(P), x2: pl.X(P), y1: 0, y2: pl.height, class: 'axis-sym hl', 'data-sym': 'p' }),
      s('line', { x1: 0, x2: pl.width, y1: pl.Y(Q), y2: pl.Y(Q), class: 'q-line hl', 'data-sym': 'q' }),
      s('path', { class: 'curve main hl', 'data-sym': 'a', d: pl.fnPath((x) => A * (x - P) ** 2 + Q) }),
      s('circle', { cx: pl.X(P), cy: pl.Y(Q), r: 6, class: 'vertex-dot hl', 'data-sym': 'p q' }),
      s('text', { x: pl.X(P) + 10, y: pl.Y(Q) + 18, class: 'small-lbl' }, '꼭짓점 (2, −3)')
    );
    const note = h('p', { class: 'sym-note' });
    const pick = M.linkSymbols(
      formula,
      pl.svg,
      {
        a: '<b class="a">a</b> = 모양. |a|가 클수록 폭이 좁고, 작을수록 넓어. a가 음수면 뒤집혀서 위로 볼록(∩).',
        p: '<b class="p">p</b> = 꼭짓점의 x좌표, 대칭축 x = p. <b>x − p</b> 인데 왜 오른쪽일까? x = p를 넣어야 괄호가 0, 즉 원래 x²의 꼭짓점(괄호 안 = 0) 상황이 x = p에서 생기기 때문이야.',
        q: '<b class="q">q</b> = 꼭짓점의 y좌표. 모든 y값에 q를 더하니까 그래프 전체가 위아래로 q만큼 이동해.',
      },
      note
    );
    const guess = ctx.saved('guess');
    const cb =
      guess == null
        ? null
        : guess === 1
          ? '궁금증 단계에서 y = (x − 2)²를 골랐지? 정답! 빼기인데 오른쪽으로 가는 이유를 이제 설명할 수 있어.'
          : '궁금증 단계의 정답은 y = (x − 2)²였어. 대부분 처음엔 +2를 고르는데, x = 2일 때 괄호가 0이 되어야 꼭짓점이 x = 2에 생겨.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note, h('p', { class: 'muted small', html: '오른쪽 그래프 예시: ' + M.quadVertexHTML(1, 2, -3) })), h('figure', { class: 'fig' }, pl.svg)),
      h('h3', null, '왜 −p인데 오른쪽으로 갈까? 표로 확인'),
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          { class: 'vt wide' },
          h('tr', null, h('th', null, 'x'), ...[-1, 0, 1, 2, 3, 4, 5].map((x) => h('td', null, M.fmt(x)))),
          h('tr', null, h('th', null, 'y = x²'), ...[-1, 0, 1, 2, 3, 4, 5].map((x) => h('td', { class: x === 0 ? 'mid' : '' }, M.fmt(x * x)))),
          h('tr', null, h('th', null, 'y = (x − 2)²'), ...[-1, 0, 1, 2, 3, 4, 5].map((x) => h('td', { class: x === 2 ? 'mid' : '' }, M.fmt((x - 2) ** 2))))
        )
      ),
      h('p', null, '아래 줄은 위 줄과 같은 값이 2칸 늦게(오른쪽에서) 나와. x에서 2를 먼저 빼 주니까, 같은 결과를 얻으려면 x가 2만큼 더 커야 하거든.'),
      cb ? h('p', { class: 'callback' }, cb) : '',
      h('h3', null, '연결'),
      h('p', { html: '<i>y</i> = <i>ax</i><sup>2</sup> + <i>bx</i> + <i>c</i> 꼴도 “정사각형 만들기(완전제곱)”를 하면 이 꼴로 바뀌어. 그 방법은 근의 공식(Lv6-3)에서 손으로 직접 해 봐.' })
    );
    pick(null);
    note.textContent = '식의 a, p, q를 눌러 봐. 그래프에서 무엇을 정하는지 빛날 거야.';
  }

  M.concepts['L6-04'] = {
    prereq: ['L5-07', 'L4-06'],
    steps: {
      hook: { goal: '포물선은 어디에나 있어. 숫자 몇 개가 모양을 정하는지 궁금해하는 것부터.', render: hook },
      concrete: { goal: '점을 직접 찍어 그래프를 만들고, 손가락으로 통째로 옮겨 봐.', render: concrete },
      pictorial: { goal: 'a, p, q가 각각 무엇을 바꾸는지 슬라이더로 찾아. 목표 포물선 2개를 맞히면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '식의 기호 하나하나가 그래프의 무엇인지 연결하고, “−p인데 오른쪽” 수수께끼를 풀어.', render: abstract },
    },
    teach: {
      prompt: '왜 y = (x − 2)²의 그래프는 왼쪽이 아니라 오른쪽으로 2칸 이동할까? 그리고 a와 q는 그래프에서 무슨 역할을 할까? 친구에게 설명하듯 말해 줘.',
      starter: 'x = 2를 넣으면…',
      keyIdeas: [
        'x = p일 때 괄호 (x − p)가 0이 되어 꼭짓점이 x = p에 생긴다. 그래서 −p는 오른쪽 이동이다',
        'q는 모든 y값에 더해지므로 그래프 전체를 위아래로 q만큼 옮기고, 꼭짓점의 y좌표가 된다',
        'a는 폭과 방향을 정한다: |a|가 클수록 좁고, a가 음수면 뒤집혀 위로 볼록하다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'choice', q: 'y = 2(x + 1)² − 3 의 꼭짓점은?', options: ['(1, −3)', '(−1, −3)', '(−1, 3)', '(2, −3)'], answer: 1, hint: '괄호가 0이 되는 x는?', why: 'x = −1일 때 괄호가 0, 그때 y = −3' },
      { id: 'p2', badge: 'calc', type: 'choice', q: 'y = x²을 오른쪽으로 3, 아래로 2만큼 옮긴 그래프의 식은?', options: ['y = (x − 3)² − 2', 'y = (x + 3)² − 2', 'y = (x − 3)² + 2', 'y = (x + 2)² − 3'], answer: 0, why: '오른쪽 3 → (x − 3), 아래 2 → −2' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'y = −½(x − 4)² + 1 에서 y가 가질 수 있는 가장 큰 값은?', answer: 1, hint: 'a가 음수면 꼭짓점이 꼭대기야.', why: '위로 볼록, 꼭짓점 (4, 1)이 꼭대기 → 최댓값 1' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '다음 중 폭이 가장 좁은 그래프는?', options: ['y = ½x²', 'y = −3x²', 'y = 2(x − 1)²', 'y = x² + 5'], answer: 1, hint: '부호는 방향, 크기는 폭.', why: '|a|가 가장 큰 −3. 음수라 뒤집혔지만 폭은 가장 좁아' },
      { id: 'p5', badge: 'apply', type: 'num', q: '공을 위로 던졌을 때 t초 뒤 높이가 h = −5(t − 2)² + 20 (m)이야. 공이 가장 높이 올라갔을 때 높이는?', answer: 20, unit: 'm', why: '꼭짓점 (2, 20) → 2초 뒤 20 m' },
      { id: 'p6', badge: 'apply', type: 'num', q: '위 문제에서 공이 가장 높은 곳에 도착하는 시각은 몇 초 뒤?', answer: 2, unit: '초', why: '괄호가 0이 되는 t = 2' },
      { id: 'p7', badge: 'apply', type: 'choice', q: '분수대 물줄기가 위로 볼록한 포물선이고, 가장 높은 점이 (1, 4)야. 알맞은 식은?', options: ['y = (x − 1)² + 4', 'y = −(x − 1)² + 4', 'y = −(x + 1)² + 4', 'y = −(x − 4)² + 1'], answer: 1, why: '위로 볼록 → a < 0, 꼭짓점 (1, 4) → (x − 1), +4' },
    ],
  };
})();
