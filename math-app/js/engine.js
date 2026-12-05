/* 6단계 학습 루프 엔진: 궁금증 → 만지기 → 보기 → 기호로 → 설명하기 → 적용 */
(function () {
  const { h } = M;

  M.STEPS = [
    ['hook', '궁금증'],
    ['concrete', '만지기'],
    ['pictorial', '보기'],
    ['abstract', '기호로'],
    ['teach', '설명하기'],
    ['apply', '적용'],
  ];
  const BADGE_NAME = Object.fromEntries(M.BADGES);

  /* ───────── 토스트 ───────── */
  M.toast = (msg, mood = 'cheer') => {
    let box = document.getElementById('toast');
    if (!box) document.body.append((box = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' })));
    box.replaceChildren(M.potato(mood, 40), h('span', null, msg));
    box.classList.add('show');
    clearTimeout(box._t);
    box._t = setTimeout(() => box.classList.remove('show'), 2600);
  };

  M.badgeRow = (rec, compact) =>
    h(
      'div',
      { class: 'badges' + (compact ? ' compact' : '') },
      M.BADGES.map(([k, name]) => h('span', { class: 'badge' + (rec && rec.badges[k] ? ' on' : ''), title: name }, compact ? name[0] : name))
    );

  /* ───────── 레슨 화면 ───────── */
  M.renderLesson = (root, id, stepKey) => {
    const meta = M.conceptMeta(id);
    const def = M.concepts[id];
    const rec = M.progress.get(id);
    M.markStudied();
    let step = Math.max(0, M.STEPS.findIndex(([k]) => k === stepKey));
    if (!stepKey) step = rec.step || 0;

    const ctx = {
      id,
      rec,
      award(b) {
        if (M.progress.award(id, b)) {
          M.toast(`${M.NAME}아, ‘${BADGE_NAME[b]}’ 배지 획득!`);
          M.confetti(60);
          refreshBadges();
          if (M.BADGES.every(([k]) => rec.badges[k]))
            setTimeout(() => {
              M.toast(`${meta.title} 완전 정복! 개념 지도에 별이 켜졌어.`, 'stamp');
              M.confetti(160);
            }, 2800);
        }
      },
      save(k, v) {
        rec.saved[k] = v;
        M.progress.touch(id);
      },
      saved: (k) => rec.saved[k],
      goto: (k) => show(M.STEPS.findIndex(([s]) => s === k)),
    };

    const badgeSlot = h('div', { class: 'lesson-badges' });
    const refreshBadges = () => badgeSlot.replaceChildren(M.badgeRow(rec));
    refreshBadges();

    const tabs = h(
      'nav',
      { class: 'steps', 'aria-label': '학습 단계' },
      M.STEPS.map(([k, name], i) =>
        h('button', { class: 'step', type: 'button', 'data-i': i, onclick: () => show(i) }, h('span', { class: 'step-no' }, i + 1), h('span', { class: 'step-name' }, name))
      )
    );
    const stage = h('section', { class: 'stage', 'aria-live': 'polite' });
    const prev = h('button', { class: 'btn ghost', type: 'button', onclick: () => show(step - 1) }, '← 이전');
    const next = h('button', { class: 'btn primary', type: 'button' }, '다음 →');

    root.replaceChildren(
      h(
        'header',
        { class: 'lesson-head' },
        h('a', { class: 'back', href: '#map' }, '← 개념 지도'),
        h('div', { class: 'lesson-title' }, h('span', { class: 'code' }, `Lv ${meta.level} · ${meta.no}`), h('h1', null, meta.title)),
        badgeSlot,
        M.fullscreenButton()
      ),
      tabs,
      stage,
      h('footer', { class: 'lesson-foot' }, prev, next)
    );

    function show(i, quiet) {
      step = M.clamp(i, 0, M.STEPS.length - 1);
      rec.step = step;
      M.progress.touch(id);
      const [key, name] = M.STEPS[step];
      tabs.querySelectorAll('.step').forEach((b, j) => {
        b.classList.toggle('current', j === step);
        b.setAttribute('aria-current', j === step ? 'step' : 'false');
      });
      prev.disabled = step === 0;
      next.textContent = step === M.STEPS.length - 1 ? '개념 지도로 →' : `다음: ${M.STEPS[step + 1][1]} →`;
      next.onclick = step === M.STEPS.length - 1 ? () => (location.hash = '#map') : () => show(step + 1);

      const body = h('div', { class: 'stage-body' });
      let goal = '';
      if (key === 'teach') {
        goal = '친구에게 가르치듯 “왜 그런지” 내 말로 설명해 봐. 튜터는 답을 알려주지 않고 질문만 해.';
        M.renderTeach(body, def.teach, ctx, meta);
      } else if (key === 'apply') {
        goal = '처음 보는 문제에 써 보기. 계산 문제를 다 맞히면 ‘계산’, 생활 문제를 다 맞히면 ‘응용’ 배지.';
        M.renderProblems(body, def.problems, ctx);
      } else {
        const s = def.steps[key];
        goal = s.goal;
        s.render(body, ctx);
      }
      const mood = { hook: 'think', concrete: 'explore', pictorial: 'explore', abstract: 'think', teach: 'listen', apply: 'cheer' }[key];
      stage.replaceChildren(h('div', { class: 'stage-head' }, h('div', null, h('span', { class: 'stage-no' }, `${step + 1} / 6`), h('h2', null, name)), M.say(goal, mood, 'goal')), body);
      M.polish(stage);
      if (!quiet) stage.scrollIntoView({ block: 'start', behavior: M.reducedMotion() ? 'auto' : 'smooth' });
    }
    show(step, true);
  };

  /* ───────── 문제 풀기 ───────── */
  const parseNum = (s) => {
    s = String(s).replace(/[−–]/g, '-').replace(/,/g, '').replace(/\s/g, '');
    if (!s) return NaN;
    if (s.includes('/')) {
      const [a, b] = s.split('/').map(Number);
      return a / b;
    }
    return Number(s);
  };

  const PRAISE = ['정답! 역시 서현이야', '맞았어! 감자가 꼬리 흔드는 중', '딱 맞았어!', '완벽해! 이유까지 알고 푼 거지?', '정답! 머리가 반짝반짝'];
  M.renderProblems = (root, problems, ctx) => {
    const solved = ctx.rec.solved;
    let combo = 0;
    const checkBadges = () => {
      for (const b of ['calc', 'apply']) {
        const ps = problems.filter((p) => p.badge === b);
        if (ps.length && ps.every((p) => solved[p.id])) ctx.award(b);
      }
    };
    const groups = [
      ['calc', '계산 연습'],
      ['apply', '생활 속 응용'],
    ];
    groups.forEach(([b, title]) => {
      root.append(h('h3', { class: 'group-title' }, title));
      problems
        .filter((p) => p.badge === b)
        .forEach((p, idx) => root.append(problemCard(p, idx + 1)));
    });

    function problemCard(p, n) {
      let tries = 0;
      const fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
      const card = h('article', { class: 'problem' + (solved[p.id] ? ' solved' : '') }, h('div', { class: 'ptext' }, h('span', { class: 'qn' }, n), h('span', { html: p.q })));
      const done = (ok, ev) => {
        tries++;
        if (ok) {
          const fresh = !solved[p.id];
          solved[p.id] = true;
          card.classList.add('solved');
          fb.className = 'feedback ok';
          fb.innerHTML = '맞았어! ' + (p.why || '');
          if (fresh) {
            combo = tries === 1 ? combo + 1 : 0;
            const r = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : null;
            M.confetti(28, r ? { x: r.left + r.width / 2, y: r.top } : null);
            M.toast(combo >= 3 ? `${combo}문제 연속 한 번에 정답! 감자가 깡충깡충` : PRAISE[(Math.random() * PRAISE.length) | 0]);
          }
          M.progress.touch(ctx.id);
          checkBadges();
        } else {
          combo = 0;
          fb.className = 'feedback no';
          fb.innerHTML = tries >= 2 && p.why ? '풀이: ' + p.why : '다시 생각해 봐. ' + (p.hint ? '힌트: ' + p.hint : '');
          if (tries === 1) M.toast('괜찮아, 틀려야 배우는 거야. 한 번 더!', 'oops');
        }
        M.keepMath(fb);
      };
      if (p.type === 'choice') {
        const opts = h(
          'div',
          { class: 'options' },
          p.options.map((o, i) =>
            h(
              'button',
              {
                class: 'opt',
                type: 'button',
                html: o,
                onclick: (e) => {
                  opts.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                  e.currentTarget.classList.add('picked');
                  done(i === p.answer, e);
                },
              }
            )
          )
        );
        card.append(opts);
      } else {
        const input = h('input', { id: 'ans-' + p.id, class: 'ans', inputmode: 'decimal', autocomplete: 'off', placeholder: '답', 'aria-label': '답 입력' });
        const go = () => {
          const v = parseNum(input.value);
          if (!isFinite(v)) {
            fb.className = 'feedback no';
            fb.textContent = '숫자로 적어 줘. 분수는 3/4, 음수는 -2 처럼.';
            return;
          }
          done(Math.abs(v - p.answer) <= (p.tol ?? 0.01), { currentTarget: input });
        };
        input.addEventListener('keydown', (e) => e.key === 'Enter' && go());
        card.append(h('div', { class: 'ans-row' }, input, p.unit ? h('span', { class: 'unit' }, p.unit) : null, h('button', { class: 'btn primary', type: 'button', onclick: go }, '확인')));
      }
      if (solved[p.id]) {
        fb.className = 'feedback ok';
        fb.innerHTML = '이미 맞힌 문제야. ' + (p.why || '');
      }
      card.append(fb);
      return card;
    }
  };

  /* ───────── 설명하기 (AI 튜터) ───────── */
  M.renderTeach = (root, teach, ctx, meta) => {
    const st = ctx.saved('teach') || { turns: [], covered: [] };
    const covered = new Set(st.covered);
    const ideas = h('ol', { class: 'ideas' });
    const drawIdeas = () =>
      ideas.replaceChildren(
        ...teach.keyIdeas.map((t, i) => h('li', { class: covered.has(i) ? 'found' : '' }, covered.has(i) ? t : '아직 숨어 있는 핵심 아이디어'))
      );
    drawIdeas();

    const log = h('div', { class: 'chat', 'aria-live': 'polite' });
    const bubble = (who, text) =>
      log.append(
        who === 'me'
          ? h('div', { class: 'bubble me' }, h('span', { class: 'who' }, M.NAME), h('p', null, text))
          : h('div', { class: 'bubble tutor' }, h('span', { class: 'avatar' }, M.potato('listen', 44)), h('div', null, h('span', { class: 'who' }, '감자 튜터'), h('p', null, text)))
      );
    st.turns.forEach((t) => bubble(t.role === 'user' ? 'me' : 'tutor', t.text));

    const input = h('textarea', { id: 'teach-' + ctx.id, rows: 5, placeholder: teach.starter || '나는 이렇게 생각해. 왜냐하면…' });
    const sendBtn = h('button', { class: 'btn primary', type: 'button' }, '튜터에게 설명하기');
    const status = h('p', { class: 'muted small', 'aria-live': 'polite' });
    const selfCheck = h('div', { class: 'selfcheck', hidden: true });

    root.append(
      h('div', { class: 'teach-prompt' }, h('p', { class: 'big' }, teach.prompt)),
      h('div', { class: 'ideas-box' }, h('h3', null, `핵심 아이디어 ${teach.keyIdeas.length}개를 찾아라`), ideas),
      log,
      h('div', { class: 'composer' }, input, h('div', { class: 'row' }, sendBtn, h('span', { class: 'muted small' }, '아이패드 키보드의 마이크 버튼을 누르면 말로 해도 돼.')), status),
      selfCheck
    );

    const persist = () => {
      st.covered = [...covered];
      ctx.save('teach', st);
    };
    const finishIfDone = () => {
      if (covered.size === teach.keyIdeas.length) {
        ctx.award('explain');
        status.textContent = '핵심 아이디어를 모두 네 말로 설명했어. 이제 너는 이 개념을 가르칠 수 있어!';
      }
    };

    function showSelfCheck(reason) {
      selfCheck.hidden = false;
      selfCheck.replaceChildren(
        h('h3', null, '스스로 점검하기'),
        h('p', { class: 'muted small' }, reason + ' 내 설명에 아래 내용이 들어 있으면 체크해. 정직하게!'),
        ...teach.keyIdeas.map((t, i) => {
          const cb = h('input', { type: 'checkbox', id: `sc-${ctx.id}-${i}`, checked: covered.has(i) });
          cb.addEventListener('change', () => {
            if (input.value.trim().length < 30 && !st.turns.length) {
              cb.checked = false;
              status.textContent = '먼저 위 칸에 설명을 30자 이상 적어 줘.';
              return;
            }
            cb.checked ? covered.add(i) : covered.delete(i);
            drawIdeas();
            persist();
            finishIfDone();
          });
          return h('label', { class: 'check', for: `sc-${ctx.id}-${i}` }, cb, h('span', null, t));
        })
      );
    }

    sendBtn.addEventListener('click', async () => {
      const text = input.value.trim();
      if (text.length < 10) {
        status.textContent = '조금 더 길게 설명해 줘. 한두 문장이면 충분해.';
        return;
      }
      const sample = await M.getSample();
      if (!sample) {
        if (!st.turns.length) st.turns.push({ role: 'user', text });
        persist();
        showSelfCheck('여기서는 AI 튜터를 쓸 수 없어(claude.ai 안에서 열면 쓸 수 있어).');
        return;
      }
      sendBtn.disabled = true;
      bubble('me', text);
      input.value = '';
      status.textContent = '감자 튜터가 읽고 생각하는 중…';
      const history = st.turns.map((t) => `${t.role === 'user' ? '학생' : '튜터'}: ${t.text}`).join('\n');
      const prompt = [
        `너는 "감자 튜터"야. ${M.NAME}네 집 포메라니안 강아지 감자가 튜터가 된 캐릭터로, 한국 중학교 3학년 ${M.NAME}에게 수학을 가르쳐. 다정하고 유쾌하게, 가끔 강아지다운 말투(멍!)도 살짝. 주제: "${meta.title}" (${meta.formula}).`,
        `학생은 이 공식이 "왜" 성립하는지 자기 말로 설명하는 연습을 하고 있어. 질문: ${teach.prompt}`,
        '규칙:',
        '- 정답이나 완성된 설명을 대신 말해주지 마. 대신 학생이 스스로 떠올리게 질문해.',
        '- 학생 말에서 맞는 부분을 구체적으로 짚어 칭찬해. 틀린 부분이 있으면 부드럽게 반례나 질문으로 알려줘.',
        `- ${M.NAME}의 이름을 가끔 불러 주고, 반말로 친근하고 재밌게. 피드백과 질문을 합쳐 4문장 이내.`,
        '- 학생이 핵심 아이디어를 "자기 말로" 담았을 때만 covered에 넣어. 단어만 나열했으면 넣지 마. 표현은 달라도 의미가 맞으면 인정해.',
        '핵심 아이디어(번호: 내용):',
        teach.keyIdeas.map((t, i) => `${i}: ${t}`).join('\n'),
        `이미 인정된 번호: [${[...covered].join(', ')}]`,
        history ? `지금까지 대화:\n${history}` : '',
        `학생의 새 설명:\n"""${text.slice(0, 3000)}"""`,
        '다음 JSON 하나로만 답해: {"covered": [새로 인정할 번호들], "feedback": "칭찬과 짚어줄 점", "question": "아직 빠진 아이디어로 이끄는 질문 하나 (모두 설명했으면 빈 문자열)"}',
      ]
        .filter(Boolean)
        .join('\n');
      try {
        const r = await sample.json(prompt, { cache: false });
        const newly = Array.isArray(r.covered) ? r.covered.map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < teach.keyIdeas.length) : [];
        newly.forEach((i) => covered.add(i));
        const reply = [r.feedback, r.question].filter((s) => typeof s === 'string' && s.trim()).join(' ');
        st.turns.push({ role: 'user', text }, { role: 'tutor', text: reply });
        st.turns = st.turns.slice(-12);
        bubble('tutor', reply || '좋아, 계속 설명해 줘.');
        drawIdeas();
        persist();
        status.textContent = newly.length ? `새 핵심 아이디어 ${newly.length}개 발견!` : '';
        if (newly.length) M.confetti(30);
        finishIfDone();
      } catch (e) {
        const code = e && e.code;
        if (code === 'not_granted' || code === 'sampling_disabled' || code === 'capability_disabled') {
          st.turns.push({ role: 'user', text });
          persist();
          showSelfCheck('AI 튜터 사용이 허용되지 않았어.');
          status.textContent = '';
        } else if (code === 'rate_limited') {
          status.textContent = '튜터가 잠깐 바빠. 1분 뒤에 다시 보내 줘.';
          input.value = text;
        } else {
          status.textContent = '튜터와 연결이 잠깐 끊겼어. 다시 보내 줘.';
          input.value = text;
        }
      } finally {
        sendBtn.disabled = false;
      }
    });
    if (covered.size === teach.keyIdeas.length) status.textContent = '이미 모든 핵심 아이디어를 설명했어. 더 이야기해도 좋아.';
  };

  /* ───────── 공식 기호 ↔ 그림 연결 ─────────
     formulaEl 안의 [data-sym] 을 누르면 figure 안의 같은 data-sym 요소가 강조되고 설명이 나온다. */
  M.linkSymbols = (formulaEl, figureEl, notes, noteEl) => {
    const intro = noteEl.innerHTML;
    const syms = formulaEl.querySelectorAll('[data-sym]');
    const pick = (sym) => {
      formulaEl.querySelectorAll('[data-sym]').forEach((e) => e.classList.toggle('lit', e.dataset.sym.split(' ').includes(sym)));
      figureEl.querySelectorAll('[data-sym]').forEach((e) => e.classList.toggle('lit', e.dataset.sym.split(' ').includes(sym)));
      figureEl.classList.toggle('has-lit', !!sym);
      noteEl.innerHTML = notes[sym] || intro;
    };
    syms.forEach((e) => {
      e.setAttribute('role', 'button');
      e.setAttribute('tabindex', '0');
      const first = e.dataset.sym.split(' ')[0];
      e.addEventListener('click', (ev) => {
        ev.stopPropagation();
        pick(first);
      });
      e.addEventListener('keydown', (k) => {
        if (k.key === 'Enter' || k.key === ' ') {
          k.preventDefault();
          k.stopPropagation();
          pick(first);
        }
      });
    });
    return pick;
  };

  /* ───────── 예측 질문 (궁금증 단계): 정답 채점 없이 내 생각을 기록 ───────── */
  M.predict = (root, ctx, key, question, options) => {
    const prev = ctx.saved(key);
    const fb = h('p', { class: 'muted small' }, prev != null ? '네 예측을 기록해 뒀어. 뒤에서 확인해 보자.' : '틀려도 괜찮아. 짐작만 해 봐.');
    root.append(
      h(
        'div',
        { class: 'predict' },
        h('p', { class: 'predict-q' }, h('strong', null, '예측해 보기 '), question),
        h(
          'div',
          { class: 'options' },
          options.map((o, i) =>
            h(
              'button',
              {
                class: 'opt' + (prev === i ? ' picked' : ''),
                type: 'button',
                html: o,
                onclick: (e) => {
                  e.currentTarget.parentNode.querySelectorAll('.opt').forEach((b) => b.classList.remove('picked'));
                  e.currentTarget.classList.add('picked');
                  ctx.save(key, i);
                  fb.textContent = '기록했어! 다음 단계에서 직접 확인해 보자.';
                },
              }
            )
          )
        ),
        fb
      )
    );
  };
})();
