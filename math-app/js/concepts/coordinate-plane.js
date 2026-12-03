/* Lv4-6 좌표평면 (x, y) */
(function () {
  const { h, s } = M;

  const CSS = `
.cp-hole { fill: none; stroke: var(--muted); stroke-width: 2; stroke-dasharray: 3 3; }
.cp-hole-lbl { font: 600 11px var(--font-math); fill: var(--muted); }
.cp-bone { fill: var(--sun); stroke: var(--ink); stroke-width: 1.5; }
.cp-guide { stroke-width: 2; stroke-dasharray: 5 5; }
.cp-guide.a { stroke: var(--A); } .cp-guide.b { stroke: var(--B); }
.cp-tick { font: 700 14px var(--font-math); }
.cp-tick.a { fill: var(--A); } .cp-tick.b { fill: var(--B); }
.cp-ptlbl { font: 700 15px var(--font-math); fill: var(--ink); paint-order: stroke; stroke: var(--card); stroke-width: 4; }
.cp-quad { stroke: none; }
.cp-quad.q1 { fill: var(--fill-a); } .cp-quad.q2 { fill: var(--fill-b); } .cp-quad.q3 { fill: var(--fill-c); } .cp-quad.q4 { fill: var(--hi-soft); }
.cp-quad.on { opacity: 1; } .cp-quad.off { opacity: .35; }
.cp-qlbl { font-size: 13px; font-weight: 700; fill: var(--muted); }
.cp-qlbl.on { fill: var(--ink); }
.cp-target { fill: var(--card); stroke: var(--hi); stroke-width: 2.5; stroke-dasharray: 4 3; }
.cp-target.done { fill: var(--ok); stroke: var(--ok); stroke-dasharray: none; }
.cp-tlbl { font: 600 12px var(--font-math); fill: var(--hi); }
.cp-tlbl.done { fill: var(--ok); }
.cp-path { fill: none; stroke: var(--ok); stroke-width: 3; stroke-linejoin: round; }
.cp-path.closed { fill: var(--ok-soft); }
.cp-hit { fill: transparent; }
.cp-dog { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2; }
.cp-park { fill: var(--fill-c); stroke: var(--C); stroke-width: 1.5; }
.cp-step { stroke: var(--hi); stroke-width: 3; stroke-linecap: round; fill: none; }
.cp-step.y { stroke: var(--B); }
.cp-step.x { stroke: var(--A); }
.cp-big { font: 700 18px var(--font-ui); }
.cp-sign td.on { background: var(--hi-soft); font-weight: 700; }
.cp-f [data-sym="P"] { color: var(--ink); }
.cp-f [data-sym="O"] { color: var(--hi); }
.cp-pt { fill: var(--ink); }
.cp-pt.o { fill: var(--hi); }
`;
  if (!document.getElementById('cp-style')) document.head.append(h('style', { id: 'cp-style', text: CSS }));

  const coord = (x, y) => `(${M.fmt(x)}, ${M.fmt(y)})`;
  const quadOf = (x, y) => (x === 0 || y === 0 ? 0 : x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);
  const quadName = (x, y) => {
    const q = quadOf(x, y);
    if (q) return `제${q}사분면`;
    if (x === 0 && y === 0) return '원점';
    return x === 0 ? 'y축 위 (어느 사분면도 아님)' : 'x축 위 (어느 사분면도 아님)';
  };
  const checkpoint = (question, options, right, okMsg, noMsg) => {
    const ans = h('p', { class: 'feedback' });
    return h(
      'div',
      { class: 'checkpoint', hidden: true },
      h('p', null, h('strong', null, '생각해 보기 '), question),
      h(
        'div',
        { class: 'options' },
        options.map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.innerHTML = i === right ? okMsg : noMsg;
                M.keepMath(ans);
              },
            },
            o
          )
        )
      ),
      ans
    );
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const X = (c) => 40 + c * 40,
      Y = (r) => 200 - r * 40;
    el.append(
      h('p', { class: 'lead' }, '감자가 공원 잔디밭 어딘가에 뼈다귀를 묻었어. 전화로 서현이한테 “분수대에서 3이랑 2!”라고만 외쳤대. 어디를 파야 할까?'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '420px', justifySelf: 'center', width: '100%' } },
        s(
          'svg',
          { viewBox: '0 0 360 240', class: 'illus', role: 'img', 'aria-label': '분수대에서 오른쪽 3칸 위 2칸, 또는 오른쪽 2칸 위 3칸으로 가는 두 길' },
          s('rect', { x: 10, y: 10, width: 340, height: 210, rx: 14, class: 'cp-park' }),
          s('g', { class: 'grid' }, [0, 1, 2, 3, 4, 5, 6, 7].map((c) => s('line', { x1: X(c), x2: X(c), y1: 20, y2: 210 })), [0, 1, 2, 3, 4].map((r) => s('line', { x1: 20, x2: 340, y1: Y(r), y2: Y(r) }))),
          s('circle', { cx: X(0), cy: Y(0), r: 12, class: 'cp-dog' }),
          s('text', { x: X(0), y: Y(0) + 28, 'text-anchor': 'middle', class: 'lbl' }, '분수대'),
          s('polyline', { points: `${X(0)},${Y(0)} ${X(3)},${Y(0)} ${X(3)},${Y(2)}`, class: 'cp-step x' }),
          s('polyline', { points: `${X(0) + 4},${Y(0) - 4} ${X(0) + 4},${Y(3)} ${X(2)},${Y(3)}`, class: 'cp-step y' }),
          s('text', { x: X(3) + 10, y: Y(2) + 5, class: 'cp-big' }, '❓'),
          s('text', { x: X(2) + 10, y: Y(3) + 5, class: 'cp-big' }, '❓'),
          s('text', { x: X(4.2), y: Y(1.2), class: 'lbl a' }, '오른쪽 3, 위로 2?'),
          s('text', { x: X(2.6), y: Y(3.6), class: 'lbl b' }, '오른쪽 2, 위로 3?')
        )
      ),
      h('p', null, '“3이랑 2”만으로는 두 곳이 다 될 수 있어. 숫자 두 개로 장소 하나를 딱 정하려면 어떤 약속이 필요할까?')
    );
    M.predict(el, ctx, 'guess', '(3, 2)와 (2, 3)은 같은 곳을 가리킬까?', ['같은 곳이다', '다른 곳이다', '그때그때 다르다']);
  }

  /* ② 만지기: 뼈다귀 찾기 게임 */
  function concrete(el, ctx) {
    const P = M.plane({ xmin: -5.5, xmax: 5.5, ymin: -5.5, ymax: 5.5, width: 360, labelEvery: 1 });
    const { svg, X, Y } = P;
    svg.setAttribute('aria-label', '뼈다귀 찾기 좌표평면');
    const holes = s('g');
    const guides = s('g');
    const bone = s('g', { visibility: 'hidden' });
    const paw = s('circle', { r: 17, class: 'handle dot' });
    const pawLbl = s('text', { class: 'cp-ptlbl', 'text-anchor': 'middle' });
    svg.append(guides, holes, bone, paw, pawLbl);

    let px = 0,
      py = 0,
      tries = 0,
      found = false,
      rounds = 0;
    let bx, by;
    const newBone = () => {
      do {
        bx = Math.round(Math.random() * 10 - 5);
        by = Math.round(Math.random() * 10 - 5);
      } while (bx === 0 || by === 0 || (bx === px && by === py));
    };
    newBone();

    const readout = h('div', { class: 'readout' });
    const hint = h('div', { class: 'readout' }, '감자를 끌어서 파 볼 곳에 놓고 “여기 파 보기”를 눌러.');
    const dig = h('button', { class: 'btn primary', type: 'button' }, '여기 파 보기');
    const again = h('button', { class: 'btn ghost', type: 'button', hidden: true }, '감자가 또 숨기기');

    function draw() {
      M.attr(paw, { cx: X(px), cy: Y(py) });
      M.attr(pawLbl, { x: X(px), y: Y(py) - 24 });
      pawLbl.textContent = coord(px, py);
      guides.replaceChildren(
        s('line', { x1: X(0), y1: Y(0), x2: X(px), y2: Y(0), class: 'cp-guide a' }),
        s('line', { x1: X(px), y1: Y(0), x2: X(px), y2: Y(py), class: 'cp-guide b' })
      );
      const lr = px === 0 ? '가로로 0' : px > 0 ? `오른쪽으로 <b class="a">${px}</b>` : `왼쪽으로 <b class="a">${-px}</b>`;
      const ud = py === 0 ? '세로로 0' : py > 0 ? `위로 <b class="b">${py}</b>` : `아래로 <b class="b">${-py}</b>`;
      readout.innerHTML = `분수대(원점)에서 ${lr}, ${ud} → <b><span class="a">${M.fmt(px)}</span>, <span class="b">${M.fmt(py)}</span></b>`;
    }
    const lr = (d) => (d > 0 ? '오른쪽으로' : '왼쪽으로');
    const ud = (d) => (d > 0 ? '위로' : '아래로');
    dig.addEventListener('click', () => {
      if (found) return;
      tries++;
      if (px === bx && py === by) {
        found = true;
        rounds++;
        bone.setAttribute('visibility', 'visible');
        bone.replaceChildren(
          ...[-1, 1].flatMap((sx) => [-1, 1].map((sy) => s('circle', { cx: X(bx) + sx * 16, cy: Y(by) + sy * 5, r: 6, class: 'cp-bone' }))),
          s('rect', { x: X(bx) - 16, y: Y(by) - 5, width: 32, height: 10, rx: 4, class: 'cp-bone' })
        );
        hint.innerHTML = `<b>찾았다!</b> 뼈다귀는 <b>${coord(bx, by)}</b>에 있었어. ${tries}번 만에 성공! 감자가 꼬리를 흔들어.`;
        dig.disabled = true;
        again.hidden = false;
        q.hidden = false;
        M.confetti(40);
        return;
      }
      holes.append(s('circle', { cx: X(px), cy: Y(py), r: 9, class: 'cp-hole' }), s('text', { x: X(px), y: Y(py) + 22, 'text-anchor': 'middle', class: 'cp-hole-lbl' }, coord(px, py)));
      const hx = bx === px ? '<b class="a">가로는 딱 맞아!</b>' : `가로: <b class="a">${lr(bx - px)}</b> 더 가 봐`;
      const hy = by === py ? '<b class="b">세로는 딱 맞아!</b>' : `세로: <b class="b">${ud(by - py)}</b> 더 가 봐`;
      hint.innerHTML = `${tries}번째: 여긴 없어. 킁킁… ${hx}. ${hy}.`;
    });
    again.addEventListener('click', () => {
      found = false;
      tries = 0;
      holes.replaceChildren();
      bone.setAttribute('visibility', 'hidden');
      newBone();
      dig.disabled = false;
      again.hidden = true;
      hint.textContent = '새 뼈다귀를 숨겼어! 이번엔 몇 번 만에 찾을 수 있을까?';
    });
    const moveTo = (p) => {
      const nx = M.clamp(Math.round(p.x / P.unit + P.xmin), -5, 5),
        ny = M.clamp(Math.round(P.ymax - p.y / P.unit), -5, 5);
      if (nx !== px || ny !== py) {
        px = nx;
        py = ny;
        draw();
      }
    };
    M.draggable(paw, svg, { onMove: moveTo });
    svg.addEventListener('click', (e) => {
      if (e.target === paw) return;
      moveTo(M.svgPoint(svg, e));
    });

    const q = checkpoint(
      '뼈다귀 자리를 딱 하나로 정하려면 숫자가 몇 개 필요했어?',
      ['1개면 충분', '2개: 가로로 얼마, 세로로 얼마', '3개 이상'],
      1,
      '맞아! 평면은 가로 방향과 세로 방향이 있으니까, 숫자 <b>두 개</b>가 필요해. 그리고 “가로 먼저, 세로 나중”이라고 순서를 약속해야 헷갈리지 않아.',
      '감자 힌트를 다시 봐. 가로 힌트와 세로 힌트가 따로따로 왔지? 몇 개의 정보가 필요했을까?'
    );

    el.append(
      h('p', { class: 'lead' }, '감자가 잔디밭 칸 어딘가에 뼈다귀를 숨겼어. 감자(주황 동그라미)를 끌거나 칸을 톡 눌러서 옮기고, 파 봐. 감자가 냄새로 힌트를 줄 거야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, h('div', { class: 'row' }, dig, again), hint)),
      q
    );
    draw();
  }

  /* ③ 보기: 사분면과 부호 + 점 찍어 그림 그리기 */
  function pictorial(el, ctx) {
    const P = M.plane({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, width: 360, labelEvery: 2 });
    const { svg, X, Y } = P;
    svg.setAttribute('aria-label', '사분면이 색칠된 좌표평면과 움직이는 점 P');
    const quads = [
      [1, 0, 6, 6, 0],
      [2, -6, 6, 0, 0],
      [3, -6, 0, 0, -6],
      [4, 0, 0, 6, -6],
    ].map(([q, x1, y1, x2, y2]) => s('rect', { x: X(x1), y: Y(y1), width: X(x2) - X(x1), height: Y(y2) - Y(y1), class: `cp-quad q${q}` }));
    const qlbls = [
      [1, 3, 5.2, '제1사분면 (+, +)'],
      [2, -3, 5.2, '제2사분면 (−, +)'],
      [3, -3, -5.6, '제3사분면 (−, −)'],
      [4, 3, -5.6, '제4사분면 (+, −)'],
    ].map(([q, x, y, t]) => s('text', { x: X(x), y: Y(y), 'text-anchor': 'middle', class: 'cp-qlbl' }, t));
    svg.insertBefore(s('g', null, quads), svg.firstChild);
    const targetsG = s('g');
    const pathEl = s('polyline', { class: 'cp-path' });
    const guides = s('g');
    const hp = s('circle', { r: 16, class: 'handle a' });
    const plbl = s('text', { class: 'cp-ptlbl', 'text-anchor': 'middle' });
    svg.append(s('g', null, qlbls), pathEl, targetsG, guides, hp, plbl);

    // 감자 집 그리기: 이 순서대로 점을 찍는다
    const T = [
      [-3, -2, 'A'],
      [3, -2, 'B'],
      [3, 2, 'C'],
      [0, 4, 'D'],
      [-3, 2, 'E'],
    ];
    let k = 0;
    let done = !!ctx.rec.badges.draw;
    let x = 1,
      y = 1;

    const readout = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const signTbl = h('div', { class: 'table-wrap' });
    const reset = h('button', { class: 'btn ghost', type: 'button' }, '그림 다시 그리기');

    function drawTargets() {
      targetsG.replaceChildren(
        ...T.flatMap(([tx, ty, n], i) => [
          s('circle', { cx: X(tx), cy: Y(ty), r: 7, class: 'cp-target' + (i < k ? ' done' : '') }),
          s('text', { x: X(tx) + (tx < 0 ? -10 : 10), y: Y(ty) + (ty > 0 ? -10 : 18), 'text-anchor': tx < 0 ? 'end' : 'start', class: 'cp-tlbl' + (i < k ? ' done' : '') }, i < k ? `${n}${coord(tx, ty)}` : n),
        ])
      );
      const pts = T.slice(0, k).map(([tx, ty]) => `${X(tx)},${Y(ty)}`);
      if (k === T.length) pts.push(`${X(T[0][0])},${Y(T[0][1])}`);
      pathEl.setAttribute('points', pts.join(' '));
      pathEl.classList.toggle('closed', k === T.length);
      const list = T.map(([tx, ty, n], i) => (i < k ? `<s>${n}${coord(tx, ty)}</s>` : i === k ? `<b>${n}${coord(tx, ty)}</b>` : `${n}${coord(tx, ty)}`)).join(' → ');
      mission.innerHTML =
        k === T.length
          ? '<b>미션 완료!</b> 감자 집 완성! 점 다섯 개의 순서쌍만으로 그림 하나를 그렸어. 친구한테 이 숫자만 보내도 똑같은 그림을 그릴 수 있겠지?'
          : `<b>미션</b> 🎨 점 P를 차례로 옮겨서 감자 집을 그려 봐: ${list}`;
      M.keepMath(mission);
    }

    function draw() {
      M.attr(hp, { cx: X(x), cy: Y(y) });
      M.attr(plbl, { x: X(x), y: Y(y) - 24 });
      plbl.textContent = 'P' + coord(x, y);
      guides.replaceChildren(
        s('line', { x1: X(x), y1: Y(y), x2: X(x), y2: Y(0), class: 'cp-guide a' }),
        s('line', { x1: X(x), y1: Y(y), x2: X(0), y2: Y(y), class: 'cp-guide b' }),
        x !== 0 ? s('text', { x: X(x), y: Y(0) + (y > 0 ? 18 : -8), 'text-anchor': 'middle', class: 'cp-tick a' }, M.fmt(x)) : '',
        y !== 0 ? s('text', { x: X(0) + (x > 0 ? -8 : 8), y: Y(y) + 5, 'text-anchor': x > 0 ? 'end' : 'start', class: 'cp-tick b' }, M.fmt(y)) : ''
      );
      const q = quadOf(x, y);
      quads.forEach((r, i) => r.setAttribute('class', `cp-quad q${i + 1} ${q === i + 1 ? 'on' : 'off'}`));
      qlbls.forEach((t, i) => t.setAttribute('class', 'cp-qlbl' + (q === i + 1 ? ' on' : '')));
      const sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '0');
      readout.innerHTML = `P(<b class="a">${M.fmt(x)}</b>, <b class="b">${M.fmt(y)}</b>) → x좌표 부호 <b class="a">${sg(x)}</b>, y좌표 부호 <b class="b">${sg(y)}</b> → <b>${quadName(x, y)}</b>`;
      signTbl.innerHTML =
        '<table class="vt cp-sign"><tr><th>사분면</th><th>x좌표</th><th>y좌표</th></tr>' +
        [
          [1, '+', '+'],
          [2, '−', '+'],
          [3, '−', '−'],
          [4, '+', '−'],
        ]
          .map(([n, a, b]) => `<tr><th>제${n}사분면</th><td class="${q === n ? 'on' : ''}">${a}</td><td class="${q === n ? 'on' : ''}">${b}</td></tr>`)
          .join('') +
        '</table>';
      // 미션 진행
      if (k < T.length && x === T[k][0] && y === T[k][1]) {
        k++;
        drawTargets();
        if (k === T.length && !done) {
          done = true;
          ctx.award('draw');
        }
      }
    }
    const moveTo = (p) => {
      const nx = M.clamp(Math.round(p.x / P.unit + P.xmin), -5, 5),
        ny = M.clamp(Math.round(P.ymax - p.y / P.unit), -5, 5);
      if (nx !== x || ny !== y) {
        x = nx;
        y = ny;
        draw();
      }
    };
    M.draggable(hp, svg, { onMove: moveTo });
    svg.addEventListener('click', (e) => {
      if (e.target === hp) return;
      moveTo(M.svgPoint(svg, e));
    });
    reset.addEventListener('click', () => {
      k = 0;
      drawTargets();
      draw();
    });

    el.append(
      h('p', { class: 'lead' }, 'x축과 y축이 평면을 네 칸(사분면)으로 나눠. 파란 점 P를 끌거나 칸을 눌러 옮기면서, 좌표의 부호와 사분면이 어떻게 짝지어지는지 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, readout, signTbl, reset))
    );
    drawTargets();
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula cp-f',
      html: '<span data-sym="P">P</span>(<span data-sym="a"><i>x</i></span>, <span data-sym="b"><i>y</i></span>)',
    });
    const P = M.plane({ xmin: -2, xmax: 6, ymin: -2, ymax: 5, width: 320, labelEvery: 1 });
    const { svg: fig, X, Y } = P;
    fig.classList.add('linkfig');
    fig.setAttribute('aria-label', '점 P(4, 3)과 원점에서 가는 가로, 세로 길');
    fig.append(
      s('line', { x1: X(0), y1: Y(0), x2: X(4), y2: Y(0), class: 'cp-step x', 'data-sym': 'a' }),
      s('text', { x: X(2), y: Y(0) + 22, 'text-anchor': 'middle', class: 'cp-tick a', 'data-sym': 'a' }, '오른쪽 4'),
      s('line', { x1: X(4), y1: Y(0), x2: X(4), y2: Y(3), class: 'cp-step y', 'data-sym': 'b' }),
      s('text', { x: X(4) + 8, y: Y(1.5), class: 'cp-tick b', 'data-sym': 'b' }, '위로 3'),
      s('circle', { cx: X(0), cy: Y(0), r: 6, class: 'cp-pt o', 'data-sym': 'O' }),
      s('text', { x: X(0) - 8, y: Y(0) - 8, 'text-anchor': 'end', class: 'cp-ptlbl', 'data-sym': 'O' }, 'O'),
      s('circle', { cx: X(4), cy: Y(3), r: 7, class: 'cp-pt', 'data-sym': 'P' }),
      s('text', { x: X(4), y: Y(3) - 14, 'text-anchor': 'middle', class: 'cp-ptlbl', 'data-sym': 'P' }, 'P(4, 3)')
    );
    const note = h('p', { class: 'sym-note' }, '기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        P: '<b>P</b>: 점의 이름. 괄호 안의 두 수를 <b>순서쌍</b>이라고 해. “순서”가 붙은 이유는 자리를 바꾸면 다른 점이 되기 때문이야.',
        a: '<b class="a">x좌표</b> (첫째 자리): 원점 O에서 <b>가로</b>로 얼마나 갔는지. 오른쪽이면 +, 왼쪽이면 −.',
        b: '<b class="b">y좌표</b> (둘째 자리): 원점 O에서 <b>세로</b>로 얼마나 갔는지. 위면 +, 아래면 −.',
        O: '<b>원점 O(0, 0)</b>: 두 축이 만나는 출발점. 모든 위치는 여기서부터 잰다.',
      },
      note
    );
    // 원점 기호는 공식 밖 설명에서 누를 수 있게
    const oBtn = h('span', { class: 'formula inline cp-f', html: '원점 <span data-sym="O">O(0, 0)</span>' });
    M.linkSymbols(oBtn, fig, { O: '<b>원점 O(0, 0)</b>: 두 축이 만나는 출발점. 모든 위치는 여기서부터 잰다.' }, note);

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “(3, 2)와 (2, 3)은 다른 곳”이라고 예측했지? 정답! 첫째 자리는 가로, 둘째 자리는 세로라는 약속이 있으니까, 순서를 바꾸면 다른 점이 돼.'
          : '궁금증 단계 답: (3, 2)는 오른쪽 3·위로 2, (2, 3)은 오른쪽 2·위로 3. 순서를 바꾸면 <b>다른 점</b>이야. 그래서 “순서”쌍이라고 불러.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 기호를 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '점 P는 원점에서 ', h('b', { class: 'a' }, '가로로 x만큼'), ', ', h('b', { class: 'b' }, '세로로 y만큼'), ' 간 곳이다. 가로가 먼저, 세로가 나중.'),
      h('h3', null, '꼭 알아 둘 약속'),
      h(
        'ul',
        { class: 'forms' },
        h('li', null, oBtn, ': 두 축이 만나는 점'),
        h('li', { html: 'x축 위의 점은 <span class="formula inline">(<i>a</i>, 0)</span>, y축 위의 점은 <span class="formula inline">(0, <i>b</i>)</span>. 축 위의 점은 어느 사분면에도 속하지 않아.' }),
        h('li', { html: '부호만 보면 사분면이 보여: 제1 (+, +), 제2 (−, +), 제3 (−, −), 제4 (+, −). 시계 반대 방향으로 1→2→3→4.' }),
        h('li', { html: '점 <span class="formula inline">(<i>a</i>, <i>b</i>)</span>와 <span class="formula inline">(−<i>a</i>, −<i>b</i>)</span>는 원점을 사이에 두고 정반대에 있어.' })
      ),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 좌표평면 위에 규칙대로 점을 찍으면 그래프가 돼. 정비례·반비례 그래프(Lv4), 일차함수(Lv5)로!')
    );
    pick(null);
  }

  M.concepts['L4-06'] = {
    prereq: ['L4-02'],
    steps: {
      hook: { goal: '숫자 두 개로 장소를 알려주는 방법을 생각해 봐.', render: hook },
      concrete: { goal: '감자가 숨긴 뼈다귀를 직접 찾아 봐. 힌트가 어떻게 오는지 잘 봐.', render: concrete },
      pictorial: { goal: '부호와 사분면을 짝지어 보고, 점만 찍어서 그림을 그려. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '순서쌍 (x, y)의 두 자리가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “좌표 (2, 5)랑 (5, 2)는 숫자가 똑같은데 왜 다른 점이야?”라고 물어. 좌표가 어떻게 위치를 알려주는지 설명해 줘.',
      starter: '좌표는 원점에서 출발해서…',
      keyIdeas: [
        '평면에는 가로와 세로 두 방향이 있어서, 위치 하나를 정하려면 수가 두 개 필요하다',
        '첫째 수는 원점에서 가로(x)로, 둘째 수는 세로(y)로 간 거리이고 순서가 정해져 있어서 바꾸면 다른 점이 된다',
        '오른쪽·위는 +, 왼쪽·아래는 −라서 두 좌표의 부호만 보면 어느 사분면에 있는지 알 수 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'choice', q: '점 (−3, 5)는 어느 사분면 위에 있을까?', options: ['제1사분면', '제2사분면', '제3사분면', '제4사분면'], answer: 1, hint: 'x좌표는 −, y좌표는 +. 왼쪽 위야.', why: '(−, +)는 왼쪽 위, 제2사분면.' },
      { id: 'p2', badge: 'calc', type: 'num', q: '점 (4, −2)에서 왼쪽으로 6칸, 위로 3칸 옮긴 점의 x좌표는?', answer: -2, hint: '왼쪽으로 가면 x좌표가 줄어.', why: 'x: 4 − 6 = −2 (y는 −2 + 3 = 1), 옮긴 점은 (−2, 1).' },
      { id: 'p3', badge: 'calc', type: 'choice', q: 'x축 위에 있고, 원점에서 오른쪽으로 5만큼 떨어진 점은?', options: ['(5, 0)', '(0, 5)', '(5, 5)', '(−5, 0)'], answer: 0, hint: 'x축 위의 점은 세로로 하나도 안 움직였어.', why: '가로로 +5, 세로로 0 → (5, 0).' },
      { id: 'p4', badge: 'calc', type: 'num', q: '세 점 A(1, 1), B(5, 1), C(5, 4)를 이은 삼각형의 넓이는?', answer: 6, hint: 'AB는 가로선, BC는 세로선이야. 길이를 칸 수로 세 봐.', why: '밑변 AB = 5 − 1 = 4, 높이 BC = 4 − 1 = 3 → ½ × 4 × 3 = 6' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '학교를 원점, 동쪽을 x축의 +, 북쪽을 y축의 + 방향으로 정했어(1칸 = 1 km). 서현이네 집이 학교에서 서쪽으로 3 km, 남쪽으로 2 km라면 집의 좌표는?', options: ['(3, 2)', '(−3, −2)', '(−2, −3)', '(3, −2)'], answer: 1, hint: '서쪽은 x의 − 방향, 남쪽은 y의 − 방향.', why: '가로(서쪽) −3, 세로(남쪽) −2 → (−3, −2), 제3사분면.' },
      { id: 'p6', badge: 'apply', type: 'choice', q: '점 P(a, b)가 제2사분면 위에 있어. 그럼 점 Q(b, a)는 어느 사분면 위에 있을까?', options: ['제1사분면', '제2사분면', '제3사분면', '제4사분면'], answer: 3, hint: '제2사분면이면 a < 0, b > 0. Q는 자리를 바꿨어.', why: 'a < 0, b > 0 이니 Q(b, a)는 (+, −) → 제4사분면.' },
      { id: 'p7', badge: 'apply', type: 'num', q: '감자 집 울타리의 네 모서리가 (−2, −1), (4, −1), (4, 3), (−2, 3)인 직사각형이야. 1칸이 1 m라면 울타리 전체 길이는 몇 m?', answer: 20, unit: 'm', hint: '가로 길이는 x좌표의 차, 세로 길이는 y좌표의 차.', why: '가로 4 − (−2) = 6, 세로 3 − (−1) = 4 → 둘레 2 × (6 + 4) = 20 m' },
    ],
  };
})();
