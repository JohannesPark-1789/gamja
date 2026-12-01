/* Lv6-10 산점도와 상관관계 */
(function () {
  const { h, s } = M;

  const CSS = `
.cor-hook { max-width: 440px; width: 100%; justify-self: center; }
.cor-frame { fill: var(--card); stroke: var(--line); stroke-width: 1.5; }
.cor-gl { stroke: var(--line); stroke-width: 1; opacity: .7; }
.cor-ax { stroke: var(--ink); stroke-width: 2; }
.cor-tk { font-size: 12px; fill: var(--muted); }
.cor-tt { font-size: 13px; font-weight: 700; fill: var(--ink); }
.cor-pt { stroke: var(--A); fill: var(--fill-a); stroke-width: 3; }
.cor-band { stroke: none; }
.cor-band.pos { fill: var(--fill-a); } .cor-band.neg { fill: var(--fill-b); }
.cor-line { stroke-width: 2.5; stroke-dasharray: 8 6; }
.cor-line.pos { stroke: var(--A); } .cor-line.neg { stroke: var(--B); }
.cor-presets { display: flex; flex-wrap: wrap; gap: 8px; }
.cor-presets .opt.on { border-color: var(--ink); background: var(--ink); color: var(--paper); }
.cor-meter { display: grid; gap: 6px; }
.cor-meter .ttl { font-size: 14px; font-weight: 700; color: var(--muted); }
.cor-track { position: relative; height: 22px; border-radius: 999px; border: 1px solid var(--line);
  background: linear-gradient(90deg, var(--B), var(--fill-b) 30%, var(--paper) 50%, var(--fill-a) 70%, var(--A)); }
.cor-needle { position: absolute; top: -6px; width: 6px; height: 32px; margin-left: -3px; border-radius: 3px; background: var(--ink); box-shadow: 0 0 0 2px var(--card); transition: left .15s; }
.cor-zones { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); font-size: 12px; color: var(--muted); text-align: center; line-height: 1.25; }
.cor-zones span.on { color: var(--ink); font-weight: 700; }
.cor-verdict { font-size: 18px; font-weight: 700; }
.cor-verdict.pos { color: var(--A); } .cor-verdict.neg { color: var(--B); } .cor-verdict.none { color: var(--muted); }
.cor-card { display: grid; gap: 4px; padding: 12px 16px; border-radius: 14px; border: 1.5px solid var(--ink); background: var(--paper);
  font-size: clamp(19px, 3vw, 24px); line-height: 1.8; }
.cor-card i { font-family: var(--font-math); font-style: italic; }
.cor-card [data-sym="pos"] { color: var(--A); font-weight: 700; }
.cor-card [data-sym="neg"] { color: var(--B); font-weight: 700; }
.cor-card [data-sym="none"] { color: var(--muted); font-weight: 700; }
.cor-card [data-sym="strong"], .cor-card [data-sym="weak"] { color: var(--C); font-weight: 700; }
.cor-card [data-sym].lit { background: var(--hi-soft); border-bottom-color: var(--hi); }
.cor-mini .cor-dot { stroke: none; }
.cor-dot.pos { fill: var(--A); } .cor-dot.neg { fill: var(--B); } .cor-dot.none { fill: var(--muted); } .cor-dot.weak, .cor-dot.strong { fill: var(--C); }
.cor-mlbl { font-size: 13px; font-weight: 700; text-anchor: middle; }
.cor-box { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.cor-box.hot { fill: var(--hi-soft); stroke: var(--hi); }
.cor-btxt { font-size: 14px; font-weight: 700; text-anchor: middle; }
.cor-arr { stroke: var(--hi); stroke-width: 3; fill: none; }
.cor-arrh { fill: var(--hi); }
.cor-q { stroke: var(--muted); stroke-width: 2; stroke-dasharray: 6 6; }
.cor-qt { font-size: 13px; fill: var(--muted); text-anchor: middle; font-weight: 700; }
.cor-kid { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.cor-foot { fill: var(--B); }
.cor-opt { display: block; width: 72px; height: 72px; }
.cor-opt rect { fill: none; stroke: var(--line); stroke-width: 1.5; }
.cor-opt circle { fill: var(--A); }
.opt .cor-optw { display: inline-flex; align-items: center; gap: 6px; }
`;
  if (!document.getElementById('cor-style')) document.head.append(h('style', { id: 'cor-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));

  /** 피어슨 상관계수 (판단용으로만 쓴다) + 회귀직선 */
  function fit(P) {
    const n = P.length;
    const mx = P.reduce((t, p) => t + p[0], 0) / n,
      my = P.reduce((t, p) => t + p[1], 0) / n;
    let sxy = 0,
      sxx = 0,
      syy = 0;
    P.forEach(([x, y]) => {
      sxy += (x - mx) * (y - my);
      sxx += (x - mx) ** 2;
      syy += (y - my) ** 2;
    });
    const r = sxx < 1e-9 || syy < 1e-9 ? 0 : sxy / Math.sqrt(sxx * syy);
    const b = sxx < 1e-9 ? 0 : sxy / sxx;
    const a = my - b * mx;
    const se = Math.sqrt(P.reduce((t, [x, y]) => t + (y - (a + b * x)) ** 2, 0) / n);
    return { r, a, b, se };
  }
  const kind = (r) => (r >= 0.4 ? 'pos' : r <= -0.4 ? 'neg' : 'none');
  const ZONES = ['강한 음', '약한 음', '거의 없음', '약한 양', '강한 양'];
  const zone = (r) => (r <= -0.8 ? 0 : r <= -0.4 ? 1 : r < 0.4 ? 2 : r < 0.8 ? 3 : 4);
  const VERDICT = ['강한 음의 상관관계', '약한 음의 상관관계', '상관관계가 거의 없음', '약한 양의 상관관계', '강한 양의 상관관계'];

  let clipN = 0;
  /** 끌 수 있는 산점도 */
  function scatter({ pts, ax, onChange }) {
    const L = 58,
      R = 384,
      T = 26,
      B = 314;
    const PX = (x) => L + (x * (R - L)) / 10,
      PY = (y) => B - (y * (B - T)) / 10;
    const id = 'cor-clip-' + ++clipN;
    const svg = s('svg', { viewBox: '0 0 400 372', class: 'cor-plot', role: 'img', 'aria-label': '끌 수 있는 산점도' });
    const axes = s('g');
    const trend = s('g', { 'clip-path': `url(#${id})` });
    svg.append(s('defs', null, s('clipPath', { id }, s('rect', { x: L, y: T, width: R - L, height: B - T }))), s('rect', { x: L, y: T, width: R - L, height: B - T, class: 'cor-frame' }), axes, trend);
    const P = pts.map((p) => [...p]);
    const handles = P.map(() => s('circle', { r: 14, class: 'handle cor-pt' }));
    svg.append(...handles);

    function drawAxes() {
      const tx = (v) => (ax.x ? ax.x.a + ax.x.d * v : v);
      const ty = (v) => (ax.y ? ax.y.a + ax.y.d * v : v);
      put(
        axes,
        [2, 4, 6, 8].map((v) => [s('line', { x1: PX(v), x2: PX(v), y1: T, y2: B, class: 'cor-gl' }), s('line', { x1: L, x2: R, y1: PY(v), y2: PY(v), class: 'cor-gl' })]),
        s('line', { x1: L, x2: R, y1: B, y2: B, class: 'cor-ax' }),
        s('line', { x1: L, x2: L, y1: T, y2: B, class: 'cor-ax' }),
        [0, 2, 4, 6, 8, 10].map((v) => [
          s('text', { x: PX(v), y: B + 17, 'text-anchor': 'middle', class: 'cor-tk' }, tx(v)),
          s('text', { x: L - 6, y: PY(v) + 4, 'text-anchor': 'end', class: 'cor-tk' }, ty(v)),
        ]),
        s('text', { x: R, y: 362, 'text-anchor': 'end', class: 'cor-tt' }, (ax.x ? ax.x.t : 'x') + ' →'),
        s('text', { x: 6, y: 16, class: 'cor-tt' }, '↑ ' + (ax.y ? ax.y.t : 'y'))
      );
    }
    function draw() {
      P.forEach((p, i) => M.attr(handles[i], { cx: PX(p[0]), cy: PY(p[1]) }));
      const F = fit(P);
      const k = kind(F.r);
      if (k === 'none') put(trend);
      else {
        const y0 = F.a,
          y1 = F.a + 10 * F.b,
          w = Math.max(F.se, 0.25);
        put(
          trend,
          s('polygon', { points: `${PX(0)},${PY(y0 + w)} ${PX(10)},${PY(y1 + w)} ${PX(10)},${PY(y1 - w)} ${PX(0)},${PY(y0 - w)}`, class: 'cor-band ' + k }),
          s('line', { x1: PX(0), y1: PY(y0), x2: PX(10), y2: PY(y1), class: 'cor-line ' + k })
        );
      }
      onChange && onChange(F);
    }
    handles.forEach((hd, i) =>
      M.draggable(hd, svg, {
        onMove: (p) => {
          P[i] = [M.clamp(M.round((p.x - L) / ((R - L) / 10), 1), 0, 10), M.clamp(M.round((B - p.y) / ((B - T) / 10), 1), 0, 10)];
          draw();
        },
      })
    );
    drawAxes();
    return {
      svg,
      draw,
      set(pts2, ax2) {
        pts2.forEach((p, i) => (P[i] = [...p]));
        if (ax2) ax = ax2;
        drawAxes();
        draw();
      },
    };
  }

  /** 관계의 세기 막대 */
  function meter() {
    const needle = h('i', { class: 'cor-needle' });
    const zones = h('div', { class: 'cor-zones' }, ZONES.map((z) => h('span', null, z)));
    const verdict = h('p', { class: 'cor-verdict' });
    const el = h('div', { class: 'cor-meter' }, h('span', { class: 'ttl' }, '관계의 세기'), h('div', { class: 'cor-track' }, needle), zones, verdict);
    el.update = (r) => {
      needle.style.left = ((r + 1) / 2) * 100 + '%';
      const z = zone(r);
      [...zones.children].forEach((c, i) => c.classList.toggle('on', i === z));
      verdict.className = 'cor-verdict ' + kind(r);
      verdict.textContent = VERDICT[z];
    };
    return el;
  }

  /* 데이터 */
  const PRESETS = [
    {
      key: 'pos',
      name: '키 – 발 크기',
      ax: { x: { t: '키(cm)', a: 140, d: 4 }, y: { t: '발 크기(mm)', a: 200, d: 8 } },
      say: ['키가 클수록', '발 크기도 대체로', '커져', '작아져', '발 크기가'],
      pts: [[1, 2], [2, 1.5], [3, 3.5], [4, 3], [5, 5.5], [6, 5], [7, 7], [8.5, 7.5]],
    },
    {
      key: 'neg',
      name: '기온 – 핫초코 판매',
      ax: { x: { t: '기온(°C)', a: 0, d: 3 }, y: { t: '핫초코 판매(잔)', a: 0, d: 10 } },
      say: ['기온이 높을수록', '핫초코 판매량은 대체로', '늘어', '줄어', '핫초코 판매량이'],
      pts: [[1, 9], [2, 8], [3, 8.5], [4, 6], [5, 6.5], [6, 4.5], [7, 3.5], [9, 2]],
    },
    {
      key: 'none',
      name: '키 – 수학 점수',
      ax: { x: { t: '키(cm)', a: 140, d: 4 }, y: { t: '수학 점수(점)', a: 0, d: 10 } },
      say: ['키가 클수록', '수학 점수는 대체로', '높아져', '낮아져', '수학 점수가'],
      pts: [[1, 5], [2, 8], [3, 2], [4, 6.5], [5, 3.5], [6, 8.5], [7, 4], [8.5, 6]],
    },
  ];

  /* ① 궁금증 */
  function hook(el, ctx) {
    const kids = [
      [60, 70, 16],
      [150, 100, 20],
      [240, 125, 24],
    ];
    el.append(
      h('p', { class: 'lead' }, '신발 가게에서 키 큰 형, 누나들이 큰 신발을 사 가는 걸 봤어. 키가 큰 사람은 발도 클까?'),
      h(
        'figure',
        { class: 'fig cor-hook' },
        s(
          'svg',
          { viewBox: '0 0 330 200', class: 'illus', role: 'img', 'aria-label': '키가 다른 세 사람과 발 크기' },
          s('line', { x1: 10, x2: 320, y1: 190, y2: 190, class: 'cor-ax' }),
          kids.map(([x, hgt, foot]) => [
            s('circle', { cx: x, cy: 190 - hgt - 14, r: 13, class: 'cor-kid' }),
            s('rect', { x: x - 14, y: 190 - hgt, width: 28, height: hgt - 6, rx: 10, class: 'cor-kid' }),
            s('rect', { x: x - 6, y: 182, width: foot + 4, height: 8, rx: 4, class: 'cor-foot' }),
          ]),
        )
      ),
      h('p', null, '세 명만 보면 그런 것 같지만, 반 친구 전체를 보면 어떨까? 두 가지를 한꺼번에 재서 점으로 찍어 보면 알 수 있어.')
    );
    M.predict(el, ctx, 'guess', '반 친구들의 키와 발 크기를 조사하면 어떤 결과가 나올까?', [
      '키가 크면 발도 대체로 크다',
      '키와 발 크기는 아무 관계없다',
      '키가 크면 발은 오히려 작다',
      '키가 크면 발도 반드시 크다',
    ]);
  }

  /* ② 만지기: 데이터 고르고 점 끌기 */
  function concrete(el, ctx) {
    let cur = 0;
    const read = h('div', { class: 'readout' });
    const sc = scatter({
      pts: PRESETS[0].pts,
      ax: PRESETS[0].ax,
      onChange: (F) => {
        const p = PRESETS[cur];
        const k = kind(F.r);
        read.innerHTML =
          k === 'pos'
            ? `${p.say[0]} ${p.say[1]} <b class="a">${p.say[2]}</b>. 점들이 <b>오른쪽 위로</b> 올라가는 띠 모양 → <b class="a">양의 상관관계</b>`
            : k === 'neg'
              ? `${p.say[0]} ${p.say[1]} <b class="b">${p.say[3]}</b>. 점들이 <b>오른쪽 아래로</b> 내려가는 띠 모양 → <b class="b">음의 상관관계</b>`
              : `${p.say[0]} ${p.say[4]} 어떻게 되는지 일정한 경향이 없어. 점들이 그냥 흩어져 있어 → <b>상관관계 없음</b>`;
      },
    });
    const btns = PRESETS.map((p, i) =>
      h(
        'button',
        {
          class: 'opt' + (i === 0 ? ' on' : ''),
          type: 'button',
          onclick: () => {
            cur = i;
            btns.forEach((b, j) => b.classList.toggle('on', j === i));
            sc.set(p.pts, p.ax);
          },
        },
        p.name
      )
    );
    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint' },
      h('p', null, h('strong', null, '생각해 보기 '), '기온–핫초코 산점도처럼 점들이 오른쪽 아래로 내려가는 띠 모양이면, 기온이 1°C 오를 때 판매량은?'),
      h(
        'div',
        { class: 'options' },
        ['대체로 줄어드는 경향이 있다', '반드시 정확히 똑같이 줄어든다', '늘어난다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                e.currentTarget.classList.add('picked');
                ans.innerHTML =
                  i === 0
                    ? '맞아! 상관관계는 “경향”이야. 점들이 띠 위에 있지만 딱 한 줄은 아니지? 따뜻한 날인데 핫초코가 많이 팔린 날도 있을 수 있어.'
                    : i === 1
                      ? '점들이 한 직선 위에 딱 있지는 않아. “대체로 그렇다”는 경향이야.'
                      : '그래프를 다시 봐. 오른쪽(기온↑)으로 갈수록 점이 아래(판매↓)에 있어.';
              },
            },
            o
          )
        )
      ),
      ans
    );
    el.append(
      h('p', { class: 'lead' }, '점 하나는 친구(또는 하루) 한 명의 (가로값, 세로값)이야. 이런 그림을 산점도라고 해. 데이터를 골라 보고, 점을 직접 끌어서 띠 모양이 어떻게 바뀌는지 봐.'),
      h('div', { class: 'cor-presets' }, btns),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, sc.svg), h('div', { class: 'controls' }, read, h('p', { class: 'muted small' }, '색칠된 띠는 점들이 모여 있는 방향이야. 경향이 없으면 띠가 사라져.'))),
      q
    );
    sc.draw();
  }

  /* ③ 보기: 관계의 세기 막대 + 미션 */
  function pictorial(el, ctx) {
    let stage = ctx.rec.badges.draw ? 2 : 0;
    const mission = h('div', { class: 'mission' });
    const mt = meter();
    const START = [[1.5, 6], [2.5, 2], [3, 8.5], [4.5, 4], [5.5, 7], [6.5, 2.5], [7.5, 8], [8.5, 4.5]];
    const drawMission = () =>
      (mission.innerHTML =
        stage === 0
          ? '<b>미션 1/2</b> 점들을 끌어서 <b class="a">강한 양의 상관관계</b>를 만들어 봐. (바늘이 오른쪽 끝 칸으로!)'
          : stage === 1
            ? '<b>미션 2/2</b> 이번엔 <b class="b">강한 음의 상관관계</b>로 바꿔 봐.'
            : '<b>미션 완료!</b> 점들이 한 직선 가까이 모일수록 강하고, 넓게 퍼질수록 약해져. 직선이 올라가면 양, 내려가면 음.');
    const sc = scatter({
      pts: START,
      ax: {},
      onChange: (F) => {
        mt.update(F.r);
        if (stage === 0 && F.r >= 0.8) {
          stage = 1;
          M.toast('강한 양의 상관관계 완성! 이번엔 반대로.');
        } else if (stage === 1 && F.r <= -0.8) {
          stage = 2;
          ctx.award('draw');
        }
        drawMission();
      },
    });
    const reset = h('button', { class: 'btn ghost', type: 'button', onclick: () => sc.set(START) }, '점 흩뜨리기');
    el.append(
      h('p', { class: 'lead' }, '이번엔 점 8개를 마음대로 옮겨서 관계의 세기를 바꿔 봐. 점들이 어떤 모양일 때 바늘이 끝까지 갈까?'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, sc.svg), h('div', { class: 'controls' }, mission, mt, reset, h('p', { class: 'muted small' }, '중학교에서는 세기를 숫자로 계산하지 않고 그림으로 판단해. “강하다, 약하다, 없다”로 말하면 돼.')))
    );
    drawMission();
    sc.draw();
  }

  /* ④ 기호로: 분류 카드 */
  const MINI = {
    pos: [[1, 1.8], [2, 2.6], [3, 2.4], [4, 4.6], [5, 4.4], [6, 6.4], [7, 6.2], [8, 8.2], [9, 8.4]],
    neg: [[1, 8.8], [2, 8], [3, 7.2], [4, 5.5], [5, 5.8], [6, 3.8], [7, 3.5], [8, 1.8], [9, 1.2]],
    none: [[1, 6], [2, 2], [3, 8.5], [4, 4], [5, 7], [6, 2.5], [7, 8], [8, 4.5], [9, 6.5]],
    strong: [[1, 1.2], [2, 2.2], [3, 3.1], [4, 3.8], [5, 5.2], [6, 5.8], [7, 7.1], [8, 7.9], [9, 9]],
    weak: [[1, 3], [2, 1], [3, 5], [4, 2.5], [5, 6.5], [6, 3.5], [7, 8], [8, 5], [9, 7.5]],
  };
  function mini(x0, y0, size, key, sym, label) {
    const X = (v) => x0 + 6 + (v * (size - 12)) / 10,
      Y = (v) => y0 + size - 6 - (v * (size - 12)) / 10;
    return s(
      'g',
      { 'data-sym': sym, class: 'cor-mini' },
      s('rect', { x: x0, y: y0, width: size, height: size, rx: 8, class: 'cor-frame' }),
      s('line', { x1: x0 + 4, x2: x0 + size - 4, y1: y0 + size - 4, y2: y0 + size - 4, class: 'cor-ax' }),
      s('line', { x1: x0 + 4, x2: x0 + 4, y1: y0 + 4, y2: y0 + size - 4, class: 'cor-ax' }),
      MINI[key].map(([x, y]) => s('circle', { cx: X(x), cy: Y(y), r: 5, class: 'cor-dot ' + key })),
      s('text', { x: x0 + size / 2, y: y0 + size + 18, class: 'cor-mlbl' }, label)
    );
  }
  function abstract(el, ctx) {
    const card = h('div', {
      class: 'cor-card',
      html: [
        '<div class="eqline"><span data-sym="pos">양의 상관관계</span> : <i>x</i> ↑ 이면 <i>y</i> ↑</div>',
        '<div class="eqline"><span data-sym="neg">음의 상관관계</span> : <i>x</i> ↑ 이면 <i>y</i> ↓</div>',
        '<div class="eqline"><span data-sym="none">상관관계 없음</span> : 일정한 경향 없음</div>',
        '<div class="eqline"><span data-sym="strong">강하다</span> ↔ <span data-sym="weak">약하다</span> : 직선 가까이 ↔ 넓게</div>',
      ].join(''),
    });
    const fig = s(
      'svg',
      { viewBox: '0 0 400 310', class: 'linkfig', role: 'img', 'aria-label': '양의 상관, 음의 상관, 상관없음, 강한 상관, 약한 상관 산점도' },
      mini(8, 6, 116, 'pos', 'pos', '양의 상관'),
      mini(142, 6, 116, 'neg', 'neg', '음의 상관'),
      mini(276, 6, 116, 'none', 'none', '상관없음'),
      mini(70, 166, 116, 'strong', 'strong pos', '강한 양의 상관'),
      mini(214, 166, 116, 'weak', 'weak pos', '약한 양의 상관')
    );
    const note = h('p', { class: 'sym-note' });
    const pick = M.linkSymbols(
      card,
      fig,
      {
        pos: '<b class="a">양의 상관관계</b>: 한쪽이 커질 때 다른 쪽도 대체로 커져. 점들이 오른쪽 위로 올라가. (키와 발 크기, 공부 시간과 점수)',
        neg: '<b class="b">음의 상관관계</b>: 한쪽이 커질 때 다른 쪽은 대체로 작아져. 점들이 오른쪽 아래로 내려가. (기온과 핫초코 판매량, 기온과 난방비)',
        none: '<b>상관관계 없음</b>: 한쪽이 커져도 다른 쪽이 어떻게 될지 경향이 없어. 점들이 고르게 흩어져. (키와 수학 점수)',
        strong: '<b class="c">강한 상관관계</b>: 점들이 한 직선 가까이 촘촘히 모여 있어. 한쪽을 알면 다른 쪽을 꽤 잘 짐작할 수 있어.',
        weak: '<b class="c">약한 상관관계</b>: 방향(경향)은 있지만 점들이 넓게 퍼져 있어. 짐작이 자주 빗나가.',
      },
      note
    );
    const guess = ctx.saved('guess');
    const cb =
      guess == null
        ? ''
        : guess === 0
          ? '궁금증 단계에서 “키가 크면 발도 대체로 크다”를 골랐지? 정답! 키와 발 크기는 양의 상관관계야. “반드시”가 아니라 “대체로”라는 게 핵심이야.'
          : guess === 3
            ? '아깝다! “반드시”는 너무 강해. 키가 커도 발이 작은 친구가 있을 수 있어. 키와 발 크기는 “대체로” 함께 커지는 양의 상관관계야.'
            : '궁금증 단계의 답은 “키가 크면 발도 대체로 크다”. 산점도의 점들이 오른쪽 위로 올라가는 양의 상관관계였지.';

    const cause = s(
      'svg',
      { viewBox: '0 0 360 180', class: 'illus', role: 'img', 'aria-label': '더운 날씨가 아이스크림 판매와 물놀이 사고를 함께 늘린다' },
      s('rect', { x: 105, y: 8, width: 150, height: 40, rx: 12, class: 'cor-box hot' }),
      s('text', { x: 180, y: 34, class: 'cor-btxt' }, '더운 날씨 (기온 ↑)'),
      s('path', { d: 'M150 50 L95 112', class: 'cor-arr' }),
      s('polygon', { points: '88,120 92,104 104,112', class: 'cor-arrh' }),
      s('path', { d: 'M210 50 L265 112', class: 'cor-arr' }),
      s('polygon', { points: '272,120 256,112 268,104', class: 'cor-arrh' }),
      s('rect', { x: 8, y: 122, width: 150, height: 40, rx: 12, class: 'cor-box' }),
      s('text', { x: 83, y: 148, class: 'cor-btxt' }, '아이스크림 판매 ↑'),
      s('rect', { x: 202, y: 122, width: 150, height: 40, rx: 12, class: 'cor-box' }),
      s('text', { x: 277, y: 148, class: 'cor-btxt' }, '물놀이 사고 ↑'),
      s('line', { x1: 160, x2: 200, y1: 142, y2: 142, class: 'cor-q' }),
      s('text', { x: 180, y: 176, class: 'cor-qt' }, '원인?  ✗')
    );

    el.append(
      h('div', { class: 'split' }, h('div', { class: 'controls' }, card, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '산점도 읽는 순서'),
      h(
        'ol',
        { class: 'forms' },
        h('li', null, '두 변량을 순서쌍 (x, y)로 좌표평면에 점으로 찍는다'),
        h('li', null, '점들이 모인 띠가 올라가는지, 내려가는지, 경향이 없는지 본다'),
        h('li', null, '점들이 직선 가까이 모였으면 강하고, 넓게 퍼졌으면 약하다')
      ),
      h('h3', null, '조심! 상관관계가 있다고 원인과 결과는 아니야'),
      h('p', null, '여름엔 아이스크림 판매량과 물놀이 사고가 함께 늘어서 양의 상관관계가 있어. 그럼 아이스크림을 팔지 않으면 사고가 줄어들까? 아니지! 둘 다 “더운 날씨” 때문에 함께 늘어난 거야.'),
      h('figure', { class: 'fig cor-hook' }, cause),
      cb ? h('p', { class: 'callback' }, cb) : '',
      h('p', { class: 'muted small' }, '고등학교에서 이어질 개념: 상관의 세기를 숫자로 나타내는 상관계수, 회귀직선')
    );
    pick(null);
    note.textContent = '카드의 말을 눌러 봐. 어떤 산점도인지 빛날 거야.';
  }

  /* 문제용 작은 산점도 */
  const optSVG = (pts) =>
    `<span class="cor-optw"><svg viewBox="0 0 64 64" class="cor-opt" aria-hidden="true"><rect x="1" y="1" width="62" height="62" rx="6"/>${pts
      .map(([x, y]) => `<circle cx="${(6 + x * 5.2).toFixed(1)}" cy="${(58 - y * 5.2).toFixed(1)}" r="2.8"/>`)
      .join('')}</svg></span>`;

  M.concepts['L6-10'] = {
    prereq: ['L4-06'],
    steps: {
      hook: { goal: '키가 크면 발도 클까? 두 가지를 함께 보면 무엇을 알 수 있을지 궁금해하는 것부터.', render: hook },
      concrete: { goal: '실제 같은 데이터로 산점도를 보고, 점을 끌어서 띠 모양을 바꿔 봐.', render: concrete },
      pictorial: { goal: '점을 옮겨 관계의 세기를 바꿔 봐. 강한 양, 강한 음을 모두 만들면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '공식 대신 분류 카드! 이름 하나하나가 어떤 산점도인지 연결하고, 흔한 함정도 알아 둬.', render: abstract },
    },
    teach: {
      prompt: '친구가 “아이스크림 판매량이랑 물놀이 사고가 상관관계가 있대. 그럼 아이스크림 때문에 사고가 나는 거지?”라고 물어. 산점도와 상관관계가 무엇인지부터 설명하고 대답해 줘.',
      starter: '산점도는 두 가지를 한꺼번에…',
      keyIdeas: [
        '산점도는 두 변량을 순서쌍 (x, y)로 좌표평면에 점으로 찍은 그림이다',
        '한쪽이 커질 때 다른 쪽도 커지면 양의 상관, 작아지면 음의 상관, 일정한 경향이 없으면 상관없음이고 점들이 직선 가까이 모일수록 강하다',
        '상관관계가 있다고 해서 한쪽이 다른 쪽의 원인(인과관계)인 것은 아니다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'choice', q: '산점도에서 점들이 오른쪽 아래로 내려가는 직선 주위에 모여 있어. 두 변량 사이의 관계는?', options: ['양의 상관관계', '음의 상관관계', '상관관계 없음'], answer: 1, hint: 'x가 커질 때 y는?', why: 'x가 커질수록 y가 대체로 작아지니까 음의 상관관계' },
      { id: 'p2', badge: 'calc', type: 'choice', q: '다음 중 두 변량 사이에 <b>양의 상관관계</b>가 있다고 볼 수 있는 것은?', options: ['겨울철 기온과 난방비', '하루 공부 시간과 시험 점수', '키와 수학 점수', '자동차 속력과 목적지까지 걸리는 시간'], answer: 1, hint: '한쪽이 늘 때 다른 쪽도 느는 것.', why: '공부 시간이 늘면 점수도 대체로 올라가. 기온–난방비, 속력–걸리는 시간은 음의 상관, 키–수학 점수는 상관없음' },
      {
        id: 'p3',
        badge: 'calc',
        type: 'choice',
        q: '다음 중 가장 <b>강한 양의 상관관계</b>를 보이는 산점도는?',
        options: [
          optSVG([[1, 3], [2, 1], [3, 5], [4, 2.5], [5, 6.5], [6, 3.5], [7, 8], [8, 5], [9, 7.5]]),
          optSVG([[1, 1.2], [2, 2.2], [3, 3.1], [4, 3.8], [5, 5.2], [6, 5.8], [7, 7.1], [8, 7.9], [9, 9]]),
          optSVG([[1, 8.8], [2, 8], [3, 7.2], [4, 5.5], [5, 5.8], [6, 3.8], [7, 3.5], [8, 1.8], [9, 1.2]]),
          optSVG([[1, 6], [2, 2], [3, 8.5], [4, 4], [5, 7], [6, 2.5], [7, 8], [8, 4.5], [9, 6.5]]),
        ],
        answer: 1,
        hint: '오른쪽 위로 올라가면서, 직선에 가장 가까이 모인 것.',
        why: '두 번째는 점들이 오른쪽 위로 올라가는 직선에 거의 붙어 있어. 첫 번째는 양이지만 약하고, 세 번째는 음, 네 번째는 상관없음',
      },
      { id: 'p4', badge: 'calc', type: 'num', q: '학생 6명의 (수학, 과학) 점수가 (60, 65), (70, 70), (75, 80), (80, 75), (90, 95), (85, 70)이야. 산점도에 찍었을 때 수학 점수가 과학 점수보다 높은 학생은 몇 명?', answer: 2, unit: '명', hint: '순서쌍 (x, y)에서 x > y인 것을 세어 봐.', why: '(80, 75), (85, 70) 두 명. 산점도에서는 대각선 y = x 아래에 있는 점들이야' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '여름에 아이스크림 판매량과 물놀이 사고 건수 사이에 양의 상관관계가 있대. 옳은 해석은?', options: ['아이스크림을 먹으면 사고가 난다', '아이스크림 판매를 금지하면 사고가 줄어든다', '둘 다 더운 날씨 때문에 함께 늘어난 것일 수 있다', '둘은 음의 상관관계다'], answer: 2, hint: '상관관계 ≠ 원인과 결과.', why: '함께 늘어난다고 한쪽이 원인인 건 아니야. 더운 날씨라는 공통 원인이 둘 다 늘린 거야' },
      { id: 'p6', badge: 'apply', type: 'choice', q: '겨울에 하루 평균 기온과 그날 우리 집 난방비를 산점도로 그렸어. 어떤 모양이 나올 가능성이 클까?', options: ['오른쪽 위로 올라가는 띠 (양의 상관)', '오른쪽 아래로 내려가는 띠 (음의 상관)', '고르게 흩어진 점들 (상관없음)'], answer: 1, hint: '추운 날일수록 난방을 많이 해.', why: '기온이 높을수록 난방비는 대체로 줄어 → 음의 상관관계' },
      { id: 'p7', badge: 'apply', type: 'choice', q: '우리 반의 하루 운동 시간과 스마트폰 사용 시간 산점도에서 점들이 오른쪽 아래로 내려가는 띠 모양이야. 이 산점도로 말할 수 있는 것은?', options: ['운동 시간이 긴 학생은 스마트폰 사용 시간이 대체로 짧다', '운동을 하면 반드시 스마트폰을 덜 쓴다', '스마트폰을 많이 쓰는 학생은 운동 시간이 대체로 길다', '두 변량은 상관관계가 없다'], answer: 0, hint: '“대체로”와 “반드시”의 차이.', why: '음의 상관관계라 한쪽이 길면 다른 쪽은 대체로 짧아. 하지만 “반드시”나 원인이라고까지는 말할 수 없어' },
    ],
  };
})();
