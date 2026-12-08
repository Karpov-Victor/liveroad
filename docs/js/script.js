(function () {


/* ===== Карусель (универсальная) ===== */
const carousel = document.querySelector('.carousel');
if (carousel) {
  const slides = carousel.querySelectorAll('.slide');
  const dotsBox = carousel.querySelector('.dots');
  const btnNext = carousel.querySelector('.next');
  const btnPrev = carousel.querySelector('.prev');

  let current = 0, timer;
  let carouselStarted = false;

  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Слайд ' + (i + 1));
    d.addEventListener('click', () => goTo(i));
    dotsBox.appendChild(d);
  });
  const dots = carousel.querySelectorAll('.dot');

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
    if (carouselStarted) {
      timer = setInterval(() => goTo(current + 1), 8000);
    }
  }

  // Предзагрузка первой картинки, если она есть
  const firstSlide = carousel.querySelector('.slide.active') || slides[0];
  if (firstSlide) {
    const bgStyle = firstSlide.style.backgroundImage;
    const firstImageUrl = bgStyle ? bgStyle.slice(5, -2) : '';

    if (firstImageUrl) {
      const preload = new Image();
      preload.src = firstImageUrl;
      preload.onload = () => {
        carouselStarted = true;
        restart();
        // подгрузка остальных data-background
        carousel.querySelectorAll('.slide[data-background]').forEach(slide => {
          const bgUrl = slide.getAttribute('data-background');
          const img = new Image();
          img.src = bgUrl;
          img.onload = () => {
            slide.style.backgroundImage = `url('${bgUrl}')`;
            slide.removeAttribute('data-background');
          };
        });
      };
      preload.onerror = () => {
        carouselStarted = true;
        restart();
      };
    } else {
      carouselStarted = true;
      restart();
    }
  }

  if (btnNext) btnNext.addEventListener('click', () => goTo(current + 1));
  if (btnPrev) btnPrev.addEventListener('click', () => goTo(current - 1));

  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', restart);

  let touchX = 0;
  carousel.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
}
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

(function () {
  const grid = document.getElementById('gallery-mosaic');
  if (!grid) return;

  const COUNT = 6;

  fetch('/gallery/manifest.json')
    .then(res => res.json())
    .then(data => {
      for (let i = data.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [data[i], data[j]] = [data[j], data[i]];
      }

      const picked = data.slice(0, COUNT);

      picked.forEach((item, i) => {
        const a = document.createElement('a');
        a.className = `mosaic-item mosaic-item-${i + 1}`;

        // ИЗМЕНЕНО: ссылка с параметрами региона и страны
        const params = new URLSearchParams({
          region: item.region || '',
          country: item.country || ''
        });
        a.href = `/gallery/?${params.toString()}`;

        a.setAttribute('aria-label', item.place);

        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.place;
        img.loading = 'lazy';
        img.width = 800;
        img.height = 600;

        const caption = document.createElement('span');
        caption.className = 'mosaic-caption';
        caption.textContent = `${item.country} · ${item.place}`;

        a.appendChild(img);
        a.appendChild(caption);
        grid.appendChild(a);
      });
    })
    .catch(err => console.warn('Gallery manifest load failed:', err));
})();

// Аккордеон для главной страницы
(function () {
  const panels = document.querySelectorAll('.panel-container .panel');
  if (!panels.length) return;

  panels.forEach(panel => {
    panel.addEventListener('click', e => {
      if (e.target.closest('.panel-btn')) return;
      panels.forEach(p => p.classList.remove('active'));
      panel.classList.add('active');
    });
  });
})();

/* ===== начало Свежее в блоге: слоты 1 и 4 ===== */
/* Что делает:
    Собирает ID карточек из слотов 2–3 (уже показанных).
    Из пула favorite выбирает случайную, чей ID не в списке → клонирует в слот 1, добавляет её ID в исключения.
    Из пула random выбирает случайную, чей ID не в списке (2–3 + favorite) → клонирует в слот 4.
    Если пул пуст — слот удаляется из DOM (не остаётся пустого места).
*/
(function initFresh() {
  const grid = document.getElementById('fresh-grid');
  if (!grid) return;

  const slotFav = document.getElementById('slot-favorite');
  const slotRandom = document.getElementById('slot-random');
  const poolFav = document.getElementById('pool-favorite');
  const poolRandom = document.getElementById('pool-random');
  if (!slotFav || !slotRandom || !poolFav || !poolRandom) return;

  // ID уже показанных карточек (слоты 2–3)
  const shownIds = new Set(
    Array.from(grid.querySelectorAll('.card[data-id]')).map(el => el.dataset.id)
  );

  const pickRandom = (pool, exclude) => {
    const cards = Array.from(pool.querySelectorAll('.card[data-id]'))
      .filter(el => !exclude.has(el.dataset.id));
    if (!cards.length) return null;
    return cards[Math.floor(Math.random() * cards.length)];
  };

  // Слот 1: favorite, исключая уже показанные
  const favCard = pickRandom(poolFav, shownIds);
  if (favCard) {
    const clone = favCard.cloneNode(true);
    clone.hidden = false;
    slotFav.appendChild(clone);
    shownIds.add(favCard.dataset.id);
  } else {
    slotFav.remove(); // если нечего показать — убираем слот
  }

  // Слот 4: случайная, исключая показанные и выбранную favorite
  const randomCard = pickRandom(poolRandom, shownIds);
  if (randomCard) {
    const clone = randomCard.cloneNode(true);
    clone.hidden = false;
    slotRandom.appendChild(clone);
  } else {
    slotRandom.remove();
  }
})();
/* ===== начало Свежее в блоге: слоты 1 и 4 ===== */

})();