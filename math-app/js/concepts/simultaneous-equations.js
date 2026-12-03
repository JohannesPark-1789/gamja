/* Lv5-5 연립방정식: 두 직선의 교점 */
(function () {
  const { h, s } = M;

  const CSS = `
.se-rc { fill: var(--card); stroke: var(--ink); stroke-width: 2; }
.se-rc.slot { fill: none; stroke: var(--hi); stroke-dasharray: 6 5; }
.se-drag { cursor: grab; }
.se-apple { fill: var(--fill-b); stroke: var(--B); stroke-width: 2.5; }
.se-pear { fill: var(--fill-c); stroke: var(--C); stroke-width: 2.5; }
.se-stem { stroke: var(--ink); stroke-width: 2; stroke-linecap: round; }
.se-x { stroke: var(--no); stroke-width: 3; stroke-linecap: round; }
.se-gone { opacity: .35; }
.se-price { font: 700 18px var(--font-ui); text-anchor: end; fill: var(--ink); }
.se-cap { font-size: 13px; fill: var(--muted); }
.se-slotlbl { font-size: 13px; font-weight: 700; fill: var(--hi); text-anchor: middle; }
.se-minus { font: 700 26px var(--font-ui); fill: var(--ink); text-anchor: middle; }
.se-rule { stroke: var(--ink); stroke-width: 2.5; }
.se-res { font: 700 18px var(--font-ui); text-anchor: end; fill: var(--C); }
.se-line { fill: none; stroke-width: 3.5; stroke-linecap: round; }
.se-line.a { stroke: var(--A); } .se-line.b { stroke: var(--B); }
.se-guide { stroke: var(--C); stroke-width: 1.5; stroke-dasharray: 4 5; }
.se-cross { fill: var(--card); stroke: var(--ink); stroke-width: 2; }
.se-elbl { font: italic 600 15px var(--font-math); paint-order: stroke; stroke: var(--card); stroke-width: 5px; stroke-linejoin: round; }
.se-elbl.a { fill: var(--A); } .se-elbl.b { fill: var(--B); } .se-elbl.c { fill: var(--C); }
.se-chk { display: grid; gap: 4px; }
.se-chk .row { display: flex; gap: 8px; align-items: baseline; }
.se-chk .ok { color: var(--ok); font-weight: 700; }
.se-chk .no { color: var(--no); font-weight: 700; }
.se-q[hidden] { display: none; }
.linkfig.plane [data-sym].lit.se-line { stroke-width: 6; }
`;
  if (!document.getElementById('se-style')) document.head.append(h('style', { id: 'se-style', text: CSS }));
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const won = (n) => n.toLocaleString('ko-KR') + '원';

  /** 과일 그림 (중심 x, y) */
  const apple = (x, y) => [s('circle', { cx: x, cy: y + 2, r: 13, class: 'se-apple' }), s('line', { x1: x, y1: y - 11, x2: x + 3, y2: y - 18, class: 'se-stem' })];
  const pear = (x, y) => [s('path', { d: `M${x} ${y - 15} C${x + 7} ${y - 15} ${x + 6} ${y - 4} ${x + 11} ${y + 4} C${x + 15} ${y + 14} ${x + 6} ${y + 17} ${x} ${y + 17} C${x - 6} ${y + 17} ${x - 15} ${y + 14} ${x - 11} ${y + 4} C${x - 6} ${y - 4} ${x - 7} ${y - 15} ${x} ${y - 15} Z`, class: 'se-pear' }), s('line', { x1: x, y1: y - 15, x2: x + 2, y2: y - 21, class: 'se-stem' })];
  const fruit = (kind, x, y) => (kind === 'A' ? apple(x, y) : pear(x, y));
  /** 영수증 한 장 */
  const receipt = (items, price, x, y, opts = {}) => {
    const g = s('g', { transform: `translate(${x},${y})` });
    g.append(s('rect', { x: 0, y: 0, width: 330, height: 58, rx: 8, class: 'se-rc' + (opts.slot ? ' slot' : '') }));
    items.forEach((k, i) => {
      const fx = 30 + i * 38;
      const fg = s('g', { class: opts.gone && opts.gone[i] ? 'se-gone' : '' }, fruit(k, fx, 28));
      g.append(fg);
      if (opts.gone && opts.gone[i]) g.append(s('line', { x1: fx - 14, y1: 44, x2: fx + 14, y2: 12, class: 'se-x' }));
    });
    if (price != null) g.append(s('text', { x: 318, y: 36, class: 'se-price' }, won(price)));
    return g;
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    el.append(
      h('p', { class: 'lead' }, '서현이가 과일 가게에서 받은 영수증 두 장이야. 그런데 과일 하나하나의 가격은 안 적혀 있어!'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '440px' } },
        s(
          'svg',
          { viewBox: '0 0 340 160', class: 'illus', role: 'img', 'aria-label': '영수증 1: 사과 2개와 배 1개 3200원, 영수증 2: 사과 2개와 배 3개 6400원' },
          s('text', { x: 5, y: 14, class: 'se-cap' }, '영수증 ①'),
          receipt(['A', 'A', 'P'], 3200, 5, 20),
          s('text', { x: 5, y: 96, class: 'se-cap' }, '영수증 ②'),
          receipt(['A', 'A', 'P', 'P', 'P'], 6400, 5, 100)
        )
      ),
      h('p', null, '사과도 배도 가격을 모르는 수가 두 개야. 식 하나로는 못 풀 것 같은데… 영수증이 두 장이면 알 수 있을까?')
    );
    M.predict(el, ctx, 'guess', '배 한 개의 가격은?', ['800원', '1,600원', '2,000원', '모르는 수가 두 개라서 알 수 없다']);
  }

  /* ② 만지기: 영수증 빼기 */
  function concrete(el, ctx) {
    const B = ['A', 'A', 'P', 'P', 'P'],
      Aitems = ['A', 'A', 'P'];
    const START = [26, 16],
      SLOT = [26, 192];
    let pos = [...START],
      snapped = false,
      done = false;
    const svg = s('svg', { viewBox: '0 0 360 352', role: 'img', 'aria-label': '영수증 ①을 끌어 영수증 ② 아래에 놓아 빼는 퍼즐' });
    const base = s('g'),
      top = s('g', { class: 'se-drag' }),
      result = s('g');
    svg.append(base, result, top);
    const readout = h('div', { class: 'readout' });
    readout.style.display = 'grid';
    readout.style.gap = '4px';

    function draw() {
      put(
        base,
        s('text', { x: 26, y: 102, class: 'se-cap' }, '영수증 ②'),
        receipt(B, 6400, 26, 108, { gone: snapped ? [1, 1, 1, 0, 0] : null }),
        snapped ? '' : receipt([], null, SLOT[0], SLOT[1], { slot: true }),
        snapped ? '' : s('text', { x: SLOT[0] + 165, y: SLOT[1] + 34, class: 'se-slotlbl' }, '영수증 ①을 여기로 끌어 와서 빼 봐'),
        snapped ? s('text', { x: 12, y: SLOT[1] + 38, class: 'se-minus' }, '−') : ''
      );
      put(top, s('text', { x: 0, y: -6, class: 'se-cap' }, '영수증 ①'), receipt(Aitems, 3200, 0, 0, { gone: snapped ? [1, 1, 1] : null }));
      top.setAttribute('transform', `translate(${pos[0]},${pos[1]})`);
      put(
        result,
        snapped
          ? [
              s('line', { x1: 8, x2: 356, y1: 264, y2: 264, class: 'se-rule' }),
              pear(26 + 30 + 2 * 38, 300),
              pear(26 + 30 + 3 * 38, 300),
              s('text', { x: 344, y: 308, class: 'se-res' }, '= 3,200원'),
              s('text', { x: 26, y: 342, class: 'se-cap' }, '같은 것끼리 지우면 배 2개만 남아'),
            ]
          : []
      );
      readout.innerHTML = snapped
        ? '<span class="eqline">(사과 2 + 배 3) − (사과 2 + 배 1) = 6,400 − 3,200</span><span class="eqline"><b class="c">배 2개 = 3,200원</b> → 배 1개 = <b class="c">1,600원</b></span><span class="muted small">사과는 양쪽에 똑같이 2개라서 빼면 사라졌어. 모르는 수가 하나만 남았지!</span>'
        : '<span>영수증 두 장의 <b>차이</b>는 뭘까? 영수증 ①을 끌어서 ② 아래 점선 칸에 놓아 봐.</span>';
      requestAnimationFrame(() => M.fitFormulas(readout));
    }

    let off = [0, 0];
    M.draggable(top, svg, {
      onStart: (p) => (off = [p.x - pos[0], p.y - pos[1]]),
      onMove: (p) => {
        if (snapped) return;
        pos = [M.clamp(p.x - off[0], 0, 30), M.clamp(p.y - off[1], 6, 284)];
        draw();
      },
      onEnd: async () => {
        if (snapped) return;
        const near = Math.abs(pos[1] - SLOT[1]) < 45;
        const from = [...pos],
          to = near ? SLOT : START;
        await M.tween(250, (k) => {
          pos = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
          draw();
        });
        if (near) {
          snapped = true;
          draw();
          if (!done) {
            done = true;
            q.hidden = false;
            M.toast('영수증 빼기 성공!');
          }
        }
      },
    });

    const resetBtn = h(
      'button',
      {
        class: 'btn',
        type: 'button',
        onclick: () => {
          snapped = false;
          pos = [...START];
          draw();
        },
      },
      '처음으로'
    );

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint se-q', hidden: true },
      h('p', null, h('strong', null, '생각해 보기 '), '배가 1,600원인 걸 알았어. 그럼 사과 한 개는? (영수증 ①: 사과 2 + 배 1 = 3,200원)'),
      h(
        'div',
        { class: 'options' },
        ['800원', '1,600원', '1,000원'].map((o, i) =>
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
                    ? '맞아! 사과 2개 + 1,600 = 3,200이니까 사과 2개 = 1,600, 사과 1개 = 800원. 아는 값을 다시 넣어서(대입) 나머지도 찾았어.'
                    : '영수증 ①에 배 값 1,600원을 넣어 봐. 사과 2개는 3,200 − 1,600 = ?';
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
      h('p', { class: 'lead' }, '두 영수증을 나란히 놓고 빼면 어떻게 될까? 영수증 ①을 손가락으로 끌어서 영수증 ② 아래에 놓아 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, resetBtn)),
      q
    );
    draw();
  }

  /* ③ 보기: 두 직선과 교점 */
  function pictorial(el, ctx) {
    let m = 1,
      k = -1,
      P = [0, 0];
    let missionDone = !!ctx.rec.badges.draw;
    const pl = M.plane({ xmin: -1, xmax: 7, ymin: -2, ymax: 7, width: 360, labelEvery: 1 });
    const { X, Y } = pl;
    const lines = s('g'),
      marks = s('g');
    const hP = s('circle', { r: 16, class: 'handle vertex' });
    pl.svg.append(lines, marks, hP);
    const chk = h('div', { class: 'readout se-chk' });
    const info = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const fmtLine = () => {
      const mm = m === 0 ? '' : m === 1 ? '<i>x</i>' : m === -1 ? '−<i>x</i>' : `${M.fmt(m)}<i>x</i>`;
      const kk = k === 0 ? '' : `${m === 0 ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + '}${Math.abs(k)}`;
      return `<i>y</i> = ${mm || kk ? mm + kk : '0'}`;
    };
    const f2 = (x) => m * x + k;
    const inter = () => (m === -1 ? null : [(5 - k) / (m + 1), 5 - (5 - k) / (m + 1)]);

    function draw() {
      put(
        lines,
        s('path', { d: pl.fnPath((x) => 5 - x, 0.5), class: 'se-line a' }),
        s('path', { d: pl.fnPath(f2, 0.05), class: 'se-line b' }),
        s('text', { x: X(5.6), y: Y(-0.6) + 5, class: 'se-elbl a' }, 'x + y = 5')
      );
      const I = inter();
      const kids = [];
      if (I && I[0] >= -1 && I[0] <= 7 && I[1] >= -2 && I[1] <= 7) kids.push(s('circle', { cx: X(I[0]), cy: Y(I[1]), r: 6, class: 'se-cross' }));
      kids.push(s('line', { x1: X(P[0]), x2: X(P[0]), y1: Y(P[1]), y2: Y(0), class: 'se-guide' }), s('line', { x1: X(0), x2: X(P[0]), y1: Y(P[1]), y2: Y(P[1]), class: 'se-guide' }));
      kids.push(s('text', { x: M.clamp(X(P[0]) + 18, 0, 290), y: M.clamp(Y(P[1]) - 16, 16, 400), class: 'se-elbl c' }, `(${M.fmt(P[0])}, ${M.fmt(P[1])})`));
      put(marks, kids);
      M.attr(hP, { cx: X(P[0]), cy: Y(P[1]) });

      const s1 = P[0] + P[1],
        s2 = f2(P[0]);
      const ok1 = Math.abs(s1 - 5) < 1e-9,
        ok2 = Math.abs(s2 - P[1]) < 1e-9;
      chk.innerHTML =
        `<div class="row"><span class="eqline">① <b class="a">x + y</b> = ${M.fmt(P[0])} + ${M.fmt(P[1])} = ${M.fmt(s1)}</span><span class="${ok1 ? 'ok' : 'no'}">${ok1 ? '✓ 5와 같아' : '✗ 5가 아냐'}</span></div>` +
        `<div class="row"><span class="eqline">② <b class="b">${fmtLine()}</b> 에 x = ${M.fmt(P[0])} → ${M.fmt(s2)}</span><span class="${ok2 ? 'ok' : 'no'}">${ok2 ? '✓ y와 같아' : '✗'}</span></div>` +
        `<div>${ok1 && ok2 ? '<b class="c">두 식을 동시에 만족! 이 점이 연립방정식의 해야.</b>' : ok1 ? '파란 직선 위에만 있어.' : ok2 ? '주황 직선 위에만 있어.' : '어느 직선 위에도 없어.'}</div>`;
      if (m === -1) info.innerHTML = k === 5 ? '<b>두 직선이 완전히 겹쳤어!</b> 모든 점이 교점 → 해가 <b>무수히 많다</b>.' : '<b>두 직선이 평행해.</b> 아무리 늘려도 안 만나 → 해가 <b>없다</b>. 기울기가 같으면 이렇게 돼.';
      else info.innerHTML = `주황 직선: <span class="formula inline">${fmtLine()}</span> · 두 직선이 만나는 점: <b class="c">(${M.fmt(I[0])}, ${M.fmt(I[1])})</b>`;
      M.keepMath(info);

      if (!missionDone && Math.abs(m + k - 4) < 1e-9 && m !== -1 && P[0] === 1 && P[1] === 4) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 해가 (1, 4)인 연립방정식을 만들었어. 주황 직선이 (1, 4)를 지나게 하는 방법은 여러 가지야. 기울기 m을 −1로 하면 어떻게 될까?'
        : '<b>미션</b> 해가 <b>x = 1, y = 4</b>인 연립방정식을 만들어 봐. 슬라이더로 주황 직선이 (1, 4)를 지나게 하고, 초록 점을 교점에 올려!';
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    M.draggable(hP, pl.svg, {
      onMove: (p) => {
        let x = (p.x / pl.unit) + pl.xmin,
          y = pl.ymax - p.y / pl.unit;
        const I = inter();
        if (I && Math.hypot(x - I[0], y - I[1]) < 0.35) [x, y] = I.map((v) => M.round(v, 2));
        else [x, y] = [Math.round(x * 2) / 2, Math.round(y * 2) / 2];
        P = [M.clamp(x, -1, 7), M.clamp(y, -2, 7)];
        draw();
      },
    });
    const sm = M.slider({ id: 'se-m', sym: 'm', label: '기울기', min: -3, max: 3, step: 0.5, value: m, color: '--B', onInput: (v) => ((m = v), draw()) });
    const sk = M.slider({ id: 'se-k', sym: 'k', label: 'y절편', min: -4, max: 6, step: 1, value: k, color: '--B', onInput: (v) => ((k = v), draw()) });

    el.append(
      h('p', { class: 'lead' }, '일차방정식 하나는 좌표평면에서 직선 하나야. 그 직선 위의 점이 전부 그 식의 해. 그럼 두 식을 “동시에” 만족하는 점은 어디일까? 초록 점을 끌어 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, pl.svg), h('div', { class: 'controls' }, mission, sm, sk, chk, info))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="a"><i>x</i> + <i>y</i> = 5</span>, <span data-sym="b"><i>y</i> = <i>x</i> − 1</span> ⇒ <span data-sym="c">(3, 2)</span>',
    });
    const pl = M.plane({ xmin: -1, xmax: 6, ymin: -2, ymax: 6, width: 300, labelEvery: 1, cls: 'linkfig' });
    const { X, Y } = pl;
    pl.svg.append(
      s('path', { d: pl.fnPath((x) => 5 - x, 0.5), class: 'se-line a', 'data-sym': 'a' }),
      s('path', { d: pl.fnPath((x) => x - 1, 0.5), class: 'se-line b', 'data-sym': 'b' }),
      s('line', { x1: X(3), x2: X(3), y1: Y(2), y2: Y(0), class: 'se-guide', 'data-sym': 'c' }),
      s('line', { x1: X(0), x2: X(3), y1: Y(2), y2: Y(2), class: 'se-guide', 'data-sym': 'c' }),
      s('circle', { cx: X(3), cy: Y(2), r: 7, class: 'handle vertex', 'data-sym': 'c' }),
      s('text', { x: X(3) + 12, y: Y(2) + 22, class: 'se-elbl c', 'data-sym': 'c' }, '(3, 2)'),
      s('text', { x: X(0.2), y: Y(5.3), class: 'se-elbl a', 'data-sym': 'a' }, 'x + y = 5'),
      s('text', { x: X(4.3), y: Y(4.6), class: 'se-elbl b', 'data-sym': 'b' }, 'y = x − 1')
    );
    const note = h('p', { class: 'sym-note' }, '식의 각 부분을 눌러 봐. 그래프의 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      pl.svg,
      {
        a: '<b class="a">x + y = 5</b>: 이 식을 만족하는 (x, y)는 (0, 5), (1, 4), (2, 3)… 끝없이 많아. 모두 모으면 파란 직선.',
        b: '<b class="b">y = x − 1</b>: 이 식의 해를 모두 모으면 주황 직선.',
        c: '<b class="c">(3, 2)</b>: 두 직선 위에 <b>동시에</b> 있는 단 하나의 점 = 연립방정식의 해.',
      },
      note
    );
    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “1,600원”을 골랐지? 정답! 영수증 ② − ①을 하면 사과가 사라지고 배 2개 = 3,200원 → 배 1개 = 1,600원.'
          : '궁금증 단계 답: 배 1개 = 1,600원. 모르는 수가 두 개라도 식(영수증)이 두 개면 풀 수 있어. 두 식을 빼서 모르는 수 하나를 없애는 게 비법!';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, pl.svg)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '두 식을 ', h('b', null, '동시에'), ' 만족하는 (x, y)는 ', h('b', { class: 'a' }, '두 직선'), '이 만나는 ', h('b', { class: 'c' }, '교점'), '이다.'),
      h('h3', null, '푸는 두 가지 방법'),
      h(
        'ol',
        { class: 'eq-steps' },
        h('li', { class: 'now', html: '<b>가감법 (영수증 빼기)</b>: 두 식을 더하거나 빼서 문자 하나를 없애.<span class="why">x + y = 5 와 x − y = 1 을 더하면 → 2x = 6 → x = 3</span>' }),
        h('li', { class: 'now', html: '<b>대입법 (값 넣기)</b>: 한 식을 다른 식에 그대로 넣어.<span class="why">x + (x − 1) = 5 → 2x = 6 → x = 3, y = 3 − 1 = 2</span>' })
      ),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '기울기가 다르면 교점 1개 → 해 <b>1쌍</b>' }),
        h('li', { html: '기울기가 같고 y절편이 다르면 평행 → 해가 <b>없다</b>' }),
        h('li', { html: '두 직선이 완전히 겹치면 → 해가 <b>무수히 많다</b>' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 직선의 기울기와 y절편을 제대로 다루는 일차함수 y = ax + b (Lv5), 직선과 포물선의 교점 (Lv7)')
    );
    pick(null);
  }

  M.concepts['L5-05'] = {
    prereq: ['L4-05', 'L4-06'],
    steps: {
      hook: { goal: '모르는 가격이 두 개! 영수증 두 장으로 알아낼 수 있을까?', render: hook },
      concrete: { goal: '영수증을 직접 겹쳐 빼면서, 모르는 수 하나가 사라지는 걸 손으로 확인해.', render: concrete },
      pictorial: { goal: '두 직선을 움직이며 해가 교점이라는 걸 봐. 평행이면 어떻게 될까? 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '식 하나는 직선 하나, 해는 교점. 식과 그래프를 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “모르는 수가 두 개면 답이 여러 개라서 못 구하잖아?”라고 해. 식이 두 개면 왜 답이 하나로 정해지는지, 어떻게 구하는지 설명해 줘.',
      starter: '식 하나만 있으면 해가 직선 위에 끝없이 많은데…',
      keyIdeas: [
        '미지수가 두 개인 일차방정식 하나의 해는 무수히 많고, 그 점들을 모으면 직선이 된다',
        '연립방정식의 해는 두 식을 동시에 만족하는 점, 즉 두 직선의 교점이라서 보통 하나로 정해진다',
        '두 식을 빼거나(가감법) 한 식을 다른 식에 넣어(대입법) 문자 하나를 없애면 일차방정식이 되어 풀 수 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '연립방정식 <i>x</i> + <i>y</i> = 10, <i>x</i> − <i>y</i> = 4의 해에서 <i>x</i>의 값은?', answer: 7, hint: '두 식을 더하면 y가 사라져.', why: '더하면 2x = 14 → x = 7 (y = 3)' },
      { id: 'p2', badge: 'calc', type: 'num', q: '연립방정식 2<i>x</i> + <i>y</i> = 7, <i>x</i> + <i>y</i> = 4의 해에서 <i>y</i>의 값은?', answer: 1, hint: '첫 식에서 둘째 식을 빼면 y가 사라져.', why: '빼면 x = 3, 그러면 3 + y = 4 → y = 1' },
      { id: 'p3', badge: 'calc', type: 'num', q: '연립방정식 <i>y</i> = 2<i>x</i>, <i>x</i> + <i>y</i> = 9의 해에서 <i>x</i>의 값은?', answer: 3, hint: '둘째 식의 y 자리에 2x를 넣어 봐.', why: 'x + 2x = 9 → 3x = 9 → x = 3 (y = 6)' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '<i>y</i> = 2<i>x</i> + 1과 <i>y</i> = 2<i>x</i> − 3을 연립하면 해는?', options: ['(1, 3)', '해가 없다', '해가 무수히 많다', '(0, 1)'], answer: 1, why: '기울기가 2로 같고 y절편이 달라서 두 직선이 평행 → 만나지 않으니 해가 없어.' },
      { id: 'p5', badge: 'apply', type: 'num', q: '사과 2개와 배 1개는 3,200원, 사과 2개와 배 3개는 6,400원이야. 사과 한 개는 몇 원일까?', answer: 800, unit: '원', hint: '먼저 두 영수증을 빼서 배 값을 구해.', why: '배 2개 = 3,200 → 배 1,600원. 사과 2개 = 3,200 − 1,600 = 1,600 → 사과 800원' },
      { id: 'p6', badge: 'apply', type: 'num', q: '감자 친구들 놀이터에 닭과 강아지가 모두 10마리, 다리는 모두 28개야. 강아지는 몇 마리일까?', answer: 4, unit: '마리', hint: '닭 c, 강아지 d라 하면 c + d = 10, 2c + 4d = 28', why: '첫 식 × 2를 빼면 2d = 8 → d = 4마리 (닭 6마리: 12 + 16 = 28)' },
      { id: 'p7', badge: 'apply', type: 'num', q: '떡볶이 2인분과 김밥 1줄은 9,000원, 떡볶이 1인분과 김밥 2줄은 7,500원이야. 김밥 한 줄은 몇 원일까?', answer: 2000, unit: '원', hint: '둘째 식을 2배 해서 첫 식을 빼 봐.', why: '2t + 4k = 15,000에서 2t + k = 9,000을 빼면 3k = 6,000 → k = 2,000원 (떡볶이 3,500원)' },
    ],
  };
})();
