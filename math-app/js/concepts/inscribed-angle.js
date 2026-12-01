/* Lv6-7 원주각 ∠APB = ½ ∠AOB */
(function () {
  const { h, s } = M;
  const RAD = Math.PI / 180;
  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const mod = (v) => ((v % 360) + 360) % 360;
  const f1 = (v) => M.fmt(v, 1);

  /** 원 위의 점: 각 φ(도, 수학 방향: 반시계) */
  const onC = (O, R, phi) => [O[0] + R * Math.cos(phi * RAD), O[1] - R * Math.sin(phi * RAD)];
  /** 꼭짓점 V에서 두 점을 보는 각(도) */
  const angleAt = (V, P1, P2) => {
    const a = Math.atan2(P1[1] - V[1], P1[0] - V[0]),
      b = Math.atan2(P2[1] - V[1], P2[0] - V[0]);
    let d = Math.abs(a - b) / RAD;
    return d > 180 ? 360 - d : d;
  };
  /** V에서 P1→P2 사이 작은 부채꼴(각 표시) */
  const wedge = (V, P1, P2, r) => {
    const n = (P) => {
      const dx = P[0] - V[0],
        dy = P[1] - V[1],
        l = Math.hypot(dx, dy) || 1;
      return [dx / l, dy / l];
    };
    const u1 = n(P1),
      u2 = n(P2);
    const cross = u1[0] * u2[1] - u1[1] * u2[0];
    return `M${V[0].toFixed(1)} ${V[1].toFixed(1)} L${(V[0] + u1[0] * r).toFixed(1)} ${(V[1] + u1[1] * r).toFixed(1)} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${(V[0] + u2[0] * r).toFixed(1)} ${(V[1] + u2[1] * r).toFixed(1)} Z`;
  };
  /** 중심 O에서 각 α → β (반시계, 크기 m) 부채꼴. 180° 넘는 각도 OK */
  const sector = (O, r, al, m) => {
    const p = onC(O, r, al),
      q = onC(O, r, al + m);
    return `M${O[0]} ${O[1]} L${p[0].toFixed(1)} ${p[1].toFixed(1)} A${r} ${r} 0 ${m > 180 ? 1 : 0} 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)} Z`;
  };
  /** 원 위의 호 α → β (반시계, 크기 m) */
  const arcOn = (O, R, al, m) => {
    const p = onC(O, R, al),
      q = onC(O, R, al + m);
    return `M${p[0].toFixed(1)} ${p[1].toFixed(1)} A${R} ${R} 0 ${m > 180 ? 1 : 0} 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  };
  /** P를 지나지 않는 호 AB: 시작각과 크기 */
  const arcAway = (a, b, p) => {
    const ab = mod(b - a);
    return mod(p - a) < ab ? { start: b, m: mod(a - b) } : { start: a, m: ab };
  };
  /** 꼭짓점 이름표를 원 바깥쪽에 */
  const tag = (O, R, phi, text, off = 20) => {
    const p = onC(O, R + off, phi);
    return s('text', { x: p[0].toFixed(1), y: (p[1] + 6).toFixed(1), class: 'ins-name', 'text-anchor': 'middle' }, text);
  };

  const CSS = `
.ins-circle { fill: none; stroke: var(--ink); stroke-width: 2; }
.ins-circle.dash { stroke: var(--muted); stroke-dasharray: 6 6; }
.ins-chord { stroke: var(--muted); stroke-width: 2; stroke-dasharray: 4 5; }
.ins-edge { stroke-width: 3.5; stroke-linecap: round; fill: none; }
.ins-edge.a { stroke: var(--A); } .ins-edge.b { stroke: var(--B); } .ins-edge.k { stroke: var(--ink); stroke-width: 2.5; }
.ins-arc { fill: none; stroke: var(--C); stroke-width: 7; stroke-linecap: round; opacity: .85; }
.ins-wedge { stroke-width: 2; }
.ins-wedge.a { fill: var(--fill-a); stroke: var(--A); } .ins-wedge.b { fill: var(--fill-b); stroke: var(--B); }
.ins-wedge.c { fill: var(--fill-c); stroke: var(--C); }
.ins-tri.a { fill: var(--fill-a); stroke: none; } .ins-tri.b { fill: var(--fill-b); stroke: none; }
.ins-dot { fill: var(--ink); }
.ins-name { font-family: var(--font-math); font-style: italic; font-size: 19px; font-weight: 600; fill: var(--ink); }
.ins-lbl { font-size: 15px; font-weight: 700; }
.ins-lbl.a { fill: var(--A); } .ins-lbl.b { fill: var(--B); } .ins-lbl.c { fill: var(--C); } .ins-lbl.m { fill: var(--muted); }
.ins-ghost { stroke: var(--A); stroke-width: 1.5; opacity: .3; }
.ins-ghost-dot { fill: var(--A); opacity: .35; }
.handle.ins-p { stroke: var(--hi); fill: var(--hi-soft); }
.ins-diam { stroke: var(--C); stroke-width: 2; stroke-dasharray: 8 5; }
.ins-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.ins-chip { font: 600 15px/1 var(--font-math); padding: 6px 10px; border-radius: 999px; background: var(--fill-a); color: var(--A); }
.ins-chip.big { background: var(--fill-b); color: var(--B); }
.ins-ok { color: var(--ok); font-weight: 700; }
.ins-sym { font-family: var(--font-math); font-size: 20px; }
.ins-mark { font-size: 16px; font-weight: 700; }
.ins-mark.a { fill: var(--A); } .ins-mark.b { fill: var(--B); }
.ins-cors { max-width: 480px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.ins-cors figure { margin: 0; display: grid; gap: 4px; }
.ins-cors svg { display: block; width: 100%; height: auto; }
.ins-cors figcaption { font-size: 14px; color: var(--muted); text-align: center; }
.illus .ins-post { fill: var(--ink); }
.illus .ins-net { stroke: var(--ink); stroke-width: 5; stroke-linecap: round; }
.illus .ins-player.a { fill: var(--A); } .illus .ins-player.b { fill: var(--B); } .illus .ins-player.c { fill: var(--C); }
.illus .ins-sight { stroke-width: 1.8; stroke-dasharray: 5 4; }
.illus .ins-sight.a { stroke: var(--A); } .illus .ins-sight.b { stroke: var(--B); } .illus .ins-sight.c { stroke: var(--C); }
.ins-proof-fig { max-width: 360px; justify-self: center; width: 100%; }
`;
  if (!document.getElementById('ins-style')) document.head.append(h('style', { id: 'ins-style' }, CSS));

  /* ① 궁금증 */
  function hook(el, ctx) {
    const O = [180, 134],
      R = 100;
    const A = onC(O, R, 215),
      B = onC(O, R, 325);
    const players = [
      [150, 'a'],
      [95, 'b'],
      [40, 'c'],
    ];
    el.append(
      h('p', { class: 'lead' }, '축구에서 슛을 쏠 때, 골대 양쪽 기둥 사이가 넓게 보일수록(보는 각이 클수록) 골이 들어가기 쉬워.'),
      h(
        'figure',
        { class: 'fig' },
        s(
          'svg',
          { viewBox: '0 0 360 258', class: 'illus', role: 'img', 'aria-label': '골대 양 끝을 지나는 원 위에 선수 세 명' },
          s('circle', { cx: O[0], cy: O[1], r: R, class: 'ins-circle dash' }),
          ...players.map(([phi, c]) => {
            const P = onC(O, R, phi);
            return s('g', null, s('line', { x1: P[0], y1: P[1], x2: A[0], y2: A[1], class: 'ins-sight ' + c }), s('line', { x1: P[0], y1: P[1], x2: B[0], y2: B[1], class: 'ins-sight ' + c }));
          }),
          s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'ins-net' }),
          s('rect', { x: A[0] - 4, y: A[1] - 4, width: 8, height: 14, class: 'ins-post' }),
          s('rect', { x: B[0] - 4, y: B[1] - 4, width: 8, height: 14, class: 'ins-post' }),
          ...players.map(([phi, c]) => {
            const P = onC(O, R, phi);
            const L = onC(O, R + 22, phi);
            return s('g', null, s('circle', { cx: P[0], cy: P[1], r: 10, class: 'ins-player ' + c }), s('text', { x: L[0], y: L[1] + 6, class: 'ins-lbl ' + c, 'text-anchor': 'middle' }, '?'));
          }),
          s('text', { x: O[0], y: A[1] + 34, class: 'ins-lbl m', 'text-anchor': 'middle' }, '골대')
        )
      ),
      h('p', null, '세 선수가 골대 양 끝을 지나는 원 위에 서 있어. 가운데 선수는 골대 정면이고, 다른 둘은 비스듬해. 누가 골대를 가장 넓게(큰 각으로) 볼까?')
    );
    M.predict(el, ctx, 'guess', '원 위의 세 선수가 골대 양 끝을 보는 각은?', ['정면(가운데) 선수가 가장 크다', '세 명 모두 같다', '골대에 가까운 선수가 가장 크다', '모르겠다']);
  }

  /* ② 만지기: 호 AB는 그대로, P만 움직이기 */
  function concrete(el, ctx) {
    const O = [180, 166],
      R = 128;
    const a = 210,
      b = 330;
    const A = onC(O, R, a),
      B = onC(O, R, b);
    let p = 95;
    let showCenter = false;
    const trail = [];
    const svg = s('svg', { viewBox: '0 0 360 342', role: 'img', 'aria-label': '원 위의 점 A, B와 움직이는 점 P' });
    const ghosts = s('g');
    const layer = s('g');
    const hP = s('circle', { r: 17, class: 'handle ins-p' });
    svg.append(s('circle', { cx: O[0], cy: O[1], r: R, class: 'ins-circle' }), ghosts, layer, hP);
    const readout = h('div', { class: 'readout' });
    const chips = h('div', { class: 'ins-chips' });
    const ins = () => angleAt(onC(O, R, p), A, B);

    function draw() {
      const P = onC(O, R, p);
      const arc = arcAway(a, b, p);
      const v = Math.round(ins());
      const Lp = onC(O, R - 40, p);
      layer.replaceChildren(
        s('path', { d: arcOn(O, R, arc.start, arc.m), class: 'ins-arc' }),
        s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'ins-chord' }),
        showCenter ? s('path', { d: sector(O, 30, arc.start, arc.m), class: 'ins-wedge b' }) : '',
        showCenter ? s('line', { x1: O[0], y1: O[1], x2: A[0], y2: A[1], class: 'ins-edge b' }) : '',
        showCenter ? s('line', { x1: O[0], y1: O[1], x2: B[0], y2: B[1], class: 'ins-edge b' }) : '',
        s('path', { d: wedge(P, A, B, 28), class: 'ins-wedge a' }),
        s('line', { x1: P[0], y1: P[1], x2: A[0], y2: A[1], class: 'ins-edge a' }),
        s('line', { x1: P[0], y1: P[1], x2: B[0], y2: B[1], class: 'ins-edge a' }),
        s('circle', { cx: O[0], cy: O[1], r: 4, class: 'ins-dot' }),
        s('text', { x: O[0] + 8, y: O[1] - 8, class: 'ins-name' }, 'O'),
        showCenter ? s('text', { x: O[0], y: O[1] + (mod(arc.start + arc.m / 2) > 180 ? 52 : -40), class: 'ins-lbl b', 'text-anchor': 'middle' }, `${Math.round(arc.m)}°`) : '',
        s('text', { x: Lp[0], y: Lp[1] + 6, class: 'ins-lbl a', 'text-anchor': 'middle' }, `${v}°`),
        tag(O, R, a, 'A', 30),
        tag(O, R, b, 'B', 30),
        tag(O, R, p, 'P', 30)
      );
      M.attr(hP, { cx: P[0], cy: P[1] });
      const big = mod(p - a) < mod(b - a);
      readout.innerHTML =
        (big
          ? `P가 아래쪽 작은 호로 들어왔어! 이제 P는 <b class="c">위쪽 큰 호</b>를 보고 있어서 ∠APB = <b class="a">${v}°</b>. 여기서도 P를 움직여 봐. 또 일정하지?`
          : `∠APB = <b class="a">${v}°</b>. 초록 호(호 AB) 반대편 어디에 P를 놓아도 이 각이 바뀌는지 봐.`) +
        (showCenter ? `<br>중심각 ∠AOB = <b class="b">${Math.round(arc.m)}°</b> → 원주각의 딱 <b>2배</b>!` : '');
    }
    const redrawGhosts = () =>
      ghosts.replaceChildren(
        ...trail.map((q) => {
          const P = onC(O, R, q);
          return s('g', null, s('line', { x1: P[0], y1: P[1], x2: A[0], y2: A[1], class: 'ins-ghost' }), s('line', { x1: P[0], y1: P[1], x2: B[0], y2: B[1], class: 'ins-ghost' }), s('circle', { cx: P[0], cy: P[1], r: 5, class: 'ins-ghost-dot' }));
        })
      );
    let moved = 0;
    M.draggable(hP, svg, {
      onMove: (pt) => {
        let phi = mod(Math.atan2(O[1] - pt.y, pt.x - O[0]) / RAD);
        const near = (x) => Math.min(mod(phi - x), mod(x - phi)) < 9;
        if (near(a) || near(b)) return;
        p = phi;
        draw();
      },
      onEnd: () => {
        if (trail.length && Math.min(...trail.map((q) => Math.min(mod(q - p), mod(p - q)))) < 6) return;
        trail.push(p);
        if (trail.length > 8) trail.shift();
        redrawGhosts();
        moved++;
        chips.replaceChildren(
          h('span', { class: 'muted small' }, '지금까지 잰 각: '),
          ...trail.map((q) => {
            const v = Math.round(angleAt(onC(O, R, q), A, B));
            return h('span', { class: 'ins-chip' + (v > 90 ? ' big' : '') }, v + '°');
          })
        );
        if (moved >= 3) q.hidden = false;
      },
    });
    const cBtn = h('button', { class: 'btn ghost', type: 'button' }, '중심각도 보기');
    cBtn.addEventListener('click', () => {
      showCenter = !showCenter;
      cBtn.textContent = showCenter ? '중심각 숨기기' : '중심각도 보기';
      draw();
    });

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint', hidden: true },
      h('p', null, h('strong', null, '생각해 보기 '), 'P가 위쪽 큰 호 위에 있을 때, ∠APB는 P의 위치에 따라 어떻게 될까?'),
      h(
        'div',
        { class: 'options' },
        ['가운데일수록 커진다', '어디서나 같다', 'A나 B에 가까울수록 커진다'].map((o, i) =>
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
                    ? '맞아! 같은 호를 보는 원 위의 각(<b>원주각</b>)은 어디서나 같아. 그리고 “중심각도 보기”를 눌러 보면 그 값이 중심각의 딱 <b>절반</b>이야. 왜 그런지는 다음 단계들에서!'
                    : '흐린 선들의 각을 다시 봐. 기록된 숫자들이 어때?';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, 'A, B는 원 위에 고정. 주황 점 P를 원을 따라 끌어 봐. 손을 뗄 때마다 그 자리의 각이 기록돼.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, chips, h('div', { class: 'row' }, cBtn))),
      q
    );
    draw();
  }

  /* ③ 보기: A, B, P 모두 움직이기 */
  function pictorial(el, ctx) {
    const O = [180, 166],
      R = 128;
    const pos = { a: 200, b: 340, p: 90 };
    const svg = s('svg', { viewBox: '0 0 360 342', role: 'img', 'aria-label': '세 점 A, B, P를 모두 움직일 수 있는 원' });
    const layer = s('g');
    const hA = s('circle', { r: 16, class: 'handle a' });
    const hB = s('circle', { r: 16, class: 'handle b' });
    const hP = s('circle', { r: 16, class: 'handle ins-p' });
    svg.append(s('circle', { cx: O[0], cy: O[1], r: R, class: 'ins-circle' }), layer, hA, hB, hP);
    const meter = h('div', { class: 'meter' });
    const readout = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const found = { right: false, c120: false };
    let missionDone = false;

    function draw() {
      const A = onC(O, R, pos.a),
        B = onC(O, R, pos.b),
        P = onC(O, R, pos.p);
      const arc = arcAway(pos.a, pos.b, pos.p);
      const m = Math.round(arc.m);
      const iv = angleAt(P, A, B);
      const diam = m === 180;
      const mid = mod(arc.start + arc.m / 2);
      const Lc = onC(O, 50, mid);
      const Lp = onC(O, R - 42, pos.p);
      // P에서의 직각 표시
      let rightMark = '';
      if (diam) {
        const u = (Q) => {
          const dx = Q[0] - P[0],
            dy = Q[1] - P[1],
            l = Math.hypot(dx, dy);
          return [(dx / l) * 14, (dy / l) * 14];
        };
        const ua = u(A),
          ub = u(B);
        rightMark = s('polyline', { points: `${P[0] + ua[0]},${P[1] + ua[1]} ${P[0] + ua[0] + ub[0]},${P[1] + ua[1] + ub[1]} ${P[0] + ub[0]},${P[1] + ub[1]}`, class: 'right-mark' });
      }
      layer.replaceChildren(
        s('path', { d: arcOn(O, R, arc.start, arc.m), class: 'ins-arc' }),
        s('path', { d: sector(O, 30, arc.start, arc.m), class: 'ins-wedge b' }),
        diam ? s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'ins-diam' }) : '',
        s('line', { x1: O[0], y1: O[1], x2: A[0], y2: A[1], class: 'ins-edge b' }),
        s('line', { x1: O[0], y1: O[1], x2: B[0], y2: B[1], class: 'ins-edge b' }),
        diam ? '' : s('path', { d: wedge(P, A, B, 26), class: 'ins-wedge a' }),
        rightMark,
        s('line', { x1: P[0], y1: P[1], x2: A[0], y2: A[1], class: 'ins-edge a' }),
        s('line', { x1: P[0], y1: P[1], x2: B[0], y2: B[1], class: 'ins-edge a' }),
        s('circle', { cx: O[0], cy: O[1], r: 4, class: 'ins-dot' }),
        s('text', { x: Lc[0], y: Lc[1] + 6, class: 'ins-lbl b', 'text-anchor': 'middle' }, `${m}°`),
        s('text', { x: Lp[0], y: Lp[1] + 6, class: 'ins-lbl a', 'text-anchor': 'middle' }, `${f1(iv)}°`),
        tag(O, R, pos.a, 'A', 30),
        tag(O, R, pos.b, 'B', 30),
        tag(O, R, pos.p, 'P', 30)
      );
      M.attr(hA, { cx: A[0], cy: A[1] });
      M.attr(hB, { cx: B[0], cy: B[1] });
      M.attr(hP, { cx: P[0], cy: P[1] });

      const max = 360;
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', null, h('b', { class: 'b' }, '중심각')), h('div', { class: 'bar' }, h('i', { class: 'seg b', style: { width: (m / max) * 100 + '%' } })), h('output', null, m + '°')),
        h(
          'div',
          { class: 'bar-row' },
          h('span', null, h('b', { class: 'a' }, '원주각×2')),
          h('div', { class: 'bar' }, h('i', { class: 'seg a', style: { width: (iv / max) * 100 + '%' } }), h('i', { class: 'seg a', style: { width: (iv / max) * 100 + '%', opacity: 0.55 } })),
          h('output', null, Math.round(2 * iv) + '°')
        )
      );
      readout.innerHTML =
        `∠APB = <b class="a">${f1(iv)}°</b>, ∠AOB = <b class="b">${m}°</b>` +
        (m > 180 ? ' (P 반대편 큰 쪽 각)' : '') +
        `<br><b class="b">${m}</b> ÷ <b class="a">${f1(iv)}</b> = <b>${M.fmt(m / iv, 2)}</b>` +
        (diam ? '<br>AB가 <b class="c">지름</b>이 됐어! 중심각 180°, 원주각은 <b>90°</b>.' : '');

      if (diam && !found.right) {
        found.right = true;
        M.toast('지름을 보는 원주각은 90°!');
      }
      if (m === 120 && !found.c120) {
        found.c120 = true;
        M.toast('중심각 120° → 원주각 60°!');
      }
      if (!missionDone && found.right && found.c120) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 이제 P를 아래쪽으로 넘겨서 중심각이 180°보다 큰 경우도 봐. 그때도 절반일까?'
        : `<b>미션</b> ① ∠APB를 딱 <b>90°</b>로 만들기 ${found.right ? '<span class="ins-ok">✓</span>' : ''}<br>② 중심각 ∠AOB를 딱 <b>120°</b>로 만들기 ${found.c120 ? '<span class="ins-ok">✓</span>' : ''}`;
    }

    const drag = (key, handle) =>
      M.draggable(handle, svg, {
        onMove: (pt) => {
          const phi = mod(Math.round(Math.atan2(O[1] - pt.y, pt.x - O[0]) / RAD / 5) * 5);
          const others = ['a', 'b', 'p'].filter((k) => k !== key).map((k) => pos[k]);
          if (others.some((x) => Math.min(mod(phi - x), mod(x - phi)) < 10)) return;
          pos[key] = phi;
          draw();
        },
      });
    drag('a', hA);
    drag('b', hB);
    drag('p', hP);

    el.append(
      h('p', { class: 'lead' }, '이번엔 세 점을 모두 끌 수 있어. 파랑·주황 점으로 호 AB를 바꾸고, P도 움직여 봐. 파란 각(원주각)과 주황 각(중심각)을 비교해.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, meter, readout))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const box = h('div', {
      html:
        `<div class="formula big-formula"><span data-sym="a">∠<i>APB</i></span> = ${frac(1, 2)} <span data-sym="b">∠<i>AOB</i></span></div>` +
        '<p class="readaloud" style="text-align:center">같은 <span data-sym="c" class="c">호 AB</span>에 대한 원주각은 중심각의 절반</p>',
    });
    const O = [170, 150],
      R = 112;
    const pa = 215,
      pb = 325,
      pp = 110;
    const A = onC(O, R, pa),
      B = onC(O, R, pb),
      P = onC(O, R, pp);
    const fig = s(
      'svg',
      { viewBox: '0 0 340 300', class: 'linkfig', role: 'img', 'aria-label': '원주각 APB와 중심각 AOB' },
      s('circle', { cx: O[0], cy: O[1], r: R, class: 'ins-circle' }),
      s('path', { d: arcOn(O, R, pa, pb - pa), class: 'ins-arc', 'data-sym': 'c a b' }),
      s('path', { d: sector(O, 30, pa, pb - pa), class: 'ins-wedge b', 'data-sym': 'b' }),
      s('line', { x1: O[0], y1: O[1], x2: A[0], y2: A[1], class: 'ins-edge b', 'data-sym': 'b' }),
      s('line', { x1: O[0], y1: O[1], x2: B[0], y2: B[1], class: 'ins-edge b', 'data-sym': 'b' }),
      s('path', { d: wedge(P, A, B, 30), class: 'ins-wedge a', 'data-sym': 'a' }),
      s('line', { x1: P[0], y1: P[1], x2: A[0], y2: A[1], class: 'ins-edge a', 'data-sym': 'a' }),
      s('line', { x1: P[0], y1: P[1], x2: B[0], y2: B[1], class: 'ins-edge a', 'data-sym': 'a' }),
      s('circle', { cx: O[0], cy: O[1], r: 4, class: 'ins-dot' }),
      s('text', { x: O[0] - 5, y: O[1] - 10, class: 'ins-name', 'text-anchor': 'middle' }, 'O'),
      s('text', { x: O[0], y: O[1] + 52, class: 'ins-lbl b', 'text-anchor': 'middle', 'data-sym': 'b' }, '110°'),
      s('text', { x: P[0] + 6, y: P[1] + 52, class: 'ins-lbl a', 'text-anchor': 'middle', 'data-sym': 'a' }, '55°'),
      tag(O, R, pa, 'A'),
      tag(O, R, pb, 'B'),
      tag(O, R, pp, 'P')
    );
    const note = h('p', { class: 'sym-note' }, '식의 부분을 눌러 봐. 그림에서 빛날 거야.');
    const pick = M.linkSymbols(
      box,
      fig,
      {
        a: '<b class="a">∠APB</b> = <b>원주각</b>. 꼭짓점 P가 원 <b>위</b>에 있고, 두 변이 A와 B를 지나.',
        b: '<b class="b">∠AOB</b> = <b>중심각</b>. 꼭짓점이 원의 <b>중심</b> O. OA, OB는 둘 다 반지름이야.',
        c: '<b class="c">호 AB</b> = 두 각이 함께 “보고 있는” 원의 일부. P는 이 호 위에 있으면 안 되고, 반대편에 있어야 해.',
      },
      note
    );

    /* 증명: 한 줄씩 */
    const pfO = [170, 150],
      pR = 118;
    const qa = 215,
      qb = 320,
      qp = 90,
      qd = 270;
    const QA = onC(pfO, pR, qa),
      QB = onC(pfO, pR, qb),
      QP = onC(pfO, pR, qp),
      QD = onC(pfO, pR, qd);
    const pfig = s('svg', { viewBox: '0 0 340 300', class: 'ins-proof-fig', role: 'img', 'aria-label': '지름 PD를 그어 이등변삼각형 두 개로 나눈 그림' });
    const DOT = '<b class="a">●</b>',
      RING = '<b class="b">○</b>';
    const lines = [
      [`<i>OA</i> = <i>OP</i> → ∠<i>OPA</i> = ∠<i>OAP</i> = ${DOT}`, 'P에서 중심 O를 지나는 지름 PD를 그어. OA와 OP는 둘 다 반지름! 그래서 삼각형 OPA는 이등변삼각형이고, 두 밑각이 같아.'],
      [`∠<i>AOD</i> = ${DOT} + ${DOT} = 2${DOT}`, '∠AOD는 삼각형 OPA의 외각이야. 외각은 이웃하지 않는 두 내각의 합 (180°에서 같은 걸 빼니까).'],
      [`<i>OB</i> = <i>OP</i> → ∠<i>BOD</i> = 2${RING}`, '오른쪽 삼각형 OPB도 똑같아. 이등변이라 밑각 ○ 두 개, 외각 ∠BOD = 2○.'],
      [`∠<i>AOB</i> = 2${DOT} + 2${RING} = 2(${DOT} + ${RING})`, '두 외각을 더하면 중심각 전체.'],
      [`∠<i>APB</i> = ${DOT} + ${RING} = ${frac(1, 2)} ∠<i>AOB</i>`, '그런데 ● + ○ 는 바로 ∠APB! 그래서 원주각은 중심각의 절반이야.'],
    ];
    let n = 1;
    function drawProof() {
      const st = n;
      const mk = (V, P1, P2, r, cls) => s('path', { d: wedge(V, P1, P2, r), class: 'ins-wedge ' + cls });
      const sym = (V, P1, P2, r, txt, cls) => {
        const ux = (P1[0] - V[0]) / Math.hypot(P1[0] - V[0], P1[1] - V[1]) + (P2[0] - V[0]) / Math.hypot(P2[0] - V[0], P2[1] - V[1]);
        const uy = (P1[1] - V[1]) / Math.hypot(P1[0] - V[0], P1[1] - V[1]) + (P2[1] - V[1]) / Math.hypot(P2[0] - V[0], P2[1] - V[1]);
        const l = Math.hypot(ux, uy) || 1;
        return s('text', { x: (V[0] + (ux / l) * r).toFixed(1), y: (V[1] + (uy / l) * r + 6).toFixed(1), class: 'ins-mark ' + cls, 'text-anchor': 'middle' }, txt);
      };
      pfig.replaceChildren(
        s('circle', { cx: pfO[0], cy: pfO[1], r: pR, class: 'ins-circle' }),
        st >= 1 ? s('polygon', { points: [QO(), QP, QA].map((p) => p.join(',')).join(' '), class: 'ins-tri a' }) : '',
        st >= 3 ? s('polygon', { points: [QO(), QP, QB].map((p) => p.join(',')).join(' '), class: 'ins-tri b' }) : '',
        s('line', { x1: QP[0], y1: QP[1], x2: QD[0], y2: QD[1], class: 'ins-chord' }),
        st >= 2 ? mk(pfO, QA, QD, 28, 'a') : '',
        st >= 3 ? mk(pfO, QD, QB, 34, 'b') : '',
        mk(QP, QA, QO(), 44, 'a'),
        mk(QA, QO(), QP, 34, 'a'),
        st >= 3 ? mk(QP, QO(), QB, 38, 'b') : '',
        st >= 3 ? mk(QB, QO(), QP, 34, 'b') : '',
        s('line', { x1: pfO[0], y1: pfO[1], x2: QA[0], y2: QA[1], class: 'ins-edge a' }),
        s('line', { x1: QP[0], y1: QP[1], x2: QA[0], y2: QA[1], class: 'ins-edge a' }),
        s('line', { x1: pfO[0], y1: pfO[1], x2: QB[0], y2: QB[1], class: 'ins-edge ' + (st >= 3 ? 'b' : 'k') }),
        s('line', { x1: QP[0], y1: QP[1], x2: QB[0], y2: QB[1], class: 'ins-edge ' + (st >= 3 ? 'b' : 'k') }),
        s('line', { x1: pfO[0], y1: pfO[1], x2: QP[0], y2: QP[1], class: 'ins-edge k' }),
        sym(QP, QA, QO(), 58, '●', 'a'),
        sym(QA, QO(), QP, 48, '●', 'a'),
        st >= 2 ? sym(pfO, QA, QD, 46, '2●', 'a') : '',
        st >= 3 ? sym(QP, QO(), QB, 54, '○', 'b') : '',
        st >= 3 ? sym(QB, QO(), QP, 48, '○', 'b') : '',
        st >= 3 ? sym(pfO, QD, QB, 52, '2○', 'b') : '',
        s('circle', { cx: pfO[0], cy: pfO[1], r: 4, class: 'ins-dot' }),
        s('text', { x: pfO[0] + 10, y: pfO[1] - 4, class: 'ins-name' }, 'O'),
        tag(pfO, pR, qa, 'A'),
        tag(pfO, pR, qb, 'B'),
        tag(pfO, pR, qp, 'P'),
        tag(pfO, pR, qd, 'D')
      );
    }
    function QO() {
      return pfO;
    }
    const list = h('ol', { class: 'derive' });
    const nextBtn = h('button', { class: 'btn primary', type: 'button' }, '다음 줄');
    const again = h('button', { class: 'btn ghost', type: 'button' }, '처음부터');
    const drawList = () => {
      list.replaceChildren(...lines.slice(0, n).map(([f, why], i) => h('li', { class: i === n - 1 ? 'now' : '' }, h('div', { class: 'formula', html: f }), h('p', { class: 'why' }, why))));
      nextBtn.disabled = n >= lines.length;
      drawProof();
      requestAnimationFrame(() => M.fitFormulas(list));
    };
    nextBtn.addEventListener('click', () => ((n = Math.min(lines.length, n + 1)), drawList()));
    again.addEventListener('click', () => ((n = 1), drawList()));

    /* 따름정리 그림 */
    const cO = [85, 78],
      cR = 58;
    const ca = 220,
      cb = 320;
    const cA = onC(cO, cR, ca),
      cB = onC(cO, cR, cb);
    const same = s(
      'svg',
      { viewBox: '0 0 170 166', role: 'img', 'aria-label': '같은 호를 보는 원주각 세 개' },
      s('circle', { cx: cO[0], cy: cO[1], r: cR, class: 'ins-circle' }),
      s('path', { d: arcOn(cO, cR, ca, cb - ca), class: 'ins-arc' }),
      ...[60, 115, 160].map((ph) => {
        const P = onC(cO, cR, ph);
        return s('g', null, s('path', { d: wedge(P, cA, cB, 14), class: 'ins-wedge a' }), s('line', { x1: P[0], y1: P[1], x2: cA[0], y2: cA[1], class: 'ins-edge a' }), s('line', { x1: P[0], y1: P[1], x2: cB[0], y2: cB[1], class: 'ins-edge a' }));
      }),
      s('text', { x: cO[0], y: 156, class: 'ins-lbl a', 'text-anchor': 'middle' }, '모두 50°')
    );
    const dA = onC(cO, cR, 180),
      dB = onC(cO, cR, 0),
      dP = onC(cO, cR, 125);
    const u = (Q) => {
      const dx = Q[0] - dP[0],
        dy = Q[1] - dP[1],
        l = Math.hypot(dx, dy);
      return [(dx / l) * 10, (dy / l) * 10];
    };
    const ua = u(dA),
      ub = u(dB);
    const semi = s(
      'svg',
      { viewBox: '0 0 170 166', role: 'img', 'aria-label': '지름에 대한 원주각은 직각' },
      s('circle', { cx: cO[0], cy: cO[1], r: cR, class: 'ins-circle' }),
      s('line', { x1: dA[0], y1: dA[1], x2: dB[0], y2: dB[1], class: 'ins-diam' }),
      s('line', { x1: dP[0], y1: dP[1], x2: dA[0], y2: dA[1], class: 'ins-edge a' }),
      s('line', { x1: dP[0], y1: dP[1], x2: dB[0], y2: dB[1], class: 'ins-edge a' }),
      s('polyline', { points: `${dP[0] + ua[0]},${dP[1] + ua[1]} ${dP[0] + ua[0] + ub[0]},${dP[1] + ua[1] + ub[1]} ${dP[0] + ub[0]},${dP[1] + ub[1]}`, class: 'right-mark' }),
      s('circle', { cx: cO[0], cy: cO[1], r: 3, class: 'ins-dot' }),
      s('text', { x: cO[0], y: cO[1] + 20, class: 'ins-lbl b', 'text-anchor': 'middle' }, '180°'),
      s('text', { x: cO[0], y: 156, class: 'ins-lbl a', 'text-anchor': 'middle' }, '원주각 90°')
    );

    const guess = ctx.saved('guess');
    const cb2 =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “세 명 모두 같다”를 골랐지? 정답! 세 선수 모두 같은 호(골대)를 보는 원주각이라, 모두 그 호에 대한 중심각의 절반이야.'
          : '궁금증 단계의 정답은 “세 명 모두 같다”. 같은 원 위에서 같은 호(골대)를 보면, 원주각은 모두 중심각의 절반으로 똑같아.';

    el.append(
      h('div', { class: 'split' }, h('div', null, box, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '왜 딱 절반일까? 한 줄씩 증명'),
      h('div', { class: 'split' }, h('div', { class: 'controls' }, list, h('div', { class: 'row' }, nextBtn, again)), h('figure', { class: 'fig' }, pfig)),
      h('p', { class: 'muted small' }, '중심 O가 각 APB 바깥에 있을 때도, 더하기 대신 빼기를 하면 똑같이 증명돼.'),
      h('h3', null, '그래서 생기는 두 가지 사실'),
      h(
        'div',
        { class: 'ins-cors' },
        h('figure', null, same, h('figcaption', null, '같은 호에 대한 원주각은 모두 같다')),
        h('figure', null, semi, h('figcaption', null, '반원(지름)에 대한 원주각은 90°'))
      ),
      cb2 ? h('p', { class: 'callback' }, cb2) : '',
      h('p', { class: 'muted small' }, '이어질 개념: 원에 내접하는 사각형(마주 보는 두 각의 합 = 180°), 접선과 현이 이루는 각')
    );
    pick(null);
    drawList();
  }

  M.concepts['L6-07'] = {
    prereq: ['L4-09', 'L2-10'],
    steps: {
      hook: { goal: '원 위 어디서 봐야 골대가 가장 넓어 보일까? 먼저 짐작해 봐.', render: hook },
      concrete: { goal: 'P를 원을 따라 옮기며 각을 재 봐. 무엇이 변하고 무엇이 그대로인지 찾아.', render: concrete },
      pictorial: { goal: '호를 바꾸고 원주각과 중심각을 비교해. 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '원주각 = ½ 중심각. 반지름이 만드는 이등변삼각형으로 왜 그런지 증명해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “원 위 어디서 보든 같은 호를 보는 각이 같다는 게 말이 돼?”라고 물어. 원주각이 왜 중심각의 절반인지, 그래서 어떤 일이 생기는지 설명해 줘.',
      starter: '중심 O를 지나는 지름을 그으면…',
      keyIdeas: [
        '원주각은 같은 호에 대한 중심각의 절반이다',
        'OA = OP = 반지름이라 이등변삼각형이 생기고, 외각 성질(외각 = 이웃하지 않는 두 내각의 합)로 중심각이 원주각의 2배가 된다',
        '그래서 같은 호에 대한 원주각은 원 위 어디서나 같고, 지름(반원)에 대한 원주각은 90°이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '원 O에서 호 AB에 대한 중심각 ∠AOB = 100°야. 같은 호에 대한 원주각 ∠APB는?', answer: 50, unit: '°', hint: '원주각은 중심각의 몇 배?', why: '100° × ½ = 50°' },
      { id: 'p2', badge: 'calc', type: 'num', q: '호 AB에 대한 원주각이 35°야. 이 호에 대한 중심각은?', answer: 70, unit: '°', hint: '거꾸로 2배.', why: '35° × 2 = 70°' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'AB가 원의 지름이고 P는 원 위의 점이야. ∠PAB = 30°이면 ∠PBA는?', answer: 60, unit: '°', hint: '지름에 대한 원주각 ∠APB는?', why: '∠APB = 90° (반원의 원주각) → 180° − 90° − 30° = 60°' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '원 위의 네 점 A, B, C, D에서 C와 D가 호 AB의 같은 쪽에 있어. ∠ACB = 40°이면 ∠ADB는?', options: ['20°', '40°', '80°', '알 수 없다'], answer: 1, hint: '둘 다 같은 호 AB를 보는 원주각이야.', why: '같은 호에 대한 원주각은 모두 같아 → 40°' },
      { id: 'p5', badge: 'apply', type: 'num', q: '원형 공연장 둘레의 객석 아무 곳에서나 무대 양 끝을 보면 40°로 보인대(무대 양 끝도 원 위). 원의 중심에 서서 무대 양 끝을 보면 몇 도로 보일까?', answer: 80, unit: '°', hint: '중심에서 보는 각 = 중심각', why: '중심각 = 원주각 × 2 = 80°' },
      { id: 'p6', badge: 'apply', type: 'choice', q: '목수가 둥근 나무판의 지름을 찾으려고 직각자의 꼭짓점을 판 가장자리에 댔어. 직각자의 두 변이 가장자리와 만나는 두 점을 이으면 그 선분은?', options: ['반지름', '지름', '그냥 현', '알 수 없다'], answer: 1, hint: '90°짜리 원주각이 보는 호는?', why: '원주각이 90°면 중심각은 180°. 그러니 두 점을 이은 선은 중심을 지나는 지름이야' },
      { id: 'p7', badge: 'apply', type: 'num', q: '시계판의 숫자 12, 3, 7 위치를 꼭짓점으로 하는 삼각형을 그렸어. 7에 있는 각의 크기는?', answer: 45, unit: '°', hint: '숫자 한 칸 = 중심각 30°. 7이 보는 호(12에서 3까지)의 중심각은?', why: '12→3은 3칸, 중심각 90° → 7에서의 원주각은 45°' },
    ],
  };
})();
