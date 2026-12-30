(function () {
  const table = document.getElementById('postTable');
  if (!table) return;

  const rows = Array.from(table.querySelectorAll('.post-row:not(.post-row-header)'));
  const filterRows = document.querySelectorAll('#posts-filters .filter-row');
  const sortButtons = document.querySelectorAll('.sort-btn');

  const state = { region: '', country: '', sortKey: '', sortDir: 1 };

  function chipsIn(row) {
    return Array.from(row.querySelectorAll('.chip[data-value]'));
  }

  function setActive(row, value) {
    chipsIn(row).forEach(c => c.classList.toggle('active', c.dataset.value === value));
  }

  function applyFilters() {
    rows.forEach(row => {
      const okRegion = !state.region || row.dataset.region === state.region;
      const okCountry = !state.country || row.dataset.country === state.country;
      const show = okRegion && okCountry;
      row.style.display = show ? '' : 'none';
    });

    // Зависимость стран от региона
    const countryRow = document.querySelector('#posts-filters [data-filter="country"]');
    if (countryRow) {
      chipsIn(countryRow).forEach(c => {
        const cr = c.dataset.region || '';
        const isAll = c.dataset.value === '';
        c.hidden = !isAll && !!state.region && cr !== state.region;
      });
    }
  }

  filterRows.forEach(row => {
    row.addEventListener('click', e => {
      const chip = e.target.closest('.chip[data-value]');
      if (!chip) return;

      const key = row.dataset.filter;   // "region" или "country"
      state[key] = chip.dataset.value;

      // Если выбран регион — сбрасываем страну
      if (key === 'region') {
        state.country = '';
        const countryRow = document.querySelector('#posts-filters [data-filter="country"]');
        if (countryRow) setActive(countryRow, '');
      }

      // Если выбрана страна — регион подставляем из data-region
      if (key === 'country' && state.country) {
        const cr = chip.dataset.region || '';
        if (cr && cr !== state.region) {
          state.region = cr;
          const regionRow = document.querySelector('#posts-filters [data-filter="region"]');
          if (regionRow) setActive(regionRow, cr);
        }
      }

      setActive(row, state[key]);
      applyFilters();
    });
  });

  // ===== Сортировка по столбцам =====
  function applySort() {
    if (!state.sortKey) return;

    const sorted = rows.slice().sort((a, b) => {
      const av = (a.dataset[state.sortKey] || '').toLowerCase();
      const bv = (b.dataset[state.sortKey] || '').toLowerCase();
      if (av < bv) return -1 * state.sortDir;
      if (av > bv) return 1 * state.sortDir;
      return 0;
    });

    sorted.forEach(r => table.appendChild(r));
  }

  sortButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sort;
      if (state.sortKey === key) {
        state.sortDir *= -1;
      } else {
        state.sortKey = key;
        state.sortDir = 1;
      }

      sortButtons.forEach(b => b.classList.remove('active', 'asc', 'desc'));
      btn.classList.add('active', state.sortDir === 1 ? 'asc' : 'desc');

      applySort();
    });
  });

// ===== Клик по всей строке открывает статью =====
  rows.forEach(row => {
    row.style.cursor = 'pointer';
    row.addEventListener('click', e => {
      // Если клик пришёл по самой ссылке или по интерактивному элементу — не мешаем
      if (e.target.closest('a, button')) return;

      const link = row.querySelector('.post-cell-title a');
      if (link) window.location.href = link.href;
    });
  });

  applyFilters();
})();