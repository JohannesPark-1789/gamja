/* 재미 요소: 감자 캐릭터, 색종이, 연속 학습일, 공식 한 줄 유지 */
(function () {
  const { h, s } = M;

  M.NAME = '서현';

  /* ───────── 감자 캐릭터 ─────────
     진짜 감자 캐릭터 이미지가 생기면 아래에 기분별 이미지 경로를 넣으면 된다.
     예: M.MASCOT_IMG = { happy: 'img/potato-happy.png', cheer: 'img/potato-cheer.png', think: ..., oops: ... }
     하나만 있으면 { happy: 'img/potato.png' } 처럼 넣어도 모든 기분에 그 이미지를 쓴다. */
  M.MASCOT_IMG = null;

  const MOUTH = {
    happy: 'M40 70 Q50 79 60 70',
    cheer: 'M39 67 Q50 84 61 67 Z',
    think: 'M46 72 Q50 69 54 72',
    oops: 'M40 74 Q45 69 50 74 Q55 79 60 74',
  };
  M.potato = (mood = 'happy', size = 64) => {
    if (M.MASCOT_IMG) {
      const src = M.MASCOT_IMG[mood] || M.MASCOT_IMG.happy || Object.values(M.MASCOT_IMG)[0];
      return h('img', { class: 'potato img mood-' + mood, src, alt: '감자', width: size, height: size });
    }
    const eyeY = mood === 'think' ? 50 : 54;
    const eyes =
      mood === 'cheer'
        ? [s('path', { d: 'M33 55 Q38 49 43 55', class: 'pt-line' }), s('path', { d: 'M57 55 Q62 49 67 55', class: 'pt-line' })]
        : [s('circle', { cx: 38, cy: eyeY, r: 4.2, class: 'pt-eye' }), s('circle', { cx: 62, cy: eyeY, r: 4.2, class: 'pt-eye' }), s('circle', { cx: 39.3, cy: eyeY - 1.4, r: 1.3, class: 'pt-shine' }), s('circle', { cx: 63.3, cy: eyeY - 1.4, r: 1.3, class: 'pt-shine' })];
    return s(
      'svg',
      { viewBox: '0 0 100 100', width: size, height: size, class: 'potato mood-' + mood, role: 'img', 'aria-label': '감자' },
      // 새싹
      s('path', { d: 'M50 17 Q47 8 39 7 Q42 15 50 17 Q53 6 62 5 Q59 14 50 17', class: 'pt-sprout' }),
      // 몸통
      s('path', { d: 'M50 15 C73 13 88 31 88 55 C88 79 72 93 50 93 C27 93 12 80 13 56 C14 31 28 17 50 15 Z', class: 'pt-body' }),
      s('ellipse', { cx: 27, cy: 40, rx: 3, ry: 2, class: 'pt-spot' }),
      s('ellipse', { cx: 72, cy: 78, rx: 3.5, ry: 2.2, class: 'pt-spot' }),
      s('ellipse', { cx: 76, cy: 34, rx: 2.2, ry: 1.6, class: 'pt-spot' }),
      // 볼
      s('ellipse', { cx: 29, cy: 66, rx: 6, ry: 3.6, class: 'pt-cheek' }),
      s('ellipse', { cx: 71, cy: 66, rx: 6, ry: 3.6, class: 'pt-cheek' }),
      ...eyes,
      s('path', { d: MOUTH[mood] || MOUTH.happy, class: mood === 'cheer' ? 'pt-mouth open' : 'pt-mouth' }),
      mood === 'oops' ? s('path', { d: 'M80 30 Q84 38 80 41 Q76 38 80 30 Z', class: 'pt-sweat' }) : null,
      mood === 'think' ? s('g', { class: 'pt-think' }, s('circle', { cx: 86, cy: 18, r: 3 }), s('circle', { cx: 93, cy: 9, r: 4.5 })) : null
    );
  };

  /** 감자가 말풍선으로 말하기 */
  M.say = (text, mood = 'happy', cls = '') =>
    h('div', { class: 'say ' + cls }, h('div', { class: 'say-pt' }, M.potato(mood, 58)), h('p', { class: 'say-bubble', html: text }));

  /* ───────── 색종이 ───────── */
  M.confetti = (count = 70, origin) => {
    if (M.reducedMotion()) return;
    const cv = h('canvas', { class: 'confetti', 'aria-hidden': 'true' });
    document.body.append(cv);
    const dpr = window.devicePixelRatio || 1;
    const W = innerWidth,
      H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement);
    const colors = ['--A', '--B', '--C', '--hi', '--sun'].map((v) => cs.getPropertyValue(v).trim() || '#f5b324');
    const ox = origin ? origin.x : W / 2,
      oy = origin ? origin.y : H * 0.35;
    const ps = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2,
        v = 4 + Math.random() * 7;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 6, c: colors[(Math.random() * colors.length) | 0] };
    });
    const t0 = performance.now();
    (function frame(now) {
      const t = now - t0;
      ctx.clearRect(0, 0, W, H);
      ps.forEach((p) => {
        p.vy += 0.25;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.globalAlpha = Math.max(0, 1 - t / 1800);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2);
        ctx.restore();
      });
      if (t < 1800) requestAnimationFrame(frame);
      else cv.remove();
    })(t0);
  };

  /* ───────── 연속 학습일 ───────── */
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  M.markStudied = () => {
    const D = (M.progress.data.days = M.progress.data.days || []);
    const t = today();
    if (!D.includes(t)) {
      D.push(t);
      if (D.length > 400) D.splice(0, D.length - 400);
      M.progress.save();
    }
  };
  M.streak = () => {
    const D = new Set(M.progress.data.days || []);
    const d = new Date();
    if (!D.has(today())) d.setDate(d.getDate() - 1);
    let n = 0;
    for (;;) {
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!D.has(k)) break;
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  };
  M.totalBadges = () => Object.values(M.progress.data.concepts).reduce((n, c) => n + Object.keys(c.badges || {}).length, 0);

  /* ───────── 공식은 한 줄에 ─────────
     문장 속 수식(예: x² + 4x − 5 = 0)이 중간에서 줄바꿈되지 않게 nowrap으로 묶는다. */
  const MATH_CH = "A-Za-z0-9()\\[\\]²³√±−+=×÷·/½⅓.,:'′→∘ⁿᵐ₁₂|";
  const RUN = new RegExp(`[${MATH_CH} ]*[=+−×÷²³√±→/][${MATH_CH} ]*`, 'g');
  const SKIP = 'svg, .formula, .nw, textarea, input, script, style, .c-formula';
  M.keepMath = (root) => {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : RUN.test(n.data) ? ((RUN.lastIndex = 0), NodeFilter.FILTER_ACCEPT) : NodeFilter.FILTER_SKIP),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.data;
      const frag = document.createDocumentFragment();
      let last = 0;
      text.replace(RUN, (m, off) => {
        const lead = m.length - m.trimStart().length;
        const core = m.trim();
        if (core.length < 3 || !/[A-Za-z0-9]/.test(core)) return m;
        const start = off + lead;
        frag.append(text.slice(last, start));
        // 화살표(→)로 이어진 풀이는 식 하나씩 끊어서, 각 식은 한 줄로
        core.split(/(?<=→)\s*/).forEach((piece, i) => frag.append(i ? ' ' : '', h('span', { class: 'nw' }, piece)));
        last = start + core.length;
        return m;
      });
      if (last === 0) return;
      frag.append(text.slice(last));
      node.replaceWith(frag);
    });
  };

  /* 공식 블록이 칸보다 넓으면 줄바꿈 대신 글자를 줄여서 한 줄에 맞춘다 */
  const FIT = '.formula:not(.inline), .c-formula, .eqline';
  M.fitFormulas = (root = document) => {
    root.querySelectorAll(FIT).forEach((el) => {
      el.style.fontSize = '';
      if (!el.clientWidth) return;
      let size = parseFloat(getComputedStyle(el).fontSize);
      let guard = 0;
      while (el.scrollWidth > el.clientWidth + 1 && size > 12 && guard++ < 30) {
        size *= 0.93;
        el.style.fontSize = size + 'px';
      }
    });
  };
  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => M.fitFormulas(), 150);
  });
  /** 화면을 새로 그린 뒤 한 번에 호출 */
  M.polish = (root) => {
    M.keepMath(root);
    requestAnimationFrame(() => M.fitFormulas(root));
  };
})();
