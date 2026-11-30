/* 공용 도구: DOM/SVG 생성, 드래그, 애니메이션, 슬라이더, 좌표평면, 진도 저장 */
(function () {
  const M = (window.M = window.M || {});
  const SVGNS = 'http://www.w3.org/2000/svg';

  function build(ns, tag, attrs, children) {
    const el = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') el.setAttribute('class', v);
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'text') el.textContent = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(c.nodeType ? c : String(c));
    }
    return el;
  }
  M.h = (tag, attrs, ...ch) => build(null, tag, attrs, ch);
  M.s = (tag, attrs, ...ch) => build(SVGNS, tag, attrs, ch);
  M.attr = (el, attrs) => {
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };

  M.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  M.round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  /** 수학식 표기용 숫자: 음수 부호를 진짜 마이너스(−)로 */
  M.fmt = (v, d = 2) => {
    const r = M.round(v, d);
    const s = String(Math.abs(r));
    return (r < 0 ? '−' : '') + s;
  };
  M.reducedMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** 0→1 트윈. fn(t)를 매 프레임 호출. */
  M.tween = (ms, fn) =>
    new Promise((resolve) => {
      if (M.reducedMotion() || ms <= 0) {
        fn(1);
        return resolve();
      }
      const t0 = performance.now();
      const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
      function frame(now) {
        const t = Math.min(1, (now - t0) / ms);
        fn(ease(t));
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      }
      requestAnimationFrame(frame);
    });

  /** SVG 안 좌표로 변환 */
  M.svgPoint = (svg, evt) => {
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };

  /** 터치/마우스 공용 드래그 */
  M.draggable = (el, svg, { onMove, onStart, onEnd }) => {
    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      onStart && onStart(M.svgPoint(svg, e));
      const move = (ev) => onMove(M.svgPoint(svg, ev));
      const up = () => {
        el.classList.remove('dragging');
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointercancel', up);
        onEnd && onEnd();
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    });
  };

  /** 라벨 + 범위 슬라이더 */
  M.slider = ({ id, label, sym, min, max, step, value, color, fmt, onInput }) => {
    const out = M.h('output', { class: 'slider-val' });
    const input = M.h('input', { id, type: 'range', min, max, step, value });
    if (color) input.style.accentColor = `var(${color})`;
    const show = () => (out.textContent = fmt ? fmt(+input.value) : M.fmt(+input.value));
    input.addEventListener('input', () => {
      show();
      onInput && onInput(+input.value);
    });
    show();
    const wrap = M.h(
      'label',
      { class: 'slider', for: id },
      M.h('span', { class: 'slider-label' }, sym ? M.h('i', { class: 'm', style: color ? { color: `var(${color})` } : null }, sym) : null, label ? ' ' + label : ''),
      input,
      out
    );
    wrap.get = () => +input.value;
    wrap.set = (v) => {
      input.value = v;
      show();
    };
    return wrap;
  };

  /** 좌표평면. 픽셀 좌표계 viewBox 위에 단위를 매핑한다. */
  M.plane = ({ xmin, xmax, ymin, ymax, width = 400, labelEvery = 2, cls = '' }) => {
    const unit = width / (xmax - xmin);
    const height = (ymax - ymin) * unit;
    const X = (x) => (x - xmin) * unit;
    const Y = (y) => (ymax - y) * unit;
    const svg = M.s('svg', { viewBox: `0 0 ${width} ${height}`, class: 'plane ' + cls, role: 'img' });
    const grid = M.s('g', { class: 'grid' });
    for (let x = Math.ceil(xmin); x <= xmax; x++) grid.append(M.s('line', { x1: X(x), x2: X(x), y1: 0, y2: height }));
    for (let y = Math.ceil(ymin); y <= ymax; y++) grid.append(M.s('line', { x1: 0, x2: width, y1: Y(y), y2: Y(y) }));
    const axes = M.s(
      'g',
      { class: 'axes' },
      M.s('line', { x1: 0, x2: width, y1: Y(0), y2: Y(0) }),
      M.s('line', { x1: X(0), x2: X(0), y1: 0, y2: height })
    );
    const labels = M.s('g', { class: 'ticks' });
    for (let x = Math.ceil(xmin / labelEvery) * labelEvery; x <= xmax; x += labelEvery)
      if (x !== 0 && x > xmin && x < xmax) labels.append(M.s('text', { x: X(x), y: Y(0) + 14, 'text-anchor': 'middle' }, M.fmt(x)));
    for (let y = Math.ceil(ymin / labelEvery) * labelEvery; y <= ymax; y += labelEvery)
      if (y !== 0 && y > ymin && y < ymax) labels.append(M.s('text', { x: X(0) - 5, y: Y(y) + 4, 'text-anchor': 'end' }, M.fmt(y)));
    labels.append(M.s('text', { x: X(0) - 5, y: Y(0) + 14, 'text-anchor': 'end' }, '0'));
    svg.append(grid, axes, labels);
    const fnPath = (f, step = 0.05) => {
      let d = '';
      let pen = false;
      for (let x = xmin; x <= xmax + 1e-9; x += step) {
        const y = f(x);
        if (!isFinite(y) || y < ymin - 20 || y > ymax + 20) {
          pen = false;
          continue;
        }
        d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1);
        pen = true;
      }
      return d;
    };
    return { svg, X, Y, unit, width, height, fnPath, xmin, xmax, ymin, ymax };
  };

  /* ───────── 진도 저장: 기기(localStorage) + 가능하면 claude.ai 계정(db) ───────── */
  const LS_KEY = 'mathnote.progress.v1';
  const P = (M.progress = {
    data: { concepts: {} },
    listeners: [],
    db: null,
    docRef: null,
    timer: null,
  });

  function blank() {
    return { badges: {}, solved: {}, saved: {}, step: 0, updatedAt: 0 };
  }
  function mergeConcept(a, b) {
    const out = blank();
    out.badges = { ...(a.badges || {}), ...(b.badges || {}) };
    out.solved = { ...(a.solved || {}), ...(b.solved || {}) };
    const newer = (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a;
    const older = newer === a ? b : a;
    out.saved = { ...(older.saved || {}), ...(newer.saved || {}) };
    out.step = newer.step || 0;
    out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
    return out;
  }
  function mergeAll(a, b) {
    const ids = new Set([...Object.keys(a.concepts || {}), ...Object.keys(b.concepts || {})]);
    const concepts = {};
    ids.forEach((id) => (concepts[id] = mergeConcept((a.concepts || {})[id] || {}, (b.concepts || {})[id] || {})));
    return { concepts, level: b.level || a.level };
  }

  P.load = () => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) P.data = mergeAll(P.data, JSON.parse(raw));
    } catch (e) {}
  };
  P.get = (id) => (P.data.concepts[id] = P.data.concepts[id] || blank());
  P.touch = (id) => {
    P.get(id).updatedAt = Date.now();
    P.save();
  };
  P.award = (id, badge) => {
    const c = P.get(id);
    if (c.badges[badge]) return false;
    c.badges[badge] = Date.now();
    P.touch(id);
    P.listeners.forEach((fn) => fn(id, badge));
    return true;
  };
  P.onAward = (fn) => P.listeners.push(fn);
  P.save = () => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(P.data));
    } catch (e) {}
    clearTimeout(P.timer);
    P.timer = setTimeout(() => {
      if (P.docRef) P.docRef.set({ json: JSON.stringify(P.data), updatedAt: Date.now() }).catch(() => {});
    }, 1200);
  };
  /** claude.ai 안에서 열렸으면 계정에 진도를 동기화 */
  P.connect = async (onSynced) => {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      P.docRef = db.doc('progress/' + uid);
      const snap = await P.docRef.get();
      if (snap.exists) {
        const remote = JSON.parse(snap.data().json || '{}');
        P.data = mergeAll(remote, P.data);
      }
      P.save();
      onSynced && onSynced();
    } catch (e) {
      P.docRef = null;
    }
  };

  /** AI 튜터(claude.ai의 sample 기능). 없으면 null */
  let samplePromise = null;
  M.getSample = () => {
    if (!samplePromise) samplePromise = window.claude && window.claude.use ? claude.use('sample').catch(() => null) : Promise.resolve(null);
    return samplePromise;
  };
})();
