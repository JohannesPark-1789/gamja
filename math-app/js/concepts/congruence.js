/* Lv5-8 삼각형의 합동조건 SSS, SAS, ASA */
(function () {
  const { h, s } = M;

  const CSS = `
.cg-rod { stroke-width: 9; stroke-linecap: round; }
.cg-rod.a { stroke: var(--A); } .cg-rod.b { stroke: var(--B); } .cg-rod.c { stroke: var(--C); }
.cg-pin { fill: var(--card); stroke: var(--ink); stroke-width: 2.5; }
.cg-trace { fill: none; stroke-width: 1.5; stroke-dasharray: 4 6; opacity: .7; }
.cg-trace.a { stroke: var(--A); } .cg-trace.b { stroke: var(--B); }
.cg-fill { fill: var(--fill-c); stroke: none; }
.cg-fill.two { fill: var(--fill-b); }
.cg-ghost { fill: none; stroke: var(--muted); stroke-width: 2; stroke-dasharray: 6 5; }
.cg-vl { font: italic 700 17px var(--font-math); fill: var(--ink); }
.cg-len { font: 700 18px var(--font-math); }
.cg-len.a { fill: var(--A); } .cg-len.b { fill: var(--B); } .cg-len.c { fill: var(--C); }
.cg-ray { stroke: var(--ink); stroke-width: 3; }
.cg-rayx { stroke: var(--muted); stroke-width: 2; stroke-dasharray: 3 6; }
.cg-arc { fill: none; stroke: var(--hi); stroke-width: 3; }
.cg-ang { font-size: 14px; font-weight: 700; fill: var(--hi); }
.cg-land { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2; stroke-dasharray: 3 3; }
.cg-land.ok { fill: var(--ok); stroke: var(--ok); stroke-dasharray: none; }
.cg-tri1 { fill: var(--fill-a); stroke: var(--A); stroke-width: 2.5; }
.cg-tri2 { fill: var(--fill-b); stroke: var(--B); stroke-width: 2.5; }
.cg-frame { fill: none; stroke: var(--ink); stroke-width: 7; stroke-linejoin: round; }
.cg-joint { fill: var(--sun); stroke: var(--ink); stroke-width: 2; }
.cg-push { stroke: var(--B); stroke-width: 4; stroke-linecap: round; }
.cg-cap { font-size: 15px; font-weight: 700; text-anchor: middle; }
.cg-hook { max-width: 460px; width: 100%; justify-self: center; }
.cg-mini .cg-edge { stroke: var(--line); stroke-width: 3; fill: none; }
.cg-mini .cg-edge.on { stroke-width: 5; }
.cg-mini .cg-edge.on.a { stroke: var(--A); } .cg-mini .cg-edge.on.b { stroke: var(--B); } .cg-mini .cg-edge.on.c { stroke: var(--C); }
.cg-mini .cg-marc { fill: none; stroke-width: 4; }
.cg-mini .cg-marc.b { stroke: var(--B); } .cg-mini .cg-marc.c { stroke: var(--C); }
.cg-mini .cg-tag { font: 700 16px var(--font-ui); text-anchor: middle; }
.cg-mini .cg-tag.a { fill: var(--A); } .cg-mini .cg-tag.b { fill: var(--B); } .cg-mini .cg-tag.c { fill: var(--C); }
.cg-conds { display: grid; gap: 6px; }
.cg-cond { display: flex; justify-content: space-between; gap: 10px; padding: 8px 12px; border-radius: 10px; background: var(--paper); border: 1px solid var(--line); }
.cg-cond b { font-family: var(--font-math); }
.cg-cond.q { border-color: var(--hi); background: var(--hi-soft); }
`;
  if (!document.getElementById('cg-style')) document.head.append(h('style', { id: 'cg-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const setHTML = (el, html) => {
    el.innerHTML = html;
    M.keepMath(el);
  };
  const D = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const ang = (V, P, Q) => {
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]),
      a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
    let d = Math.abs(a1 - a2);
    if (d > Math.PI) d = 2 * Math.PI - d;
    return (d * 180) / Math.PI;
  };
  const pts = (arr) => arr.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  /** 꼭짓점 V에서 P, Q 방향 사이 각 호 */
  const arcPath = (V, P, Q, r) => {
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]),
      a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
    let d = a2 - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const p1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)],
      p2 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)];
    return `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  };

  /** 중심 O, 반지름 r, 각 a0 → a1(도, 증가 방향) 원호 */
  const arcSeg = (O, r, a0, a1) => {
    const P = (d) => [O[0] + r * Math.cos((d * Math.PI) / 180), O[1] + r * Math.sin((d * Math.PI) / 180)].map((v) => v.toFixed(1)).join(' ');
    return `M${P(a0)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${P(a1)}`;
  };

  /** 막대 PQ의 길이 글자를 G(안쪽 점)의 반대편으로 비켜서 */
  const lenLbl = (P, Q, G, cls, txt) => {
    const mx = (P[0] + Q[0]) / 2,
      my = (P[1] + Q[1]) / 2;
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1;
    let nx = -(Q[1] - P[1]) / L,
      ny = (Q[0] - P[0]) / L;
    if ((G[0] - mx) * nx + (G[1] - my) * ny > 0) (nx = -nx), (ny = -ny);
    return s('text', { x: mx + nx * 20, y: my + ny * 20 + 6, class: 'cg-len ' + cls, 'text-anchor': 'middle' }, txt);
  };

  /* ① 궁금증: 사각형 틀 vs 삼각형 틀 */
  function hook(el, ctx) {
    let t = 0;
    const svg = s('svg', { viewBox: '0 0 420 200', class: 'cg-hook', role: 'img', 'aria-label': '나무 막대로 만든 사각형 틀과 삼각형 틀' });
    const g = s('g');
    svg.append(g);
    function draw() {
      // 변의 길이(120)는 그대로, 옆 막대만 기울어짐
      const th = 0.45 * t;
      const sh = 120 * Math.sin(th),
        top = 160 - 120 * Math.cos(th);
      const sq = [[30 + sh, top], [170 + sh, top], [170, 160], [30, 160]];
      const tri = [[320, 40], [390, 160], [250, 160]];
      put(
        g,
        s('polygon', { points: pts(sq), class: 'cg-frame' }),
        sq.map((p) => s('circle', { cx: p[0], cy: p[1], r: 6, class: 'cg-joint' })),
        s('polygon', { points: pts(tri), class: 'cg-frame' }),
        tri.map((p) => s('circle', { cx: p[0], cy: p[1], r: 6, class: 'cg-joint' })),
        t > 0.4 ? [s('line', { x1: sh - 20, y1: top, x2: 22 + sh, y2: top, class: 'cg-push' }), s('line', { x1: 230, y1: 52, x2: 296, y2: 52, class: 'cg-push' })] : '',
        s('text', { x: 100, y: 190, class: 'cg-cap' }, t > 0.5 ? '찌그러졌어!' : '사각형 틀'),
        s('text', { x: 320, y: 190, class: 'cg-cap' }, t > 0.5 ? '꿈쩍도 안 해' : '삼각형 틀')
      );
    }
    const btn = h('button', { class: 'btn primary', type: 'button' }, '옆에서 밀어 보기');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const to = t < 0.5 ? 1 : 0,
        from = t;
      await M.tween(900, (k) => {
        t = from + (to - from) * k;
        draw();
      });
      btn.disabled = false;
      btn.textContent = to ? '다시 세우기' : '옆에서 밀어 보기';
    });
    el.append(
      h('p', { class: 'lead' }, '다리, 철탑, 자전거 프레임, 지붕 뼈대… 튼튼해야 하는 구조물에는 왜 삼각형이 잔뜩 들어 있을까?'),
      h('figure', { class: 'fig cg-hook' }, svg),
      h('div', { class: 'row' }, btn),
      h('p', null, '꼭짓점을 핀으로 고정한 막대 틀이야. 사각형은 옆에서 밀면 모양이 바뀌는데, 삼각형은 왜 안 바뀔까?')
    );
    M.predict(el, ctx, 'guess', '길이가 정해진 막대 3개로 삼각형을 만들 때, 모양이 다른 삼각형은 몇 가지 만들 수 있을까?', ['딱 한 가지', '두세 가지', '셀 수 없이 많이']);
    draw();
  }

  /* ② 만지기: 막대 3개로 삼각형 조립 */
  function concrete(el, ctx) {
    const U = 40;
    const A = [80, 200],
      B = [320, 200]; // AB = 6
    const rA = 4 * U,
      rB = 5 * U; // AC = 4, BC = 5
    let tA = (-105 * Math.PI) / 180,
      tB = (-75 * Math.PI) / 180;
    let touched = false;
    const found = new Set();
    // 두 원의 교점
    const ax = (rA * rA - rB * rB + 240 * 240) / (2 * 240);
    const hy = Math.sqrt(rA * rA - ax * ax);
    const SNAPS = [
      [A[0] + ax, A[1] - hy],
      [A[0] + ax, A[1] + hy],
    ];

    const svg = s('svg', { viewBox: '0 0 400 400', role: 'img', 'aria-label': '길이 6, 4, 5인 막대로 삼각형 만들기' });
    const back = s('g'),
      rods = s('g');
    const hA = s('circle', { r: 16, class: 'handle a' });
    const hB = s('circle', { r: 16, class: 'handle b' });
    svg.append(back, rods, hA, hB);
    const readout = h('p', { class: 'readout' });
    const q = h('div', { class: 'checkpoint', style: { display: 'none' } });

    function ends() {
      return [
        [A[0] + rA * Math.cos(tA), A[1] + rA * Math.sin(tA)],
        [B[0] + rB * Math.cos(tB), B[1] + rB * Math.sin(tB)],
      ];
    }
    function draw() {
      const [PA, PB] = ends();
      const snapIdx = SNAPS.findIndex((S) => D(S, PA) < 2 && D(S, PB) < 2);
      const C = snapIdx >= 0 ? SNAPS[snapIdx] : null;
      put(
        back,
        touched ? [s('path', { d: arcSeg(A, rA, -119, 119), class: 'cg-trace a' }), s('path', { d: arcSeg(B, rB, 67, 293), class: 'cg-trace b' })] : '',
        [...found].filter((i) => i !== snapIdx).map((i) => s('polygon', { points: pts([A, B, SNAPS[i]]), class: 'cg-ghost' })),
        C ? s('polygon', { points: pts([A, B, C]), class: 'cg-fill' + (snapIdx ? ' two' : '') }) : ''
      );
      put(
        rods,
        s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'cg-rod c' }),
        s('line', { x1: A[0], y1: A[1], x2: PA[0], y2: PA[1], class: 'cg-rod a' }),
        s('line', { x1: B[0], y1: B[1], x2: PB[0], y2: PB[1], class: 'cg-rod b' }),
        s('circle', { cx: A[0], cy: A[1], r: 7, class: 'cg-pin' }),
        s('circle', { cx: B[0], cy: B[1], r: 7, class: 'cg-pin' }),
        s('text', { x: A[0] - 14, y: A[1] + 22, class: 'cg-vl' }, 'A'),
        s('text', { x: B[0] + 6, y: B[1] + 22, class: 'cg-vl' }, 'B'),
        s('text', { x: 200, y: A[1] + 22, class: 'cg-len c', 'text-anchor': 'middle' }, '6'),
        lenLbl(A, PA, [(A[0] + B[0] + PA[0]) / 3, (A[1] + B[1] + PA[1]) / 3], 'a', '4'),
        lenLbl(B, PB, [(A[0] + B[0] + PB[0]) / 3, (A[1] + B[1] + PB[1]) / 3], 'b', '5'),
        C ? s('text', { x: C[0] - 6, y: C[1] + (snapIdx ? 26 : -12), class: 'cg-vl' }, 'C') : ''
      );
      M.attr(hA, { cx: PA[0], cy: PA[1] });
      M.attr(hB, { cx: PB[0], cy: PB[1] });
      if (C) {
        found.add(snapIdx);
        const a = Math.round(ang(A, B, C)),
          b = Math.round(ang(B, A, C)),
          c = 180 - a - b;
        setHTML(
          readout,
          `<b>삼각형 완성!</b> (${snapIdx ? '아래쪽' : '위쪽'})<br>∠A ≈ <b>${a}°</b>, ∠B ≈ <b>${b}°</b>, ∠C ≈ <b>${c}°</b><br>` +
            (found.size === 2 ? '위쪽과 아래쪽, 두 번 다 각이 똑같지? 아래쪽 것은 위쪽 것을 AB를 따라 <b>뒤집은</b> 거울상이야.' : '다른 모양도 만들 수 있을까? 막대를 다시 벌려서 시도해 봐.')
        );
        if (found.size === 2 && q.style.display === 'none') {
          q.style.display = '';
          M.polish(q);
        }
      } else {
        setHTML(readout, `파란 막대(4)와 주황 막대(5)의 끝을 맞대 봐. 지금 두 끝 사이 거리: <b>${M.fmt(D(PA, PB) / U, 1)}</b>칸`);
      }
    }
    const drag = (which) => (p) => {
      touched = true;
      const O = which === 'a' ? A : B;
      let t = Math.atan2(p.y - O[1], p.x - O[0]);
      // 다른 막대 끝 가까이 오면 딱 붙이기
      const r = which === 'a' ? rA : rB;
      const P = [O[0] + r * Math.cos(t), O[1] + r * Math.sin(t)];
      const other = ends()[which === 'a' ? 1 : 0];
      SNAPS.forEach((S) => {
        if (D(P, S) < 22 && D(other, S) < 22) {
          tA = Math.atan2(S[1] - A[1], S[0] - A[0]);
          tB = Math.atan2(S[1] - B[1], S[0] - B[0]);
          t = null;
        }
      });
      if (t != null) which === 'a' ? (tA = t) : (tB = t);
      draw();
    };
    M.draggable(hA, svg, { onMove: drag('a') });
    M.draggable(hB, svg, { onMove: drag('b') });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '세 막대의 길이가 정해지면 왜 삼각형 모양이 하나로 정해질까?'),
      h(
        'div',
        { class: 'options' },
        ['막대 끝이 갈 수 있는 길(점선 원)이 딱 두 점에서만 만나고, 그 둘은 뒤집으면 같은 모양이라서', '막대가 단단해서', '우연히 그렇게 됐다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                setHTML(
                  ans,
                  i === 0
                    ? '맞아! 꼭짓점 C는 A에서 4만큼, B에서 5만큼 떨어져야 해. 그런 점은 두 원의 교점 2개뿐이고, 둘은 서로 거울상. 그래서 <b>세 변이 같으면 두 삼각형은 합동</b>(SSS). 삼각형 틀이 안 찌그러지는 이유이기도 해.'
                    : '점선 원을 봐. 파란 막대 끝은 어디로 갈 수 있고, 주황 막대 끝은 어디로 갈 수 있어? 둘이 만나는 곳은 몇 군데야?'
                );
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '초록 막대(6)는 바닥에 고정돼 있고, 양 끝 A와 B에 길이 4(파랑), 5(주황) 막대가 핀으로 달려 있어. 두 막대 끝을 끌어서 맞대면 삼각형이 돼. 모양이 다른 삼각형을 만들 수 있는지 도전!'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout)),
      q
    );
    draw();
  }

  /* ③ 보기: SSA 반례 찾기 */
  function pictorial(el, ctx) {
    const U = 40;
    const A = [30, 220];
    const th = (40 * Math.PI) / 180;
    const B = [A[0] + 7 * U * Math.cos(th), A[1] - 7 * U * Math.sin(th)];
    const R = 5 * U;
    const dx = Math.sqrt(R * R - (A[1] - B[1]) ** 2);
    const LAND = [
      [B[0] - dx, A[1]],
      [B[0] + dx, A[1]],
    ];
    let phi = (160 * Math.PI) / 180;
    let done = !!ctx.rec.badges.draw;
    const found = new Set(done ? [0, 1] : []);

    const svg = s('svg', { viewBox: '0 0 420 262', role: 'img', 'aria-label': '각 A 40도, AB 7, BC 5인 삼각형 찾기' });
    const back = s('g'),
      front = s('g');
    const hC = s('circle', { r: 16, class: 'handle b' });
    svg.append(back, front, hC);
    const conds = h('div', { class: 'cg-conds' });
    const mission = h('div', { class: 'mission' });
    const readout = h('p', { class: 'readout' });
    const q = h('div', { class: 'checkpoint', style: { display: done ? '' : 'none' } });

    function draw() {
      let C = [B[0] + R * Math.cos(phi), B[1] + R * Math.sin(phi)];
      const li = LAND.findIndex((L) => D(L, C) < 3);
      put(
        back,
        s('line', { x1: A[0], y1: A[1], x2: 416, y2: A[1], class: 'cg-ray' }),
        s('path', { d: arcSeg(B, R, 35, 170), class: 'cg-trace b' }),
        [...found].map((i) => s('polygon', { points: pts([A, B, LAND[i]]), class: i ? 'cg-tri2' : 'cg-tri1' })),
        LAND.map((L, i) => (found.has(i) ? s('circle', { cx: L[0], cy: L[1], r: 7, class: 'cg-land ok' }) : ''))
      );
      put(
        front,
        s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'cg-rod c' }),
        s('line', { x1: B[0], y1: B[1], x2: C[0], y2: C[1], class: 'cg-rod b' }),
        s('path', { d: arcPath(A, [A[0] + 10, A[1]], B, 34), class: 'cg-arc' }),
        s('text', { x: A[0] + 40, y: A[1] - 8, class: 'cg-ang' }, '40°'),
        s('circle', { cx: A[0], cy: A[1], r: 6, class: 'cg-pin' }),
        s('circle', { cx: B[0], cy: B[1], r: 6, class: 'cg-pin' }),
        s('text', { x: A[0] - 4, y: A[1] + 24, class: 'cg-vl' }, 'A'),
        s('text', { x: B[0] - 6, y: B[1] - 10, class: 'cg-vl' }, 'B'),
        s('text', { x: (A[0] + B[0]) / 2 - 18, y: (A[1] + B[1]) / 2, class: 'cg-len c' }, '7'),
        lenLbl(B, C, A, 'b', '5')
      );
      M.attr(hC, { cx: C[0], cy: C[1] });
      const fmtAC = (i) => M.fmt(D(A, LAND[i]) / U, 2);
      const angC = (i) => Math.round(ang(LAND[i], A, B));
      conds.replaceChildren(
        h('div', { class: 'cg-cond' }, h('span', null, '∠A'), h('b', null, '40°  ✓ 같음')),
        h('div', { class: 'cg-cond' }, h('span', null, '변 AB'), h('b', null, '7  ✓ 같음')),
        h('div', { class: 'cg-cond' }, h('span', null, '변 BC'), h('b', null, '5  ✓ 같음')),
        h(
          'div',
          { class: 'cg-cond q' },
          h('span', null, '변 AC, ∠C'),
          h('b', null, found.size ? [...found].sort().map((i) => `${i ? '②' : '①'} ${fmtAC(i)}, ${angC(i)}°`).join('  /  ') : '?')
        )
      );
      setHTML(
        readout,
        li >= 0
          ? `C가 바닥선에 닿았어! 삼각형 ${li ? '②' : '①'}: AC ≈ <b>${fmtAC(li)}</b>, ∠C ≈ <b>${angC(li)}°</b>`
          : '주황 막대 끝(C)을 돌려서 바닥선(각 A의 다른 변)에 닿게 해 봐. 점선 원이 C가 갈 수 있는 길이야.'
      );
      if (li >= 0 && !found.has(li)) {
        found.add(li);
        draw();
        return;
      }
      if (found.size === 2 && !done) {
        done = true;
        ctx.award('draw');
        q.style.display = '';
        M.polish(q);
      }
      mission.innerHTML = done
        ? '<b>미션 완료!</b> 두 변(7, 5)과 한 각(40°)이 똑같은데 삼각형이 <b>두 개</b>! 그러니 “두 변과 끼인각이 아닌 각”(SSA)으로는 합동이라고 할 수 없어.'
        : `<b>미션</b> 조건 ∠A = 40°, AB = 7, BC = 5 를 모두 지키면서 <b>서로 다른 삼각형 두 개</b>를 찾아봐. (찾은 개수: ${found.size}/2)`;
    }
    M.draggable(hC, svg, {
      onMove: (p) => {
        phi = Math.atan2(p.y - B[1], p.x - B[0]);
        if (phi < -Math.PI / 2) phi += 2 * Math.PI;
        phi = M.clamp(phi, (35 * Math.PI) / 180, (170 * Math.PI) / 180);
        let C = [B[0] + R * Math.cos(phi), B[1] + R * Math.sin(phi)];
        LAND.forEach((L) => {
          if (D(L, C) < 20) phi = Math.atan2(L[1] - B[1], L[0] - B[0]);
        });
        draw();
      },
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '그럼 각이 두 변 “사이”(끼인각, ∠B)에 있으면 어떻게 될까?'),
      h(
        'div',
        { class: 'options' },
        ['∠B를 정하면 BC의 방향이 고정돼서 C가 한 점으로 정해진다', '여전히 두 개가 나온다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                setHTML(
                  ans,
                  i === 0
                    ? '맞아! 끼인각이 정해지면 주황 막대가 돌 수 없어. C가 하나로 딱 정해지니까 SAS는 합동조건이 돼. 지금 그림에서 막대가 “빙글빙글 돌 수 있었던” 게 바로 SSA가 실패한 이유야.'
                    : 'B에서 각을 정해 버리면 주황 막대가 아직도 돌 수 있을까?'
                );
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '조건이 “두 변 + 그 사이가 아닌 각”이면 어떨까? 초록 변 AB(7)와 ∠A(40°)는 고정. 주황 막대 BC(5)의 끝을 끌어 돌려 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, conds, readout)),
      q
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="a">SSS</span> · <span data-sym="b">SAS</span> · <span data-sym="c">ASA</span>',
    });
    const T = (ox) => [
      [ox + 10, 120],
      [ox + 120, 120],
      [ox + 40, 30],
    ];
    const edge = (P, Q, on, cls, sym) => s('line', { x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], class: 'cg-edge' + (on ? ' on ' + cls : ''), 'data-sym': on ? sym : null });
    const t1 = T(0),
      t2 = T(140),
      t3 = T(280);
    const fig = s(
      'svg',
      { viewBox: '0 0 420 150', class: 'linkfig cg-mini', role: 'img', 'aria-label': '세 가지 합동조건을 표시한 삼각형' },
      // SSS
      edge(t1[0], t1[1], 1, 'a', 'a'),
      edge(t1[1], t1[2], 1, 'a', 'a'),
      edge(t1[2], t1[0], 1, 'a', 'a'),
      s('text', { x: 65, y: 146, class: 'cg-tag a', 'data-sym': 'a' }, '세 변'),
      // SAS: 변 t2[0]-t2[1], 변 t2[0]-t2[2], 끼인각 t2[0]
      edge(t2[0], t2[1], 1, 'b', 'b'),
      edge(t2[0], t2[2], 1, 'b', 'b'),
      edge(t2[1], t2[2], 0),
      s('path', { d: arcPath(t2[0], t2[1], t2[2], 22), class: 'cg-marc b', 'data-sym': 'b' }),
      s('text', { x: 205, y: 146, class: 'cg-tag b', 'data-sym': 'b' }, '두 변 + 끼인각'),
      // ASA: 변 t3[0]-t3[1], 양 끝 각
      edge(t3[0], t3[1], 1, 'c', 'c'),
      edge(t3[1], t3[2], 0),
      edge(t3[2], t3[0], 0),
      s('path', { d: arcPath(t3[0], t3[1], t3[2], 22), class: 'cg-marc c', 'data-sym': 'c' }),
      s('path', { d: arcPath(t3[1], t3[0], t3[2], 22), class: 'cg-marc c', 'data-sym': 'c' }),
      s('text', { x: 345, y: 146, class: 'cg-tag c', 'data-sym': 'c' }, '한 변 + 양 끝 각')
    );
    const note = h('p', { class: 'sym-note' }, 'S는 Side(변), A는 Angle(각). 기호를 눌러 봐.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">SSS</b>: 세 변의 길이가 각각 같으면 합동. 만지기 단계에서 본 것처럼 꼭짓점이 두 원의 교점으로 정해지니까.',
        b: '<b class="b">SAS</b>: 두 변의 길이와 그 <b>끼인각</b>이 같으면 합동. 각이 두 변 사이에 있어야 막대가 못 돌아.',
        c: '<b class="c">ASA</b>: 한 변의 길이와 그 <b>양 끝 각</b>이 같으면 합동. 양 끝에서 뻗은 두 반직선은 한 점에서만 만나니까. (세 각의 합이 180°라서 나머지 각도 저절로 같아.)',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 0
          ? '궁금증 단계에서 “딱 한 가지”라고 예측했지? 정답! 세 변이 정해지면 모양이 하나로 결정돼(SSS). 그래서 삼각형 틀은 밀어도 안 찌그러지고, 다리와 철탑이 삼각형으로 가득한 거야.'
          : '궁금증 단계의 답: 딱 한 가지. 세 변이 정해지면 꼭짓점의 위치가 두 원의 교점으로 결정되고, 두 교점은 서로 뒤집은 모양이야(SSS). 그래서 삼각형 틀은 안 찌그러져. 사각형은 네 변이 같아도 모양이 여러 개라 찌그러지지.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 조건을 우리말로 읽으면'),
      h(
        'p',
        { class: 'readaloud' },
        '두 삼각형에서 ',
        h('b', { class: 'a' }, '세 변'),
        '이 같거나, ',
        h('b', { class: 'b' }, '두 변과 그 끼인각'),
        '이 같거나, ',
        h('b', { class: 'c' }, '한 변과 그 양 끝 각'),
        '이 같으면, 두 삼각형은 ',
        h('b', null, '완전히 겹친다(합동)'),
        '.'
      ),
      h('h3', null, '기호로 쓰는 법'),
      h('div', { class: 'formula', html: '△ABC ≡ △DEF' }),
      h(
        'ul',
        { class: 'forms' },
        h('li', null, '≡ 는 “합동”. 꼭짓점은 대응하는 순서대로 써: A↔D, B↔E, C↔F.'),
        h('li', null, '합동이면 대응하는 변의 길이, 대응하는 각의 크기, 넓이가 모두 같아.'),
        h('li', null, '주의: SSA(두 변과 끼인각이 아닌 각)와 AAA(세 각)는 합동조건이 아니야. SSA는 보기 단계에서 반례를 찾았지? AAA는 크기만 다른 삼각형이 생겨.')
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 모양은 같고 크기만 다른 “닮음”(L5-09). 각 두 개만 같아도(AA) 닮음이 돼.')
    );
    pick(null);
  }

  M.concepts['L5-08'] = {
    prereq: ['L2-09', 'L2-10'],
    steps: {
      hook: { goal: '왜 튼튼한 구조물엔 삼각형이 많을까? 예측부터 해 봐.', render: hook },
      concrete: { goal: '막대 3개로 삼각형을 조립하면서, 다른 모양을 만들 수 있는지 도전해.', render: concrete },
      pictorial: { goal: '조건이 부족하면 삼각형이 두 개 생기는 반례를 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! SSS, SAS, ASA가 삼각형의 어디를 말하는지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “두 변이랑 각 하나만 같으면 합동 아니야? 왜 꼭 끼인각이어야 해?”라고 물어. 합동조건이 왜 이렇게 생겼는지 막대 이야기로 설명해 줘.',
      starter: '세 막대로 삼각형을 만들면…',
      keyIdeas: [
        '세 변이 정해지면 꼭짓점이 두 원의 교점으로 정해져서 모양이 하나뿐이다 (SSS, 삼각형 틀이 안 찌그러지는 이유)',
        '두 변 사이의 끼인각이 정해지면 막대가 돌 수 없어서 삼각형이 하나로 정해진다 (SAS). 한 변과 양 끝 각도 두 반직선이 한 점에서 만나서 하나로 정해진다 (ASA)',
        '끼인각이 아닌 각(SSA)이면 남은 막대가 돌다가 두 곳에 닿을 수 있어 서로 다른 삼각형이 두 개 생기므로 합동조건이 아니다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'choice', q: '△ABC와 △DEF에서 AB = DE, BC = EF, ∠B = ∠E 이면 어떤 합동조건일까?', options: ['SSS', 'SAS', 'ASA', '합동이라고 할 수 없다'], answer: 1, hint: '∠B는 변 AB와 BC 사이에 있어?', why: '∠B는 AB와 BC의 끼인각 → SAS 합동' },
      { id: 'p2', badge: 'calc', type: 'choice', q: 'AB = DE, ∠A = ∠D, ∠B = ∠E 이면?', options: ['SSS', 'SAS', 'ASA', '합동이라고 할 수 없다'], answer: 2, hint: '변 AB의 양 끝 각이 뭐야?', why: '변 AB와 그 양 끝 각 ∠A, ∠B가 같으니 ASA 합동' },
      { id: 'p3', badge: 'calc', type: 'choice', q: 'AB = DE, BC = EF, ∠A = ∠D 이면?', options: ['SSS', 'SAS', 'ASA', '항상 합동이라고 할 수는 없다'], answer: 3, hint: '∠A는 AB와 BC 사이의 각일까?', why: '∠A는 AB와 BC의 끼인각이 아니야(SSA). 보기 단계처럼 삼각형이 두 개 생길 수 있어' },
      { id: 'p4', badge: 'calc', type: 'num', q: '△ABC ≡ △DEF 이고 ∠A = 50°, ∠E = 60° 일 때 ∠F의 크기는?', answer: 70, unit: '°', hint: '∠D = ∠A야. 세 각의 합은?', why: '∠D = ∠A = 50°, ∠F = 180° − 50° − 60° = 70°' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '강 건너 나무 P까지 거리를 재려고, 강가에 A, B를 잡고 ∠PAB, ∠PBA를 잰 뒤 강 이쪽에 같은 각으로 △QAB를 만들었어. AQ를 재면 AP와 같은 이유는?', options: ['SSS 합동', 'SAS 합동', 'ASA 합동'], answer: 2, hint: '두 삼각형이 함께 가진 변은 AB야.', why: 'AB는 공통, 양 끝 각이 같으니 △PAB ≡ △QAB (ASA). 그래서 AP = AQ' },
      { id: 'p6', badge: 'apply', type: 'choice', q: '흔들리는 사각형 책장 뒤에 대각선으로 막대 하나를 붙였더니 흔들리지 않아. 그 이유는?', options: ['대각선이 사각형을 삼각형 2개로 나누고, 세 변이 정해진 삼각형은 모양이 하나뿐(SSS)이라서', '막대 무게 때문에 무거워져서', '사각형 내각의 합이 360°라서'], answer: 0, hint: '사각형과 삼각형 틀의 차이를 떠올려 봐.', why: '세 변이 고정된 삼각형은 모양이 바뀔 수 없어(SSS). 대각선이 사각형을 그런 삼각형 2개로 만들어 줘' },
      { id: 'p7', badge: 'apply', type: 'num', q: '세 변이 5 cm, 12 cm, 13 cm인 삼각형 타일 △ABC가 있어. 이와 합동인 타일 △PQR의 넓이는? (5² + 12² = 13² 이야)', answer: 30, unit: 'cm²', hint: '합동이면 넓이도 같아. △ABC는 직각삼각형이야.', why: '직각을 낀 두 변이 5, 12 → 넓이 = ½ × 5 × 12 = 30. 합동인 △PQR도 30 cm²' },
    ],
  };
})();
