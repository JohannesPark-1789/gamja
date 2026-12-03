/* Lv7-6 직선의 방정식과 수직 조건 m₁m₂ = −1 */
(function () {
  const { h, s } = M;

  const CSS = `
.le-l1 { stroke: var(--A); stroke-width: 3.5; stroke-linecap: round; }
.le-l2 { stroke: var(--B); stroke-width: 3.5; stroke-linecap: round; }
.le-ghost { stroke: var(--muted); stroke-width: 2; stroke-dasharray: 6 6; opacity: .6; }
.le-run { stroke: var(--C); stroke-width: 4; stroke-linecap: round; }
.le-rise { stroke: var(--sun); stroke-width: 4; stroke-linecap: round; }
.le-tlbl { font: 700 15px var(--font-ui); paint-order: stroke; stroke: var(--card); stroke-width: 4px; }
.le-tlbl.run { fill: var(--C); } .le-tlbl.rise { fill: var(--ink); }
.le-pt { fill: var(--ink); stroke: var(--card); stroke-width: 2; }
.le-plbl { font: 700 15px var(--font-ui); paint-order: stroke; stroke: var(--card); stroke-width: 4px; }
.le-road { stroke: var(--piece); stroke-width: 16; stroke-linecap: round; }
.le-road-mid { stroke: var(--card); stroke-width: 2; stroke-dasharray: 10 8; }
.le-alley { stroke: var(--hi); stroke-width: 3; stroke-dasharray: 7 6; }
.le-house { fill: var(--fill-b); stroke: var(--B); stroke-width: 2.5; stroke-linejoin: round; }
.le-q { font: 700 26px var(--font-display); fill: var(--hi); }
.le-status { font-weight: 700; }
.le-status.ok { color: var(--ok); }
.le-f [data-sym="m1"] { color: var(--A); }
.le-f [data-sym="m2"] { color: var(--B); }
.le-f [data-sym="neg"] { color: var(--hi); }
.le-check { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 2px; }
.le-check li::before { content: "☐ "; }
.le-check li.done { color: var(--ok); }
.le-check li.done::before { content: "☑ "; }
.le-eqs { display: grid; gap: 8px; }
.le-eqs .formula.live { font-size: 24px; }
`;
  if (!document.getElementById('le-style')) document.head.append(h('style', { id: 'le-style', text: CSS }));

  /* 분수 도우미 */
  const gcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a || 1;
  };
  const fr = (n, d) => {
    if (d < 0) (n = -n), (d = -d);
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  };
  const fhtml = (f) =>
    f.d === 1 ? M.fmt(f.n) : `${f.n < 0 ? '−' : ''}<span class="frac"><span class="num">${Math.abs(f.n)}</span><span class="den">${f.d}</span></span>`;
  const ftxt = (f) => (f.d === 1 ? M.fmt(f.n) : `${f.n < 0 ? '−' : ''}${Math.abs(f.n)}/${f.d}`);
  /** y = mx + c 꼴 html (m, c는 분수) */
  const lineHtml = (m, c) => {
    let t = '<i>y</i> = ';
    let lead = '';
    if (m.n !== 0) lead = m.n === m.d ? '<i>x</i>' : m.n === -m.d ? '−<i>x</i>' : fhtml(m) + '<i>x</i>';
    if (!lead) return t + fhtml(c);
    t += lead;
    if (c.n !== 0) t += (c.n < 0 ? ' − ' : ' + ') + fhtml({ n: Math.abs(c.n), d: c.d });
    return t;
  };
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));

  /** 평면 P 위에 점 A를 지나고 방향 (dx, dy)인 직선 (충분히 길게) */
  const fullLine = (P, A, dx, dy, cls) => {
    const L = Math.hypot(dx, dy) || 1;
    const k = 60 / L;
    return s('line', { x1: P.X(A[0] - dx * k), y1: P.Y(A[1] - dy * k), x2: P.X(A[0] + dx * k), y2: P.Y(A[1] + dy * k), class: cls });
  };
  /** 기울기 삼각형: A에서 가로(run) 다음 세로(rise). rot(라디안)만큼 A 중심으로 돌린 모습 */
  const slopeTri = (P, A, run, rise, rot = 0, labels = true) => {
    const R = (v) => [A[0] + v[0] * Math.cos(rot) - v[1] * Math.sin(rot), A[1] + v[0] * Math.sin(rot) + v[1] * Math.cos(rot)];
    const p1 = R([run, 0]),
      p2 = R([run, rise]);
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const off = (p, q, o) => {
      // 변 바깥쪽으로 라벨 띄우기 (삼각형 무게중심 반대편)
      const g = [(A[0] + p1[0] + p2[0]) / 3, (A[1] + p1[1] + p2[1]) / 3];
      const m = mid(p, q);
      const v = [m[0] - g[0], m[1] - g[1]];
      const l = Math.hypot(...v) || 1;
      return [m[0] + (v[0] / l) * o, m[1] + (v[1] / l) * o];
    };
    const lr = off(A, p1, 0.55),
      lu = off(p1, p2, 0.55);
    return [
      s('line', { x1: P.X(A[0]), y1: P.Y(A[1]), x2: P.X(p1[0]), y2: P.Y(p1[1]), class: 'le-run' }),
      s('line', { x1: P.X(p1[0]), y1: P.Y(p1[1]), x2: P.X(p2[0]), y2: P.Y(p2[1]), class: 'le-rise' }),
      labels ? s('text', { x: P.X(lr[0]), y: P.Y(lr[1]) + 5, class: 'le-tlbl run', 'text-anchor': 'middle' }, `가로 ${M.fmt(run)}`) : null,
      labels ? s('text', { x: P.X(lu[0]), y: P.Y(lu[1]) + 5, class: 'le-tlbl rise', 'text-anchor': 'middle' }, `세로 ${M.fmt(rise)}`) : null,
    ];
  };
  /** 두 직선이 수직일 때 교점의 직각 표시 */
  const rightMark = (P, I, u1, u2, sz = 0.45) => {
    const n1 = Math.hypot(...u1),
      n2 = Math.hypot(...u2);
    const a = [(u1[0] / n1) * sz, (u1[1] / n1) * sz],
      b = [(u2[0] / n2) * sz, (u2[1] / n2) * sz];
    const pts = [
      [I[0] + a[0], I[1] + a[1]],
      [I[0] + a[0] + b[0], I[1] + a[1] + b[1]],
      [I[0] + b[0], I[1] + b[1]],
    ];
    return s('polyline', { points: pts.map((p) => `${P.X(p[0])},${P.Y(p[1])}`).join(' '), class: 'right-mark' });
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const P = M.plane({ xmin: -1, xmax: 9, ymin: -1, ymax: 7, width: 360, labelEvery: 2 });
    // 큰길 y = 2x − 6 위의 점, 집 (7, 2): 수선의 발 = (5, 4)... 집에서 큰길로 내린 수직 골목
    const road = [
      [2.6, -0.8],
      [6.6, 7.2],
    ];
    P.svg.append(
      s('line', { x1: P.X(road[0][0]), y1: P.Y(road[0][1]), x2: P.X(road[1][0]), y2: P.Y(road[1][1]), class: 'le-road' }),
      s('line', { x1: P.X(road[0][0]), y1: P.Y(road[0][1]), x2: P.X(road[1][0]), y2: P.Y(road[1][1]), class: 'le-road-mid' }),
      s('line', { x1: P.X(1), y1: P.Y(5), x2: P.X(4.6), y2: P.Y(3.2), class: 'le-alley' }),
      s('polygon', { points: [[0.3, 5], [1, 5.9], [1.7, 5], [1.7, 4.2], [0.3, 4.2]].map((p) => `${P.X(p[0])},${P.Y(p[1])}`).join(' '), class: 'le-house' }),
      s('text', { x: P.X(1), y: P.Y(3.5), 'text-anchor': 'middle', class: 'le-plbl' }, '우리 집'),
      s('text', { x: P.X(3), y: P.Y(4.7), 'text-anchor': 'middle', class: 'le-q' }, '?'),
      s('text', { x: P.X(7.4), y: P.Y(5.6), 'text-anchor': 'middle', class: 'le-plbl' }, '큰길'),
      s('text', { x: P.X(7.4), y: P.Y(5.0), 'text-anchor': 'middle', class: 'small-lbl' }, '기울기 2')
    );
    P.svg.setAttribute('aria-label', '기울기 2인 큰길과 집에서 큰길로 가는 골목길');
    el.append(
      h('p', { class: 'lead' }, '우리 집에서 큰길까지 골목길을 새로 낸대. 가장 짧게 내려면 큰길과 “직각”으로 만나야 해. 지도에 좌표를 그리면 큰길의 기울기는 2야.'),
      h('figure', { class: 'fig', style: { maxWidth: '420px' } }, P.svg),
      h('p', null, '그럼 골목길은 기울기를 얼마로 해야 큰길과 딱 직각이 될까? 중2 때 배운 “기울기”만으로 직각을 알아낼 수 있을까?')
    );
    M.predict(el, ctx, 'guess', '기울기가 2인 큰길과 직각으로 만나는 골목길의 기울기는?', ['−2', '−½', '½', '0']);
  }

  /* ② 만지기: 두 점으로 직선 만들고, 기울기 삼각형째로 90° 돌리기 */
  function concrete(el, ctx) {
    const P = M.plane({ xmin: -5, xmax: 7, ymin: -4, ymax: 7, width: 400, labelEvery: 2 });
    const layer = s('g');
    const hA = s('circle', { r: 16, class: 'handle a' });
    const hB = s('circle', { r: 16, class: 'handle b' });
    P.svg.append(layer, hA, hB);
    P.svg.setAttribute('aria-label', '두 점을 지나는 직선과 기울기 삼각형');

    let A = [0, 0],
      B = [3, 2],
      th = 0; // 돌린 각 (0 또는 π/2 사이 애니메이션)
    let turned = false;
    const readout = h('div', { class: 'readout' });
    const btn = h('button', { class: 'btn primary', type: 'button' }, '직선을 90° 돌리기');
    const q = h('div', { class: 'checkpoint', hidden: true });

    function draw() {
      const run = B[0] - A[0],
        rise = B[1] - A[1];
      const cr = Math.cos(th),
        sr = Math.sin(th);
      const v2 = [run * cr - rise * sr, run * sr + rise * cr];
      put(
        layer,
        fullLine(P, A, run, rise, 'le-l1'),
        th > 0 ? fullLine(P, A, v2[0], v2[1], 'le-l2') : null,
        th > 0 ? slopeTri(P, A, run, rise, 0, false) : null,
        slopeTri(P, A, run, rise, th),
        th >= Math.PI / 2 - 1e-6 ? rightMark(P, A, [run, rise], v2) : null
      );
      M.attr(hA, { cx: P.X(A[0]), cy: P.Y(A[1]) });
      M.attr(hB, { cx: P.X(B[0]), cy: P.Y(B[1]) });
      const m1 = fr(rise, run);
      if (th < 1e-6) {
        readout.innerHTML = `기울기 = <span class="formula inline"><span class="frac"><span class="num">세로</span><span class="den">가로</span></span> = <span class="frac"><span class="num">${M.fmt(rise)}</span><span class="den">${M.fmt(run)}</span></span> = <b class="a">${fhtml(m1)}</b></span>`;
      } else {
        const m2 = fr(run, -rise);
        readout.innerHTML =
          `돌리니까 <b>가로 ${M.fmt(run)}</b>은 세로가 되고, <b>세로 ${M.fmt(rise)}</b>는 반대 방향 가로(${M.fmt(-rise)})가 됐어.<br>` +
          `<span class="formula inline">새 기울기 = <span class="frac"><span class="num">${M.fmt(run)}</span><span class="den">${M.fmt(-rise)}</span></span> = <b class="b">${fhtml(m2)}</b></span><br>` +
          `<span class="formula inline">두 기울기의 곱: <b class="a">${fhtml(m1)}</b> × <b class="b">${fhtml(m2)}</b> = <b>−1</b></span>`;
      }
      requestAnimationFrame(() => M.fitFormulas(readout));
    }

    const snap = (p) => [M.clamp(Math.round(p.x / P.unit + P.xmin), -4, 6), M.clamp(Math.round(P.ymax - p.y / P.unit), -3, 6)];
    M.draggable(hA, P.svg, {
      onMove: (p) => {
        const n = snap(p);
        if (n[0] === B[0] || n[1] === B[1]) return; // 가로·세로가 0이면 기울기 삼각형이 사라지니 막기
        A = n;
        draw();
      },
    });
    M.draggable(hB, P.svg, {
      onMove: (p) => {
        const n = snap(p);
        if (n[0] === A[0] || n[1] === A[1]) return;
        B = n;
        draw();
      },
    });

    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const from = th,
        to = th > 0.1 ? 0 : Math.PI / 2;
      await M.tween(1200, (k) => {
        th = from + (to - from) * k;
        draw();
      });
      th = to;
      draw();
      btn.disabled = false;
      btn.textContent = to > 0 ? '처음으로 되돌리기' : '직선을 90° 돌리기';
      if (to > 0 && !turned) {
        turned = true;
        q.hidden = false;
      }
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '기울기 삼각형이 “가로 a, 세로 b”였어. 통째로 90° 돌리면 새 기울기는?'),
      h(
        'div',
        { class: 'options' },
        ['a/b', '−a/b', 'b/a', '−b/a'].map((o, i) =>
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
                    ? '맞아! 가로였던 a가 세로가 되고, 세로였던 b가 거꾸로(−b) 가로가 돼. 그래서 새 기울기는 a/(−b) = −a/b. 원래 기울기 b/a와 곱하면 언제나 <b>−1</b>!'
                    : '돌린 그림을 다시 봐. 초록(가로)이 세로로 섰고, 노랑(세로)은 왼쪽으로 누웠지? 왼쪽이면 부호가 어떻게 될까?';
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
      h('p', { class: 'lead' }, '파란 점과 주황 점을 끌어서 직선을 만들어 봐. 초록은 가로, 노랑은 세로. 그다음 버튼을 눌러 직선을 기울기 삼각형째로 90° 돌려 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, P.svg), h('div', { class: 'controls' }, btn, readout, h('p', { class: 'muted small' }, '돌린 뒤에도 점을 끌어 봐. 기울기가 바뀌어도 곱은 어떻게 될까?'))),
      q
    );
    draw();
  }

  /* ③ 보기: 주어진 직선에 평행·수직인 직선 그리기 */
  function pictorial(el, ctx) {
    const P = M.plane({ xmin: -6, xmax: 6, ymin: -5, ymax: 7, width: 400, labelEvery: 2 });
    const layer = s('g');
    const hB = s('circle', { r: 16, class: 'handle b' });
    P.svg.append(layer, hB);
    P.svg.setAttribute('aria-label', '파란 직선과, 점 A를 지나는 주황 직선');
    // 주어진 직선 ℓ: y = (2/3)x − 1
    const L0 = [0, -1],
      LR = 3,
      LU = 2;
    const A = [-1, 3];
    let B = [3, 4];
    const done = { par: false, perp: false };
    let missionDone = !!ctx.rec.badges.draw;

    const mission = h('div', { class: 'mission' });
    const status = h('div', { class: 'readout' });
    const eqs = h('div', { class: 'le-eqs' });

    function drawMission() {
      mission.innerHTML =
        (missionDone ? '<b>미션 완료!</b> 평행선과 수선을 둘 다 그렸어. 두 기울기를 비교해 봐.' : '<b>미션</b> 주황 점을 끌어서, 점 A를 지나는 직선을 그려 봐.') +
        `<ul class="le-check"><li class="${done.par ? 'done' : ''}">파란 직선과 <b>평행</b>한 직선</li><li class="${done.perp ? 'done' : ''}">파란 직선과 <b>수직</b>인 직선</li></ul>`;
    }

    function draw() {
      const run = B[0] - A[0],
        rise = B[1] - A[1];
      const m1 = fr(LU, LR);
      const vertical = run === 0;
      const m2 = vertical ? null : fr(rise, run);
      const par = !vertical && m2.n === m1.n && m2.d === m1.d;
      const perp = !vertical && m1.n * m2.n === -m1.d * m2.d;
      // 교점 (수직일 때 직각 표시)
      let mark = null;
      if (perp) {
        // ℓ: y = 2/3 x − 1, 내 직선: y = m2 (x + 1) + 3
        const k1 = LU / LR,
          k2 = rise / run;
        const x = (3 + k2 * 1 + 1) / (k1 - k2);
        const I = [x, k1 * x - 1];
        mark = rightMark(P, I, [LR, LU], [run, rise]);
      }
      put(
        layer,
        fullLine(P, L0, LR, LU, 'le-l1'),
        slopeTri(P, L0, LR, LU, 0, true),
        fullLine(P, A, run, rise, 'le-l2'),
        !vertical && rise !== 0 ? slopeTri(P, A, run, rise, 0, true) : null,
        mark,
        s('circle', { cx: P.X(A[0]), cy: P.Y(A[1]), r: 6, class: 'le-pt' }),
        s('text', { x: P.X(A[0]) - 10, y: P.Y(A[1]) - 10, 'text-anchor': 'end', class: 'le-plbl' }, 'A(−1, 3)')
      );
      M.attr(hB, { cx: P.X(B[0]), cy: P.Y(B[1]) });

      const c1 = fr(-1, 1);
      eqs.replaceChildren(
        h('div', { class: 'formula live', html: `<span class="a">${lineHtml(m1, c1)}</span>` }),
        h('div', {
          class: 'formula live',
          html: vertical ? '<span class="b"><i>x</i> = −1</span> <small>(기울기 없음)</small>' : `<span class="b">${lineHtml(m2, fr(3 * m2.d + m2.n, m2.d))}</span>`,
        })
      );
      const prod = vertical ? null : fr(m1.n * m2.n, m1.d * m2.d);
      status.innerHTML = vertical
        ? '주황 직선이 세로로 섰어. 세로선은 가로가 0이라 기울기를 나눗셈으로 못 구해.'
        : `<span class="formula inline">기울기: <b class="a">${fhtml(m1)}</b> 와 <b class="b">${fhtml(m2)}</b></span><br>` +
          `<span class="formula inline">곱: <b class="a">${fhtml(m1)}</b> × <b class="b">${fhtml(m2)}</b> = <b>${fhtml(prod)}</b></span><br>` +
          (par
            ? '<span class="le-status ok">평행! 기울기가 똑같아서 영원히 안 만나.</span>'
            : perp
              ? '<span class="le-status ok">수직! 곱이 −1이야.</span>'
              : '<span class="le-status">비스듬히 만나. 평행도 수직도 아니야.</span>');
      if (par) done.par = true;
      if (perp) done.perp = true;
      if (!missionDone && done.par && done.perp) {
        missionDone = true;
        ctx.award('draw');
      }
      drawMission();
      requestAnimationFrame(() => M.fitFormulas(el));
    }
    M.draggable(hB, P.svg, {
      onMove: (p) => {
        const n = [M.clamp(Math.round(p.x / P.unit + P.xmin), -5, 5), M.clamp(Math.round(P.ymax - p.y / P.unit), -4, 6)];
        if (n[0] === A[0] && n[1] === A[1]) return;
        if (n[0] === B[0] && n[1] === B[1]) return;
        B = n;
        draw();
      },
    });

    el.append(
      h('p', { class: 'lead' }, '파란 직선은 고정이야. 주황 점을 끌면 점 A와 주황 점을 지나는 직선이 생겨. 기울기 삼각형을 보면서 평행선과 수선을 만들어 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, P.svg), h('div', { class: 'controls' }, mission, eqs, status))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula le-f',
      html: '<span data-sym="m1"><i>m</i><sub>1</sub></span> × <span data-sym="m2"><i>m</i><sub>2</sub></span> = <span data-sym="neg">−1</span>',
    });
    const P = M.plane({ xmin: -4, xmax: 5, ymin: -3, ymax: 5, width: 300, labelEvery: 2 });
    const O = [0, 0];
    const g1 = s('g', { 'data-sym': 'm1' }, fullLine(P, O, 3, 2, 'le-l1'), slopeTri(P, O, 3, 2, 0, true));
    const g2 = s('g', { 'data-sym': 'm2' }, fullLine(P, O, -2, 3, 'le-l2'), slopeTri(P, O, 3, 2, Math.PI / 2, true));
    const g3 = s('g', { 'data-sym': 'neg' }, rightMark(P, O, [3, 2], [-2, 3], 0.6));
    P.svg.append(g1, g2, g3);
    P.svg.classList.add('linkfig');
    P.svg.setAttribute('aria-label', '기울기 2/3인 직선과 그것을 90도 돌린 기울기 −3/2인 직선');
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      P.svg,
      {
        m1: '<b class="a">m₁</b>: 첫 번째 직선의 기울기 = 세로 ÷ 가로 = 2 ÷ 3. 오른쪽으로 3칸 갈 때 위로 2칸.',
        m2: '<b class="b">m₂</b>: 첫 직선을 90° 돌린 직선의 기울기. 가로 3이 세로로 서고, 세로 2가 왼쪽(−2)으로 누워서 3 ÷ (−2) = −3/2.',
        neg: '<b>−1</b>: 두 직선이 직각으로 만난다는 신호. 분자·분모가 서로 자리를 바꾸고(약분되고) 부호 하나만 남아서 늘 −1이야.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 골목길 기울기를 “−½”로 예측했지? 정답이야! 2 × (−½) = −1. 뒤집고(½) 부호를 바꾼(−) 거야.'
          : '궁금증 단계의 골목길 답은 −½이야. 큰길 기울기 2를 뒤집으면 ½, 부호를 바꾸면 −½. 확인: 2 × (−½) = −1.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, P.svg)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '두 직선이 ', h('b', null, '직각으로 만나면'), ', ', h('b', { class: 'a' }, '한 기울기'), '와 ', h('b', { class: 'b' }, '다른 기울기'), '를 곱한 값은 언제나 ', h('b', null, '−1'), '이다. 기울기를 거꾸로 뒤집고 부호를 바꾸면 수직인 기울기가 나온다.'),
      h('h3', null, '왜 −1일까?'),
      h(
        'ol',
        { class: 'derive' },
        h('li', { class: 'now' }, '기울기 삼각형이 가로 ', h('i', null, 'a'), ', 세로 ', h('i', null, 'b'), '이면 ', h('span', { class: 'formula inline', html: '<i>m</i><sub>1</sub> = <i>b</i>/<i>a</i>' })),
        h('li', { class: 'now' }, '90° 돌리면 가로는 −', h('i', null, 'b'), ', 세로는 ', h('i', null, 'a'), ' → ', h('span', { class: 'formula inline', html: '<i>m</i><sub>2</sub> = <i>a</i>/(−<i>b</i>)' })),
        h('li', { class: 'now' }, '곱하면 ', h('span', { class: 'formula inline', html: '(<i>b</i>/<i>a</i>) × (<i>a</i>/(−<i>b</i>)) = −1' }), h('span', { class: 'why' }, 'a끼리, b끼리 약분되고 마이너스만 남아'))
      ),
      h('h3', null, '직선의 방정식 삼총사'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '두 점을 지나면 기울기부터: <span class="formula inline"><i>m</i> = (<i>y</i><sub>2</sub> − <i>y</i><sub>1</sub>) / (<i>x</i><sub>2</sub> − <i>x</i><sub>1</sub>)</span>' }),
        h('li', { html: '한 점 (<i>x</i><sub>1</sub>, <i>y</i><sub>1</sub>)과 기울기를 알면: <span class="formula inline"><i>y</i> − <i>y</i><sub>1</sub> = <i>m</i>(<i>x</i> − <i>x</i><sub>1</sub>)</span>' }),
        h('li', { html: '평행: 기울기가 같다 <span class="formula inline"><i>m</i><sub>1</sub> = <i>m</i><sub>2</sub></span> (y절편은 달라야 다른 직선)' }),
        h('li', { html: '수직: <span class="formula inline"><i>m</i><sub>2</sub> = −1/<i>m</i><sub>1</sub></span> (뒤집고 부호 바꾸기). 단, 가로선·세로선끼리는 기울기 없이도 수직이야.' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 원의 방정식(L7-07)에서 원의 접선은 반지름과 수직이야. 나중에는 벡터의 내적(Lv10)으로 “수직 = 내적 0”을 배워.')
    );
    pick(null);
  }

  M.concepts['L7-06'] = {
    prereq: ['L5-07', 'L4-06'],
    steps: {
      hook: { goal: '지도 위 길에서 출발해. 기울기만 보고 직각을 알 수 있을까?', render: hook },
      concrete: { goal: '직선을 기울기 삼각형째로 90° 돌려 보면서, 기울기가 어떻게 바뀌는지 손으로 확인해.', render: concrete },
      pictorial: { goal: '주어진 직선에 평행한 직선과 수직인 직선을 직접 그려 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 공식 등장! m₁ × m₂ = −1의 기호가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “수직인 두 직선은 기울기를 곱하면 왜 꼭 −1이야?”라고 물어. 기울기 삼각형을 써서 설명해 줘. 평행일 때는 기울기가 어떤지도.',
      starter: '기울기 삼각형을 90° 돌리면 가로와 세로가…',
      keyIdeas: [
        '기울기는 세로 ÷ 가로이고, 평행한 직선은 기울어진 정도가 같으니 기울기가 같다',
        '직선을 90° 돌리면 기울기 삼각형도 돌아서 가로와 세로가 자리를 바꾸고, 하나는 방향이 반대가 된다',
        '그래서 b/a가 −a/b가 되고, 둘을 곱하면 약분되어 −1만 남는다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '두 점 (1, 2)와 (3, 8)을 지나는 직선의 기울기는?', answer: 3, hint: '세로 변화 ÷ 가로 변화', why: '(8 − 2) ÷ (3 − 1) = 6 ÷ 2 = 3' },
      { id: 'p2', badge: 'calc', type: 'num', q: '기울기가 2/3인 직선에 수직인 직선의 기울기는? (분수는 -3/2 처럼)', answer: -1.5, hint: '뒤집고 부호를 바꿔.', why: '2/3을 뒤집으면 3/2, 부호를 바꾸면 −3/2. 확인: (2/3) × (−3/2) = −1' },
      { id: 'p3', badge: 'calc', type: 'num', q: '점 (2, 1)을 지나고 기울기가 3인 직선을 y = 3x + b 로 쓸 때, b는?', answer: -5, hint: 'x = 2, y = 1을 넣어 봐.', why: '1 = 3 × 2 + b → b = 1 − 6 = −5' },
      {
        id: 'p4',
        badge: 'calc',
        type: 'choice',
        q: '직선 y = 2x + 1에 수직이고 점 (0, 3)을 지나는 직선은?',
        options: ['y = −½x + 3', 'y = 2x + 3', 'y = −2x + 3', 'y = ½x + 3'],
        answer: 0,
        why: '수직이면 기울기는 −½ (2 × (−½) = −1). (0, 3)을 지나니 y절편 3 → y = −½x + 3',
      },
      { id: 'p5', badge: 'apply', type: 'num', q: '지도에서 큰길이 y = −x + 4야. 우리 집에서 큰길까지 가장 짧은 골목길(큰길과 수직)을 내려면 골목길의 기울기는?', answer: 1, hint: '−1과 곱해서 −1이 되는 수', why: '(−1) × 1 = −1 이니까 기울기 1' },
      { id: 'p6', badge: 'apply', type: 'num', q: '방 설계도에서 한 벽이 (0, 0)과 (4, 3)을 이어. 이 벽과 직각으로 만나는 옆 벽의 기울기는? (분수는 -4/3 처럼)', answer: -4 / 3, tol: 0.01, hint: '먼저 첫 벽의 기울기 3/4를 구해.', why: '첫 벽 기울기 3/4 → 뒤집고 부호 바꿔 −4/3. (3/4) × (−4/3) = −1' },
      { id: 'p7', badge: 'apply', type: 'num', q: '기찻길의 두 레일은 평행해. 한 레일이 y = 0.5x + 1일 때, 점 (4, 0)을 지나는 다른 레일을 y = 0.5x + b로 쓰면 b는?', answer: -2, hint: '평행이면 기울기는 그대로 0.5. (4, 0)을 넣어 봐.', why: '0 = 0.5 × 4 + b → b = −2. 기울기가 같아서 두 레일은 절대 만나지 않아.' },
    ],
  };
})();
