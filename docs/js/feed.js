/* ===== Модалка FEED ===== */
(function () {
  const modal = document.getElementById('feed-modal');
  if (!modal) return;

  const mImg = modal.querySelector('.feed-modal-img');
  const mDate = modal.querySelector('.feed-modal-date');
  const mTitle = modal.querySelector('.feed-modal-title');
  const mDesc = modal.querySelector('.feed-modal-desc');
  const mText = modal.querySelector('.feed-modal-text');
  const mGo = modal.querySelector('.feed-modal-go');
  const mOk = modal.querySelector('.feed-modal-ok');
  const mClose = modal.querySelector('.feed-modal-close');

  function openFeedModal(card) {
    const d = card.dataset;

    // Картинка
    mImg.src = d.image || '';
    mImg.alt = d.title || '';
    mImg.onerror = () => {
      mImg.onerror = null;
      mImg.src = '/images/feed/0_placeholder.jpg';
    };

    mDate.textContent = d.date || '';
    mTitle.textContent = d.title || '';
    mDesc.textContent = d.desc || '';
    mText.textContent = d.text || '';

// Кнопка «Перейти» — только если есть и url, и текст кнопки
    const btnTitle = (d.btnTitle || '').trim();
    const btnUrl   = (d.url || '').trim();

    if (btnTitle && btnUrl) {
      mGo.textContent = btnTitle;
      mGo.href = btnUrl;
      mGo.hidden = false;

      if (d.newTab === 'true') {
        mGo.target = '_blank';
        mGo.rel = 'noopener noreferrer';
      } else {
        mGo.removeAttribute('target');
        mGo.removeAttribute('rel');
      }
    } else {
      mGo.hidden = true;
      mGo.textContent = '';
      mGo.removeAttribute('href');
      mGo.removeAttribute('target');
      mGo.removeAttribute('rel');
    }

    modal.showModal();
    document.body.style.overflow = 'hidden';
  }

  function closeFeedModal() {
    modal.close();
    document.body.style.overflow = '';
  }

  // Клик по карточкам с modal: true
  document.querySelectorAll('#feed .card[data-modal="true"]').forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      openFeedModal(card);
    });
  });

  // Закрытие: крестик, OK, клик по фону (dialog), Esc (cancel)
  mClose?.addEventListener('click', closeFeedModal);
  mOk?.addEventListener('click', closeFeedModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeFeedModal();
  });

  modal.addEventListener('cancel', () => {
    document.body.style.overflow = '';
  });
})();