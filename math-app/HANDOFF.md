# 서현 수학: 인계 문서 (Claude Code → Codex)

작성 2026-12-05 · 저장소 `JohannesPark-1789/gamja` · 브랜치 `claude/sleepy-archimedes-h60c1y` · 폴더 `math-app/`

## 1. 무엇을 만들었나
- **사용자:** 아빠가 딸 서현(중3)을 위해 만든 수학 개념 이해 앱이다. 공식을 외우는 대신 6단계로 이해하게 한다.
  - 궁금증 → 만지기 → 보기 → 기호로 → 설명하기 → 적용
- **커리큘럼:** 초1부터 고3까지 10레벨 × 10개념으로 짰다. 전체 계획은 `PLAN.md`에 있다.
- **구현 현황:** Lv4(중1), Lv5(중2), Lv6(중3), Lv7(고1)의 40개 개념이 완성됐다.
  - Lv1~3(초등)과 Lv8~10(고2 이상)은 개념 지도에 "준비 중"으로 보인다.
- **배포:** 지금은 claude.ai 아티팩트로만 배포돼 있다. https://claude.ai/artifact/J3rio7woKcgjy9pQNSAaXK 이며, 아빠 계정에서만 열린다.
- **기기:** 주 사용 기기는 아이패드(Safari)다.

## 2. 사용자가 원하는 다음 작업 (Codex 몫)
**Safari에서 앱만 단독으로 열리는 링크.** claude.ai 링크는 항상 claude.ai 화면 틀(iframe) 안에서 열린다. 그래서 iPad에서 전체 화면 유지가 불안정하고 상단 막대가 보인다.

