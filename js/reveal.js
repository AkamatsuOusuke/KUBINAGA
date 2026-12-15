// ==============================
//  スクロールで要素がふわっと出てくる
//  （js/members.js より後に読み込む：劇団員カードにも動きをつけるため）
// ==============================
(() => {
  // ---------- 大きい文章を1文字ずつに分ける ----------
  const esc = str => str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  document.querySelectorAll('.concept-lead, .recruit-lead').forEach(el => {
    const text = el.textContent.trim();
    // 「、」ごとのまとまりで改行されるようにする（言葉の途中で折り返さない）
    const phrases = text.match(/[^、]+、?|、/g) || [text];
    let i = 0;
    el.innerHTML =
      `<span class="visually-hidden">${esc(text)}</span>` + // 読み上げソフトには普通の文章として読ませる
      phrases.map(phrase =>
        `<span class="phrase" aria-hidden="true">${[...phrase].map(ch =>
          `<span class="char" style="--i:${i++}">${esc(ch)}</span>`
        ).join('')}</span>`
      ).join('');
    el.classList.add('split');
  });

  // ---------- 画面に入ったら .is-visible を付ける ----------
  // 同じ種類のものは少しずつずらして出す（step：ずらす間隔）
  const revealGroups = [
    { selector: '.section-title' },
    { selector: '.concept-lead' },
    { selector: '.concept p:not(.concept-lead)' },
    { selector: '.flyer-wrap' },
    { selector: '.coming-soon' },
    { selector: '.recruit-lead' },
    { selector: '#recruit p:not(.recruit-lead)' },
    { selector: '.member', step: 10, fast: true }, // 30人いるので、パッパと出す
    { selector: '.sns-list li' },
  ];
  revealGroups.forEach(({ selector, step = 90, fast = false }) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add('reveal');
      if (fast) el.classList.add('reveal-fast');
      el.style.setProperty('--d', `${Math.min(i, 8) * step}ms`);
    });
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  // 劇団員カードは、画面に入る少し手前から出し始める
  const fastObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        fastObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px 15% 0px' });
  document.querySelectorAll('.reveal').forEach(el =>
    (el.classList.contains('reveal-fast') ? fastObserver : revealObserver).observe(el)
  );
})();
