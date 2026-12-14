// 手機版首頁輪播：原生 scroll-snap 滑動 + 箭頭 + 圓點 + 自動播放（碰觸後即停止）
(() => {
  const container = document.querySelector('.carousel-container');
  if (!container) return;

  const track = container.querySelector('.carousel-inner');
  const slides = Array.from(track.querySelectorAll('.carousel-slide'));
  const prevBtn = container.querySelector('.carousel-button.prev');
  const nextBtn = container.querySelector('.carousel-button.next');
  const dotsWrap = container.querySelector('.carousel-dots');

  const AUTOPLAY_MS = 5500;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let timer = null;
  let stopped = reduceMotion; // 偏好減少動態的人不自動播放

  slides.forEach((slide, i) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', '投影片');
    slide.setAttribute('aria-label', `${i + 1} / ${slides.length}`);
  });

  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carousel-dot';
    b.setAttribute('aria-label', `第 ${i + 1} 張`);
    b.addEventListener('click', () => { userInteracted(); goTo(i); });
    dotsWrap.appendChild(b);
    return b;
  });

  function setActive(i) {
    index = i;
    dots.forEach((d, n) => d.setAttribute('aria-current', n === i ? 'true' : 'false'));
  }

  function targetLeft(i) {
    const s = slides[i];
    return s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
  }

  function goTo(i) {
    const n = (i + slides.length) % slides.length; // 首尾相接
    track.scrollTo({ left: targetLeft(n), behavior: reduceMotion ? 'auto' : 'smooth' });
    setActive(n);
  }

  // 依捲動位置，找出最靠近中央的那一張
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bestDist = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      if (best !== index) setActive(best);
    });
  }, { passive: true });

  // 自動播放：只要使用者碰觸、點擊、聚焦，就永久停止（符合無障礙建議）
  function userInteracted() {
    stopped = true;
    clearInterval(timer);
  }
  function startAutoplay() {
    clearInterval(timer);
    if (stopped) return;
    timer = setInterval(() => {
      if (document.hidden || container.offsetParent === null) return; // 分頁隱藏或桌機版不顯示時略過
      goTo(index + 1);
    }, AUTOPLAY_MS);
  }

  prevBtn.addEventListener('click', () => { userInteracted(); goTo(index - 1); });
  nextBtn.addEventListener('click', () => { userInteracted(); goTo(index + 1); });
  ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach((ev) =>
    track.addEventListener(ev, userInteracted, { passive: true }));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); userInteracted(); goTo(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); userInteracted(); goTo(index - 1); }
  });

  // 只在輪播進入畫面時才自動播放
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      entry.isIntersecting ? startAutoplay() : clearInterval(timer);
    }, { threshold: 0.4 }).observe(container);
  } else {
    startAutoplay();
  }

  window.addEventListener('resize', () => goTo(index), { passive: true });
  setActive(0);
})();
