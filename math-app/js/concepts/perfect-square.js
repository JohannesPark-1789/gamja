/* Lv5-2 완전제곱식 (a + b)² = a² + 2ab + b² */
(function () {
  const { h, s } = M;

  const CSS = `
.ps-pc { stroke-width: 2; }
.ps-pc.a { fill: var(--fill-a); stroke: var(--A); }
.ps-pc.b { fill: var(--fill-b); stroke: var(--B); }
.ps-pc.c { fill: var(--fill-c); stroke: var(--C); }
.ps-drag { cursor: grab; }
.ps-drag.placed rect { stroke-width: 3; }
.ps-slot { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-dasharray: 5 5; }
.ps-slot.hole { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2.5; }
.ps-out { fill: none; stroke: var(--ink); stroke-width: 2.5; }
.ps-tray { fill: none; stroke: var(--line); stroke-width: 1.5; stroke-dasharray: 6 6; }
.ps-cap { font-size: 13px; fill: var(--muted); }
.ps-hole { font-size: 13px; font-weight: 700; fill: var(--hi); }
.ps-t { font: italic 600 20px var(--font-math); text-anchor: middle; pointer-events: none; }
.ps-t.sm { font-size: 15px; }
.ps-t.a { fill: var(--A); } .ps-t.b { fill: var(--B); } .ps-t.c { fill: var(--C); } .ps-t.k { fill: var(--ink); }
.ps-side { font: italic 600 17px var(--font-math); text-anchor: middle; }
.ps-side.a { fill: var(--A); } .ps-side.b { fill: var(--B); }
.ps-cut { stroke: var(--no); stroke-width: 2; stroke-dasharray: 6 4; }
.ps-garden { fill: var(--fill-c); stroke: var(--C); stroke-width: 2; }
.ps-grow { fill: none; stroke: var(--ink); stroke-width: 2; stroke-dasharray: 7 5; }
.ps-dog { fill: var(--sun); }
.ps-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.ps-two figure { margin: 0; display: grid; gap: 6px; }
.ps-two figcaption { font-size: 14px; color: var(--muted); text-align: center; }
.formula [data-sym="sq"] { color: var(--ink); }
.linkfig .ps-pc[data-sym].lit { stroke-width: 4; }
.ps-q[hidden] { display: none; }
`;
  if (!document.getElementById('ps-style')) document.head.append(h('style', { id: 'ps-style', text: CSS }));
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const T = (x, y, txt, cls, extra) => s('text', Object.assign({ x, y, class: 'ps-t ' + cls }, extra || {}), txt);
  const sq = (txt) => [txt, s('tspan', { dy: -8, 'font-size': '0.7em' }, '2')];

  /* ① 궁금증 */
  function hook(el, ctx) {
    const u = 28,
      ox = 110,
      oy = 20;
    el.append(
      h('p', { class: 'lead' }, '한 변이 3 m인 정사각형 텃밭이 있어. 감자가 뛰어놀 자리가 필요해서 가로와 세로를 모두 2 m씩 늘리기로 했어.'),
      h(
        'figure',
        { class: 'fig' },
        s(
          'svg',
          { viewBox: '0 0 360 192', class: 'illus', role: 'img', 'aria-label': '한 변 3 m 텃밭을 한 변 5 m로 늘린 그림' },
          s('rect', { x: ox, y: oy, width: 5 * u, height: 5 * u, class: 'ps-grow' }),
          s('rect', { x: ox, y: oy, width: 3 * u, height: 3 * u, class: 'ps-garden' }),
          s('text', { x: ox + 1.5 * u, y: oy + 1.5 * u + 6, class: 'ps-t c' }, '3 × 3'),
          s('text', { x: ox + 1.5 * u, y: oy + 5 * u + 22, class: 'ps-side a' }, '3 m'),
          s('text', { x: ox + 4 * u, y: oy + 5 * u + 22, class: 'ps-side b' }, '+2 m'),
          s('text', { x: ox + 5 * u + 30, y: oy + 1.5 * u + 6, class: 'ps-side a' }, '3 m'),
          s('text', { x: ox + 5 * u + 30, y: oy + 4 * u + 6, class: 'ps-side b' }, '+2 m'),
          s('circle', { cx: ox + 4 * u, cy: oy + 4 * u, r: 9, class: 'ps-dog' }),
          s('text', { x: 50, y: 60, class: 'ps-cap', 'text-anchor': 'middle' }, '지금 9 m²'),
          s('text', { x: 50, y: 80, class: 'ps-cap', 'text-anchor': 'middle' }, '늘리면?')
        )
      ),
      h('p', null, '새 텃밭은 한 변이 (3 + 2) m인 정사각형이야. 친구는 “3²에 2²를 더하면 되지!”라고 하는데… 정말 그럴까?')
    );
    M.predict(el, ctx, 'guess', '새 텃밭의 넓이는?', ['3² + 2² = 13 m²', '25 m²', '3 × 2 + 2 = 8 m²', '9 × 2 = 18 m²']);
  }

  /* ② 만지기: 조각 4개로 큰 정사각형 채우기 */
  function concrete(el, ctx) {
    const u = 40,
      a = 3,
      b = 2;
    const OX = 90,
      OY = 30;
    const A = a * u,
      Bw = b * u;
    const P = [
      { k: 'a2', w: A, h: A, cls: 'a', label: 'a²', home: [10, 274], slot: [OX, OY] },
      { k: 'abV', w: Bw, h: A, cls: 'c', label: 'ab', home: [142, 274], slot: [OX + A, OY] },
      { k: 'abH', w: A, h: Bw, cls: 'c', label: 'ab', home: [234, 274], slot: [OX, OY + A] },
      { k: 'b2', w: Bw, h: Bw, cls: 'b', label: 'b²', home: [254, 366], slot: [OX + A, OY + A] },
    ];
    P.forEach((p) => ((p.pos = [...p.home]), (p.placed = false)));
    const svg = s('svg', { viewBox: '0 0 380 456', role: 'img', 'aria-label': '한 변 a+b인 빈 정사각형과 조각 4개' });
    const slots = s('g'),
      pieces = s('g'),
      over = s('g');
    svg.append(
      s('rect', { x: 4, y: 262, width: 372, height: 190, rx: 12, class: 'ps-tray' }),
      s('text', { x: 14, y: 254, class: 'ps-cap' }, '조각 상자 (끌어서 위 정사각형에 넣어 봐)'),
      slots,
      pieces,
      over
    );
    // 바깥 변 라벨
    svg.append(
      s('text', { x: OX + A / 2, y: OY - 8, class: 'ps-side a' }, 'a = 3'),
      s('text', { x: OX + A + Bw / 2, y: OY - 8, class: 'ps-side b' }, 'b = 2'),
      s('text', { x: OX - 30, y: OY + A / 2 + 6, class: 'ps-side a' }, 'a'),
      s('text', { x: OX - 30, y: OY + A + Bw / 2 + 6, class: 'ps-side b' }, 'b')
    );
    const readout = h('div', { class: 'readout' });
    let done = false;

    const nodes = P.map((p) => {
      const g = s('g', { class: 'ps-drag' });
      g.append(
        s('rect', { x: 0, y: 0, width: p.w, height: p.h, rx: 4, class: 'ps-pc ' + p.cls }),
        T(p.w / 2, p.h / 2 + 7, p.label === 'a²' ? sq('a') : p.label === 'b²' ? sq('b') : 'ab', p.cls),
        s('text', { x: p.w / 2, y: p.h / 2 + 26, class: 'ps-cap', 'text-anchor': 'middle' }, `${(p.w / u) * (p.h / u)}칸`)
      );
      let off = [0, 0];
      // 맨 위로 올리기는 포인터 캡처 전에 (캡처 뒤에 옮기면 드래그가 끊김)
      g.addEventListener('pointerdown', () => pieces.lastChild !== g && pieces.append(g));
      M.draggable(g, svg, {
        onStart: (pt) => {
          off = [pt.x - p.pos[0], pt.y - p.pos[1]];
        },
        onMove: (pt) => {
          p.pos = [M.clamp(pt.x - off[0], 0, 380 - p.w), M.clamp(pt.y - off[1], 0, 456 - p.h)];
          p.placed = false;
          place();
        },
        onEnd: () => {
          // 가장 가까운 맞는 빈칸에 쏙
          const cands = P.filter((q) => q.w === p.w && q.h === p.h).map((q) => q.slot);
          const near = cands.find((sl) => Math.hypot(sl[0] - p.pos[0], sl[1] - p.pos[1]) < 40 && !P.some((o) => o !== p && o.placed && o.pos[0] === sl[0] && o.pos[1] === sl[1]));
          if (near) {
            p.pos = [...near];
            p.placed = true;
          }
          place();
          update();
        },
      });
      pieces.append(g);
      return g;
    });

    function place() {
      P.forEach((p, i) => {
        nodes[i].setAttribute('transform', `translate(${p.pos[0]},${p.pos[1]})`);
        nodes[i].classList.toggle('placed', p.placed);
      });
    }
    function update() {
      const has = (k) => P.find((p) => p.k === k).placed;
      const sqOnly = has('a2') && has('b2') && !(has('abV') && has('abH'));
      put(
        slots,
        P.map((p) => s('rect', { x: p.slot[0], y: p.slot[1], width: p.w, height: p.h, class: 'ps-slot' + (sqOnly && !p.placed ? ' hole' : '') })),
        s('rect', { x: OX, y: OY, width: A + Bw, height: A + Bw, class: 'ps-out' })
      );
      put(over, sqOnly ? P.filter((p) => !p.placed).map((p) => s('text', { x: p.slot[0] + p.w / 2, y: p.slot[1] + p.h / 2 + 5, 'text-anchor': 'middle', class: 'ps-hole' }, '빈칸!')) : []);
      const placed = P.filter((p) => p.placed);
      const area = placed.reduce((t, p) => t + (p.w / u) * (p.h / u), 0);
      const parts = placed.map((p) => `<b class="${p.cls}">${(p.w / u) * (p.h / u)}</b>`).join(' + ') || '0';
      let msg = `<span class="eqline">채운 넓이: ${parts} = <b>${area}</b> / 큰 정사각형 (3 + 2)<sup>2</sup> = <b>25</b></span>`;
      if (placed.length === 4) msg += '<span>꽉 찼어! 25 = <b class="a">9</b> + <b class="c">6</b> + <b class="c">6</b> + <b class="b">4</b>. 같은 ab 조각이 <b>두 개</b>라서 2ab야.</span>';
      else if (sqOnly) msg += '<span>a²와 b²만 넣으면 <b>13</b>. 아직 빈칸 두 개(6칸씩)가 남았어. “3² + 2²”가 틀린 이유가 바로 이 빈칸이야!</span>';
      else msg += '<span class="muted small">먼저 파란 a²와 주황 b²만 넣어 보고, 빈칸을 확인해 봐.</span>';
      readout.innerHTML = msg;
      requestAnimationFrame(() => M.fitFormulas(readout));
      if (placed.length === 4 && !done) {
        done = true;
        q.hidden = false;
        M.toast('정사각형 완성!');
      }
    }
    readout.style.display = 'grid';
    readout.style.gap = '4px';

    const reset = h(
      'button',
      {
        class: 'btn',
        type: 'button',
        onclick: () => {
          P.forEach((p) => ((p.pos = [...p.home]), (p.placed = false)));
          place();
          update();
        },
      },
      '조각 다시 꺼내기'
    );

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint ps-q', hidden: true },
      h('p', { html: '<strong>생각해 보기</strong> (<i>a</i> + <i>b</i>)<sup>2</sup>은 <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup>보다 얼마나 더 클까?' }),
      h(
        'div',
        { class: 'options' },
        ['ab만큼', '2ab만큼', '똑같다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.innerHTML =
                  i === 1
                    ? '맞아! 초록 직사각형(가로 a, 세로 b)이 <b>두 개</b> 들어가니까 2ab만큼 더 커. 그래서 (a + b)² = a² + 2ab + b².'
                    : '정사각형을 다시 봐. 초록 조각이 몇 개였지? 하나의 넓이는 a × b야.';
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
      h('p', { class: 'lead' }, '한 변이 a + b인 빈 정사각형이 있어. 아래 조각 상자의 조각을 끌어서 빈틈없이 채워 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, reset)),
      q
    );
    place();
    update();
  }

  /* ③ 보기: 슬라이더로 a, b 바꾸기 + 막대 + (a − b)² 자르기 */
  function pictorial(el, ctx) {
    let a = 3,
      b = 2;
    let missionDone = !!ctx.rec.badges.draw;
    const u = 18,
      O = 34;
    const svg = s('svg', { viewBox: `0 0 ${O + 12 * u + 10} ${O + 12 * u + 10}`, role: 'img', 'aria-label': '한 변 a+b인 정사각형을 네 조각으로 나눈 그림' });
    const svg2 = s('svg', { viewBox: `0 0 ${O + 6 * u + 70} ${O + 6 * u + 10}`, role: 'img', 'aria-label': '한 변 a인 정사각형에서 b만큼 잘라낸 그림' });
    const eq = h('div', { class: 'readout' });
    const meter = h('div', { class: 'meter' });
    const mission = h('div', { class: 'mission' });
    const cutNote = h('p', { class: 'muted small' });
    eq.style.display = 'grid';
    eq.style.gap = '4px';

    function draw() {
      const A = a * u,
        B = b * u;
      const lab = (x, y, w, hh, txt, cls, val) =>
        w >= 30 && hh >= 30 ? [T(x + w / 2, y + hh / 2 + (hh >= 50 ? 0 : 6), txt, cls), hh >= 50 ? s('text', { x: x + w / 2, y: y + hh / 2 + 20, class: 'ps-cap', 'text-anchor': 'middle' }, val) : ''] : '';
      put(
        svg,
        s('rect', { x: O, y: O, width: A, height: A, class: 'ps-pc a' }),
        s('rect', { x: O + A, y: O, width: B, height: A, class: 'ps-pc c' }),
        s('rect', { x: O, y: O + A, width: A, height: B, class: 'ps-pc c' }),
        s('rect', { x: O + A, y: O + A, width: B, height: B, class: 'ps-pc b' }),
        lab(O, O, A, A, sq('a'), 'a', `${a * a}`),
        lab(O + A, O, B, A, 'ab', 'c', `${a * b}`),
        lab(O, O + A, A, B, 'ab', 'c', `${a * b}`),
        lab(O + A, O + A, B, B, sq('b'), 'b', `${b * b}`),
        s('text', { x: O + A / 2, y: O - 10, class: 'ps-side a' }, `a = ${a}`),
        s('text', { x: O + A + B / 2, y: O - 10, class: 'ps-side b' }, `${b}`),
        s('text', { x: O - 14, y: O + A / 2 + 6, class: 'ps-side a' }, `${a}`),
        s('text', { x: O - 14, y: O + A + B / 2 + 6, class: 'ps-side b' }, `${b}`)
      );
      const S = a + b;
      eq.innerHTML =
        `<span class="eqline">(<b class="a">${a}</b> + <b class="b">${b}</b>)<sup>2</sup> = ${S}<sup>2</sup> = <b>${S * S}</b></span>` +
        `<span class="eqline"><b class="a">${a * a}</b> + <b class="c">${a * b}</b> + <b class="c">${a * b}</b> + <b class="b">${b * b}</b> = <b>${S * S}</b></span>`;
      const max = S * S;
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', { html: '(<b>a</b>+<b>b</b>)²' }), h('div', { class: 'bar' }, h('i', { class: 'seg a', style: { width: ((a * a) / max) * 100 + '%' } }), h('i', { class: 'seg c', style: { width: ((2 * a * b) / max) * 100 + '%' } }), h('i', { class: 'seg b', style: { width: ((b * b) / max) * 100 + '%' } })), h('output', null, S * S)),
        h('div', { class: 'bar-row' }, h('span', { html: '<b class="a">a</b>² + <b class="b">b</b>²' }), h('div', { class: 'bar' }, h('i', { class: 'seg a', style: { width: ((a * a) / max) * 100 + '%' } }), h('i', { class: 'seg b', style: { width: ((b * b) / max) * 100 + '%' } })), h('output', null, a * a + b * b)),
        h('p', { class: 'muted small', html: `모자란 만큼 = 초록 두 조각 = 2 × ${a} × ${b} = <b class="c">${2 * a * b}</b>` })
      );

      // (a − b)²: 한 변 a(큰 수)에서 b(작은 수)만큼 잘라내기
      const big = Math.max(a, b),
        small = Math.min(a, b);
      const G = big * u,
        Sm = small * u,
        R = G - Sm;
      put(
        svg2,
        s('rect', { x: O, y: O, width: G, height: G, class: 'ps-pc', style: 'fill:var(--paper);stroke:var(--ink)' }),
        R > 0 ? s('rect', { x: O, y: O, width: R, height: R, class: 'ps-pc a' }) : '',
        R > 0 ? s('rect', { x: O + R, y: O, width: Sm, height: R, class: 'ps-pc c' }) : '',
        R > 0 ? s('rect', { x: O, y: O + R, width: R, height: Sm, class: 'ps-pc c' }) : '',
        s('rect', { x: O + R, y: O + R, width: Sm, height: Sm, class: 'ps-pc b' }),
        s('rect', { x: O + R, y: O, width: Sm, height: G, class: 'ps-pc', style: 'fill:none;stroke:var(--C);stroke-width:3;stroke-dasharray:6 4' }),
        s('rect', { x: O, y: O + R, width: G, height: Sm, class: 'ps-pc', style: 'fill:none;stroke:var(--C);stroke-width:3;stroke-dasharray:6 4' }),
        s('line', { x1: O + R, x2: O + R, y1: O - 6, y2: O + G + 6, class: 'ps-cut' }),
        s('line', { x1: O - 6, x2: O + G + 6, y1: O + R, y2: O + R, class: 'ps-cut' }),
        R >= 30 ? T(O + R / 2, O + R / 2 + 6, ['(a−b)', s('tspan', { dy: -8, 'font-size': '0.7em' }, '2')], 'a sm') : '',
        s('text', { x: O + G / 2, y: O - 10, class: 'ps-side a' }, `${big}`),
        s('text', { x: O + G + 14, y: O + R + Sm / 2 + 6, class: 'ps-side b', 'text-anchor': 'start' }, `${small}`),
        s('text', { x: O + G + 14, y: O + R + Sm / 2 + 24, class: 'ps-cap', 'text-anchor': 'start' }, '두 번 잘림')
      );
      cutNote.innerHTML =
        big === small
          ? `두 수가 같으면 (${big} − ${small})² = 0. 다 잘려 나가!`
          : `(${big} − ${small})² = ${big * big} − ${big * small} − ${big * small} + <b class="b">${small * small}</b> = <b class="a">${(big - small) ** 2}</b> · 초록 띠 두 개를 빼면 주황 모서리가 <b>두 번</b> 빠지니까 한 번 다시 더해.`;
      M.keepMath(cutNote);

      if (!missionDone && a * a + b * b === 25 && S * S === 49) {
        missionDone = true;
        ctx.award('draw');
      }
      drawMission();
      requestAnimationFrame(() => M.fitFormulas(el));
    }
    function drawMission() {
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> a² + b² = 25인데 (a + b)² = 49. 친구 말대로 계산하면 초록 두 조각 <b>24</b>를 통째로 빠뜨린 거야.'
        : '<b>미션</b> 친구가 “(a + b)² = a² + b²”라고 우겨. <b>a² + b² = 25</b>인데 <b>(a + b)² = 49</b>가 되는 a, b를 찾아서 빠진 조각을 보여 줘!';
    }
    const sa = M.slider({ id: 'ps-a', sym: 'a', label: '파란 변', min: 1, max: 6, step: 1, value: a, color: '--A', onInput: (v) => ((a = v), draw()) });
    const sb = M.slider({ id: 'ps-b', sym: 'b', label: '주황 변', min: 1, max: 6, step: 1, value: b, color: '--B', onInput: (v) => ((b = v), draw()) });

    el.append(
      h('p', { class: 'lead' }, 'a와 b를 바꿔 봐. 그림, 식, 막대가 함께 움직여. a² + b²는 언제나 초록 두 조각만큼 모자라.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, sa, sb, eq, meter)),
      h('h3', null, '빼기 버전: 잘라내서 보는 (a − b)²'),
      h('div', { class: 'split' }, h('figure', { class: 'fig', style: { maxWidth: '300px', justifySelf: 'center', width: '100%' } }, svg2), h('div', { class: 'controls' }, h('p', null, '같은 슬라이더로 움직여. 큰 정사각형에서 작은 쪽 길이만큼 오른쪽 띠와 아래 띠를 잘라내면 파란 (a − b)²만 남아.'), cutNote))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html:
        '<span data-sym="sq">(<i>a</i> + <i>b</i>)<sup>2</sup></span> = <span data-sym="a"><i>a</i><sup>2</sup></span> + <span data-sym="c">2<i>ab</i></span> + <span data-sym="b"><i>b</i><sup>2</sup></span>',
    });
    const u = 40,
      O = 30,
      A = 3 * u,
      B = 2 * u;
    const fig = s(
      'svg',
      { viewBox: `0 0 ${O + A + B + 10} ${O + A + B + 10}`, class: 'linkfig', role: 'img', 'aria-label': '(a+b)² 정사각형의 네 조각' },
      s('rect', { x: O, y: O, width: A, height: A, class: 'ps-pc a', 'data-sym': 'a' }),
      s('rect', { x: O + A, y: O, width: B, height: A, class: 'ps-pc c', 'data-sym': 'c' }),
      s('rect', { x: O, y: O + A, width: A, height: B, class: 'ps-pc c', 'data-sym': 'c' }),
      s('rect', { x: O + A, y: O + A, width: B, height: B, class: 'ps-pc b', 'data-sym': 'b' }),
      s('rect', { x: O, y: O, width: A + B, height: A + B, class: 'ps-out', 'data-sym': 'sq' }),
      T(O + A / 2, O + A / 2 + 7, sq('a'), 'a', { 'data-sym': 'a' }),
      T(O + A + B / 2, O + A / 2 + 7, 'ab', 'c', { 'data-sym': 'c' }),
      T(O + A / 2, O + A + B / 2 + 7, 'ab', 'c', { 'data-sym': 'c' }),
      T(O + A + B / 2, O + A + B / 2 + 7, sq('b'), 'b', { 'data-sym': 'b' }),
      s('text', { x: O + A / 2, y: O - 9, class: 'ps-side a', 'data-sym': 'sq a' }, 'a'),
      s('text', { x: O + A + B / 2, y: O - 9, class: 'ps-side b', 'data-sym': 'sq b' }, 'b'),
      s('text', { x: O - 14, y: O + A / 2 + 6, class: 'ps-side a', 'data-sym': 'sq a' }, 'a'),
      s('text', { x: O - 14, y: O + A + B / 2 + 6, class: 'ps-side b', 'data-sym': 'sq b' }, 'b')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 각 부분을 눌러 봐. 정사각형의 어느 조각인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        sq: '<b>(a + b)²</b>: 한 변이 a + b인 큰 정사각형 전체의 넓이.',
        a: '<b class="a">a²</b>: 왼쪽 위, 한 변이 a인 정사각형.',
        c: '<b class="c">2ab</b>: 가로 a, 세로 b인 직사각형이 <b>두 개</b>. 이걸 빠뜨리는 게 제일 흔한 실수야.',
        b: '<b class="b">b²</b>: 오른쪽 아래, 한 변이 b인 정사각형.',
      },
      note
    );
    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “25 m²”를 골랐지? 정답! (3 + 2)² = 9 + 2 × 6 + 4 = 25. 텃밭이 16 m²나 넓어져.'
          : '궁금증 단계 답은 25 m²야. 조각으로 나누면 3² + 2 × 3 × 2 + 2², 즉 9 + 12 + 4 = 25. 3² + 2² = 13으로 하면 초록 직사각형 두 개(12 m²)를 빠뜨린 거야.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '두 수의 합을 제곱하면, ', h('b', { class: 'a' }, '각각의 제곱'), '에 ', h('b', { class: 'c' }, '두 수의 곱의 2배'), '를 더한 것과 같다.'),
      h('p', null, '분배법칙으로도 똑같아: (a + b)(a + b) = a·a + a·b + b·a + b·b. 가운데 ab가 두 번 나오지? 그림의 초록 조각 두 개가 바로 그 둘이야.'),
      h('h3', null, '같은 공식, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '빼기: <span class="formula inline">(<i>a</i> − <i>b</i>)<sup>2</sup> = <i>a</i><sup>2</sup> − 2<i>ab</i> + <i>b</i><sup>2</sup></span> (띠 두 개를 빼고, 두 번 빠진 모서리를 한 번 더해)' }),
        h('li', { html: '문자식: <span class="formula inline">(<i>x</i> + 3)<sup>2</sup> = <i>x</i><sup>2</sup> + 6<i>x</i> + 9</span> (2 × x × 3 = 6x)' }),
        h('li', { html: '암산: <span class="formula inline">31<sup>2</sup> = (30 + 1)<sup>2</sup> = 900 + 60 + 1 = 961</span>' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 거꾸로 읽으면 인수분해 x² + 6x + 9 = (x + 3)² (Lv6), 완전제곱식을 만들어 푸는 근의 공식 (Lv6), (a + b)ⁿ 이항정리 (Lv10)')
    );
    pick(null);
  }

  M.concepts['L5-02'] = {
    prereq: ['L2-02', 'L3-05'],
    steps: {
      hook: { goal: '텃밭을 넓히는 문제에서 출발해. 제곱도 그냥 나눠서 더하면 될까?', render: hook },
      concrete: { goal: '조각 4개로 큰 정사각형을 채우면서, 무엇이 빠지기 쉬운지 손으로 찾아.', render: concrete },
      pictorial: { goal: 'a, b를 바꿔도 늘 초록 두 조각이 있다는 걸 그림·식·막대로 확인해. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '공식의 항 하나하나가 정사각형의 어느 조각인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 (x + 3)²을 x² + 9라고 썼어. 왜 틀렸는지, 맞는 답은 무엇이고 왜 그런지 그림으로 설명해 줘.',
      starter: '한 변이 x + 3인 정사각형을 그려 보면…',
      keyIdeas: [
        '(a + b)²은 한 변이 a + b인 정사각형의 넓이이고, 이 정사각형은 a², b², ab 두 개로 나뉜다',
        'a² + b²만 쓰면 가로 a, 세로 b인 직사각형 두 개(2ab)를 빠뜨리게 된다',
        '분배법칙으로 (a + b)(a + b)를 전개해도 ab가 두 번 나와서 2ab가 된다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '(<i>x</i> + 5)<sup>2</sup> = <i>x</i><sup>2</sup> + □<i>x</i> + 25일 때, □는?', answer: 10, hint: '가운데 항은 2 × x × 5.', why: '2 × x × 5 = 10x' },
      { id: 'p2', badge: 'calc', type: 'num', q: '(<i>x</i> − 4)<sup>2</sup>을 전개했을 때 상수항은?', answer: 16, hint: '(−4)²을 계산해. 빼기여도 마지막 항은 더하기야.', why: '(x − 4)² = x² − 8x + 16 → 상수항 16' },
      { id: 'p3', badge: 'calc', type: 'num', q: '41<sup>2</sup>을 (40 + 1)<sup>2</sup>으로 생각해서 계산하면?', answer: 1681, hint: '40² + 2 × 40 × 1 + 1²', why: '1600 + 80 + 1 = 1681' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '(2<i>x</i> + 3)<sup>2</sup>을 바르게 전개한 것은?', options: ['4<i>x</i><sup>2</sup> + 9', '4<i>x</i><sup>2</sup> + 6<i>x</i> + 9', '4<i>x</i><sup>2</sup> + 12<i>x</i> + 9', '2<i>x</i><sup>2</sup> + 12<i>x</i> + 9'], answer: 2, why: '(2x)² = 4x², 2 × 2x × 3 = 12x, 3² = 9' },
      { id: 'p5', badge: 'apply', type: 'num', q: '한 변이 10 cm인 정사각형 감자 사진에 가로·세로 모두 3 cm씩 테두리를 늘려 액자를 만들었어. 넓이가 몇 cm² 늘었을까?', answer: 69, unit: 'cm²', hint: '(10 + 3)²에서 10²을 빼면 2 × 10 × 3 + 3²만 남아.', why: '(10 + 3)² − 10² = 60 + 9 = 69 cm²' },
      { id: 'p6', badge: 'apply', type: 'num', q: '99<sup>2</sup>을 암산해 봐. (힌트: 100 − 1)', answer: 9801, hint: '(100 − 1)² = 100² − 2 × 100 × 1 + 1²', why: '10000 − 200 + 1 = 9801' },
      { id: 'p7', badge: 'apply', type: 'num', q: '두 수의 합이 7, 곱이 10이야. 두 수를 각각 제곱해서 더하면?', answer: 29, hint: '(a + b)² = a² + 2ab + b²에서 a² + b²만 남기려면 2ab를 빼.', why: '7² − 2 × 10 = 49 − 20 = 29 (실제로 두 수는 2와 5: 4 + 25 = 29)' },
    ],
  };
})();
