/* Lv6-8 대푯값: 평균·중앙값·최빈값 */
(function () {
  const { h, s } = M;

  /* 이 레슨 전용 스타일 (한 번만) */
  const CSS = `
.ct-seesaw .ct-plank { fill: var(--line); stroke: var(--ink); stroke-width: 2; }
.ct-seesaw .ct-tick { stroke: var(--ink); stroke-width: 1.5; }
.ct-tilt { transform-box: view-box; transition: transform .35s ease-out; }
.ct-fulcrum polygon { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 3; stroke-linejoin: round; }
.ct-fulcrum.ok polygon { fill: var(--ok); stroke: var(--ok); }
.ct-hit { fill: transparent; stroke: none; pointer-events: all; }
.ct-ground { stroke: var(--muted); stroke-width: 2; }
.ct-num { font-size: 13px; fill: var(--muted); }
.ct-tag { font-size: 14px; font-weight: 700; fill: var(--hi); }
.ct-ball { stroke: var(--A); fill: var(--fill-a); stroke-width: 3; }
.ct-ball.ct-out { stroke: var(--B); fill: var(--fill-b); stroke-dasharray: 4 3; }
.ct-ball.ct-mode { stroke: var(--C); fill: var(--fill-c); }
.ct-axis { stroke: var(--ink); stroke-width: 2; }
.ct-break { stroke: var(--ink); stroke-width: 2; }
.ct-guide { stroke-width: 2; stroke-dasharray: 5 5; }
.ct-guide.mean { stroke: var(--A); } .ct-guide.med { stroke: var(--B); }
.ct-mark.mean { fill: var(--A); } .ct-mark.med { fill: var(--B); }
.ct-mlbl { font-size: 14px; font-weight: 700; }
.ct-mlbl.mean { fill: var(--A); } .ct-mlbl.med { fill: var(--B); } .ct-mlbl.mode { fill: var(--C); }
.ct-modebox { fill: none; stroke: var(--C); stroke-width: 2; stroke-dasharray: 6 4; }
.ct-sorted { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.ct-chip { min-width: 2.2em; padding: 4px 8px; border-radius: 10px; text-align: center; font: 600 17px var(--font-math);
  border: 1.5px solid var(--line); background: var(--paper); font-variant-numeric: tabular-nums; }
.ct-chip.mid { border-color: var(--B); background: var(--fill-b); color: var(--B); }
.ct-chip.out { border-style: dashed; }
.ct-sorted .lbl { font-size: 14px; color: var(--muted); width: 100%; }
.ct-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.ct-f [data-sym="mean"] { color: var(--A); }
.ct-f [data-sym="sum"] { color: var(--C); }
.ct-f [data-sym="n"] { color: var(--B); }
.ct-rules { display: grid; gap: 10px; }
.ct-rule { display: grid; gap: 2px; padding: 10px 14px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--paper); }
.ct-rule .formula { font-size: 22px; line-height: 1.6; }
.ct-rule .t { font-size: 14px; color: var(--muted); font-weight: 600; }
.ct-tape { stroke: var(--card); stroke-width: 2; }
.ct-tape.a1 { fill: var(--fill-c); stroke: var(--C); } .ct-tape.a2 { fill: var(--paper); stroke: var(--C); }
.ct-tape.eq { fill: var(--fill-a); stroke: var(--A); }
.ct-tlbl { font: 600 15px var(--font-math); text-anchor: middle; }
.ct-cap { font-size: 13px; fill: var(--muted); }
.ct-kid { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.ct-kid.me { fill: var(--fill-c); stroke: var(--C); }
.ct-avg { stroke: var(--hi); stroke-width: 2.5; stroke-dasharray: 8 6; }
.ct-hook { max-width: 440px; width: 100%; justify-self: center; }
.ct-big { font-size: 22px; font-weight: 700; fill: var(--muted); }
`;
  if (!document.getElementById('ct-style')) document.head.append(h('style', { id: 'ct-style', text: CSS }));

  /** 자료의 대푯값 계산 */
  const stats = (arr) => {
    const a = [...arr].sort((x, y) => x - y);
    const n = a.length;
    const sum = a.reduce((t, v) => t + v, 0);
    const mean = sum / n;
    const median = n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
    const cnt = {};
    a.forEach((v) => (cnt[v] = (cnt[v] || 0) + 1));
    const keys = Object.keys(cnt).map(Number);
    const max = Math.max(...Object.values(cnt));
    const allSame = keys.length > 1 && keys.every((k) => cnt[k] === max);
    const modes = allSame ? [] : keys.filter((k) => cnt[k] === max);
    return { a, n, sum, mean, median, cnt, max, modes };
  };
  const near = (x, y) => Math.abs(x - y) < 1e-9;
  /** replaceChildren은 배열을 펴 주지 않으니 직접 편다 */
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));

  /* ① 궁금증 */
  function hook(el, ctx) {
    const kids = [50, 115, 180, 245, 310];
    el.append(
      h('p', { class: 'lead' }, '우리 모둠 5명이 한 달 용돈을 조사했더니 “평균 10만 원”이 나왔대. 서현이는 5만 원 받는데… 나만 적게 받는 걸까?'),
      h(
        'figure',
        { class: 'fig ct-hook' },
        s(
          'svg',
          { viewBox: '0 28 360 172', class: 'illus', role: 'img', 'aria-label': '모둠 친구 다섯 명과 평균 10만 원 점선' },
          s('line', { x1: 10, x2: 350, y1: 60, y2: 60, class: 'ct-avg' }),
          s('text', { x: 350, y: 50, 'text-anchor': 'end', class: 'ct-tag' }, '평균 10만 원'),
          kids.map((x, i) => [
            s('circle', { cx: x, cy: 100, r: 15, class: 'ct-kid' + (i === 1 ? ' me' : '') }),
            s('path', { d: `M${x - 22} 165 Q${x - 22} 122 ${x} 122 Q${x + 22} 122 ${x + 22} 165 Z`, class: 'ct-kid' + (i === 1 ? ' me' : '') }),
            s('text', { x, y: 192, 'text-anchor': 'middle', class: i === 1 ? 'ct-mlbl mode' : 'ct-big' }, i === 1 ? '나 5만' : '?'),
          ])
        )
      ),
      h('p', null, '평균이 10만 원이면 다들 10만 원쯤 받는다는 뜻일까? 평균은 정말 “보통”을 말해 줄까?')
    );
    M.predict(el, ctx, 'guess', '평균이 10만 원일 때, 5만 원을 받는 서현이는 모둠에서 적게 받는 편일까?', [
      '당연히 적게 받는 편이다',
      '꼭 그렇지는 않다. 가운데쯤일 수도 있다',
      '평균이 10이니 절반은 10만 원보다 많이 받는다',
    ]);
  }

  /* ② 만지기: 시소 위의 공. 받침대를 옮겨 균형점 찾기 */
  function concrete(el, ctx) {
    const X = (v) => 30 + v * 34;
    const PY = 170; // 널빤지 윗면 높이
    const GY = 222; // 바닥
    let vals = [2, 3, 3, 5, 7];
    let f = 7.5;
    let found = false;

    const svg = s('svg', { viewBox: '0 0 400 272', class: 'ct-seesaw', role: 'img', 'aria-label': '수직선 시소 위의 공 다섯 개와 받침대' });
    const tilt = s('g', { class: 'ct-tilt' });
    tilt.append(s('rect', { x: X(0) - 18, y: PY - 4, width: X(10) - X(0) + 36, height: 8, rx: 4, class: 'ct-plank' }));
    for (let v = 0; v <= 10; v++) tilt.append(s('line', { x1: X(v), x2: X(v), y1: PY - 4, y2: PY + 4, class: 'ct-tick' }));
    const balls = vals.map(() => s('circle', { r: 15, class: 'handle ct-ball' }));
    tilt.append(...balls);
    const tri = s('polygon', {});
    const hit = s('circle', { r: 26, class: 'ct-hit' });
    const fulc = s('g', { class: 'ct-fulcrum' }, tri, hit);
    const tag = s('text', { y: 264, 'text-anchor': 'middle', class: 'ct-tag' });
    const nums = s('g', null);
    for (let v = 0; v <= 10; v++) nums.append(s('text', { x: X(v), y: 242, 'text-anchor': 'middle', class: 'ct-num' }, v));
    svg.append(s('line', { x1: 8, x2: 392, y1: GY, y2: GY, class: 'ct-ground' }), nums, fulc, tilt, tag);

    const readout = h('div', { class: 'readout' });
    const after = h('p', { class: 'muted small', hidden: true }, '이제 공을 끌어서 옮겨 봐. 시소가 다시 기울지? 받침대를 다시 맞추면 언제나 (합 ÷ 개수) 자리야.');

    function draw() {
      const n = vals.length;
      const sum = vals.reduce((t, v) => t + v, 0);
      const mean = sum / n;
      const T = vals.reduce((t, v) => t + (v - f), 0);
      const ok = Math.abs(T) < 1e-9;
      const ang = M.clamp(T * 2, -12, 12);
      tilt.style.transformOrigin = `${X(f)}px ${PY + 4}px`;
      tilt.style.transform = `rotate(${ok ? 0 : ang}deg)`;
      // 공 쌓기
      const level = {};
      vals.forEach((v, i) => {
        const k = (level[v] = (level[v] || 0) + 1) - 1;
        M.attr(balls[i], { cx: X(v), cy: PY - 4 - 15 - k * 30 });
      });
      M.attr(tri, { points: `${X(f)},${PY + 4} ${X(f) - 24},${GY} ${X(f) + 24},${GY}` });
      M.attr(hit, { cx: X(f), cy: 200 });
      fulc.classList.toggle('ok', ok);
      M.attr(tag, { x: M.clamp(X(f), 40, 360) });
      tag.textContent = `받침대 ${M.fmt(f, 1)}`;

      const L = vals.filter((v) => v < f).map((v) => f - v);
      const R = vals.filter((v) => v > f).map((v) => v - f);
      const sL = L.reduce((t, v) => t + v, 0),
        sR = R.reduce((t, v) => t + v, 0);
      const list = (arr) => (arr.length ? arr.map((v) => M.fmt(v, 1)).join(' + ') : '0');
      let msg = `받침대에서 공까지의 거리<br>왼쪽: <b class="b">${list(L)} = ${M.fmt(sL, 1)}</b><br>오른쪽: <b class="a">${list(R)} = ${M.fmt(sR, 1)}</b><br>`;
      if (ok)
        msg += `<b>균형!</b> 받침대 자리 <b class="c">${M.fmt(mean)}</b> = (${[...vals].sort((a, b) => a - b).join(' + ')}) ÷ ${n} = ${sum} ÷ ${n}. 바로 <b>평균</b>이야.`;
      else msg += `${T > 0 ? '오른쪽' : '왼쪽'}이 무거워서 기울었어. 받침대를 <b>${T > 0 ? '오른쪽' : '왼쪽'}</b>으로 옮겨 봐.`;
      readout.innerHTML = msg;
      M.keepMath(readout);
      if (ok && !found) {
        found = true;
        q.hidden = false;
        after.hidden = false;
        M.toast('균형을 찾았어!');
      }
    }

    M.draggable(hit, svg, {
      onMove: (p) => {
        const mean = vals.reduce((t, v) => t + v, 0) / vals.length;
        let nf = M.clamp(Math.round(((p.x - 30) / 34) * 10) / 10, 0, 10);
        if (Math.abs(nf - mean) <= 0.3) nf = mean;
        f = nf;
        draw();
      },
    });
    balls.forEach((b, i) =>
      M.draggable(b, svg, {
        onMove: (p) => {
          const v = M.clamp(Math.round((p.x - 30) / 34), 0, 10);
          if (v !== vals[i]) {
            vals[i] = v;
            draw();
          }
        },
      })
    );

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint', hidden: true },
      h('p', null, h('strong', null, '생각해 보기 '), '균형이 맞을 때 왼쪽과 오른쪽은 무엇이 같았을까?'),
      h(
        'div',
        { class: 'options' },
        ['공들까지 거리의 합', '공의 개수', '가장 무거운 공의 위치'].map((o, i) =>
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
                    ? '맞아! 받침대에서 왼쪽 공들까지 거리의 합 = 오른쪽 공들까지 거리의 합. 그 점이 <b>평균</b>이야. 평균은 자료의 “균형점”이지.'
                    : i === 1
                      ? '아까운데, 개수가 같아지는 곳은 <b>중앙값</b>이야(다음 단계에서 나와). 위 계산을 다시 봐. 같아진 건 거리의 합이야.'
                      : '공은 모두 무게가 같아. 위 계산에서 왼쪽, 오른쪽에 무엇을 더했는지 봐.';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '똑같은 무게의 공 5개가 수직선 시소 위에 있어. 주황 받침대를 끌어서 시소가 수평이 되는 곳을 찾아봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, after)),
      q
    );
    draw();
  }

  /* ③ 보기: 평균·중앙값·최빈값 한눈에 + 극단값 */
  function pictorial(el, ctx) {
    const X = (v) => 24 + v * 32; // 0..10 → 24..344
    const OUTX = 382;
    const BASE = 165,
      AXY = 186;
    let vals = [3, 4, 5, 5, 8];
    let outlier = false;
    let done = !!ctx.rec.badges.draw;

    const svg = s('svg', { viewBox: '0 0 400 262', class: 'ct-dots', role: 'img', 'aria-label': '용돈 자료의 점 그림과 평균, 중앙값 표시' });
    const back = s('g');
    const axis = s('g');
    const front = s('g');
    svg.append(back, axis, front);
    let balls = [];
    const outBall = s('circle', { r: 15, cx: OUTX, cy: BASE, class: 'ct-ball ct-out' });

    const mission = h('div', { class: 'mission' });
    const sorted = h('div', { class: 'ct-sorted' });
    const readout = h('div', { class: 'readout' });
    const addBtn = h('button', { class: 'btn ghost', type: 'button' }, '+ 공 추가');
    const subBtn = h('button', { class: 'btn ghost', type: 'button' }, '− 공 빼기');
    const outBtn = h('button', { class: 'btn primary', type: 'button' }, '극단값 30만 원 넣기');

    function makeBalls() {
      balls.forEach((b) => b.remove());
      balls = vals.map((_, i) => {
        const b = s('circle', { r: 15, class: 'handle ct-ball' });
        M.draggable(b, svg, {
          onMove: (p) => {
            const v = M.clamp(Math.round((p.x - 24) / 32), 0, 10);
            if (v !== vals[i]) {
              vals[i] = v;
              draw();
            }
          },
        });
        return b;
      });
      front.append(...balls);
      addBtn.disabled = vals.length >= 8;
      subBtn.disabled = vals.length <= 3;
    }

    function marker(x, y, cls, label) {
      const cx = Math.min(x, 366);
      const right = cx < 250;
      return [
        s('polygon', { points: `${cx},${y} ${cx - 8},${y + 12} ${cx + 8},${y + 12}`, class: 'ct-mark ' + cls }),
        s('text', { x: right ? cx + 12 : cx - 12, y: y + 12, 'text-anchor': right ? 'start' : 'end', class: 'ct-mlbl ' + cls }, label + (x > 366 ? ' →' : '')),
      ];
    }

    function draw() {
      const data = outlier ? [...vals, 30] : vals;
      const st = stats(data);
      const base = stats(vals);
      // 축
      put(axis,
        s('line', { x1: X(0) - 14, x2: outlier ? 396 : X(10) + 14, y1: AXY, y2: AXY, class: 'ct-axis' }),
        ...Array.from({ length: 11 }, (_, v) => [
          s('line', { x1: X(v), x2: X(v), y1: AXY - 4, y2: AXY + 4, class: 'ct-axis' }),
          s('text', { x: X(v), y: AXY + 18, 'text-anchor': 'middle', class: 'ct-num' }, v),
        ]),
        outlier
          ? [
              s('line', { x1: 356, x2: 362, y1: AXY + 7, y2: AXY - 7, class: 'ct-break' }),
              s('line', { x1: 362, x2: 368, y1: AXY + 7, y2: AXY - 7, class: 'ct-break' }),
              s('line', { x1: OUTX, x2: OUTX, y1: AXY - 4, y2: AXY + 4, class: 'ct-axis' }),
              s('text', { x: OUTX, y: AXY + 18, 'text-anchor': 'middle', class: 'ct-num' }, 30),
            ]
          : ''
      );
      // 점 쌓기
      const level = {};
      vals.forEach((v, i) => {
        const k = (level[v] = (level[v] || 0) + 1) - 1;
        M.attr(balls[i], { cx: X(v), cy: BASE - k * 30 });
        balls[i].classList.toggle('ct-mode', st.modes.includes(v));
      });
      if (outlier) front.append(outBall);
      else outBall.remove();
      // 최빈값 상자, 평균·중앙값 안내선
      const mx = st.mean > 10 ? 366 : X(st.mean);
      put(back,
        ...st.modes
          .filter((v) => v <= 10)
          .map((v) => {
            const c = st.cnt[v];
            const top = BASE - (c - 1) * 30 - 19;
            return [
              s('rect', { x: X(v) - 19, y: top, width: 38, height: BASE + 19 - top, rx: 12, class: 'ct-modebox' }),
              s('text', { x: X(v), y: top - 6, 'text-anchor': 'middle', class: 'ct-mlbl mode' }, '최빈값'),
            ];
          }),
        s('line', { x1: mx, x2: mx, y1: 14, y2: AXY, class: 'ct-guide mean' }),
        s('line', { x1: X(st.median), x2: X(st.median), y1: 14, y2: AXY, class: 'ct-guide med' }),
        marker(st.mean > 10 ? 400 : X(st.mean), AXY + 26, 'mean', `평균 ${M.fmt(st.mean)}`),
        marker(X(st.median), AXY + 50, 'med', `중앙값 ${M.fmt(st.median)}`)
      );

      // 크기순 줄 세우기
      const n = st.n;
      const mids = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2];
      sorted.replaceChildren(
        h('span', { class: 'lbl' }, `크기순으로 줄 세우기 (${n}개)`),
        ...st.a.map((v, i) => h('span', { class: 'ct-chip' + (mids.includes(i) ? ' mid' : '') + (v === 30 && outlier ? ' out' : '') }, v))
      );

      const medTxt =
        n % 2
          ? `${n}개(홀수) → 가운데 ${(n + 1) / 2}번째 값 = <b class="b">${M.fmt(st.median)}</b>`
          : `${n}개(짝수) → ${n / 2}번째와 ${n / 2 + 1}번째의 평균 = (${st.a[n / 2 - 1]} + ${st.a[n / 2]}) ÷ 2 = <b class="b">${M.fmt(st.median)}</b>`;
      const modeTxt = st.modes.length ? `<b class="c">${st.modes.join(', ')}</b> (${st.max}번)` : '<b class="c">없음</b> (모든 값의 개수가 같아)';
      let html = `<b class="a">평균</b> = ${st.sum} ÷ ${n} = <b class="a">${M.fmt(st.mean)}</b><br><b class="b">중앙값</b>: ${medTxt}<br><b class="c">최빈값</b>: ${modeTxt}`;
      if (outlier)
        html += `<br><br>30 하나 넣었더니 평균은 ${M.fmt(base.mean)} → <b class="a">${M.fmt(st.mean)}</b> (${M.fmt(st.mean - base.mean)}만큼 이동), 중앙값은 ${M.fmt(base.median)} → <b class="b">${M.fmt(st.median)}</b> (${M.fmt(st.median - base.median)}만큼)!`;
      readout.innerHTML = html;
      M.keepMath(readout);

      if (!done && near(st.mean, 5) && near(st.median, 4)) {
        done = true;
        ctx.award('draw');
      }
      drawMission();
    }
    function drawMission() {
      mission.innerHTML = done
        ? '<b>미션 완료!</b> 평균 5, 중앙값 4. 평균과 중앙값이 다르면 자료가 한쪽으로 치우쳐 있다는 신호야. 극단값 버튼도 눌러 봐.'
        : '<b>미션</b> 공을 끌거나 더하고 빼서 <b>평균은 5, 중앙값은 4</b>인 용돈 자료를 만들어 봐.';
    }

    addBtn.addEventListener('click', () => {
      vals.push(5);
      makeBalls();
      draw();
    });
    subBtn.addEventListener('click', () => {
      vals.pop();
      makeBalls();
      draw();
    });
    outBtn.addEventListener('click', () => {
      outlier = !outlier;
      outBtn.textContent = outlier ? '극단값 빼기' : '극단값 30만 원 넣기';
      draw();
    });

    el.append(
      h('p', { class: 'lead' }, '공 하나가 친구 한 명의 한 달 용돈(만 원)이야. 공을 끌어 옮기면서 평균(파랑), 중앙값(주황), 최빈값(초록)이 어떻게 움직이는지 봐.'),
      h(
        'div',
        { class: 'split' },
        h('figure', { class: 'fig' }, svg),
        h('div', { class: 'controls' }, mission, h('div', { class: 'ct-btns' }, addBtn, subBtn, outBtn), sorted, readout)
      )
    );
    makeBalls();
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula ct-f',
      html: '<span data-sym="mean">평균</span> = <span class="frac"><span class="num" data-sym="sum">변량의 총합</span><span class="den" data-sym="n">변량의 개수</span></span>',
    });
    // 그림: 자료 2, 3, 3, 4, 8
    const data = [2, 3, 3, 4, 8];
    const U = 16,
      x0 = 40;
    const tape = [];
    let acc = 0;
    data.forEach((v, i) => {
      tape.push(
        s('rect', { x: x0 + acc * U, y: 30, width: v * U, height: 30, class: 'ct-tape ' + (i % 2 ? 'a2' : 'a1') }),
        s('text', { x: x0 + (acc + v / 2) * U, y: 51, class: 'ct-tlbl' }, v)
      );
      acc += v;
    });
    const eq = [];
    for (let i = 0; i < 5; i++)
      eq.push(
        s('rect', { x: x0 + i * 4 * U, y: 96, width: 4 * U, height: 30, class: 'ct-tape eq' }),
        s('text', { x: x0 + (i * 4 + 2) * U, y: 117, class: 'ct-tlbl' }, 4)
      );
    const DX = (v) => 40 + v * 32;
    const dots = [];
    const lv = {};
    data.forEach((v) => {
      const k = (lv[v] = (lv[v] || 0) + 1) - 1;
      dots.push(s('circle', { cx: DX(v), cy: 196 - k * 22, r: 10, class: 'ct-ball' }));
    });
    const fig = s(
      'svg',
      { viewBox: '0 0 400 262', class: 'linkfig', role: 'img', 'aria-label': '자료 2, 3, 3, 4, 8의 합을 똑같이 나눈 그림' },
      s('text', { x: x0, y: 20, class: 'ct-cap' }, '자료 2, 3, 3, 4, 8을 이어 붙이면'),
      s('g', { 'data-sym': 'sum' }, tape, s('text', { x: x0 + 20 * U + 6, y: 51, class: 'ct-mlbl mode' }, '20')),
      s('text', { x: x0, y: 86, class: 'ct-cap' }, '똑같이 5조각으로 나누면'),
      s('g', { 'data-sym': 'mean' }, eq),
      s('g', { 'data-sym': 'n' }, Array.from({ length: 5 }, (_, i) => s('text', { x: x0 + (i * 4 + 2) * U, y: 142, 'text-anchor': 'middle', class: 'ct-mlbl med' }, `${i + 1}`))),
      s('g', { 'data-sym': 'n' }, dots),
      s('line', { x1: 26, x2: 374, y1: 210, y2: 210, class: 'ct-axis' }),
      Array.from({ length: 11 }, (_, v) => s('text', { x: DX(v), y: 228, 'text-anchor': 'middle', class: 'ct-num' }, v)),
      s('g', { 'data-sym': 'mean' }, s('line', { x1: DX(4), x2: DX(4), y1: 150, y2: 210, class: 'ct-guide mean' }), s('polygon', { points: `${DX(4)},236 ${DX(4) - 8},248 ${DX(4) + 8},248`, class: 'ct-mark mean' }), s('text', { x: DX(4) + 12, y: 248, class: 'ct-mlbl mean' }, '평균 4 = 균형점'))
    );
    const note = h('p', { class: 'sym-note' });
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        sum: '<b class="c">변량의 총합</b>: 자료의 값(변량)을 모두 더한 것. 2 + 3 + 3 + 4 + 8 = <b>20</b>. 막대를 한 줄로 이어 붙인 길이야.',
        n: '<b class="b">변량의 개수</b>: 자료가 몇 개인지. 여기선 <b>5</b>개. 그래서 5조각으로 나눠.',
        mean: '<b class="a">평균</b>: 총합을 똑같이 나눠 가졌을 때 한 사람 몫. 20 ÷ 5 = <b>4</b>. 시소에서 균형이 맞는 점이기도 해.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const reveal = '사실 그 모둠 용돈은 3, 3, 4, 5, 35(만 원)였어. 평균은 50 ÷ 5 = 10이지만 중앙값은 4. 서현이(5만 원)는 오히려 위에서 두 번째야!';
    const cb = guess == null ? '' : guess === 1 ? '궁금증 단계에서 “꼭 그렇지는 않다”를 골랐지? 정답! ' + reveal : '궁금증 단계의 답은 “꼭 그렇지는 않다”. ' + reveal;

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '중앙값과 최빈값'),
      h(
        'div',
        { class: 'ct-rules' },
        h('div', { class: 'ct-rule' }, h('span', { class: 't' }, '중앙값: 크기순으로 줄 세웠을 때 가운데 값'), h('div', { class: 'formula', html: '개수 <i>n</i>이 홀수 → <span class="frac"><span class="num"><i>n</i> + 1</span><span class="den">2</span></span>번째 값' })),
        h('div', { class: 'ct-rule' }, h('span', { class: 't' }, '가운데가 두 개면 둘의 평균'), h('div', { class: 'formula', html: '<i>n</i>이 짝수 → <span class="frac"><span class="num"><i>n</i></span><span class="den">2</span></span>번째와 (<span class="frac"><span class="num"><i>n</i></span><span class="den">2</span></span> + 1)번째의 평균' })),
        h('div', { class: 'ct-rule' }, h('span', { class: 't' }, '최빈값: 가장 많이 나온 값'), h('div', { class: 'formula', html: '1, 2, <b class="c">2</b>, <b class="c">2</b>, 5 → 최빈값 2' }))
      ),
      h('h3', null, '언제 무엇을 쓸까?'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<b class="a">평균</b>: 모든 값을 다 반영해. 값들이 고르게 퍼져 있을 때 좋아. (반 평균 점수)' }),
        h('li', { html: '<b class="b">중앙값</b>: 엄청 크거나 작은 값(극단값)이 있을 때. 보기 단계에서 30을 넣어도 거의 안 움직였지? (용돈, 집값, 연봉)' }),
        h('li', { html: '<b class="c">최빈값</b>: 가장 인기 있는 것을 고를 때. 숫자가 아닌 자료에도 쓸 수 있어. (가장 많이 팔린 신발 치수, 좋아하는 색)' })
      ),
      cb ? h('p', { class: 'callback' }, cb) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 평균에서 얼마나 흩어져 있는지 재는 분산과 표준편차(Lv6-9)')
    );
    pick(null);
    note.textContent = '공식의 말을 눌러 봐. 그림에서 어디인지 빛날 거야.';
  }

  M.concepts['L6-08'] = {
    prereq: ['L3-10'],
    steps: {
      hook: { goal: '“평균”이 늘 보통을 말해 줄까? 짐작부터 해 봐.', render: hook },
      concrete: { goal: '시소 받침대를 직접 옮겨서, 평균이 왜 “균형점”인지 몸으로 느껴 봐.', render: concrete },
      pictorial: { goal: '평균·중앙값·최빈값이 한꺼번에 움직이는 걸 보고, 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 식으로! 식의 말 하나하나가 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “평균만 알면 되지, 중앙값이랑 최빈값은 왜 배워?”라고 물어. 평균이 무엇인지, 그리고 왜 다른 대푯값도 필요한지 예를 들어 설명해 줘.',
      starter: '평균은 시소의 균형점 같은 거야. 그런데…',
      keyIdeas: [
        '평균은 변량의 총합을 개수로 나눈 값으로, 자료가 균형을 이루는 점이다',
        '중앙값은 크기순으로 늘어놓았을 때 가운데 값이라 극단값에 덜 흔들린다',
        '자료에 따라 알맞은 대푯값을 골라야 한다 (극단값이 있으면 중앙값, 가장 많이 팔린 치수처럼 인기를 볼 땐 최빈값)',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '자료 4, 7, 5, 8, 6의 평균은?', answer: 6, hint: '모두 더한 다음 개수로 나눠.', why: '(4 + 7 + 5 + 8 + 6) ÷ 5 = 30 ÷ 5 = 6' },
      { id: 'p2', badge: 'calc', type: 'num', q: '자료 3, 9, 4, 7, 1의 중앙값은?', answer: 4, hint: '먼저 크기순으로 줄 세워.', why: '1, 3, 4, 7, 9 → 5개니까 3번째 값 4' },
      { id: 'p3', badge: 'calc', type: 'num', q: '자료 8, 2, 6, 3, 9, 5의 중앙값은?', answer: 5.5, hint: '6개(짝수)면 가운데 두 값의 평균.', why: '2, 3, 5, 6, 8, 9 → 3번째 5와 4번째 6의 평균 = 5.5' },
      { id: 'p4', badge: 'calc', type: 'num', q: '자료 4, 5, 5, 6, 7, 7, 7, 9의 최빈값은?', answer: 7, hint: '가장 많이 나온 값.', why: '7이 3번으로 가장 많아' },
      { id: 'p5', badge: 'apply', type: 'num', q: '서현이의 네 과목 점수가 76, 82, 74, 80점이야. 다섯 과목 평균이 80점이 되려면 마지막 과목은 몇 점을 받아야 할까?', answer: 88, unit: '점', hint: '평균 80점 × 5과목 = 총합이 얼마여야 해?', why: '총합이 80 × 5 = 400이어야 해. 지금 합은 312 → 400 − 312 = 88' },
      { id: 'p6', badge: 'apply', type: 'choice', q: '신발 가게 사장님이 다음 달에 어떤 치수를 가장 많이 들여놓을지 정하려고 해. 지난달 판매 기록에서 어떤 대푯값을 보면 좋을까?', options: ['평균', '중앙값', '최빈값'], answer: 2, hint: '가장 “많이 팔린” 치수가 궁금한 거야.', why: '가장 많이 팔린 치수 = 최빈값. 평균 치수(예: 243.7)는 실제로 없는 치수일 수도 있어' },
      { id: 'p7', badge: 'apply', type: 'choice', q: '어느 작은 회사 5명의 연봉(만 원)이 2800, 3000, 3200, 3400, 30000이야. 이 회사 연봉을 가장 잘 나타내는 대푯값과 그 값은?', options: ['평균, 8480만 원', '중앙값, 3200만 원', '최빈값, 3000만 원', '평균, 3200만 원'], answer: 1, hint: '30000은 극단값이야.', why: '평균은 42400 ÷ 5 = 8480으로 극단값에 끌려가. 가운데 값인 중앙값 3200만 원이 더 알맞아' },
    ],
  };
})();
