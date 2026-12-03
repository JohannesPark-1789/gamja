/* Lv4-5 일차방정식 ax + b = c */
(function () {
  const { h, s } = M;

  const CSS = `
.lin-q[hidden] { display: none; }
.lin-beam { stroke: var(--ink); stroke-width: 6; stroke-linecap: round; }
.lin-stand { fill: var(--line); stroke: var(--ink); stroke-width: 2.5; stroke-linejoin: round; }
.lin-pivot { fill: var(--hi); stroke: var(--card); stroke-width: 2; }
.lin-string { stroke: var(--muted); stroke-width: 1.5; }
.lin-plate { stroke: var(--ink); stroke-width: 5; stroke-linecap: round; }
.lin-box rect { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2.5; }
.lin-box text { font: italic 700 21px var(--font-math); fill: var(--hi); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.lin-w rect { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.lin-w text { font: 700 17px var(--font-math); fill: var(--A); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.linkfig .lin-w.b rect { fill: var(--fill-b); stroke: var(--B); } .linkfig .lin-w.b text { fill: var(--B); }
.linkfig .lin-w.c rect { fill: var(--fill-c); stroke: var(--C); } .linkfig .lin-w.c text { fill: var(--C); }
.linkfig .lin-box.a rect { fill: var(--fill-a); stroke: var(--A); } .linkfig .lin-box.a text { fill: var(--A); }
.lin-drag { cursor: grab; }
.lin-bin { fill: var(--paper); stroke: var(--line); stroke-width: 2; stroke-dasharray: 6 5; }
.lin-binlbl { font-size: 15px; fill: var(--muted); }
.lin-gone { opacity: .5; }
.lin-big { font-size: 28px; text-align: center; padding: 8px; border-radius: 12px; background: var(--paper); }
.lin-big .ok { color: var(--ok); } .lin-big .no { color: var(--hi); }
.lin-eqs { display: flex; flex-wrap: wrap; gap: 8px; }
.lin-eqs .opt { font-family: var(--font-math); font-size: 18px; }
.lin-ops { display: flex; flex-wrap: wrap; gap: 8px; }
.lin-ops .opt { font-size: 15px; }
.lin-ops .opt:disabled { opacity: .4; cursor: default; }
.lin-f [data-sym="x"] { color: var(--hi); }
.lin-hook .can { fill: var(--fill-a); stroke: var(--A); stroke-width: 2.5; }
.lin-hook .snack { fill: var(--fill-b); stroke: var(--B); stroke-width: 2.5; }
.lin-hook .rcpt { fill: var(--card); stroke: var(--ink); stroke-width: 2; }
.lin-hook .t { font-size: 15px; font-weight: 700; text-anchor: middle; fill: var(--ink); }
.lin-hook .q { font: 700 22px var(--font-math); text-anchor: middle; fill: var(--A); }
.lin-hook .rl { font-size: 14px; fill: var(--muted); }
.lin-hook .rt { font: 700 18px var(--font-ui); fill: var(--ink); }
.lin-step .why { white-space: normal; }
`;
  if (!document.getElementById('lin-style')) document.head.append(h('style', { id: 'lin-style', text: CSS }));

  /* ───── 양팔 저울 ───── */
  const PV = [210, 56],
    ARM = 140,
    HANG = 150,
    PW = 150;
  const ends = (deg) => {
    const r = (deg * Math.PI) / 180;
    return { L: [PV[0] - ARM * Math.cos(r), PV[1] - ARM * Math.sin(r)], R: [PV[0] + ARM * Math.cos(r), PV[1] + ARM * Math.sin(r)] };
  };
  const SIZE = { x: [40, 40], 1: [32, 28] };
  function stack(items) {
    const out = [];
    const rows = [];
    let row = [],
      rowW = 0;
    items.forEach((it, i) => {
      const [w] = SIZE[it.k];
      if (row.length && rowW + w + 3 > PW - 6) {
        rows.push(row);
        row = [];
        rowW = 0;
      }
      row.push([it, i]);
      rowW += w + 3;
    });
    if (row.length) rows.push(row);
    let y = 0;
    rows.forEach((r) => {
      const total = r.reduce((t, [it]) => t + SIZE[it.k][0] + 3, -3);
      const rh = Math.max(...r.map(([it]) => SIZE[it.k][1]));
      let x = -total / 2;
      r.forEach(([it, i]) => {
        const [w, hh] = SIZE[it.k];
        out.push({ it, i, x, y: y - hh, w, h: hh });
        x += w + 3;
      });
      y -= rh + 3;
    });
    return out;
  }
  const itemEl = (it, x, y, w, hh) =>
    s(
      'g',
      { class: (it.k === 'x' ? 'lin-box' : 'lin-w') + (it.cls ? ' ' + it.cls : ''), 'data-sym': it.sym || null },
      s('rect', { x, y, width: w, height: hh, rx: 5 }),
      s('text', { x: x + w / 2, y: y + hh / 2 }, it.k === 'x' ? 'x' : '1')
    );
  function drawBalance(g, Litems, Ritems, deg, opts = {}) {
    const E = ends(deg);
    const parts = [s('polygon', { points: `${PV[0]},${PV[1]} ${PV[0] - 36},262 ${PV[0] + 36},262`, class: 'lin-stand' }), s('line', { x1: E.L[0], y1: E.L[1], x2: E.R[0], y2: E.R[1], class: 'lin-beam' })];
    [
      ['L', Litems],
      ['R', Ritems],
    ].forEach(([side, items]) => {
      const [ex, ey] = E[side];
      const py = ey + HANG;
      parts.push(s('line', { x1: ex, y1: ey, x2: ex - PW / 2, y2: py, class: 'lin-string' }), s('line', { x1: ex, y1: ey, x2: ex + PW / 2, y2: py, class: 'lin-string' }));
      stack(items).forEach(({ it, i, x, y, w, h: hh }) => {
        const el = itemEl(it, ex + x, py + y - 3, w, hh);
        if (opts.onItem) opts.onItem(el, side, i);
        parts.push(el);
      });
      parts.push(s('line', { x1: ex - PW / 2 - 4, y1: py, x2: ex + PW / 2 + 4, y2: py, class: 'lin-plate' }));
    });
    parts.push(s('circle', { cx: PV[0], cy: PV[1], r: 8, class: 'lin-pivot' }));
    if (opts.extra) parts.push(...[opts.extra].flat());
    g.replaceChildren(...parts);
  }
  const animator = (render) => {
    let cur = 0,
      tok = 0;
    return (target) => {
      const from = cur,
        my = ++tok;
      return M.tween(380, (t) => {
        if (my !== tok) return;
        cur = from + (target - from) * t;
        render(cur);
      });
    };
  };
  const items = (sd) => [...Array(sd.x).fill({ k: 'x' }), ...Array(sd.n).fill({ k: '1' })];
  const term = (sd) => {
    const p = [];
    if (sd.x) p.push((sd.x === 1 ? '' : sd.x) + '<i>x</i>');
    if (sd.n) p.push(String(sd.n));
    return p.join(' + ') || '0';
  };
  const pick = (box, btn) => {
    box.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
    btn.classList.add('picked');
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const can = (x) => [s('rect', { x, y: 52, width: 46, height: 76, rx: 10, class: 'can' }), s('text', { x: x + 23, y: 98, class: 'q' }, '?')];
    el.append(
      h('p', { class: 'lead' }, '편의점에서 똑같은 음료 3개와 1000원짜리 과자 1개를 샀더니 4600원이 나왔어. 영수증에 음료 가격이 안 찍혀 있네.'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '460px' } },
        s(
          'svg',
          { viewBox: '0 0 400 170', class: 'lin-hook', role: 'img', 'aria-label': '음료 3개와 과자 1개, 합계 4600원' },
          can(10),
          can(64),
          can(118),
          s('rect', { x: 176, y: 70, width: 62, height: 58, rx: 8, class: 'snack' }),
          s('text', { x: 207, y: 104, class: 't' }, '1000원'),
          s('text', { x: 87, y: 152, class: 't' }, '음료 3개'),
          s('text', { x: 207, y: 152, class: 't' }, '과자'),
          s('rect', { x: 264, y: 30, width: 124, height: 110, rx: 6, class: 'rcpt' }),
          s('text', { x: 278, y: 62, class: 'rl' }, '영수증'),
          s('text', { x: 278, y: 90, class: 'rl' }, '음료 ×3  ???'),
          s('text', { x: 278, y: 124, class: 'rt' }, '합계 4600원')
        )
      ),
      h('p', null, '음료 하나는 얼마일까? 식으로 쓰면 3x + 1000 = 4600. 이 x를 “덜어내기”만으로 찾아낼 수 있어.')
    );
    M.predict(el, ctx, 'guess', '음료 하나의 값은?', ['1200원', '1500원', '1533원', '1800원']);
  }

  /* ② 만지기: 저울에서 덜어내기 */
  function concrete(el, ctx) {
    const XV = 4;
    const start = () => ({ L: [{ k: 'x' }, { k: 'x' }, { k: '1' }, { k: '1' }, { k: '1' }], R: Array.from({ length: 11 }, () => ({ k: '1' })) });
    let st = start();
    let undo = [];
    const svg = s('svg', { viewBox: '-14 0 448 334', role: 'img', 'aria-label': '2x + 3 = 11 저울' });
    const g = s('g');
    svg.append(g);
    const BIN = [120, 286, 180, 42];
    const readout = h('div', { class: 'readout' });
    const eq = h('div', { class: 'formula lin-big' });
    const divBtn = h('button', { class: 'btn primary', type: 'button', hidden: true }, '똑같이 나누기');
    const undoBtn = h('button', { class: 'btn ghost', type: 'button' }, '되돌리기');
    const resetBtn = h('button', { class: 'btn ghost', type: 'button' }, '처음부터');
    const q = h('div', { class: 'checkpoint lin-q', hidden: true });
    let angle = 0;
    const weigh = (arr) => arr.reduce((t, it) => t + (it.k === 'x' ? XV : 1), 0);
    const count = (arr) => ({ x: arr.filter((i) => i.k === 'x').length, n: arr.filter((i) => i.k === '1').length });

    const render = (deg) => {
      angle = deg;
      drawBalance(g, st.L, st.R, deg, {
        onItem: (node, side, i) => {
          node.classList.add('lin-drag');
          const r = node.querySelector('rect');
          node.prepend(s('rect', { x: +r.getAttribute('x') - 5, y: +r.getAttribute('y') - 5, width: +r.getAttribute('width') + 10, height: +r.getAttribute('height') + 10, fill: 'transparent' }));
          attach(node, side, i);
        },
        extra: [
          s('rect', { x: BIN[0], y: BIN[1], width: BIN[2], height: BIN[3], rx: 10, class: 'lin-bin' }),
          s('text', { x: BIN[0] + BIN[2] / 2, y: BIN[1] + 27, class: 'lin-binlbl', 'text-anchor': 'middle' }, `덜어낸 것 ${undo.filter((u) => u[0] !== 'split').length}개`),
        ],
      });
    };
    const go = animator(render);
    const onPlate = (p, side) => {
      const [ex, ey] = ends(angle)[side];
      return Math.abs(p.x - ex) < PW / 2 + 14 && p.y > ey + 20 && p.y < ey + HANG + 30;
    };
    function attach(node, side, i) {
      let s0 = null,
        last = null;
      M.draggable(node, svg, {
        onStart: (p) => (s0 = p),
        onMove: (p) => {
          last = p;
          node.setAttribute('transform', `translate(${p.x - s0.x} ${p.y - s0.y})`);
        },
        onEnd: () => {
          if (last && !onPlate(last, side) && !onPlate(last, side === 'L' ? 'R' : 'L')) {
            const [it] = st[side].splice(i, 1);
            undo.push([side, it]);
          }
          s0 = last = null;
          update();
        },
      });
    }

    function update() {
      render(angle);
      const d = weigh(st.R) - weigh(st.L);
      go(M.clamp(d * 4, -16, 16));
      const L = count(st.L),
        R = count(st.R);
      eq.innerHTML = `${term(L)} <span class="${d === 0 ? 'ok' : 'no'}">${d === 0 ? '=' : '≠'}</span> ${term(R)}`;
      const ready = d === 0 && L.n === 0 && R.x === 0 && L.x > 1 && R.n % L.x === 0;
      divBtn.hidden = !ready;
      if (ready) divBtn.textContent = `양쪽을 똑같이 ${L.x}묶음으로 나누기`;
      undoBtn.disabled = !undo.length;
      if (d !== 0) readout.innerHTML = `<b>기울었어!</b> 한쪽에서만 덜어냈지? 반대쪽에서도 <b>똑같은 것</b>을 덜어내야 수평이 돌아와.`;
      else if (L.x === 1 && L.n === 0 && R.x === 0) {
        readout.innerHTML = `<b class="c">찾았다! <i>x</i> = ${R.n}</b><br>상자 하나가 추 ${R.n}개와 수평이야.`;
        q.hidden = false;
      } else if (ready) readout.innerHTML = `왼쪽엔 상자만 ${L.x}개 남았어. 이제 양쪽을 똑같이 ${L.x}묶음으로 나누면 상자 하나의 무게가 보여.`;
      else if (!undo.length) readout.innerHTML = '추나 상자를 끌어서 저울 밖으로 덜어내 봐. 목표: 왼쪽에 상자(<i>x</i>) 하나만 남기기!';
      else readout.innerHTML = '수평 유지 중! 계속 양쪽에서 똑같이 덜어내 봐.';
      M.polish(readout);
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    divBtn.addEventListener('click', () => {
      const L = count(st.L),
        R = count(st.R);
      undo.push(['split', JSON.parse(JSON.stringify(st))]);
      st = { L: [{ k: 'x' }], R: Array.from({ length: R.n / L.x }, () => ({ k: '1' })) };
      update();
    });
    undoBtn.addEventListener('click', () => {
      const u = undo.pop();
      if (!u) return;
      if (u[0] === 'split') st = u[1];
      else st[u[0]].push(u[1]);
      st.L.sort((a, b) => (a.k === 'x' ? 0 : 1) - (b.k === 'x' ? 0 : 1));
      update();
    });
    resetBtn.addEventListener('click', () => {
      st = start();
      undo = [];
      update();
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '찾은 x = 4가 정말 맞는지 확인하려면 어떻게 할까?'),
      h(
        'div',
        { class: 'options' },
        ['처음 식에 넣어 본다: 2 × 4 + 3 = 11?', '11 − 4를 계산한다', '4를 두 번 쓴다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                pick(e.currentTarget.parentNode, e.currentTarget);
                ans.innerHTML = i === 0 ? '맞아! 2 × 4 + 3 = 11. 처음 저울에 상자 대신 추 4개씩 넣어도 수평이라는 뜻이야. 이걸 <b>검산</b>이라고 해.' : '처음 저울(식)로 돌아가서 상자 자리에 4를 넣어 보면 돼.';
                M.polish(ans);
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '저울은 2x + 3 = 11 이야. 상자(x) 무게는 몰라. 추나 상자를 끌어서 저울 밖(점선 칸 쪽)으로 덜어내서, 왼쪽에 상자 하나만 남겨 봐. 단, 수평은 지켜야 해!'),
      h('div', { class: 'split' }, h('div', null, h('figure', { class: 'fig' }, svg), eq), h('div', { class: 'controls' }, readout, divBtn, h('div', { class: 'row' }, undoBtn, resetBtn))),
      q
    );
    update();
  }

  /* ③ 보기: 두 방정식 풀기 (저울 + 식 + 이항 기록) */
  function pictorial(el, ctx) {
    const EQS = [
      { L: { x: 3, n: 2 }, R: { x: 0, n: 11 }, v: 3 },
      { L: { x: 2, n: 5 }, R: { x: 1, n: 9 }, v: 4 },
    ];
    const solved = [false, false];
    let cur = 0,
      st;
    let missionDone = !!ctx.rec.badges.draw;
    const svg = s('svg', { viewBox: '-14 0 448 300', role: 'img', 'aria-label': '방정식 저울' });
    const g = s('g');
    svg.append(g);
    const big = h('div', { class: 'formula lin-big' });
    const log = h('ol', { class: 'eq-steps lin-step' });
    const msg = h('div', { class: 'readout' });
    const mission = h('div', { class: 'mission' });
    const eqRow = h('div', { class: 'lin-eqs' });
    const ops = h('div', { class: 'lin-ops' });
    const go = animator((deg) => drawBalance(g, items(st.L), items(st.R), deg));
    const eqText = (E) => `${term(E.L)} = ${term(E.R)}`;

    function load(i) {
      cur = i;
      st = JSON.parse(JSON.stringify({ L: EQS[i].L, R: EQS[i].R }));
      log.replaceChildren(h('li', { class: 'now', html: `<span class="nw">${eqText(st)}</span><span class="why">처음 식</span>` }));
      drawBalance(g, items(st.L), items(st.R), 0);
      update();
    }
    const step = (raw, res, why) => {
      [...log.children].forEach((li) => li.classList.remove('now'));
      log.append(h('li', { class: 'now', html: `<span class="nw">${raw}</span> → <span class="nw">${res}</span><span class="why">${why}</span>` }));
    };

    function update() {
      const { L, R } = st;
      const E = EQS[cur];
      const done = L.x === 1 && L.n === 0 && R.x === 0;
      big.innerHTML = eqText(st);
      go(0);
      const k = Math.min(L.n, R.n);
      const can = {
        one: L.n >= 1 && R.n >= 1,
        many: k > 1,
        x: L.x >= 1 && R.x >= 1,
        div: L.n === 0 && R.x === 0 && L.x > 1 && R.n % L.x === 0,
      };
      ops.replaceChildren(
        h('button', { class: 'opt', type: 'button', disabled: !can.one, onclick: () => remove(1) }, '양쪽에서 1 덜기'),
        h('button', { class: 'opt', type: 'button', disabled: !can.many, onclick: () => remove(k) }, can.many ? `양쪽에서 1을 ${k}개씩 덜기` : '양쪽에서 1을 여러 개 덜기'),
        h('button', { class: 'opt', type: 'button', disabled: !can.x, onclick: removeX }, '양쪽에서 x 하나 덜기'),
        h('button', { class: 'opt', type: 'button', disabled: !can.div, onclick: divide }, can.div ? `양쪽을 ${L.x}묶음으로 나누기` : '양쪽을 똑같이 나누기')
      );
      if (done) {
        solved[cur] = true;
        const orig = EQS[cur];
        const chk = (sd) => (sd.x ? (sd.x === 1 ? '' : sd.x + ' × ') + E.v + (sd.n ? ' + ' + sd.n : '') : String(sd.n));
        msg.innerHTML = `<b class="c">풀었다! <i>x</i> = ${R.n}</b><br>검산: <span class="nw">${chk(orig.L)} = ${orig.L.x * E.v + orig.L.n}</span>, <span class="nw">${chk(orig.R)} = ${orig.R.x * E.v + orig.R.n}</span> ✓`;
      } else msg.innerHTML = '어떤 걸 덜어내야 왼쪽에 <i>x</i>만 남을까? 오른쪽에도 x가 있으면 그것부터 없애 봐.';
      eqRow.replaceChildren(
        ...EQS.map((Q, i) =>
          h(
            'button',
            {
              class: 'opt' + (i === cur ? ' picked' : ''),
              type: 'button',
              html: `${['①', '②'][i]} ${eqText(Q)}${solved[i] ? ' ✓' : ''}`,
              onclick: () => load(i),
            }
          )
        )
      );
      if (!missionDone && solved.every(Boolean)) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 두 방정식을 저울로 풀었어. 기록을 보면, 덜어낸 수가 반대편으로 “넘어가며” 부호가 바뀌었지? 그게 이항이야.'
        : `<b>미션</b> 저울을 수평으로 지키며 두 방정식을 모두 풀어 봐. (${solved.filter(Boolean).length}/2)`;
      M.polish(msg);
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    function remove(k) {
      const before = st;
      st = { L: { x: before.L.x, n: before.L.n - k }, R: { x: before.R.x, n: before.R.n - k } };
      step(`${term(before.L)} − ${k} = ${term(before.R)} − ${k}`, eqText(st), `양쪽에서 ${k} 덜기. 이항으로 보면: 왼쪽의 +${k}가 오른쪽으로 넘어가 −${k}`);
      update();
    }
    function removeX() {
      const before = st;
      st = { L: { x: before.L.x - 1, n: before.L.n }, R: { x: before.R.x - 1, n: before.R.n } };
      step(`${term(before.L)} − <i>x</i> = ${term(before.R)} − <i>x</i>`, eqText(st), '양쪽에서 x 덜기. 이항으로 보면: 오른쪽의 +x가 왼쪽으로 넘어가 −x');
      update();
    }
    function divide() {
      const before = st;
      const k = before.L.x;
      st = { L: { x: 1, n: 0 }, R: { x: 0, n: before.R.n / k } };
      step(`${term(before.L)} ÷ ${k} = ${term(before.R)} ÷ ${k}`, eqText(st), `양쪽을 똑같이 ${k}묶음으로 나누기`);
      update();
    }

    el.append(
      h('p', { class: 'lead' }, '이번엔 버튼이 항상 양쪽에 똑같이 해 줘. 저울과 식, 그리고 아래 기록을 함께 보며 두 방정식을 풀어 봐.'),
      h('div', { class: 'controls' }, eqRow, mission),
      h('div', { class: 'split' }, h('div', null, h('figure', { class: 'fig' }, svg), big), h('div', { class: 'controls' }, ops, msg, log))
    );
    load(0);
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula lin-f',
      html: '<span data-sym="a"><i>a</i></span><span data-sym="x"><i>x</i></span> + <span data-sym="b"><i>b</i></span> = <span data-sym="c"><i>c</i></span>',
    });
    const fig = s('svg', { viewBox: '-14 0 448 280', class: 'linkfig', role: 'img', 'aria-label': '2x + 3 = 11 저울' });
    const g = s('g');
    fig.append(g);
    const bx = { k: 'x', cls: 'a', sym: 'a x' };
    const lb = { k: '1', cls: 'b', sym: 'b' };
    const rc = { k: '1', cls: 'c', sym: 'c' };
    drawBalance(g, [bx, bx, lb, lb, lb], Array(11).fill(rc), 0);
    const note = h('p', { class: 'sym-note' }, '식의 문자를 눌러 봐. 저울(2x + 3 = 11)에서 어디인지 빛날 거야.');
    const pickSym = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">a</b>: x의 <b>계수</b> = 상자 개수. 마지막에 이 수로 양쪽을 나눠.',
        x: '<b style="color: var(--hi)">x</b>: 모르는 수 = 상자 하나의 무게. 이걸 찾는 게 “방정식을 푼다”는 뜻이야.',
        b: '<b class="b">b</b>: x 쪽에 붙은 낱개. 양쪽에서 b를 덜어내면 사라져.',
        c: '<b class="c">c</b>: 반대쪽 무게. b를 덜어내면 c − b가 돼.',
      },
      note
    );

    const gs = ctx.saved('guess');
    const guessNote =
      gs == null
        ? ''
        : gs === 0
          ? '궁금증 단계에서 “1200원”을 골랐지? 정답! 3x + 1000 = 4600 → 양쪽에서 1000을 덜면 3x = 3600 → 셋으로 나누면 x = 1200.'
          : '궁금증 단계의 답은 1200원. 3x + 1000 = 4600 → 양쪽에서 1000을 덜면 3x = 3600 → 셋으로 나누면 x = 1200. (4600 ÷ 3을 먼저 하면 과자값까지 나눠 버려!)';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '모르는 수 ', h('b', { style: { color: 'var(--hi)' } }, 'x'), '를 ', h('b', { class: 'a' }, 'a배'), ' 하고 ', h('b', { class: 'b' }, 'b'), '를 더했더니 ', h('b', { class: 'c' }, 'c'), '가 되었다. 그 x는 얼마일까?'),
      h('h3', null, '저울에서 한 일 = 기호로 푸는 순서'),
      h(
        'ol',
        { class: 'eq-steps' },
        h('li', { class: 'now', html: '<span class="formula inline">2<i>x</i> + 3 = 11</span><span class="why">처음 식</span>' }),
        h('li', { class: 'now', html: '<span class="formula inline">2<i>x</i> = 11 − 3</span><span class="why">양쪽에서 3을 덜어낸 것 = 이항: +3이 넘어가며 −3</span>' }),
        h('li', { class: 'now', html: '<span class="formula inline">2<i>x</i> = 8</span><span class="why">정리</span>' }),
        h('li', { class: 'now', html: '<span class="formula inline"><i>x</i> = 4</span><span class="why">양쪽을 2로 나누기 (상자 2개 → 1개)</span>' })
      ),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<b>이항</b>은 새 규칙이 아니야. “양쪽에서 똑같이 덜어내기”를 줄여 쓴 것뿐이라서, 넘어가면 부호가 바뀌어.' }),
        h('li', { html: '한꺼번에 쓰면 <span class="formula inline"><i>x</i> = (<i>c</i> − <i>b</i>) ÷ <i>a</i></span> (단 <i>a</i> ≠ 0)' }),
        h('li', { html: '양쪽에 x가 있으면 먼저 x를 한쪽으로: <span class="formula inline">2<i>x</i> + 5 = <i>x</i> + 9</span> → <span class="formula inline"><i>x</i> + 5 = 9</span> → <span class="formula inline"><i>x</i> = 4</span>' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 연립방정식(Lv5), 일차부등식(Lv5), 이차방정식과 근의 공식(Lv6)')
    );
    pickSym(null);
  }

  M.concepts['L4-05'] = {
    prereq: ['L1-04', 'L2-03'],
    steps: {
      hook: { goal: '생활 속 질문에서 출발해. 정답보다 “어떻게 알 수 있을까?”가 중요해.', render: hook },
      concrete: { goal: '저울에서 직접 덜어내며 x 하나만 남겨 봐. 수평을 지키는 게 규칙이야.', render: concrete },
      pictorial: { goal: '저울·식·기록을 함께 보며 두 방정식을 풀어. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! ax + b = c의 각 문자가 저울의 무엇인지, 이항이 왜 되는지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “이항하면 왜 부호가 바뀌어? 그냥 외워야 해?”라고 물어. 저울로 2x + 3 = 11을 풀면서 설명해 줘.',
      starter: '방정식은 수평인 저울이라서…',
      keyIdeas: [
        '방정식은 수평인 저울이고, 양쪽에서 똑같은 것을 덜어내거나 똑같이 나눠도 등식이 유지된다',
        '이항은 양쪽에서 같은 수를 빼거나 더한 결과를 줄여 쓴 것이라서, 반대쪽으로 넘어가면 부호가 바뀐다',
        'x 하나만 남을 때까지 덜어내고 계수로 나누면 해가 나오고, 처음 식에 대입해서 검산할 수 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '3x + 4 = 19를 풀면 x = ?', answer: 5, hint: '양쪽에서 4를 덜고, 3으로 나눠.', why: '3x = 15 → x = 5' },
      { id: 'p2', badge: 'calc', type: 'num', q: '5x − 3 = 2x + 9를 풀면 x = ?', answer: 4, hint: 'x는 왼쪽으로, 수는 오른쪽으로 이항.', why: '5x − 2x = 9 + 3 → 3x = 12 → x = 4' },
      { id: 'p3', badge: 'calc', type: 'num', q: '2(x − 1) = 10을 풀면 x = ?', answer: 6, hint: '괄호를 먼저 풀거나, 양쪽을 2로 먼저 나눠도 돼.', why: 'x − 1 = 5 → x = 6' },
      { id: 'p4', badge: 'calc', type: 'num', q: '4x + 9 = 1을 풀면 x = ?', answer: -2, hint: '답이 음수일 수도 있어. -2처럼 적어.', why: '4x = 1 − 9 = −8 → x = −2' },
      { id: 'p5', badge: 'apply', type: 'num', q: '똑같은 음료 3개와 1000원짜리 과자 1개가 모두 4600원이야. 음료 하나는 얼마?', answer: 1200, unit: '원', hint: '3x + 1000 = 4600', why: '3x = 3600 → x = 1200원' },
      { id: 'p6', badge: 'apply', type: 'num', q: '연속하는 세 자연수의 합이 51이야. 가장 작은 수는?', answer: 16, hint: '가장 작은 수를 x라 하면 x + (x + 1) + (x + 2) = 51', why: '3x + 3 = 51 → 3x = 48 → x = 16 (16, 17, 18)' },
      { id: 'p7', badge: 'apply', type: 'num', q: '지금 엄마는 45살, 서현이는 15살이야. 몇 년 뒤에 엄마 나이가 서현이 나이의 2배가 될까?', answer: 15, unit: '년 뒤', hint: 'x년 뒤: 45 + x = 2(15 + x)', why: '45 + x = 30 + 2x → x = 15. 15년 뒤 엄마 60살, 서현 30살' },
    ],
  };
})();
