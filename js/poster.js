// ==============================
//  チラシ：マウスで傾く・タップで裏返る・「拡大して見る」で画面中央に拡大
// ==============================
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flyer = document.querySelector('.flyer');
  const flyerCard = document.querySelector('.flyer-card');
  const zoomLink = document.querySelector('.flyer-zoom');
  if (!flyer) return;

  // ---------- マウスに合わせて傾ける（マウスのある端末だけ） ----------
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    flyer.addEventListener('pointermove', e => {
      const r = flyer.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      flyer.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.02)`;
      flyer.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
      flyer.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
    });
    flyer.addEventListener('pointerleave', () => {
      flyer.style.transform = '';
    });
  }

  // ---------- タップ・Enter で表裏を裏返す ----------
  function onFlipKey(card) {
    return e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('is-flipped');
        syncZoomLink();
      }
    };
  }
  // JSが動かないときに新しいタブで開く画像も、今見ている面にそろえる
  function syncZoomLink() {
    const back = flyerCard.classList.contains('is-flipped');
    zoomLink.href = document.querySelector(back ? '.flyer-back' : '.flyer-front').getAttribute('src');
  }
  flyerCard.addEventListener('click', () => {
    flyerCard.classList.toggle('is-flipped');
    syncZoomLink();
  });
  flyerCard.addEventListener('keydown', onFlipKey(flyerCard));

  // ---------- 拡大表示（後ろはぼかす。チラシをタップで裏返す・チラシ以外をタップで閉じる） ----------
  const modal = document.querySelector('.poster-modal');
  const modalCard = modal.querySelector('.poster-modal-card');

  zoomLink.addEventListener('click', e => {
    e.preventDefault();
    // 開いたときは、今見ている面から（裏返るアニメーションなしで合わせる）
    // 裏返るアニメーションは止めたまま開き、タップで裏返すときに初めて戻す
    // （iPhone の Safari では、開いた直後に戻すと表→裏と回ってしまうため）
    modalCard.style.transition = 'none';
    modalCard.classList.toggle('is-flipped', flyerCard.classList.contains('is-flipped'));
    modal.showModal();
    document.documentElement.classList.add('is-modal-open');
  });
  function flipModal() {
    modalCard.style.transition = '';
    modalCard.offsetWidth;
    modalCard.classList.toggle('is-flipped');
  }
  modal.addEventListener('click', e => {
    if (modalCard.contains(e.target)) flipModal();
    else modal.close();
  });
  modalCard.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flipModal();
    }
  });
  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('is-modal-open');
  });
})();
