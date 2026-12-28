(function () {
  /* ===== Элементы ===== */
  const grid = document.getElementById('photo-grid');
  if (!grid) return;

const galleryCount = parseInt(
  document.querySelector('[data-gallery-count]')?.dataset.galleryCount || '12',
  10
);

  const photos = Array.from(grid.querySelectorAll('.photo'));
  const emptyMsg = document.getElementById('gallery-empty');
const intro = document.getElementById('gallery-intro');

  const rows = {
    region:  document.querySelector('[data-filter="region"]'),
    country: document.querySelector('[data-filter="country"]'),
    tag:     document.querySelector('[data-filter="tag"]'),
  };
  const resetBtn = document.getElementById('filter-reset');

// Начало. Предзагрузка картинок при просмотре. Вызывается при открытии картинки и после каждого переключения

  function getImageUrls() {
    return currentPhotos.map(photo => {
      const img = photo.querySelector('img');
      return photo.href || img.src;
    });
  }


function preloadAdjacent(currentIndex, images) {
  const indexes = [currentIndex - 1, currentIndex + 1];
  indexes.forEach(i => {
    if (i >= 0 && i < images.length) {
      const img = new Image();
      img.src = images[i]; // URL соседней картинки
    }
  });
}
// Конец. Предзагрузка картинок при просмотре. Вызывается при открытии картинки и после каждого переключения

// ======= показывать спинер при загрузке фоток при первом заходе на страницу (начало) ========
function hideLoaderWhenImagesLoaded() {
  const loader = document.getElementById('gallery-loader');
  if (!loader) return;

  const visiblePhotos = photos.filter(p => p.classList.contains('visible'));
  const imgs = visiblePhotos.map(p => p.querySelector('img')).filter(Boolean);
  const total = imgs.length;

  let loaded = 0;
  let done = false;

const finish = () => {
  if (done) return;
  done = true;
  loader.hidden = true;
  grid.classList.remove('is-loading');
};

  const checkDone = () => {
    loaded++;
    if (loaded >= total) finish();
  };

  imgs.forEach(img => {
    if (img.complete) checkDone();
    else {
      img.addEventListener('load', checkDone, { once: true });
      img.addEventListener('error', checkDone, { once: true });
    }
  });

  // Fallback: через 5 секунд показать сетку, даже если не все загрузились
  setTimeout(finish, 5000);
}
// ======= показывать спинер при загрузке фоток при первом заходе на страницу (конец) ========


  /* ===== Состояние ===== */
  const state = { region: '', country: '', tags: [] };

  function chipsIn(row) {
    return Array.from(row.querySelectorAll('.chip[data-value]'));
  }

  function setActive(row, value) {
    chipsIn(row).forEach(c => c.classList.toggle('active', c.dataset.value === value));
  }

  /* ===== Применение ===== */
function applyFilters() {
  // Сброс order у всех — порядок по DOM (по order из JSON)
  photos.forEach(p => {
    p.style.order = '';
  });

  const hasFilter = state.region || state.country || state.tags.length > 0;

  // Кнопка «Все» / «Выберите регион» + скрытие стран — выполняем ВСЕГДА
  const countryAllBtn = rows.country.querySelector('.chip[data-value=""]');
  if (countryAllBtn) {
    countryAllBtn.textContent = state.region
      ? countryAllBtn.dataset.allText
      : countryAllBtn.dataset.chooseText;
  }

  chipsIn(rows.country).forEach(c => {
    const isAll = c.dataset.value === '';
    if (isAll) return;
    const cr = c.dataset.region || '';
    c.hidden = !state.region || cr !== state.region;
  });

  // Если фильтров нет — показываем N случайных фото
if (!hasFilter) {
  if (intro) intro.hidden = true;
//  grid.hidden = false;
  emptyMsg.hidden = true;

  const shuffled = [...photos];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const visible = shuffled.slice(0, galleryCount);

  photos.forEach(p => {
    p.classList.remove('visible');
    p.style.order = '';
  });

  visible.forEach((p, i) => {
    p.classList.add('visible');
    p.style.order = i;   // порядок = индекс в shuffled
  });

  emptyMsg.hidden = visible.length > 0;
  return;
}

  if (intro) intro.hidden = true;
  // grid.hidden = false;
  emptyMsg.hidden = true;

  let visibleCount = 0;

  photos.forEach(p => {
    const tags = (p.dataset.tags || '').split('|').filter(Boolean);
    const okRegion  = !state.region  || p.dataset.region  === state.region;
    const okCountry = !state.country || p.dataset.country === state.country;
    const okTag = state.tags.length === 0 || state.tags.every(t => tags.includes(t));
    const show = okRegion && okCountry && okTag;

    if (show) {
      p.classList.add('visible');
      visibleCount++;
    } else {
      p.classList.remove('visible');
    }
  });

  emptyMsg.hidden = visibleCount > 0;

}

  /* ===== Регион и страна — одиночный выбор ===== */
['region', 'country'].forEach(key => {
  const row = rows[key];
  row.addEventListener('click', e => {
    const chip = e.target.closest('.chip[data-value]');
    if (!chip) return;

    state[key] = chip.dataset.value;

    // Если выбран регион — автоматически выбираем первую страну этого региона
    if (key === 'region' && state.region) {
      // Находим все страны, относящиеся к этому региону
      const countryChips = chipsIn(rows.country).filter(c => 
        c.dataset.value && c.dataset.region === state.region
      );
      
      if (countryChips.length > 0) {
        state.country = countryChips[0].dataset.value;
      } else {
        state.country = '';
      }
    }

    // Если выбрана страна — сбрасываем регион (если он не совпадает)
    if (key === 'country' && state.country) {
      const countryChip = chipsIn(rows.country).find(c => c.dataset.value === state.country);
      if (countryChip && countryChip.dataset.region && countryChip.dataset.region !== state.region) {
        // Если регион не выбран или не совпадает — обновляем регион
        state.region = countryChip.dataset.region || '';
      }
    }

    // Если выбран "Все" в регионе — сбрасываем страну
    if (key === 'region' && !state.region) {
      state.country = '';
    }

    setActive(rows.region, state.region);
    setActive(rows.country, state.country);

  applyFilters();

  });
});

  /* ===== Теги — мультивыбор ===== */
  const tagRow = rows.tag;
  tagRow.addEventListener('click', e => {
    const chip = e.target.closest('.chip[data-value]');
    if (!chip) return;

    const val = chip.dataset.value;

    if (!val) {
      // «Все» — сбрасываем теги
      state.tags = [];
      chipsIn(tagRow).forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    } else {
      const i = state.tags.indexOf(val);
      if (i === -1) state.tags.push(val);
      else state.tags.splice(i, 1);

      chip.classList.toggle('active');
      tagRow.querySelector('.chip[data-value=""]').classList.toggle('active', state.tags.length === 0);
    }

    applyFilters();
  });

  /* ===== Сброс ===== */
  resetBtn.addEventListener('click', () => {
    state.region = '';
    state.country = '';
    state.tags = [];
    setActive(rows.region, '');
    setActive(rows.country, '');
    chipsIn(rows.tag).forEach(c => c.classList.remove('active'));
    rows.tag.querySelector('.chip[data-value=""]').classList.add('active');
    applyFilters();
  });

  /* ===== Лайтбокс ===== */
  const lightbox = document.getElementById('lightbox');
  const lbImg = lightbox.querySelector('.lb-img');
  const lbLoader = lightbox.querySelector('.lb-loader');
  const lbCountry = lightbox.querySelector('.lb-country');
  const lbPlace = lightbox.querySelector('.lb-place');
  const lbCountryName = lightbox.querySelector('.lb-country-name');
  const lbCountryOwner = lightbox.querySelector('.lb-country-owner');
  const lbDesc = lightbox.querySelector('.lb-desc');
  const btnClose = lightbox.querySelector('.lb-close');
  const btnPrev = lightbox.querySelector('.lb-prev');
  const btnNext = lightbox.querySelector('.lb-next');
  

  let currentPhotos = [];
  let currentIndex = 0;

  function openLightbox(photo) {
    currentPhotos = photos.filter(p => p.classList.contains('visible'));
    currentIndex = currentPhotos.indexOf(photo);
    renderLightbox();
    preloadAdjacent(currentIndex, getImageUrls());
    lightbox.showModal();
    document.body.style.overflow = 'hidden';

// Полноэкранный режим (Android, iPad; на iPhone не поддерживается — молча игнорируем)
  if (lightbox.requestFullscreen) {
    lightbox.requestFullscreen().catch(() => {});
  } else if (lightbox.webkitRequestFullscreen) {
    lightbox.webkitRequestFullscreen();
  }

  }

function renderLightbox() {
  const photo = currentPhotos[currentIndex];
  if (!photo) return;
  const img = photo.querySelector('img');
  const url = photo.href || img.src;

  // Показать лоадер перед загрузкой новой картинки
  if (lbLoader) lbLoader.hidden = false;

  // Скрыть лоадер, когда картинка загрузилась (или упала)
  lbImg.onload = () => {
    if (lbLoader) lbLoader.hidden = true;
  };
  lbImg.onerror = () => {
    if (lbLoader) lbLoader.hidden = true;
  };

  lbImg.src = url;
  lbImg.alt = img.alt;

  if (lbCountry) lbCountry.textContent = photo.dataset.region || '';

  const place = photo.dataset.place || '';
  const country = photo.dataset.country || '';
  const owner = photo.dataset.countryOwner || '';

  const showPlace = place && place !== country;

  const orangeParts = [];
  if (country) orangeParts.push(country);
  if (owner && owner !== country && owner !== place) orangeParts.push(owner);

  lbPlace.textContent = showPlace ? place : '';
  lbCountryName.textContent = orangeParts.length ? orangeParts.join(', ') : '';
  lbCountryName.classList.toggle('has-place', !!lbPlace.textContent);

  lbDesc.textContent = photo.dataset.desc || '';
  const multiple = currentPhotos.length > 1;
  btnPrev.style.display = multiple ? '' : 'none';
  btnNext.style.display = multiple ? '' : 'none';
}

  function closeLightbox() {
    lightbox.close();
    document.body.style.overflow = '';
  }

  photos.forEach(photo => {
    photo.addEventListener('click', e => {
      e.preventDefault();
      openLightbox(photo);
    });
  });

  btnClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener('cancel', () => {
    document.body.style.overflow = '';
  });

  btnPrev.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
    renderLightbox();
    preloadAdjacent(currentIndex, getImageUrls());
  });
  btnNext.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % currentPhotos.length;
    renderLightbox();
    preloadAdjacent(currentIndex, getImageUrls());
  });
  lightbox.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); btnPrev.click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); btnNext.click(); }
  });

  /* ===== Фильтры из URL ===== */
  const urlParams = new URLSearchParams(window.location.search);
  const qRegion = urlParams.get('region') || '';
  const qCountry = urlParams.get('country') || '';
  const qTags = (urlParams.get('tags') || '').split(',').filter(Boolean);

