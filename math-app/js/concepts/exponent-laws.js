/* Lv5-1 지수법칙 aᵐ·aⁿ = aᵐ⁺ⁿ, (aᵐ)ⁿ = aᵐⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ */
(function () {
  const { h, s } = M;

  const CSS = `
.ex-blk { stroke-width: 2; }
.ex-blk.a { fill: var(--fill-a); stroke: var(--A); }
.ex-blk.b { fill: var(--fill-b); stroke: var(--B); }
.ex-blk.c { fill: var(--fill-c); stroke: var(--C); }
.ex-blk.gone { fill: var(--paper); stroke: var(--line); stroke-dasharray: 4 3; }
.ex-bt { font: 600 18px var(--font-math); text-anchor: middle; fill: var(--ink); pointer-events: none; }
.ex-bt.gone { fill: var(--muted); opacity: .5; }
.ex-x { stroke: var(--no); stroke-width: 3; stroke-linecap: round; pointer-events: none; }
.ex-tap { cursor: pointer; }
.ex-bar { stroke: var(--ink); stroke-width: 2; }
.ex-frac { stroke: var(--ink); stroke-width: 3; }
.ex-lbl { font: italic 600 20px var(--font-math); text-anchor: middle; }
.ex-lbl.a { fill: var(--A); } .ex-lbl.b { fill: var(--B); } .ex-lbl.c { fill: var(--C); } .ex-lbl.k { fill: var(--ink); }
.ex-cap { font-size: 13px; fill: var(--muted); }
.ex-bag { fill: none; stroke: var(--A); stroke-width: 2; stroke-dasharray: 5 4; }
.ex-bracket { fill: none; stroke: var(--C); stroke-width: 2.5; }
.ex-zone { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 1.5; stroke-dasharray: 5 5; }
.ex-step { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.ex-step .lab { min-width: 5.2em; font-size: 15px; }
.ex-step .btn { min-width: 46px; padding: 0 12px; }
.ex-step output { font: 600 20px var(--font-math); min-width: 1.5em; text-align: center; }
.ex-paper { fill: var(--card); stroke: var(--ink); stroke-width: 2; }
.ex-fold { stroke: var(--muted); stroke-width: 1.5; stroke-dasharray: 4 4; }
.ex-cell { fill: var(--sun); opacity: .8; }
.formula [data-sym="m"] { color: var(--A); }
.formula [data-sym="n"] { color: var(--B); }
.formula [data-sym="sum"] { color: var(--C); }
.formula [data-sym="base"] { color: var(--ink); }
.ex-q[hidden] { display: none; }
`;
  if (!document.getElementById('ex-style')) document.head.append(h('style', { id: 'ex-style', text: CSS }));

  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = (n) => String(n).split('').map((d) => SUP[d]).join('');
  const pw = (b, e) => `${b}<sup>${e}</sup>`;
  const ga = (b) => (b === '3' ? '이' : '가');
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  /** SVG 위 '밑^지수' 라벨 */
  const sLbl = (x, y, base, exp, cls) =>
    s('text', { x, y, class: 'ex-lbl ' + cls }, base, s('tspan', { dy: -9, 'font-size': '14px' }, String(exp)));
  const stepper = (label, min, max, val, onChange) => {
    const out = h('output', null, val);
    let v = val;
    const set = (nv) => {
      v = M.clamp(nv, min, max);
      out.textContent = v;
      onChange(v);
    };
    const wrap = h(
      'div',
      { class: 'ex-step' },
      h('span', { class: 'lab', html: label }),
      h('button', { class: 'btn', type: 'button', 'aria-label': '하나 빼기', onclick: () => set(v - 1) }, '−'),
      out,
      h('button', { class: 'btn', type: 'button', 'aria-label': '하나 더하기', onclick: () => set(v + 1) }, '+')
    );
    return wrap;
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    // 종이를 반씩 접을 때마다 칸이 두 배
    const g = s('g');
    const folds = [0, 1, 2, 3];
    folds.forEach((k, i) => {
      const x0 = 8 + i * 88,
        w = 76,
        hh = 96;
      const cols = 2 ** Math.ceil(k / 2),
        rows = 2 ** Math.floor(k / 2);
      g.append(s('rect', { x: x0, y: 30, width: w, height: hh, rx: 4, class: 'ex-paper' }));
      for (let c = 1; c < cols; c++) g.append(s('line', { x1: x0 + (w * c) / cols, x2: x0 + (w * c) / cols, y1: 30, y2: 30 + hh, class: 'ex-fold' }));
      for (let r = 1; r < rows; r++) g.append(s('line', { x1: x0, x2: x0 + w, y1: 30 + (hh * r) / rows, y2: 30 + (hh * r) / rows, class: 'ex-fold' }));
      g.append(s('text', { x: x0 + w / 2, y: 18, 'text-anchor': 'middle', class: 'ex-cap' }, k ? `${k}번 접기` : '펼친 종이'));
      g.append(s('text', { x: x0 + w / 2, y: 152, 'text-anchor': 'middle', class: 'ex-lbl k' }, `${2 ** k}겹`));
    });
    el.append(
      h('p', { class: 'lead' }, '종이를 반으로 접으면 2겹, 또 접으면 4겹, 또 접으면 8겹. 접을 때마다 겹 수가 두 배가 돼.'),
      h('figure', { class: 'fig' }, s('svg', { viewBox: '0 0 360 166', class: 'illus', role: 'img', 'aria-label': '종이를 접을 때마다 겹 수가 1, 2, 4, 8로 늘어나는 그림' }, g)),
      h('p', null, '서현이가 종이를 3번 접어서 감자 간식 봉투에 넣었다가, 꺼내서 그대로 4번 더 접었어. 이제 몇 겹일까? 하나하나 세지 않고 알 방법이 있을까?')
    );
    M.predict(el, ctx, 'guess', '3번 접고, 이어서 4번 더 접으면 몇 겹?', ['2³ + 2⁴ = 24겹', '2⁷ = 128겹', '2¹² = 4096겹', '3 × 4 = 12겹']);
  }

  /* ② 만지기: 곱셈 블록 합치기 + 나눗셈 짝 지우기 */
  function concrete(el, ctx) {
    const B = 32,
      G = 6,
      X0 = 14;
    let m = 3,
      n = 2,
      base = '2',
      t = 0;
    const svg = s('svg', { viewBox: '0 0 370 214', role: 'img', 'aria-label': '파란 블록 묶음과 주황 블록 묶음' });
    const zone = s('rect', { class: 'ex-zone', rx: 8 });
    const gA = s('g'),
      gB = s('g'),
      gTop = s('g');
    const handle = s('circle', { r: 18, class: 'handle b' });
    svg.append(zone, gA, gB, gTop, handle);
    const readout = h('div', { class: 'readout' });
    let merged = false;

    const blk = (x, y, cls) => [s('rect', { x, y, width: B, height: B, rx: 6, class: 'ex-blk ' + cls }), s('text', { x: x + B / 2, y: y + B / 2 + 6, class: 'ex-bt' }, base)];
    const startB = () => ({ x: X0 + 16, y: 136 });
    const targetB = () => ({ x: X0 + m * (B + G), y: 70 });

    function draw() {
      const st = startB(),
        tg = targetB();
      const bx = st.x + (tg.x - st.x) * t,
        by = st.y + (tg.y - st.y) * t;
      put(gA, Array.from({ length: m }, (_, i) => blk(X0 + i * (B + G), 70, 'a')));
      put(gB, Array.from({ length: n }, (_, i) => blk(bx + i * (B + G), by, 'b')));
      M.attr(zone, { x: tg.x - 4, y: 66, width: n * (B + G) + 2, height: B + 8, opacity: t > 0.98 ? 0 : 1 });
      M.attr(handle, { cx: bx + B / 2, cy: by + B + 24 });
      const full = t > 0.98;
      const total = m + n;
      const lbls = [];
      if (!full) {
        lbls.push(sLbl(X0 + (m * (B + G) - G) / 2, 56, base, m, 'a'));
        lbls.push(sLbl(bx + n * (B + G) + 18, by + B / 2 + 8, base, n, 'b'));
        lbls.push(s('text', { x: tg.x + (n * (B + G)) / 2, y: 60, 'text-anchor': 'middle', class: 'ex-cap' }, '여기로 끌어 와'));
      } else {
        const w = total * (B + G) - G;
        lbls.push(s('path', { d: `M${X0} 60 v-10 h${w} v10`, class: 'ex-bracket' }));
        lbls.push(sLbl(X0 + w / 2, 38, base, total, 'c'));
        lbls.push(s('text', { x: X0 + w / 2, y: 196, 'text-anchor': 'middle', class: 'ex-cap' }, `${base}${ga(base)} 모두 ${total}개 곱해져 있어`));
      }
      put(gTop, lbls);
      const val = base === 'a' ? '' : ` = ${Number(base) ** total}`;
      const rowA = Array(m).fill(base).join('×'),
        rowB = Array(n).fill(base).join('×');
      readout.innerHTML = full
        ? `<span class="eqline"><b class="a">${pw(base, m)}</b> · <b class="b">${pw(base, n)}</b> = ${base}${ga(base)} ${total}개 = <b class="c">${pw(base, total)}</b>${val}</span><span class="muted small">지수끼리 <b>더해졌어</b>: ${m} + ${n} = ${total}</span>`
        : `<span class="eqline"><b class="a">${pw(base, m)}</b> · <b class="b">${pw(base, n)}</b> = <b class="a">(${rowA})</b> × <b class="b">(${rowB})</b></span><span class="muted small">주황 손잡이를 끌어 파란 줄 옆에 붙여 봐.</span>`;
      requestAnimationFrame(() => M.fitFormulas(readout));
    }
    readout.style.display = 'grid';
    readout.style.gap = '4px';

    let anim = 0;
    M.draggable(handle, svg, {
      onMove: (p) => {
        anim++;
        const st = startB(),
          tg = targetB();
        const dx = tg.x - st.x,
          dy = tg.y - st.y;
        t = M.clamp(((p.x - B / 2 - st.x) * dx + (p.y - B - 24 - st.y) * dy) / (dx * dx + dy * dy), 0, 1);
        draw();
      },
      onEnd: async () => {
        const from = t,
          to = t > 0.6 ? 1 : 0,
          my = ++anim;
        await M.tween(300, (k) => {
          if (my !== anim) return;
          t = from + (to - from) * k;
          draw();
        });
        if (my !== anim) return;
        if (to === 1 && !merged) {
          merged = true;
          q.hidden = false;
        }
      },
    });

    const reset = () => {
      t = 0;
      draw();
    };
    const sm = stepper('파란 개수 <i class="a">m</i>', 1, 5, m, (v) => ((m = v), reset()));
    const sn = stepper('주황 개수 <i class="b">n</i>', 1, 4, n, (v) => ((n = v), reset()));
    const baseRow = h(
      'div',
      { class: 'options' },
      ['2', '3', 'a'].map((b) =>
        h(
          'button',
          {
            class: 'opt' + (b === base ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              base = b;
              baseRow.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
              e.currentTarget.classList.add('picked');
              draw();
            },
          },
          `밑 ${b}`
        )
      )
    );

    const ans = h('p', { class: 'feedback' });
    const q = h(
      'div',
      { class: 'checkpoint ex-q', hidden: true },
      h('p', { html: '<strong>생각해 보기</strong> 2<sup>4</sup> · 2<sup>3</sup>은 2를 몇 번 곱한 걸까?' }),
      h(
        'div',
        { class: 'options' },
        ['7번', '12번', '1번'].map((o, i) =>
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
                    ? '맞아! 2 네 개 줄 옆에 2 세 개를 붙이면 2가 7개. 그래서 2<sup>4</sup> · 2<sup>3</sup> = 2<sup>7</sup>. 곱하기인데 지수는 <b>더해져</b>.'
                    : '블록으로 세어 봐. 2가 4개인 줄 옆에 2가 3개인 줄을 붙이면 모두 몇 개야?';
                M.keepMath(ans);
              },
            },
            o
          )
        )
      ),
      ans
    );

    /* 나눗셈: 위아래 짝 지우기 */
    const DIV = [
      [5, 2],
      [6, 3],
      [4, 1],
      [7, 4],
    ];
    let di = 0,
      top = [],
      bot = [];
    const dsvg = s('svg', { viewBox: '0 0 370 170', role: 'img', 'aria-label': '분수 모양으로 놓인 블록. 위 블록을 누르면 아래 블록과 짝지어 지워진다' });
    const dout = h('div', { class: 'readout' });
    const D = 36;
    function ddraw() {
      const [p, r] = DIV[di];
      const left = (k) => (370 - (k * (D + 6) - 6)) / 2;
      const kids = [s('line', { x1: 20, x2: 350, y1: 82, y2: 82, class: 'ex-frac' })];
      top.forEach((gone, i) => {
        const x = left(p) + i * (D + 6),
          y = 30;
        const r0 = s('rect', { x, y, width: D, height: D, rx: 6, class: 'ex-blk ' + (gone ? 'gone' : 'a') + ' ex-tap' });
        r0.addEventListener('click', () => tap(i));
        kids.push(r0, s('text', { x: x + D / 2, y: y + D / 2 + 6, class: 'ex-bt' + (gone ? ' gone' : '') }, '2'));
        if (gone) kids.push(s('line', { x1: x + 6, y1: y + D - 6, x2: x + D - 6, y2: y + 6, class: 'ex-x' }));
      });
      bot.forEach((gone, i) => {
        const x = left(r) + i * (D + 6),
          y = 96;
        kids.push(s('rect', { x, y, width: D, height: D, rx: 6, class: 'ex-blk ' + (gone ? 'gone' : 'b') }), s('text', { x: x + D / 2, y: y + D / 2 + 6, class: 'ex-bt' + (gone ? ' gone' : '') }, '2'));
        if (gone) kids.push(s('line', { x1: x + 6, y1: y + D - 6, x2: x + D - 6, y2: y + 6, class: 'ex-x' }));
      });
      const left2 = top.filter((g) => !g).length,
        botLeft = bot.filter((g) => !g).length;
      kids.push(s('text', { x: 185, y: 160, 'text-anchor': 'middle', class: 'ex-cap' }, '위 블록을 눌러 아래 블록과 짝지어 지워 봐 (2 ÷ 2 = 1)'));
      put(dsvg, kids);
      dout.innerHTML = botLeft
        ? `<span class="eqline"><b class="a">${pw(2, p)}</b> ÷ <b class="b">${pw(2, r)}</b> : 짝 지은 것 ${r - botLeft}쌍, 아래에 ${botLeft}개 남음</span>`
        : `<span class="eqline"><b class="a">${pw(2, p)}</b> ÷ <b class="b">${pw(2, r)}</b> = 남은 2 ${left2}개 = <b class="c">${pw(2, left2)}</b></span><span class="muted small">지수끼리 <b>빼졌어</b>: ${p} − ${r} = ${p - r}</span>`;
      requestAnimationFrame(() => M.fitFormulas(dout));
    }
    dout.style.display = 'grid';
    dout.style.gap = '4px';
    function tap(i) {
      if (top[i]) return;
      const j = bot.indexOf(false);
      if (j < 0) {
        M.toast('아래에 짝이 없어서 더는 못 지워!', 'oops');
        return;
      }
      top[i] = true;
      bot[j] = true;
      ddraw();
    }
    function dset() {
      const [p, r] = DIV[di];
      top = Array(p).fill(false);
      bot = Array(r).fill(false);
      ddraw();
    }
    const nextDiv = h('button', { class: 'btn', type: 'button', onclick: () => ((di = (di + 1) % DIV.length), dset()) }, '다른 나눗셈');

    el.append(
      h('p', { class: 'lead' }, '거듭제곱은 “같은 수를 몇 번 곱했나”를 세는 거야. 블록 하나 = 곱해진 수 하나. 손으로 붙이고 지워 보자.'),
      h('h3', null, '곱하기 = 두 줄을 붙이기'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, sm, sn, baseRow, readout)),
      q,
      h('h3', null, '나누기 = 위아래 짝지어 지우기'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, dsvg), h('div', { class: 'controls' }, dout, nextDiv))
    );
    draw();
    dset();
  }

  /* ③ 보기: (aᵐ)ⁿ = 묶음을 여러 줄 */
  function pictorial(el, ctx) {
    let m = 2,
      n = 3;
    const found = new Set();
    let missionDone = !!ctx.rec.badges.draw;
    const B = 26,
      G = 4;
    const svg = s('svg', { viewBox: '0 0 330 236', role: 'img', 'aria-label': 'm개 블록이 든 봉투가 n줄 있는 그림' });
    const eq = h('div', { class: 'formula live' });
    const meter = h('div', { class: 'meter' });
    const mission = h('div', { class: 'mission' });

    function draw() {
      const kids = [];
      for (let r = 0; r < n; r++) {
        const y = 12 + r * 52;
        kids.push(s('rect', { x: 8, y: y - 4, width: m * (B + G) + 4, height: B + 8, rx: 10, class: 'ex-bag' }));
        for (let i = 0; i < m; i++) {
          const x = 12 + i * (B + G);
          kids.push(s('rect', { x, y, width: B, height: B, rx: 5, class: 'ex-blk a' }), s('text', { x: x + B / 2, y: y + B / 2 + 6, class: 'ex-bt', 'font-size': '16px' }, '2'));
        }
        kids.push(sLbl(m * (B + G) + 36, y + 21, '2', m, 'a'));
      }
      kids.push(s('text', { x: 12, y: 12 + n * 52 + 12, class: 'ex-cap', style: 'fill:var(--B);font-size:15px;font-weight:600' }, `봉투 ${n}줄 → 2를 ${m}×${n} = ${m * n}번 곱함`));
      put(svg, kids);
      const total = m * n;
      const rep = Array(n).fill(pw(2, m)).join(' × ');
      eq.innerHTML = `(2<sup class="a">${m}</sup>)<sup class="b">${n}</sup> = ${rep} = 2<sup class="c">${m}×${n}</sup> = 2<sup class="c">${total}</sup>`;
      const wrong = m + n;
      const max = Math.max(total, wrong, 1);
      meter.replaceChildren(
        h('div', { class: 'bar-row' }, h('span', { html: '실제 개수' }), h('div', { class: 'bar' }, h('i', { class: 'seg c', style: { width: (total / max) * 100 + '%' } })), h('output', null, total)),
        h('div', { class: 'bar-row' }, h('span', { html: '더하면?' }), h('div', { class: 'bar' }, h('i', { class: 'seg b', style: { width: (wrong / max) * 100 + '%', opacity: 0.5 } })), h('output', null, wrong)),
        h('p', { class: 'muted small', html: `블록은 ${m}개씩 ${n}줄 = <b>${total}개</b>. 지수를 더한 ${m} + ${n} = ${wrong}${total === wrong ? '과 우연히 같네! (2×2만 그래)' : '과는 달라. 줄을 세는 건 <b>곱하기</b>야.'}` })
      );
      if (total === 12) {
        found.add(`${m},${n}`);
      }
      if (!missionDone && found.size >= 2) {
        missionDone = true;
        ctx.award('draw');
      }
      drawMission();
      requestAnimationFrame(() => M.fitFormulas(el));
    }
    function drawMission() {
      const list = [...found].map((k) => k.split(',')).map(([a, b]) => `(2${sup(a)})${sup(b)}`).join(', ');
      mission.innerHTML = missionDone
        ? `<b>미션 완료!</b> 2<sup>12</sup>를 여러 묶음으로 만들었어: ${list || '(2³)⁴, (2⁴)³, (2⁶)²'}. 모양은 달라도 블록 수는 12개, 곱이 12이기만 하면 돼.`
        : `<b>미션</b> 블록이 딱 <b>12개</b>(= 2<sup>12</sup>)가 되는 묶음을 <b>서로 다른 두 가지</b> 방법으로 만들어 봐. ${found.size ? `찾은 것: ${list}` : ''}`;
    }
    const sm = M.slider({ id: 'ex-m', sym: 'm', label: '한 봉투', min: 1, max: 6, step: 1, value: m, color: '--A', onInput: (v) => ((m = v), draw()) });
    const sn = M.slider({ id: 'ex-n', sym: 'n', label: '봉투 수', min: 1, max: 4, step: 1, value: n, color: '--B', onInput: (v) => ((n = v), draw()) });

    el.append(
      h('p', { class: 'lead', html: '2<sup>m</sup>을 봉투 하나에 담고, 그 봉투를 n번 곱하면 (2<sup>m</sup>)<sup>n</sup>. 블록이 몇 개인지 세어 봐.' }),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, sm, sn, eq, meter))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html:
        '<i data-sym="base">a</i><sup data-sym="m"><i>m</i></sup> · <i data-sym="base">a</i><sup data-sym="n"><i>n</i></sup> = <i data-sym="base">a</i><sup data-sym="sum"><i>m</i>+<i>n</i></sup>',
    });
    const B = 34,
      G = 6;
    const fig = s('svg', { viewBox: '0 0 330 150', class: 'linkfig', role: 'img', 'aria-label': 'a 블록 3개와 2개를 붙여 5개' });
    const kids = [];
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * (B + G),
        y = 56;
      const grp = i < 3 ? 'm' : 'n';
      kids.push(s('rect', { x, y, width: B, height: B, rx: 6, class: 'ex-blk ' + (i < 3 ? 'a' : 'b'), 'data-sym': grp + ' base' }));
      kids.push(s('text', { x: x + B / 2, y: y + B / 2 + 7, class: 'ex-bt', 'font-style': 'italic', 'data-sym': 'base' }, 'a'));
    }
    kids.push(s('path', { d: `M8 108 v10 h${3 * (B + G) - G} v-10`, class: 'ex-bracket', style: 'stroke:var(--A)', 'data-sym': 'm' }));
    kids.push(s('text', { x: 8 + (3 * (B + G) - G) / 2, y: 140, class: 'ex-lbl a', 'data-sym': 'm' }, 'm개'));
    kids.push(s('path', { d: `M${8 + 3 * (B + G)} 108 v10 h${2 * (B + G) - G} v-10`, class: 'ex-bracket', style: 'stroke:var(--B)', 'data-sym': 'n' }));
    kids.push(s('text', { x: 8 + 3 * (B + G) + (2 * (B + G) - G) / 2, y: 140, class: 'ex-lbl b', 'data-sym': 'n' }, 'n개'));
    kids.push(s('path', { d: `M8 46 v-10 h${5 * (B + G) - G} v10`, class: 'ex-bracket', 'data-sym': 'sum' }));
    kids.push(s('text', { x: 8 + (5 * (B + G) - G) / 2, y: 24, class: 'ex-lbl c', 'data-sym': 'sum' }, 'm + n개'));
    put(fig, kids);
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 블록 그림에서 어디인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        base: '<b>a</b> (밑): 곱해지는 수. 블록에 적힌 수야. <b>밑이 같아야</b> 블록을 한 줄로 붙일 수 있어. 2³ · 3²는 합칠 수 없어!',
        m: '<b class="a">m</b>: 앞 묶음에 a가 몇 개 있는지.',
        n: '<b class="b">n</b>: 뒤 묶음에 a가 몇 개 있는지.',
        sum: '<b class="c">m + n</b>: 두 줄을 붙이면 개수가 <b>더해져</b>. 곱셈인데 지수는 덧셈이 되는 이유야.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “2⁷ = 128겹”을 골랐지? 정답! 3번 접어 2³겹, 4번 더 접으면 거기에 2⁴배 → 2³ · 2⁴ = 2³⁺⁴ = 2⁷ = 128겹.'
          : '궁금증 단계 답: 3번 접어 2³겹, 그걸 4번 더 접으면 2⁴배 → 2³ · 2⁴ = 2⁷ = 128겹. 접는 횟수(지수)는 더하고, 겹 수는 곱해져.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '밑이 같은 거듭제곱을 곱하면, 곱해진 ', h('b', null, '개수'), '를 세는 ', h('b', { class: 'c' }, '지수끼리 더한다'), '.'),
      h('h3', null, '같은 생각, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '거듭제곱의 거듭제곱: <span class="formula inline">(<i>a</i><sup><i>m</i></sup>)<sup><i>n</i></sup> = <i>a</i><sup><i>mn</i></sup></span> (m개씩 n줄 → 곱하기)' }),
        h('li', { html: '나눗셈: <span class="formula inline"><i>a</i><sup><i>m</i></sup> ÷ <i>a</i><sup><i>n</i></sup> = <i>a</i><sup><i>m</i>−<i>n</i></sup></span> (m &gt; n일 때, 짝지어 지운 만큼 빼기)' }),
        h('li', { html: '곱의 거듭제곱: <span class="formula inline">(<i>ab</i>)<sup><i>n</i></sup> = <i>a</i><sup><i>n</i></sup><i>b</i><sup><i>n</i></sup></span> (ab 블록 n개를 a끼리, b끼리 모으기)' }),
        h('li', { html: '조심! <span class="formula inline"><i>a</i><sup><i>m</i></sup> + <i>a</i><sup><i>n</i></sup></span>은 블록을 붙이는 게 아니라서 이 법칙이 안 통해. 2³ + 2² = 12 ≠ 2⁵' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 제곱근 √a (Lv6), 그리고 m = n이면 aᵐ ÷ aᵐ = a⁰ = 1이 되는 지수의 확장 (Lv8)')
    );
    pick(null);
  }

  M.concepts['L5-01'] = {
    prereq: ['L4-01'],
    steps: {
      hook: { goal: '종이 접기에서 출발해. 하나씩 세지 않고 알아내는 방법이 있을까?', render: hook },
      concrete: { goal: '블록을 붙이고 지우면서, 지수가 왜 더해지고 빼지는지 손으로 확인해.', render: concrete },
      pictorial: { goal: '봉투를 여러 줄 쌓으면 지수가 곱해지는 걸 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 문자로! 기호 하나하나가 블록 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “2³ × 2⁴는 곱하기니까 지수도 곱해서 2¹² 아니야?”라고 해. 왜 2⁷인지, 그리고 (2³)⁴는 왜 2¹²인지 설명해 줘.',
      starter: '지수는 같은 수를 몇 번 곱했는지 세는 거라서…',
      keyIdeas: [
        '지수는 밑을 몇 번 곱했는지 세는 개수다',
        'aᵐ·aⁿ은 a가 m개인 줄 옆에 n개를 붙이는 것이라 개수가 더해져 m+n이 된다 (밑이 같을 때만)',
        '(aᵐ)ⁿ은 m개짜리 묶음이 n번이라 m×n개, aᵐ÷aⁿ은 위아래 짝지어 n개를 지워서 m−n개가 남는다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '2<sup>3</sup> × 2<sup>4</sup> = 2<sup>□</sup>일 때, □는?', answer: 7, hint: '2가 3개인 줄 옆에 2가 4개인 줄을 붙여 봐.', why: '2가 3 + 4 = 7개 → 2⁷' },
      { id: 'p2', badge: 'calc', type: 'num', q: '(3<sup>2</sup>)<sup>3</sup> = 3<sup>□</sup>일 때, □는?', answer: 6, hint: '3²짜리 봉투가 3개.', why: '3이 2개씩 3묶음 → 2 × 3 = 6 → 3⁶' },
      { id: 'p3', badge: 'calc', type: 'num', q: '<i>a</i><sup>8</sup> ÷ <i>a</i><sup>3</sup> = <i>a</i><sup>□</sup>일 때, □는?', answer: 5, hint: '위 8개, 아래 3개. 짝지어 지우면?', why: '3쌍을 지우고 위에 8 − 3 = 5개 남음 → a⁵' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '(<i>a</i><sup>2</sup>)<sup>3</sup> × <i>a</i>를 간단히 하면?', options: ['<i>a</i><sup>6</sup>', '<i>a</i><sup>9</sup>', '<i>a</i><sup>7</sup>', '<i>a</i><sup>5</sup>'], answer: 2, why: '(a²)³ = a⁶, 여기에 a = a¹을 곱하면 a⁶⁺¹ = a⁷' },
      { id: 'p5', badge: 'apply', type: 'num', q: '종이를 5번 접은 다음, 그대로 5번 더 접으면 몇 겹이 될까?', answer: 1024, unit: '겹', hint: '2⁵ · 2⁵ = 2의 몇 제곱?', why: '2⁵ · 2⁵ = 2¹⁰ = 1024겹' },
      { id: 'p6', badge: 'apply', type: 'num', q: '저장 용량에서 1 MB = 2<sup>10</sup> KB, 1 GB = 2<sup>10</sup> MB야. 1 GB는 2<sup>□</sup> KB일 때, □는?', answer: 20, hint: '2¹⁰ MB인데 1 MB가 또 2¹⁰ KB.', why: '2¹⁰ × 2¹⁰ = 2²⁰ KB' },
      { id: 'p7', badge: 'apply', type: 'num', q: '감자 사진 한 장이 2<sup>20</sup> 바이트, 휴대폰 사진 폴더 용량이 2<sup>30</sup> 바이트야. 사진을 몇 장 넣을 수 있을까?', answer: 1024, unit: '장', hint: '2³⁰ ÷ 2²⁰ = 2의 몇 제곱?', why: '2³⁰ ÷ 2²⁰ = 2¹⁰ = 1024장' },
    ],
  };
})();
