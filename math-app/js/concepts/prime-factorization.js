/* Lv4-1 소인수분해 12 = 2² × 3 */
(function () {
  const { h, s } = M;

  const CSS = `
.pf-q[hidden] { display: none; }
.pf-edge { stroke: var(--muted); stroke-width: 2; }
.pf-node circle { fill: var(--card); stroke: var(--ink); stroke-width: 2.5; }
.pf-node text { font: 600 20px var(--font-math); fill: var(--ink); text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.pf-node.can { cursor: pointer; }
.pf-node.can circle { fill: var(--hi-soft); stroke: var(--hi); stroke-dasharray: 6 4; }
.pf-node.sel circle { stroke-width: 4.5; stroke-dasharray: none; }
.pf-node.prime circle { fill: var(--fill-c); stroke: var(--C); }
.pf-node.prime text { fill: var(--C); }
.pf-tap { font-size: 12px; font-weight: 700; fill: var(--hi); text-anchor: middle; pointer-events: none; }
.pf-pick { display: grid; gap: 8px; padding: 12px 14px; border-radius: 12px; border: 1.5px dashed var(--hi); }
.pf-pick[hidden] { display: none; }
.pf-pick .opt { font-family: var(--font-math); font-size: 19px; }
.pf-nums { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.pf-nums .opt { font-family: var(--font-math); font-size: 19px; min-width: 3em; }
.pf-ring { fill: none; stroke-width: 2.5; }
.pf-ring.a { stroke: var(--A); fill: var(--fill-a); fill-opacity: .35; }
.pf-ring.b { stroke: var(--B); fill: var(--fill-b); fill-opacity: .35; }
.pf-vlbl { font-size: 15px; font-weight: 700; text-anchor: middle; }
.pf-vlbl.a { fill: var(--A); } .pf-vlbl.b { fill: var(--B); } .pf-vlbl.m { fill: var(--hi); }
.pf-chip { cursor: pointer; }
.pf-chip circle { stroke-width: 2.5; fill: var(--card); stroke: var(--muted); }
.pf-chip text { font: 700 19px var(--font-math); text-anchor: middle; dominant-baseline: central; pointer-events: none; fill: var(--ink); }
.pf-chip.p2 circle { stroke: var(--A); } .pf-chip.p2 text { fill: var(--A); }
.pf-chip.p3 circle { stroke: var(--B); } .pf-chip.p3 text { fill: var(--B); }
.pf-chip.p5 circle { stroke: var(--C); } .pf-chip.p5 text { fill: var(--C); }
.pf-chip.p7 circle { stroke: var(--hi); } .pf-chip.p7 text { fill: var(--hi); }
.pf-chip.mid circle { fill: var(--hi-soft); stroke-width: 3.5; }
.pf-chip.shake { animation: pfshake .4s; }
@keyframes pfshake { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.pf-bags { display: flex; flex-wrap: wrap; gap: 6px; align-items: flex-start; }
.pf-bag { display: flex; flex-wrap: wrap; gap: 2px; padding: 5px; border-radius: 10px; border: 1.5px solid var(--line); background: var(--paper); align-content: flex-start; }
.pf-dot { width: 7px; height: 7px; border-radius: 50%; }
.pf-dot.a { background: var(--A); } .pf-dot.b { background: var(--B); border-radius: 2px; }
.pf-sh { background: var(--hi-soft); border-radius: 6px; padding: 0 .15em; color: var(--hi); }
.pf-hook rect.choc { fill: var(--fill-a); stroke: var(--A); stroke-width: 1.5; }
.pf-hook circle.candy { fill: var(--fill-b); stroke: var(--B); stroke-width: 1.5; }
.pf-hook text { font-size: 15px; font-weight: 700; text-anchor: middle; }
.pf-hook text.a { fill: var(--A); } .pf-hook text.b { fill: var(--B); }
.pf-row text { font: 600 22px var(--font-math); text-anchor: middle; }
@media (prefers-reduced-motion: reduce) { .pf-chip.shake { animation: none; } }
`;
  if (!document.getElementById('pf-style')) document.head.append(h('style', { id: 'pf-style', text: CSS }));

  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = (n) => String(n).split('').map((d) => SUP[+d]).join('');
  const isPrime = (n) => {
    if (n < 2) return false;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
    return true;
  };
  const factorize = (n) => {
    const out = [];
    for (let d = 2; n > 1; d++) while (n % d === 0) out.push(d), (n /= d);
    return out;
  };
  /** [2,2,3] → '2² × 3' */
  const powStr = (primes) => {
    const cnt = {};
    primes.forEach((p) => (cnt[p] = (cnt[p] || 0) + 1));
    return Object.keys(cnt)
      .map(Number)
      .sort((x, y) => x - y)
      .map((p) => (cnt[p] > 1 ? p + sup(cnt[p]) : String(p)))
      .join(' × ');
  };
  const prod = (arr) => arr.reduce((t, v) => t * v, 1);
  const pairsOf = (n) => {
    const out = [];
    for (let d = 2; d * d <= n; d++) if (n % d === 0) out.push([d, n / d]);
    return out;
  };
  const pick = (box, btn) => {
    box.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
    btn.classList.add('picked');
  };

  /* ① 궁금증 */
  function hook(el, ctx) {
    const choc = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) choc.push(s('rect', { x: 14 + c * 17, y: 36 + r * 17, width: 13, height: 13, rx: 2, class: 'choc' }));
    const candy = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) candy.push(s('circle', { cx: 222 + c * 15, cy: 34 + r * 15, r: 6, class: 'candy' }));
    el.append(
      h('p', { class: 'lead' }, '초콜릿 60개와 사탕 72개가 있어. 친구들에게 꾸러미를 만들어 주는데, 꾸러미마다 초콜릿도 똑같이, 사탕도 똑같이, 하나도 남김없이 넣고 싶어.'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '460px' } },
        s(
          'svg',
          { viewBox: '0 0 370 170', class: 'pf-hook', role: 'img', 'aria-label': '초콜릿 60개와 사탕 72개' },
          choc,
          candy,
          s('text', { x: 96, y: 20, class: 'a' }, '초콜릿 60개'),
          s('text', { x: 282, y: 20, class: 'b' }, '사탕 72개')
        )
      ),
      h('p', null, '꾸러미를 최대 몇 개까지 만들 수 있을까? 하나씩 나눠 보는 것 말고, 두 수를 “쪼개 보면” 바로 보이는 방법이 있어.')
    );
    M.predict(el, ctx, 'guess', '최대 몇 꾸러미?', ['6개', '12개', '24개', '30개']);
  }

  /* ② 만지기: 인수 나무 키우기 */
  function concrete(el, ctx) {
    const START = [12, 36, 60, 72, 90];
    let N = 60;
    let root, sel, history;
    const done = {}; // N → Set(나무 모양)
    const svgBox = h('figure', { class: 'fig' });
    const picker = h('div', { class: 'pf-pick', hidden: true });
    const readout = h('div', { class: 'readout' });
    const undoBtn = h('button', { class: 'btn ghost', type: 'button' }, '한 칸 되돌리기');
    const resetBtn = h('button', { class: 'btn ghost', type: 'button' }, '다른 방법으로 다시');
    const numRow = h('div', { class: 'pf-nums' }, h('span', { class: 'muted small' }, '키울 수'));
    const q = h('div', { class: 'checkpoint pf-q', hidden: true });

    const leaves = (n, out = []) => (n.kids ? n.kids.forEach((k) => leaves(k, out)) : out.push(n), out);
    const sig = (n) => (n.kids ? `(${sig(n.kids[0])},${sig(n.kids[1])})` : String(n.v));

    function reset() {
      root = { v: N, kids: null };
      sel = null;
      history = [];
      draw();
    }

    function draw() {
      const ls = leaves(root);
      let i = 0;
      let maxD = 0;
      const lay = (n, d) => {
        n.d = d;
        maxD = Math.max(maxD, d);
        if (!n.kids) n.x = i++;
        else {
          lay(n.kids[0], d + 1);
          lay(n.kids[1], d + 1);
          n.x = (n.kids[0].x + n.kids[1].x) / 2;
        }
      };
      lay(root, 0);
      const GAP = 66;
      const W = Math.max(320, 90 + (ls.length - 1) * GAP);
      const off = (W - (ls.length - 1) * GAP) / 2;
      const X = (n) => off + n.x * GAP;
      const Y = (n) => 40 + n.d * 76;
      const H = 80 + maxD * 76;
      const edges = [];
      const nodes = [];
      const walk = (n) => {
        if (n.kids)
          n.kids.forEach((k) => {
            edges.push(s('line', { x1: X(n), y1: Y(n), x2: X(k), y2: Y(k), class: 'pf-edge' }));
            walk(k);
          });
        const prime = isPrime(n.v);
        const can = !n.kids && !prime;
        nodes.push(
          s(
            'g',
            {
              class: 'pf-node' + (prime ? ' prime' : '') + (can ? ' can' : '') + (n === sel ? ' sel' : ''),
              onclick: can
                ? () => {
                    sel = n;
                    draw();
                  }
                : null,
            },
            s('circle', { cx: X(n), cy: Y(n), r: 24 }),
            s('text', { x: X(n), y: Y(n) }, n.v),
            can && n !== sel ? s('text', { x: X(n), y: Y(n) + 36, class: 'pf-tap' }, '톡!') : null
          )
        );
      };
      walk(root);
      svgBox.replaceChildren(s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': N + '의 인수 나무', style: { maxWidth: W * 1.25 + 'px' } }, edges, nodes));

      // 쪼개기 선택
      if (sel) {
        picker.hidden = false;
        picker.replaceChildren(
          h('p', null, h('b', null, sel.v), '을(를) 어떤 두 수의 곱으로 쪼갤까?'),
          h(
            'div',
            { class: 'options' },
            pairsOf(sel.v).map(([a, b]) =>
              h(
                'button',
                {
                  class: 'opt',
                  type: 'button',
                  onclick: () => {
                    sel.kids = [
                      { v: a, kids: null },
                      { v: b, kids: null },
                    ];
                    history.push(sel);
                    sel = null;
                    draw();
                  },
                },
                `${a} × ${b}`
              )
            )
          )
        );
      } else picker.hidden = true;

      const vals = ls.map((n) => n.v).sort((x, y) => x - y);
      const allPrime = vals.every(isPrime);
      undoBtn.disabled = !history.length;
      if (!history.length) readout.innerHTML = `주황 점선 동그라미를 톡 눌러서 <b>${N}</b>을 두 수의 곱으로 쪼개 봐. 초록 동그라미(소수)는 더 이상 안 쪼개져.`;
      else if (!allPrime) readout.innerHTML = `지금 잎: <b>${vals.join(' × ')}</b> = ${N}. 아직 쪼갤 수 있는 잎이 있어!`;
      else {
        const set = (done[N] = done[N] || new Set());
        set.add(sig(root));
        readout.innerHTML =
          `잎이 모두 소수!<br><b class="nw">${N} = ${vals.join(' × ')} = <span class="c">${powStr(vals)}</span></b>` +
          (set.size >= 2 ? `<br>${N}의 나무를 벌써 <b>${set.size}가지</b> 모양으로 키웠는데, 잎은 매번 똑같아.` : '<br>“다른 방법으로 다시”를 눌러 처음에 다른 쌍을 골라 봐.');
        q.hidden = false;
      }
      M.polish(readout);
    }

    undoBtn.addEventListener('click', () => {
      const n = history.pop();
      if (n) n.kids = null;
      sel = null;
      draw();
    });
    resetBtn.addEventListener('click', reset);
    START.forEach((n) =>
      numRow.append(
        h(
          'button',
          {
            class: 'opt' + (n === N ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              pick(numRow, e.currentTarget);
              N = n;
              reset();
            },
          },
          n
        )
      )
    );

    const ans = h('p', { class: 'feedback' });
    q.append(
      h('p', null, h('strong', null, '생각해 보기 '), '처음에 다른 쌍(예: 6 × 10 대신 4 × 15)으로 쪼개면, 마지막 소수 잎들은 어떻게 될까?'),
      h(
        'div',
        { class: 'options' },
        ['항상 똑같다', '쪼개는 방법마다 다르다', '큰 수일 때만 다르다'].map((o, i) =>
          h(
            'button',
            {
              class: 'opt',
              type: 'button',
              onclick: (e) => {
                pick(e.currentTarget.parentNode, e.currentTarget);
                ans.innerHTML =
                  i === 0
                    ? '맞아! 소수는 더 쪼갤 수 없는 “수의 원자”야. 어느 길로 쪼개도 결국 같은 원자 모음에 도착해. 그래서 소인수분해는 <b>딱 한 가지</b>야.'
                    : '직접 두 가지 방법으로 키워서 잎을 비교해 봐. 정말 달라지는지!';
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
      h('p', { class: 'lead' }, '수를 두 수의 곱으로 쪼개고, 또 쪼개고… 더 이상 안 쪼개질 때까지 인수 나무를 키워 보자.'),
      h('div', { class: 'split' }, svgBox, h('div', { class: 'controls' }, numRow, picker, readout, h('div', { class: 'row' }, undoBtn, resetBtn))),
      q
    );
    reset();
  }

  /* ③ 보기: 공통 소인수를 짝지어 최대공약수 찾기 */
  function pictorial(el, ctx) {
    const PAIRS = [
      [60, 72],
      [12, 18],
      [42, 56],
      [24, 90],
    ];
    let A, B, aRest, bRest, mid;
    let missionDone = !!ctx.rec.badges.draw;
    const svg = s('svg', { viewBox: '0 -12 420 268', class: 'pf-venn', role: 'img', 'aria-label': '두 수의 소인수 벤 다이어그램' });
    const mission = h('div', { class: 'mission' });
    const eqA = h('div', { class: 'formula eqline' });
    const eqB = h('div', { class: 'formula eqline' });
    const readout = h('div', { class: 'readout' });
    const bags = h('div', { class: 'pf-bags', 'aria-label': '꾸러미' });
    const bagCap = h('p', { class: 'muted small' });
    const pairRow = h('div', { class: 'pf-nums' }, h('span', { class: 'muted small' }, '두 수'));

    function load(a, b) {
      A = a;
      B = b;
      aRest = factorize(a);
      bRest = factorize(b);
      mid = [];
      draw();
    }
    const removeOne = (arr, p) => arr.splice(arr.indexOf(p), 1);

    function tapSide(p, side, g) {
      const other = side === 'a' ? bRest : aRest;
      if (other.includes(p)) {
        removeOne(aRest, p);
        removeOne(bRest, p);
        mid.push(p);
        mid.sort((x, y) => x - y);
        draw();
      } else {
        g.classList.remove('shake');
        void g.getBBox();
        g.classList.add('shake');
        readout.innerHTML = `${side === 'a' ? B : A}에는 짝이 될 <b>${p}</b>가 더 없어. 그래서 ${p}는 ${side === 'a' ? A : B}에만 있는 소인수야.`;
      }
    }
    function tapMid(p) {
      removeOne(mid, p);
      aRest.push(p);
      bRest.push(p);
      aRest.sort((x, y) => x - y);
      bRest.sort((x, y) => x - y);
      draw();
    }

    const chip = (p, x, y, cls, onTap) => {
      const g = s('g', { class: `pf-chip p${p} ${cls}`, role: 'button', 'aria-label': '소수 ' + p }, s('circle', { cx: x, cy: y, r: 19 }), s('text', { x, y }, p));
      g.style.transformOrigin = `${x}px ${y}px`;
      g.addEventListener('click', () => onTap(g));
      return g;
    };
    const place = (arr, cols, cls, onTap) => {
      const rows = Math.ceil(arr.length / cols.length);
      return arr.map((p, i) => {
        const r = Math.floor(i / cols.length);
        const c = i % cols.length;
        return chip(p, cols[c], 120 + (r - (rows - 1) / 2) * 46, cls, (g) => onTap(p, g));
      });
    };

    function draw() {
      const g = prod(mid);
      const common = aRest.filter((p, i) => bRest.includes(p));
      const complete = common.length === 0;
      svg.replaceChildren(
        ...[
        s('circle', { cx: 150, cy: 120, r: 116, class: 'pf-ring a' }),
        s('circle', { cx: 270, cy: 120, r: 116, class: 'pf-ring b' }),
        s('text', { x: 78, y: 10, class: 'pf-vlbl a' }, `${A}에만`),
        s('text', { x: 342, y: 10, class: 'pf-vlbl b' }, `${B}에만`),
        s('text', { x: 210, y: 246, class: 'pf-vlbl m' }, '둘 다 (공통)'),
        place(aRest, [72, 116], '', (p, el) => tapSide(p, 'a', el)),
        place(bRest, [304, 348], '', (p, el) => tapSide(p, 'b', el)),
        place(mid, [210], 'mid', (p) => tapMid(p)),
        ].flat()
      );
      const grp = mid.length ? `<span class="pf-sh">(${mid.join(' × ')})</span>` : '';
      const line = (n, rest) => `${n} = ${[grp, ...rest].filter(Boolean).join(' × ')}`;
      eqA.innerHTML = `<span class="a">${line(A, aRest)}</span>`;
      eqB.innerHTML = `<span class="b">${line(B, bRest)}</span>`;

      const lcm = g * prod(aRest) * prod(bRest);
      readout.innerHTML = !mid.length
        ? `두 수에 <b>모두</b> 들어 있는 소수를 찾아 톡 눌러 봐. 짝이 있으면 둘이 함께 가운데로 와.`
        : complete
          ? `공통 소인수를 다 모았어! 최대공약수 = <b class="c nw">${mid.join(' × ')} = ${g}</b><br>최소공배수 = 공통 × 나머지 전부 = <b>${lcm}</b>`
          : `가운데 곱 <b>${g}</b>로 두 수 모두 나누어떨어져. 그런데 아직 짝지을 수 있는 소수가 남았어!`;

      // 꾸러미 그림: g개 꾸러미, 하나에 A/g, B/g
      const per = (A + B) / g;
      const cols = Math.ceil(Math.sqrt(per * 1.6));
      bags.replaceChildren(
        ...Array.from({ length: g }, () =>
          h('div', { class: 'pf-bag', style: { width: cols * 9 + 12 + 'px' } }, Array.from({ length: A / g }, () => h('i', { class: 'pf-dot a' })), Array.from({ length: B / g }, () => h('i', { class: 'pf-dot b' })))
        )
      );
      bagCap.innerHTML = `꾸러미 <b>${g}</b>개 · 하나에 <span class="a">● ${A / g}</span>, <span class="b">■ ${B / g}</span>` + (complete && mid.length ? ' → 이보다 많이는 똑같이 못 나눠!' : '');

      if (!missionDone && A === 60 && B === 72 && complete) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 60과 72의 공통 소인수 2, 2, 3을 모아서 최대공약수 12를 찾았어. 다른 두 수도 해 봐.'
        : '<b>미션</b> 60과 72에 공통으로 들어 있는 소수를 <b>모두</b> 가운데로 모아서 최대공약수를 찾아 봐.';
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    PAIRS.forEach(([a, b], i) =>
      pairRow.append(
        h(
          'button',
          {
            class: 'opt' + (i === 0 ? ' picked' : ''),
            type: 'button',
            onclick: (e) => {
              pick(pairRow, e.currentTarget);
              load(a, b);
            },
          },
          `${a}, ${b}`
        )
      )
    );

    el.append(
      h('p', { class: 'lead' }, '두 수를 소수 조각으로 쪼개 놓았어. 두 수에 똑같이 들어 있는 소수를 눌러 가운데(공통)로 모아 봐. 꾸러미 그림도 함께 바뀌어.'),
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, pairRow, mission, eqA, eqB, readout)),
      h('div', { class: 'controls' }, bagCap, bags)
    );
    load(60, 72);
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html: '<span data-sym="a">12</span> = <span data-sym="b">2<sup>2</sup></span> × <span data-sym="c">3</span>',
    });
    const node = (x, y, v, sym, cls) => s('g', { class: 'pf-node ' + (cls || ''), 'data-sym': sym || null }, s('circle', { cx: x, cy: y, r: 24 }), s('text', { x, y }, v));
    const fig = s(
      'svg',
      { viewBox: '0 0 300 300', class: 'linkfig', role: 'img', 'aria-label': '12의 인수 나무' },
      s('line', { x1: 150, y1: 40, x2: 90, y2: 120, class: 'pf-edge' }),
      s('line', { x1: 150, y1: 40, x2: 210, y2: 120, class: 'pf-edge' }),
      s('line', { x1: 210, y1: 120, x2: 165, y2: 200, class: 'pf-edge' }),
      s('line', { x1: 210, y1: 120, x2: 255, y2: 200, class: 'pf-edge' }),
      node(150, 40, 12, 'a'),
      node(90, 120, 2, 'b', 'prime'),
      node(210, 120, 6, null),
      node(165, 200, 2, 'b', 'prime'),
      node(255, 200, 3, 'c', 'prime'),
      s('g', { class: 'pf-row' }, s('text', { x: 150, y: 275 }, s('tspan', { 'data-sym': 'b', style: 'fill: var(--B)' }, '2 × 2'), s('tspan', { 'data-sym': 'c', style: 'fill: var(--C)' }, ' × 3')))
    );
    const note = h('p', { class: 'sym-note' }, '식의 부분을 눌러 봐. 인수 나무에서 어디인지 빛날 거야.');
    const pickSym = M.linkSymbols(
      formula,
      fig,
      {
        a: '<b class="a">12</b>: 쪼개기 전의 수. 나무의 뿌리야.',
        b: '<b class="b">2²</b>: 소수 2가 잎에 <b>두 번</b> 나왔다는 뜻. 2 × 2를 줄여 쓴 것이고, 오른쪽 위 작은 2를 <b>지수</b>라고 해.',
        c: '<b class="c">3</b>: 소수 3이 잎에 한 번. 지수 1은 안 써.',
      },
      note
    );

    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “12개”를 골랐지? 정답! 60 = 2² × 3 × 5, 72 = 2³ × 3² 에서 공통 소인수 2² × 3 = 12. 꾸러미 하나에 초콜릿 5개, 사탕 6개야.'
          : '궁금증 단계의 꾸러미 답은 12개. 60 = 2² × 3 × 5, 72 = 2³ × 3² 에서 둘 다 가진 소인수만 곱하면 2² × 3 = 12. 꾸러미 하나에 초콜릿 5개, 사탕 6개.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig', style: { maxWidth: '340px' } }, fig)),
      h('h3', null, '이 식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, h('b', { class: 'a' }, '12'), '는 소수 ', h('b', { class: 'b' }, '2를 두 번'), ', 소수 ', h('b', { class: 'c' }, '3을 한 번'), ' 곱해서 만든 수다. 이렇게 소수들의 곱으로 나타내는 걸 ', h('b', null, '소인수분해'), '라고 해.'),
      h('h3', null, '소인수분해로 바로 보이는 것들'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '최대공약수: 공통 소인수만, 지수는 <b>작은</b> 쪽으로. <span class="formula inline">60 = 2² × 3 × 5</span>, <span class="formula inline">72 = 2³ × 3²</span> 이면 <span class="formula inline">2² × 3 = 12</span>' }),
        h('li', { html: '최소공배수: 모든 소인수를, 지수는 <b>큰</b> 쪽으로. <span class="formula inline">2³ × 3² × 5 = 360</span>' }),
        h('li', { html: '약수의 개수: 12의 약수는 2를 0~2번, 3을 0~1번 고르는 것이라 <span class="formula inline">(2 + 1) × (1 + 1) = 6</span>개 (1, 2, 3, 4, 6, 12)' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 지수법칙(Lv5), 제곱근 간단히 하기 √72 = 6√2(Lv6), 다항식의 인수분해(Lv6)')
    );
    pickSym(null);
  }

  M.concepts['L4-01'] = {
    prereq: ['L3-01'],
    steps: {
      hook: { goal: '생활 속 질문에서 출발해. 정답보다 “어떻게 알 수 있을까?”가 중요해.', render: hook },
      concrete: { goal: '수를 직접 쪼개서 인수 나무를 키워 봐. 다른 방법으로 쪼개도 끝은 같을까?', render: concrete },
      pictorial: { goal: '두 수의 소수 조각을 짝지어서 최대공약수를 눈으로 찾아. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '이제 기호로! 12 = 2² × 3의 각 부분이 인수 나무 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “60을 6 × 10으로 쪼개든 4 × 15로 쪼개든 왜 결국 같은 소수가 나와? 그리고 최대공약수는 왜 공통 소인수를 곱하면 되는 거야?”라고 물어. 설명해 줘.',
      starter: '소수는 더 이상 쪼갤 수 없는 수라서…',
      keyIdeas: [
        '소수는 1과 자기 자신으로만 나누어져 더 쪼갤 수 없으므로, 어떤 순서로 쪼개도 같은 소수들의 곱에 도착한다 (소인수분해는 한 가지뿐)',
        '지수는 같은 소수를 몇 번 곱했는지 줄여 쓴 것이다 (2² = 2 × 2)',
        '두 수를 모두 나누려면 두 수에 다 들어 있는 소수만 쓸 수 있으므로, 공통 소인수를 모두 곱한 것이 최대공약수다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'choice', q: '90을 소인수분해한 것은?', options: ['2 × 45', '2 × 3² × 5', '9 × 10', '2 × 3 × 15'], answer: 1, hint: '잎이 모두 소수여야 해. 45, 9, 10, 15는 소수일까?', why: '90 = 2 × 45 = 2 × 3 × 3 × 5 = 2 × 3² × 5' },
      { id: 'p2', badge: 'calc', type: 'num', q: '60의 약수는 모두 몇 개?', answer: 12, unit: '개', hint: '60 = 2² × 3 × 5. 2를 0~2번, 3을 0~1번, 5를 0~1번 고르는 방법의 수.', why: '(2 + 1) × (1 + 1) × (1 + 1) = 12' },
      { id: 'p3', badge: 'calc', type: 'num', q: '84와 126의 최대공약수는?', answer: 42, hint: '84 = 2² × 3 × 7, 126 = 2 × 3² × 7', why: '공통 소인수를 작은 지수로: 2 × 3 × 7 = 42' },
      { id: 'p4', badge: 'calc', type: 'num', q: '12와 18의 최소공배수는?', answer: 36, hint: '12 = 2² × 3, 18 = 2 × 3². 모든 소인수를 큰 지수로.', why: '2² × 3² = 36' },
      { id: 'p5', badge: 'apply', type: 'num', q: '귤 48개와 쿠키 36개를 남김없이 똑같이 나눠 담은 간식 봉지를 만들려고 해. 봉지는 최대 몇 개?', answer: 12, unit: '개', hint: '두 수를 모두 나누는 가장 큰 수 = 최대공약수', why: '48 = 2⁴ × 3, 36 = 2² × 3² → 2² × 3 = 12. 봉지 하나에 귤 4개, 쿠키 3개' },
      { id: 'p6', badge: 'apply', type: 'num', q: 'A 버스는 12분마다, B 버스는 18분마다 출발해. 오전 8시에 두 버스가 함께 출발했다면, 다음에 함께 출발하는 건 몇 분 뒤?', answer: 36, unit: '분', hint: '12의 배수이면서 18의 배수인 가장 작은 수', why: '최소공배수 = 2² × 3² = 36분 뒤 (8시 36분)' },
      { id: 'p7', badge: 'apply', type: 'num', q: '가로 60 cm, 세로 42 cm인 벽을 같은 크기의 정사각형 타일로 빈틈없이 덮으려고 해. 가장 큰 타일을 쓰면 타일은 몇 장 필요할까?', answer: 70, unit: '장', hint: '먼저 타일 한 변 = 60과 42의 최대공약수.', why: '60 = 2² × 3 × 5, 42 = 2 × 3 × 7 → 한 변 6 cm. 가로 10장 × 세로 7장 = 70장' },
    ],
  };
})();
