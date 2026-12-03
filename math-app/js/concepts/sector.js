/* Lv4-9 부채꼴의 호와 넓이 l = 2πr × x/360, S = πr² × x/360 */
(function () {
  const { h, s } = M;
  const frac = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  const CSS = `
.sc-dough { fill: var(--hi-soft); stroke: var(--line); stroke-width: 2; }
.sc-slice { fill: var(--fill-b); stroke: var(--B); stroke-width: 2.5; stroke-linejoin: round; }
.sc-ghost { fill: var(--fill-c); stroke: var(--C); stroke-width: 1.5; stroke-dasharray: 5 4; }
.sc-crust { fill: none; stroke: var(--sun); stroke-width: 9; stroke-linecap: round; }
.sc-tick { stroke: var(--muted); stroke-width: 1.5; }
.sc-ticklbl { font-size: 11px; fill: var(--muted); }
.sc-ang { fill: none; stroke: var(--A); stroke-width: 2.5; }
.sc-angt { font: 700 15px var(--font-math); fill: var(--A); paint-order: stroke; stroke: var(--card); stroke-width: 4; }
.sc-circle { fill: none; stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 5 5; }
.sc-disk { fill: var(--paper); stroke: none; }
.sc-rad { stroke: var(--ink); stroke-width: 2; }
.sc-radt { font: italic 600 15px var(--font-math); fill: var(--ink); paint-order: stroke; stroke: var(--card); stroke-width: 4; }
.sc-arc { fill: none; stroke: var(--C); stroke-width: 6; stroke-linecap: round; }
.sc-sec { fill: var(--fill-a); stroke: none; }
.sc-full { stroke: var(--line); stroke-width: 6; stroke-linecap: round; }
.sc-part { stroke: var(--C); stroke-width: 6; stroke-linecap: round; }
.sc-ul { font-size: 12px; fill: var(--muted); }
.sc-ul.c { fill: var(--C); font-weight: 700; }
.sc-f [data-sym="l"] { color: var(--C); }
.sc-f [data-sym="C"], .sc-f [data-sym="A"] { color: var(--muted); }
.sc-f [data-sym="x"] { color: var(--A); }
.sc-f [data-sym="S"] { color: var(--A); }
.sc-f .formula:not(.big-formula) { font-size: 30px; text-align: center; }
.sc-f .frac { font-size: .75em; }
.sc-unroll svg { width: 100%; height: auto; display: block; }
`;
  if (!document.getElementById('sc-style')) document.head.append(h('style', { id: 'sc-style', text: CSS }));

  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  /** a/b를 기약분수 문자열로 (정수면 정수) */
  const ratio = (a, b) => {
    const g = gcd(a, b);
    return b / g === 1 ? String(a / g) : `${a / g}/${b / g}`;
  };
  /** kπ 표기: k = a/b */
  const piStr = (a, b) => {
    const r = ratio(a, b);
    return r === '1' ? 'π' : r.includes('/') ? `(${r})π` : r + 'π';
  };
  /** 12시 방향에서 시계 방향으로 deg만큼 간 점 */
  const at = (cx, cy, R, deg) => [cx + R * Math.sin((deg * Math.PI) / 180), cy - R * Math.cos((deg * Math.PI) / 180)];
  const sectorPath = (cx, cy, R, d0, d1) => {
    if (d1 - d0 >= 359.99) return `M${cx} ${cy - R} A${R} ${R} 0 1 1 ${cx} ${cy + R} A${R} ${R} 0 1 1 ${cx} ${cy - R} Z`;
    const a = at(cx, cy, R, d0),
      b = at(cx, cy, R, d1);
    return `M${cx} ${cy} L${a[0]} ${a[1]} A${R} ${R} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${b[0]} ${b[1]} Z`;
  };
  const arcPath = (cx, cy, R, d0, d1) => {
    if (d1 - d0 >= 359.99) return `M${cx} ${cy - R} A${R} ${R} 0 1 1 ${cx} ${cy + R} A${R} ${R} 0 1 1 ${cx} ${cy - R}`;
    const a = at(cx, cy, R, d0),
      b = at(cx, cy, R, d1);
    return `M${a[0]} ${a[1]} A${R} ${R} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${b[0]} ${b[1]}`;
  };
  const degOf = (cx, cy, p) => {
    let d = (Math.atan2(p.x - cx, -(p.y - cy)) * 180) / Math.PI;
    if (d <= 0) d += 360;
    return d;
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
      h('p', { class: 'lead' }, '서현이는 피자 끝의 바삭한 빵 테두리(크러스트)를 제일 좋아해. 친구 조각은 중심각이 30°, 내 조각은 60°. 내 크러스트는 친구 것보다 얼마나 길까?'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '380px', width: '100%', justifySelf: 'center' } },
        s(
          'svg',
          { viewBox: '0 0 360 200', class: 'illus', role: 'img', 'aria-label': '중심각 30도와 60도인 피자 조각' },
          s('path', { d: sectorPath(95, 175, 140, -15, 15), class: 'sc-slice' }),
          s('path', { d: arcPath(95, 175, 140, -15, 15), class: 'sc-crust' }),
          s('text', { x: 95, y: 195, 'text-anchor': 'middle', class: 'lbl' }, '친구 30°'),
          s('path', { d: sectorPath(260, 175, 140, -30, 30), class: 'sc-slice' }),
          s('path', { d: arcPath(260, 175, 140, -30, 30), class: 'sc-crust' }),
          s('text', { x: 260, y: 195, 'text-anchor': 'middle', class: 'lbl' }, '나 60°')
        )
      ),
      h('p', null, '이렇게 원을 두 반지름으로 자른 조각을 ', h('b', null, '부채꼴'), ', 테두리의 굽은 부분을 ', h('b', null, '호'), '라고 해. 각을 키우면 호와 넓이는 어떻게 변할까?')
    );
    M.predict(el, ctx, 'guess', '같은 피자에서 조각의 중심각이 2배가 되면, 크러스트(호)의 길이는?', ['그대로다', '2배가 된다', '4배가 된다', '절반이 된다']);
  }

  /* ② 만지기: 피자 자르기 */
  function concrete(el, ctx) {
    const cx = 180,
      cy = 170,
      R = 130;
    const svg = s('svg', { viewBox: '0 0 360 340', role: 'img', 'aria-label': '칼 손잡이로 자르는 피자' });
    const ghosts = s('g');
    const slice = s('path', { class: 'sc-slice' });
    const crust = s('path', { class: 'sc-crust' });
    const angArc = s('path', { class: 'sc-ang' });
    const angT = s('text', { class: 'sc-angt', 'text-anchor': 'middle' });
    const knife = s('circle', { r: 18, class: 'handle b' });
    const ticks = s('g');
    for (let d = 0; d < 360; d += 30) {
      const a = at(cx, cy, R + 4, d),
        b = at(cx, cy, R + 12, d),
        t = at(cx, cy, R + 24, d);
      ticks.append(s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'sc-tick' }), s('text', { x: t[0], y: t[1] + 4, 'text-anchor': 'middle', class: 'sc-ticklbl' }, d + '°'));
    }
    const a0 = at(cx, cy, R, 0);
    svg.append(
      s('circle', { cx, cy, r: R, class: 'sc-dough' }),
      ticks,
      ghosts,
      slice,
      crust,
      s('line', { x1: cx, y1: cy, x2: a0[0], y2: a0[1], class: 'sc-rad' }),
      angArc,
      angT,
      knife
    );
    let x = 45,
      filled = false;
    const readout = h('div', { class: 'readout' });
    const fillBtn = h('button', { class: 'btn primary', type: 'button' }, '같은 조각으로 한 판 채워 보기');

    function draw() {
      slice.setAttribute('d', sectorPath(cx, cy, R, 0, x));
      crust.setAttribute('d', arcPath(cx, cy, R - 4, 0, x));
      const k = at(cx, cy, R, x);
      M.attr(knife, { cx: k[0], cy: k[1] });
      angArc.setAttribute('d', x >= 360 ? '' : arcPath(cx, cy, 30, 0, x));
      const tp = at(cx, cy, 48, Math.min(x, 300) / 2);
      M.attr(angT, { x: tp[0], y: tp[1] + 5 });
      angT.textContent = x + '°';
      const r = ratio(x, 360);
      readout.innerHTML = `중심각 <b class="a">${x}°</b> → 이 조각은 한 판의 <b>${x}/360 = ${r}</b>.<br>넓이도 한 판의 <b>${r}</b>, 크러스트(호)도 한 판 테두리의 <b>${r}</b>.`;
      M.keepMath(readout);
      ghosts.replaceChildren();
    }
    M.draggable(knife, svg, {
      onMove: (p) => {
        const nx = M.clamp(Math.round(degOf(cx, cy, p) / 15) * 15, 15, 360);
        if (nx !== x) {
          x = nx;
          draw();
        }
      },
    });
    fillBtn.addEventListener('click', async () => {
      draw();
      const n = Math.floor(360 / x + 1e-9);
      fillBtn.disabled = true;
      for (let i = 1; i < n; i++) {
        ghosts.append(s('path', { d: sectorPath(cx, cy, R, i * x, (i + 1) * x), class: 'sc-ghost' }));
        await M.tween(160, () => {});
      }
      const rest = 360 - n * x;
      readout.innerHTML +=
        rest === 0
          ? `<br>똑같은 조각 <b>${n}개</b>로 한 판이 딱 채워졌어! 그러니까 한 조각은 한 판의 <b>1/${n}</b>.`
          : `<br>${n}개를 채우고 <b>${rest}°</b>가 남았어. 딱 나눠떨어지지 않아도 조각은 여전히 한 판의 <b>${x}/360</b>이야.`;
      M.keepMath(readout);
      fillBtn.disabled = false;
      if (!filled) {
        filled = true;
        q.hidden = false;
      }
    });

    const q = checkpoint(
      '중심각이 60°인 조각은 한 판의 몇 분의 몇일까?',
      ['1/6', '1/60', '1/3'],
      0,
      '맞아! 한 바퀴가 360°니까 60°는 60/360 = <b>1/6</b>. 넓이도 1/6, 크러스트 길이도 1/6. 부채꼴은 전부 이 “몫”으로 계산해.',
      '한 바퀴는 360°야. 60°짜리 조각을 몇 개 모으면 360°가 될까?'
    );

    el.append(
      h('p', { class: 'lead' }, '주황 칼 손잡이를 피자 둘레를 따라 돌려서 조각을 잘라 봐. 그리고 같은 조각으로 한 판을 채워 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, fillBtn)),
      q
    );
    draw();
  }

  /* ③ 보기: 부채꼴 + 펼친 호 + 넓이 막대 */
  function pictorial(el, ctx) {
    const cx = 180,
      cy = 165,
      PX = 14;
    const svg = s('svg', { viewBox: '0 0 360 330', role: 'img', 'aria-label': '반지름과 중심각을 바꿀 수 있는 부채꼴' });
    const circ = s('circle', { cx, cy, class: 'sc-circle' });
    const sec = s('path', { class: 'sc-sec' });
    const arc = s('path', { class: 'sc-arc' });
    const r0 = s('line', { class: 'sc-rad' });
    const r1 = s('line', { class: 'sc-rad' });
    const rt = s('text', { class: 'sc-radt', 'text-anchor': 'end' });
    const angArc = s('path', { class: 'sc-ang' });
    const angT = s('text', { class: 'sc-angt', 'text-anchor': 'middle' });
    const hx = s('circle', { r: 17, class: 'handle a' });
    svg.append(circ, sec, arc, r0, r1, rt, angArc, angT, hx);

    const un = s('svg', { viewBox: '0 0 340 68', role: 'img', 'aria-label': '호를 펼친 길이와 원 둘레 비교' });
    const unFull = s('line', { x1: 10, y1: 22, y2: 22, class: 'sc-full' });
    const unPart = s('line', { x1: 10, y1: 22, y2: 22, class: 'sc-part' });
    const unT1 = s('text', { y: 44, class: 'sc-ul c' });
    const unT2 = s('text', { x: 10, y: 62, class: 'sc-ul' });
    un.append(unFull, unPart, unT1, unT2);

    let r = 4,
      x = 90,
      done = !!ctx.rec.badges.draw;
    const mission = h('div', { class: 'mission' });
    const readout = h('div', { class: 'readout' });
    const meter = h('div', { class: 'meter' });
    const slider = M.slider({ id: 'sc-r', sym: 'r', label: '반지름 (cm)', min: 1, max: 10, step: 1, value: r, color: '--B', fmt: (v) => String(v), onInput: (v) => ((r = v), draw()) });

    function draw() {
      const R = r * PX;
      circ.setAttribute('r', R);
      sec.setAttribute('d', sectorPath(cx, cy, R, 0, x));
      arc.setAttribute('d', arcPath(cx, cy, R, 0, x));
      const a = at(cx, cy, R, 0),
        b = at(cx, cy, R, x);
      M.attr(r0, { x1: cx, y1: cy, x2: a[0], y2: a[1] });
      M.attr(r1, { x1: cx, y1: cy, x2: b[0], y2: b[1] });
      M.attr(rt, { x: cx - 6, y: cy - R / 2 });
      rt.textContent = `r = ${r}`;
      const ar = Math.min(26, R * 0.45);
      angArc.setAttribute('d', x >= 360 ? '' : arcPath(cx, cy, ar, 0, x));
      const tp = at(cx, cy, ar + 20, Math.min(x, 300) / 2);
      M.attr(angT, { x: tp[0], y: tp[1] + 5 });
      angT.textContent = x + '°';
      M.attr(hx, { cx: b[0], cy: b[1] });

      // 펼친 호: 1 cm = 5 px
      const full = 2 * Math.PI * r * 5;
      M.attr(unFull, { x2: 10 + full });
      M.attr(unPart, { x2: 10 + (full * x) / 360 });
      M.attr(unT1, { x: 10 });
      unT1.textContent = `펼친 호 l = ${piStr(2 * r * x, 360)} cm`;
      unT2.textContent = `회색 전체 = 원 둘레 2πr = ${2 * r}π cm`;

      const fr = ratio(x, 360);
      const lA = 2 * r * x,
        sA = r * r * x;
      readout.innerHTML =
        `몫 = x/360 = ${x}/360 = <b class="a">${fr}</b><br>` +
        `호 l = 2π × ${r} × ${fr} = <b class="c">${piStr(lA, 360)}</b> cm (≈ ${M.fmt((Math.PI * lA) / 360, 1)})<br>` +
        `넓이 S = π × ${r}² × ${fr} = <b class="a">${piStr(sA, 360)}</b> cm² (≈ ${M.fmt((Math.PI * sA) / 360, 1)})`;
      M.keepMath(readout);
      const pct = (x / 360) * 100;
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', null, '호 / 원 둘레'), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: pct + '%' } })), h('output', null, fr)),
        h('div', { class: 'bar-row' }, h('span', null, '넓이 / 원'), h('div', { class: 'bar' }, h('i', { class: 'seg a', style: { width: pct + '%' } })), h('output', null, fr))
      );
      const hit = lA === 4 * 360 && sA === 12 * 360;
      if (hit && !done) {
        done = true;
        ctx.award('draw');
      }
      mission.innerHTML = done
        ? '<b>미션 완료!</b> 반지름 6 cm, 중심각 120°! 호 = 12π × 1/3 = 4π, 넓이 = 36π × 1/3 = 12π. 둘 다 원의 “1/3 몫”이지.'
        : '<b>미션</b> 🎨 반지름과 중심각을 바꿔서 <b>호의 길이가 4π cm, 넓이가 12π cm²</b>인 부채꼴을 만들어 봐.';
      M.keepMath(mission);
    }
    M.draggable(hx, svg, {
      onMove: (p) => {
        const nx = M.clamp(Math.round(degOf(cx, cy, p) / 15) * 15, 15, 360);
        if (nx !== x) {
          x = nx;
          draw();
        }
      },
    });

    el.append(
      h('p', { class: 'lead' }, '슬라이더로 반지름을, 파란 손잡이로 중심각을 바꿔 봐. 호를 쭉 펴서 원 둘레와 비교한 막대도 함께 움직여.'),
      h(
        'div',
        { class: 'split' },
        h('div', { class: 'controls' }, h('figure', { class: 'fig' }, svg), h('figure', { class: 'fig sc-unroll' }, un)),
        h('div', { class: 'controls' }, mission, slider, readout, meter)
      )
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h(
      'div',
      { class: 'sc-f' },
      h('div', { class: 'formula big-formula', html: `<span data-sym="l"><i>l</i></span> = <span data-sym="C">2π<i>r</i></span> × <span data-sym="x">${frac('<i>x</i>', '360')}</span>` }),
      h('div', { class: 'formula', html: `<span data-sym="S"><i>S</i></span> = <span data-sym="A">π<i>r</i><sup>2</sup></span> × <span data-sym="x">${frac('<i>x</i>', '360')}</span>` })
    );
    const cx = 150,
      cy = 150,
      R = 110;
    const fig = s(
      'svg',
      { viewBox: '20 20 260 260', class: 'linkfig', role: 'img', 'aria-label': '반지름 r, 중심각 x인 부채꼴과 원' },
      s('circle', { cx, cy, r: R, class: 'sc-disk', 'data-sym': 'A' }),
      s('circle', { cx, cy, r: R, class: 'sc-circle', 'data-sym': 'C' }),
      s('path', { d: sectorPath(cx, cy, R, 0, 120), class: 'sc-sec', 'data-sym': 'S' }),
      s('path', { d: arcPath(cx, cy, R, 0, 120), class: 'sc-arc', 'data-sym': 'l' }),
      s('line', { x1: cx, y1: cy, x2: cx, y2: cy - R, class: 'sc-rad' }),
      s('line', { x1: cx, y1: cy, x2: at(cx, cy, R, 120)[0], y2: at(cx, cy, R, 120)[1], class: 'sc-rad' }),
      s('text', { x: cx - 6, y: cy - R / 2, 'text-anchor': 'end', class: 'sc-radt' }, 'r'),
      s('path', { d: arcPath(cx, cy, 24, 0, 120), class: 'sc-ang', 'data-sym': 'x' }),
      s('text', { x: at(cx, cy, 42, 60)[0], y: at(cx, cy, 42, 60)[1] + 5, 'text-anchor': 'middle', class: 'sc-angt', 'data-sym': 'x' }, 'x°'),
      s('text', { x: at(cx, cy, R + 14, 60)[0], y: at(cx, cy, R + 14, 60)[1], class: 'sc-angt', 'data-sym': 'l' }, 'l'),
      s('text', { x: at(cx, cy, R * 0.6, 240)[0], y: at(cx, cy, R * 0.6, 240)[1], 'text-anchor': 'middle', class: 'sc-ul', 'data-sym': 'A' }, '원 전체 πr²')
    );
    const note = h('p', { class: 'sym-note' }, '기호를 눌러 봐. 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        l: '<b class="c">l</b>: 호의 길이. 피자 크러스트처럼 굽은 테두리.',
        C: '<b>2πr</b>: 원 한 바퀴 둘레(원주). 호는 이 둘레의 일부야.',
        x: '<b class="a">x/360</b>: 중심각이 한 바퀴(360°) 중 차지하는 <b>몫</b>. 호도 넓이도 원의 딱 이만큼!',
        S: '<b class="a">S</b>: 부채꼴의 넓이. 피자 조각의 크기.',
        A: '<b>πr²</b>: 원 전체의 넓이. 부채꼴은 이 넓이의 일부야.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “2배가 된다”고 예측했지? 정답! 호의 길이는 x/360에 비례하니까 중심각 60°의 크러스트는 30°의 딱 2배. 넓이도 2배야.'
          : '궁금증 단계의 답: 중심각이 2배면 몫 x/360도 2배라서 크러스트(호)도 <b>2배</b>. 넓이도 2배야. 호와 넓이는 중심각에 정비례해.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '부채꼴의 호(넓이)는 ', h('b', null, '원 전체 둘레(넓이)'), '에 ', h('b', { class: 'a' }, '중심각의 몫 x/360'), '을 곱한 것이다. 피자 한 판 중 내 조각 몫만큼!'),
      h('h3', null, '같은 공식, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '호와 넓이는 중심각에 <b>정비례</b>해: 중심각이 2배, 3배면 호와 넓이도 2배, 3배.' }),
        h('li', { html: '호의 길이를 알면 넓이는 <span class="formula inline"><i>S</i> = ½ × <i>r</i> × <i>l</i></span>. 부채꼴을 아주 잘게 잘라 엇갈려 붙이면 밑변 l, 높이 r인 삼각형처럼 되거든.' }),
        h('li', { html: '중심각 360°이면 <span class="formula inline"><i>l</i> = 2π<i>r</i></span>, <span class="formula inline"><i>S</i> = π<i>r</i><sup>2</sup></span>: 원 전체야.' })
      ),
      guessNote ? h('p', { class: 'callback', html: guessNote }) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 원뿔의 옆면을 펼치면 부채꼴! 뿔의 부피(Lv4)와 원주각(Lv6)으로 이어져.')
    );
    pick(null);
  }

  M.concepts['L4-09'] = {
    prereq: ['L3-07', 'L3-08', 'L2-09'],
    steps: {
      hook: { goal: '피자 조각의 각이 커지면 크러스트는 얼마나 길어질지 예측해 봐.', render: hook },
      concrete: { goal: '피자를 직접 잘라 보고, 같은 조각으로 한 판을 채워 봐.', render: concrete },
      pictorial: { goal: '부채꼴, 펼친 호, 넓이 막대가 함께 움직이는 걸 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '공식의 기호가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “부채꼴 호의 길이 공식에 왜 x/360을 곱해?”라고 물어. 공식을 외우지 않아도 되게 설명해 줘.',
      starter: '부채꼴은 원을 잘라 낸 조각이니까…',
      keyIdeas: [
        '부채꼴은 원의 일부이고, 중심각 x°는 한 바퀴 360° 중 x/360만큼을 차지한다',
        '그래서 호의 길이는 원 둘레 2πr의 x/360, 넓이는 원 넓이 πr²의 x/360이다',
        '호와 넓이는 중심각에 정비례해서, 중심각이 2배가 되면 호와 넓이도 2배가 된다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '반지름 6 cm, 중심각 60°인 부채꼴의 호의 길이는 몇 π cm?', answer: 2, unit: 'π cm', hint: '2π × 6 에 60/360(= 1/6)을 곱해.', why: '2π × 6 × 1/6 = 2π cm' },
      { id: 'p2', badge: 'calc', type: 'num', q: '반지름 10 cm, 중심각 72°인 부채꼴의 넓이는 몇 π cm²?', answer: 20, unit: 'π cm²', hint: '72/360 = 1/5', why: 'π × 10² × 1/5 = 20π cm²' },
      { id: 'p3', badge: 'calc', type: 'num', q: '반지름 9 cm, 호의 길이 6π cm인 부채꼴의 중심각은 몇 도?', answer: 120, unit: '°', hint: '원 둘레는 18π. 호는 그중 몇 분의 몇?', why: '6π ÷ 18π = 1/3, 360° × 1/3 = 120°' },
      { id: 'p4', badge: 'calc', type: 'num', q: '반지름 8 cm, 호의 길이 5π cm인 부채꼴의 넓이는 몇 π cm²?', answer: 20, unit: 'π cm²', hint: 'S = ½ × r × l 을 써 봐.', why: '½ × 8 × 5π = 20π cm²' },
      { id: 'p5', badge: 'apply', type: 'num', q: '반지름 16 cm인 피자를 똑같이 8조각으로 잘랐어. 한 조각의 넓이는 몇 π cm²?', answer: 32, unit: 'π cm²', hint: '한 조각은 한 판의 1/8. 중심각은 45°.', why: 'π × 16² × 1/8 = 256π ÷ 8 = 32π cm²' },
      { id: 'p6', badge: 'apply', type: 'num', q: '반지름 30 cm인 부채를 중심각 150°만큼 활짝 펼쳤어. 부채 바깥 테두리(호)의 길이는 몇 π cm?', answer: 25, unit: 'π cm', hint: '150/360 = 5/12', why: '2π × 30 × 5/12 = 60π × 5/12 = 25π cm' },
      { id: 'p7', badge: 'apply', type: 'num', q: '시계 분침의 길이가 12 cm야. 20분 동안 분침 끝이 움직인 거리는 몇 π cm?', answer: 8, unit: 'π cm', hint: '분침은 60분에 한 바퀴. 20분이면 중심각 몇 도?', why: '20분 = 한 바퀴의 1/3 = 120°. 2π × 12 × 1/3 = 8π cm' },
    ],
  };
})();
