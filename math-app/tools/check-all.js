const { chromium } = require('playwright');
(async () => {
  const S = process.argv[2] || '.'; const BASE = process.env.BASE || 'http://localhost:8765';
  const ids = [4,5,6,7].flatMap(l => Array.from({length:10},(_,i)=>'L'+l+'-'+String(i+1).padStart(2,'0')));
  const b = await chromium.launch();
  for (const vp of [{ width: 400, height: 860 }, { width: 820, height: 1180 }]) {
    const p = await b.newPage({ viewport: vp });
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => m.type() === 'error' && errs.push('console ' + m.text()));
    await p.goto(BASE + '/index.html#map');
    await p.waitForTimeout(600);
    const open = await p.$$eval('.concept.open', (els) => els.length);
    console.log(vp.width, 'open concepts on map:', open);
    for (const id of ids) {
      await p.goto(BASE + '/index.html#' + id);
      await p.reload();
      await p.waitForTimeout(300);
      for (let i = 0; i < 6; i++) {
        await p.click(`.step[data-i="${i}"]`);
        await p.waitForTimeout(250);
        const r = await p.evaluate(() => {
          const st = document.querySelector('.stage').getBoundingClientRect();
          const over = [...document.querySelectorAll('.stage *')].filter((e) => {
            const q = e.getBoundingClientRect();
            return q.width && q.right > st.right + 1 && !e.closest('.formula,.eqline,.table-wrap');
          }).length;
          const nul = /\bnull\b|undefined|NaN/.test(document.querySelector('.stage').innerText);
          const multi = [...document.querySelectorAll('.stage .formula:not(.big-formula), .stage .eqline, .stage .nw')].filter((e) => {
            const lh = parseFloat(getComputedStyle(e).lineHeight) || 30;
            return e.getBoundingClientRect().height > lh * 1.9 && !e.querySelector('.frac');
          }).length;
          return { over, nul, multi, hscroll: document.documentElement.scrollWidth - innerWidth };
        });
        if (r.over || r.nul || r.multi || r.hscroll > 0) console.log(vp.width, id, i, JSON.stringify(r));
        if (process.env.SHOTS && vp.width === 820 && i === 2) await p.screenshot({ path: `${S}/all-${id}-2.png`, fullPage: true });
      }
    }
    console.log(vp.width, 'errors:', errs.length ? errs.slice(0, 5) : 'none');
    await p.close();
  }
  await b.close();
})();
