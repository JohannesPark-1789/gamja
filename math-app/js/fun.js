/* 재미 요소: 감자 캐릭터, 색종이, 연속 학습일, 공식 한 줄 유지 */
(function () {
  const { h, s } = M;

  M.NAME = '서현';

  /* ───────── 감자 (포메라니안) ─────────
     기분별 그림은 img/gamja-*.png (감자 스티커에 색연필 질감을 입힌 것). 표정 외의 기분은 움직임으로 표현한다. */
  /* 기분별 감자 그림 (원본 스티커에 색연필 질감을 입힌 것) */
  M.MASCOT = {
    hello: 'img/gamja-idea.png', // 손 흔들며 인사, 전구
    happy: 'img/gamja-idea.png',
    think: 'img/gamja-think.png', // 돋보기로 살펴보기
    oops: 'img/gamja-think.png', // 다시 살펴보자
    explore: 'img/gamja-explore.png', // 그림책 들고 탐험
    listen: 'img/gamja-listen.png', // 헤드폰: 설명을 듣는 중
    cheer: 'img/gamja-star.png', // 별을 가방에 쏙
    stamp: 'img/gamja-stamp.png', // 달력에 도장 쾅
  };
  M.potato = (mood = 'happy', size = 64) =>
    h(
      'span',
      { class: 'potato mood-' + mood, style: { width: size + 'px', height: size + 'px' } },
      h('img', { src: M.MASCOT[mood] || M.MASCOT.happy, alt: '감자', draggable: 'false' })
    );

  /** 감자가 말풍선으로 말하기 */
  M.say = (text, mood = 'happy', cls = '') =>
    h('div', { class: 'say ' + cls }, h('div', { class: 'say-pt' }, M.potato(mood, 58)), h('p', { class: 'say-bubble', html: text }));


  /* ───────── 아이패드 전체 화면 ─────────
     claude.ai 화면 틀이 전체 화면을 허용한다(allow="fullscreen"). 버튼을 누르면 앱만 화면 가득 보인다.
     한 번 켜 두면 다음에 열 때 첫 터치에서 다시 전체 화면으로 들어간다. */
  /* 전체 화면 대상은 <body>다. 앱은 body 안에서 스스로 스크롤하고, 맨 위·맨 아래에 딱 붙지 않게 1px 띄워 둔다.
     (iPad Safari는 맨 위에서 아래로 쓸어내리는 동작을 '전체 화면 닫기'로 받아들이기 때문) */
  const target = () => document.body;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const fsCan = () => {
    const el = document.documentElement;
    return !!(el.requestFullscreen || el.webkitRequestFullscreen) && (document.fullscreenEnabled !== false || document.webkitFullscreenEnabled);
  };
  const FS_KEY = 'mathnote.fullscreen';
  const fsPref = (v) => {
    try {
      if (v === undefined) return localStorage.getItem(FS_KEY) === '1';
      localStorage.setItem(FS_KEY, v ? '1' : '0');
    } catch (e) {}
  };
  let userExit = false;
  M.enterFullscreen = () => {
    const el = target();
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) return Promise.reject(new Error('unsupported'));
    try {
      const r = req.call(el, { navigationUI: 'hide' });
      return (r && r.then ? r : Promise.resolve()).then(() => M.scrollToTop());
    } catch (e) {
      return Promise.reject(e);
    }
  };
  M.exitFullscreen = () => {
    const ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (ex && fsEl()) {
      userExit = true;
      ex.call(document);
    }
  };
  /** 화면 맨 위로: 전체 화면이면 body 안에서, 아니면 창에서 */
  M.scrollToTop = () => {
    const f = fsEl();
    if (f) f.scrollTop = 1;
    else window.scrollTo(0, 0);
  };
  // 스크롤이 끝에 닿아 있으면 1px 안쪽으로: 쓸어내리는 동작이 Safari로 넘어가지 않고 앱 안에서 처리된다
  const keepInside = () => {
    const f = fsEl();
    if (!f) return;
    const max = f.scrollHeight - f.clientHeight;
    if (max <= 2) return;
    if (f.scrollTop <= 0) f.scrollTop = 1;
    else if (f.scrollTop >= max) f.scrollTop = max - 1;
  };
  document.addEventListener('touchstart', keepInside, { passive: true });
  document.addEventListener('scroll', () => requestAnimationFrame(keepInside), { passive: true, capture: true });

  M.fullscreenButton = () => {
    if (!fsCan()) return '';
    const b = h('button', { class: 'fs-btn', type: 'button' });
    const paint = () => {
      const on = !!fsEl();
      b.textContent = on ? '전체 화면 끄기' : '전체 화면';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (fsEl()) {
        fsPref(false);
        M.exitFullscreen();
      } else {
        fsPref(true);
        M.enterFullscreen().catch(() => M.toast('여기서는 전체 화면이 안 돼. Safari에서 링크를 열어 봐.', 'oops'));
      }
    });
    b._paint = paint;
    paint();
    return b;
  };
  const repaintButtons = () => document.querySelectorAll('.fs-btn').forEach((b) => b._paint && b._paint());

  // 켜 둔 상태에서 화면이 저절로 꺼지면(또는 다음에 앱을 열면) 다음 탭에서 다시 들어간다
  let armed = false;
  const armReenter = () => {
    if (armed || !fsCan()) return;
    armed = true;
    document.addEventListener(
      'click',
      () => {
        armed = false;
        if (fsPref() && !fsEl()) M.enterFullscreen().catch(() => {});
      },
      { capture: true, once: true }
    );
  };
  const onFsChange = () => {
    repaintButtons();
    if (!fsEl()) {
      if (!userExit && fsPref()) {
        armReenter();
        M.toast('전체 화면이 꺼졌어. 아무 데나 한 번 탭하면 다시 켜져.', 'think');
      }
      userExit = false;
    }
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  if (fsCan() && fsPref()) armReenter();
  // 배율은 항상 1: 두 손가락 확대·두 번 탭 확대를 막는다 (iPad Safari)
  ['gesturestart', 'gesturechange'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });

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
