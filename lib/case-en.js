/* English for a case page that is written in Chinese: with ?lang=en (Dine with Cin passes its language in), every
   piece of Chinese on the page is swapped for its English from window.CASE_EN (set by the page just before this
   script), and anything the page's own script writes later is swapped as it appears. */
(function () {
  if (!/[?&]lang=en\b/.test(location.search) || !window.CASE_EN) return;
  const M = window.CASE_EN, R = document.documentElement, CJK = /[㐀-鿿]/;
  R.lang = 'en'; R.classList.add('en');
  const st = document.createElement('style'); st.textContent = 'html.en .intro-cn, html.en .zh-headline { display: none; }'; document.head.appendChild(st);   // (the English headline above already says it)
  const PAT = [
    [/^放大：(.+)$/, (m, a) => 'Enlarge: ' + tr(a)],
    [/^品牌長文｜第 (\d+) 段 \/ (\d+)$/, (m, a, b) => `Editorial | part ${a} / ${b}`],
    [/^品牌長文第 (\d+) 段$/, (m, a) => `Editorial, part ${a}`],
    [/^(\d+) \/ (.+)$/, (m, a, b) => `${a} / ${tr(b)}`],
  ];
  function tr(k) { if (M[k] != null) return M[k]; for (const [re, f] of PAT) { const m = k.match(re); if (m) { const v = f(...m); if (!CJK.test(v) || v !== k) return v; } } return k; }
  const t = (s) => { if (!s || !CJK.test(s)) return s; const k = s.trim(); const v = tr(k); return v === k ? s : s.replace(k, v); };
  const ATTR = ['alt', 'aria-label', 'title', 'data-caption', 'placeholder'];
  const fix = (root) => {
    if (root.nodeType === 3) { const v = t(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, 5); let n = root;
    do { if (n.nodeType === 3) { const v = t(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
      else if (n.nodeName !== 'SCRIPT' && n.nodeName !== 'STYLE') ATTR.forEach((a) => { if (n.hasAttribute(a)) { const o = n.getAttribute(a), v = t(o); if (v !== o) n.setAttribute(a, v); } });
    } while ((n = w.nextNode()));
  };
  fix(document.body); document.title = t(document.title);
  const d = document.querySelector('meta[name="description"]'); if (d) d.content = t(d.content);
  document.querySelectorAll('noscript').forEach((e) => { e.textContent = 'Please enable JavaScript to turn the pages.'; });
  new MutationObserver((ms) => ms.forEach((m) => { if (m.type === 'characterData') fix(m.target); else if (m.type === 'attributes') fix(m.target); else m.addedNodes.forEach(fix); }))
    .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
})();
