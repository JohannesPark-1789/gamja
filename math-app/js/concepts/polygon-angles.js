/* Lv4-8 다각형 내각의 합 180°(n − 2) */
(function () {
  const { h, s } = M;

  const CSS = `
.pg-poly { fill: var(--paper); stroke: var(--ink); stroke-width: 2.5; stroke-linejoin: round; }
.pg-tri { stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; }
.pg-tri.t0 { fill: var(--fill-a); } .pg-tri.t1 { fill: var(--fill-b); } .pg-tri.t2 { fill: var(--fill-c); }
.pg-diag { stroke: var(--hi); stroke-width: 2; stroke-dasharray: 6 5; }
.pg-tlbl { font: 700 15px var(--font-math); fill: var(--ink); }
.pg-in { fill: var(--fill-a); stroke: var(--A); stroke-width: 1.5; }
.pg-ex { fill: var(--fill-b); stroke: var(--B); stroke-width: 1.5; }
.pg-ext { stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 4 4; }
.pg-walker { fill: var(--hi); stroke: var(--card); stroke-width: 2; }
.pg-dial-bg { fill: var(--paper); stroke: var(--line); stroke-width: 2; }
.pg-dial { fill: var(--fill-b); stroke: var(--B); stroke-width: 2; }
.pg-dial-t { font: 700 20px var(--font-math); fill: var(--B); }
.pg-dial-s { font-size: 12px; fill: var(--muted); }
.pg-n { display: flex; flex-wrap: wrap; gap: 6px; }
.pg-n .opt { min-width: 52px; }
.pg-n .opt.on { border-color: var(--ink); background: var(--ink); color: var(--paper); }
.pg-dot { fill: var(--A); stroke: var(--card); stroke-width: 2; }
.pg-arc3 { fill: var(--fill-c); stroke: var(--C); stroke-width: 2; }
.pg-f [data-sym="t"] { color: var(--C); }
.pg-f [data-sym="k"] { color: var(--B); }
.pg-f [data-sym="n"] { color: var(--A); }
.pg-hex { fill: var(--hi-soft); stroke: var(--sun); stroke-width: 3; }
.pg-hex.mid { fill: var(--sun); opacity: .45; }
.pg-dial-wrap { display: flex; gap: 14px; align-items: center; }
.pg-dial-wrap svg { width: 120px; flex: none; }
`;
  if (!document.getElementById('pg-style')) document.head.append(h('style', { id: 'pg-style', text: CSS }));

  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const len = (v) => Math.hypot(v[0], v[1]);
  const unit = (v) => {
    const l = len(v) || 1;
    return [v[0] / l, v[1] / l];
  };
  const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
  const angleAt = (prev, P, next) => {
    const u = sub(prev, P),
      v = sub(next, P);
    return (Math.acos(M.clamp((u[0] * v[0] + u[1] * v[1]) / (len(u) * len(v)), -1, 1)) * 180) / Math.PI;
  };
  /** 꼭짓점 P에서 방향 u1 → u2 사이 부채꼴 */
  const wedge = (P, u1, u2, r, cls) => {
    const a = [P[0] + u1[0] * r, P[1] + u1[1] * r],
      b = [P[0] + u2[0] * r, P[1] + u2[1] * r];
    const sw = cross(u1, u2) > 0 ? 1 : 0;
    return s('path', { d: `M${P[0]} ${P[1]} L${a[0]} ${a[1]} A${r} ${r} 0 0 ${sw} ${b[0]} ${b[1]} Z`, class: cls });
  };
  const regular = (n, cx, cy, R) => Array.from({ length: n }, (_, k) => [cx + R * Math.cos(-Math.PI / 2 + (2 * Math.PI * k) / n + (n % 2 ? 0 : Math.PI / n)), cy + R * Math.sin(-Math.PI / 2 + (2 * Math.PI * k) / n + (n % 2 ? 0 : Math.PI / n))]);
  const pts = (arr) => arr.map((p) => p.join(',')).join(' ');
  const centroid = (arr) => [arr.reduce((t, p) => t + p[0], 0) / arr.length, arr.reduce((t, p) => t + p[1], 0) / arr.length];
  const isConvex = (V) => {
    const n = V.length;
    let sign = 0;
    for (let i = 0; i < n; i++) {
      const c = cross(sub(V[(i + 1) % n], V[i]), sub(V[(i + 2) % n], V[(i + 1) % n]));
      if (Math.abs(c) < 300) return false;
      const sg = Math.sign(c);
      if (sign && sg !== sign) return false;
      sign = sg;
    }
    return true;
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
    const hex = (cx, cy, r, cls) => s('polygon', { points: pts(Array.from({ length: 6 }, (_, k) => [cx + r * Math.cos((Math.PI / 3) * k), cy + r * Math.sin((Math.PI / 3) * k)])), class: cls });
    const r = 34,
      dx = r * 1.5,
      dy = r * Math.sqrt(3);
    const cells = [];
    for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) cells.push([180 + i * dx, 90 + j * dy + (i % 2 ? dy / 2 : 0)]);
    el.append(
      h('p', { class: 'lead' }, '벌집은 정육각형 방이 빈틈없이 꽉 들어차 있어. 한 점에 정육각형 3개가 딱 맞게 모이지. 정육각형의 각이 몇 도이길래 이렇게 딱 맞을까?'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '440px', width: '100%', justifySelf: 'center' } },
        s('svg', { viewBox: '0 0 360 180', class: 'illus', role: 'img', 'aria-label': '빈틈없이 붙어 있는 벌집 정육각형' }, cells.map(([x, y], i) => hex(x, y, r - 1, 'pg-hex' + (i === 10 ? ' mid' : ''))))
      ),
      h('p', null, '삼각형 세 각의 합은 180°였지. 사각형, 오각형, 육각형… 변이 늘어나면 각의 합은 어떻게 될까?')
    );
    M.predict(el, ctx, 'guess', '육각형의 여섯 각을 모두 더하면 몇 도일까?', ['360°', '540°', '720°', '1080°']);
  }

  /* ② 만지기: 꼭짓점을 끌고, 대각선으로 잘라 삼각형으로 나누기 */
  function concrete(el, ctx) {
    const svg = s('svg', { viewBox: '0 0 360 340', role: 'img', 'aria-label': '꼭짓점을 움직일 수 있는 다각형과 대각선' });
    const layer = s('g');
    const handles = s('g');
    svg.append(layer, handles);
    let n = 5,
      V = regular(n, 180, 172, 125),
      t = 0,
      cutOnce = false;

    const nRow = h('div', { class: 'pg-n' });
    const readout = h('div', { class: 'readout' });
    const measure = h('div', { class: 'readout' });
    const cutBtn = h('button', { class: 'btn primary', type: 'button' }, '대각선으로 잘라 떼어 내기');

    function buildN() {
      nRow.replaceChildren(
        ...[3, 4, 5, 6, 7, 8].map((k) =>
          h(
            'button',
            {
              class: 'opt' + (k === n ? ' on' : ''),
              type: 'button',
              onclick: () => {
                n = k;
                V = regular(n, 180, 172, 125);
                buildN();
                buildHandles();
                draw();
              },
            },
            `${k}각형`
          )
        )
      );
    }
    function buildHandles() {
      handles.replaceChildren();
      V.forEach((_, i) => {
        const c = s('circle', { r: 15, class: 'handle vertex' });
        handles.append(c);
        M.draggable(c, svg, {
          onMove: (p) => {
            const old = V[i];
            V[i] = [M.clamp(p.x, 18, 342), M.clamp(p.y, 18, 322)];
            if (!isConvex(V)) V[i] = old;
            draw();
          },
        });
      });
    }

    function draw() {
      const C = centroid(V);
      const kids = [];
      if (t < 0.02) kids.push(s('polygon', { points: pts(V), class: 'pg-poly' }));
      const tris = [];
      for (let i = 1; i < n - 1; i++) tris.push([V[0], V[i], V[i + 1]]);
      tris.forEach((T, i) => {
        const g = centroid(T);
        const d = unit(sub(g, C));
        const off = n === 3 ? [0, 0] : [d[0] * 28 * t, d[1] * 28 * t];
        const TT = T.map((p) => [p[0] + off[0], p[1] + off[1]]);
        if (t >= 0.02) kids.push(s('polygon', { points: pts(TT), class: `pg-tri t${i % 3}` }));
        if (t > 0.5) kids.push(s('text', { x: g[0] + off[0], y: g[1] + off[1] + 5, 'text-anchor': 'middle', class: 'pg-tlbl' }, '180°'));
      });
      if (t < 0.02) for (let i = 2; i < n - 1; i++) kids.push(s('line', { x1: V[0][0], y1: V[0][1], x2: V[i][0], y2: V[i][1], class: 'pg-diag' }));
      // 꼭짓점 각 (붙어 있을 때만)
      if (t < 0.02)
        V.forEach((P, i) => {
          const prev = V[(i + n - 1) % n],
            next = V[(i + 1) % n];
          kids.push(wedge(P, unit(sub(prev, P)), unit(sub(next, P)), 22, 'pg-in'));
        });
      layer.replaceChildren(...kids);
      [...handles.children].forEach((c, i) => M.attr(c, { cx: V[i][0], cy: V[i][1], visibility: t < 0.02 ? 'visible' : 'hidden' }));

      const angs = V.map((P, i) => angleAt(V[(i + n - 1) % n], P, V[(i + 1) % n]));
      const sum = angs.reduce((a, b) => a + b, 0);
      measure.innerHTML = `각도기로 잰 ${n}개의 각: ${angs.map((a) => Math.round(a) + '°').join(' + ')} = <b class="a">${Math.round(sum)}°</b>`;
      readout.innerHTML = `<b>${n}각형</b>: 한 꼭짓점에서 대각선 <b>${n - 3}</b>개 → 삼각형 <b class="b">${n - 2}</b>개 → 180° × ${n - 2} = <b class="c">${180 * (n - 2)}°</b>`;
      M.keepMath(measure);
      M.keepMath(readout);
    }

    cutBtn.addEventListener('click', async () => {
      cutBtn.disabled = true;
      const from = t,
        to = t < 0.5 ? 1 : 0;
      await M.tween(900, (k) => {
        t = from + (to - from) * k;
        draw();
      });
      cutBtn.disabled = false;
      cutBtn.textContent = to === 1 ? '다시 붙이기' : '대각선으로 잘라 떼어 내기';
      if (!cutOnce) {
        cutOnce = true;
        q.hidden = false;
      }
    });

    const q = checkpoint(
      'n각형을 한 꼭짓점에서 대각선으로 자르면 왜 삼각형이 n개가 아니라 (n − 2)개일까?',
      ['출발한 꼭짓점과 그 양옆 두 꼭짓점으로는 대각선을 그을 수 없어서', '변이 n개라서', '그냥 그렇게 외우는 거라서'],
      0,
      '맞아! 대각선은 자기 자신과 바로 옆 두 꼭짓점을 뺀 <b>n − 3</b>개. 대각선 n − 3개가 다각형을 <b>n − 2</b>조각으로 나눠. 삼각형 하나마다 180°니까 합은 180° × (n − 2).',
      '오각형으로 직접 세어 봐. 꼭짓점 하나에서 대각선을 몇 개 그을 수 있었지? 그 대각선이 몇 조각을 만들었어?'
    );

    el.append(
      h('p', { class: 'lead' }, '초록 꼭짓점을 끌어서 다각형 모양을 마음대로 바꿔 봐. 그래도 각의 합은 그대로일까? 그다음 버튼을 눌러 대각선을 따라 잘라 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, nRow, measure, cutBtn, readout)),
      q
    );
    buildN();
    buildHandles();
    draw();
  }

  /* ③ 보기: n을 바꾸며 내각·외각 + 감자 산책(외각의 합 360°) */
  function pictorial(el, ctx) {
    const svg = s('svg', { viewBox: '0 0 360 340', role: 'img', 'aria-label': '정다각형의 내각과 외각' });
    const layer = s('g');
    const walker = s('polygon', { points: '14,0 -9,-9 -9,9', class: 'pg-walker', visibility: 'hidden' });
    svg.append(layer, walker);
    const dial = s('svg', { viewBox: '-60 -60 120 120', role: 'img', 'aria-label': '감자가 돈 각도의 합' });
    const dialArc = s('path', { class: 'pg-dial' });
    const dialT = s('text', { x: 0, y: 7, 'text-anchor': 'middle', class: 'pg-dial-t' }, '0°');
    dial.append(s('circle', { r: 50, class: 'pg-dial-bg' }), dialArc, dialT, s('text', { x: 0, y: 26, 'text-anchor': 'middle', class: 'pg-dial-s' }, '돈 각도'));

    let n = 5,
      busy = false;
    const STAGES = [
      { ok: (k) => (180 * (k - 2)) / k === 140, text: '정다각형의 <b>한 내각이 140°</b>가 되게 만들어 봐.' },
      { ok: (k) => 180 * (k - 2) === 900, text: '이번엔 <b>내각의 합이 900°</b>인 다각형을 만들어 봐.' },
    ];
    let stage = ctx.rec.badges.draw ? STAGES.length : 0;
    const mission = h('div', { class: 'mission' });
    const readout = h('div', { class: 'readout' });
    const tbl = h('div', { class: 'table-wrap' });
    const walkBtn = h('button', { class: 'btn primary', type: 'button' }, '감자랑 한 바퀴 걷기');
    const walkNote = h('p', { class: 'muted small' }, '감자가 모서리마다 꺾는 각(주황)이 바로 외각이야.');
    const slider = M.slider({ id: 'pg-n', sym: 'n', label: '꼭짓점 수', min: 3, max: 10, step: 1, value: n, color: '--A', fmt: (v) => String(v), onInput: (v) => ((n = v), setDial(0), draw()) });

    const setDial = (deg) => {
      const d = M.clamp(deg, 0, 359.99);
      const r = 50,
        a = ((d - 90) * Math.PI) / 180;
      dialArc.setAttribute('d', d <= 0 ? '' : d > 359 ? `M0 ${-r} A${r} ${r} 0 1 1 0 ${r} A${r} ${r} 0 1 1 0 ${-r} Z` : `M0 0 L0 ${-r} A${r} ${r} 0 ${d > 180 ? 1 : 0} 1 ${r * Math.cos(a)} ${r * Math.sin(a)} Z`);
      dialT.textContent = Math.round(deg) + '°';
    };

    function geom() {
      return regular(n, 180, 172, 118);
    }
    function draw() {
      const V = geom();
      const kids = [s('polygon', { points: pts(V), class: 'pg-poly' })];
      V.forEach((P, i) => {
        const prev = V[(i + n - 1) % n],
          next = V[(i + 1) % n];
        const din = unit(sub(P, prev)); // 들어오는 방향
        kids.push(s('line', { x1: P[0], y1: P[1], x2: P[0] + din[0] * 40, y2: P[1] + din[1] * 40, class: 'pg-ext' }));
        kids.push(wedge(P, unit(sub(prev, P)), unit(sub(next, P)), 20, 'pg-in'));
        kids.push(wedge(P, din, unit(sub(next, P)), 28, 'pg-ex'));
      });
      layer.replaceChildren(...kids);
      const S = 180 * (n - 2),
        one = S / n,
        ex = 360 / n;
      readout.innerHTML = `${n}각형: 내각의 합 = 180° × (${n} − 2) = <b class="a">${S}°</b><br>정${n}각형 한 내각 = ${S}° ÷ ${n} = <b class="a">${M.fmt(one)}°</b><br>한 외각 = 180° − ${M.fmt(one)}° = <b class="b">${M.fmt(ex)}°</b>, 외각 ${n}개의 합 = <b class="b">360°</b>`;
      M.keepMath(readout);
      tbl.innerHTML =
        '<table class="vt"><tr><th>n</th>' +
        [3, 4, 5, 6, 7, 8, 9, 10].map((k) => `<td class="${k === n ? 'mid' : ''}">${k}</td>`).join('') +
        '</tr><tr><th>내각의 합</th>' +
        [3, 4, 5, 6, 7, 8, 9, 10].map((k) => `<td class="${k === n ? 'mid' : ''}">${180 * (k - 2)}</td>`).join('') +
        '</tr><tr><th>외각의 합</th>' +
        [3, 4, 5, 6, 7, 8, 9, 10].map((k) => `<td class="${k === n ? 'mid' : ''}">360</td>`).join('') +
        '</tr></table>';
      if (stage < STAGES.length && STAGES[stage].ok(n)) {
        stage++;
        if (stage === STAGES.length) ctx.award('draw');
        else M.toast('정구각형! 한 내각 140°. 다음 미션!');
      }
      drawMission();
    }
    function drawMission() {
      mission.innerHTML =
        stage >= STAGES.length
          ? '<b>미션 완료!</b> 한 내각 140°는 정구각형(180° × 7 ÷ 9 = 140°), 내각의 합 900°는 칠각형(180° × 5 = 900°). 공식을 거꾸로도 쓸 수 있지?'
          : `<b>미션 ${stage + 1}/2</b> 🎨 슬라이더로 n을 바꿔서 ${STAGES[stage].text}`;
      M.keepMath(mission);
    }

    walkBtn.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      walkBtn.disabled = true;
      slider.querySelector('input').disabled = true;
      const V = geom();
      walker.setAttribute('visibility', 'visible');
      let turned = 0;
      const ex = 360 / n;
      setDial(0);
      for (let i = 0; i < n; i++) {
        const A = V[i],
          B = V[(i + 1) % n];
        const head = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
        await M.tween(450, (k) => walker.setAttribute('transform', `translate(${A[0] + (B[0] - A[0]) * k} ${A[1] + (B[1] - A[1]) * k}) rotate(${head})`));
        const base = turned;
        await M.tween(350, (k) => {
          turned = base + ex * k;
          walker.setAttribute('transform', `translate(${B[0]} ${B[1]}) rotate(${head + ex * k})`);
          setDial(turned);
        });
      }
      dialT.textContent = '360°';
      walkNote.innerHTML = `감자가 ${n}번 꺾어서 처음 방향으로 돌아왔어. 꺾은 각을 다 더하면 <b class="b">딱 한 바퀴, 360°</b>. n이 몇이든 똑같아!`;
      M.keepMath(walkNote);
      busy = false;
      walkBtn.disabled = false;
      slider.querySelector('input').disabled = false;
    });

    el.append(
      h('p', { class: 'lead' }, '정다각형으로 보자. 파란 부채꼴은 내각, 주황 부채꼴은 변을 늘였을 때 생기는 외각이야. n을 바꾸고, 감자와 둘레를 걸어 봐.'),
      h(
        'div',
        { class: 'split' },
        h('figure', { class: 'fig' }, svg),
        h('div', { class: 'controls' }, mission, slider, readout, h('div', { class: 'pg-dial-wrap' }, dial, h('div', { class: 'controls' }, walkBtn, walkNote)), tbl)
      )
    );
    setDial(0);
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula pg-f',
      html: '<span data-sym="t">180°</span> × <span data-sym="k">(<span data-sym="n"><i>n</i></span> − 2)</span>',
    });
    const V = regular(6, 160, 150, 120);
    const tris = [1, 2, 3, 4].map((i) => [V[0], V[i], V[i + 1]]);
    const fig = s('svg', { viewBox: '20 10 280 280', class: 'linkfig', role: 'img', 'aria-label': '육각형을 대각선으로 나눈 삼각형 4개' });
    tris.forEach((T, i) => fig.append(s('polygon', { points: pts(T), class: `pg-tri t${i % 3}`, 'data-sym': 'k' })));
    const T0 = tris[1];
    T0.forEach((P, j) => fig.append(wedge(P, unit(sub(T0[(j + 1) % 3], P)), unit(sub(T0[(j + 2) % 3], P)), 24, 'pg-arc3')));
    [...fig.querySelectorAll('.pg-arc3')].forEach((e) => e.setAttribute('data-sym', 't'));
    tris.forEach((T, i) => {
      const g = centroid(T);
      fig.append(s('text', { x: g[0], y: g[1] + 5, 'text-anchor': 'middle', class: 'pg-tlbl', 'data-sym': 'k' }, `${i + 1}`));
    });
    V.forEach((P) => fig.append(s('circle', { cx: P[0], cy: P[1], r: 7, class: 'pg-dot', 'data-sym': 'n' })));
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 육각형 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        t: '<b class="c">180°</b>: 삼각형 하나의 세 각의 합. 초록 각 세 개가 모이면 180°.',
        k: '<b class="b">(n − 2)</b>: 한 꼭짓점에서 대각선을 그어 생기는 삼각형의 개수. 육각형이면 6 − 2 = 4개.',
        n: '<b class="a">n</b>: 꼭짓점(= 변, = 각)의 개수. 육각형이면 n = 6.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 2
          ? '궁금증 단계에서 720°라고 예측했지? 정답! 180° × (6 − 2) = 720°. 그래서 정육각형 한 각은 720° ÷ 6 = 120°, 세 개 모이면 360°라서 벌집이 빈틈없이 맞아.'
          : '궁금증 단계의 답: 육각형은 삼각형 4개로 나뉘니까 180° × 4 = <b>720°</b>. 정육각형 한 각은 120°, 세 개 모이면 360°라서 벌집이 빈틈없이 맞아.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, 'n각형은 ', h('b', { class: 'b' }, '삼각형 (n − 2)개'), '로 나눌 수 있으니까, 내각의 합은 ', h('b', { class: 'c' }, '180°'), '를 (n − 2)번 더한 것이다.'),
      h('h3', null, '같이 알아 두면 좋은 것'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '정n각형 한 내각: <span class="formula inline">180° × (<i>n</i> − 2) ÷ <i>n</i></span>' }),
        h('li', { html: '외각의 합은 n과 상관없이 언제나 <span class="formula inline">360°</span> (한 바퀴 돌아 제자리). 그래서 정n각형 한 외각 = <span class="formula inline">360° ÷ <i>n</i></span>' }),
        h('li', { html: '한 꼭짓점에서 내각 + 외각 = <span class="formula inline">180°</span> (일직선)' }),
        h('li', { html: '한 꼭짓점에서 그을 수 있는 대각선: <span class="formula inline"><i>n</i> − 3</span>개' })
      ),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 원 위의 각을 다루는 부채꼴(Lv4)과 원주각(Lv6), 도형의 합동(Lv5)')
    );
    pick(null);
  }

  M.concepts['L4-08'] = {
    prereq: ['L2-10', 'L2-09'],
    steps: {
      hook: { goal: '변이 늘어나면 각의 합은 어떻게 변할지 예측해 봐.', render: hook },
      concrete: { goal: '다각형을 마음대로 찌그러뜨리고, 대각선으로 잘라 삼각형으로 나눠 봐.', render: concrete },
      pictorial: { goal: '내각과 외각을 함께 보고, 둘레를 걸으며 외각의 합을 느껴 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '180°와 (n − 2)가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “다각형 내각의 합이 왜 180° × (n − 2)야? n은 알겠는데 −2는 왜 붙어?”라고 물어. 설명해 줘.',
      starter: '한 꼭짓점에서 대각선을 그으면…',
      keyIdeas: [
        '한 꼭짓점에서 대각선을 그으면 n각형이 삼각형 (n − 2)개로 나뉜다 (자기 자신과 양옆 꼭짓점에는 대각선을 못 그으니까)',
        '삼각형 하나의 내각의 합이 180°이고, 나뉜 삼각형들의 각이 모여 다각형의 각이 되므로 합은 180° × (n − 2)',
        '외각은 둘레를 걸을 때 꺾는 각이라서 한 바퀴 돌면 n과 상관없이 합이 360°이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '팔각형의 내각의 합은 몇 도?', answer: 1080, unit: '°', hint: '180° × (n − 2)에 n = 8.', why: '180° × (8 − 2) = 180° × 6 = 1080°' },
      { id: 'p2', badge: 'calc', type: 'num', q: '정오각형의 한 내각의 크기는 몇 도?', answer: 108, unit: '°', hint: '내각의 합을 먼저 구하고 5로 나눠.', why: '180° × 3 = 540°, 540° ÷ 5 = 108°' },
      { id: 'p3', badge: 'calc', type: 'num', q: '내각의 합이 1440°인 다각형은 몇 각형?', answer: 10, unit: '각형', hint: '180° × (n − 2) = 1440°', why: '1440 ÷ 180 = 8 = n − 2 → n = 10, 십각형' },
      { id: 'p4', badge: 'calc', type: 'num', q: '정십이각형의 한 외각의 크기는 몇 도?', answer: 30, unit: '°', hint: '외각의 합은 언제나 360°.', why: '360° ÷ 12 = 30°' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '모양과 크기가 같은 정오각형 타일만으로 바닥을 빈틈없이 덮을 수 있을까?', options: ['있다', '없다'], answer: 1, hint: '한 점에 모이는 각의 합이 딱 360°가 되어야 해. 정오각형 한 각은?', why: '정오각형 한 각은 108°. 3개면 324°(빈틈), 4개면 432°(겹침). 360°를 딱 만들 수 없어서 덮을 수 없어.' },
      { id: 'p6', badge: 'apply', type: 'num', q: '오각형 모양 산책로를 감자와 한 바퀴 돌았어. 모퉁이마다 꺾은 각을 모두 더하면 몇 도?', answer: 360, unit: '°', hint: '처음 방향으로 돌아왔다면 몇 바퀴 돈 걸까?', why: '꺾은 각은 외각이고, 한 바퀴 돌아 제자리니 합은 360°.' },
      { id: 'p7', badge: 'apply', type: 'num', q: '정다각형 모양 접시의 한 내각이 150°야. 이 접시는 몇 각형일까?', answer: 12, unit: '각형', hint: '한 외각을 먼저 구해 봐: 180° − 150°.', why: '한 외각 = 30°, 360° ÷ 30° = 12 → 정십이각형' },
    ],
  };
})();
