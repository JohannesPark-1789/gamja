/* Lv5-4 순환소수 → 분수 (10x − x) */
(function () {
  const { h, s } = M;

  const CSS = `
.rd-d { position: relative; display: inline-block; }
.rd-d::after { content: ''; position: absolute; left: 50%; top: -.02em; width: .17em; height: .17em; margin-left: -.085em; border-radius: 50%; background: currentColor; }
.rd-calc { fill: var(--card); stroke: var(--ink); stroke-width: 2.5; }
.rd-screen { fill: var(--paper); stroke: var(--line); stroke-width: 1.5; }
.rd-lcd { font: 600 20px var(--font-math); fill: var(--ink); }
.rd-key { fill: var(--paper); stroke: var(--line); stroke-width: 1.5; }
.rd-pizza { fill: var(--sun); opacity: .35; stroke: var(--hi); stroke-width: 2; }
.rd-cut { stroke: var(--hi); stroke-width: 2.5; }
.rd-ring { fill: none; stroke: var(--line); stroke-width: 2; }
.rd-slot { fill: var(--card); stroke: var(--line); stroke-width: 2; }
.rd-slot.seen { fill: var(--fill-a); stroke: var(--A); }
.rd-slot.now { fill: var(--A); stroke: var(--A); }
.rd-slot.loop { fill: var(--fill-c); stroke: var(--C); stroke-width: 3; }
.rd-slot.zero { fill: var(--ok-soft); stroke: var(--ok); }
.rd-sn { font: 600 14px var(--font-math); text-anchor: middle; fill: var(--muted); pointer-events: none; }
.rd-sn.on { fill: var(--ink); }
.rd-sn.now { fill: var(--card); }
.rd-chord { stroke: var(--A); stroke-width: 2; fill: none; opacity: .7; }
.rd-chord.loop { stroke: var(--C); stroke-width: 3; opacity: 1; }
.rd-center { font: 600 15px var(--font-ui); text-anchor: middle; fill: var(--muted); paint-order: stroke; stroke: var(--card); stroke-width: 5px; stroke-linejoin: round; }
.rd-dec { font-family: var(--font-math); font-size: 26px; letter-spacing: .04em; }
.rd-dec .cyc { color: var(--C); font-weight: 700; }
.rd-log { margin: 0; padding-left: 1.3em; display: grid; gap: 2px; font-size: 15px; max-height: 12.5em; overflow-y: auto; }
.rd-log li { font-variant-numeric: tabular-nums; }
.rd-log li.rep { color: var(--C); font-weight: 700; }
.rd-fracs { display: flex; flex-wrap: wrap; gap: 6px; }
.rd-fracs .opt { font-family: var(--font-math); font-size: 18px; min-width: 3.4em; }
.rd-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.rd-cell { font: 600 19px var(--font-math); text-anchor: middle; }
.rd-cell.ok { fill: var(--C); }
.rd-cell.no { fill: var(--no); }
.rd-cell.int { fill: var(--ink); }
.rd-cell.zero { fill: var(--muted); opacity: .55; }
.rd-colok { fill: var(--fill-c); }
.rd-colno { fill: var(--no-soft); }
.rd-rowlbl { font: italic 600 18px var(--font-math); text-anchor: end; }
.rd-rowlbl.a { fill: var(--A); } .rd-rowlbl.b { fill: var(--B); } .rd-rowlbl.c { fill: var(--C); }
.rd-minus { stroke: var(--ink); stroke-width: 2; }
.rd-pt { fill: var(--ink); }
.rd-tailbox { fill: none; stroke: var(--hi); stroke-width: 2.5; stroke-dasharray: 6 4; }
.rd-q[hidden] { display: none; }
.formula [data-sym="tail"] { color: var(--hi); }
.formula [data-sym="nine"] { color: var(--ink); }
`;
  if (!document.getElementById('rd-style')) document.head.append(h('style', { id: 'rd-style', text: CSS }));
  const put = (g, ...kids) => g.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== ''));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  /** 순환마디 위에 점: 첫 글자와 끝 글자에만 */
  const dotted = (rep) => (rep.length === 1 ? `<span class="rd-d">${rep}</span>` : `<span class="rd-d">${rep[0]}</span>${rep.slice(1, -1)}<span class="rd-d">${rep.slice(-1)}</span>`);
  /** 숫자 읽기 끝소리로 조사 고르기 (0 영, 1 일, 3 삼, 6 육, 7 칠, 8 팔 → 받침 있음) */
  const josa = (num, withB, without) => ('013678'.includes(String(num).slice(-1)) ? withB : without);
  const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const tenK = (k) => '10' + String(k).split('').map((c) => SUPD[c]).join('');

  /* ① 궁금증 */
  function hook(el, ctx) {
    const cx = 80,
      cy = 92,
      r = 62;
    const cut = (deg) => s('line', { x1: cx, y1: cy, x2: cx + r * Math.cos((deg * Math.PI) / 180), y2: cy + r * Math.sin((deg * Math.PI) / 180), class: 'rd-cut' });
    el.append(
      h('p', { class: 'lead' }, '피자 1판을 세 명이 똑같이 나누면 한 사람 몫은 1/3판. 계산기로 1 ÷ 3을 누르면…'),
      h(
        'figure',
        { class: 'fig', style: { maxWidth: '420px' } },
        s(
          'svg',
          { viewBox: '0 0 360 190', class: 'illus', role: 'img', 'aria-label': '세 조각으로 나눈 피자와 0.3333333이 뜬 계산기' },
          s('circle', { cx, cy, r, class: 'rd-pizza' }),
          cut(-90),
          cut(30),
          cut(150),
          s('text', { x: cx, y: cy + r + 24, 'text-anchor': 'middle', class: 'rd-center' }, '1판 ÷ 3명'),
          s('rect', { x: 170, y: 20, width: 176, height: 150, rx: 14, class: 'rd-calc' }),
          s('rect', { x: 182, y: 32, width: 152, height: 40, rx: 6, class: 'rd-screen' }),
          s('text', { x: 326, y: 60, 'text-anchor': 'end', class: 'rd-lcd' }, '0.33333333'),
          [0, 1, 2, 3].map((i) => [0, 1, 2].map((j) => s('rect', { x: 184 + i * 37, y: 82 + j * 28, width: 30, height: 22, rx: 5, class: 'rd-key' })))
        )
      ),
      h('p', null, '3이 끝없이 이어져. 그럼 세 사람 몫을 다 더하면 0.999…(9가 끝없이). 그런데 피자는 원래 딱 1판이었잖아?')
    );
    M.predict(el, ctx, 'guess', '0.999…(9가 끝없이 이어짐)는 1과 비교하면?', ['1보다 아주 조금 작다', '정확히 1이다', '1보다 크다']);
  }

  /* ② 만지기: 한 자리씩 나눗셈, 나머지 시계 */
  function concrete(el, ctx) {
    const FR = [
      [1, 3],
      [1, 7],
      [3, 11],
      [1, 6],
      [5, 12],
      [3, 8],
    ];
    let n = 1,
      d = 7,
      rems = [],
      digits = [],
      cur = 1,
      state = 'go'; // go | loop | end
    let loopAt = -1,
      seenLoop = false;
    const svg = s('svg', { viewBox: '0 0 260 260', role: 'img', 'aria-label': '나올 수 있는 나머지를 둘러 놓은 시계' });
    const dec = h('div', { class: 'rd-dec formula' });
    const log = h('ol', { class: 'rd-log' });
    const msg = h('div', { class: 'readout' });
    const stepBtn = h('button', { class: 'btn primary', type: 'button' }, '한 자리 더 나누기');
    const autoBtn = h('button', { class: 'btn', type: 'button' }, '반복될 때까지');
    const fracRow = h('div', { class: 'rd-fracs' });

    function reset() {
      rems = [n];
      digits = [];
      cur = n;
      state = 'go';
      loopAt = -1;
      log.replaceChildren();
      draw();
    }
    function step() {
      if (state !== 'go') return;
      const big = cur * 10;
      const q = Math.floor(big / d),
        r = big % d;
      digits.push(q);
      const seen = rems.indexOf(r);
      log.append(h('li', { class: seen >= 0 && r !== 0 ? 'rep' : '' }, `${big} ÷ ${d} = ${q} … 나머지 ${r}${r === 0 ? ' (끝!)' : seen >= 0 ? ' ← 전에 나왔던 나머지!' : ''}`));
      log.scrollTop = log.scrollHeight;
      cur = r;
      if (r === 0) state = 'end';
      else if (seen >= 0) {
        state = 'loop';
        loopAt = seen;
      }
      rems.push(r);
      draw();
      if (state === 'loop' && !seenLoop) {
        seenLoop = true;
        q2.hidden = false;
      }
    }
    stepBtn.addEventListener('click', step);
    autoBtn.addEventListener('click', async () => {
      autoBtn.disabled = stepBtn.disabled = true;
      while (state === 'go') {
        step();
        await new Promise((r) => setTimeout(r, M.reducedMotion() ? 0 : 260));
      }
      autoBtn.disabled = stepBtn.disabled = false;
    });

    function draw() {
      const C = 130,
        R = 100;
      const pos = (k) => {
        const a = -Math.PI / 2 + (2 * Math.PI * k) / d;
        return [C + R * Math.cos(a), C + R * Math.sin(a)];
      };
      const loopSet = new Set(state === 'loop' ? rems.slice(loopAt, -1) : []);
      const kids = [s('circle', { cx: C, cy: C, r: R, class: 'rd-ring' })];
      for (let i = 1; i < rems.length; i++) {
        const [x1, y1] = pos(rems[i - 1]),
          [x2, y2] = pos(rems[i]);
        const isLoop = state === 'loop' && i - 1 >= loopAt;
        kids.push(s('path', { d: `M${x1} ${y1} Q${(C + (x1 + x2) / 2) / 2} ${(C + (y1 + y2) / 2) / 2} ${x2} ${y2}`, class: 'rd-chord' + (isLoop ? ' loop' : '') }));
      }
      const rr = d > 10 ? 13 : 16;
      for (let k = 0; k < d; k++) {
        const [x, y] = pos(k);
        const seen = rems.includes(k);
        const now = k === cur && state === 'go';
        const cls = k === 0 && state === 'end' ? 'zero' : loopSet.has(k) ? 'loop' : now ? 'now' : seen ? 'seen' : '';
        kids.push(s('circle', { cx: x, cy: y, r: rr, class: 'rd-slot ' + cls }));
        kids.push(s('text', { x, y: y + 5, class: 'rd-sn' + (now ? ' now' : seen ? ' on' : '') }, k));
      }
      kids.push(s('text', { x: C, y: C - 6, class: 'rd-center' }, `÷ ${d}의 나머지`));
      kids.push(s('text', { x: C, y: C + 16, class: 'rd-center' }, `0 ~ ${d - 1} 뿐`));
      put(svg, kids);

      // 소수
      let html = '0.';
      digits.forEach((g, i) => {
        const inCyc = state === 'loop' && i >= loopAt;
        html += inCyc ? `<span class="cyc">${g}</span>` : g;
      });
      if (state === 'loop') html += '<span class="cyc">…</span>';
      else if (state === 'go') html += '<span class="muted">?</span>';
      dec.innerHTML = `${n} ÷ ${d} = ${html}`;
      requestAnimationFrame(() => M.fitFormulas(dec.parentNode || dec));

      if (state === 'end') msg.innerHTML = `나머지가 <b class="c">0</b>이 되어서 <b>나누어떨어졌어</b>. ${n}/${d}는 끝이 있는 소수(유한소수)야.`;
      else if (state === 'loop') {
        const cyc = digits.slice(loopAt).join('');
        msg.innerHTML = `나머지 <b class="c">${cur}</b>${josa(cur, '이', '가')} 또 나왔어! 같은 나머지에서는 똑같은 계산이 되풀이되니까, 몫도 <b class="c">${cyc}</b>${josa(cyc, '이', '가')} 영원히 반복돼.`;
      } else msg.innerHTML = digits.length ? `지금 나머지는 <b class="a">${cur}</b>. 이 나머지에 0을 붙여 다시 ${d}로 나눠.` : `${n}에 0을 하나 붙여 ${n * 10}으로 만들고 ${d}로 나누는 것부터 시작해.`;
      M.keepMath(msg);
    }

    FR.forEach(([a, b]) => {
      const btn = h(
        'button',
        {
          class: 'opt' + (a === n && b === d ? ' picked' : ''),
          type: 'button',
          onclick: () => {
            n = a;
            d = b;
            fracRow.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
            btn.classList.add('picked');
            reset();
          },
        },
        `${a}/${b}`
      );
      fracRow.append(btn);
    });

    const ans = h('p', { class: 'feedback' });
    const q2 = h(
      'div',
      { class: 'checkpoint rd-q', hidden: true },
      h('p', null, h('strong', null, '생각해 보기 '), '7로 나눌 때, 0이 아닌 나머지는 몇 가지가 나올 수 있을까?'),
      h(
        'div',
        { class: 'options' },
        ['6가지 (1 ~ 6)', '끝없이 많다', '10가지'].map((o, i) =>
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
                    ? '맞아! 나머지는 1~6 중 하나뿐이라, 늦어도 7번째에는 전에 나온 나머지가 꼭 다시 나와. 그 순간부터 계산이 똑같이 되풀이돼. 그래서 분수는 <b>끝나거나</b> <b>반복되거나</b> 둘 중 하나야.'
                    : '나머지 시계를 봐. 7로 나눈 나머지는 7보다 작아. 자리가 몇 개밖에 없지?';
              },
            },
            o
          )
        )
      ),
      ans
    );

    el.append(
      h('p', { class: 'lead' }, '분수를 직접 나눠 보자. 버튼을 누를 때마다 한 자리씩 나누고, 나머지가 시계 위 어디에 있는지 봐.'),
      fracRow,
      h('div', { class: 'split' }, h('figure', { class: 'fig', style: { maxWidth: '320px', width: '100%', justifySelf: 'center' } }, svg), h('div', { class: 'controls' }, dec, h('div', { class: 'rd-btns' }, stepBtn, autoBtn), msg, log)),
      q2
    );
    reset();
  }

  /* ③ 보기: 꼬리 자르기 */
  function pictorial(el, ctx) {
    const DEC = ['27', '3', '142857', '45', '123', '9'];
    let rep = '27',
      k = 1;
    let missionDone = !!ctx.rec.badges.draw;
    const CW = 20,
      PT = 196,
      TAIL = 8;
    const svg = s('svg', { viewBox: `0 0 ${PT + 12 + TAIL * CW + 26} 170`, role: 'img', 'aria-label': '10의 거듭제곱을 곱한 수와 원래 수를 소수점에 맞춰 세로로 쓴 그림' });
    const eq = h('div', { class: 'readout' });
    eq.style.display = 'grid';
    eq.style.gap = '4px';
    const mission = h('div', { class: 'mission' });
    const pick = h('div', { class: 'rd-fracs' });
    const digitAt = (i) => rep[i % rep.length]; // x의 소수점 아래 (i+1)번째 자리

    function draw() {
      const p = rep.length;
      const intStr = Array.from({ length: k }, (_, i) => digitAt(i)).join('').replace(/^0+(?=\d)/, '');
      const top = (i) => digitAt(k + i); // 10^k x 의 소수 i+1번째
      const aligned = k % p === 0;
      const cellX = (j) => PT + 12 + j * CW + CW / 2; // 소수점 아래 j
      const intX = (j, len) => PT - (len - j) * CW + CW / 2 - 4;
      const kids = [];
      for (let j = 0; j < TAIL; j++) {
        const ok = top(j) === digitAt(j);
        kids.push(s('rect', { x: cellX(j) - CW / 2 + 1, y: 14, width: CW - 2, height: 76, rx: 4, class: ok ? 'rd-colok' : 'rd-colno' }));
      }
      // 10^k x 줄
      kids.push(s('text', { x: 58, y: 42, class: 'rd-rowlbl b' }, `${tenK(k)}x`));
      intStr.split('').forEach((c, j) => kids.push(s('text', { x: intX(j, intStr.length), y: 42, class: 'rd-cell int' }, c)));
      kids.push(s('circle', { cx: PT + 2, cy: 39, r: 2.5, class: 'rd-pt' }));
      for (let j = 0; j < TAIL; j++) kids.push(s('text', { x: cellX(j), y: 42, class: 'rd-cell ' + (top(j) === digitAt(j) ? 'ok' : 'no') }, top(j)));
      kids.push(s('text', { x: cellX(TAIL) - 4, y: 42, class: 'rd-cell zero' }, '…'));
      // x 줄
      kids.push(s('text', { x: 58, y: 80, class: 'rd-rowlbl a' }, 'x'));
      kids.push(s('text', { x: 40, y: 80, class: 'rd-cell int', 'text-anchor': 'middle' }, '−'));
      kids.push(s('text', { x: intX(0, 1), y: 80, class: 'rd-cell int' }, '0'));
      kids.push(s('circle', { cx: PT + 2, cy: 77, r: 2.5, class: 'rd-pt' }));
      for (let j = 0; j < TAIL; j++) kids.push(s('text', { x: cellX(j), y: 80, class: 'rd-cell ' + (top(j) === digitAt(j) ? 'ok' : 'no') }, digitAt(j)));
      kids.push(s('text', { x: cellX(TAIL) - 4, y: 80, class: 'rd-cell zero' }, '…'));
      kids.push(s('line', { x1: 66, x2: cellX(TAIL) + 8, y1: 98, y2: 98, class: 'rd-minus' }));
      // 결과 줄
      const coef = '9'.repeat(k);
      kids.push(s('text', { x: 58, y: 128, class: 'rd-rowlbl c' }, `${coef}x`));
      if (aligned) {
        const N = String(Number(intStr));
        N.split('').forEach((c, j) => kids.push(s('text', { x: intX(j, N.length), y: 128, class: 'rd-cell ok' }, c)));
        kids.push(s('circle', { cx: PT + 2, cy: 125, r: 2.5, class: 'rd-pt' }));
        for (let j = 0; j < TAIL; j++) kids.push(s('text', { x: cellX(j), y: 128, class: 'rd-cell zero' }, '0'));
        kids.push(s('rect', { x: PT + 12, y: 108, width: TAIL * CW, height: 30, rx: 6, class: 'rd-tailbox' }));
        kids.push(s('text', { x: PT + 12, y: 160, class: 'rd-center', 'text-anchor': 'start', style: 'fill:var(--C)' }, '꼬리가 전부 0! 깔끔하게 잘렸어'));
      } else {
        kids.push(s('text', { x: PT + 12, y: 128, class: 'rd-center', 'text-anchor': 'start', style: 'fill:var(--no)' }, '빨간 칸이 있으면 꼬리가 남아'));
        kids.push(s('text', { x: PT + 12, y: 150, class: 'rd-center', 'text-anchor': 'start' }, `몇 칸 밀어야 할까?`));
      }
      put(svg, kids);

      const X = `0.${dotted(rep)}`;
      if (aligned) {
        const N = Number(intStr),
          D = Number(coef);
        const g = gcd(N, D);
        const red = D / g === 1 ? `<b>${N / g}</b>` : `<span class="frac"><span class="num">${N / g}</span><span class="den">${D / g}</span></span>`;
        eq.innerHTML =
          `<span class="eqline"><b class="b">${tenK(k)}x</b> − <b class="a">x</b> = <b class="c">${N}</b> &nbsp;→&nbsp; ${coef}<i>x</i> = ${N}</span>` +
          `<span class="eqline formula" style="font-size:22px"><i>x</i> = ${X} = <span class="frac"><span class="num">${N}</span><span class="den">${D}</span></span>${g > 1 || D / g === 1 ? ' = ' + red : ''}</span>` +
          (rep === '9' ? '<span>0.999… = 1. 둘 사이에 끼울 수 있는 수가 하나도 없어. 같은 수의 다른 이름이야!</span>' : '');
      } else {
        eq.innerHTML = `<span class="eqline"><b class="b">${tenK(k)}x</b> − <b class="a">x</b> = ?</span><span>마디 <b class="c">${rep}</b>${josa(rep, '은', '는')} <b>${p}자리</b>. ${k}칸만 밀면 위아래 꼬리가 어긋나서 빼도 안 사라져.</span>`;
      }
      if (!missionDone && rep === '27' && aligned) {
        missionDone = true;
        ctx.award('draw');
      }
      mission.innerHTML = missionDone
        ? '<b>미션 완료!</b> 0.272727…은 2자리 마디라서 100배 하면 꼬리가 딱 맞아. 99x = 27, x = 27/99 = 3/11. 다른 수도 바꿔 봐!'
        : `<b>미션</b> 0.272727…(= 0.${dotted('27')})의 꼬리를 잘라서 분수로 바꿔 봐. 몇 칸 밀어야 위아래 꼬리가 딱 맞을까?`;
      requestAnimationFrame(() => M.fitFormulas(el));
    }

    DEC.forEach((r) => {
      const btn = h(
        'button',
        {
          class: 'opt' + (r === rep ? ' picked' : ''),
          type: 'button',
          html: `0.${dotted(r)}`,
          onclick: () => {
            rep = r;
            pick.querySelectorAll('.opt').forEach((x) => x.classList.remove('picked'));
            btn.classList.add('picked');
            draw();
          },
        }
      );
      pick.append(btn);
    });
    const sk = M.slider({ id: 'rd-k', sym: 'k', label: '칸 밀기', min: 1, max: 6, step: 1, value: k, color: '--B', fmt: (v) => '×' + tenK(v), onInput: (v) => ((k = v), draw()) });

    el.append(
      h('p', { class: 'lead' }, '순환소수 x에 10, 100, 1000…을 곱하면 숫자가 왼쪽으로 한 칸씩 밀려. 위아래 꼬리가 딱 맞게 밀고 빼면, 끝없는 꼬리가 싹 사라져!'),
      h('p', { class: 'muted small', html: '숫자 위의 점은 “여기부터 여기까지 반복”이라는 표시야. 0.<span class="rd-d">2</span><span class="rd-d">7</span> = 0.272727…' }),
      pick,
      h('div', { class: 'split' }, h('figure', { class: 'fig' }, svg), h('div', { class: 'controls' }, mission, sk, eq))
    );
    draw();
  }

  /* ④ 기호로 */
  function abstract(el, ctx) {
    const formula = h('div', {
      class: 'formula big-formula',
      html:
        '<span data-sym="b">100<i>x</i></span> − <span data-sym="a"><i>x</i></span> = <span data-sym="c">27</span> → <i>x</i> = <span class="frac"><span class="num" data-sym="c">27</span><span class="den" data-sym="nine">99</span></span>',
    });
    const CW = 20,
      PT = 120;
    const cells = (y, str, cls, sym) => str.split('').map((c, j) => s('text', { x: PT + 12 + j * CW + CW / 2, y, class: 'rd-cell ' + cls, 'data-sym': sym }, c));
    const fig = s(
      'svg',
      { viewBox: '0 0 330 150', class: 'linkfig', role: 'img', 'aria-label': '100x와 x를 소수점에 맞춰 빼는 그림' },
      s('rect', { x: PT + 10, y: 18, width: 8 * CW + 4, height: 72, rx: 6, class: 'rd-colok', 'data-sym': 'tail' }),
      s('text', { x: 50, y: 42, class: 'rd-rowlbl b', 'data-sym': 'b' }, '100x'),
      s('text', { x: PT - 30, y: 42, class: 'rd-cell int', 'data-sym': 'b c' }, '2'),
      s('text', { x: PT - 10, y: 42, class: 'rd-cell int', 'data-sym': 'b c' }, '7'),
      s('circle', { cx: PT + 4, cy: 39, r: 2.5, class: 'rd-pt' }),
      cells(42, '27272727', 'ok', 'b tail'),
      s('text', { x: 50, y: 80, class: 'rd-rowlbl a', 'data-sym': 'a' }, 'x'),
      s('text', { x: PT - 10, y: 80, class: 'rd-cell int', 'data-sym': 'a' }, '0'),
      s('circle', { cx: PT + 4, cy: 77, r: 2.5, class: 'rd-pt' }),
      cells(80, '27272727', 'ok', 'a tail'),
      s('line', { x1: 20, x2: 310, y1: 96, y2: 96, class: 'rd-minus' }),
      s('text', { x: 50, y: 126, class: 'rd-rowlbl c', 'data-sym': 'nine' }, '99x'),
      s('text', { x: PT - 30, y: 126, class: 'rd-cell ok', 'data-sym': 'c' }, '2'),
      s('text', { x: PT - 10, y: 126, class: 'rd-cell ok', 'data-sym': 'c' }, '7'),
      cells(126, '00000000', 'zero', 'tail')
    );
    const note = h('p', { class: 'sym-note' }, '식의 각 부분을 눌러 봐. 세로셈 그림의 어디인지 빛날 거야.');
    const pickSym = M.linkSymbols(
      formula,
      fig,
      {
        b: '<b class="b">100x</b>: 마디가 2자리(27)라서 100을 곱해 두 칸 밀었어. 마디 길이만큼 미는 게 핵심!',
        a: '<b class="a">x</b> = 0.272727…: 원래 수.',
        c: '<b class="c">27</b>: 빼고 나면 소수점 왼쪽에 남는 수 = 순환마디.',
        nine: '<b>99</b>: x를 100개 가진 것에서 1개를 뺐으니 99x. 그래서 분모가 9로만 이루어져.',
      },
      note
    );
    // tail sym: 그림을 누르면 설명이 나오게
    fig.querySelectorAll('[data-sym~="tail"]').forEach((e) => e.addEventListener('click', () => {
      note.innerHTML = '<b style="color:var(--hi)">꼬리</b>: 위아래 꼬리가 끝까지 똑같아서, 빼면 전부 0이 돼. 끝없는 부분이 한 번에 사라지는 마법!';
    }));
    const guess = ctx.saved('guess');
    const guessNote =
      guess == null
        ? ''
        : guess === 1
          ? '궁금증 단계에서 “정확히 1이다”를 골랐지? 맞아! x = 0.999…라 하면 10x − x = 9, 즉 9x = 9 → x = 1. 1/3 × 3 = 1이니까 0.333… × 3 = 0.999… = 1.'
          : '궁금증 단계 답: x = 0.999…라 하면 10x − x = 9.999… − 0.999… = 9 → 9x = 9 → x = 1. “조금 작은” 것 같지만, 1과의 차이가 0.000…으로 끝없이 0이라 차이가 없어.';

    el.append(
      h('div', { class: 'split' }, h('div', null, formula, note), h('figure', { class: 'fig' }, fig)),
      h('h3', null, '이 공식을 우리말로 읽으면'),
      h('p', { class: 'readaloud' }, '마디 길이만큼 ', h('b', { class: 'b' }, '10을 거듭 곱해'), ' 밀고, ', h('b', { class: 'a' }, '원래 수'), '를 빼면 ', h('b', { style: { color: 'var(--hi)' } }, '끝없는 꼬리'), '가 사라진다.'),
      h('h3', null, '같은 방법, 다른 모양'),
      h(
        'ul',
        { class: 'forms' },
        h('li', { html: '한 자리 마디: <span class="formula inline">0.<span class="rd-d">a</span> = <span class="frac"><span class="num"><i>a</i></span><span class="den">9</span></span></span> (예: 0.<span class="rd-d">3</span> = 3/9 = 1/3)' }),
        h('li', { html: '두 자리 마디: <span class="formula inline">0.<span class="rd-d">a</span><span class="rd-d">b</span> = <span class="frac"><span class="num"><i>ab</i></span><span class="den">99</span></span></span> (마디 자릿수만큼 9)' }),
        h('li', { html: '앞에 안 도는 자리가 있으면 두 번 밀어: x = 0.1<span class="rd-d">6</span>이면 <span class="formula inline">100<i>x</i> − 10<i>x</i> = 15</span>, x = 15/90 = 1/6' }),
        h('li', { html: '왜 반복될까? d로 나눈 나머지는 0 ~ (d − 1)뿐이라 언젠가 같은 나머지가 다시 나와. 그래서 분수는 <b>유한소수</b>이거나 <b>순환소수</b>야.' })
      ),
      guessNote ? h('p', { class: 'callback' }, guessNote) : '',
      h('p', { class: 'muted small' }, '다음에 이어질 개념: 분수로 나타낼 수 없는, 반복도 끝도 없는 소수 √2 = 1.41421356… → 무리수와 제곱근 (Lv6)')
    );
    pickSym(null);
  }

  M.concepts['L5-04'] = {
    prereq: ['L2-07', 'L2-05'],
    steps: {
      hook: { goal: '피자와 계산기에서 출발해. 끝없는 소수는 정말 끝이 없을까?', render: hook },
      concrete: { goal: '한 자리씩 직접 나누며, 왜 숫자가 반복될 수밖에 없는지 나머지로 확인해.', render: concrete },
      pictorial: { goal: '꼬리를 맞춰 빼면 끝없는 부분이 사라지는 걸 봐. 미션을 깨면 ‘그림’ 배지.', render: pictorial },
      abstract: { goal: '“10x − x”의 각 부분이 세로셈 그림의 어디인지 연결해.', render: abstract },
    },
    teach: {
      prompt: '친구가 “0.272727…은 끝이 없으니까 분수로 못 바꾸지 않아?”라고 해. 어떻게 분수로 바꾸는지, 왜 그 방법이 되는지 설명해 줘.',
      starter: 'x = 0.272727…이라고 두고, 100을 곱하면…',
      keyIdeas: [
        '나눗셈의 나머지는 나누는 수보다 작아서 종류가 한정되어 있으니, 같은 나머지가 다시 나오면 몫이 반복된다',
        '마디 길이만큼 10을 거듭 곱하면(100x 등) 소수점 아래 꼬리가 원래 수와 똑같아진다',
        '두 수를 빼면 끝없는 꼬리가 사라지고 99x = 27 같은 일차방정식이 되어 x를 분수로 구할 수 있다',
      ],
    },
    problems: [
      { id: 'p1', badge: 'calc', type: 'num', q: '0.<span class="rd-d">5</span> (= 0.555…)를 분수로 나타내면? (예: 3/4처럼 입력)', answer: 5 / 9, tol: 0.0005, hint: '10x − x = 5', why: '10x − x = 5.555… − 0.555… = 5 → 9x = 5 → x = 5/9' },
      { id: 'p2', badge: 'calc', type: 'num', q: '0.<span class="rd-d">3</span><span class="rd-d">6</span> (= 0.363636…)을 기약분수로 나타내면?', answer: 4 / 11, tol: 0.0002, hint: '마디가 2자리 → 100x − x', why: '99x = 36 → x = 36/99 = 4/11' },
      { id: 'p3', badge: 'calc', type: 'num', q: '1/7을 소수로 나타내면 몇 자리 숫자가 반복될까?', answer: 6, unit: '자리', hint: '7로 나눈 나머지가 1, 3, 2, 6, …', why: '1/7 = 0.142857142857… → 142857, 6자리 (나머지 1~6을 모두 한 번씩 돌아)' },
      { id: 'p4', badge: 'calc', type: 'choice', q: '다음 중 순환소수가 되는 분수는?', options: ['1/4', '3/8', '2/15', '7/20'], answer: 2, why: '2/15 = 0.1333…. 기약분수의 분모에 2와 5 말고 다른 소인수(여기서는 3)가 있으면 나누어떨어지지 않고 반복돼.' },
      { id: 'p5', badge: 'apply', type: 'num', q: '피자 1판을 7명이 나눈 몫 1/7 = 0.142857142857…에서 소수점 아래 20번째 자리 숫자는?', answer: 4, hint: '6자리씩 반복. 20을 6으로 나눈 나머지는?', why: '20 = 6 × 3 + 2 → 마디 142857의 2번째 숫자 4' },
      { id: 'p6', badge: 'apply', type: 'num', q: '감자 사료 통의 눈금이 0.<span class="rd-d">1</span><span class="rd-d">2</span> = 0.121212…를 가리켜. 이 수를 기약분수 a/b로 나타내면 b는?', answer: 33, hint: '99x = 12에서 약분해.', why: '12/99 = 4/33 → b = 33' },
      { id: 'p7', badge: 'apply', type: 'num', q: '용돈 1만 원을 3명이 똑같이 나누면 한 명당 0.333…만 원. 세 명 몫을 다 합친 0.999…만 원은 몇 만 원일까?', answer: 1, unit: '만 원', hint: 'x = 0.999…라 두고 10x − x를 계산해.', why: '9x = 9 → x = 1. 0.999… = 1이야. 1/3 × 3 = 1이니까!' },
    ],
  };
})();
