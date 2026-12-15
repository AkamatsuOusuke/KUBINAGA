// ==============================
//  ヘッダー：スマホ用メニュー・スクロールで細くなる・上端のクビの伸び・今見ているセクションを強調
// ==============================
(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  const navLinks = [...nav.querySelectorAll('a')];

  // ---------- スマホ用メニュー開閉 ----------
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));
  // メニューの外をタップ、または Esc で閉じる
  document.addEventListener('click', e => {
    if (nav.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  // パソコンの幅に戻したら閉じておく
  window.matchMedia('(max-width: 820px)').addEventListener('change', () => setMenu(false));

  // ---------- スクロール連動（ヘッダーが細くなる・クビの伸び） ----------
  const neck = document.querySelector('.neck-bar span');
  let ticking = false;
  let max = 1;
  const measure = () => { max = document.documentElement.scrollHeight - window.innerHeight; };
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    neck.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', () => { measure(); onScroll(); });
  window.addEventListener('load', () => { measure(); onScroll(); });
  new ResizeObserver(measure).observe(document.body); // ページの長さが変わったとき
  measure();
  onScroll();

  // ---------- 今見ているセクションをメニューで強調（一番上の画面では何も強調しない） ----------
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(a => a.classList.toggle('is-current', id !== '' && a.getAttribute('href') === `#${id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.hero, main section[id]').forEach(s => sectionObserver.observe(s));
})();
