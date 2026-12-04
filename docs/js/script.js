(function () {
  /* ===== Карусель ===== */
  const slides = document.querySelectorAll('.slide');
  const dotsBox = document.querySelector('.dots');
  const carousel = document.querySelector('.carousel');
  let current = 0, timer;

  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Слайд ' + (i + 1));
    d.addEventListener('click', () => goTo(i));
    dotsBox.appendChild(d);
  });
  const dots = document.querySelectorAll('.dot');

  function goTo(n) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    restart();
  }
  function restart() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 6000);
  }

  document.querySelector('.next').addEventListener('click', () => goTo(current + 1));
  document.querySelector('.prev').addEventListener('click', () => goTo(current - 1));
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', restart);

  let touchX = 0;
  carousel.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  restart();

  /* ===== Шапка при скролле ===== */
  const header = document.getElementById('siteHeader');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ===== Табы регионов (ARIA tabs pattern) ===== */
  const regionTabs = Array.from(document.querySelectorAll('.region-tab'));
  const regionPanels = Array.from(document.querySelectorAll('.region-panel'));

  function activateTab(tab, setFocus) {
    const region = tab.dataset.region;

    regionTabs.forEach(t => {
      const isActive = t === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      t.tabIndex = isActive ? 0 : -1;
    });

    regionPanels.forEach(p => {
      const isActive = p.dataset.region === region;
      p.classList.toggle('active', isActive);
      p.hidden = !isActive;
    });

    if (setFocus) tab.focus();
  }

  regionTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(tab, false));

    tab.addEventListener('keydown', e => {
      let nextIndex = null;
      if (e.key === 'ArrowRight') nextIndex = (i + 1) % regionTabs.length;
      else if (e.key === 'ArrowLeft') nextIndex = (i - 1 + regionTabs.length) % regionTabs.length;
      else if (e.key === 'Home') nextIndex = 0;
      else if (e.key === 'End') nextIndex = regionTabs.length - 1;

      if (nextIndex !== null) {
        e.preventDefault();
        activateTab(regionTabs[nextIndex], true);
      }
    });
  });

  /* ===== Аккордеон регионов ===== */
  document.querySelectorAll('.region-header').forEach(function (header) {
    header.addEventListener('click', function () {
      const item = header.closest('.region-item');
      const isOpen = item.classList.toggle('open');
      header.setAttribute('aria-expanded', isOpen);
    });
  });

})();