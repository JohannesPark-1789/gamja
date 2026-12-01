/* Lv6-6 삼각비 sin A = 높이/빗변, cos A = 밑변/빗변, tan A = 높이/밑변 */
(function () {
  const { h, s } = M;
  const RAD = Math.PI / 180;
  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const pts = (arr) => arr.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const f2 = (v) => M.round(v, 2).toFixed(2);
  const f1 = (v) => M.round(v, 1).toFixed(1);

  /** 꼭짓점 V에서 P1 방향 → P2 방향으로 그리는 부채꼴(각 표시) */
  const arcPath = (V, P1, P2, r) => {
    const n = (P) => {
      const dx = P[0] - V[0],
        dy = P[1] - V[1],
        l = Math.hypot(dx, dy) || 1;
      return [dx / l, dy / l];
    };
    const u1 = n(P1),
      u2 = n(P2);
    const cross = u1[0] * u2[1] - u1[1] * u2[0];
    const a = [V[0] + u1[0] * r, V[1] + u1[1] * r],
      b = [V[0] + u2[0] * r, V[1] + u2[1] * r];
    return `M${V[0].toFixed(1)} ${V[1].toFixed(1)} L${a[0].toFixed(1)} ${a[1].toFixed(1)} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${b[0].toFixed(1)} ${b[1].toFixed(1)} Z`;
  };

  const CSS = `
.trig-edge { stroke-width: 4; stroke-linecap: round; fill: none; }
.trig-edge.a { stroke: var(--A); } .trig-edge.b { stroke: var(--B); } .trig-edge.c { stroke: var(--C); } .trig-edge.t { stroke: var(--hi); }
.trig-tri { fill: var(--paper); stroke: none; }
.trig-ghost { fill: none; stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 5 5; opacity: .75; }
.trig-arc { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2; }
.trig-lbl { font-size: 15px; font-weight: 700; }
.trig-lbl.a { fill: var(--A); } .trig-lbl.b { fill: var(--B); } .trig-lbl.c { fill: var(--C); } .trig-lbl.t { fill: var(--hi); }
.trig-lbl.m { fill: var(--muted); font-weight: 600; }
.trig-guide { fill: none; stroke: var(--line); stroke-width: 2; stroke-dasharray: 5 6; }
.trig-axis { stroke: var(--muted); stroke-width: 1.5; }
.trig-ray { stroke: var(--C); stroke-width: 1.5; stroke-dasharray: 3 5; opacity: .8; }
.handle.trig-h { stroke: var(--C); fill: var(--fill-c); }
.seg.tt { background: var(--ink); }
.trig-edge.tt { stroke: var(--ink); stroke-width: 4.5; }
.trig-lbl.tt { fill: var(--ink); }
.bar-row b.trig-tt { color: var(--ink); }
.trig-tbl td.now, .trig-tbl th.now { background: var(--hi-soft); font-weight: 600; }
.trig-tbl th .frac { font-size: 13px; }
.trig-eqs { display: grid; gap: 0; }
.trig-eqs .formula { font-size: clamp(26px, 4.6vw, 38px); text-align: center; line-height: 1.6; }
.formula [data-sym="sin"], .formula [data-sym="cos"], .formula [data-sym="tan"] { color: var(--ink); font-weight: 600; }
.trig-specials { max-width: 480px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.trig-specials figure { margin: 0; display: grid; gap: 4px; }
.trig-specials svg { display: block; width: 100%; height: auto; }
.trig-specials figcaption { font-size: 14px; color: var(--muted); text-align: center; }
.trig-sp-lbl { font-family: var(--font-math); font-size: 17px; font-weight: 600; }
.trig-half { fill: none; stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 5 5; }
.illus .trig-sun { fill: var(--hi); }
.illus .trig-shadow { stroke: var(--muted); stroke-width: 9; opacity: .4; stroke-linecap: round; }
.illus .trig-trunk { fill: var(--B); opacity: .75; }
.illus .trig-crown-bg { fill: var(--card); }
.illus .trig-dim { stroke: var(--A); stroke-width: 2; stroke-dasharray: 3 4; }
.illus .trig-crown { fill: var(--fill-c); stroke: var(--C); stroke-width: 2; }
.illus .trig-beam { stroke: var(--hi); stroke-width: 2; stroke-dasharray: 7 6; }
.trig-ok { color: var(--ok); font-weight: 700; }
.trig-tbl td .frac { font-size: 15px; }
`;
  if (!document.getElementById('trig-style')) document.head.append(h('style', { id: 'trig-style' }, CSS));

  /* ① 궁금증 */
  function hook(el, ctx) {
    const G = 190,
      tx = 262,
      top = 40,
      tip = tx - (G - top); // 45°라서 그림자 길이 = 높이
    el.append(
      h('p', { class: 'lead' }, '학교 운동장에 아주 큰 나무가 있어. 꼭대기까지 줄자를 대려면 나무에 올라가야 하는데… 그건 위험하지.'),
      h(
        'figure',
        { class: 'fig' },
        s(
          'svg',
          { viewBox: '0 0 360 225', class: 'illus', role: 'img', 'aria-label': '나무와 그림자, 햇빛이 땅과 이루는 각' },
          s('circle', { cx: 42, cy: 36, r: 18, class: 'trig-sun' }),
          s('line', { x1: 0, y1: G, x2: 360, y2: G, class: 'ground' }),
          s('line', { x1: tip, y1: G, x2: tx, y2: G, class: 'trig-shadow' }),
          s('rect', { x: tx - 7, y: top + 50, width: 14, height: G - top - 50, class: 'trig-trunk' }),
          s('circle', { cx: tx, cy: top + 34, r: 34, class: 'trig-crown-bg' }),
          s('circle', { cx: tx, cy: top + 34, r: 34, class: 'trig-crown' }),
          s('line', { x1: tx + 22, y1: top, x2: tx + 22, y2: G, class: 'trig-dim' }),
          s('line', { x1: tx, y1: top, x2: tip, y2: G, class: 'trig-beam' }),
          s('path', { d: arcPath([tip, G], [tip + 10, G], [tx, top], 32), class: 'trig-arc' }),
          s('text', { x: tip + 38, y: G - 10, class: 'trig-lbl t' }, '45°'),
          s('text', { x: (tip + tx) / 2, y: G + 24, class: 'trig-lbl b', 'text-anchor': 'middle' }, '그림자 10 m'),
          s('text', { x: tx + 28, y: (top + G) / 2 + 40, class: 'trig-lbl a' }, '높이 ?')
        )
      ),
      h('p', null, '그런데 그림자 길이는 바닥에서 쉽게 잴 수 있고, 햇빛이 땅과 이루는 각도 잴 수 있어. 약 2600년 전 탈레스는 이런 방법으로 피라미드 높이를 쟀대. 각 하나와 길이 하나로 높이를 알아낼 수 있을까?')
    );
    M.predict(el, ctx, 'guess', '그림자가 10 m이고, 햇빛이 땅과 45°를 이룰 때 나무 높이는?', ['5 m', '10 m', '14 m쯤', '각도만으로는 알 수 없다']);
  }

  /* ② 만지기: 각은 그대로, 크기만 바꾸기 */
  function concrete(el, ctx) {
    const A0 = [30, 236],
      U = 25,
      MAXW = 250,
      MAXH = 212;
    let deg = 35,
      c = 6;
    let recs = [];
    const svg = s('svg', { viewBox: '0 0 360 268', role: 'img', 'aria-label': '각 A가 고정된 직각삼각형. 초록 점을 끌면 크기가 바뀐다' });
    const layer = s('g');
    const hB = s('circle', { r: 16, class: 'handle trig-h' });
    svg.append(layer, hB);
    const table = h('table', { class: 'vt trig-tbl' });
    const readout = h('div', { class: 'readout' });
    const cmax = () => Math.min(MAXW / U / Math.cos(deg * RAD), MAXH / U / Math.sin(deg * RAD));
    const tri = (cc) => {
      const r = deg * RAD;
      const B = [A0[0] + cc * U * Math.cos(r), A0[1] - cc * U * Math.sin(r)];
      return { B, C: [B[0], A0[1]], a: cc * Math.sin(r), b: cc * Math.cos(r) };
    };

    function draw() {
      const { B, C, a, b } = tri(c);
      const r = deg * RAD;
      const mid = [(A0[0] + B[0]) / 2, (A0[1] + B[1]) / 2];
      const off = 14;
      const hx = mid[0] - Math.sin(r) * off,
        hy = mid[1] - Math.cos(r) * off;
      layer.replaceChildren(
        s('polygon', { points: pts([A0, B, C]), class: 'trig-tri' }),
        ...recs.map((q) => {
          const g = tri(q.c);
          return s('polygon', { points: pts([A0, g.B, g.C]), class: 'trig-ghost' });
        }),
        s('path', { d: arcPath(A0, [A0[0] + 10, A0[1]], B, 30), class: 'trig-arc' }),
        s('polyline', { points: pts([[C[0] - 12, C[1]], [C[0] - 12, C[1] - 12], [C[0], C[1] - 12]]), class: 'right-mark' }),
        s('line', { x1: A0[0], y1: A0[1], x2: C[0], y2: C[1], class: 'trig-edge b' }),
        s('line', { x1: C[0], y1: C[1], x2: B[0], y2: B[1], class: 'trig-edge a' }),
        s('line', { x1: A0[0], y1: A0[1], x2: B[0], y2: B[1], class: 'trig-edge c' }),
        s('text', { x: A0[0] + 36 * Math.cos(r / 2) + 4, y: A0[1] - 36 * Math.sin(r / 2) + 5, class: 'trig-lbl t' }, `${deg}°`),
        s('text', { x: (A0[0] + C[0]) / 2, y: A0[1] + 22, class: 'trig-lbl b', 'text-anchor': 'middle' }, `밑변 ${f1(b)}`),
        s('text', { x: C[0] + 8, y: (B[1] + C[1]) / 2 + 5, class: 'trig-lbl a' }, `높이 ${f1(a)}`),
        s('text', { x: hx, y: hy, class: 'trig-lbl c', 'text-anchor': 'middle', transform: `rotate(${-deg} ${hx.toFixed(1)} ${hy.toFixed(1)})` }, `빗변 ${f1(c)}`),
        s('text', { x: A0[0] - 6, y: A0[1] + 22, class: 'trig-lbl m' }, 'A')
      );
      M.attr(hB, { cx: B[0], cy: B[1] });

      const cols = [...recs.map((q, i) => ({ ...q, name: `기록 ${i + 1}` })), { c, a, b, name: '지금', now: true }];
      const row = (head, fn, isHtml) =>
        h('tr', null, h('th', isHtml ? { html: head } : null, isHtml ? null : head), ...cols.map((q) => h('td', { class: q.now ? 'now' : '' }, fn(q))));
      table.replaceChildren(
        h('tr', null, h('th', null, ''), ...cols.map((q) => h('th', { class: q.now ? 'now' : '' }, q.name))),
        row('<b class="c">빗변</b>', (q) => f1(q.c), true),
        row('<b class="a">높이</b>', (q) => f1(q.a), true),
        row('<b class="b">밑변</b>', (q) => f1(q.b), true),
        row(frac('<b class="a">높이</b>', '<b class="c">빗변</b>'), (q) => f2(q.a / q.c), true),
        row(frac('<b class="b">밑변</b>', '<b class="c">빗변</b>'), (q) => f2(q.b / q.c), true),
        row(frac('<b class="a">높이</b>', '<b class="b">밑변</b>'), (q) => f2(q.a / q.b), true)
      );
      readout.innerHTML =
        `각 A = <b>${deg}°</b>일 때<br><b class="a">높이</b> ÷ <b class="c">빗변</b> = <b>${f2(a / c)}</b>, ` +
        `<b class="b">밑변</b> ÷ <b class="c">빗변</b> = <b>${f2(b / c)}</b>, <b class="a">높이</b> ÷ <b class="b">밑변</b> = <b>${f2(a / b)}</b>`;
    }

    M.draggable(hB, svg, {
      onMove: (p) => {
        const r = deg * RAD;
        const t = ((p.x - A0[0]) * Math.cos(r) - (p.y - A0[1]) * Math.sin(r)) / U;
        c = M.clamp(Math.round(t * 10) / 10, 3, Math.floor(cmax() * 10) / 10);
        draw();
      },
    });
    const note = h('p', { class: 'muted small' }, '흐린 점선은 기록해 둔 삼각형이야. 크기만 다르고 모양은 똑같지?');
    const sAng = M.slider({
      id: 'tr-ang',
      sym: 'A',
      label: '각도',
      min: 20,
      max: 70,
      step: 1,
      value: deg,
      color: '--hi',
      fmt: (v) => v + '°',
      onInput: (v) => {
        deg = v;
        c = Math.min(c, Math.floor(cmax() * 10) / 10);
        if (recs.length) {
          recs = [];
          note.textContent = '각이 바뀌었으니 표를 새로 시작할게. 이 각에서도 크기를 바꿔 기록해 봐.';
        }
        draw();
      },
    });
    const recBtn = h('button', { class: 'btn primary', type: 'button' }, '이 크기 기록하기');
    recBtn.addEventListener('click', () => {
      if (recs.some((q) => Math.abs(q.c - c) < 0.25)) {
        M.toast('초록 점을 끌어서 크기를 바꾼 다음 기록해 봐.', 'think');
        return;
      }
      const g = tri(c);
      recs.push({ c, a: g.a, b: g.b });
      if (recs.length > 3) recs.shift();
      draw();
      if (recs.length >= 3 && q.hidden) q.hidden = false;
    });

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint', hidden: true },
      h('p', null, h('strong', null, '생각해 보기 '), '각 A는 그대로 두고 크기만 바꿨어. 표에서 바뀌지 않는 것은?'),
      h(
        'div',
        { class: 'options' },
        ['변의 길이', '변의 길이의 비(나눈 값)', '둘 다 바뀐다'].map((o, i) =>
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
                    ? '맞아! 각이 같은 직각삼각형은 모두 <b>닮음</b>(확대·축소)이야. 길이는 다 같은 배수로 커지니까 나눈 값은 그대로야. 그래서 “각 A의 비”라고 이름 붙일 수 있어. 이게 <b>삼각비</b>!'
                    : '표의 아래 세 줄을 다시 봐. 크기가 바뀌어도 그대로인 숫자가 있어.';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '초록 점을 끌어서 삼각형을 키웠다 줄였다 해 봐. 각 A는 그대로야. 크기를 바꿀 때마다 기록 버튼을 눌러서 표를 채워 봐.'),
      h(
        'div',
        { class: 'split' },
        h('figure', { class: 'fig' }, svg),
        h('div', { class: 'controls' }, sAng, h('div', { class: 'row' }, recBtn), h('div', { class: 'table-wrap' }, table), note)
      ),
      readout,
      q
    );
    draw();
  }

  /* ③ 보기: 빗변이 1인 삼각형으로 sin·cos·tan 보기 */
  function pictorial(el, ctx) {
    const O = [40, 365],
      R = 200,
      TOPY = 10;
    let deg = 20;
    const svg = s('svg', { viewBox: '0 0 340 392', role: 'img', 'aria-label': '빗변이 1인 직각삼각형과 사분원' });
    const tx = O[0] + R;
    svg.append(
      s('path', { d: `M${O[0] + R} ${O[1]} A${R} ${R} 0 0 0 ${O[0]} ${O[1] - R}`, class: 'trig-guide' }),
      s('line', { x1: O[0], y1: O[1], x2: 336, y2: O[1], class: 'trig-axis' }),
      s('line', { x1: O[0], y1: O[1], x2: O[0], y2: TOPY, class: 'trig-axis' }),
      s('line', { x1: tx, y1: O[1], x2: tx, y2: TOPY, class: 'trig-guide' }),
      s('text', { x: tx, y: O[1] + 20, class: 'trig-lbl m', 'text-anchor': 'middle' }, '1')
    );
    const layer = s('g');
    const hP = s('circle', { r: 16, class: 'handle trig-h' });
    svg.append(layer, hP);
    const meter = h('div', { class: 'meter' });
    const readout = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const found = { t1: false, s5: false };
    let missionDone = false;

    function draw() {
      const r = deg * RAD;
      const sn = Math.sin(r),
        cs = Math.cos(r),
        tn = deg < 90 ? Math.tan(r) : Infinity;
      const P = [O[0] + R * cs, O[1] - R * sn];
      const F = [P[0], O[1]];
      const Ty = Math.max(TOPY, O[1] - R * (isFinite(tn) ? tn : 99));
      const clipped = !isFinite(tn) || O[1] - R * tn < TOPY;
      const rayEnd = deg < 90 ? (clipped ? [O[0] + (O[1] - TOPY) / Math.max(tn, 1e-9), TOPY] : [tx, Ty]) : [O[0], TOPY];
      const hyMid = [(O[0] + P[0]) / 2 - sn * 14, (O[1] + P[1]) / 2 - cs * 14];
      layer.replaceChildren(
        s('line', { x1: P[0], y1: P[1], x2: rayEnd[0], y2: rayEnd[1], class: 'trig-ray' }),
        s('polygon', { points: pts([O, F, P]), class: 'trig-tri' }),
        deg > 0 ? s('path', { d: arcPath(O, [O[0] + 10, O[1]], P, 30), class: 'trig-arc' }) : '',
        deg > 6 && deg < 84 ? s('polyline', { points: pts([[F[0] - 10, F[1]], [F[0] - 10, F[1] - 10], [F[0], F[1] - 10]]), class: 'right-mark' }) : '',
        deg < 90 ? s('line', { x1: tx, y1: O[1], x2: tx, y2: Ty, class: 'trig-edge tt' }) : '',
        s('line', { x1: O[0], y1: O[1], x2: F[0], y2: F[1], class: 'trig-edge b' }),
        s('line', { x1: F[0], y1: F[1], x2: P[0], y2: P[1], class: 'trig-edge a' }),
        s('line', { x1: O[0], y1: O[1], x2: P[0], y2: P[1], class: 'trig-edge c' }),
        s('text', { x: hyMid[0], y: hyMid[1], class: 'trig-lbl c', 'text-anchor': 'middle', transform: `rotate(${-deg} ${hyMid[0].toFixed(1)} ${hyMid[1].toFixed(1)})` }, '빗변 1'),
        s('text', { x: O[0] + 38 * Math.cos(r / 2) + 2, y: O[1] - 38 * Math.sin(r / 2) + 5, class: 'trig-lbl t' }, `${deg}°`),
        deg > 3 ? s('text', { x: F[0] - 6, y: (P[1] + F[1]) / 2 + 5, class: 'trig-lbl a', 'text-anchor': 'end' }, `sin ${f2(sn)}`) : '',
        deg < 87 ? s('text', { x: (O[0] + F[0]) / 2, y: O[1] + 20, class: 'trig-lbl b', 'text-anchor': 'middle' }, `cos ${f2(cs)}`) : '',
        deg < 90 && deg > 2 ? s('text', { x: tx + 6, y: Math.max(TOPY + 14, (O[1] + Ty) / 2 + 5), class: 'trig-lbl tt' }, clipped ? `tan ${f2(tn)} ↑` : `tan ${f2(tn)}`) : ''
      );
      M.attr(hP, { cx: P[0], cy: P[1] });

      const tmax = 2;
      const bar = (label, cls, v, max, shown) =>
        h(
          'div',
          { class: 'bar-row' },
          h('span', null, h('b', { class: cls === 'tt' ? 'trig-tt' : cls }, label)),
          h('div', { class: 'bar' }, h('i', { class: 'seg ' + cls, style: { width: Math.min(100, (Math.min(v, max) / max) * 100) + '%' } })),
          h('output', null, shown)
        );
      meter.replaceChildren(
        bar('sin', 'a', sn, 1, f2(sn)),
        bar('cos', 'b', cs, 1, f2(cs)),
        bar('tan', 'tt', isFinite(tn) ? tn : tmax, tmax, isFinite(tn) ? f2(tn) : '없음')
      );
      readout.innerHTML =
        deg === 90
          ? '90°면 밑변이 0이 돼서 높이 ÷ 밑변을 계산할 수 없어. 그래서 tan 90°는 <b>없어</b>.'
          : `빗변이 1이니까 <b class="a">높이 = sin ${deg}°</b>, <b class="b">밑변 = cos ${deg}°</b>.<br>` +
            `<b>tan ${deg}°</b> = 높이 ÷ 밑변 = ${f2(sn)} ÷ ${f2(cs)} = <b>${f2(tn)}</b>. 그림에선 밑변을 1로 늘렸을 때의 높이(오른쪽 세로선)야.`;

      if (deg === 45 && !found.t1) {
        found.t1 = true;
        M.toast('tan 45° = 1! 높이와 밑변이 똑같아.');
      }
      if (deg === 30 && !found.s5) {
        found.s5 = true;
        M.toast('sin 30° = 0.5! 높이가 빗변의 딱 절반.');
      }
      if (!missionDone && found.t1 && found.s5) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> tan 45° = 1, sin 30° = 0.5. 이제 각을 0°에서 90°까지 쭉 움직여 봐. sin과 cos는 서로 반대로 움직이지?'
        : `<b>미션</b> ① tan이 딱 <b>1</b>이 되는 각 찾기 ${found.t1 ? '<span class="trig-ok">✓ 45°</span>' : ''}<br>② sin이 딱 <b>0.5</b>가 되는 각 찾기 ${found.s5 ? '<span class="trig-ok">✓ 30°</span>' : ''}`;
    }

    const sAng = M.slider({
      id: 'tr-th',
      sym: 'A',
      label: '각도',
      min: 0,
      max: 90,
      step: 1,
      value: deg,
      color: '--hi',
      fmt: (v) => v + '°',
      onInput: (v) => ((deg = v), draw()),
    });
    M.draggable(hP, svg, {
      onMove: (p) => {
        const a = Math.atan2(O[1] - p.y, p.x - O[0]) / RAD;
        deg = Math.round(M.clamp(a, 0, 90));
        sAng.set(deg);
        draw();
      },
    });

    el.append(
      h('p', { class: 'lead' }, '이번엔 빗변을 1로 고정했어. 초록 점을 원을 따라 끌거나 슬라이더를 움직여 봐. 빗변이 1이면 높이와 밑변 길이가 곧 삼각비야.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, sAng, meter, readout))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const eqs = h('div', {
      class: 'trig-eqs',
      html:
        `<div class="formula"><span data-sym="sin">sin <i class="trig-ref">A</i></span> = ${frac('<span data-sym="a">높이</span>', '<span data-sym="c">빗변</span>')}</div>` +
        `<div class="formula"><span data-sym="cos">cos <i class="trig-ref">A</i></span> = ${frac('<span data-sym="b">밑변</span>', '<span data-sym="c">빗변</span>')}</div>` +
        `<div class="formula"><span data-sym="tan">tan <i class="trig-ref">A</i></span> = ${frac('<span data-sym="a">높이</span>', '<span data-sym="b">밑변</span>')}</div>`,
    });
    const A = [24, 196],
      C = [256, 196],
      B = [256, 46];
    const fig = s('svg', { viewBox: '0 0 330 236', class: 'linkfig', role: 'img', 'aria-label': '기준각 A가 표시된 직각삼각형' });
    let ref = 'A';
    const note = h('p', { class: 'sym-note' }, '식의 부분을 눌러 봐. 그림에서 어느 변인지 빛날 거야.');
    const notes = {};
    const setNotes = () =>
      Object.assign(notes, {
        sin: `<b>sin ${ref}</b> = <b class="a">높이</b> ÷ <b class="c">빗변</b>. 기준각 ${ref}의 맞은편 변이 빗변의 몇 배인지야.`,
        cos: `<b>cos ${ref}</b> = <b class="b">밑변</b> ÷ <b class="c">빗변</b>. 각 ${ref}를 끼고 있는 변이 빗변의 몇 배인지야.`,
        tan: `<b>tan ${ref}</b> = <b class="a">높이</b> ÷ <b class="b">밑변</b>. 밑변 1칸 갈 때 몇 칸 올라가나, 바로 <b>기울기</b>야!`,
        a: `<b class="a">높이</b> = 기준각 ${ref}의 <b>맞은편</b> 변.`,
        b: `<b class="b">밑변</b> = 기준각 ${ref}와 직각 사이에 있는 변.`,
        c: '<b class="c">빗변</b> = 직각의 맞은편 변. 기준각이 바뀌어도 빗변은 항상 그대로야.',
      });
    function drawFig() {
      const refA = ref === 'A';
      const V = refA ? A : B;
      const vert = refA ? 'a' : 'b',
        horz = refA ? 'b' : 'a';
      const nm = { a: '높이', b: '밑변' };
      const sy = { a: 'a sin tan', b: 'b cos tan' };
      const hm = [(A[0] + B[0]) / 2 - 12, (A[1] + B[1]) / 2 - 14];
      const rot = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
      fig.replaceChildren(
        s('polygon', { points: pts([A, C, B]), class: 'trig-tri' }),
        s('path', { d: refA ? arcPath(A, C, B, 40) : arcPath(B, C, A, 40), class: 'trig-arc', 'data-sym': 'sin cos tan' }),
        s('polyline', { points: pts([[C[0] - 14, C[1]], [C[0] - 14, C[1] - 14], [C[0], C[1] - 14]]), class: 'right-mark' }),
        s('line', { x1: A[0], y1: A[1], x2: C[0], y2: C[1], class: 'trig-edge ' + horz, 'data-sym': sy[horz] }),
        s('line', { x1: C[0], y1: C[1], x2: B[0], y2: B[1], class: 'trig-edge ' + vert, 'data-sym': sy[vert] }),
        s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'trig-edge c', 'data-sym': 'c sin cos' }),
        s('text', { x: (A[0] + C[0]) / 2, y: C[1] + 26, class: 'trig-lbl ' + horz, 'text-anchor': 'middle', 'data-sym': sy[horz] }, nm[horz]),
        s('text', { x: C[0] + 10, y: (B[1] + C[1]) / 2 + 5, class: 'trig-lbl ' + vert, 'data-sym': sy[vert] }, nm[vert]),
        s('text', { x: hm[0], y: hm[1], class: 'trig-lbl c', 'text-anchor': 'middle', transform: `rotate(${rot.toFixed(1)} ${hm[0]} ${hm[1]})`, 'data-sym': 'c sin cos' }, '빗변'),
        s('text', { x: A[0] - 4, y: A[1] + 26, class: 'trig-lbl m' }, 'A'),
        s('text', { x: B[0] + 4, y: B[1] - 10, class: 'trig-lbl m' }, 'B'),
        s('text', { x: C[0] + 6, y: C[1] + 26, class: 'trig-lbl m' }, 'C'),
        refA
          ? s('text', { x: V[0] + 48, y: V[1] - 9, class: 'trig-lbl t' }, '기준각')
          : s('text', { x: V[0] + 10, y: V[1] + 34, class: 'trig-lbl t' }, '기준각')
      );
    }
    setNotes();
    drawFig();
    const pick = M.linkSymbols(eqs, fig, notes, note);
    const flip = h('button', { class: 'btn ghost', type: 'button' }, '기준각을 B로 바꾸기');
    flip.addEventListener('click', () => {
      ref = ref === 'A' ? 'B' : 'A';
      eqs.querySelectorAll('.trig-ref').forEach((e) => (e.textContent = ref));
      flip.textContent = ref === 'A' ? '기준각을 B로 바꾸기' : '기준각을 A로 되돌리기';
      setNotes();
      drawFig();
      pick(null);
      note.innerHTML =
        ref === 'B'
          ? '기준각을 B로 바꾸니 <b>높이와 밑변이 서로 바뀌었어</b>. 삼각형을 돌려서 B가 왼쪽 아래에 오게 보면 똑같은 모양이야. 빗변은 그대로!'
          : '다시 기준각 A. 식의 부분을 눌러 봐.';
    });

    // 특수각 그림
    const isoFig = s(
      'svg',
      { viewBox: '0 0 170 160', role: 'img', 'aria-label': '직각이등변삼각형 1, 1, 루트2' },
      s('polygon', { points: '20,130 130,130 130,20', class: 'trig-tri' }),
      s('line', { x1: 20, y1: 130, x2: 130, y2: 130, class: 'trig-edge b' }),
      s('line', { x1: 130, y1: 130, x2: 130, y2: 20, class: 'trig-edge a' }),
      s('line', { x1: 20, y1: 130, x2: 130, y2: 20, class: 'trig-edge c' }),
      s('path', { d: arcPath([20, 130], [130, 130], [130, 20], 26), class: 'trig-arc' }),
      s('polyline', { points: '118,130 118,118 130,118', class: 'right-mark' }),
      s('text', { x: 52, y: 124, class: 'trig-lbl t' }, '45°'),
      s('text', { x: 75, y: 152, class: 'trig-sp-lbl b', 'text-anchor': 'middle' }, '1'),
      s('text', { x: 140, y: 80, class: 'trig-sp-lbl a' }, '1'),
      s('text', { x: 64, y: 66, class: 'trig-sp-lbl c', 'text-anchor': 'middle' }, '√2')
    );
    const eqFig = s(
      'svg',
      { viewBox: '0 0 170 160', role: 'img', 'aria-label': '정삼각형을 반으로 자른 삼각형 1, 루트3, 2' },
      s('polygon', { points: '30,134 30,14 98,134', class: 'trig-half' }),
      s('polygon', { points: '30,134 98,134 98,14', class: 'trig-tri' }),
      s('line', { x1: 30, y1: 134, x2: 98, y2: 134, class: 'trig-edge b' }),
      s('line', { x1: 98, y1: 134, x2: 98, y2: 14, class: 'trig-edge a' }),
      s('line', { x1: 30, y1: 134, x2: 98, y2: 14, class: 'trig-edge c' }),
      s('path', { d: arcPath([30, 134], [98, 134], [98, 14], 22), class: 'trig-arc' }),
      s('path', { d: arcPath([98, 14], [98, 134], [30, 134], 22), class: 'trig-arc' }),
      s('polyline', { points: '88,134 88,124 98,124', class: 'right-mark' }),
      s('text', { x: 54, y: 127, class: 'trig-lbl t' }, '60°'),
      s('text', { x: 106, y: 30, class: 'trig-lbl t' }, '30°'),
      s('text', { x: 64, y: 154, class: 'trig-sp-lbl b', 'text-anchor': 'middle' }, '1'),
      s('text', { x: 106, y: 86, class: 'trig-sp-lbl a' }, '√3'),
      s('text', { x: 50, y: 70, class: 'trig-sp-lbl c', 'text-anchor': 'end' }, '2')
    );
    const r3 = '√3';
    const table = h('table', {
      class: 'vt trig-tbl',
      html:
        '<tr><th>각</th><th>sin</th><th>cos</th><th>tan</th></tr>' +
        `<tr><th>30°</th><td>${frac(1, 2)}</td><td>${frac(r3, 2)}</td><td>${frac(1, r3)}</td></tr>` +
        `<tr><th>45°</th><td>${frac(1, '√2')}</td><td>${frac(1, '√2')}</td><td>1</td></tr>` +
        `<tr><th>60°</th><td>${frac(r3, 2)}</td><td>${frac(1, 2)}</td><td>${r3}</td></tr>`,
    });

    const guess = ctx.saved('guess');
    const cb =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “10 m”를 골랐지? 정답! 높이 = 그림자 × tan 45° = 10 × 1 = 10 m. 45°면 높이와 밑변이 같아.'
          : '궁금증 단계의 나무 높이는 10 m야. 높이 = 그림자 × tan 45° = 10 × 1 = 10. 각 하나와 길이 하나만 있으면 충분했어!';

    el.append(
      h('div', { class: 'split' }, h('div', null, eqs, note, h('div', { class: 'row' }, flip)), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '각이 정해지면 직각삼각형의 모양이 정해지고, 모양이 같으면 ', h('b', null, '변의 비'), '도 같다. 그 비에 붙인 이름이 sin, cos, tan.'),
      h('h3', null, '삼각비로 길이 구하기'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline"><b class="a">높이</b> = <b class="c">빗변</b> × sin <i>A</i></span>' }),
        h('li', { html: '<span class="formula inline"><b class="b">밑변</b> = <b class="c">빗변</b> × cos <i>A</i></span>' }),
        h('li', { html: '<span class="formula inline"><b class="a">높이</b> = <b class="b">밑변</b> × tan <i>A</i></span> (나무 높이 = 그림자 × tan)' })
      ),
      cb ? h('p', { class: 'callback' }, cb) : '',
      h('h3', null, '외우지 말고 그려서 꺼내 쓰는 특수각'),
      h(
        'div',
        { class: 'trig-specials' },
        h('figure', null, isoFig, h('figcaption', null, '직각이등변삼각형: 1 : 1 : √2')),
        h('figure', null, eqFig, h('figcaption', null, '정삼각형의 반: 1 : √3 : 2'))
      ),
      h('div', { class: 'table-wrap' }, table),
      h('p', { class: 'muted small', html: '예) sin 30°: 30°의 맞은편은 1, 빗변은 2 → 1/2. 피타고라스(1² + 1² = (√2)², 1² + (√3)² = 2²)로 변의 길이를 구한 거야. 1/√2 = √2/2, 1/√3 = √3/3 처럼 쓰기도 해.' }),
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 각이 90°보다 커지면? 삼각함수(Lv8)')
    );
    pick(null);
  }

  M.concepts['L6-06'] = {
    prereq: ['L6-05', 'L5-09'],
    steps: {
      hook: { goal: '올라가지 않고 나무 높이를 재는 방법이 있을까? 먼저 짐작해 봐.', render: hook },
      concrete: { goal: '각은 그대로 두고 크기만 바꿔 봐. 변의 길이와 “나눈 값” 중 무엇이 그대로인지 찾아.', render: concrete },
      pictorial: { goal: '빗변이 1이면 sin, cos, tan이 그림의 길이로 보여. 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 이름 붙이기! sin, cos, tan이 어느 변 ÷ 어느 변인지 그림과 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “sin 30° = 1/2이라는데, 삼각형 크기가 다르면 값도 달라지는 거 아냐?”라고 물어. 삼각비가 왜 각도만으로 정해지는지, 그리고 그걸로 어떻게 나무 높이를 잴 수 있는지 설명해 줘.',
      starter: '각이 같은 직각삼각형은…',
      keyIdeas: [
        '한 예각이 같은 직각삼각형은 모두 닮음이라서, 크기가 달라도 변의 길이의 비가 일정하다. 그 비가 삼각비다',
        'sin = 높이/빗변, cos = 밑변/빗변, tan = 높이/밑변이고, 높이·밑변은 기준각에 따라 정해진다 (기준각의 맞은편이 높이)',
        '삼각비를 알면 각 하나와 변 하나만으로 다른 변을 구할 수 있다 (예: 높이 = 그림자 × tan)',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'sin 30°의 값은? (소수나 분수로)', answer: 0.5, hint: '정삼각형을 반으로 자른 삼각형을 그려 봐. 30°의 맞은편 변은?', why: '빗변 2, 30°의 맞은편 변 1 → sin 30° = 1/2' },
      { id: 'p2', badge: 'calc', type: 'num', q: 'tan 45°의 값은?', answer: 1, hint: '직각이등변삼각형에서 높이와 밑변은?', why: '높이 = 밑변이라 tan 45° = 1/1 = 1' },
      { id: 'p3', badge: 'calc', type: 'choice', q: '세 변이 3, 4, 5인 직각삼각형에서 길이 3인 변의 맞은편 각을 A라고 할 때, cos A는?', options: ['3/5', '4/5', '3/4', '4/3'], answer: 1, hint: '각 A를 끼고 있는 변(밑변)은 몇일까? 빗변은 가장 긴 변.', why: 'A의 맞은편이 3(높이)이니까 밑변은 4, 빗변 5 → cos A = 4/5' },
      { id: 'p4', badge: 'calc', type: 'num', q: '빗변이 10이고 한 예각이 30°인 직각삼각형에서, 30°의 맞은편 변의 길이는?', answer: 5, hint: '높이 = 빗변 × sin 30°', why: '10 × sin 30° = 10 × 1/2 = 5' },
      { id: 'p5', badge: 'apply', type: 'num', q: '햇빛이 땅과 45°를 이룰 때 나무 그림자 길이가 12 m였어. 나무 높이는?', answer: 12, unit: 'm', hint: '높이 = 그림자 × tan 45°', why: '12 × tan 45° = 12 × 1 = 12 m' },
      { id: 'p6', badge: 'apply', type: 'num', q: '건물에서 20 m 떨어진 곳에 누워서 건물 꼭대기를 올려다본 각이 35°였어. tan 35° ≈ 0.7이라면 건물 높이는 약 몇 m?', answer: 14, tol: 0.05, unit: 'm', hint: '밑변 20, 높이를 구하려면 tan', why: '높이 = 20 × tan 35° ≈ 20 × 0.7 = 14 m' },
      { id: 'p7', badge: 'apply', type: 'num', q: '길이 8 m인 경사로가 바닥과 30°를 이루고 있어. 경사로 끝까지 올라가면 바닥보다 몇 m 높아질까?', answer: 4, unit: 'm', hint: '경사로가 빗변, 올라간 높이는 30°의 맞은편 변', why: '높이 = 8 × sin 30° = 8 × 1/2 = 4 m' },
    ],
  };
})();
