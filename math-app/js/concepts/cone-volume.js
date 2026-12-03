/* Lv4-10 뿔의 부피 V = ⅓ × 밑넓이 × 높이 */
(function () {
  const { h, s } = M;

  const CSS = `
.cv-glass { fill: none; stroke: var(--ink); stroke-width: 2.5; stroke-linejoin: round; }
.cv-glass-back { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
.cv-water { fill: var(--fill-a); stroke: none; }
.cv-water-top { fill: var(--fill-a); stroke: var(--A); stroke-width: 1.5; }
.cv-stream { stroke: var(--A); stroke-width: 4; stroke-linecap: round; opacity: .7; }
.cv-mark { stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 4 4; }
.cv-mark-t { font-size: 12px; fill: var(--muted); }
.cv-cone { cursor: grab; }
.cv-cone .cv-shell { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2.5; stroke-linejoin: round; }
.cv-cone.dragging .cv-shell { stroke-width: 4; }
.cv-grip { fill: var(--card); stroke: var(--hi); stroke-width: 3; }
.cv-grip-t { font: 700 12px var(--font-ui); fill: var(--hi); pointer-events: none; }
.cv-drop { fill: none; stroke: var(--hi); stroke-width: 2; stroke-dasharray: 6 5; }
.cv-spill { fill: var(--A); opacity: .55; }
.cv-lbl { font: 700 14px var(--font-ui); fill: var(--ink); }
.cv-face { stroke-width: 1.5; stroke-linejoin: round; }
.cv-face.p1 { fill: var(--fill-a); stroke: var(--A); }
.cv-face.p2 { fill: var(--fill-b); stroke: var(--B); }
.cv-face.p3 { fill: var(--fill-c); stroke: var(--C); }
.cv-cube { fill: none; stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 5 4; }
.cv-prism { fill: var(--fill-c); stroke: var(--C); stroke-width: 2; stroke-linejoin: round; }
.cv-pyr { fill: var(--fill-b); stroke: var(--B); stroke-width: 2; stroke-linejoin: round; }
.cv-hidden { fill: none; stroke: var(--muted); stroke-width: 1.2; stroke-dasharray: 4 4; }
.cv-base { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.cv-h { stroke: var(--hi); stroke-width: 2.5; stroke-dasharray: 6 4; }
.cv-ht { font: italic 700 16px var(--font-math); fill: var(--hi); }
.cv-dim { font: 600 13px var(--font-ui); fill: var(--muted); }
.cv-f [data-sym="third"] { color: var(--C); }
.cv-f [data-sym="S"] { color: var(--A); }
.cv-f [data-sym="h"] { color: var(--hi); }
.cv-f [data-sym="V"] { color: var(--B); }
.cv-f .frac { font-size: .7em; }
.cv-row { display: flex; flex-wrap: wrap; gap: 8px; }
.cv-ice { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2.5; }
.cv-scoop { fill: var(--fill-b); stroke: var(--B); stroke-width: 2; }
`;
  if (!document.getElementById('cv-style')) document.head.append(h('style', { id: 'cv-style', text: CSS }));

  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const pts = (arr) => arr.map((p) => p.map((v) => +v.toFixed(1)).join(',')).join(' ');
  /** 등각 투영: x, y는 바닥 평면(화면 앞쪽으로 커짐), z는 위로 */
  const isoF = (ox, oy, S) => ([x, y, z]) => [ox + (x - y) * 0.866 * S, oy + (x + y) * 0.5 * S - z * S];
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
              html: o,
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.innerHTML = i === right ? okMsg : noMsg;
                M.keepMath(ans);
              },
            }
          )
        )
      ),
      ans
    );
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    el.append(
      h('p', { class: 'lead' }, '아이스크림 가게에서 컵(원기둥)이랑 콘(원뿔)의 입구 크기와 높이가 똑같대. 그런데 컵은 4,500원, 콘은 2,000원. 콘을 사는 게 이득일까?'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '360px', width: '100%', justifySelf: 'center' } },
        s(
          'svg',
          { viewBox: '0 0 320 200', class: 'illus', role: 'img', 'aria-label': '밑면과 높이가 같은 원기둥 컵과 원뿔 콘' },
          s('path', { d: 'M40 50 L40 170 A50 12 0 0 0 140 170 L140 50', class: 'cv-ice' }),
          s('ellipse', { cx: 90, cy: 50, rx: 50, ry: 12, class: 'cv-scoop' }),
          s('text', { x: 90, y: 195, 'text-anchor': 'middle', class: 'lbl' }, '컵 4,500원'),
          s('polygon', { points: '180,50 280,50 230,170', class: 'cv-ice' }),
          s('ellipse', { cx: 230, cy: 50, rx: 50, ry: 12, class: 'cv-scoop' }),
          s('text', { x: 230, y: 195, 'text-anchor': 'middle', class: 'lbl' }, '콘 2,000원'),
          s('line', { x1: 300, y1: 50, x2: 300, y2: 170, class: 'cv-h' }),
          s('line', { x1: 20, y1: 50, x2: 20, y2: 170, class: 'cv-h' }),
          s('text', { x: 306, y: 115, class: 'cv-ht' }, 'h'),
          s('text', { x: 6, y: 115, class: 'cv-ht' }, 'h')
        )
      ),
      h('p', null, '콘은 아래로 갈수록 뾰족하니까 컵보다 덜 들어가는 건 분명해. 그럼 얼마나 덜 들어갈까? 절반일까?')
    );
    M.predict(el, ctx, 'guess', '밑면과 높이가 같은 원뿔 콘에 물을 가득 담아 원기둥 컵에 부으면, 몇 번 부어야 컵이 가득 찰까?', ['2번', '3번', '4번', '1번이면 충분']);
  }

  /* ② 만지기: 물 붓기 실험 */
  function concrete(el, ctx) {
    const W = 100,
      H = 130;
    const CX = 270,
      CT = 180,
      CB = CT + H; // 원기둥 가운데 x, 윗면 y, 바닥 y
    const HOME = [90, 180]; // 원뿔 입구 가운데 (집)
    const POUR = [CX, 34];
    const svg = s('svg', { viewBox: '0 0 360 345', role: 'img', 'aria-label': '원뿔 깔때기와 원기둥 컵' });
    const water = s('g');
    const marks = s('g');
    for (let k = 1; k <= 3; k++) {
      const y = CB - (H * k) / 3;
      marks.append(s('line', { x1: CX - W / 2, x2: CX + W / 2, y1: y, y2: y, class: 'cv-mark' }), s('text', { x: CX + W / 2 + 4, y: y + 4, class: 'cv-mark-t' }, `${k}/3`));
    }
    const glass = s('path', { d: `M${CX - W / 2} ${CT} L${CX - W / 2} ${CB} A${W / 2} 10 0 0 0 ${CX + W / 2} ${CB} L${CX + W / 2} ${CT}`, class: 'cv-glass' });
    const rim = s('ellipse', { cx: CX, cy: CT, rx: W / 2, ry: 10, class: 'cv-glass' });
    const back = s('ellipse', { cx: CX, cy: CB, rx: W / 2, ry: 10, class: 'cv-glass-back' });
    const stream = s('line', { class: 'cv-stream', visibility: 'hidden' });
    const spill = s('g');
    const drop = s('rect', { x: CX - 70, y: 4, width: 140, height: 160, rx: 14, class: 'cv-drop' });
    // 원뿔 (입구 가운데 기준 좌표)
    const cone = s('g', { class: 'cv-cone' });
    const coneWater = s('polygon', { class: 'cv-water' });
    const coneTop = s('ellipse', { rx: W / 2, ry: 10, class: 'cv-water-top' });
    cone.append(s('polygon', { points: `${-W / 2},0 ${W / 2},0 0,${H}`, class: 'cv-shell' }), coneWater, coneTop, s('ellipse', { rx: W / 2, ry: 10, class: 'cv-glass', style: 'fill:none' }), s('circle', { cx: 0, cy: 46, r: 20, class: 'cv-grip' }), s('text', { x: 0, y: 50, 'text-anchor': 'middle', class: 'cv-grip-t' }, '끌기'));
    svg.append(back, water, marks, glass, rim, spill, drop, stream, cone, s('text', { x: CX, y: CB + 18 + 6, 'text-anchor': 'middle', class: 'cv-lbl' }, '원기둥 컵'), s('text', { x: HOME[0], y: CB + 24, 'text-anchor': 'middle', class: 'cv-lbl' }, '원뿔 깔때기'));

    let pos = [...HOME],
      f = 1, // 원뿔 안 물의 높이 비율
      level = 0, // 원기둥 물 높이 비율
      pours = 0,
      busy = false,
      grab = [0, 0];
    const readout = h('div', { class: 'readout' });
    const pourBtn = h('button', { class: 'btn primary', type: 'button' }, '한 번 붓기');
    const resetBtn = h('button', { class: 'btn ghost', type: 'button' }, '컵 비우기');

    function drawCone() {
      cone.setAttribute('transform', `translate(${pos[0]} ${pos[1]})`);
      const y = H * (1 - f),
        hw = (W / 2) * f;
      coneWater.setAttribute('points', f > 0.01 ? `${-hw},${y} ${hw},${y} 0,${H}` : '');
      M.attr(coneTop, { cy: y, rx: Math.max(hw, 0.01), ry: 10 * f, visibility: f > 0.01 ? 'visible' : 'hidden' });
    }
    function drawCup() {
      const L = Math.min(level, 1);
      const y = CB - H * L;
      water.replaceChildren(
        ...(L > 0.005 ? [s('path', { d: `M${CX - W / 2} ${y} L${CX - W / 2} ${CB} A${W / 2} 10 0 0 0 ${CX + W / 2} ${CB} L${CX + W / 2} ${y} Z`, class: 'cv-water' }), s('ellipse', { cx: CX, cy: y, rx: W / 2, ry: 10, class: 'cv-water-top' })] : [])
      );
      spill.replaceChildren(
        ...(level > 1.001
          ? [s('path', { d: `M${CX + W / 2} ${CT} q 12 4 10 40 q -2 50 8 ${H - 30} l -24 0 q 8 -60 2 -${H - 40} z`, class: 'cv-spill' }), s('ellipse', { cx: CX + W / 2 + 8, cy: CB + 10, rx: 26, ry: 6, class: 'cv-spill' })]
          : [])
      );
    }
    function say() {
      const k = Math.min(pours, 3);
      readout.innerHTML =
        pours === 0
          ? '원뿔 깔때기를 컵 위 점선 칸으로 끌어다 놓으면 물이 쏟아져. (버튼으로 부어도 돼)'
          : pours < 3
            ? `<b>${pours}번</b> 부었어 → 컵의 <b class="a">${pours}/3</b>까지 찼어. 원뿔 한 번 = 컵 높이의 1/3!`
            : pours === 3
              ? '<b>3번</b> 만에 딱 가득! <b>원뿔 3개 = 원기둥 1개</b>. 그러니까 원뿔 하나는 원기둥의 <b class="a">1/3</b>.'
              : `${pours}번째는 넘쳐흘렀어! 3번이면 이미 가득이었지. “컵 비우기”로 다시 해 봐.`;
      M.keepMath(readout);
    }

    async function pour() {
      if (busy) return;
      busy = true;
      pourBtn.disabled = true;
      const from = [...pos];
      await M.tween(350, (k) => {
        pos = [from[0] + (POUR[0] - from[0]) * k, from[1] + (POUR[1] - from[1]) * k];
        drawCone();
      });
      M.attr(stream, { x1: POUR[0], y1: POUR[1] + H, x2: CX, y2: CB - H * Math.min(level, 1), visibility: 'visible' });
      const start = level;
      await M.tween(1100, (k) => {
        f = 1 - k;
        level = start + (1 - f ** 3) / 3;
        drawCone();
        drawCup();
        M.attr(stream, { y2: CB - H * Math.min(level, 1) });
      });
      level = start + 1 / 3;
      if (Math.abs(level - Math.round(level * 3) / 3) < 1e-6) level = Math.round(level * 3) / 3;
      stream.setAttribute('visibility', 'hidden');
      pours++;
      drawCup();
      say();
      if (pours === 3) {
        q.hidden = false;
        M.confetti(30);
      }
      // 집으로 돌아가서 다시 채우기
      await M.tween(350, (k) => {
        pos = [POUR[0] + (HOME[0] - POUR[0]) * k, POUR[1] + (HOME[1] - POUR[1]) * k];
        drawCone();
      });
      await M.tween(300, (k) => {
        f = k;
        drawCone();
      });
      busy = false;
      pourBtn.disabled = false;
    }

    M.draggable(cone, svg, {
      onStart: (p) => (grab = [p.x - pos[0], p.y - pos[1]]),
      onMove: (p) => {
        if (busy) return;
        pos = [M.clamp(p.x - grab[0], 50, 310), M.clamp(p.y - grab[1], 10, 190)];
        drawCone();
      },
      onEnd: () => {
        if (busy) return;
        const apex = [pos[0], pos[1] + H];
        if (apex[0] > CX - 70 && apex[0] < CX + 70 && apex[1] < CT + 10) pour();
        else
          M.tween(250, (k) => {
            pos = [pos[0] + (HOME[0] - pos[0]) * k, pos[1] + (HOME[1] - pos[1]) * k];
            drawCone();
          });
      },
    });
    pourBtn.addEventListener('click', pour);
    resetBtn.addEventListener('click', () => {
      if (busy) return;
      level = 0;
      pours = 0;
      drawCup();
      say();
    });

    const q = checkpoint(
      '밑면과 높이가 같을 때, 원뿔 하나의 부피는 원기둥의 몇 분의 몇일까?',
      ['1/2', '1/3', '1/4'],
      1,
      '맞아! 3번 부어서 가득 찼으니 원뿔은 원기둥의 <b>1/3</b>. 원기둥 부피 = 밑넓이 × 높이였으니까, 원뿔 부피 = <b>⅓ × 밑넓이 × 높이</b>.',
      '몇 번 부어서 컵이 가득 찼는지 다시 세어 봐.'
    );

    el.append(
      h('p', { class: 'lead' }, '왼쪽 원뿔 깔때기에 물이 가득 있어. 깔때기를 끌어서 오른쪽 원기둥 컵 위(점선 칸)에 놓아 봐. 입구 크기도, 높이도 똑같아. 몇 번 부어야 가득 찰까?'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, h('div', { class: 'cv-row' }, pourBtn, resetBtn))),
      q
    );
    drawCone();
    drawCup();
    say();
  }

  /* ③ 보기: 정육면체 = 사각뿔 3개 + 높이 맞추기 미션 */
  function pictorial(el, ctx) {
    /* (A) 정육면체 쪼개기 */
    const S = 110;
    const iso = isoF(180, 120, S);
    const cubeSvg = s('svg', { viewBox: '0 0 360 330', role: 'img', 'aria-label': '정육면체를 똑같은 사각뿔 3개로 나눈 그림' });
    const cubeG = s('g');
    cubeSvg.append(cubeG);
    let t = 0,
      a = 3;
    const P = [0, 0, 1]; // 세 뿔이 함께 쓰는 꼭짓점(맨 위 뒤쪽)
    const PYR = [
      { base: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], dir: [0, 0, -1], cls: 'p1' },
      { base: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], dir: [1, 0, 0], cls: 'p2' },
      { base: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], dir: [0, 1, 0], cls: 'p3' },
    ];
    const cubeOut = h('div', { class: 'readout' });
    const sideSl = M.slider({ id: 'cv-a', sym: 'a', label: '한 모서리', min: 1, max: 6, step: 1, value: a, color: '--A', fmt: (v) => String(v), onInput: (v) => ((a = v), drawCube()) });
    const splitBtn = h('button', { class: 'btn primary', type: 'button' }, '세 조각으로 나누기');

    function drawCube() {
      const kids = [];
      const C = [
        [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
        [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
      ].map(iso);
      if (t > 0.02)
        [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => kids.push(s('line', { x1: C[i][0], y1: C[i][1], x2: C[j][0], y2: C[j][1], class: 'cv-cube' })));
      // 그리는 순서: 바닥 뿔 → 오른쪽 → 왼쪽
      PYR.forEach((py) => {
        const off = py.dir.map((d) => d * 0.42 * t);
        const mv = (q) => iso([q[0] + off[0], q[1] + off[1], q[2] + off[2]]);
        const B = py.base.map(mv);
        const A = mv(P);
        kids.push(s('polygon', { points: pts(B), class: `cv-face ${py.cls}` }));
        for (let i = 0; i < 4; i++) kids.push(s('polygon', { points: pts([A, B[i], B[(i + 1) % 4]]), class: `cv-face ${py.cls}` }));
      });
      cubeG.replaceChildren(...kids);
      const v = a ** 3;
      cubeOut.innerHTML = `정육면체 부피 = ${a} × ${a} × ${a} = <b>${v}</b><br>똑같은 사각뿔 3개로 나뉘니까 뿔 하나 = ${v} ÷ 3 = <b class="b">${M.fmt(v / 3)}</b><br>뿔 하나의 밑넓이 ${a}² = ${a * a}, 높이 ${a} → ⅓ × ${a * a} × ${a} = <b class="b">${M.fmt(v / 3)}</b>`;
      M.keepMath(cubeOut);
    }
    splitBtn.addEventListener('click', async () => {
      splitBtn.disabled = true;
      const from = t,
        to = t < 0.5 ? 1 : 0;
      await M.tween(900, (k) => {
        t = from + (to - from) * k;
        drawCube();
      });
      splitBtn.disabled = false;
      splitBtn.textContent = to ? '다시 합치기' : '세 조각으로 나누기';
    });

    /* (B) 미션: 사각기둥과 부피가 같은 사각뿔 */
    const B = 3,
      PH = 4;
    let hh = 4,
      done = !!ctx.rec.badges.draw;
    const S2 = 15;
    const misSvg = s('svg', { viewBox: '0 0 330 330', role: 'img', 'aria-label': '사각기둥과 높이를 바꿀 수 있는 사각뿔' });
    const misG = s('g');
    misSvg.append(misG);
    const mission = h('div', { class: 'mission' });
    const meter = h('div', { class: 'meter' });
    const misOut = h('div', { class: 'readout' });
    const hSl = M.slider({ id: 'cv-h', sym: 'h', label: '뿔의 높이', min: 1, max: 15, step: 1, value: hh, color: '--B', fmt: (v) => String(v), onInput: (v) => ((hh = v), drawMis()) });

    function drawMis() {
      const isoP = isoF(85, 260, S2);
      const isoQ = isoF(240, 260, S2);
      const box = (f, hgt, cls) => {
        const p = (x, y, z) => f([x, y, z]);
        return [
          s('polygon', { points: pts([p(0, 0, hgt), p(B, 0, hgt), p(B, B, hgt), p(0, B, hgt)]), class: cls }),
          s('polygon', { points: pts([p(B, 0, 0), p(B, B, 0), p(B, B, hgt), p(B, 0, hgt)]), class: cls }),
          s('polygon', { points: pts([p(0, B, 0), p(B, B, 0), p(B, B, hgt), p(0, B, hgt)]), class: cls }),
        ];
      };
      const pyr = (f, hgt) => {
        const p = (x, y, z) => f([x, y, z]);
        const A = p(B / 2, B / 2, hgt);
        const b = [p(0, 0, 0), p(B, 0, 0), p(B, B, 0), p(0, B, 0)];
        return [
          s('polyline', { points: pts([b[3], b[0], b[1]]), class: 'cv-hidden' }),
          s('line', { x1: A[0], y1: A[1], x2: b[0][0], y2: b[0][1], class: 'cv-hidden' }),
          s('polygon', { points: pts([A, b[1], b[2]]), class: 'cv-pyr' }),
          s('polygon', { points: pts([A, b[2], b[3]]), class: 'cv-pyr' }),
        ];
      };
      const tq = isoQ([B / 2, B / 2, hh]);
      misG.replaceChildren(
        ...box(isoP, PH, 'cv-prism'),
        s('text', { x: 85, y: 318, 'text-anchor': 'middle', class: 'cv-dim' }, `사각기둥 높이 ${PH}`),
        ...pyr(isoQ, hh),
        s('text', { x: 240, y: 318, 'text-anchor': 'middle', class: 'cv-dim' }, `사각뿔 높이 ${hh}`),
        s('text', { x: tq[0] + 10, y: tq[1] + 4, class: 'cv-ht' }, 'h')
      );
      const Vp = B * B * PH,
        Vq = (B * B * hh) / 3;
      const max = Math.max(Vp, Vq, 1);
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', null, '기둥'), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: (Vp / max) * 100 + '%' } })), h('output', null, Vp)),
        h('div', { class: 'bar-row' }, h('span', null, '뿔'), h('div', { class: 'bar' }, h('i', { class: 'seg b', style: { width: (Vq / max) * 100 + '%' } })), h('output', null, M.fmt(Vq)))
      );
      misOut.innerHTML = `기둥: ${B * B} × ${PH} = <b class="c">${Vp}</b><br>뿔: ⅓ × ${B * B} × ${hh} = <b class="b">${M.fmt(Vq)}</b>${hh === PH ? ' (높이가 같으면 딱 ⅓!)' : ''}`;
      M.keepMath(misOut);
      if (!done && Vq === Vp) {
        done = true;
        ctx.award('draw');
      }
      mission.innerHTML = done
        ? `<b>미션 완료!</b> 밑넓이가 같을 때 뿔이 기둥과 부피가 같으려면 높이가 <b>3배</b>(4 → 12)여야 해. ⅓을 높이 3배로 메운 거지.`
        : '<b>미션</b> 🎨 밑면이 3×3으로 같은 두 입체야. 뿔의 높이를 바꿔서 <b>사각뿔의 부피를 사각기둥(높이 4)과 똑같게</b> 만들어 봐.';
      M.keepMath(mission);
    }

    el.append(
      h('p', { class: 'lead' }, '원뿔이 원기둥의 ⅓인 걸 물로 확인했지? 이번엔 정육면체를 잘라서 ⅓이 어디서 나오는지 눈으로 보자.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, cubeSvg), h('div', { class: 'controls' }, splitBtn, sideSl, cubeOut, h('p', { class: 'muted small' }, '세 뿔 모두 밑면이 정육면체의 한 면, 꼭짓점이 맨 위 뒤쪽 한 점이야. 모양과 크기가 완전히 같아.'))),
      h('h3', null, '높이 맞추기'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, misSvg), h('div', { class: 'controls' }, mission, hSl, meter, misOut))
    );
    drawCube();
    drawMis();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula cv-f',
      html: `<span data-sym="V"><i>V</i></span> = <span data-sym="third">${frac(1, 3)}</span> × <span data-sym="S"><i>S</i></span> × <span data-sym="h"><i>h</i></span>`,
    });
    const B = 4,
      HH = 5;
    const iso = isoF(150, 205, 26);
    const p = (x, y, z) => iso([x, y, z]);
    const b = [p(0, 0, 0), p(B, 0, 0), p(B, B, 0), p(0, B, 0)];
    const t = [p(0, 0, HH), p(B, 0, HH), p(B, B, HH), p(0, B, HH)];
    const A = p(B / 2, B / 2, HH),
      O = p(B / 2, B / 2, 0);
    const fig = s(
      'svg',
      { viewBox: '30 50 240 300', class: 'linkfig', role: 'img', 'aria-label': '사각기둥 안에 든 같은 밑면, 같은 높이의 사각뿔' },
      s('polygon', { points: pts(b), class: 'cv-base', 'data-sym': 'S' }),
      s('g', { 'data-sym': 'third' }, s('polygon', { points: pts(t), class: 'cv-hidden' }), [0, 1, 2, 3].map((i) => s('line', { x1: b[i][0], y1: b[i][1], x2: t[i][0], y2: t[i][1], class: 'cv-hidden' }))),
      s('g', { 'data-sym': 'V' }, s('polygon', { points: pts([A, b[1], b[2]]), class: 'cv-pyr' }), s('polygon', { points: pts([A, b[2], b[3]]), class: 'cv-pyr' }), s('line', { x1: A[0], y1: A[1], x2: b[0][0], y2: b[0][1], class: 'cv-hidden' })),
      s('line', { x1: A[0], y1: A[1], x2: O[0], y2: O[1], class: 'cv-h', 'data-sym': 'h' }),
      s('text', { x: A[0] + 8, y: (A[1] + O[1]) / 2, class: 'cv-ht', 'data-sym': 'h' }, 'h'),
      s('text', { x: b[2][0], y: b[2][1] + 24, 'text-anchor': 'middle', class: 'cv-dim', 'data-sym': 'S' }, '밑넓이 S'),
      s('text', { x: t[0][0], y: t[0][1] - 10, 'text-anchor': 'middle', class: 'cv-dim', 'data-sym': 'third' }, '같은 밑면·높이의 기둥')
    );
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        V: '<b class="b">V</b>: 뿔의 부피 (주황 사각뿔).',
        third: '<b class="c">⅓</b>: 밑면과 높이가 같은 <b>기둥</b>(점선)의 3분의 1이라는 뜻. 물 붓기 3번, 정육면체 = 뿔 3개!',
        S: '<b class="a">S</b>: 밑넓이. 사각뿔이면 사각형 넓이, 원뿔이면 πr².',
        h: '<b>h</b>: 높이. 꼭짓점에서 밑면에 <b>수직으로</b> 내린 길이야. 비스듬한 모서리 길이가 아니야!',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “3번”이라고 예측했지? 정답! 그래서 콘의 양은 컵의 ⅓. 컵 4,500원의 ⅓은 1,500원이니, 2,000원짜리 콘은 오히려 비싼 셈이야.'
          : '궁금증 단계의 답: <b>3번</b>. 콘은 컵의 ⅓만 담겨. 컵 4,500원의 ⅓은 1,500원이니까, 2,000원짜리 콘은 양으로 따지면 오히려 비싼 셈!';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '뿔의 부피는 밑면과 높이가 같은 ', h('b', { class: 'c' }, '기둥 부피의 3분의 1'), '이다. 기둥 = 밑넓이 × 높이니까, 뿔 = ⅓ × 밑넓이 × 높이.'),
      h('h3', null, '같은 공식, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '각뿔: <span class="formula inline"><i>V</i> = ⅓ × (밑면 다각형 넓이) × <i>h</i></span>' }),
        h('li', { html: '원뿔: <span class="formula inline"><i>V</i> = ⅓ × π<i>r</i><sup>2</sup> × <i>h</i></span>' }),
        h('li', { html: '기둥과 비교: <span class="formula inline">기둥 = <i>S</i> × <i>h</i></span>, <span class="formula inline">뿔 = ⅓ × <i>S</i> × <i>h</i></span>. 밑면 모양이 달라도 늘 ⅓이야.' })
      ),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 원뿔의 옆면을 펼치면 부채꼴(Lv4)! 그리고 닮은 입체의 부피비 k³(Lv5)으로 이어져.')
    );
    pick(null);
  }

  M.concepts['L4-10'] = {
    prereq: ['L3-09', 'L3-08'],
    steps: {
      hook: { goal: '컵과 콘, 어느 쪽이 이득일지 예측해 봐.', render: hook },
      concrete: { goal: '원뿔로 물을 떠서 원기둥에 직접 부어 봐. 몇 번 만에 가득 찰까?', render: concrete },
      pictorial: { goal: '정육면체를 뿔 3개로 나눠 보고, 뿔의 높이를 맞춰 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '⅓, 밑넓이, 높이가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “뿔의 부피 공식에 왜 ⅓이 붙어? ½이면 안 돼?”라고 물어. 왜 ⅓인지 설명해 줘.',
      starter: '밑면과 높이가 같은 기둥이랑 비교하면…',
      keyIdeas: [
        '뿔은 밑면과 높이가 같은 기둥과 비교해야 하고, 기둥의 부피는 밑넓이 × 높이이다',
        '밑면과 높이가 같은 뿔로 물을 부으면 3번 만에 기둥이 가득 차고, 정육면체는 똑같은 사각뿔 3개로 나뉜다. 그래서 뿔은 기둥의 ⅓',
        '위로 갈수록 좁아져서 절반(½)보다 훨씬 적게 담기며, 밑면 모양(원, 다각형)과 상관없이 늘 ⅓ × 밑넓이 × 높이이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '밑넓이가 30 cm², 높이가 8 cm인 각뿔의 부피는?', answer: 80, unit: 'cm³', hint: '⅓ × 밑넓이 × 높이', why: '⅓ × 30 × 8 = 80 cm³' },
      { id: 'p2', badge: 'calc', type: 'num', q: '밑면이 한 변 6 cm인 정사각형이고 높이가 10 cm인 사각뿔의 부피는?', answer: 120, unit: 'cm³', hint: '밑넓이는 6 × 6.', why: '⅓ × 36 × 10 = 120 cm³' },
      { id: 'p3', badge: 'calc', type: 'num', q: '밑면의 반지름이 3 cm, 높이가 7 cm인 원뿔의 부피는 몇 π cm³?', answer: 21, unit: 'π cm³', hint: '밑넓이는 π × 3².', why: '⅓ × 9π × 7 = 21π cm³' },
      { id: 'p4', badge: 'calc', type: 'num', q: '부피가 48 cm³이고 밑넓이가 12 cm²인 각뿔의 높이는?', answer: 12, unit: 'cm', hint: '⅓ × 12 × h = 48', why: '4 × h = 48 → h = 12 cm' },
      { id: 'p5', badge: 'apply', type: 'num', q: '원기둥 통에 든 아이스크림을, 밑면과 높이가 통과 같은 원뿔 콘에 가득가득 나눠 담으려고 해. 콘 몇 개를 채울 수 있을까?', answer: 3, unit: '개', hint: '원뿔은 같은 밑면, 같은 높이 원기둥의 몇 분의 몇?', why: '원뿔 = 원기둥의 ⅓이므로 콘 3개.' },
      { id: 'p6', badge: 'apply', type: 'num', q: '밑면 한 변 4 cm, 높이 6 cm인 사각뿔 초콜릿을 녹여서, 밑면이 같은(4 cm × 4 cm) 사각기둥 틀에 부었어. 초콜릿 높이는 몇 cm가 될까?', answer: 2, unit: 'cm', hint: '초콜릿 부피는 그대로야. 먼저 사각뿔 부피를 구해.', why: '부피 ⅓ × 16 × 6 = 32 cm³. 16 × 높이 = 32 → 2 cm (높이 6의 ⅓)' },
      { id: 'p7', badge: 'apply', type: 'num', q: '반지름 6 cm, 높이 12 cm인 원뿔 깔때기에 물을 가득 채웠다가, 반지름이 6 cm인 원기둥 컵에 모두 부었어. 컵의 물 높이는 몇 cm?', answer: 4, unit: 'cm', hint: '밑면이 같으니까 높이가 몇 분의 몇이 될까?', why: '물 부피 ⅓ × 36π × 12 = 144π. 36π × 높이 = 144π → 4 cm' },
    ],
  };
})();
