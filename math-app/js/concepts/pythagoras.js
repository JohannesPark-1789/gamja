/* Lv6-5 피타고라스 정리 a² + b² = c² */
(function () {
  const { h, s } = M;

  const rot = (k, x, y) => [
    [x, y],
    [-y, x],
    [-x, -y],
    [y, -x],
  ][k];
  const pts = (arr) => arr.map((p) => p.join(',')).join(' ');

  /** 직각삼각형 하나: 직각 꼭짓점 R, 회전 k(×90°), 다리 a(첫 방향), b(둘째 방향) */
  const tri = (R, k, a, b) => {
    const [ax, ay] = rot(k, a, 0);
    const [bx, by] = rot(k, 0, b);
    return [R, [R[0] + ax, R[1] + ay], [R[0] + bx, R[1] + by]];
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const w = 300,
      hh = 170;
    el.append(
      h('p', { class: 'lead' }, 'TV 광고에서 “55인치 TV”라고 하잖아. 그 55인치는 화면의 어디를 잰 길이일까?'),
      h(
        'figure',
        { class: 'fig' },
        s(
          'svg',
          { viewBox: '0 0 360 230', class: 'illus', role: 'img', 'aria-label': '대각선이 표시된 TV 화면' },
          s('rect', { x: 30, y: 20, width: w, height: hh, rx: 6, class: 'tv' }),
          s('line', { x1: 30, y1: 20 + hh, x2: 30 + w, y2: 20, class: 'diag', 'data-sym': 'c' }),
          s('text', { x: 180, y: 92, class: 'lbl c', 'text-anchor': 'middle', transform: 'rotate(-29 180 92)' }, '55인치 = 대각선'),
          s('text', { x: 180, y: 212, class: 'lbl a', 'text-anchor': 'middle' }, '가로 48인치'),
          s('text', { x: 345, y: 108, class: 'lbl b', 'text-anchor': 'middle', transform: 'rotate(90 345 108)' }, '세로 27인치'),
          s('rect', { x: 140, y: 190, width: 80, height: 10, class: 'stand' })
        )
      ),
      h('p', null, 'TV 크기는 대각선 길이야. 그런데 줄자를 대각선으로 대기는 불편하지. 가로와 세로만 재서 대각선 길이를 알아낼 방법은 없을까?')
    );
    M.predict(el, ctx, 'guess', '가로 48, 세로 27이면 대각선은?', ['48 + 27 = 75', '48보다 조금 길다', '48 − 27 = 21', '알 방법이 없다']);
  }

  /* ② 만지기: 두 가지 배치 퍼즐 */
  function concrete(el, ctx) {
    let a = 3,
      b = 4,
      t = 0; // t=0 바람개비 배치, t=1 두 직사각형 배치
    const svg = s('svg', { viewBox: '-1 -1 12 12', class: 'puzzle', role: 'img', 'aria-label': '한 변이 a+b인 정사각형 안의 삼각형 4개' });
    const info = h('p', { class: 'readout' });
    const btn = h('button', { class: 'btn primary', type: 'button' }, '삼각형 4개 옮기기');
    let moved = false;

    function draw() {
      const S = a + b;
      const sc = 10 / S; // 항상 10×10에 맞춤
      const P = (p) => [p[0] * sc, p[1] * sc];
      // A배치 → B배치 직각 꼭짓점 (평행이동만 필요하도록 짝지음)
      const A = [
        [[0, 0], 0],
        [[S, 0], 1],
        [[S, S], 2],
        [[0, S], 3],
      ];
      const B = [
        [[0, a], 0],
        [[S, 0], 1],
        [[a, S], 2],
        [[a, a], 3],
      ];
      const lerp = (p, q) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      svg.replaceChildren(
        s('rect', { x: 0, y: 0, width: 10, height: 10, class: 'outline' }),
        // 남는 공간: 기울어진 c² / a², b²
        s('polygon', { points: pts([[a, 0], [S, a], [b, S], [0, b]].map(P)), class: 'fill-c', style: `opacity:${1 - t}` }),
        s('rect', { x: 0, y: 0, width: a * sc, height: a * sc, class: 'fill-a', style: `opacity:${t}` }),
        s('rect', { x: a * sc, y: a * sc, width: b * sc, height: b * sc, class: 'fill-b', style: `opacity:${t}` }),
        ...A.map(([R, k], i) => s('polygon', { points: pts(tri(lerp(R, B[i][0]), k, a, b).map(P)), class: 'piece' })),
        t < 0.5
          ? s('text', { x: 5, y: 5.35, class: 'area-lbl c', 'text-anchor': 'middle' }, 'c²')
          : [
              s('text', { x: (a * sc) / 2, y: (a * sc) / 2 + 0.35, class: 'area-lbl a', 'text-anchor': 'middle' }, 'a²'),
              s('text', { x: a * sc + (b * sc) / 2, y: a * sc + (b * sc) / 2 + 0.35, class: 'area-lbl b', 'text-anchor': 'middle' }, 'b²'),
            ]
      );
      const c2 = a * a + b * b;
      info.innerHTML =
        t < 0.5
          ? `빈 공간 = 기울어진 정사각형 <b class="c">c²</b>. 큰 정사각형 넓이 <b>${S * S}</b> − 삼각형 4개 <b>${2 * a * b}</b> = <b class="c">${c2}</b>`
          : `빈 공간 = <b class="a">a² = ${a * a}</b> 와 <b class="b">b² = ${b * b}</b>. 합치면 <b>${c2}</b>`;
    }

    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const from = t,
        to = t < 0.5 ? 1 : 0;
      await M.tween(1400, (k) => {
        t = from + (to - from) * k;
        draw();
      });
      btn.disabled = false;
      btn.textContent = to === 1 ? '처음 배치로 되돌리기' : '삼각형 4개 옮기기';
      if (!moved) {
        moved = true;
        q.hidden = false;
      }
    });

    const sa = M.slider({ id: 'py-a', sym: 'a', label: '짧은 다리', min: 1, max: 6, step: 1, value: a, color: '--A', onInput: (v) => ((a = v), draw()) });
    const sb = M.slider({ id: 'py-b', sym: 'b', label: '긴 다리', min: 1, max: 6, step: 1, value: b, color: '--B', onInput: (v) => ((b = v), draw()) });

    const q = h('div', { class: 'checkpoint', hidden: true });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '두 그림 모두 똑같은 큰 정사각형이고, 똑같은 삼각형 4개가 들어 있어. 그럼 남은 빈 공간의 넓이는?'),
      h(
        'div',
        { class: 'options' },
        ['두 그림에서 같다', '왼쪽(c²)이 더 크다', '오른쪽(a²+b²)이 더 크다'].map((o, i) =>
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
                    ? '맞아! 큰 정사각형에서 같은 것(삼각형 4개)을 뺐으니 남는 것도 같아. 그래서 <b class="c">c²</b> = <b class="a">a²</b> + <b class="b">b²</b>. 이게 증명 전부야.'
                    : '조각을 다시 옮겨 봐. 큰 정사각형도, 삼각형 4개도 그대로야. 그럼 남는 공간은?';
              },
            },
            o
          )
        )
      )
    );
    const ans = h('p', { class: 'feedback' });
    q.append(ans);

    el.append(
      h('p', { class: 'lead' }, '한 변이 a+b인 큰 정사각형 안에 똑같은 직각삼각형 4개가 있어. 버튼을 눌러 삼각형을 옮겨 보고, 빈 공간을 비교해 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, sa, sb, btn, info)),
      q
    );
    draw();
  }

  /* ③ 보기: 꼭짓점을 끌어 삼각형을 바꾸면 세 정사각형 넓이가 실시간으로 */
  function pictorial(el, ctx) {
    const U = 20; // 1단위 = 20px
    const xmin = -7.5,
      xmax = 10.5,
      ymin = -5.5,
      ymax = 12.5;
    const W = (xmax - xmin) * U,
      H = (ymax - ymin) * U;
    const X = (x) => (x - xmin) * U,
      Y = (y) => (ymax - y) * U;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plane pyth', role: 'img', 'aria-label': '세 변 위에 정사각형이 있는 삼각형' });
    const grid = s('g', { class: 'grid' });
    for (let x = Math.ceil(xmin); x <= xmax; x++) grid.append(s('line', { x1: X(x), x2: X(x), y1: 0, y2: H }));
    for (let y = Math.ceil(ymin); y <= ymax; y++) grid.append(s('line', { x1: 0, x2: W, y1: Y(y), y2: Y(y) }));
    const layer = s('g');
    const hA = s('circle', { r: 16, class: 'handle a' });
    const hB = s('circle', { r: 16, class: 'handle b' });
    svg.append(grid, layer, hA, hB);

    const C = [0, 0];
    let A = [5, 0],
      B = [1, 3];
    const meter = h('div', { class: 'meter' });
    const readout = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    let missionDone = !!ctx.rec.badges.draw;

    const outward = (P, Q, other) => {
      // 변 PQ 위 정사각형을 삼각형 바깥쪽으로
      const dx = Q[0] - P[0],
        dy = Q[1] - P[1];
      let n = [-dy, dx];
      const mid = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      if ((other[0] - mid[0]) * n[0] + (other[1] - mid[1]) * n[1] > 0) n = [dy, -dx];
      return [P, Q, [Q[0] + n[0], Q[1] + n[1]], [P[0] + n[0], P[1] + n[1]]];
    };
    const poly = (arr) => arr.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
    const d2 = (P, Q) => (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2;

    function draw() {
      const a2 = d2(C, A),
        b2 = d2(C, B),
        c2 = d2(A, B);
      const ang = (Math.acos(((A[0] - C[0]) * (B[0] - C[0]) + (A[1] - C[1]) * (B[1] - C[1])) / Math.sqrt(a2 * b2)) * 180) / Math.PI;
      const cen = (q) => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
      const sqA = outward(C, A, B),
        sqB = outward(C, B, A),
        sqC = outward(A, B, C);
      const right = Math.abs(ang - 90) < 0.5;
      layer.replaceChildren(
        s('polygon', { points: poly(sqA), class: 'sq a' }),
        s('polygon', { points: poly(sqB), class: 'sq b' }),
        s('polygon', { points: poly(sqC), class: 'sq c' }),
        s('text', { x: X(cen(sqA)[0]), y: Y(cen(sqA)[1]) + 6, class: 'area-lbl a', 'text-anchor': 'middle' }, `${a2}`),
        s('text', { x: X(cen(sqB)[0]), y: Y(cen(sqB)[1]) + 6, class: 'area-lbl b', 'text-anchor': 'middle' }, `${b2}`),
        s('text', { x: X(cen(sqC)[0]), y: Y(cen(sqC)[1]) + 6, class: 'area-lbl c', 'text-anchor': 'middle' }, `${M.fmt(c2)}`),
        s('polygon', { points: poly([C, A, B]), class: 'tri' }),
        right
          ? s('polyline', { points: poly([[0.6 * Math.sign(A[0] || 1), 0], [0.6 * Math.sign(A[0] || 1), 0.6], [0, 0.6]]), class: 'right-mark' })
          : s('text', { x: X(0) + 16, y: Y(0) - 10, class: 'ang' }, `${Math.round(ang)}°`)
      );
      M.attr(hA, { cx: X(A[0]), cy: Y(A[1]) });
      M.attr(hB, { cx: X(B[0]), cy: Y(B[1]) });

      const sum = a2 + b2;
      const max = Math.max(sum, c2);
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', null, h('b', { class: 'a' }, 'a²'), ' + ', h('b', { class: 'b' }, 'b²')), h('div', { class: 'bar' }, h('i', { class: 'seg a', style: { width: (a2 / max) * 100 + '%' } }), h('i', { class: 'seg b', style: { width: (b2 / max) * 100 + '%' } })), h('output', null, sum)),
        h('div', { class: 'bar-row' }, h('span', null, h('b', { class: 'c' }, 'c²')), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: (c2 / max) * 100 + '%' } })), h('output', null, M.fmt(c2)))
      );
      readout.innerHTML = right
        ? `각 C = <b>90°</b> → <b class="a">${a2}</b> + <b class="b">${b2}</b> = <b class="c">${c2}</b> 딱 같아!`
        : ang < 90
          ? `각 C = <b>${Math.round(ang)}°</b> (90°보다 작음) → c²가 a²+b²보다 <b>작아</b>`
          : `각 C = <b>${Math.round(ang)}°</b> (90°보다 큼) → c²가 a²+b²보다 <b>커</b>`;

      if (!missionDone && right) {
        const set = [a2, b2, c2].sort((x, y) => x - y).join(',');
        if (set === '9,16,25') {
          missionDone = true;
          ctx.award('draw');
          drawMission();
        }
      }
    }
    function drawMission() {
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 넓이 9, 16, 25인 정사각형 세 개를 만들었어. 이제 각 C를 일부러 90°에서 벗어나게 해서 막대가 어떻게 되는지도 봐.'
        : '<b>미션</b> 파란 점과 주황 점을 끌어서, 세 정사각형의 넓이가 <b>9, 16, 25</b>가 되는 직각삼각형을 만들어 봐.';
    }
    M.draggable(hA, svg, { onMove: (p) => ((A = [M.clamp(Math.round(p.x / U + xmin), 1, 5), 0]), draw()) });
    M.draggable(hB, svg, {
      onMove: (p) => {
        const nx = M.clamp(Math.round(p.x / U + xmin), -2, 4),
          ny = M.clamp(Math.round(ymax - p.y / U), 1, 5);
        if (nx === A[0] && ny === 0) return;
        B = [nx, ny];
        draw();
      },
    });

    el.append(
      h('p', { class: 'lead' }, '파란 점은 옆으로, 주황 점은 어디로든 끌 수 있어. 삼각형 모양을 바꾸면서 세 정사각형의 넓이를 지켜 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, meter, readout))
    );
    drawMission();
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="a"><i>a</i><sup>2</sup></span> + <span data-sym="b"><i>b</i><sup>2</sup></span> = <span data-sym="c"><i>c</i><sup>2</sup></span>',
    });
    const U = 26;
    const fig = s(
      'svg',
      { viewBox: '-120 -150 300 250', class: 'linkfig', role: 'img', 'aria-label': '3-4-5 직각삼각형과 세 정사각형' },
      // 직각 꼭짓점 (0,0), 가로 4(=b), 세로 3(=a) 를 위로
      s('polygon', { points: `0,0 ${4 * U},0 ${4 * U},${4 * U} 0,${4 * U}`, class: 'sq b', 'data-sym': 'b' }),
      s('polygon', { points: `0,0 0,${-3 * U} ${-3 * U},${-3 * U} ${-3 * U},0`, class: 'sq a', 'data-sym': 'a' }),
      s('polygon', { points: `0,${-3 * U} ${4 * U},0 ${7 * U},${-4 * U} ${3 * U},${-7 * U}`, class: 'sq c', 'data-sym': 'c', transform: 'translate(0,0)' }),
      s('polygon', { points: `0,0 ${4 * U},0 0,${-3 * U}`, class: 'tri' }),
      s('line', { x1: 0, y1: 0, x2: 0, y2: -3 * U, class: 'edge a', 'data-sym': 'a' }),
      s('line', { x1: 0, y1: 0, x2: 4 * U, y2: 0, class: 'edge b', 'data-sym': 'b' }),
      s('line', { x1: 0, y1: -3 * U, x2: 4 * U, y2: 0, class: 'edge c', 'data-sym': 'c' }),
      s('polyline', { points: `10,0 10,-10 0,-10`, class: 'right-mark' }),
      s('text', { x: -1.5 * U, y: -1.5 * U + 6, class: 'area-lbl a', 'text-anchor': 'middle' }, 'a²'),
      s('text', { x: 2 * U, y: 2 * U + 6, class: 'area-lbl b', 'text-anchor': 'middle' }, 'b²'),
      s('text', { x: 3.5 * U, y: -3.5 * U + 6, class: 'area-lbl c', 'text-anchor': 'middle' }, 'c²')
    );
    fig.setAttribute('viewBox', `${-3.6 * U} ${-7.4 * U} ${11 * U} ${11.8 * U}`);
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(formula, fig, {
      a: '<b class="a">a</b>: 직각을 끼고 있는 변 하나. <b class="a">a²</b>는 그 변 위에 세운 정사각형의 <b>넓이</b>야.',
      b: '<b class="b">b</b>: 직각을 끼고 있는 다른 변. <b class="b">b²</b>도 정사각형 넓이.',
      c: '<b class="c">c</b>: 직각의 <b>맞은편</b> 변 = 빗변 = 가장 긴 변. c를 다른 변으로 잡으면 공식이 틀려져!',
    }, note);

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “48보다 조금 길다”고 예측했지? 정답이야: √(48² + 27²) = √3033 ≈ 55.07.'
          : '궁금증 단계의 TV 문제 답: √(48² + 27²) = √3033 ≈ 55.07인치. 그냥 더하면(75) 너무 길어. 길이가 아니라 “넓이”를 더하는 거야.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '직각삼각형에서, ', h('b', { class: 'c' }, '빗변 위 정사각형의 넓이'), '는 ', h('b', { class: 'a' }, '나머지 두 변 위 정사각형'), h('b', { class: 'b' }, ' 넓이의 합'), '과 같다.'),
      h('h3', null, '같은 공식, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '빗변 구하기: <span class="formula inline"><i>c</i> = √(<i>a</i><sup>2</sup> + <i>b</i><sup>2</sup>)</span>' }),
        h('li', { html: '다른 변 구하기: <span class="formula inline"><i>a</i> = √(<i>c</i><sup>2</sup> − <i>b</i><sup>2</sup>)</span>' }),
        h('li', { html: '거꾸로도 된다: 세 변이 <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup> = <i>c</i><sup>2</sup>를 만족하면 그 삼각형은 <b>직각삼각형</b>. (보기 단계에서 막대가 딱 같아질 때 각이 90°였지?)' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 좌표 위 두 점 사이 거리(Lv7), 직각이 아닐 때의 코사인법칙(Lv8)')
    );
    pick(null);
  }

  M.concepts['L6-05'] = {
    prereq: ['L6-01', 'L3-06'],
    steps: {
      hook: { goal: '생활 속 질문에서 출발해. 정답보다 “어떻게 알 수 있을까?”가 중요해.', render: hook },
      concrete: { goal: '조각을 직접 옮겨서, 공식이 왜 맞는지 눈으로 확인해.', render: concrete },
      pictorial: { goal: '삼각형을 마음대로 바꿔 보며 언제 공식이 성립하고 언제 안 되는지 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제야 공식 등장! 기호 하나하나가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “피타고라스 정리가 왜 맞는데? 그냥 외우면 되잖아”라고 물어. 왜 빗변 위 정사각형의 넓이가 다른 두 정사각형 넓이의 합이 되는지 설명해 줘.',
      starter: '큰 정사각형 안에 삼각형 4개를…',
      keyIdeas: [
        '직각삼각형에서만 성립하고, c는 직각의 맞은편 변(빗변, 가장 긴 변)이다',
        'a², b², c²는 각 변 위에 세운 정사각형의 넓이다 (길이를 더하는 게 아니다)',
        '같은 큰 정사각형에서 똑같은 삼각형 4개를 빼면 남는 넓이가 같으므로 c² = a² + b²',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '직각을 낀 두 변이 6, 8인 직각삼각형의 빗변 길이는?', answer: 10, hint: '6² + 8² 을 먼저 구해.', why: '6² + 8² = 36 + 64 = 100 = 10²' },
      { id: 'p2', badge: 'calc', type: 'num', q: '빗변이 13, 다른 한 변이 5인 직각삼각형의 나머지 한 변은?', answer: 12, hint: '빗변이 c야. c² − b²', why: '13² − 5² = 169 − 25 = 144 = 12²' },
      { id: 'p3', badge: 'calc', type: 'choice', q: '세 변의 길이가 7, 24, 25인 삼각형은 직각삼각형일까?', options: ['그렇다', '아니다', '알 수 없다'], answer: 0, why: '7² + 24² = 49 + 576 = 625 = 25². 공식을 거꾸로 쓰면 직각삼각형!' },
      { id: 'p4', badge: 'calc', type: 'num', q: '좌표평면에서 점 (1, 2)와 점 (4, 6) 사이의 거리는?', answer: 5, hint: '두 점을 잇는 선을 빗변으로 하는 직각삼각형을 그려 봐. 가로 몇 칸, 세로 몇 칸?', why: '가로 3, 세로 4 → √(9 + 16) = 5' },
      { id: 'p5', badge: 'apply', type: 'num', q: '가로 48인치, 세로 27인치인 TV는 몇 인치 TV일까? (반올림해서 정수로)', answer: 55, tol: 0.6, unit: '인치', hint: '대각선이 빗변이야.', why: '√(48² + 27²) = √3033 ≈ 55.07 → 55인치' },
      { id: 'p6', badge: 'apply', type: 'num', q: '길이 5 m인 사다리를 벽에 기대 세웠어. 사다리 발이 벽에서 3 m 떨어져 있다면, 사다리 꼭대기는 바닥에서 몇 m 높이에 닿을까?', answer: 4, unit: 'm', hint: '사다리가 빗변, 바닥이 한 변, 벽이 나머지 한 변.', why: '√(5² − 3²) = √16 = 4' },
      { id: 'p7', badge: 'apply', type: 'num', q: '가로 12 m, 세로 9 m인 직사각형 운동장을 가로질러 대각선으로 걸으면, 가장자리로 돌아가는 것보다 몇 m 짧을까?', answer: 6, unit: 'm', hint: '돌아가면 12 + 9. 대각선은?', why: '대각선 √(144 + 81) = 15, 돌아가면 21 → 6 m 짧다' },
    ],
  };
})();
