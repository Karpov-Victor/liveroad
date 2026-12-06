(function () {
  if (!grid) return;
  /* ===== Элементы ===== */
  const grid = document.getElementById('photo-grid');
  const photos = Array.from(grid.querySelectorAll('.photo'));
  const emptyMsg = document.getElementById('gallery-empty');

  const rows = {
    region:  document.querySelector('[data-filter="region"]'),
    country: document.querySelector('[data-filter="country"]'),
    tag:     document.querySelector('[data-filter="tag"]'),
  };
  const resetBtn = document.getElementById('filter-reset');

  /* ===== Состояние фильтров ===== */
  const state = { region: '', country: '', tag: '' };

  function chipsIn(row) {
    return Array.from(row.querySelectorAll('.chip[data-value]'));
  }

  function setActive(row, value) {
    chipsIn(row).forEach(c => c.classList.toggle('active', c.dataset.value === value));
  }

  /* ===== Применение фильтров ===== */
  function applyFilters() {
    let visibleCount = 0;

    photos.forEach(p => {
      const tags = (p.dataset.tags || '').split('|').filter(Boolean);
      const okRegion  = !state.region  || p.dataset.region  === state.region;
      const okCountry = !state.country || p.dataset.country === state.country;
      const okTag     = !state.tag     || tags.includes(state.tag);
      const show = okRegion && okCountry && okTag;
      p.hidden = !show;
      if (show) visibleCount++;
    });

    emptyMsg.hidden = visibleCount > 0;

    // Страны: если выбран регион — прячем чипсы стран других регионов
    chipsIn(rows.country).forEach(c => {
      const cr = c.dataset.region || '';
      const isAll = c.dataset.value === '';
      c.hidden = !isAll && !!state.region && cr !== state.region;
    });
  }

  /* ===== Клики по чипсам ===== */
  Object.entries(rows).forEach(([key, row]) => {
    row.addEventListener('click', e => {
      const chip = e.target.closest('.chip[data-value]');
      if (!chip) return;

      state[key] = chip.dataset.value;

      // При смене региона сбрасываем страну, если она не из этого региона
      if (key === 'region' && state.country) {
        const countryChip = chipsIn(rows.country).find(c => c.dataset.value === state.country);
        if (countryChip && countryChip.dataset.region && countryChip.dataset.region !== state.region) {
          state.country = '';
        }
      }

      setActive(row, state[key]);
      setActive(rows.country, state.country);
      applyFilters();
    });
  });

  /* ===== Сброс ===== */
  resetBtn.addEventListener('click', () => {
    state.region = state.country = state.tag = '';
    setActive(rows.region, '');
    setActive(rows.country, '');
    setActive(rows.tag, '');
    applyFilters();
  });

  /* ===== Лайтбокс ===== */
  const lightbox = document.getElementById('lightbox');
  const lbImg = lightbox.querySelector('.lb-img');
  const lbCountry = lightbox.querySelector('.lb-country');
  const lbPlace = lightbox.querySelector('.lb-place');
  const lbDesc = lightbox.querySelector('.lb-desc');
  const btnClose = lightbox.querySelector('.lb-close');
  const btnPrev = lightbox.querySelector('.lb-prev');
  const btnNext = lightbox.querySelector('.lb-next');

  let currentPhotos = [];
  let currentIndex = 0;

  function openLightbox(photo) {
    // Листаем только видимые фото — чтобы стрелки не уводили в скрытые
    currentPhotos = photos.filter(p => !p.hidden);
    currentIndex = currentPhotos.indexOf(photo);
    renderLightbox();
    lightbox.showModal();
    document.body.style.overflow = 'hidden';
  }

  function renderLightbox() {
    const photo = currentPhotos[currentIndex];
    if (!photo) return;
    const img = photo.querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCountry.textContent = photo.dataset.country || '';
    lbPlace.textContent = photo.dataset.place || '';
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
  });
  btnNext.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % currentPhotos.length;
    renderLightbox();
  });
  lightbox.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); btnPrev.click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); btnNext.click(); }
  });


/* ===== Применение фильтров из URL ===== */
const urlParams = new URLSearchParams(window.location.search);
const qRegion = urlParams.get('region') || '';
const qCountry = urlParams.get('country') || '';
const qTag = urlParams.get('tag') || '';

if (qRegion) {
  state.region = qRegion;
  setActive(rows.region, qRegion);
}
if (qCountry) {
  state.country = qCountry;
  setActive(rows.country, qCountry);
}
if (qTag) {
  state.tag = qTag;
  setActive(rows.tag, qTag);
}

  /* ===== Старт ===== */
  applyFilters();
})();