(function () {
  /* ===== Элементы ===== */
  const grid = document.getElementById('photo-grid');
  if (!grid) return;
  const photos = Array.from(grid.querySelectorAll('.photo'));
  const emptyMsg = document.getElementById('gallery-empty');
const intro = document.getElementById('gallery-intro');

  const rows = {
    region:  document.querySelector('[data-filter="region"]'),
    country: document.querySelector('[data-filter="country"]'),
    tag:     document.querySelector('[data-filter="tag"]'),
  };
  const resetBtn = document.getElementById('filter-reset');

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

  const hasFilter = state.region || state.country || state.tags.length > 0;
  if (intro) intro.hidden = hasFilter;
  grid.hidden = !hasFilter;
  emptyMsg.hidden = true;
  if (!hasFilter) return;


    let visibleCount = 0;

    photos.forEach(p => {
      const tags = (p.dataset.tags || '').split('|').filter(Boolean);
      const okRegion  = !state.region  || p.dataset.region  === state.region;
      const okCountry = !state.country || p.dataset.country === state.country;
      const okTag = state.tags.length === 0 || state.tags.every(t => tags.includes(t));
      const show = okRegion && okCountry && okTag;
      p.hidden = !show;
      if (show) visibleCount++;
    });

    emptyMsg.hidden = visibleCount > 0;

    chipsIn(rows.country).forEach(c => {
      const cr = c.dataset.region || '';
      const isAll = c.dataset.value === '';
      c.hidden = !isAll && !!state.region && cr !== state.region;
    });
  }

  /* ===== Регион и страна — одиночный выбор ===== */
  ['region', 'country'].forEach(key => {
    const row = rows[key];
    row.addEventListener('click', e => {
      const chip = e.target.closest('.chip[data-value]');
      if (!chip) return;

      state[key] = chip.dataset.value;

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
  const lbCountry = lightbox.querySelector('.lb-country');
  const lbPlace = lightbox.querySelector('.lb-place');
  const lbDesc = lightbox.querySelector('.lb-desc');
  const btnClose = lightbox.querySelector('.lb-close');
  const btnPrev = lightbox.querySelector('.lb-prev');
  const btnNext = lightbox.querySelector('.lb-next');

  let currentPhotos = [];
  let currentIndex = 0;

  function openLightbox(photo) {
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
    lbImg.src = photo.href || img.src;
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
  }
  if (qTags.length) {
    state.tags = qTags;
    chipsIn(rows.tag).forEach(c => {
      c.classList.toggle('active', qTags.includes(c.dataset.value));
    });
    rows.tag.querySelector('.chip[data-value=""]').classList.toggle('active', false);
  }

  applyFilters();
})();