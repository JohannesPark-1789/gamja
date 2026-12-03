/* Lv7-8 집합과 명제: 드모르간 법칙 */
(function () {
  const { h, s } = M;

  const CSS = `
.sl-u { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.sl-ring { fill: none; stroke-width: 3; pointer-events: none; }
.sl-ring.a { stroke: var(--A); } .sl-ring.b { stroke: var(--B); }
.sl-reg { fill: transparent; stroke: none; cursor: pointer; transition: fill .15s; }
.sl-reg.on { fill: var(--hi); fill-opacity: .35; }
.sl-reg.N { fill-rule: evenodd; }
.sl-name { font: 700 16px var(--font-ui); pointer-events: none; }
.sl-name.a { fill: var(--A); } .sl-name.b { fill: var(--B); } .sl-name.u { fill: var(--muted); font-size: 14px; }
.sl-chip circle { fill: var(--card); stroke: var(--ink); stroke-width: 2.5; }
.sl-chip text { font: 700 13px var(--font-ui); pointer-events: none; }
.sl-chip.ok circle { stroke: var(--ok); fill: var(--ok-soft); }
.sl-chip.dragging circle { stroke-width: 4; }
.sl-chip.shake { animation: sl-shake .4s; }
@keyframes sl-shake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.sl-tray { fill: none; stroke: var(--line); stroke-width: 2; stroke-dasharray: 6 5; }
.sl-cnt { font: 700 22px var(--font-math); pointer-events: none; }
.sl-tbl td { cursor: default; }
.sl-tbl tr.ok td { color: var(--ok); font-weight: 600; }
.sl-grid { border-collapse: collapse; font-size: 15px; }
.sl-grid th, .sl-grid td { border: 1px solid var(--line); padding: 6px 8px; text-align: center; }
.sl-grid th { background: var(--paper); font-weight: 600; white-space: nowrap; }
.sl-grid td { cursor: pointer; min-width: 4.4em; height: 46px; }
.sl-grid td.on { background: var(--hi-soft); outline: 2px solid var(--hi); outline-offset: -2px; font-weight: 700; }
.sl-task { font-size: 18px; }
.sl-task .formula { font-size: 26px; }
.sl-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.sl-done-list { margin: 0; padding-left: 1.2em; font-size: 15px; color: var(--muted); }
.sl-f [data-sym="lhs"] { color: var(--hi); }
.sl-f [data-sym="Ac"] { color: var(--A); }
.sl-f [data-sym="Bc"] { color: var(--B); }
.sl-f [data-sym="cap"] { color: var(--C); }
.linkfig .sl-reg { fill: var(--line); fill-opacity: .25; }
.linkfig .sl-reg.lit { fill: var(--hi); fill-opacity: .4; }
.sl-pq .q { fill: var(--fill-c); stroke: var(--C); stroke-width: 2.5; }
.sl-pq .p { fill: var(--fill-b); stroke: var(--B); stroke-width: 2.5; }
.sl-pq text { font: 700 15px var(--font-ui); }
.sl-pq .lp { fill: var(--B); } .sl-pq .lq { fill: var(--C); } .sl-pq .lu { fill: var(--muted); }
.sl-pq-wrap { max-width: 360px; }
`;
  if (!document.getElementById('sl-style')) document.head.append(h('style', { id: 'sl-style', text: CSS }));

  /** 벤 다이어그램 기하: 4개 영역(AB, A만, B만, 둘 다 아님)의 path */
  const venn = ({ x0, y0, x1, y1, c1, c2, cy, r }) => {
    const hh = Math.sqrt(r * r - ((c2 - c1) / 2) ** 2);
    const ix = (c1 + c2) / 2;
    const T = `${ix} ${cy - hh}`,
      B = `${ix} ${cy + hh}`;
    const paths = {
      AB: `M${T} A${r} ${r} 0 0 1 ${B} A${r} ${r} 0 0 1 ${T} Z`,
      A: `M${T} A${r} ${r} 0 1 0 ${B} A${r} ${r} 0 0 1 ${T} Z`,
      B: `M${T} A${r} ${r} 0 1 1 ${B} A${r} ${r} 0 0 0 ${T} Z`,
      N: `M${x0} ${y0} H${x1} V${y1} H${x0} Z M${T} A${r} ${r} 0 1 0 ${B} A${r} ${r} 0 1 0 ${T} Z`,
    };
    const inA = (x, y) => Math.hypot(x - c1, y - cy) <= r;
    const inB = (x, y) => Math.hypot(x - c2, y - cy) <= r;
    const inU = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
    const region = (x, y) => (!inU(x, y) ? null : inA(x, y) && inB(x, y) ? 'AB' : inA(x, y) ? 'A' : inB(x, y) ? 'B' : 'N');
    const draw = (extraReg = {}) => [
      s('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 10, class: 'sl-u' }),
      ...['N', 'A', 'B', 'AB'].map((k) => s('path', { d: paths[k], class: 'sl-reg ' + k, 'data-reg': k, ...(extraReg[k] || {}) })),
      s('circle', { cx: c1, cy, r, class: 'sl-ring a' }),
      s('circle', { cx: c2, cy, r, class: 'sl-ring b' }),
    ];
    return { paths, region, draw };
  };
  const G = { x0: 10, y0: 10, x1: 390, y1: 255, c1: 150, c2: 250, cy: 140, r: 95 };
  const REG_WORD = { AB: '강아지 O · 고양이 O', A: '강아지 O · 고양이 X', B: '강아지 X · 고양이 O', N: '강아지 X · 고양이 X' };
  const labels = () => [
    s('text', { x: 92, y: 36, 'text-anchor': 'middle', class: 'sl-name a' }, 'A 강아지'),
    s('text', { x: 308, y: 36, 'text-anchor': 'middle', class: 'sl-name b' }, 'B 고양이'),
    s('text', { x: 22, y: 246, class: 'sl-name u' }, 'U 우리 반'),
  ];

  /* ① 궁금증 */
  function hook(el, ctx) {
    const V = venn(G);
    const svg = s('svg', { viewBox: '0 0 400 265', class: 'illus', role: 'img', 'aria-label': '강아지와 고양이를 좋아하는 친구의 벤 다이어그램' }, V.draw(), labels());
    el.append(
      h('p', { class: 'lead' }, '반에서 설문을 했어. “강아지 좋아하는 사람 손!”, “고양이 좋아하는 사람 손!” 두 번 다 손을 안 든 친구는 누구일까?'),
      h('figure', { class: 'fig', style: { maxWidth: '460px' } }, svg),
      h('p', null, '선생님이 “강아지 또는 고양이를 좋아하는 사람은 앞으로 나와”라고 했어. 그럼 자리에 남은 친구들은 어떤 친구들일까? 말로 하면 헷갈리는데, 그림으로 보면 한눈에 보여.')
    );
    M.predict(el, ctx, 'guess', '“강아지 또는 고양이를 좋아한다”의 반대말은?', ['강아지도 고양이도 안 좋아한다', '강아지 또는 고양이를 안 좋아한다', '강아지는 안 좋아하고 고양이는 좋아한다']);
  }

  /* ② 만지기: 친구 칩을 벤 다이어그램의 알맞은 칸으로 */
  const FRIENDS = [
    ['민지', 1, 1],
    ['지우', 1, 0],
    ['하준', 0, 1],
    ['서연', 1, 1],
    ['도윤', 0, 0],
    ['예린', 1, 0],
    ['시우', 0, 1],
    ['하은', 1, 0],
  ];
  const regOf = ([, d, c]) => (d && c ? 'AB' : d ? 'A' : c ? 'B' : 'N');

  function concrete(el, ctx) {
    const V = venn(G);
    const svg = s('svg', { viewBox: '0 0 400 330', class: 'illus', role: 'img', 'aria-label': '친구 이름 칩을 벤 다이어그램에 놓기' });
    svg.append(...V.draw(), ...labels(), s('rect', { x: 10, y: 268, width: 380, height: 56, rx: 12, class: 'sl-tray' }));
    const counts = s('g');
    svg.append(counts);
    const home = (i) => [36 + i * 46.8, 296];
    const st = FRIENDS.map((f, i) => ({ pos: home(i), ok: false }));
    const chips = FRIENDS.map((f, i) => {
      const g = s('g', { class: 'sl-chip' }, s('circle', { r: 20 }), s('text', { y: 5, 'text-anchor': 'middle' }, f[0]));
      return g;
    });
    svg.append(...chips);
    const tbl = h('table', { class: 'vt sl-tbl' });
    const msg = h('div', { class: 'readout' }, '이름 칩을 끌어서 알맞은 칸에 놓아 봐. 표에 친구들의 대답이 있어.');
    const q = h('div', { class: 'checkpoint', hidden: true });

    function drawTable() {
      tbl.replaceChildren(
        h('tr', null, h('th', null, '이름'), h('th', null, '강아지'), h('th', null, '고양이')),
        ...FRIENDS.map((f, i) => h('tr', { class: st[i].ok ? 'ok' : '' }, h('td', null, f[0]), h('td', null, f[1] ? 'O' : 'X'), h('td', null, f[2] ? 'O' : 'X')))
      );
    }
    const SLOTS = { A: [[75, 125], [85, 175], [120, 205]], AB: [[200, 120], [200, 165]], B: [[315, 120], [310, 170]], N: [[365, 235]] };
    function place() {
      const used = { A: 0, AB: 0, B: 0, N: 0 };
      st.forEach((x, i) => {
        if (!x.ok) return;
        const k = regOf(FRIENDS[i]);
        x.pos = SLOTS[k][used[k]++].slice();
      });
      chips.forEach((g, i) => {
        g.setAttribute('transform', `translate(${st[i].pos[0]} ${st[i].pos[1]})`);
        g.classList.toggle('ok', st[i].ok);
      });
      const all = st.every((x) => x.ok);
      counts.replaceChildren();
      if (all) {
        const n = (k) => FRIENDS.filter((f) => regOf(f) === k).length;
        counts.append(
          s('text', { x: 118, y: 82, class: 'sl-cnt a', 'text-anchor': 'middle' }, `${n('A')}명`),
          s('text', { x: 200, y: 210, class: 'sl-cnt', 'text-anchor': 'middle' }, `${n('AB')}명`),
          s('text', { x: 285, y: 82, class: 'sl-cnt b', 'text-anchor': 'middle' }, `${n('B')}명`),
          s('text', { x: 362, y: 204, class: 'sl-cnt', 'text-anchor': 'middle' }, `${n('N')}명`)
        );
      }
    }
    chips.forEach((g, i) => {
      let off = [0, 0];
      M.draggable(g, svg, {
        onStart: (p) => {
          off = [st[i].pos[0] - p.x, st[i].pos[1] - p.y];
        },
        onMove: (p) => {
          st[i].pos = [M.clamp(p.x + off[0], 20, 380), M.clamp(p.y + off[1], 20, 310)];
          st[i].ok = false;
          place();
          drawTable();
        },
        onEnd: () => {
          const [x, y] = st[i].pos;
          const reg = V.region(x, y);
          const f = FRIENDS[i];
          if (!reg) {
            st[i].pos = home(i);
          } else if (reg === regOf(f)) {
            st[i].ok = true;
            msg.innerHTML = `좋아! <b>${f[0]}</b>는 ${REG_WORD[reg]} → ${reg === 'AB' ? '두 원이 겹치는 곳' : reg === 'N' ? '두 원 바깥, 우리 반 안' : reg === 'A' ? '파란 원에만' : '주황 원에만'}.`;
          } else {
            msg.innerHTML = `<b>${f[0]}</b>는 ${REG_WORD[regOf(f)]}야. 강아지를 좋아하면 파란 원 <b>안</b>, 고양이를 좋아하면 주황 원 <b>안</b>이야. 둘 다면?`;
            st[i].pos = home(i);
            g.classList.add('shake');
            setTimeout(() => g.classList.remove('shake'), 400);
          }
          place();
          drawTable();
          if (st.every((x) => x.ok)) {
            msg.innerHTML = '다 놓았어! 이제 칸마다 몇 명인지 세어 봐.';
            q.hidden = false;
          }
        },
      });
    });

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '강아지를 좋아하는 친구는 5명, 고양이를 좋아하는 친구는 4명. 그럼 “강아지 ', h('b', null, '또는'), ' 고양이를 좋아하는 친구”는 몇 명?'),
      h(
        'div',
        { class: 'options' },
        ['9명 (5 + 4)', '7명', '2명'].map((o, i) =>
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
                    ? '맞아! 두 원 안을 모두 세면 3 + 2 + 2 = 7명. 그냥 5 + 4 = 9로 하면 겹친 2명(민지, 서연)을 두 번 센 거야. 그리고 둘 다 아닌 친구는 바깥의 도윤이 1명. 8 − 7 = 1!'
                    : i === 0
                      ? '민지랑 서연이를 세어 봐. 파란 원에서도 세고 주황 원에서도 셌지? 두 번 센 거야.'
                      : '2명은 “둘 다” 좋아하는 친구야. “또는”은 하나라도 좋아하면 들어가.';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '파란 원은 강아지를 좋아하는 친구들, 주황 원은 고양이를 좋아하는 친구들, 네모는 우리 반 전체야. 친구 이름 칩을 알맞은 칸에 끌어다 놓아 봐.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, msg, h('div', { class: 'table-wrap' }, tbl))),
      q
    );
    drawTable();
    place();
  }

  /* ③ 보기: 영역 색칠하기 (벤 다이어그램 ↔ 2×2 표 ↔ 말) */
  const TASKS = [
    { f: 'A ∩ B', w: '강아지도 좋아하고 고양이도 좋아하는 친구', t: ['AB'] },
    { f: '(A ∪ B)ᶜ', w: '“강아지 또는 고양이를 좋아한다”가 아닌 친구', t: ['N'] },
    { f: 'Aᶜ ∩ Bᶜ', w: '강아지를 안 좋아하고, 고양이도 안 좋아하는 친구', t: ['N'], same: 1 },
    { f: '(A ∩ B)ᶜ', w: '“둘 다 좋아한다”가 아닌 친구', t: ['A', 'B', 'N'] },
    { f: 'Aᶜ ∪ Bᶜ', w: '강아지를 안 좋아하거나, 고양이를 안 좋아하는 친구', t: ['A', 'B', 'N'], same: 3 },
  ];
  function pictorial(el, ctx) {
    const V = venn(G);
    const svg = s('svg', { viewBox: '0 0 400 265', class: 'illus', role: 'img', 'aria-label': '칸을 눌러 색칠하는 벤 다이어그램' }, V.draw(), labels());
    const on = new Set();
    let ti = 0;
    let missionDone = !!ctx.rec.badges.draw;
    const task = h('div', { class: 'mission sl-task' });
    const grid = h('table', { class: 'sl-grid' });
    const words = h('div', { class: 'readout' });
    const doneList = h('ol', { class: 'sl-done-list' });
    const check = h('button', { class: 'btn primary', type: 'button' }, '확인');
    const clear = h('button', { class: 'btn ghost', type: 'button' }, '지우기');
    const fb = h('p', { class: 'feedback' });

    const toggle = (k) => {
      on.has(k) ? on.delete(k) : on.add(k);
      fb.className = 'feedback';
      fb.textContent = '';
      draw();
    };
    svg.querySelectorAll('.sl-reg').forEach((p) => p.addEventListener('click', () => toggle(p.dataset.reg)));

    function draw() {
      svg.querySelectorAll('.sl-reg').forEach((p) => p.classList.toggle('on', on.has(p.dataset.reg)));
      const cell = (k) => h('td', { class: on.has(k) ? 'on' : '', onclick: () => toggle(k) }, on.has(k) ? '색칠' : '');
      grid.replaceChildren(
        h('tr', null, h('th', null, ''), h('th', { class: 'b' }, '고양이 O'), h('th', { class: 'b' }, '고양이 X')),
        h('tr', null, h('th', { class: 'a' }, '강아지 O'), cell('AB'), cell('A')),
        h('tr', null, h('th', { class: 'a' }, '강아지 X'), cell('B'), cell('N'))
      );
      words.innerHTML = on.size ? '색칠한 칸: ' + ['AB', 'A', 'B', 'N'].filter((k) => on.has(k)).map((k) => `<b>${REG_WORD[k]}</b>`).join(', ') : '아직 색칠한 칸이 없어. 벤 다이어그램이나 표의 칸을 눌러 봐.';
      if (missionDone && ti >= TASKS.length) {
        task.innerHTML = '<b>미션 완료!</b> 다섯 식을 모두 색칠했어. 드모르간 법칙 두 개를 직접 찾아낸 거야.';
      } else {
        const T = TASKS[Math.min(ti, TASKS.length - 1)];
        task.innerHTML = `<b>미션 ${ti + 1}/${TASKS.length}</b> 이 식이 나타내는 칸을 색칠해 봐.<div class="formula">${T.f}</div><span class="small">${T.w}</span>`;
      }
    }
    check.addEventListener('click', () => {
      if (ti >= TASKS.length) return;
      const T = TASKS[ti];
      const ok = T.t.length === on.size && T.t.every((k) => on.has(k));
      if (!ok) {
        fb.className = 'feedback no';
        fb.innerHTML =
          T.f.includes('ᶜ') && !T.f.startsWith('(')
            ? '힌트: Aᶜ는 “파란 원 바깥 전부”, Bᶜ는 “주황 원 바깥 전부”야. ∩은 둘 다 겹치는 곳, ∪은 하나라도 걸리는 곳.'
            : T.f.startsWith('(')
              ? '힌트: 괄호 안을 먼저 마음속으로 칠하고, ᶜ는 그 <b>나머지 전부</b>를 칠하는 거야.'
              : '힌트: ∩은 두 원이 <b>겹치는</b> 곳이야.';
        return;
      }
      fb.className = 'feedback ok';
      fb.innerHTML = T.same != null ? `맞아! 그런데 이거, 미션 ${T.same + 1}의 <b>${TASKS[T.same].f}</b>와 똑같은 칸이지? 식은 달라도 같은 집합이야!` : '맞았어!';
      doneList.append(h('li', null, `${T.f} = ${['AB', 'A', 'B', 'N'].filter((k) => on.has(k)).map((k) => REG_WORD[k]).join(', ')}`));
      ti++;
      on.clear();
      if (ti >= TASKS.length && !missionDone) {
        missionDone = true;
        ctx.award('draw');
      }
      if (ti >= TASKS.length) missionDone = true;
      draw();
      M.polish(el);
    });
    clear.addEventListener('click', () => {
      on.clear();
      draw();
    });

    el.append(
      h('p', { class: 'lead' }, '벤 다이어그램의 칸이나 오른쪽 표의 칸을 눌러 색칠해 봐. 둘은 연결돼 있어. 식이 말하는 칸을 칠하고 확인을 눌러.'),
      h(
        'div',
        { class: 'split' },
        h('figure', { class: 'fig' }, svg),
        h('div', { class: 'controls' }, task, h('div', { class: 'table-wrap' }, grid), words, h('div', { class: 'sl-btns' }, check, clear), fb, doneList)
      )
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula sl-f',
      html: '<span data-sym="lhs">(<i>A</i> ∪ <i>B</i>)<sup>c</sup></span> = <span data-sym="Ac"><i>A</i><sup>c</sup></span> <span data-sym="cap">∩</span> <span data-sym="Bc"><i>B</i><sup>c</sup></span>',
    });
    const V = venn(G);
    const fig = s(
      'svg',
      { viewBox: '0 0 400 265', class: 'illus linkfig', role: 'img', 'aria-label': '드모르간 법칙을 보여 주는 벤 다이어그램' },
      V.draw({ N: { 'data-sym': 'lhs Ac Bc cap' }, A: { 'data-sym': 'Bc' }, B: { 'data-sym': 'Ac' }, AB: { 'data-sym': 'none' } }),
      labels()
    );
    const note = h('p', { class: 'sym-note' }, '공식의 기호를 눌러 봐. 그림에서 어느 칸인지 빛날 거야.');
    const pick = M.linkSymbols(
      formula,
      fig,
      {
        lhs: '<b style="color:var(--hi)">(A ∪ B)ᶜ</b>: 두 원을 합친 것(A ∪ B)의 <b>바깥</b>. 강아지도 고양이도 아닌 칸 하나뿐이야.',
        Ac: '<b class="a">Aᶜ</b>: 파란 원 바깥 전부 = 강아지를 안 좋아하는 친구. 주황 원의 오른쪽 조각도 들어가!',
        Bc: '<b class="b">Bᶜ</b>: 주황 원 바깥 전부 = 고양이를 안 좋아하는 친구.',
        cap: '<b class="c">∩</b>: Aᶜ과 Bᶜ이 <b>겹치는</b> 곳. 둘이 겹치는 곳은 결국 두 원 바깥 칸 하나 → 왼쪽과 똑같아!',
      },
      note
    );

    const pq = s(
      'svg',
      { viewBox: '0 0 360 180', class: 'illus sl-pq', role: 'img', 'aria-label': '집합 P가 집합 Q 안에 들어 있는 그림' },
      s('rect', { x: 6, y: 6, width: 348, height: 168, rx: 10, class: 'sl-u' }),
      s('ellipse', { cx: 200, cy: 92, rx: 130, ry: 72, class: 'q' }),
      s('ellipse', { cx: 160, cy: 100, rx: 60, ry: 40, class: 'p' }),
      s('text', { x: 160, y: 106, 'text-anchor': 'middle', class: 'lp' }, 'P 감자'),
      s('text', { x: 280, y: 96, 'text-anchor': 'middle', class: 'lq' }, 'Q 강아지'),
      s('text', { x: 18, y: 164, class: 'lu' }, '동물 전체')
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 0
          ? '궁금증 단계에서 “강아지도 고양이도 안 좋아한다”를 골랐지? 정답! (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ. “또는”의 반대는 “둘 다 아님”이야.'
          : '궁금증 단계의 답은 “강아지도 고양이도 안 좋아한다”야. “또는”을 뒤집으면 “그리고”가 돼: (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ. 보기 단계에서 미션 2와 3이 같은 칸이었지?';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '“A ', h('b', null, '또는'), ' B”가 ', h('b', { style: { color: 'var(--hi)' } }, '아닌 것'), '은 ', h('b', { class: 'a' }, 'A가 아니고'), ' ', h('b', { class: 'c' }, '그리고'), ' ', h('b', { class: 'b' }, 'B도 아닌 것'), '이다. ', h('b', null, '부정하면 ∪와 ∩가 서로 바뀐다'), '.'),
      h('h3', null, '드모르간 법칙 두 쌍둥이'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '<span class="formula inline">(<i>A</i> ∪ <i>B</i>)<sup>c</sup> = <i>A</i><sup>c</sup> ∩ <i>B</i><sup>c</sup></span> “또는”의 부정 = “둘 다 아님”' }),
        h('li', { html: '<span class="formula inline">(<i>A</i> ∩ <i>B</i>)<sup>c</sup> = <i>A</i><sup>c</sup> ∪ <i>B</i><sup>c</sup></span> “둘 다”의 부정 = “하나라도 아님”' }),
        h('li', { html: '개수 세기: <span class="formula inline"><i>n</i>(<i>A</i> ∪ <i>B</i>) = <i>n</i>(<i>A</i>) + <i>n</i>(<i>B</i>) − <i>n</i>(<i>A</i> ∩ <i>B</i>)</span> (겹친 건 한 번 빼기)' })
      ),
      h('h3', null, '명제 “p이면 q이다” = 집합이 쏙 들어가기'),
      h('div', { class: 'split' }, h('figure', { class: 'fig sl-pq-wrap' }, pq), h(
        'div',
        { class: 'controls' },
        h('p', null, '“감자이면 강아지이다”가 참인 이유: 감자들의 집합 ', h('b', { class: 'b' }, 'P'), '가 강아지들의 집합 ', h('b', { class: 'c' }, 'Q'), ' 안에 쏙 들어 있으니까. ', h('span', { class: 'formula inline', html: '<i>P</i> ⊂ <i>Q</i>' })),
        h('p', null, h('b', null, '대우'), ': “강아지가 아니면 감자가 아니다.” 초록 바깥(Qᶜ)은 주황 바깥(Pᶜ) 안에 들어 있으니 이것도 참. ', h('span', { class: 'formula inline', html: '<i>Q</i><sup>c</sup> ⊂ <i>P</i><sup>c</sup>' }), ' 원래 명제와 대우는 언제나 참·거짓이 같아.'),
        h('p', { class: 'muted small' }, '조심! 역 “강아지이면 감자이다”는 거짓이야. 강아지가 다 감자는 아니잖아.')
      )),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 경우의 수를 셀 때 겹친 것 빼기(순열과 조합 L7-09), 조건부확률 P(A|B)(Lv10)에서도 벤 다이어그램이 계속 나와.')
    );
    pick(null);
  }

  M.concepts['L7-08'] = {
    prereq: ['L5-10'],
    steps: {
      hook: { goal: '반 친구 설문에서 출발해. “또는”의 반대말은 뭘까?', render: hook },
      concrete: { goal: '친구 이름 칩을 직접 옮겨서 벤 다이어그램의 칸이 무슨 뜻인지 손으로 익혀.', render: concrete },
      pictorial: { goal: '식이 말하는 칸을 색칠해 봐. 서로 다른 식이 같은 칸이 되는 순간을 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 공식 등장! 드모르간 법칙의 기호가 그림의 어느 칸인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ 이게 왜 맞아? ∪가 왜 ∩로 바뀌어?”라고 물어. 벤 다이어그램이나 강아지·고양이 예로 설명해 줘. “p이면 q”와 대우도 집합으로 말해 봐.',
      starter: '강아지 또는 고양이를 좋아하는 친구가 아니라는 건…',
      keyIdeas: [
        'A ∪ B는 하나라도 속하는 것이라서, 그 바깥은 A에도 B에도 속하지 않는 것, 즉 Aᶜ과 Bᶜ의 공통부분이다',
        '반대로 A ∩ B는 둘 다 속하는 것이라서, 그것이 아니면 둘 중 하나라도 빠진 것, 즉 Aᶜ ∪ Bᶜ이다 (부정하면 ∪와 ∩가 바뀐다)',
        '“p이면 q”가 참이라는 것은 P ⊂ Q라는 뜻이고, 그러면 Qᶜ ⊂ Pᶜ이라서 대우도 항상 참이다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: 'n(A) = 12, n(B) = 9, n(A ∩ B) = 4일 때, n(A ∪ B)는?', answer: 17, hint: '겹친 부분을 두 번 셌으니 한 번 빼.', why: '12 + 9 − 4 = 17' },
      { id: 'p2', badge: 'calc', type: 'num', q: 'U = {1, 2, …, 10}, A = {2, 4, 6, 8, 10}, B = {3, 6, 9}일 때, (A ∪ B)ᶜ의 원소의 개수는?', answer: 3, hint: 'Aᶜ ∩ Bᶜ: 짝수도 아니고 3의 배수도 아닌 수', why: 'A ∪ B = {2, 3, 4, 6, 8, 9, 10} 이니까 나머지는 {1, 5, 7}, 3개' },
      { id: 'p3', badge: 'calc', type: 'choice', q: '(A ∩ B)ᶜ와 같은 집합은?', options: ['Aᶜ ∪ Bᶜ', 'Aᶜ ∩ Bᶜ', 'A ∪ B', 'Aᶜ ∩ B'], answer: 0, why: '드모르간: 부정하면 ∩가 ∪로 바뀌고 각각에 ᶜ가 붙어.' },
      {
        id: 'p4',
        badge: 'calc',
        type: 'choice',
        q: '명제 “x = 2이면 x² = 4이다”의 대우는?',
        options: ['x² ≠ 4이면 x ≠ 2이다', 'x² = 4이면 x = 2이다', 'x ≠ 2이면 x² ≠ 4이다', 'x = 2이면 x² ≠ 4이다'],
        answer: 0,
        why: '대우는 순서를 바꾸고 둘 다 부정: “q가 아니면 p가 아니다”. 원래 명제가 참이니 대우도 참.',
      },
      { id: 'p5', badge: 'apply', type: 'num', q: '우리 반 30명 중 강아지를 좋아하는 학생 18명, 고양이를 좋아하는 학생 12명, 둘 다 좋아하는 학생 7명이야. 둘 다 안 좋아하는 학생은 몇 명?', answer: 7, unit: '명', hint: '먼저 “강아지 또는 고양이”를 구해.', why: '18 + 12 − 7 = 23명이 하나라도 좋아해. 30 − 23 = 7명' },
      {
        id: 'p6',
        badge: 'apply',
        type: 'choice',
        q: '“비가 오면 땅이 젖는다”가 참일 때, 반드시 참인 것은?',
        options: ['땅이 젖지 않았으면 비가 오지 않았다', '땅이 젖었으면 비가 왔다', '비가 오지 않으면 땅이 젖지 않는다'],
        answer: 0,
        why: '대우는 원래 명제와 참·거짓이 같아. 땅은 물을 뿌려도 젖으니 나머지 둘은 꼭 참은 아니야.',
      },
      {
        id: 'p7',
        badge: 'apply',
        type: 'choice',
        q: '“수학과 영어 둘 다 80점 이상이면 상품”이래. 상품을 못 받는 경우를 바르게 말한 것은?',
        options: ['수학 또는 영어 중 하나라도 80점 미만', '수학과 영어 둘 다 80점 미만', '수학이 80점 미만'],
        answer: 0,
        why: '(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ. “둘 다”의 반대는 “하나라도 아님”이야.',
      },
    ],
  };
})();
