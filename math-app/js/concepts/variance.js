/* Lv6-9 분산과 표준편차 */
(function () {
  const { h, s } = M;

  const CSS = `
.var-hook { max-width: 460px; width: 100%; justify-self: center; }
.var-dot { stroke: var(--A); fill: var(--fill-a); stroke-width: 3; }
.var-dot.two { stroke: var(--B); fill: var(--fill-b); }
.var-axis { stroke: var(--ink); stroke-width: 2; }
.var-num { font-size: 13px; fill: var(--muted); }
.var-mean { stroke: var(--hi); stroke-width: 2.5; stroke-dasharray: 7 6; }
.var-mlbl { font-size: 14px; font-weight: 700; fill: var(--hi); }
.var-lane { stroke: var(--line); stroke-width: 1; }
.var-arrow { stroke-width: 3.5; stroke-linecap: round; }
.var-arrow.pos { stroke: var(--A); } .var-arrow.neg { stroke: var(--B); }
.var-head.pos { fill: var(--A); } .var-head.neg { fill: var(--B); }
.var-dlbl { font: 700 15px var(--font-math); }
.var-dlbl.pos { fill: var(--A); } .var-dlbl.neg { fill: var(--B); } .var-dlbl.zero { fill: var(--muted); }
.var-sq { stroke-width: 2; }
.var-sq.pos { fill: var(--fill-a); stroke: var(--A); } .var-sq.neg { fill: var(--fill-b); stroke: var(--B); }
.var-sq.thin { fill: none; stroke-width: 1.5; opacity: .75; }
.var-avg { fill: var(--fill-c); stroke: var(--C); stroke-width: 3.5; }
.var-sd { stroke: var(--C); stroke-width: 4; stroke-linecap: round; }
.var-slbl { font: 600 15px var(--font-math); text-anchor: middle; }
.var-slbl.sm { font-size: 12px; }
.var-cap { font-size: 13px; fill: var(--muted); }
.var-clbl { font-size: 14px; font-weight: 700; fill: var(--C); }
.var-title { font-size: 15px; font-weight: 700; }
.var-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
@media (max-width: 520px) { .var-pair { grid-template-columns: 1fr; } }
.var-card { display: grid; gap: 6px; padding: 12px; border-radius: 14px; border: 1.5px solid var(--line); background: var(--paper); min-width: 0; }
.var-card svg { display: block; width: 100%; height: auto; }
.var-card p { font-size: 15px; }
.var-fs { display: grid; gap: 4px; }
.var-fs .formula { font-size: clamp(24px, 4.2vw, 36px); text-align: center; }
.var-fs .formula.main { font-size: clamp(28px, 5vw, 44px); }
.var-fs [data-sym="dev"] { color: var(--B); }
.var-fs [data-sym="sq"] { color: var(--A); }
.var-fs [data-sym="n"] { color: var(--muted); }
.var-fs [data-sym="var"], .var-fs [data-sym="sd"] { color: var(--C); }
.var-fs [data-sym].lit { background: var(--hi-soft); border-bottom-color: var(--hi); }
.vt td.var-pos { color: var(--A); } .vt td.var-neg { color: var(--B); }
`;
  if (!document.getElementById('var-style')) document.head.append(h('style', { id: 'var-style', text: CSS }));

  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
  const variance = (a) => {
    const m = mean(a);
    return a.reduce((t, v) => t + (v - m) ** 2, 0) / a.length;
  };
  const sgn = (d) => (Math.abs(d) < 1e-9 ? 'zero' : d > 0 ? 'pos' : 'neg');
  const sd = (d) => (Math.abs(d) < 1e-9 ? '0' : (d > 0 ? '+' : '−') + M.fmt(Math.abs(d)));

  /** 작은 점 그림 (정적) */
  function dotStrip(vals, { w = 360, x0 = 20, unit = 32, base = 60, r = 12, cls = 'var-dot', meanLine = true } = {}) {
    const X = (v) => x0 + v * unit;
    const lv = {};
    const g = s('g');
    put(
      g,
      s('line', { x1: X(0) - 10, x2: X(10) + 10, y1: base + r + 6, y2: base + r + 6, class: 'var-axis' }),
      [0, 5, 10].map((v) => s('text', { x: X(v), y: base + r + 22, 'text-anchor': 'middle', class: 'var-num' }, v)),
      vals.map((v) => {
        const k = (lv[v] = (lv[v] || 0) + 1) - 1;
        return s('circle', { cx: X(v), cy: base - k * (2 * r + 2), r, class: cls });
      }),
      meanLine ? s('line', { x1: X(mean(vals)), x2: X(mean(vals)), y1: 4, y2: base + r + 6, class: 'var-mean' }) : ''
    );
    return g;
  }

  /* ① 궁금증 */
  function hook(el, ctx) {
    const c1 = [4, 5, 5, 5, 6],
      c2 = [1, 2, 5, 8, 9];
    el.append(
      h('p', { class: 'lead' }, '1반과 2반 다섯 명씩 수행평가 점수(10점 만점)를 모았어. 두 반 평균은 똑같이 5점! 그런데 점들을 찍어 보면…'),
      h(
        'figure',
        { class: 'fig var-hook' },
        s(
          'svg',
          { viewBox: '0 0 360 230', class: 'illus', role: 'img', 'aria-label': '평균이 같은 두 반의 점수 분포' },
          s('text', { x: 4, y: 20, class: 'var-title' }, '1반'),
          s('g', { transform: 'translate(0 10)' }, dotStrip(c1, { unit: 32, x0: 20, base: 66, r: 12 })),
          s('text', { x: 4, y: 132, class: 'var-title' }, '2반'),
          s('g', { transform: 'translate(0 122)' }, dotStrip(c2, { unit: 32, x0: 20, base: 66, r: 12, cls: 'var-dot two' }))
        )
      ),
      h('p', null, '1반은 평균 근처에 옹기종기, 2반은 들쭉날쭉. 평균만으로는 이 차이가 안 보여. 이 “흩어진 정도”를 숫자 하나로 재고 싶어.'),
      h('p', null, '아이디어: 각 점수에서 평균을 뺀 값(이걸 ', h('b', null, '편차'), '라고 해)을 모두 더해 보면 어떨까?')
    );
    M.predict(el, ctx, 'guess', '2반의 편차(점수 − 평균)를 모두 더하면 어떻게 될까?', ['1반보다 큰 수가 나온다', '0이 나온다', '음수가 나온다', '10이 나온다']);
  }

  /* ② 만지기: 편차 화살표 → 편차 제곱(정사각형) */
  function concrete(el, ctx) {
    const X = (v) => 30 + v * 34;
    const LY = (i) => 28 + i * 44;
    let vals = [2, 3, 5, 6, 9];
    const svg = s('svg', { viewBox: '0 0 400 292', class: 'var-lanes', role: 'img', 'aria-label': '각 점에서 평균까지의 편차 화살표' });
    const back = s('g');
    const dots = vals.map(() => s('circle', { r: 15, class: 'handle var-dot' }));
    svg.append(back, ...dots);
    const sqSvg = s('svg', { viewBox: '0 0 400 150', class: 'var-sqs', role: 'img', 'aria-label': '편차를 한 변으로 하는 정사각형들' });
    const readout = h('div', { class: 'readout' });
    const sqRead = h('div', { class: 'readout' });
    const part2 = h('div', { class: 'split', hidden: true });
    const showBtn = h('button', { class: 'btn primary', type: 'button' }, '편차를 제곱해 보기 (정사각형으로!)');

    function draw() {
      const m = mean(vals);
      const ds = vals.map((v) => v - m);
      put(
        back,
        vals.map((_, i) => s('line', { x1: 10, x2: 390, y1: LY(i), y2: LY(i), class: 'var-lane' })),
        s('line', { x1: X(m), x2: X(m), y1: 6, y2: 240, class: 'var-mean' }),
        s('line', { x1: X(0) - 14, x2: X(10) + 14, y1: 240, y2: 240, class: 'var-axis' }),
        Array.from({ length: 11 }, (_, v) => s('text', { x: X(v), y: 258, 'text-anchor': 'middle', class: 'var-num' }, v)),
        s('text', { x: M.clamp(X(m), 40, 360), y: 282, 'text-anchor': 'middle', class: 'var-mlbl' }, `평균 ${M.fmt(m)}`),
        ds.map((d, i) => {
          const y = LY(i),
            k = sgn(d);
          const out = [];
          if (k !== 'zero' && Math.abs(d) * 34 > 16) {
            const tip = X(vals[i]) - Math.sign(d) * 16;
            out.push(
              s('line', { x1: X(m), x2: tip - Math.sign(d) * 6, y1: y, y2: y, class: 'var-arrow ' + k }),
              s('polygon', { points: `${tip},${y} ${tip - Math.sign(d) * 10},${y - 6} ${tip - Math.sign(d) * 10},${y + 6}`, class: 'var-head ' + k })
            );
          }
          const right = d <= 0;
          out.push(s('text', { x: X(m) + (right ? 8 : -8), y: y - 6, 'text-anchor': right ? 'start' : 'end', class: 'var-dlbl ' + k }, sd(d)));
          return out;
        })
      );
      vals.forEach((v, i) => M.attr(dots[i], { cx: X(v), cy: LY(i) }));
      const sum = ds.reduce((t, d) => t + d, 0);
      readout.innerHTML = `편차 = 변량 − 평균. 편차를 모두 더하면<div class="eqline">${ds.map((d) => `(${sd(d)})`).join(' + ')} = <b>${M.fmt(Math.abs(sum) < 1e-9 ? 0 : sum)}</b></div>점을 아무리 옮겨도 합은 <b>0</b>이야!`;
      M.keepMath(readout);
      requestAnimationFrame(() => M.fitFormulas(readout));

      // 정사각형
      const k = 13;
      let x = 16;
      const sqs = [];
      ds.forEach((d) => {
        const side = Math.abs(d) * k;
        const c = sgn(d);
        if (c === 'zero') {
          sqs.push(s('text', { x: x + 6, y: 136, 'text-anchor': 'middle', class: 'var-slbl' }, '0'));
          x += 22;
          return;
        }
        sqs.push(s('rect', { x, y: 140 - side, width: side, height: side, class: 'var-sq ' + c }));
        if (side >= 14) sqs.push(s('text', { x: x + side / 2, y: side >= 40 ? 140 - side / 2 + 5 : 140 - side - 5, class: 'var-slbl' + (side < 40 ? ' sm' : '') }, M.fmt(d * d, 1)));
        x += side + (side < 40 ? 16 : 10);
      });
      put(sqSvg, sqs, s('line', { x1: 8, x2: 392, y1: 140, y2: 140, class: 'var-axis' }));
      const sq = ds.reduce((t, d) => t + d * d, 0);
      sqRead.innerHTML = `제곱하면 음수가 사라져. 넓이는 모두 0 이상! 넓이를 다 더하면<div class="eqline">${ds.map((d) => M.fmt(d * d)).join(' + ')} = <b class="c">${M.fmt(sq)}</b></div>${
        sq < 1e-9 ? '모든 점이 평균에 모이면 넓이 합도 0.' : '점을 평균에서 멀리 보낼수록 정사각형이 훨씬 빨리 커져.'
      }`;
      M.keepMath(sqRead);
      requestAnimationFrame(() => M.fitFormulas(sqRead));
    }
    dots.forEach((dot, i) =>
      M.draggable(dot, svg, {
        onMove: (p) => {
          const v = M.clamp(Math.round((p.x - 30) / 34), 0, 10);
          if (v !== vals[i]) {
            vals[i] = v;
            draw();
          }
        },
      })
    );
    showBtn.addEventListener('click', () => {
      part2.hidden = false;
      showBtn.hidden = true;
      requestAnimationFrame(() => M.fitFormulas(el));
    });

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint' },
      h('p', null, h('strong', null, '생각해 보기 '), '편차의 합은 왜 항상 0일까? (대푯값 단원의 시소를 떠올려 봐)'),
      h(
        'div',
        { class: 'options' },
        ['평균은 균형점이라 왼쪽 거리 합 = 오른쪽 거리 합', '점이 5개라서', '우연히 그렇게 된 것'].map((o, i) =>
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
                    ? '맞아! 음수 편차(주황)와 양수 편차(파랑)가 정확히 상쇄돼. 그래서 그냥 더하면 흩어짐을 잴 수 없어. <b>음수를 없애야 해.</b>'
                    : '점을 더 옮겨 봐도 늘 0이야. 평균이 시소의 균형점이었던 걸 떠올려 봐.';
              },
            },
            o
          )
        )
      ),
      ans
    );
    part2.append(h('figure', { class: 'fig' }, sqSvg), h('div', { class: 'controls' }, sqRead));
    el.append(
      h('p', { class: 'lead' }, '점(변량) 다섯 개를 좌우로 끌어 봐. 점선은 평균, 화살표는 평균에서 각 점까지의 편차야. 오른쪽은 +, 왼쪽은 −.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout)),
      q,
      showBtn,
      part2
    );
    draw();
  }

  /* ③ 보기: 평균 정사각형 = 분산, 그 한 변 = 표준편차 */
  function pictorial(el, ctx) {
    const X = (v) => 30 + v * 34;
    const BASE = 170;
    let vals = [3, 4, 5, 6, 7];
    let stage = ctx.rec.badges.draw ? 2 : 0;

    const svg = s('svg', { viewBox: '0 0 400 216', class: 'var-plot', role: 'img', 'aria-label': '끌 수 있는 점 그림' });
    const back = s('g');
    const dots = vals.map(() => s('circle', { r: 14, class: 'handle var-dot' }));
    svg.append(back, ...dots);
    const sqSvg = s('svg', { viewBox: '0 0 400 196', class: 'var-nest', role: 'img', 'aria-label': '편차 정사각형들과 평균 정사각형' });
    const mission = h('div', { class: 'mission' });
    const table = h('table', { class: 'vt' });
    const meter = h('div', { class: 'meter' });

    function draw() {
      const m = mean(vals);
      const ds = vals.map((v) => v - m);
      const V = variance(vals);
      const S = Math.sqrt(V);
      const lv = {};
      vals.forEach((v, i) => {
        const k = (lv[v] = (lv[v] || 0) + 1) - 1;
        M.attr(dots[i], { cx: X(v), cy: BASE - k * 28 });
      });
      put(
        back,
        s('line', { x1: X(0) - 14, x2: X(10) + 14, y1: BASE + 20, y2: BASE + 20, class: 'var-axis' }),
        Array.from({ length: 11 }, (_, v) => s('text', { x: X(v), y: BASE + 38, 'text-anchor': 'middle', class: 'var-num' }, v)),
        s('line', { x1: X(m), x2: X(m), y1: 22, y2: BASE + 20, class: 'var-mean' }),
        s('text', { x: M.clamp(X(m), 40, 360), y: 15, 'text-anchor': 'middle', class: 'var-mlbl' }, `평균 ${M.fmt(m)}`)
      );
      // 겹친 정사각형
      const k = 20,
        ox = 30,
        oy = 178;
      const side = S * k;
      put(
        sqSvg,
        ds.map((d) => (Math.abs(d) < 1e-9 ? '' : s('rect', { x: ox, y: oy - Math.abs(d) * k, width: Math.abs(d) * k, height: Math.abs(d) * k, class: 'var-sq thin ' + sgn(d) }))),
        side > 0.5 ? s('rect', { x: ox, y: oy - side, width: side, height: side, class: 'var-avg' }) : s('circle', { cx: ox, cy: oy, r: 5, class: 'var-avg' }),
        s('line', { x1: ox, x2: ox + Math.max(side, 1), y1: oy + 8, y2: oy + 8, class: 'var-sd' }),
        s('text', { x: 210, y: 40, class: 'var-cap' }, '얇은 선: (편차)² 정사각형들'),
        s('text', { x: 210, y: 62, class: 'var-cap' }, '초록: 그 넓이의 평균 정사각형'),
        s('text', { x: 210, y: 104, class: 'var-clbl' }, `넓이 = 분산 = ${M.fmt(V)}`),
        s('text', { x: 210, y: 128, class: 'var-clbl' }, `한 변 = 표준편차 ≈ ${M.fmt(S)}`)
      );
      table.replaceChildren(
        h('tr', null, h('th', null, '변량'), ...vals.map((v) => h('td', null, v))),
        h('tr', null, h('th', null, '편차'), ...ds.map((d) => h('td', { class: 'var-' + sgn(d) }, sd(d)))),
        h('tr', null, h('th', null, '(편차)²'), ...ds.map((d) => h('td', null, M.fmt(d * d))))
      );
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', null, '분산'), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: Math.min(100, (V / 25) * 100) + '%' } })), h('output', null, M.fmt(V))),
        h('div', { class: 'bar-row' }, h('span', null, '표준편차'), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: Math.min(100, (S / 5) * 100) + '%' } })), h('output', null, M.fmt(S)))
      );
      const m5 = Math.abs(m - 5) < 1e-9;
      if (stage === 0 && m5 && S < 1e-9) {
        stage = 1;
        M.toast('표준편차 0! 모두 평균에 모였어.');
      } else if (stage === 1 && m5 && S >= 2 - 1e-9) {
        stage = 2;
        ctx.award('draw');
      }
      drawMission(m, S);
    }
    function drawMission(m, S) {
      mission.innerHTML =
        stage === 0
          ? `<b>미션 1/2</b> 평균은 5 그대로, <b>표준편차는 0</b>인 자료를 만들어 봐. (지금 평균 ${M.fmt(m)}, 표준편차 ${M.fmt(S)})`
          : stage === 1
            ? `<b>미션 2/2</b> 이번엔 평균은 5 그대로, <b>표준편차가 2 이상</b>이 되게 흩어 봐. (지금 평균 ${M.fmt(m)}, 표준편차 ${M.fmt(S)})`
            : '<b>미션 완료!</b> 점이 평균에서 멀리 퍼질수록 초록 정사각형(분산)과 그 한 변(표준편차)이 커져.';
    }
    dots.forEach((dot, i) =>
      M.draggable(dot, svg, {
        onMove: (p) => {
          const v = M.clamp(Math.round((p.x - 30) / 34), 0, 10);
          if (v !== vals[i]) {
            vals[i] = v;
            draw();
          }
        },
      })
    );

    // 두 반 비교
    const cls = [
      ['1반', [4, 5, 5, 5, 6], 'var-dot'],
      ['2반', [1, 2, 5, 8, 9], 'var-dot two'],
    ];
    const pair = h(
      'div',
      { class: 'var-pair' },
      cls.map(([name, d, c]) => {
        const V = variance(d),
          S = Math.sqrt(V),
          k = 12;
        const mini = s(
          'svg',
          { viewBox: '0 0 220 150', role: 'img', 'aria-label': name + ' 점수와 평균 정사각형' },
          dotStrip(d, { x0: 20, unit: 18, base: 50, r: 8, cls: c }),
          s('rect', { x: 20, y: 140 - S * k, width: S * k, height: S * k, class: 'var-avg' }),
          s('text', { x: 20 + S * k + 8, y: 136, class: 'var-clbl' }, `한 변 ≈ ${M.fmt(S)}`)
        );
        return h('div', { class: 'var-card' }, h('b', null, name), mini, h('p', null, `분산 ${M.fmt(V)}, 표준편차 ≈ ${M.fmt(S)}`));
      })
    );

    el.append(
      h('p', { class: 'lead' }, '편차 정사각형들을 한 귀퉁이에 겹쳐 놓고 그 넓이의 평균을 내면, 초록 “평균 정사각형”이 생겨. 이 넓이가 분산, 한 변이 표준편차야.'),
      h(
        'div',
        { class: 'split' },
        h('div', null, h('figure', { class: 'fig' }, svg), h('figure', { class: 'fig' }, sqSvg)),
        h('div', { class: 'controls' }, mission, meter, h('div', { class: 'table-wrap' }, table))
      ),
      h('h3', null, '처음 본 두 반을 비교하면'),
      pair,
      h('p', null, '평균은 같지만 2반의 표준편차가 약 5배! 숫자 하나로 “2반이 훨씬 들쭉날쭉하다”를 말할 수 있게 됐어.')
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const fs = h(
      'div',
      { class: 'var-fs' },
      h('div', { class: 'formula', html: '<span data-sym="dev">편차</span> = 변량 − 평균' }),
      h('div', {
        class: 'formula main',
        html: '<span data-sym="var">분산</span> = <span class="frac"><span class="num" data-sym="sq">(편차)<sup>2</sup>의 총합</span><span class="den" data-sym="n">변량의 개수</span></span>',
      }),
      h('div', { class: 'formula', html: '<span data-sym="sd">표준편차</span> = √(분산)' })
    );
    // 그림: 자료 2, 4, 5, 6, 8 (평균 5)
    const data = [2, 4, 5, 6, 8];
    const X = (v) => 40 + v * 30;
    const LY = (i) => 22 + i * 26;
    const k = 16;
    const items = [];
    let x = 30;
    const sqParts = [];
    data.forEach((v) => {
      const d = v - 5,
        side = Math.abs(d) * k,
        c = sgn(d);
      if (c === 'zero') {
        sqParts.push(s('text', { x: x + 6, y: 246, 'text-anchor': 'middle', class: 'var-slbl' }, '0'));
        x += 22;
        return;
      }
      sqParts.push(s('rect', { x, y: 250 - side, width: side, height: side, class: 'var-sq ' + c }), s('text', { x: x + side / 2, y: side >= 24 ? 250 - side / 2 + 5 : 250 - side - 5, class: 'var-slbl' }, d * d));
      x += side + 10;
    });
    data.forEach((v, i) => {
      const d = v - 5,
        y = LY(i),
        c = sgn(d);
      if (c !== 'zero') {
        const tip = X(v) - Math.sign(d) * 10;
        items.push(
          s(
            'g',
            { 'data-sym': 'dev' },
            s('line', { x1: X(5), x2: tip - Math.sign(d) * 5, y1: y, y2: y, class: 'var-arrow ' + c }),
            s('polygon', { points: `${tip},${y} ${tip - Math.sign(d) * 9},${y - 5} ${tip - Math.sign(d) * 9},${y + 5}`, class: 'var-head ' + c }),
            s('text', { x: X(5) + (d < 0 ? 8 : -8), y: y - 5, 'text-anchor': d < 0 ? 'start' : 'end', class: 'var-dlbl ' + c }, sd(d))
          )
        );
      }
    });
    const fig = s(
      'svg',
      { viewBox: '0 0 400 296', class: 'linkfig', role: 'img', 'aria-label': '자료 2, 4, 5, 6, 8의 편차와 편차 제곱' },
      s('line', { x1: X(5), x2: X(5), y1: 6, y2: 140, class: 'var-mean' }),
      s('line', { x1: X(0) - 10, x2: X(10) + 10, y1: 140, y2: 140, class: 'var-axis' }),
      Array.from({ length: 11 }, (_, v) => s('text', { x: X(v), y: 156, 'text-anchor': 'middle', class: 'var-num' }, v)),
      items,
      s('g', { 'data-sym': 'n' }, data.map((v, i) => s('circle', { cx: X(v), cy: LY(i), r: 9, class: 'var-dot' }))),
      s('text', { x: 30, y: 184, class: 'var-cap' }, '(편차)²: 9 + 1 + 0 + 1 + 9 = 20'),
      s('g', { 'data-sym': 'sq' }, sqParts),
      s('text', { x: 228, y: 236, class: 'var-title' }, '÷ 5 →'),
      s('g', { 'data-sym': 'var' }, s('rect', { x: 290, y: 250 - 2 * k, width: 2 * k, height: 2 * k, class: 'var-avg' }), s('text', { x: 306, y: 250 - 2 * k - 8, class: 'var-clbl', 'text-anchor': 'middle' }, '분산 4')),
      s('g', { 'data-sym': 'sd' }, s('line', { x1: 290, x2: 290 + 2 * k, y1: 260, y2: 260, class: 'var-sd' }), s('text', { x: 306, y: 282, class: 'var-clbl', 'text-anchor': 'middle' }, '표준편차 2'))
    );
    const note = h('p', { class: 'sym-note' });
    const pick = M.linkSymbols(
      fs,
      fig,
      {
        dev: '<b class="b">편차</b> = 변량 − 평균. 평균 5에서 각 점까지의 화살표야. −3, −1, 0, +1, +3. 다 더하면 <b>0</b>이라 이대로는 흩어짐을 못 재.',
        sq: '<b class="a">(편차)²의 총합</b>: 편차를 한 변으로 하는 정사각형 넓이를 모두 더한 것. 9 + 1 + 0 + 1 + 9 = <b>20</b>. 제곱하면 음수가 사라져.',
        n: '<b>변량의 개수</b>: 점이 5개라서 5로 나눠. 정사각형 넓이의 “평균”을 내는 거야.',
        var: '<b class="c">분산</b> = 20 ÷ 5 = <b>4</b>. (편차)² 정사각형들의 평균 넓이야. 단위도 제곱(점²)이 돼 버려.',
        sd: '<b class="c">표준편차</b> = √4 = <b>2</b>. 평균 정사각형의 한 변. 제곱근을 씌워서 원래 단위(점)로 돌아왔어. “평균에서 보통 2점쯤 떨어져 있다”는 뜻.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const cb =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “0이 나온다”를 골랐지? 정답! 2반의 편차 −4, −3, 0, +3, +4를 더하면 0. 그래서 제곱해서 평균을 낸 거야. 2반 분산은 (16 + 9 + 0 + 9 + 16) ÷ 5 = 10.'
          : '궁금증 단계의 답은 “0이 나온다”. 2반의 편차 −4, −3, 0, +3, +4를 더하면 0이야. 어느 반이든 편차 합은 늘 0이라서 제곱을 쓰는 거야. 2반 분산은 (16 + 9 + 0 + 9 + 16) ÷ 5 = 10.';

    el.append(
      h('div', { class: 'split' }, h('div', null, fs, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '계산 순서'),
      h(
        'ol',
        { class: 'forms' },
        h('li', null, '평균을 구한다'),
        h('li', null, '각 변량의 편차(변량 − 평균)를 구한다. 합이 0인지 확인!'),
        h('li', null, '편차를 제곱해서 평균을 낸다 → 분산'),
        h('li', null, '분산에 제곱근을 씌운다 → 표준편차')
      ),
      h('h3', null, '이렇게 읽어'),
      h('ul', { class: 'forms' }, h('li', null, '표준편차가 작다 → 변량들이 평균 근처에 모여 있다 (고르다)'), h('li', null, '표준편차가 크다 → 변량들이 평균에서 멀리 흩어져 있다 (들쭉날쭉)')),
      cb ? h('p', { class: 'callback' }, cb) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 두 변량 사이의 관계를 보는 산점도와 상관관계(Lv6-10)')
    );
    pick(null);
    note.textContent = '식의 말을 눌러 봐. 그림에서 어디인지 빛날 거야.';
  }

  M.concepts['L6-09'] = {
    prereq: ['L6-08'],
    steps: {
      hook: { goal: '평균이 같아도 두 반은 달라. 그 차이를 숫자로 잴 수 있을까?', render: hook },
      concrete: { goal: '점을 끌어서 편차를 직접 만들어 봐. 왜 그냥 더하면 안 되고 제곱해야 하는지 발견해.', render: concrete },
      pictorial: { goal: '정사각형들의 평균 = 분산, 그 한 변 = 표준편차. 미션 두 개를 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '식의 말 하나하나를 그림과 연결하고, 계산 순서를 정리해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “흩어진 정도를 재려면 편차를 그냥 평균 내면 되잖아. 왜 굳이 제곱했다가 다시 제곱근을 씌워?”라고 물어. 설명해 줘.',
      starter: '편차를 다 더하면 항상…',
      keyIdeas: [
        '편차(변량 − 평균)의 합은 항상 0이라서 그냥 평균 내면 흩어진 정도를 잴 수 없다',
        '그래서 편차를 제곱해(음수를 없애) 평균 낸 것이 분산이다',
        '표준편차는 분산의 제곱근으로, 원래 단위로 돌아온 흩어짐의 크기이고 클수록 넓게 퍼져 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '어떤 자료의 편차가 −3, 2, <i>x</i>, 4, −1이야. <i>x</i>는?', answer: -2, hint: '편차의 합은 항상 0.', why: '−3 + 2 + x + 4 − 1 = 0 → x = −2' },
      { id: 'p2', badge: 'calc', type: 'num', q: '자료 2, 4, 6, 8, 10의 분산은?', answer: 8, hint: '평균부터. 그다음 편차를 제곱해서 평균.', why: '평균 6, 편차 −4, −2, 0, 2, 4 → (16 + 4 + 0 + 4 + 16) ÷ 5 = 8' },
      { id: 'p3', badge: 'calc', type: 'num', q: '분산이 16인 자료의 표준편차는?', answer: 4, why: '표준편차 = √16 = 4' },
      { id: 'p4', badge: 'calc', type: 'num', q: '자료 3, 7, 5, 9, 6의 표준편차는?', answer: 2, hint: '평균 → 편차 → 제곱의 평균(분산) → 제곱근.', why: '평균 6, 편차 −3, 1, −1, 3, 0 → 분산 (9 + 1 + 1 + 9 + 0) ÷ 5 = 4 → 표준편차 2' },
      { id: 'p5', badge: 'apply', type: 'choice', q: '두 반의 수학 점수 평균은 똑같이 72점이고, 표준편차는 1반이 4점, 2반이 9점이야. 옳은 것은?', options: ['1반 점수가 평균 근처에 더 고르게 모여 있다', '2반 평균이 더 높다', '2반 점수가 더 고르다', '1반에 100점이 더 많다'], answer: 0, hint: '표준편차는 흩어진 정도.', why: '표준편차가 작을수록 평균 가까이 모여 있어. 평균은 같으니 높고 낮음은 알 수 없어' },
      { id: 'p6', badge: 'apply', type: 'num', q: '5일 동안 낮 최고기온이 21, 23, 22, 20, 24 (°C)였어. 기온의 분산은?', answer: 2, hint: '평균 기온은 22°C.', why: '편차 −1, 1, 0, −2, 2 → (1 + 1 + 0 + 4 + 4) ÷ 5 = 2' },
      { id: 'p7', badge: 'apply', type: 'num', q: '시험 평균이 70점, 표준편차가 8점이었어. 선생님이 모든 학생에게 5점씩 보너스를 줬다면, 바뀐 표준편차는 몇 점?', answer: 8, unit: '점', hint: '모두 똑같이 오른쪽으로 5칸 옮기면, 평균과의 거리는?', why: '평균도 5점 올라 75점. 각 학생의 편차는 그대로라 표준편차도 8점 그대로야' },
    ],
  };
})();