가장 쉬운 길은 GitHub Pages 같은 정적 호스팅이다. 해야 할 일:
1. **완전한 HTML 문서로 감싸기.** `index.html`은 `<!doctype html><html><head>…<body>` 없이 쓰여 있다. 아티팩트 서비스가 게시할 때 이 뼈대를 씌워 주기 때문이다. 단독 호스팅에서는 직접 감싸야 하며, head에 다음을 넣는다.
   - `<meta charset="utf-8">`
   - `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
   - 홈 화면 앱용: `<meta name="apple-mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-status-bar-style" content="default">`
   - `<link rel="apple-touch-icon" href="…">` (감자 그림 `img/gamja-idea.png`를 정사각 아이콘으로 쓰면 된다)
   - `manifest.json` (`"display": "standalone"`)
   - `<title>`과 `<style>`은 지금처럼 문서 맨 앞에 두면 된다.
2. **홈 화면에서 실행.** 아이패드 Safari 공유 → "홈 화면에 추가"로 실행하면 주소창 없이 꽉 찬 화면이 된다. 이때 `js/fun.js`의 전체 화면 버튼은 필요 없다. standalone이면 숨기는 게 좋다(`navigator.standalone` 또는 `matchMedia('(display-mode: standalone)')`).
3. **⚠️ 공개 여부는 사용자 확인이 필요하다.** `gamja` 저장소는 public이고, 앱에 서현이 이름(`M.NAME`)과 가족 그림(`img/family.jpg`)이 들어 있다. Claude는 "단독 링크 판에서는 이름·가족 그림을 빼자"고 제안했지만 사용자는 아직 답하지 않았다. 올리기 전에 사용자에게 물어볼 것.
4. **claude.ai 밖에서 생기는 차이.** 코드는 이미 대비돼 있다.
   - AI 감자 튜터(설명하기 단계)는 `window.claude.use('sample')`을 쓴다. claude.ai 밖에서는 `window.claude`가 없어 `null`이 되고, "스스로 점검" 체크리스트로 자동 전환된다.
   - 진도는 `localStorage`(`mathnote.progress.v1`)에 저장된다. claude.ai 안에서는 계정 db(`progress/<userId>`)에도 동기화되지만, 단독 링크에서는 기기에만 남는다. 두 쪽 진도는 이어지지 않는다.
   - 다른 AI(OpenAI 등)로 튜터를 대신하려면 서버나 API 키가 필요하다. 키를 브라우저 코드에 넣으면 안 된다.

## 3. 구조
```
math-app/
  index.html            CSS 전부(인라인) + 스크립트 태그. 문서 뼈대 없음(위 2-1 참고)
  PLAN.md               10레벨×10개념 계획, 학습 철학
  HANDOFF.md            이 문서
  img/                  family.jpg(가족 크레파스 그림), gamja-*.png(감자 표정 6종)
  js/core.js            M.h / M.s(DOM·SVG 생성), M.slider, M.plane(좌표평면), M.draggable(포인터 드래그), M.tween, M.fmt, 진도 저장(M.progress), M.getSample
  js/curriculum.js      M.levels(100개 개념 제목·공식, id 형식 'L6-05'), M.BADGES
  js/fun.js             감자(M.potato, M.say), 색종이(M.confetti), 연속 학습일, 공식 한 줄 유지(M.keepMath, M.fitFormulas, M.polish), 전체 화면·배율 고정
  js/engine.js          6단계 레슨 엔진(M.renderLesson), 문제(M.renderProblems), 설명하기+AI 튜터(M.renderTeach), M.linkSymbols, M.predict, 토스트
  js/concepts/*.js      개념 하나 = 파일 하나. M.concepts['L?-??'] = {prereq, steps:{hook,concrete,pictorial,abstract}, teach, problems}
  js/app.js             개념 지도(홈) + 해시 라우터(#map, #L6-05)
  tools/check-all.js    Playwright 회귀 점검 (아래 5장)
```
- 빌드 없음, 외부 라이브러리 없음. 바닐라 JS를 클래식 `<script>`로 순서대로 로드한다.
- 새 개념을 추가하려면:
  1. `js/concepts/<이름>.js`를 만든다.
  2. `index.html`에 `<script charset="utf-8" src="js/concepts/<이름>.js"></script>`를 `app.js` 앞에 넣는다.
  3. 개념 id는 `js/curriculum.js` 순서를 따른다.

## 4. 반드시 지킬 규칙 (사용자가 직접 요구한 것)
- **공식은 무조건 한 줄.** 공식이 중간에서 줄바꿈되면 안 된다.
  - 공식은 `.formula`(nowrap) 또는 `.eqline`에 넣는다.
  - 내용을 바꾼 뒤에는 `M.fitFormulas(container)`를 호출한다. 넓이가 모자라면 글자가 줄어든다.
  - 문장 속 수식은 `M.keepMath`가 자동으로 nowrap으로 묶는다.
- **재미있어야 한다.** 감자 캐릭터, 색종이, 칭찬 토스트, 연속 정답 콤보, 연속 학습일 같은 요소를 유지한다.
- **감자는 집 강아지(포메라니안)다.**
  - 표정 그림 `img/gamja-*.png`는 사용자가 준 스티커에 색연필 질감을 입힌 것이다.
  - 화면 분위기는 가족 크레파스 그림(`img/family.jpg`)에 맞춘다: 따뜻한 종이색 바탕, 손글씨 제목(Gaegu).
- **기호별 고정 색.** a는 파랑(`--A`), b는 주황(`--B`), c는 초록(`--C`)을 그림·식·슬라이더 전체에 똑같이 쓴다.
- **아이패드 기준으로 만든다.** 터치 드래그는 `M.draggable`(pointer events)을 쓰고, 손잡이 반지름은 14px 이상으로 한다.
- **배율은 1로 고정한다.** 핀치·더블탭 확대는 `js/fun.js`에서 막고 있다.
- **null을 DOM에 넣지 않는다.** DOM의 `el.append(null)`은 "null"이라는 글자를 찍는다. 대신 `''`를 넘긴다(`M.h`/`M.s`의 자식 인자는 null을 알아서 건너뛴다).
- **개념 파일에 CSS를 넣을 때:** `<style id="xx-style">`로 한 번만 주입한다. 클래스 이름은 접두어를 붙이고, 색은 기존 CSS 변수만 쓴다(다크 모드 대응).
- **그림 배지 미션:** 개념마다 하나씩 있다. 처음 상태에서 이미 달성된 상태면 안 된다.

## 5. 실행과 점검
```bash
cd math-app && python3 -m http.server 8765      # 로컬 서버
# 다른 터미널 (Playwright 필요)
node tools/check-all.js                          # Lv4~7 40개 × 6단계 × (400px, 820px)
SHOTS=1 node tools/check-all.js ./shots          # 보기 단계 스크린샷 저장
```
- 점검 항목은 다섯 가지다.
  - 페이지 오류
  - 가로 스크롤
  - 스테이지 오른쪽 밖으로 삐져나감
  - 공식 2줄 줄바꿈
  - "null/undefined/NaN" 글자
- L7-06(직선의 방정식)에서 overflow가 보고되는 것은 거짓 경보다. SVG 안의 긴 직선이 그림 틀에서 잘리는 것뿐이다.

## 6. 알려진 사항 / 남은 일
- **실기기 미확인:** 실제 아이패드 터치는 확인하지 못했다. 드래그는 Playwright 마우스로만 시험했다.
- **AI 튜터 미확인:** AI 튜터 대화는 claude.ai 안에서만 시험할 수 있어서 확인하지 못했다.
- **전체 화면 (claude.ai 판):**
  - `body`를 전체 화면으로 띄우고 body 안에서 스크롤한다.
  - 스크롤이 맨 위·맨 아래에 닿으면 1px 안쪽으로 되돌린다. iPad Safari의 쓸어내려 닫기를 막기 위해서다.
  - 저절로 꺼지면 다음 탭에 다시 켜진다.
  - 단독 링크 + 홈 화면 실행으로 가면 이 장치는 필요 없다.
- **작은 화면:** L7-09 순열 화면에서 n=5, r=3이면 폰 폭에서 그림이 작다.
- **남은 레벨:** Lv1~3, Lv8~10 개념 60개가 남아 있다. 같은 규칙과 같은 6단계 구조로 만들면 된다.
- **나중 단계 계획(PLAN.md):** 간격 복습(1·3·7·21일), 부모 대시보드, AR.
- **커밋 메시지:** 일부 커밋 메시지가 "WIP"이지만 내용은 최종본이다.
