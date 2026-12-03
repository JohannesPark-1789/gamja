/* Lv5-3 합차 공식 (a + b)(a − b) = a² − b² */
(function () {
  const { h, s } = M;

  const CSS = `
.ds-pc { stroke-width: 2; }
.ds-pc.a { fill: var(--fill-a); stroke: var(--A); }
.ds-pc.b { fill: var(--fill-b); stroke: var(--B); }
.ds-pc.c { fill: var(--fill-c); stroke: var(--C); }
.ds-pc.ghost { fill: none; stroke: var(--muted); stroke-dasharray: 6 5; }
.ds-pc.cut { fill: var(--fill-b); stroke: var(--B); stroke-dasharray: 6 4; }
.ds-pc.hole { fill: var(--paper); stroke: var(--line); stroke-dasharray: 4 4; }
.ds-out { fill: none; stroke: var(--ink); stroke-width: 3; }
.ds-t { font: italic 600 18px var(--font-math); text-anchor: middle; pointer-events: none; }
.ds-t.a { fill: var(--A); } .ds-t.b { fill: var(--B); } .ds-t.c { fill: var(--C); } .ds-t.k { fill: var(--ink); } .ds-t.h { fill: var(--hi); }
.ds-cap { font-size: 13px; fill: var(--muted); }
.ds-brace { fill: none; stroke-width: 2; }
.ds-brace.c { stroke: var(--C); } .ds-brace.h { stroke: var(--hi); } .ds-brace.a { stroke: var(--A); } .ds-brace.b { stroke: var(--B); }
.ds-nl { stroke: var(--ink); stroke-width: 2; }
.ds-tick { stroke: var(--ink); stroke-width: 1.5; }
.ds-num { font-size: 12px; fill: var(--muted); text-anchor: middle; }
.ds-mid { fill: var(--ink); }
.ds-arc { fill: none; stroke-width: 2.5; stroke-dasharray: 2 6; stroke-linecap: round; }
.ds-arc.a { stroke: var(--C); } .ds-arc.b { stroke: var(--hi); }
.ds-plbl { font: 600 16px var(--font-math); text-anchor: middle; }
.ds-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.ds-q[hidden] { display: none; }
.formula [data-sym="w"] { color: var(--C); }
.formula [data-sym="h"] { color: var(--hi); }
.linkfig [data-sym].lit.ds-pc { stroke-width: 4; }
`;
  if (!document.getElementById('ds-style')) document.head.append(h('style', { id: 'ds-style', text: CSS }));
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const T = (x, y, txt, cls, extra) => s('text', Object.assign({ x, y, class: 'ds-t ' + cls }, extra || {}), txt);
  const sq = (txt) => [txt, s('tspan', { dy: -7, 'font-size': '0.7em' }, '2')];
  /** 가로 괄호(위), 세로 괄호(오른쪽) */
  const hBrace = (x1, x2, y, cls) => s('path', { d: `M${x1} ${y + 6} v-6 H${x2} v6`, class: 'ds-brace ' + cls });
  const vBrace = (x, y1, y2, cls) => s('path', { d: `M${x - 6} ${y1} h6 V${y2} h-6`, class: 'ds-brace ' + cls });

  /* ① 궁금증 */
  function hook(el, ctx) {
    const S = 120,
      k = 10;
    el.append(
      h('p', { class: 'lead' }, '감자 간식이 한 봉지에 48개씩, 52봉지 있어. 모두 몇 개일까? 계산기 없이 10초 안에!'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '360px' } },
        s(
          'svg',
          { viewBox: '0 0 300 178', class: 'illus', role: 'img', 'aria-label': '50×50 정사각형과 52×48 직사각형을 겹친 그림' },
          s('rect', { x: 40, y: 30, width: S, height: S, class: 'ds-pc ghost' }),
          s('rect', { x: 40, y: 30 + 2 * k, width: S + 2 * k, height: S - 2 * k, class: 'ds-pc c', style: 'opacity:.8' }),
          s('text', { x: 40 + S / 2, y: 22, class: 'ds-cap', 'text-anchor': 'middle' }, '점선: 50 × 50'),
          s('text', { x: 40 + (S + 2 * k) / 2, y: 30 + 2 * k + (S - 2 * k) / 2 + 6, class: 'ds-t c' }, '52 × 48'),
          s('text', { x: 200, y: 100, class: 'ds-cap' }, '(차이를 크게 그렸어)'),
          s('text', { x: 200, y: 124, class: 'ds-cap' }, '어느 쪽이 더 넓을까?')
        )
      ),
      h('p', null, '52는 50보다 2 크고, 48은 50보다 2 작아. 하나는 늘고 하나는 줄었으니까 50 × 50이랑 똑같을까?')
    );
    M.predict(el, ctx, 'guess', '52 × 48은 50 × 50 = 2500과 비교하면?', ['2500보다 크다', '2500과 똑같다', '2500보다 조금 작다']);
  }

  /* ② 만지기: 모서리를 잘라 L자를 직사각형으로 */
  function concrete(el, ctx) {
    let a = 7,
      b = 3,
      phase = 0,
      t = 0;
    const u = 20,
      O = 40;
    const svg = s('svg', { viewBox: `0 0 ${O + 15 * u + 30} ${O + 9 * u + 34}`, role: 'img', 'aria-label': '한 변 a인 정사각형에서 b² 모서리를 잘라 직사각형으로 바꾸는 퍼즐' });
    const layer = s('g');
    const handle = s('circle', { r: 18, class: 'handle b' });
    svg.append(layer, handle);
    const readout = h('div', { class: 'readout' });
    const cutBtn = h('button', { class: 'btn primary', type: 'button' }, '✂ 모서리 b² 잘라내기');
    let finished = false;

    const centers = () => {
      const c0 = [O + ((a - b) * u) / 2, O + (a - b) * u + (b * u) / 2];
      const c1 = [O + a * u + (b * u) / 2, O + ((a - b) * u) / 2];
      return [c0, c1];
    };

    function draw(cutT = phase >= 1 ? 1 : 0) {
      const A = a * u,
        B = b * u,
        R = (a - b) * u;
      const [c0, c1] = centers();
      const cx = c0[0] + (c1[0] - c0[0]) * t,
        cy = c0[1] + (c1[1] - c0[1]) * t;
      const kids = [];
      if (phase === 0) {
        kids.push(s('rect', { x: O, y: O, width: A, height: A, class: 'ds-pc a' }));
        kids.push(s('rect', { x: O + R, y: O + R, width: B, height: B, class: 'ds-pc cut' }));
        kids.push(T(O + R / 2, O + R / 2 + 6, sq('a'), 'a'));
        kids.push(T(O + R + B / 2, O + R + B / 2 + 6, sq('b'), 'b'));
        kids.push(hBrace(O, O + A, O - 16, 'a'), T(O + A / 2, O - 20, `a = ${a}`, 'a'));
        kids.push(vBrace(O + A + 16, O + R, O + A, 'b'), T(O + A + 34, O + R + B / 2 + 6, `b = ${b}`, 'b', { 'text-anchor': 'start' }));
      } else {
        // 잘려 나가는 모서리
        if (cutT < 1) kids.push(s('rect', { x: O + R + cutT * 60, y: O + R + cutT * 30, width: B, height: B, class: 'ds-pc cut', style: `opacity:${1 - cutT}` }));
        else kids.push(s('rect', { x: O + R, y: O + R, width: B, height: B, class: 'ds-pc hole' }));
        // 목표 자리
        if (t < 1) kids.push(s('rect', { x: O + A, y: O, width: B, height: R, class: 'ds-pc ghost' }));
        kids.push(s('rect', { x: O, y: O, width: A, height: R, class: 'ds-pc a' }));
        kids.push(s('rect', { x: -R / 2, y: -B / 2, width: R, height: B, class: 'ds-pc c', transform: `translate(${cx},${cy}) rotate(${90 * t})` }));
        if (R >= 24) kids.push(T(O + A / 2, O + R / 2 + 6, `${a} × ${a - b}`, 'a'));
        if (t > 0.98) {
          kids.push(s('rect', { x: O, y: O, width: A + B, height: R, class: 'ds-out' }));
          kids.push(hBrace(O, O + A + B, O - 16, 'c'), T(O + (A + B) / 2, O - 20, `a + b = ${a + b}`, 'c'));
          kids.push(vBrace(O + A + B + 14, O, O + R, 'h'), T(O + A + B + 22, O + R / 2 + 6, `${a - b}`, 'h', { 'text-anchor': 'start' }));
          kids.push(s('text', { x: O, y: O + A + 22, class: 'ds-cap' }, `가로 a + b = ${a + b}, 세로 a − b = ${a - b}`));
        } else {
          kids.push(hBrace(O, O + A, O - 16, 'a'), T(O + A / 2, O - 20, `a = ${a}`, 'a'));
          if (cutT >= 1) kids.push(s('text', { x: O + A + 8, y: O + R + B + 22, class: 'ds-cap', 'text-anchor': 'middle' }, '초록 조각을 끌어서 점선 자리로'));
        }
      }
      put(layer, kids);
      const showH = phase === 1 && cutT >= 1;
      M.attr(handle, { cx, cy, opacity: showH ? 1 : 0, 'pointer-events': showH ? 'all' : 'none' });

      const A2 = a * a,
        B2 = b * b;
      if (phase === 0) readout.innerHTML = `<span class="eqline">정사각형 <b class="a">a<sup>2</sup> = ${A2}</b></span><span>오른쪽 아래 모서리 <b class="b">b<sup>2</sup> = ${B2}</b>을 잘라내 봐.</span>`;
      else if (t < 0.98) readout.innerHTML = `<span class="eqline">남은 L자 = <b class="a">${A2}</b> − <b class="b">${B2}</b> = <b>${A2 - B2}</b></span><span>L자는 계산하기 불편하지? 아래쪽 초록 띠를 떼어 오른쪽에 세워 붙여 봐.</span>`;
      else
        readout.innerHTML = `<span class="eqline">직사각형 = <b class="c">(${a} + ${b})</b> × <b style="color:var(--hi)">(${a} − ${b})</b> = ${a + b} × ${a - b} = <b>${(a + b) * (a - b)}</b></span><span class="eqline">L자 넓이와 같아: <b class="a">${A2}</b> − <b class="b">${B2}</b> = <b>${A2 - B2}</b></span>`;
      requestAnimationFrame(() => M.fitFormulas(readout));
    }
    readout.style.display = 'grid';
    readout.style.gap = '4px';

    cutBtn.addEventListener('click', async () => {
      if (phase === 0) {
        phase = 1;
        cutBtn.disabled = true;
        await M.tween(700, (k) => draw(k));
        draw();
        cutBtn.textContent = '↺ 처음부터';
        cutBtn.disabled = false;
      } else {
        phase = 0;
        t = 0;
        cutBtn.textContent = '✂ 모서리 b² 잘라내기';
        draw();
      }
    });

    let anim = 0;
    M.draggable(handle, svg, {
      onMove: (p) => {
        anim++;
        const [c0, c1] = centers();
        const dx = c1[0] - c0[0],
          dy = c1[1] - c0[1];
        t = M.clamp(((p.x - c0[0]) * dx + (p.y - c0[1]) * dy) / (dx * dx + dy * dy), 0, 1);
        draw();
      },
      onEnd: async () => {
        const from = t,
          to = t > 0.6 ? 1 : 0,
          my = ++anim;
        await M.tween(300, (k) => {
          if (my !== anim) return;
          t = from + (to - from) * k;
          draw();
        });
        if (my !== anim) return;
        if (to === 1 && !finished) {
          finished = true;
          q.hidden = false;
          M.toast('L자가 직사각형이 됐어!');
        }
      },
    });

    const sa = M.slider({ id: 'ds-a', sym: 'a', label: '큰 변', min: 4, max: 9, step: 1, value: a, color: '--A', onInput: (v) => ((a = v), b > a - 1 && sb.set((b = a - 1)), draw()) });
    const sb = M.slider({ id: 'ds-b', sym: 'b', label: '잘라낼 변', min: 1, max: 6, step: 1, value: b, color: '--B', onInput: (v) => ((b = Math.min(v, a - 1)), sb.set(b), draw()) });

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint ds-q', hidden: true },
      h('p', { html: '<strong>생각해 보기</strong> 띠를 옮겼더니 가로는 b만큼 늘고 세로는 b만큼 줄었어. 그런데 넓이는?' }),
      h(
        'div',
        { class: 'options' },
        ['a²에서 b²만큼 줄었다', 'a²와 똑같다', 'a²보다 커졌다'].map((o, i) =>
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
                    ? '맞아! 조각을 옮기기만 했으니 넓이는 L자 그대로, 즉 a² − b². 그래서 (a + b)(a − b) = a² − b². 한쪽이 늘고 한쪽이 줄면 정사각형보다 b²만큼 <b>작아져</b>.'
                    : '조각을 옮기기 전, 처음에 무엇을 잘라냈는지 떠올려 봐. 옮기는 동안 넓이가 바뀌었을까?';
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
      h('p', { class: 'lead' }, '한 변이 a인 정사각형에서 모서리의 작은 정사각형 b²를 잘라내고, 남은 L자를 직사각형으로 바꿔 보자.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, sa, sb, h('div', { class: 'ds-btns' }, cutBtn), readout)),
      q
    );
    draw();
  }

  /* ③ 보기: 가운데 수를 기준으로 대칭인 두 수 → 암산 */
  function pictorial(el, ctx) {
    let m = 50,
      d = 2;
    let missionDone = !!ctx.rec.badges.draw;
    const W = 340,
      k = 15; // 수직선 1칸
    const nl = s('svg', { viewBox: `0 0 ${W} 96`, role: 'img', 'aria-label': '가운데 수에서 같은 거리만큼 떨어진 두 수' });
    const nlLayer = s('g');
    const hL = s('circle', { r: 15, class: 'handle a' });
    const hR = s('circle', { r: 15, class: 'handle b' });
    nl.append(nlLayer, hL, hR);
    const X = (v) => W / 2 + (v - m) * k;

    const S = 150,
      dk = 6,
      O = 20;
    const box = s('svg', { viewBox: `0 0 ${O + S + 9 * dk + 50} ${O + S + 9 * dk + 28}`, role: 'img', 'aria-label': '정사각형 m×m과 직사각형 (m+d)×(m−d) 비교 (차이를 크게 그림)' });
    const eq = h('div', { class: 'readout' });
    eq.style.display = 'grid';
    eq.style.gap = '4px';
    const mission = h('div', { class: 'mission' });

    function draw() {
      // 수직선
      const kids = [s('line', { x1: 6, x2: W - 6, y1: 50, y2: 50, class: 'ds-nl' })];
      for (let v = m - 10; v <= m + 10; v++) {
        kids.push(s('line', { x1: X(v), x2: X(v), y1: v % 5 === 0 ? 42 : 46, y2: v % 5 === 0 ? 58 : 54, class: 'ds-tick' }));
        if (v % 5 === 0) kids.push(s('text', { x: X(v), y: 76, class: 'ds-num' }, v));
      }
      kids.push(s('circle', { cx: X(m), cy: 50, r: 5, class: 'ds-mid' }));
      if (d > 0) {
        kids.push(s('path', { d: `M${X(m)} 44 Q${(X(m) + X(m - d)) / 2} ${20} ${X(m - d)} 44`, class: 'ds-arc a' }));
        kids.push(s('path', { d: `M${X(m)} 44 Q${(X(m) + X(m + d)) / 2} ${20} ${X(m + d)} 44`, class: 'ds-arc a' }));
        kids.push(s('text', { x: (X(m) + X(m + d)) / 2, y: 18, class: 'ds-plbl', style: 'fill:var(--C)' }, `+${d}`));
        kids.push(s('text', { x: (X(m) + X(m - d)) / 2, y: 18, class: 'ds-plbl', style: 'fill:var(--C)' }, `−${d}`));
      }
      kids.push(s('text', { x: X(m), y: 92, class: 'ds-plbl' }, `가운데 ${m}`));
      put(nlLayer, kids);
      M.attr(hL, { cx: X(m - d), cy: 50 });
      M.attr(hR, { cx: X(m + d), cy: 50 });

      // 넓이 그림 (차이를 크게)
      const D = d * dk;
      put(
        box,
        s('rect', { x: O, y: O + D, width: S + D, height: S - D, class: 'ds-pc c' }),
        s('rect', { x: O, y: O, width: S, height: S, class: 'ds-pc ghost' }),
        D > 0 ? s('rect', { x: O + S, y: O + S, width: D, height: D, class: 'ds-pc cut' }) : '',
        T(O + (S + D) / 2, O + D + (S - D) / 2 + 6, `${m + d} × ${m - d}`, 'c'),
        s('text', { x: O + S / 2, y: O - 6, class: 'ds-cap', 'text-anchor': 'middle' }, `점선 = ${m} × ${m}`),
        s('text', { x: O, y: O + S + 9 * dk + 20, class: 'ds-cap', style: D > 0 ? 'fill:var(--B);font-weight:700' : '' }, D > 0 ? `위 띠를 옆에 세우면 주황 ${d}² = ${d * d}만큼 모자라` : '두 수가 같으면 정사각형 그대로'),
        s('text', { x: O + S + 9 * dk + 46, y: O - 6, class: 'ds-cap', 'text-anchor': 'end' }, '(차이는 크게 그림)')
      );

      const P = (m + d) * (m - d);
      eq.innerHTML =
        `<span class="eqline"><b class="c">${m + d}</b> × <b class="c">${m - d}</b> = (${m} + ${d})(${m} − ${d})</span>` +
        `<span class="eqline">= <b class="a">${m}<sup>2</sup></b> − <b class="b">${d}<sup>2</sup></b> = ${m * m} − ${d * d} = <b>${P}</b></span>`;
      if (!missionDone && P === 896 && d > 0) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 896 = 900 − 4 = 30² − 2² 이니까 32 × 28. 곱셈을 제곱 두 개의 뺄셈으로 바꿨어!'
        : '<b>미션</b> 두 수의 곱이 <b>896</b>이 되게 만들어 봐. 힌트: 896 = 900 − 4. 900은 무엇의 제곱이지?';
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    const dragD = (p) => {
      const nd = M.clamp(Math.round(Math.abs(p.x - W / 2) / k), 0, 9);
      if (nd !== d) {
        d = nd;
        draw();
      }
    };
    M.draggable(hL, nl, { onMove: dragD });
    M.draggable(hR, nl, { onMove: dragD });
    const sm = M.slider({ id: 'ds-m', sym: 'm', label: '가운데 수', min: 10, max: 100, step: 1, value: m, color: '--C', onInput: (v) => ((m = v), draw()) });

    el.append(
      h('p', { class: 'lead' }, '두 수가 가운데 수에서 똑같이 떨어져 있으면, 곱셈이 아주 쉬워져. 점을 끌어 거리를 바꾸고, 슬라이더로 가운데 수를 바꿔 봐.'),
      h('figure', { class: 'fig', style: { maxWidth: '480px', width: '100%', justifySelf: 'center' } }, nl),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, box), h('div', { class: 'controls' }, mission, sm, eq))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="w">(<i>a</i> + <i>b</i>)</span><span data-sym="h">(<i>a</i> − <i>b</i>)</span> = <span data-sym="a"><i>a</i><sup>2</sup></span> − <span data-sym="b"><i>b</i><sup>2</sup></span>',
    });
    const u = 26,
      a = 6,
      b = 2,
      O = 34;
    const A = a * u,
      B = b * u,
      R = (a - b) * u;
    const fig = s(
      'svg',
      { viewBox: `0 0 ${O + A + B + 80} ${O + A + 20}`, class: 'linkfig', role: 'img', 'aria-label': '정사각형 a²에서 b²를 빼고 띠를 옮긴 직사각형' },
      s('rect', { x: O, y: O, width: A, height: A, class: 'ds-pc a', 'data-sym': 'a' }),
      s('rect', { x: O + R, y: O + R, width: B, height: B, class: 'ds-pc cut', 'data-sym': 'b' }),
      s('rect', { x: O, y: O + R, width: R, height: B, class: 'ds-pc c', style: 'opacity:.55' }),
      s('rect', { x: O + A, y: O, width: B, height: R, class: 'ds-pc c', 'data-sym': 'w h' }),
      s('rect', { x: O, y: O, width: A + B, height: R, class: 'ds-out', 'data-sym': 'w h' }),
      T(O + A / 2, O + R / 2 + 6, sq('a'), 'a', { 'data-sym': 'a' }),
      T(O + R + B / 2, O + R + B / 2 + 6, sq('b'), 'b', { 'data-sym': 'b' }),
      s('path', { d: `M${O + R / 2} ${O + R + B / 2} Q${O + A + 30} ${O + A + 10} ${O + A + B / 2} ${O + R + 8}`, class: 'ds-arc a' }),
      hBrace(O, O + A + B, O - 14, 'c'),
      T(O + (A + B) / 2, O - 18, 'a + b', 'c', { 'data-sym': 'w' }),
      vBrace(O + A + B + 12, O, O + R, 'h'),
      T(O + A + B + 18, O + R / 2 + 6, 'a − b', 'h', { 'data-sym': 'h', 'text-anchor': 'start' })
    );
    const note = h('p', { class: 'sym-note' }, '공식의 각 부분을 눌러 봐. 그림의 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        w: '<b class="c">(a + b)</b>: 띠를 옮겨 붙인 직사각형의 <b>가로</b>. a에 b만큼 늘었어.',
        h: '<b style="color:var(--hi)">(a − b)</b>: 직사각형의 <b>세로</b>. b²를 잘라낸 만큼 줄었어.',
        a: '<b class="a">a²</b>: 처음 정사각형 전체.',
        b: '<b class="b">b²</b>: 잘라낸 모서리. 직사각형으로 바꿔도 이만큼은 돌아오지 않아.',
      },
      note
    );
    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 2
          ? '궁금증 단계에서 “2500보다 조금 작다”를 골랐지? 정답! 52 × 48 = 50² − 2² = 2500 − 4 = 2496. 딱 2² = 4만큼 작아.'
          : '궁금증 단계 답: 52 × 48 = (50 + 2)(50 − 2) → 50² − 2² = 2496. 늘고 줄어서 똑같을 것 같지만, 잘라낸 모서리 2² = 4만큼 작아져.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '두 수의 ', h('b', { class: 'c' }, '합'), '과 ', h('b', { style: { color: 'var(--hi)' } }, '차'), '를 곱하면, ', h('b', { class: 'a' }, '제곱'), '의 ', h('b', { class: 'b' }, '차'), '가 된다.'),
      h('p', null, '분배법칙으로 펼치면 a² − ab + ab − b². 가운데 ab가 +, −로 하나씩 나와서 서로 지워져. 그래서 (a + b)²과 달리 가운데 항이 없어!'),
      h('h3', null, '같은 공식, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '문자식: <span class="formula inline">(<i>x</i> + 3)(<i>x</i> − 3) = <i>x</i><sup>2</sup> − 9</span>' }),
        h('li', { html: '암산: <span class="formula inline">101 × 99 = 100<sup>2</sup> − 1<sup>2</sup> = 9999</span>' }),
        h('li', { html: '거꾸로(인수분해): <span class="formula inline"><i>x</i><sup>2</sup> − 16 = (<i>x</i> + 4)(<i>x</i> − 4)</span>' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 거꾸로 쓰는 인수분해 a² − b² = (a + b)(a − b) (Lv6), 분모의 √를 없애는 분모의 유리화 (Lv6)')
    );
    pick(null);
  }

  M.concepts['L5-03'] = {
    prereq: ['L2-02', 'L3-05'],
    steps: {
      hook: { goal: '52 × 48을 10초 안에? 하나 늘고 하나 줄면 그대로일까?', render: hook },
      concrete: { goal: '정사각형을 자르고 조각을 옮겨서, 공식이 왜 맞는지 손으로 확인해.', render: concrete },
      pictorial: { goal: '수직선, 넓이 그림, 식이 함께 움직이는 걸 보면서 암산 비법을 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '공식의 괄호 하나하나가 그림의 가로, 세로, 잘라낸 조각인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “52 × 48은 50 × 50이랑 같지 않아? 2 늘리고 2 줄였잖아”라고 해. 왜 다른지, 얼마나 다른지 그림으로 설명해 줘.',
      starter: '한 변이 50인 정사각형에서 모서리를…',
      keyIdeas: [
        'a²에서 b² 모서리를 잘라낸 L자를, 띠 하나를 옮겨 가로 a + b, 세로 a − b인 직사각형으로 바꿀 수 있다',
        '조각을 옮겨도 넓이는 그대로라서 (a + b)(a − b) = a² − b²이다',
        '전개하면 −ab와 +ab가 지워져 가운데 항이 없고, 그래서 정사각형보다 정확히 b²만큼 작다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '(<i>x</i> + 6)(<i>x</i> − 6) = <i>x</i><sup>2</sup> − □일 때, □는?', answer: 36, hint: '합과 차의 곱 → 제곱의 차', why: '6² = 36' },
      { id: 'p2', badge: 'calc', type: 'num', q: '103 × 97을 공식으로 계산하면?', answer: 9991, hint: '가운데 수 100에서 3씩 떨어져 있어.', why: '100² − 3² = 10000 − 9 = 9991' },
      { id: 'p3', badge: 'calc', type: 'num', q: '25 × 15를 공식으로 계산하면?', answer: 375, hint: '25와 15의 가운데 수는 20.', why: '(20 + 5)(20 − 5) = 400 − 25 = 375' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '(3<i>x</i> + 2)(3<i>x</i> − 2)를 전개한 것은?', options: ['3<i>x</i><sup>2</sup> − 4', '9<i>x</i><sup>2</sup> − 4', '9<i>x</i><sup>2</sup> + 4', '9<i>x</i><sup>2</sup> − 12<i>x</i> − 4'], answer: 1, why: '(3x)² − 2² = 9x² − 4' },
      { id: 'p5', badge: 'apply', type: 'num', q: '가로 52 m, 세로 48 m인 운동장의 넓이는 몇 m²일까?', answer: 2496, unit: 'm²', hint: '(50 + 2)(50 − 2)', why: '50² − 2² = 2500 − 4 = 2496 m²' },
      { id: 'p6', badge: 'apply', type: 'num', q: '한 변이 30 m인 정사각형 꽃밭을 가로는 5 m 늘리고 세로는 5 m 줄였어. 넓이는 몇 m² 줄었을까?', answer: 25, unit: 'm²', hint: '(30 + 5)(30 − 5)와 30²을 비교해.', why: '35 × 25 = 875, 900 − 875 = 25 = 5²' },
      { id: 'p7', badge: 'apply', type: 'num', q: '감자 간식이 한 상자에 999개씩, 1001상자 있어. 모두 몇 개일까?', answer: 999999, unit: '개', hint: '가운데 수 1000에서 1씩 떨어져 있어.', why: '1000² − 1² = 1000000 − 1 = 999999개' },
    ],
  };
})();
