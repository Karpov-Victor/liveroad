(function () {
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
    const panel = photo.closest('.region-panel');
    currentPhotos = Array.from(panel.querySelectorAll('.photo'));
    currentIndex = currentPhotos.indexOf(photo);
    renderLightbox();
    lightbox.showModal();
    document.body.style.overflow = 'hidden';
  }

  function renderLightbox() {
    const photo = currentPhotos[currentIndex];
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

  // Клик по фото — открыть
  document.querySelectorAll('.photo').forEach(photo => {
    photo.addEventListener('click', e => {
      e.preventDefault();
      openLightbox(photo);
    });
  });

  // Закрытие
  btnClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => {
    // клик по затемнённому фону (не по .lb-stage и не по кнопкам)
    if (e.target === lightbox) closeLightbox();
  });
  lightbox.addEventListener('cancel', () => {
    // Esc — нативный, но вернём overflow
    document.body.style.overflow = '';
  });

  // Стрелки
  btnPrev.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
    renderLightbox();
  });
  btnNext.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % currentPhotos.length;
    renderLightbox();
  });
  lightbox.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); btnPrev.click(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); btnNext.click(); }
  });
})();