/* Lv4-4 등식의 성질 a = b → a + c = b + c */
(function () {
  const { h, s } = M;

  const CSS = `
.eqp-q[hidden] { display: none; }
.eqp-beam { stroke: var(--ink); stroke-width: 6; stroke-linecap: round; }
.eqp-stand { fill: var(--line); stroke: var(--ink); stroke-width: 2.5; stroke-linejoin: round; }
.eqp-pivot { fill: var(--hi); stroke: var(--card); stroke-width: 2; }
.eqp-string { stroke: var(--muted); stroke-width: 1.5; }
.eqp-plate { stroke: var(--ink); stroke-width: 5; stroke-linecap: round; }
.eqp-plate.drop { stroke: var(--hi); stroke-width: 8; }
.eqp-box rect { fill: var(--hi-soft); stroke: var(--hi); stroke-width: 2.5; }
.eqp-box text { font: italic 700 20px var(--font-math); fill: var(--hi); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.eqp-w rect { fill: var(--fill-a); stroke: var(--A); stroke-width: 2; }
.eqp-w text { font: 700 17px var(--font-math); fill: var(--A); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.eqp-tag rect { stroke-width: 2.5; }
.eqp-tag text { font: italic 700 22px var(--font-math); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.eqp-tag.a rect { fill: var(--fill-a); stroke: var(--A); } .eqp-tag.a text { fill: var(--A); }
.eqp-tag.b rect { fill: var(--fill-b); stroke: var(--B); } .eqp-tag.b text { fill: var(--B); }
.eqp-tag.c rect { fill: var(--fill-c); stroke: var(--C); } .eqp-tag.c text { fill: var(--C); }
.eqp-drag { cursor: grab; }
.eqp-tray { fill: var(--paper); stroke: var(--line); stroke-width: 2; stroke-dasharray: 6 5; }
.eqp-traylbl { font-size: 15px; fill: var(--muted); }
.eqp-state { font-size: 17px; font-weight: 700; text-anchor: middle; }
.eqp-state.ok { fill: var(--ok); } .eqp-state.no { fill: var(--hi); }
.eqp-ops { display: grid; gap: 10px; }
.eqp-ops .options .opt { font-family: var(--font-math); font-size: 19px; min-width: 3.2em; }
.eqp-big { font-size: 28px; text-align: center; padding: 8px; border-radius: 12px; background: var(--paper); }
.eqp-big .ok { color: var(--ok); } .eqp-big .no { color: var(--hi); }
.eqp-log li.bad { color: var(--hi); }
.eqp-hook .lbl { font-size: 15px; font-weight: 700; fill: var(--ink); text-anchor: middle; }
.eqp-hook .scale { fill: var(--paper); stroke: var(--ink); stroke-width: 2.5; }
.eqp-hook .disp { fill: var(--card); stroke: var(--ink); stroke-width: 1.5; }
.eqp-hook .kg { font: 700 18px var(--font-math); fill: var(--ink); text-anchor: middle; }
`;
  if (!document.getElementById('eqp-style')) document.head.append(h('style', { id: 'eqp-style', text: CSS }));

  const X = 3; // 상자 속 숨은 무게
  const pick = (box, btn) => {
    box.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
    btn.classList.add('picked');
  };

  /* ───── 양팔 저울 그리기 ───── */
  const PV = [210, 56],
    ARM = 140,
    HANG = 150,
    PW = 150;
  const ends = (deg) => {
    const r = (deg * Math.PI) / 180;
    return { L: [PV[0] - ARM * Math.cos(r), PV[1] - ARM * Math.sin(r)], R: [PV[0] + ARM * Math.cos(r), PV[1] + ARM * Math.sin(r)] };
  };
  const SIZE = { x: [40, 40], 1: [32, 28] };
  const sizeOf = (it) => (it.k === 'tag' ? [it.w, it.h] : SIZE[it.k]);
  /** 접시 위에 물건을 왼쪽→오른쪽, 아래→위로 쌓는다 */
  function stack(items) {
    const out = [];
    let row = [],
      rowW = 0;
    const rows = [];
    items.forEach((it, i) => {
      const [w] = sizeOf(it);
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
      const total = r.reduce((t, [it]) => t + sizeOf(it)[0] + 3, -3);
      const rh = Math.max(...r.map(([it]) => sizeOf(it)[1]));
      let x = -total / 2;
      r.forEach(([it, i]) => {
        const [w, hh] = sizeOf(it);
        out.push({ it, i, x, y: y - hh, w, h: hh });
        x += w + 3;
      });
      y -= rh + 3;
    });
    return out;
  }
  const itemEl = (it, x, y, w, hh) => {
    if (it.k === 'x') return s('g', { class: 'eqp-box' }, s('rect', { x, y, width: w, height: hh, rx: 5 }), s('text', { x: x + w / 2, y: y + hh / 2 }, 'x'));
    if (it.k === '1') return s('g', { class: 'eqp-w' }, s('rect', { x, y, width: w, height: hh, rx: 5 }), s('text', { x: x + w / 2, y: y + hh / 2 }, '1'));
    return s('g', { class: 'eqp-tag ' + it.cls, 'data-sym': it.sym || null }, s('rect', { x, y, width: w, height: hh, rx: 6 }), s('text', { x: x + w / 2, y: y + hh / 2 }, it.label));
  };
  /** 저울 전체. onItem(el, side, index)로 각 물건에 드래그 등을 붙일 수 있다 */
  function drawBalance(g, Litems, Ritems, deg, opts = {}) {
    const E = ends(deg);
    const parts = [s('polygon', { points: `${PV[0]},${PV[1]} ${PV[0] - 36},262 ${PV[0] + 36},262`, class: 'eqp-stand' }), s('line', { x1: E.L[0], y1: E.L[1], x2: E.R[0], y2: E.R[1], class: 'eqp-beam' })];
    [
      ['L', Litems],
      ['R', Ritems],
    ].forEach(([side, items]) => {
      const [ex, ey] = E[side];
      const py = ey + HANG;
      parts.push(s('line', { x1: ex, y1: ey, x2: ex - PW / 2, y2: py, class: 'eqp-string' }), s('line', { x1: ex, y1: ey, x2: ex + PW / 2, y2: py, class: 'eqp-string' }));
      stack(items).forEach(({ it, i, x, y, w, h: hh }) => {
        const el = itemEl(it, ex + x, py + y - 3, w, hh);
        if (opts.onItem) opts.onItem(el, side, i);
        parts.push(el);
      });
      parts.push(s('line', { x1: ex - PW / 2 - 4, y1: py, x2: ex + PW / 2 + 4, y2: py, class: 'eqp-plate' + (opts.hover === side ? ' drop' : ''), 'data-side': side }));
    });
    parts.push(s('circle', { cx: PV[0], cy: PV[1], r: 8, class: 'eqp-pivot' }));
    if (opts.extra) parts.push(...[opts.extra].flat());
    g.replaceChildren(...parts);
    return E;
  }
  const weigh = (items) => items.reduce((t, it) => t + (it.k === 'x' ? X : it.k === '1' ? 1 : 0), 0);
  const tiltOf = (L, R) => M.clamp((weigh(R) - weigh(L)) * 5, -16, 16);
  /** 각도를 부드럽게 바꾸며 다시 그리기 */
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

  /* ① 궁금증 */
  function hook(el, ctx) {
    const scale = (x, kg, who) => [
      s('rect', { x, y: 140, width: 120, height: 38, rx: 9, class: 'scale' }),
      s('rect', { x: x + 22, y: 146, width: 76, height: 26, rx: 4, class: 'disp' }),
      s('text', { x: x + 60, y: 166, class: 'kg' }, kg),
      s('text', { x: x + 60, y: 202, class: 'lbl' }, who),
    ];
    el.append(
      h('p', { class: 'lead' }, '감자 몸무게를 재고 싶은데, 체중계 위에서 가만히 있질 않아. 그래서 서현이가 감자를 안고 올라갔더니 52 kg, 서현이 혼자는 48 kg이었어.'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '440px' } },
        s(
          'svg',
          { viewBox: '0 0 360 210', class: 'eqp-hook', role: 'img', 'aria-label': '체중계 두 개: 52kg과 48kg' },
          s('image', { href: 'img/gamja-star.png', x: 55, y: 34, width: 90, height: 90 }),
          scale(40, '52 kg', '서현 + 감자'),
          scale(210, '48 kg', '서현 혼자')
        )
      ),
      h('p', null, '감자 몸무게만 따로 알 수 있을까? 두 체중계 숫자에 어떤 “같은 일”을 하면 될지 생각해 봐.')
    );
    M.predict(el, ctx, 'guess', '감자의 몸무게는?', ['4 kg', '100 kg', '알 수 없다', '52 kg']);
  }

  /* ② 만지기: 추를 직접 올리고 내리는 저울 */
  function concrete(el, ctx) {
    const start = () => ({ L: [{ k: 'x' }, { k: '1' }, { k: '1' }], R: [{ k: '1' }, { k: '1' }, { k: '1' }, { k: '1' }, { k: '1' }] });
    let st = start();
    let moves = 0,
      opened = false;
    const svg = s('svg', { viewBox: '-14 0 448 334', role: 'img', 'aria-label': '양팔 저울' });
    const g = s('g');
    const TRAY = [150, 286, 120, 42];
    svg.append(g);
    const readout = h('div', { class: 'readout' });
    const q = h('div', { class: 'checkpoint eqp-q', hidden: true });
    let angle = 0;

    const render = (deg) => {
      angle = deg;
      const E = drawBalance(g, st.L, st.R, deg, {
        onItem: (it, side, i) => {
          if (st[side][i].k !== '1') return;
          it.classList.add('eqp-drag');
          const r = it.querySelector('rect');
          it.prepend(s('rect', { x: +r.getAttribute('x') - 6, y: +r.getAttribute('y') - 6, width: 44, height: 40, fill: 'transparent' }));
          attachDrag(it, side, i);
        },
        extra: [
          s('rect', { x: TRAY[0], y: TRAY[1], width: TRAY[2], height: TRAY[3], rx: 10, class: 'eqp-tray' }),
          s('text', { x: TRAY[0] + TRAY[2] + 10, y: TRAY[1] + 26, class: 'eqp-traylbl' }, '추 상자'),
          trayWeight(),
        ],
      });
      return E;
    };
    const go = animator(render);

    function trayWeight() {
      const w = itemEl({ k: '1' }, TRAY[0] + 44, TRAY[1] + 6, 32, 28);
      w.classList.add('eqp-drag');
      // 큰 손잡이(보이지 않는 넓은 터치 영역)
      w.prepend(s('circle', { cx: TRAY[0] + 60, cy: TRAY[1] + 20, r: 24, fill: 'transparent' }));
      attachDrag(w, 'T', -1);
      return w;
    }
    const sideAt = (p) => {
      const E = ends(angle);
      for (const side of ['L', 'R']) {
        const [ex, ey] = E[side];
        if (Math.abs(p.x - ex) < PW / 2 + 14 && p.y > ey + 20 && p.y < ey + HANG + 30) return side;
      }
      return null;
    };
    function attachDrag(node, from, idx) {
      let start = null,
        last = null;
      M.draggable(node, svg, {
        onStart: (p) => (start = p),
        onMove: (p) => {
          last = p;
          node.setAttribute('transform', `translate(${p.x - start.x} ${p.y - start.y})`);
          const hv = sideAt(p);
          g.querySelectorAll('.eqp-plate').forEach((pl) => pl.classList.toggle('drop', pl.dataset.side === hv));
        },
        onEnd: () => {
          const to = last ? sideAt(last) : from;
          if (from !== 'T' && to !== from) st[from].splice(idx, 1);
          if (to && to !== from) st[to].push({ k: '1' });
          if (last && to !== from) moves++;
          start = last = null;
          update();
        },
      });
    }

    function sideStr(items) {
      const xs = items.filter((i) => i.k === 'x').length,
        ns = items.filter((i) => i.k === '1').length;
      const parts = [];
      if (xs) parts.push(opened ? String(X) : '□');
      if (ns) parts.push(String(ns));
      return parts.join(' + ') || '0';
    }
    function update() {
      render(angle);
      go(tiltOf(st.L, st.R));
      const d = weigh(st.R) - weigh(st.L);
      const eq = `${sideStr(st.L)} ${d === 0 ? '=' : d < 0 ? '>' : '<'} ${sideStr(st.R)}`;
      const onlyBox = st.L.length === 1 && st.L[0].k === 'x' && st.R.every((i) => i.k === '1');
      readout.innerHTML =
        (d === 0 ? '<b class="c">수평!</b> ' : `<b>기울었어!</b> ${d < 0 ? '왼쪽' : '오른쪽'}이 ${Math.abs(d)}만큼 더 무거워. `) +
        `<span class="nw">${eq}</span>` +
        (onlyBox && d === 0 ? `<br>왼쪽엔 상자 하나만 남았어. 그럼 <b>상자 = ${st.R.length}</b>!` : '');
      if (moves >= 3) q.hidden = false;
      M.polish(readout);
    }

    const openBtn = h('button', { class: 'btn', type: 'button' }, '상자 열어 보기');
    openBtn.addEventListener('click', () => {
      opened = !opened;
      openBtn.textContent = opened ? '상자 닫기' : '상자 열어 보기';
      update();
    });
    const resetBtn = h('button', { class: 'btn ghost', type: 'button' }, '처음부터');
    resetBtn.addEventListener('click', () => {
      st = start();
      update();
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '수평인 저울에서 양쪽에 추를 똑같이 2개씩 내리면 저울은?'),
      h(
        'div',
        { class: 'options' },
        ['계속 수평', '왼쪽으로 기운다', '오른쪽으로 기운다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                pick(e.currentTarget.parentNode, e.currentTarget);
                ans.innerHTML =
                  i === 0
                    ? '맞아! 같은 무게에서 같은 무게를 빼면 여전히 같아. 직접 양쪽에서 2개씩 내려 봐. 상자 무게가 드러날 거야.'
                    : '직접 해 봐! 한쪽에서 하나 내리고, 다른 쪽에서도 하나 내리면 어떻게 되는지.';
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
      h('p', { class: 'lead' }, '왼쪽에는 무게를 모르는 상자와 추 2개, 오른쪽에는 추 5개. 추를 끌어서 접시에 올리거나, 접시 밖으로 내려 봐. 언제 수평이 깨지고 언제 지켜질까?'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, readout, h('div', { class: 'row' }, openBtn, resetBtn))),
      q
    );
    update();
  }

  /* ③ 보기: 저울 + 식 + 기록, 같은 연산을 양쪽에 */
  function pictorial(el, ctx) {
    const START = { L: { x: 1, n: 1 }, R: { x: 0, n: 4 } };
    let stack0 = [];
    let st = JSON.parse(JSON.stringify(START));
    let target = 'both';
    let missionDone = !!ctx.rec.badges.draw;
    const svg = s('svg', { viewBox: '-10 0 440 300', role: 'img', 'aria-label': '저울과 식' });
    const g = s('g');
    svg.append(g);
    const big = h('div', { class: 'formula eqp-big' });
    const msg = h('div', { class: 'readout' });
    const log = h('ol', { class: 'eq-steps eqp-log' });
    const mission = h('div', { class: 'mission' });
    const items = (sd) => [...Array(sd.x).fill({ k: 'x' }), ...Array(sd.n).fill({ k: '1' })];
    const val = (sd) => sd.x * X + sd.n;
    const term = (sd) => {
      const p = [];
      if (sd.x) p.push((sd.x === 1 ? '' : sd.x) + '<i>x</i>');
      if (sd.n) p.push(String(sd.n));
      return p.join(' + ') || '0';
    };
    const go = animator((deg) => drawBalance(g, items(st.L), items(st.R), deg));

    const OPS = [
      ['+1', (sd) => ({ x: sd.x, n: sd.n + 1 }), null],
      ['−1', (sd) => ({ x: sd.x, n: sd.n - 1 }), (sd) => (sd.n < 1 ? '덜어낼 추가 없어' : null)],
      ['×2', (sd) => ({ x: sd.x * 2, n: sd.n * 2 }), (sd) => (sd.x * 2 + sd.n * 2 > 12 ? '접시가 넘쳐! 너무 많아' : null)],
      ['÷2', (sd) => ({ x: sd.x / 2, n: sd.n / 2 }), (sd) => (sd.x % 2 || sd.n % 2 ? '똑같이 둘로 나눌 수 없어' : null)],
    ];

    function apply([name, fn, bad]) {
      const sides = target === 'both' ? ['L', 'R'] : [target];
      for (const sd of sides) {
        const why = bad && bad(st[sd]);
        if (why) {
          msg.innerHTML = `${sd === 'L' ? '왼쪽' : '오른쪽'}: ${why}.`;
          return;
        }
      }
      stack0.push(JSON.parse(JSON.stringify(st)));
      sides.forEach((sd) => (st[sd] = fn(st[sd])));
      const okNow = val(st.L) === val(st.R);
      log.append(
        h('li', { class: 'now' + (okNow ? '' : ' bad'), html: `${target === 'both' ? '양쪽' : target === 'L' ? '왼쪽만' : '오른쪽만'} ${name} → <span class="nw">${term(st.L)} ${okNow ? '=' : '≠'} ${term(st.R)}</span> ${okNow ? '수평 ✓' : '기울어짐 ✗'}` })
      );
      [...log.children].slice(0, -1).forEach((li) => li.classList.remove('now'));
      update();
    }

    const tgtRow = h('div', { class: 'options' });
    [
      ['both', '양쪽에'],
      ['L', '왼쪽에만'],
      ['R', '오른쪽에만'],
    ].forEach(([k, t]) =>
      tgtRow.append(
        h(
          'button',
          {
            class: 'opt' + (k === target ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              pick(tgtRow, e.currentTarget);
              target = k;
            },
          },
          t
        )
      )
    );
    const opRow = h(
      'div',
      { class: 'options' },
      OPS.map((op) => h('button', { class: 'opt', type: 'button', onclick: () => apply(op) }, op[0]))
    );
    const undoBtn = h('button', { class: 'btn ghost', type: 'button' }, '되돌리기');
    undoBtn.addEventListener('click', () => {
      if (!stack0.length) return;
      st = stack0.pop();
      log.lastChild && log.lastChild.remove();
      log.lastChild && log.lastChild.classList.add('now');
      update();
    });
    const resetBtn = h('button', { class: 'btn ghost', type: 'button' }, '처음부터');
    resetBtn.addEventListener('click', () => {
      st = JSON.parse(JSON.stringify(START));
      stack0 = [];
      log.replaceChildren();
      update();
    });

    function update() {
      const okNow = val(st.L) === val(st.R);
      go(M.clamp((val(st.R) - val(st.L)) * 5, -16, 16));
      big.innerHTML = `${term(st.L)} <span class="${okNow ? 'ok' : 'no'}">${okNow ? '=' : '≠'}</span> ${term(st.R)}`;
      const clean = okNow && stack0.every((p) => val(p.L) === val(p.R));
      if (!okNow) msg.innerHTML = '<b>기울었어!</b> 한쪽에만 했더니 등식이 깨졌어. “되돌리기”를 눌러 봐.';
      else if (!stack0.length) msg.innerHTML = '연산 버튼을 누르면 고른 접시에 똑같이 해 줘. ×2는 접시 위 모든 걸 두 배로, ÷2는 똑같이 반으로 나눠.';
      else msg.innerHTML = '수평 유지 중! 양쪽에 같은 일을 하면 등식은 계속 참이야.';
      undoBtn.disabled = !stack0.length;

      if (!missionDone && clean && st.L.x === 2 && st.L.n === 0 && st.R.x === 0) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 수평을 지키면서 2<i>x</i> = 6을 만들었어. 상자 2개가 추 6개와 같으니 상자 하나는 3이야.'
        : '<b>미션</b> 저울을 한 번도 기울이지 않고, 왼쪽 접시에 <b>상자 2개만</b> 남게 만들어 봐. (기울면 되돌리기!)';
      M.polish(mission);
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    el.append(
      h('p', { class: 'lead' }, '이번엔 버튼으로 저울을 바꿔. 먼저 “어디에” 할지 고르고, 그다음 “무엇을” 할지 눌러. 식도 함께 바뀌어.'),
      h('div', { class: 'split' }, h('div', null, h('figure', { class: 'fig' }, svg), big), h('div', { class: 'controls' }, mission, h('div', { class: 'eqp-ops' }, tgtRow, opRow, h('div', { class: 'row' }, undoBtn, resetBtn)), msg, log))
    );
    drawBalance(g, items(st.L), items(st.R), 0);
    update();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula fit',
      html: '<span data-sym="a"><i>a</i></span> = <span data-sym="b"><i>b</i></span> → <span data-sym="a"><i>a</i></span> + <span data-sym="c"><i>c</i></span> = <span data-sym="b"><i>b</i></span> + <span data-sym="c"><i>c</i></span>',
    });
    const fig = s('svg', { viewBox: '-10 0 440 280', class: 'linkfig', role: 'img', 'aria-label': '양쪽에 c를 올린 수평 저울' });
    const g = s('g');
    fig.append(g);
    drawBalance(
      g,
      [
        { k: 'tag', label: 'a', cls: 'a', sym: 'a', w: 70, h: 44 },
        { k: 'tag', label: 'c', cls: 'c', sym: 'c', w: 44, h: 44 },
      ],
      [
        { k: 'tag', label: 'b', cls: 'b', sym: 'b', w: 70, h: 44 },
        { k: 'tag', label: 'c', cls: 'c', sym: 'c', w: 44, h: 44 },
      ],
      0
    );
    const note = h('p', { class: 'sym-note' }, '식의 문자를 눌러 봐. 저울에서 어디인지 빛날 거야.');
    const pickSym = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">a</b>: 왼쪽 접시의 무게(값).',
        b: '<b class="b">b</b>: 오른쪽 접시의 무게. <i>a</i> = <i>b</i>는 저울이 수평이라는 뜻이야.',
        c: '<b class="c">c</b>: 양쪽에 <b>똑같이</b> 올린 것. 같은 걸 같이 올리니 수평 그대로!',
      },
      note
    );

    const gs = ctx.saved('guess');
    const guessNote =
      gs == null
        ? ''
        : gs === 0
          ? '궁금증 단계에서 “4 kg”을 골랐지? 정답! (서현 + 감자) = 52 의 양쪽에서 서현이 몸무게 48을 똑같이 빼면 감자 = 52 − 48 = 4 kg.'
          : '궁금증 단계의 답은 4 kg. (서현 + 감자) = 52 의 양쪽에서 서현이 몸무게 48을 똑같이 빼면 감자 = 4 kg. 등식의 성질을 이미 쓰고 있었던 거야.';

    el.append(
      h('div', null, formula, note),
      h('figure', { class: 'fig', style: { maxWidth: '460px' } }, fig),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'a' }, 'a'), '와 ', h('b', { class: 'b' }, 'b'), '가 같으면, 둘 다에 ', h('b', { class: 'c' }, '똑같은 c'), '를 더해도 여전히 같다. 저울 양쪽에 같은 일을 하면 수평은 깨지지 않아.'),
      h('h3', null, '등식의 성질 네 가지'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '더하기: <span class="formula inline"><i>a</i> + <i>c</i> = <i>b</i> + <i>c</i></span>' }),
        h('li', { html: '빼기: <span class="formula inline"><i>a</i> − <i>c</i> = <i>b</i> − <i>c</i></span>' }),
        h('li', { html: '곱하기: <span class="formula inline"><i>ac</i> = <i>bc</i></span> (접시 위를 통째로 c배)' }),
        h('li', { html: '나누기: <span class="formula inline"><i>a</i> ÷ <i>c</i> = <i>b</i> ÷ <i>c</i></span>, 단 <b><i>c</i> ≠ 0</b>. 0개의 묶음으로 나누는 건 뜻이 없으니까.' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 일차방정식 풀기와 이항(Lv4), 연립방정식(Lv5), 일차부등식에서 음수를 곱하면 부등호가 뒤집히는 이유(Lv5)')
    );
    pickSym(null);
  }

  M.concepts['L4-04'] = {
    prereq: ['L1-04', 'L2-03'],
    steps: {
      hook: { goal: '생활 속 질문에서 출발해. 정답보다 “어떻게 알 수 있을까?”가 중요해.', render: hook },
      concrete: { goal: '추를 직접 올리고 내려 봐. 저울이 언제 수평을 지키고 언제 기울까?', render: concrete },
      pictorial: { goal: '저울과 식이 함께 바뀌는 걸 보며, 수평을 지키는 규칙을 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! a = b → a + c = b + c의 각 문자가 저울의 무엇인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “등식에서 양변에 같은 수를 더하거나 빼도 된다는 게 왜 당연해? 한쪽에만 하면 왜 안 돼?”라고 물어. 저울로 설명해 줘.',
      starter: '등식은 수평인 저울이랑 같아…',
      keyIdeas: [
        '등식은 수평인 양팔 저울처럼 양쪽 값이 같다는 뜻이다',
        '양쪽에 똑같이 더하거나 빼거나 곱하거나 나누면 수평(등식)이 유지되고, 한쪽에만 하면 깨진다',
        '0으로는 나눌 수 없으므로 양쪽을 나눌 때는 0이 아닌 수로 나눠야 한다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'choice', q: 'a = b일 때, 항상 옳다고 할 수 <b>없는</b> 것은?', options: ['a + 3 = b + 3', 'a − 5 = b − 5', '3a = 3b', 'a + 2 = b − 2'], answer: 3, hint: '양쪽에 “똑같은” 일을 했는지 봐.', why: '왼쪽엔 +2, 오른쪽엔 −2. 다른 일을 했으니 저울이 기울어 (a + 2가 4만큼 더 커)' },
      { id: 'p2', badge: 'calc', type: 'num', q: 'x + 7 = 12에서 x만 남기려면 양쪽에서 똑같이 얼마를 빼야 할까?', answer: 7, hint: 'x 옆에 붙은 것을 없애려면?', why: '양쪽에서 7을 빼면 x = 12 − 7 = 5' },
      { id: 'p3', badge: 'calc', type: 'num', q: 'x ÷ 3 = 4의 양쪽에 3을 곱하면 x는?', answer: 12, hint: '(x ÷ 3) × 3 = x', why: 'x ÷ 3 × 3 = 4 × 3 → x = 12' },
      { id: 'p4', badge: 'calc', type: 'num', q: '3x = 21의 양쪽을 3으로 나누면 x는?', answer: 7, hint: '상자 3개 = 추 21개. 똑같이 세 묶음으로 나눠.', why: '3x ÷ 3 = 21 ÷ 3 → x = 7' },
      { id: 'p5', badge: 'apply', type: 'num', q: '서현이가 감자를 안고 재면 52.5 kg, 혼자 재면 48.3 kg이야. 감자는 몇 kg?', answer: 4.2, unit: 'kg', hint: '(서현 + 감자) = 52.5의 양쪽에서 서현이 몸무게를 빼.', why: '감자 = 52.5 − 48.3 = 4.2 kg' },
      { id: 'p6', badge: 'apply', type: 'num', q: '저울 왼쪽에 똑같은 사과 3개와 100 g 추, 오른쪽에 400 g 추를 올렸더니 수평이었어. 사과 하나는 몇 g?', answer: 100, unit: 'g', hint: '양쪽에서 100 g을 덜고, 남은 것을 3으로 나눠.', why: '3 × 사과 + 100 = 400 → 3 × 사과 = 300 → 사과 = 100 g' },
      { id: 'p7', badge: 'apply', type: 'num', q: '빈 상자에 똑같은 책 4권을 넣었더니 2.6 kg, 책 1권을 꺼냈더니 2.1 kg이 됐어. 빈 상자는 몇 kg?', answer: 0.6, unit: 'kg', hint: '책 1권 = 2.6 − 2.1. 그다음 2.6에서 책 4권을 빼.', why: '책 1권 = 0.5 kg → 상자 = 2.6 − 4 × 0.5 = 0.6 kg' },
    ],
  };
})();
