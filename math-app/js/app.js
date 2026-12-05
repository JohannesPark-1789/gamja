/* 개념 지도(홈) + 라우터 */
(function () {
  const { h } = M;
  const app = document.getElementById('app');
  const START_LEVEL = 6; // 중3

  function isDone(id) {
    const r = M.progress.data.concepts[id];
    return !!r && M.BADGES.every(([k]) => r.badges[k]);
  }

  function greeting(nextUp) {
    const s = M.streak();
    const hr = new Date().getHours();
    const hi = hr < 12 ? '좋은 아침' : hr < 18 ? '안녕' : '오늘도 수고했어';
    const lines = [`${M.NAME}아, ${hi}!`];
    if (s >= 2) lines.push(`벌써 <b>${s}일 연속</b>이야. 감자가 꼬리를 막 흔들어.`);
    lines.push(nextUp ? `오늘은 <b>${nextUp.title}</b> 어때? 왜 그런지 같이 알아내 보자.` : '이 레벨에서 열린 개념은 다 정복했어! 다음 개념을 기다려 줘.');
    return lines.join('<br>');
  }

  function renderMap() {
    const lvN = M.progress.data.level || START_LEVEL;
    const lv = M.levels[lvN - 1];
    const doneCount = lv.items.filter((it) => isDone(it.id)).length;
    const nextUp = lv.items.find((it) => M.concepts[it.id] && !isDone(it.id));

    const chips = h(
      'nav',
      { class: 'level-chips', 'aria-label': '레벨 선택' },
      M.levels.map((L) =>
        h(
          'button',
          {
            type: 'button',
            class: 'lv-chip' + (L.n === lvN ? ' current' : '') + (L.items.some((it) => M.concepts[it.id]) ? ' has-open' : ''),
            'aria-pressed': L.n === lvN ? 'true' : 'false',
            onclick: () => {
              M.progress.data.level = L.n;
              M.progress.save();
              renderMap();
            },
          },
          h('span', { class: 'lv-n' }, L.n),
          h('span', { class: 'lv-g' }, L.grade)
        )
      )
    );

    const card = (it) => {
      const open = !!M.concepts[it.id];
      const rec = M.progress.data.concepts[it.id];
      const done = isDone(it.id);
      const inner = [
        h('span', { class: 'c-no' }, it.no),
        h('h3', null, it.title),
        h('p', { class: 'c-formula' }, it.formula),
        open ? M.badgeRow(rec, true) : h('span', { class: 'soon' }, '준비 중'),
      ];
      if (open) {
        const pre = (M.concepts[it.id].prereq || []).map((p) => M.conceptMeta(p)).filter(Boolean);
        if (pre.length) inner.push(h('p', { class: 'c-pre' }, '먼저: ' + pre.map((p) => `Lv${p.level} ${p.title}`).join(', ')));
        return h('a', { class: 'concept open' + (done ? ' done' : ''), href: '#' + it.id }, inner);
      }
      return h('div', { class: 'concept locked', 'aria-disabled': 'true' }, inner);
    };

    app.replaceChildren(
      h(
        'header',
        { class: 'home-head' },
        h('figure', { class: 'family' }, h('img', { src: 'img/family.jpg', alt: '아빠와 서현이, 그리고 감자', width: 640, height: 624 })),
        h(
          'div',
          { class: 'hero-say' },
          h('div', { class: 'brand' }, h('h1', null, `${M.NAME} 수학`), h('p', { class: 'tagline' }, '외우지 말고, 왜 그런지 알아내기.'), M.fullscreenButton()),
          M.say(greeting(nextUp), M.streak() >= 2 ? 'stamp' : 'hello', 'hero'),
          h(
            'div',
            { class: 'stats' },
            h('div', { class: 'stat' }, h('b', null, M.streak()), h('span', null, '일 연속')),
            h('div', { class: 'stat' }, h('b', null, M.totalBadges()), h('span', null, '배지')),
            h('div', { class: 'stat' }, h('b', null, M.levels.reduce((n, L) => n + L.items.filter((it) => isDone(it.id)).length, 0)), h('span', null, '정복한 공식'))
          )
        )
      ),
      chips,
      h(
        'section',
        { class: 'level' },
        h(
          'div',
          { class: 'level-head' },
          h('div', null, h('p', { class: 'eyebrow' }, `Lv ${lv.n} · ${lv.grade}${lv.n === START_LEVEL ? ' · 시작 레벨' : ''}`), h('h2', null, lv.theme)),
          h('p', { class: 'level-count' }, h('b', null, doneCount), ` / 10 정복`)
        ),
        nextUp ? h('a', { class: 'next-up', href: '#' + nextUp.id }, h('span', { class: 'eyebrow' }, '지금 할 개념'), h('strong', null, nextUp.title), h('span', { class: 'go' }, '시작하기 →')) : null,
        h('div', { class: 'concept-grid' }, lv.items.map(card))
      ),
      h(
        'section',
        { class: 'howto' },
        h('h2', null, '한 개념을 배우는 6단계'),
        h('ol', { class: 'howto-steps' }, ...[
          ['궁금증', '생활 속 질문 하나와 예측'],
          ['만지기', '조각을 옮기고 점을 끌며 직접 해 보기'],
          ['보기', '그림·그래프·표가 함께 움직이는 화면'],
          ['기호로', '공식의 기호를 누르면 그림의 해당 부분이 빛남'],
          ['설명하기', 'AI 튜터에게 내 말로 설명하기'],
          ['적용', '처음 보는 문제와 생활 문제'],
        ].map(([t, d]) => h('li', null, h('b', null, t), h('span', null, d)))),
        h('p', { class: 'muted' }, '배지 4개(계산·그림·설명·응용)를 모두 모으면 그 개념은 정복!')
      )
    );
    M.polish(app);
  }

  function route() {
    const id = location.hash.slice(1);
    if (M.concepts[id]) M.renderLesson(app, id);
    else renderMap();
    window.scrollTo(0, 0);
  }

  M.progress.load();
  window.addEventListener('hashchange', route);
  route();
  M.progress.connect(() => {
    if (!M.concepts[location.hash.slice(1)]) renderMap();
  });
})();
