// ==============================
//  最初の画面：5人を1人ずつアップにしてループ（自分でも動かせる）
//  写真を3枚横につなげて、真ん中の1枚の上を行き来する。
//  端を越えたら（5人目の次・1人目の前）隣の写真のほうへそのまま進み、着いた瞬間に真ん中の写真の同じ人へこっそり戻す（見た目は地続き）。
//  つなぎ目が空きすぎないよう、写真の左右の余白は切り落として、人と人の間の帯と同じくらいの幅にそろえる。
//  数字はすべて元の写真（横1179px × 縦375px）の中での位置
// ==============================
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const HERO_IMG_W = 1179;
  const HERO_IMG_H = 375;
  const HERO_CROP_LEFT = 66.2; // ここより左は切り落とす
  const HERO_CROP_RIGHT = 1116.8; // ここより右は切り落とす
  const HERO_PEOPLE_X = [176, 392, 605, 806, 1008]; // 5人それぞれの中心
  const HERO_COUNT = HERO_PEOPLE_X.length;
  const HERO_STEP_MS = 3200; // 1人あたりの表示時間
  const HERO_MOVE_MS = 800; // 次の人へ動く時間（css/hero.css の transition と同じ）
  const HERO_SNAP_MS = 400;  // 手で動かしたあと吸い付く時間
  const HERO_SNAP_TRANSITION = `left ${HERO_SNAP_MS}ms cubic-bezier(.2, .7, .2, 1)`;
  const heroStage = document.querySelector('.hero-image');
  const heroPhoto = heroStage.querySelector('img');
  const heroStrip = document.createElement('div');
  heroStrip.className = 'hero-strip';
  heroPhoto.replaceWith(heroStrip);
  const heroTiles = [heroPhoto.cloneNode(), heroPhoto, heroPhoto.cloneNode()].map((img, n) => {
    const tile = document.createElement('div');
    tile.className = 'hero-tile';
    if (n !== 1) {
      img.alt = '';
      tile.setAttribute('aria-hidden', 'true');
    }
    tile.append(img);
    heroStrip.append(tile);
    return tile;
  });

  // 下の丸ボタン（今どの人か・押すとその人へ）
  const heroDotsBox = heroStage.querySelector('.hero-dots');
  const heroDots = HERO_PEOPLE_X.map((_, n) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${n + 1}人目`);
    dot.addEventListener('click', () => heroGo(n));
    heroDotsBox.append(dot);
    return dot;
  });

  const wrap = i => ((i % HERO_COUNT) + HERO_COUNT) % HERO_COUNT;
  let heroIndex = Math.floor(HERO_COUNT / 2); // 最初は5人の真ん中（3人目）から。 -1：左隣の写真の5人目、0〜4：真ん中の写真の5人、5：右隣の写真の1人目
  let heroX = 0;     // 今の写真の横位置
  let heroSettle;

  // 写真の大きさは、画面の大きさが変わったときだけ測りなおす
  // （ドラッグ中に毎回測ると、スマホでカクカクするため）
  let heroSize = null;
  function heroMeasure() {
    const stageW = heroStage.clientWidth;
    const stageH = heroStage.clientHeight;
    if (heroSize && heroSize.stageW === stageW && heroSize.stageH === stageH) return false;
    const scale = stageH / HERO_IMG_H;
    const tileW = (HERO_CROP_RIGHT - HERO_CROP_LEFT) * scale;
    heroTiles.forEach(tile => {
      tile.style.width = `${tileW}px`;
      tile.firstChild.style.marginLeft = `${-HERO_CROP_LEFT * scale}px`;
    });
    heroSize = { stageW, stageH, scale, tileW };
    return true;
  }
  function heroLayout() {
    if (!heroSize) heroMeasure();
    return heroSize;
  }

  // 帯は left で動かす。
  // ※ transform（translate）で動かすと、横に長い帯（写真3枚分）が丸ごとGPUの1枚の絵になり、
  //    スマホでは大きすぎてスクロールがカクつくため。left なら見えている範囲だけを描けばよい
  function heroMoveTo(x) {
    heroX = x;
    heroStrip.style.left = `${x}px`;
  }

  function focusPerson(i) {
    const { scale, tileW } = heroLayout();
    const center = tileW * (1 + Math.floor(i / HERO_COUNT)) + (HERO_PEOPLE_X[wrap(i)] - HERO_CROP_LEFT) * scale;
    heroMoveTo(heroLayout().stageW / 2 - center);
    heroDots.forEach((dot, n) => dot.classList.toggle('is-active', n === wrap(i)));
  }

  function jumpTo(i) {
    heroStrip.style.transition = 'none';
    focusPerson(i);
    heroStrip.offsetWidth; // 位置の変更をアニメーションなしで反映させる
    heroStrip.style.transition = '';
  }

  // 端を越えていたら、真ん中の写真の同じ人へこっそり戻す
  function heroNormalize() {
    clearTimeout(heroSettle);
    if (heroIndex !== wrap(heroIndex)) {
      heroIndex = wrap(heroIndex);
      jumpTo(heroIndex);
    }
  }

  // i 番目の人へ動かす（fast のときは手で動かしたあとのスナップ用に速め）
  function heroGo(i, fast = false) {
    heroNormalize();
    heroIndex = i;
    heroStrip.style.transition = fast ? HERO_SNAP_TRANSITION : '';
    focusPerson(heroIndex);
    if (heroIndex !== wrap(heroIndex)) heroSettle = setTimeout(heroNormalize, (fast ? HERO_SNAP_MS : HERO_MOVE_MS) + 50);
    heroRestartAuto();
  }

  // 自動で次の人へ（手で動かしたら、そこからまた数えなおす）
  // 写真が画面の外にあるときや、別のタブを見ているときは止めておく
  let heroTimer;
  let heroInView = true;
  function heroRestartAuto() {
    clearTimeout(heroTimer);
    if (!reduceMotion && heroInView && !document.hidden) heroTimer = setTimeout(() => heroGo(heroIndex + 1), HERO_STEP_MS);
  }

  // ---------- 手で横にスクロール（ドラッグ・スワイプ・トラックパッドの横スクロール） ----------

  // 手で動かし始めたとき：動いている途中ならその場で止めて、自動の流れも止める
  function heroGrab() {
    heroNormalize();
    clearTimeout(heroTimer);
    const now = parseFloat(getComputedStyle(heroStrip).left) || 0;
    heroStrip.style.transition = 'none';
    heroMoveTo(now);
  }

  // 自由に動かしている間も地続きに：真ん中の写真からはみ出したら、写真1枚分ずらして戻す（見た目は同じ）
  function heroWrapX(x) {
    const { tileW, stageW } = heroLayout();
    const center = stageW / 2 - x;
    if (center < tileW) return x - tileW;
    if (center >= tileW * 2) return x + tileW;
    return x;
  }

  // x の位置で真ん中にいちばん近い人へ吸い付く
  function heroSnap(x) {
    const { scale, tileW, stageW } = heroLayout();
    const center = stageW / 2 - x;
    let best = heroIndex;
    let bestDist = Infinity;
    for (let tile = 0; tile < 3; tile++) {
      HERO_PEOPLE_X.forEach((px, p) => {
        const dist = Math.abs(tileW * tile + (px - HERO_CROP_LEFT) * scale - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = (tile - 1) * HERO_COUNT + p;
        }
      });
    }
    heroGo(best, true);
  }

  // ドラッグ・スワイプ（離したときの勢いの分だけ先まで流れる）
  // 指を置いただけでは何もしない。横に動かしたと分かってから写真を動かし、
  // 縦に動かしたときはページのスクロールに任せて、写真には一切さわらない。
  // ※ スマホは passive な touch イベントで受け取る。pointer イベントや普通の touch イベントだと、
  //    iPhone は「この写真の上では、指を動かすたびにページ側の処理を待ってからスクロールする」
  //    扱いになり、写真の上からのスクロールが引っかかってカクつくため
  let heroDrag = null;
  let heroTouch = null; // 指を置いた位置（まだ縦か横か決まっていない）

  function heroStart(x, y) {
    if (heroDrag) return;
    heroTouch = { x, y };
  }
  function heroMove(x, y, t) {
    if (heroTouch && !heroDrag) {
      const dx = x - heroTouch.x;
      const dy = y - heroTouch.y;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; // まだ分からない
      if (Math.abs(dy) >= Math.abs(dx)) { heroTouch = null; return; } // 縦：ページのスクロール
      // 横：ここから写真を動かす
      heroGrab();
      heroDrag = { lastX: heroTouch.x, lastT: t, v: 0 };
      heroTouch = null;
    }
    if (!heroDrag) return;
    const dx = x - heroDrag.lastX;
    const dt = Math.max(1, t - heroDrag.lastT);
    heroDrag.v = heroDrag.v * 0.6 + (dx / dt) * 0.4;
    heroDrag.lastX = x;
    heroDrag.lastT = t;
    heroMoveTo(heroWrapX(heroX + dx));
  }
  function heroDragEnd() {
    heroTouch = null;
    if (!heroDrag) return;
    const { v } = heroDrag;
    heroDrag = null;
    heroSnap(heroX + v * 250);
  }

  // スマホ・タブレット（指）
  const passive = { passive: true };
  heroStrip.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { heroDragEnd(); return; } // 1本指だけ
    heroStart(e.touches[0].clientX, e.touches[0].clientY);
  }, passive);
  heroStrip.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    heroMove(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp);
  }, passive);
  heroStrip.addEventListener('touchend', heroDragEnd, passive);
  heroStrip.addEventListener('touchcancel', heroDragEnd, passive);

  // パソコン（マウスでドラッグ）
  heroStrip.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    e.preventDefault(); // 文字や画像が選択されないように
    heroStart(e.clientX, e.clientY);
    const move = ev => heroMove(ev.clientX, ev.clientY, ev.timeStamp);
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      heroDragEnd();
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  });

  // トラックパッドやマウスの横スクロール
  let heroWheelEnd = null;
  heroStage.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // 縦スクロールはページのスクロールに任せる
    e.preventDefault();
    if (!heroWheelEnd) heroGrab();
    clearTimeout(heroWheelEnd);
    heroMoveTo(heroWrapX(heroX - e.deltaX));
    heroWheelEnd = setTimeout(() => {
      heroWheelEnd = null;
      heroSnap(heroX);
    }, 160);
  }, { passive: false });

  // キーボードの ← → でも動かせる
  heroStage.tabIndex = 0;
  heroStage.setAttribute('aria-roledescription', 'carousel');
  heroStage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') heroGo(heroIndex - 1);
    if (e.key === 'ArrowRight') heroGo(heroIndex + 1);
  });

  jumpTo(heroIndex);
  // スマホはスクロールするだけでアドレスバーが伸び縮みして resize が起きるので、
  // 写真の大きさが本当に変わったときだけ位置を合わせなおす（動いている途中で止めない）
  window.addEventListener('resize', () => {
    if (heroDrag || !heroMeasure()) return;
    jumpTo(heroIndex);
  });
  heroRestartAuto();

  new IntersectionObserver(([entry]) => {
    heroInView = entry.isIntersecting;
    heroRestartAuto();
  }).observe(heroStage);
  document.addEventListener('visibilitychange', heroRestartAuto);

  // ページをスクロールしている間は自動で流れるのを止める（スクロールと写真の動きが重なるとカクつくため）
  // スクロールが止まって少ししたら再開
  let heroScrollIdle;
  window.addEventListener('scroll', () => {
    clearTimeout(heroTimer);
    clearTimeout(heroScrollIdle);
    heroScrollIdle = setTimeout(heroRestartAuto, 500);
  }, passive);
})();
