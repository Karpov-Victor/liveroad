(function () {


  /* ===== начало Карусель ===== */

  const slides = document.querySelectorAll('.slide');
  const dotsBox = document.querySelector('.dots');
  const carousel = document.querySelector('.carousel');
  let current = 0, timer;
  let carouselStarted = false;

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

  // Таймер теперь запускается только если карусель уже инициализирована
  function restart() {
    clearInterval(timer);
    if (carouselStarted) {
      timer = setInterval(() => goTo(current + 1), 8000); // Увеличили до 8 секунд
    }
  }

  // --- Логика предзагрузки ---
  // 1. Берем URL первой картинки из инлайн-стиля первого слайда
  const firstSlide = document.getElementById('first-slide');
  if (firstSlide) {
    const bgStyle = firstSlide.style.backgroundImage;
    // Извлекаем чистый URL из строки url("...")
    const firstImageUrl = bgStyle.slice(5, -2); 

    const preloadFirstImage = new Image();
    preloadFirstImage.src = firstImageUrl;

    preloadFirstImage.onload = () => {
      // Первая картинка загружена! Запускаем карусель
      carouselStarted = true;
      restart();

      // 2. Асинхронно подгружаем остальные картинки
      const lazySlides = document.querySelectorAll('.slide[data-background]');
      lazySlides.forEach((slide) => {
        const bgUrl = slide.getAttribute('data-background');
        const img = new Image();
        img.src = bgUrl;
        img.onload = () => {
          slide.style.backgroundImage = `url('${bgUrl}')`;
          slide.removeAttribute('data-background');
        };
      });
    };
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

  // Убрали вызов restart() отсюда, так как он теперь вызывается после загрузки первой картинки

  /* ===== конец Карусель ===== */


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