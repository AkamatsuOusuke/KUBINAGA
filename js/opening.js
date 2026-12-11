// ==============================
//  オープニング：劇団名が消えてから、幕が上下に開く
//  同じタブでは2回目以降スキップ
// ==============================
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const curtain = document.querySelector('.curtain');
  if (!curtain) {
    document.body.classList.add('is-loaded');
    return;
  }

  let seen = false;
  try { seen = sessionStorage.getItem('kubinaga-opened') === '1'; } catch (e) {}

  if (reduceMotion || seen) {
    curtain.remove();
    document.body.classList.add('is-loaded');
    return;
  }

  let started = false;
  function open() {
    if (started) return;
    started = true;
    setTimeout(() => curtain.classList.add('is-fading'), 900);
    setTimeout(() => {
      document.body.classList.add('is-loaded');
      curtain.classList.add('is-open');
      try { sessionStorage.setItem('kubinaga-opened', '1'); } catch (e) {}
    }, 1300);
    setTimeout(() => curtain.remove(), 2500);
  }
  // 画像の読み込みを待つ。ただし通信が遅くても、幕が閉じたままにならないように最大1.5秒で始める
  if (document.readyState === 'complete') open();
  else window.addEventListener('load', open);
  setTimeout(open, 1500);
})();
