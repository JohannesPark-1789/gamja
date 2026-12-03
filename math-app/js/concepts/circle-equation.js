/* Lv7-7 원의 방정식 (x − a)² + (y − b)² = r² */
(function () {
  const { h, s } = M;

  const CSS = `
.ce-circle { fill: none; stroke: var(--C); stroke-width: 3.5; }
.ce-circle.fill { fill: var(--fill-c); }
.ce-circle.ghost { stroke-dasharray: 8 7; stroke-width: 2.5; }
.ce-rope { stroke: var(--C); stroke-width: 3; stroke-linecap: round; }
.ce-rope.slack { stroke-dasharray: 3 6; }
.ce-dx { stroke: var(--A); stroke-width: 3.5; stroke-linecap: round; }
.ce-dy { stroke: var(--B); stroke-width: 3.5; stroke-linecap: round; }
.ce-peg { fill: var(--ink); stroke: var(--card); stroke-width: 2.5; }
.ce-foot { fill: var(--hi); opacity: .75; }
.ce-snack { fill: var(--sun); stroke: var(--ink); stroke-width: 1.5; }
.ce-lbl { font: 700 15px var(--font-ui); paint-order: stroke; stroke: var(--card); stroke-width: 4px; }
.ce-lbl.a { fill: var(--A); } .ce-lbl.b { fill: var(--B); } .ce-lbl.c { fill: var(--C); }
.ce-dog { font-size: 22px; }
.ce-state { font-weight: 700; }
.ce-state.in { color: var(--A); } .ce-state.on { color: var(--ok); } .ce-state.out { color: var(--B); }
.ce-check { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 2px; }
.ce-check li::before { content: "☐ "; }
.ce-check li.done { color: var(--ok); }
.ce-check li.done::before { content: "☑ "; }
.ce-pt { fill: var(--ink); }
`;
  if (!document.getElementById('ce-style')) document.head.append(h('style', { id: 'ce-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  /** (x − a)² 꼴 html. a = 0이면 x² */
  const sq = (v, a) => (a === 0 ? `<i>${v}</i><sup>2</sup>` : `(<i>${v}</i> ${a > 0 ? '−' : '+'} ${Math.abs(a)})<sup>2</sup>`);
  const eqHtml = (a, b, r) => `${sq('x', a)} + ${sq('y', b)} = ${r * r}`;

  /* ① 궁금증 */
  function hook(el, ctx) {
    const P = M.plane({ xmin: -1.5, xmax: 6.5, ymin: -1.5, ymax: 5.5, width: 360, labelEvery: 1 });
    const ang = Math.atan2(4, 3);
    const tip = [5 * Math.cos(ang + 0.5), 5 * Math.sin(ang + 0.5)];
    P.svg.append(
      s('line', { x1: P.X(0), y1: P.Y(0), x2: P.X(tip[0]), y2: P.Y(tip[1]), class: 'ce-rope' }),
      s('circle', { cx: P.X(0), cy: P.Y(0), r: 7, class: 'ce-peg' }),
      s('text', { x: P.X(0) + 10, y: P.Y(0) + 22, class: 'ce-lbl' }, '말뚝'),
      s('circle', { cx: P.X(tip[0]), cy: P.Y(tip[1]), r: 14, class: 'handle b' }),
      s('text', { x: P.X(tip[0]) - 18, y: P.Y(tip[1]) + 5, 'text-anchor': 'end', class: 'ce-lbl b' }, '감자'),
      s('text', { x: P.X(tip[0] / 2) - 12, y: P.Y(tip[1] / 2), 'text-anchor': 'end', class: 'ce-lbl c' }, '줄 5 m'),
      s('circle', { cx: P.X(3), cy: P.Y(4), r: 9, class: 'ce-snack' }),
      s('text', { x: P.X(3) + 14, y: P.Y(4) + 5, class: 'ce-lbl' }, '간식 (3, 4)')
    );
    P.svg.setAttribute('aria-label', '말뚝에 5 m 줄로 묶인 강아지 감자와 (3, 4)에 놓인 간식');
    el.append(
      h('p', { class: 'lead' }, '감자를 공원 말뚝에 5 m 줄로 묶어 놨어. 말뚝을 원점으로 좌표를 그렸더니, 간식이 (3, 4)에 떨어져 있네. 감자는 간식을 먹을 수 있을까?'),
      h('figure', { class: 'fig', style: { maxWidth: '420px' } }, P.svg),
      h('p', null, '줄을 팽팽하게 당긴 감자가 갈 수 있는 끝자리를 전부 모으면 어떤 모양이 될까? 그 모양을 x, y로 된 식 하나로 쓸 수 있다면, 점 하나만 넣어 봐도 닿는지 바로 알 수 있겠지?')
    );
    M.predict(el, ctx, 'guess', '줄 5 m, 간식은 (3, 4). 감자는?', ['줄이 팽팽하게 딱 닿는다', '조금 모자라서 못 닿는다', '여유 있게 닿는다']);
  }

  /* ② 만지기: 줄을 팽팽하게 당긴 채 감자를 끌어 발자국 남기기 */
  function concrete(el, ctx) {
    const P = M.plane({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, width: 400, labelEvery: 2 });
    const NB = 24;
    let r = 5,
      th = 0.3,
      feet = new Map(),
      revealed = false;
    const ghost = s('g');
    const footL = s('g');
    const layer = s('g');
    const dog = s('circle', { r: 17, class: 'handle b' });
    P.svg.append(ghost, footL, layer, s('circle', { cx: P.X(0), cy: P.Y(0), r: 7, class: 'ce-peg' }), dog);
    P.svg.setAttribute('aria-label', '원점 말뚝에 묶인 감자와 발자국');
    const readout = h('div', { class: 'readout' });
    const count = h('p', { class: 'muted small' });
    const q = h('div', { class: 'checkpoint', hidden: true });

    const pos = () => {
      let x = r * Math.cos(th),
        y = r * Math.sin(th);
      // 정수 좌표 근처면 딱 붙이기 (3, 4) 같은 점
      const rx = Math.round(x),
        ry = Math.round(y);
      if (rx * rx + ry * ry === r * r && Math.hypot(x - rx, y - ry) < 0.3) (x = rx), (y = ry);
      return [x, y];
    };

    function draw() {
      const [x, y] = pos();
      put(
        ghost,
        revealed ? s('circle', { cx: P.X(0), cy: P.Y(0), r: r * P.unit, class: 'ce-circle ghost' }) : null
      );
      put(footL, [...feet.values()].map(([fx, fy]) => s('circle', { cx: P.X(fx), cy: P.Y(fy), r: 5, class: 'ce-foot' })));
      put(
        layer,
        s('line', { x1: P.X(0), y1: P.Y(0), x2: P.X(x), y2: P.Y(0), class: 'ce-dx' }),
        s('line', { x1: P.X(x), y1: P.Y(0), x2: P.X(x), y2: P.Y(y), class: 'ce-dy' }),
        s('line', { x1: P.X(0), y1: P.Y(0), x2: P.X(x), y2: P.Y(y), class: 'ce-rope' }),
        s('text', { x: P.X(x / 2), y: P.Y(0) + (y >= 0 ? 20 : -10), 'text-anchor': 'middle', class: 'ce-lbl a' }, `x = ${M.fmt(x, 1)}`),
        s('text', { x: P.X(x) + (x >= 0 ? 8 : -8), y: P.Y(y / 2) + 5, 'text-anchor': x >= 0 ? 'start' : 'end', class: 'ce-lbl b' }, `y = ${M.fmt(y, 1)}`)
      );
      M.attr(dog, { cx: P.X(x), cy: P.Y(y) });
      const x2 = x * x,
        y2 = y * y;
      readout.innerHTML =
        `감자 위치 (<b class="a">${M.fmt(x, 1)}</b>, <b class="b">${M.fmt(y, 1)}</b>)<br>` +
        `<span class="formula inline"><i class="a">x</i><sup>2</sup> + <i class="b">y</i><sup>2</sup> = <b class="a">${M.fmt(x2, 1)}</b> + <b class="b">${M.fmt(y2, 1)}</b> = <b class="c">${M.fmt(x2 + y2, 1)}</b></span><br>` +
        `줄 길이의 제곱 <span class="formula inline"><i class="c">r</i><sup>2</sup> = ${r * r}</span> (피타고라스!)`;
      count.textContent = revealed ? '발자국이 모여서 원이 됐어! 줄 길이를 바꿔서 다시 해 봐도 좋아.' : `발자국 ${feet.size}개. 감자를 빙 돌려서 발자국을 더 찍어 봐.`;
    }

    M.draggable(dog, P.svg, {
      onMove: (p) => {
        const mx = p.x / P.unit + P.xmin,
          my = P.ymax - p.y / P.unit;
        if (Math.hypot(mx, my) < 0.2) return;
        th = Math.atan2(my, mx);
        const [x, y] = pos();
        const k = (((Math.round((th / (2 * Math.PI)) * NB) % NB) + NB) % NB);
        if (!feet.has(k)) feet.set(k, [x, y]);
        if (!revealed && feet.size >= 16) {
          revealed = true;
          q.hidden = false;
        }
        draw();
      },
    });
    const sr = M.slider({
      id: 'ce-r',
      sym: 'r',
      label: '줄 길이',
      min: 2,
      max: 5,
      step: 1,
      value: r,
      color: '--C',
      onInput: (v) => {
        r = v;
        feet = new Map();
        revealed = false;
        draw();
      },
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '발자국들은 모두 어떤 공통점이 있을까?'),
      h(
        'div',
        { class: 'options' },
        ['말뚝까지의 거리가 모두 r로 같다', 'x좌표가 모두 같다', 'x + y가 모두 같다'].map((o, i) =>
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
                    ? '맞아! 줄이 팽팽하니까 말뚝에서 거리가 언제나 r. 그런 점을 전부 모은 게 바로 <b class="c">원</b>이야. 그리고 피타고라스로 거리를 재면 <span class="nw">x² + y² = r²</span>.'
                    : '오른쪽 읽기 창의 숫자를 봐. 감자가 어디에 있든 변하지 않는 값이 하나 있지?';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '감자(주황 점)를 끌어서 말뚝 주위를 빙 돌려 봐. 줄은 늘 팽팽해. 감자가 지나간 자리에 발자국이 찍혀.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, P.svg), h('div', { class: 'controls' }, sr, readout, count)),
      q
    );
    draw();
  }

  /* ③ 보기: 중심·반지름 슬라이더 + 점 P의 안/위/밖 */
  function pictorial(el, ctx) {
    const P = M.plane({ xmin: -8, xmax: 8, ymin: -7, ymax: 9, width: 400, labelEvery: 2 });
    const layer = s('g');
    const hP = s('circle', { r: 15, class: 'handle a' });
    P.svg.append(layer, hP);
    P.svg.setAttribute('aria-label', '중심과 반지름을 바꿀 수 있는 원과 점 P');
    let a = 2,
      b = -1,
      r = 3,
      Pt = [5, 4];
    const T = { a: -1, b: 1, r: 5 };
    let missionDone = !!ctx.rec.badges.draw;
    const mission = h('div', { class: 'mission' });
    const eq = h('div', { class: 'formula live' });
    const meter = h('div', { class: 'meter' });
    const readout = h('div', { class: 'readout' });

    function draw() {
      const dx = Pt[0] - a,
        dy = Pt[1] - b;
      const d2 = dx * dx + dy * dy,
        r2 = r * r;
      const st = d2 < r2 ? 'in' : d2 === r2 ? 'on' : 'out';
      put(
        layer,
        s('circle', { cx: P.X(a), cy: P.Y(b), r: r * P.unit, class: 'ce-circle fill' }),
        dx ? s('line', { x1: P.X(a), y1: P.Y(b), x2: P.X(Pt[0]), y2: P.Y(b), class: 'ce-dx' }) : null,
        dy ? s('line', { x1: P.X(Pt[0]), y1: P.Y(b), x2: P.X(Pt[0]), y2: P.Y(Pt[1]), class: 'ce-dy' }) : null,
        s('line', { x1: P.X(a), y1: P.Y(b), x2: P.X(Pt[0]), y2: P.Y(Pt[1]), class: 'ce-rope slack' }),
        s('circle', { cx: P.X(a), cy: P.Y(b), r: 6, class: 'ce-peg' }),
        s('text', { x: P.X(a) - 8, y: P.Y(b) + 20, 'text-anchor': 'end', class: 'ce-lbl' }, `중심 (${M.fmt(a)}, ${M.fmt(b)})`),
        dx ? s('text', { x: P.X((a + Pt[0]) / 2), y: P.Y(b) + (dy >= 0 ? 20 : -10), 'text-anchor': 'middle', class: 'ce-lbl a' }, `${M.fmt(dx)}`) : null,
        dy ? s('text', { x: P.X(Pt[0]) + (dx >= 0 ? 8 : -8), y: P.Y((b + Pt[1]) / 2) + 5, 'text-anchor': dx >= 0 ? 'start' : 'end', class: 'ce-lbl b' }, `${M.fmt(dy)}`) : null,
        s('text', { x: P.X(Pt[0]) + 18, y: P.Y(Pt[1]) - 14, class: 'ce-lbl a' }, `P(${M.fmt(Pt[0])}, ${M.fmt(Pt[1])})`)
      );
      M.attr(hP, { cx: P.X(Pt[0]), cy: P.Y(Pt[1]) });
      eq.innerHTML = eqHtml(a, b, r).replace(/\(<i>x<\/i>[^)]*\)<sup>2<\/sup>|<i>x<\/i><sup>2<\/sup>/, (m) => `<span class="a">${m}</span>`).replace(/\(<i>y<\/i>[^)]*\)<sup>2<\/sup>|<i>y<\/i><sup>2<\/sup>/, (m) => `<span class="b">${m}</span>`).replace(/= (\d+)$/, '= <span class="q">$1</span>');
      const max = Math.max(d2, r2) || 1;
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', null, 'P까지²'), h('div', { class: 'bar' }, h('i', { class: 'seg a', style: { width: ((dx * dx) / max) * 100 + '%' } }), h('i', { class: 'seg b', style: { width: ((dy * dy) / max) * 100 + '%' } })), h('output', null, d2)),
        h('div', { class: 'bar-row' }, h('span', null, h('b', { class: 'c' }, 'r²')), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: (r2 / max) * 100 + '%' } })), h('output', null, r2))
      );
      const word = { in: '원 안 (줄이 남아)', on: '원 위 (딱 맞아!)', out: '원 밖 (줄이 모자라)' }[st];
      const sign = { in: '<', on: '=', out: '>' }[st];
      readout.innerHTML =
        `<span class="formula inline">(<b class="a">${M.fmt(dx)}</b>)<sup>2</sup> + (<b class="b">${M.fmt(dy)}</b>)<sup>2</sup> = ${d2} ${sign} <b class="c">${r2}</b></span><br>` +
        `점 P는 <span class="ce-state ${st}">${word}</span>`;
      const match = a === T.a && b === T.b && r === T.r;
      const on = st === 'on';
      if (!missionDone && match && on) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML =
        (missionDone ? '<b>미션 완료!</b> 원을 식에 맞게 만들고, 그 원 위에 점을 올렸어.' : '<b>미션</b> 아래 식의 원을 만들고, 점 P를 그 원 <b>위</b>의 격자점에 올려 봐.') +
        `<div class="formula inline" style="display:block;margin:4px 0">${eqHtml(T.a, T.b, T.r)}</div>` +
        `<ul class="ce-check"><li class="${match || missionDone ? 'done' : ''}">슬라이더로 원 맞추기</li><li class="${(match && on) || missionDone ? 'done' : ''}">점 P를 원 위에 놓기</li></ul>`;
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    const mk = (id, sym, label, min, max, value, color, set) => M.slider({ id, sym, label, min, max, step: 1, value, color, onInput: (v) => (set(v), draw()) });
    const sa = mk('ce-a', 'a', '중심 가로', -4, 4, a, '--A', (v) => (a = v));
    const sb = mk('ce-b', 'b', '중심 세로', -4, 4, b, '--B', (v) => (b = v));
    const srr = mk('ce-rr', 'r', '반지름', 1, 6, r, '--C', (v) => (r = v));
    M.draggable(hP, P.svg, {
      onMove: (p) => {
        Pt = [M.clamp(Math.round(p.x / P.unit + P.xmin), -7, 7), M.clamp(Math.round(P.ymax - p.y / P.unit), -6, 8)];
        draw();
      },
    });

    el.append(
      h('p', { class: 'lead' }, '슬라이더로 원의 중심과 반지름을 바꾸고, 파란 점 P를 끌어 봐. 중심에서 P까지 가로·세로를 피타고라스로 재서 r²과 비교하는 거야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, P.svg), h('div', { class: 'controls' }, mission, sa, sb, srr, eq, meter, readout))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="a">(<i>x</i> − <i>a</i>)<sup>2</sup></span> + <span data-sym="b">(<i>y</i> − <i>b</i>)<sup>2</sup></span> = <span data-sym="c"><i>r</i><sup>2</sup></span>',
    });
    const P = M.plane({ xmin: -4, xmax: 8, ymin: -5, ymax: 7, width: 300, labelEvery: 2 });
    const C = [2, 1],
      Q = [5, 5];
    P.svg.classList.add('linkfig');
    P.svg.append(
      s('circle', { cx: P.X(C[0]), cy: P.Y(C[1]), r: 5 * P.unit, class: 'ce-circle', 'data-sym': 'c' }),
      s('g', { 'data-sym': 'a' }, s('line', { x1: P.X(C[0]), y1: P.Y(C[1]), x2: P.X(Q[0]), y2: P.Y(C[1]), class: 'ce-dx' }), s('text', { x: P.X(3.5), y: P.Y(C[1]) + 20, 'text-anchor': 'middle', class: 'ce-lbl a' }, 'x − a')),
      s('g', { 'data-sym': 'b' }, s('line', { x1: P.X(Q[0]), y1: P.Y(C[1]), x2: P.X(Q[0]), y2: P.Y(Q[1]), class: 'ce-dy' }), s('text', { x: P.X(Q[0]) + 8, y: P.Y(3) + 5, class: 'ce-lbl b' }, 'y − b')),
      s('g', { 'data-sym': 'c' }, s('line', { x1: P.X(C[0]), y1: P.Y(C[1]), x2: P.X(Q[0]), y2: P.Y(Q[1]), class: 'ce-rope' }), s('text', { x: P.X(3.1), y: P.Y(3.6), 'text-anchor': 'end', class: 'ce-lbl c' }, 'r')),
      s('circle', { cx: P.X(C[0]), cy: P.Y(C[1]), r: 5, class: 'ce-peg' }),
      s('text', { x: P.X(C[0]) - 6, y: P.Y(C[1]) + 20, 'text-anchor': 'end', class: 'ce-lbl' }, '(a, b)'),
      s('circle', { cx: P.X(Q[0]), cy: P.Y(Q[1]), r: 5, class: 'ce-pt' }),
      s('text', { x: P.X(Q[0]) + 8, y: P.Y(Q[1]) - 8, class: 'ce-lbl' }, '(x, y)')
    );
    P.svg.setAttribute('aria-label', '중심 (a, b), 반지름 r인 원과 원 위의 점 (x, y)');
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      P.svg,
      {
        a: '<b class="a">(x − a)²</b>: 중심에서 원 위의 점까지 <b>가로</b>로 떨어진 거리의 제곱. 중심의 x좌표가 a야.',
        b: '<b class="b">(y − b)²</b>: 중심에서 원 위의 점까지 <b>세로</b>로 떨어진 거리의 제곱. 중심의 y좌표가 b야.',
        c: '<b class="c">r²</b>: 반지름(줄 길이)의 제곱. 원 위의 <b>모든</b> 점은 중심까지 거리가 r이라서 이 식을 만족해.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 0
          ? '궁금증 단계에서 “딱 닿는다”고 예측했지? 정답이야! 3² + 4² = 25 = 5². 간식은 원 x² + y² = 25 바로 위에 있어.'
          : '궁금증 단계의 간식 문제: 3² + 4² = 9 + 16 = 25 = 5². 간식은 원 x² + y² = 25 바로 위라서, 감자는 줄이 팽팽해질 때 딱 닿아.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, P.svg)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '점 (x, y)가 ', h('b', null, '중심 (a, b)'), '에서 ', h('b', { class: 'c' }, '거리 r'), '만큼 떨어져 있으면, ', h('b', { class: 'a' }, '가로 거리의 제곱'), '과 ', h('b', { class: 'b' }, '세로 거리의 제곱'), '을 더한 값이 ', h('b', { class: 'c' }, '반지름의 제곱'), '이다. 그런 점을 모두 모은 것이 원.'),
      h('h3', null, '두 점 사이의 거리에서 나왔어'),
      h(
        'ol',
        { class: 'derive' },
        h('li', { class: 'now' }, '원 위의 점 = 중심에서 거리가 r인 점'),
        h('li', { class: 'now' }, '거리 공식(L7-05): ', h('span', { class: 'formula inline', html: '√((<i>x</i> − <i>a</i>)<sup>2</sup> + (<i>y</i> − <i>b</i>)<sup>2</sup>) = <i>r</i>' })),
        h('li', { class: 'now' }, '양변을 제곱하면 ', h('span', { class: 'formula inline', html: '(<i>x</i> − <i>a</i>)<sup>2</sup> + (<i>y</i> − <i>b</i>)<sup>2</sup> = <i>r</i><sup>2</sup>' }), h('span', { class: 'why' }, '루트가 사라져서 깔끔해져'))
      ),
      h('h3', null, '같은 공식, 다른 쓰임'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '중심이 원점이면: <span class="formula inline"><i>x</i><sup>2</sup> + <i>y</i><sup>2</sup> = <i>r</i><sup>2</sup></span>' }),
        h('li', { html: '점이 원 안: <span class="formula inline">(<i>x</i> − <i>a</i>)<sup>2</sup> + (<i>y</i> − <i>b</i>)<sup>2</sup> &lt; <i>r</i><sup>2</sup></span>, 밖이면 &gt;' }),
        h('li', { html: '식에서 거꾸로 읽기: <span class="formula inline">(<i>x</i> + 1)<sup>2</sup> + (<i>y</i> − 2)<sup>2</sup> = 9</span> → 중심 (−1, 2), 반지름 3. 괄호 안 부호가 반대인 것 조심!' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 직선과 원이 몇 번 만나는지(판별식 L7-03), 원의 접선(반지름과 수직, L7-06), 그리고 단위원 위의 sin·cos(Lv8).')
    );
    pick(null);
  }

  M.concepts['L7-07'] = {
    prereq: ['L7-05', 'L6-05'],
    steps: {
      hook: { goal: '줄에 묶인 감자 이야기에서 출발해. 닿는지 안 닿는지 식으로 알 수 있을까?', render: hook },
      concrete: { goal: '줄을 팽팽하게 당긴 채 감자를 돌려 봐. 발자국이 모여 무슨 모양이 될까?', render: concrete },
      pictorial: { goal: '중심과 반지름을 바꾸고 점을 옮기며 식과 그림을 연결해. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 공식 등장! 기호 하나하나가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “원의 방정식 (x − a)² + (y − b)² = r²는 어디서 나온 거야?”라고 물어. 원이 무엇인지부터 시작해서 설명해 줘.',
      starter: '원은 중심에서 거리가 똑같은 점들을 모은 거라서…',
      keyIdeas: [
        '원은 한 점(중심)에서 거리가 r로 같은 점들을 모두 모은 것이다',
        '중심 (a, b)에서 점 (x, y)까지의 거리는 가로 x − a, 세로 y − b인 직각삼각형의 빗변이라 피타고라스(거리 공식)로 구한다',
        '거리 = r 을 제곱하면 (x − a)² + (y − b)² = r²이 되고, 이 값이 r²보다 작으면 원 안, 크면 원 밖이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '원 (x − 3)² + (y + 2)² = 49 의 반지름은?', answer: 7, hint: '오른쪽은 r²이야.', why: 'r² = 49 → r = 7' },
      {
        id: 'p2',
        badge: 'calc',
        type: 'choice',
        q: '중심이 (−1, 2)이고 반지름이 4인 원의 방정식은?',
        options: ['(x + 1)² + (y − 2)² = 16', '(x − 1)² + (y + 2)² = 16', '(x + 1)² + (y − 2)² = 4', '(x − 1)² + (y − 2)² = 16'],
        answer: 0,
        why: 'x − (−1) = x + 1, y − 2, 오른쪽은 4² = 16',
      },
      { id: 'p3', badge: 'calc', type: 'num', q: '점 (3, k)가 원 x² + y² = 25 위에 있고 k가 양수일 때, k는?', answer: 4, hint: '9 + k² = 25', why: 'k² = 25 − 9 = 16 → k = 4' },
      { id: 'p4', badge: 'calc', type: 'num', q: '중심이 (2, 1)이고 점 (5, 5)를 지나는 원의 반지름은?', answer: 5, hint: '중심에서 그 점까지 거리', why: '√((5 − 2)² + (5 − 1)²) = √(9 + 16) = 5' },
      {
        id: 'p5',
        badge: 'apply',
        type: 'choice',
        q: '감자가 원점의 말뚝에 5 m 줄로 묶여 있어. 공이 (4, 2)에 있다면?',
        options: ['닿는다 (원 안)', '딱 줄 끝 (원 위)', '못 닿는다 (원 밖)'],
        answer: 0,
        why: '4² + 2² = 20 < 25 이니까 원 안. 줄이 남아!',
      },
      { id: 'p6', badge: 'apply', type: 'num', q: '와이파이 공유기가 (2, 3)에 있어. 내 책상 (8, 11)까지의 거리는 몇 m? (좌표 1칸 = 1 m)', answer: 10, unit: 'm', hint: '가로 6, 세로 8', why: '√(6² + 8²) = √100 = 10. 신호가 10 m까지 간다면 책상은 원 (x − 2)² + (y − 3)² = 100 바로 위, 아슬아슬 경계야.' },
      { id: 'p7', badge: 'apply', type: 'num', q: '스프링클러의 물이 닿는 경계가 (x + 3)² + (y − 4)² = 36 이야. 물이 닿는 잔디의 넓이는? (π = 3.14, 소수 둘째 자리까지)', answer: 113.04, tol: 0.1, unit: 'm²', hint: '반지름부터 구하고 πr²', why: 'r² = 36 → 넓이 = πr² = 3.14 × 36 = 113.04' },
    ],
  };
})();