if (qRegion) {
  state.region = qRegion;
  setActive(rows.region, qRegion);
}
if (qCountry) {
  state.country = qCountry;
  setActive(rows.country, qCountry);

  // Если регион не задан в URL — определить по стране
  if (!qRegion) {
    const chip = chipsIn(rows.country).find(c => c.dataset.value === qCountry);
    if (chip && chip.dataset.region) {
      state.region = chip.dataset.region;
      setActive(rows.region, state.region);
    }
  }
}
  if (qTags.length) {
    state.tags = qTags;
    chipsIn(rows.tag).forEach(c => {
      c.classList.toggle('active', qTags.includes(c.dataset.value));
    });
    rows.tag.querySelector('.chip[data-value=""]').classList.toggle('active', false);
  }

  // Показать лоадер перед первой загрузкой
  const loader = document.getElementById('gallery-loader');
  if (loader) loader.hidden = false;

  applyFilters();

  // Скрыть лоадер, когда видимые картинки загрузятся
  hideLoaderWhenImagesLoaded();

/* ===== Свайпы в лайтбоксе начало кода ===== */
let touchStartX = 0;
let touchStartY = 0;
let touchMoved = false;

lightbox.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  touchMoved = false;
}, { passive: true });

lightbox.addEventListener('touchmove', (e) => {
  if (e.touches.length !== 1) return;
  const dx = Math.abs(e.touches[0].clientX - touchStartX);
  const dy = Math.abs(e.touches[0].clientY - touchStartY);
  if (dx > 10 || dy > 10) touchMoved = true;
}, { passive: true });

lightbox.addEventListener('touchend', (e) => {
  if (e.changedTouches.length !== 1) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;

  // Если это был свайп по горизонтали (а не вертикальный скролл/тап)
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) btnNext.click();   // свайп влево → следующее
    else btnPrev.click();          // свайп вправо → предыдущее
  }
}, { passive: true });
/* ===== Свайпы в лайтбоксе окончание кода ===== */



})();