(function () {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const d = header.dataset;

  // Языковой префикс для ссылок
  const currentLang = d.lang || document.documentElement.lang || 'ru';
  const langPrefix = currentLang === 'ru' ? '' : `${currentLang}/`;
  const base = window.SITE_BASEURL || '/';
  const urlBase = `${base}${langPrefix}`;

  // Парсим переключатель языков
  const langItems = (d.langSwitcher || '')
    .split('|')
    .filter(Boolean)
    .map(item => {
      const [lang, href, label] = item.split('::');
      return { lang, href, label };
    });

  const currentLangItem = langItems.find(item => item.lang === currentLang);
  const currentLangLabel = currentLangItem ? currentLangItem.label : currentLang.toUpperCase();

const buildLangSwitcher = () => {
  if (langItems.length <= 1) return '';
  return `<div class="lang-switcher">
    <button class="lang-toggle" aria-haspopup="true" aria-expanded="false">
      <span class="lang-label">${currentLangLabel}</span>
      <span class="lang-arrow">▾</span>
    </button>
    <ul class="lang-list">
      ${langItems.map(item =>
        item.lang === currentLang
          ? `<li><span class="lang-current">${item.label}</span></li>`
          : `<li><a href="${item.href}" hreflang="${item.lang}">${item.label}</a></li>`
      ).join('')}
    </ul>
  </div>`;
};

const langSwitcherHTML = buildLangSwitcher();

  const i18n = {
    countries: d.navCountries || 'Countries',
    posts: d.navPosts || 'Posts',
    tours: d.navTours || 'Tours',
    gallery: d.navGallery || 'Gallery',
    about: d.navAbout || 'About me',
    menu: d.navMenu || 'Menu',
    logoTagline: d.logoTagline || 'авторские путешествия без границ!',
    logoTaglineShort: d.logoTaglineShort || 'авторские путешествия',
    logoSubtitle: d.logoSubtitle || 'с вылетами из Минска, Москвы',
    logoAlt: d.logoAlt || 'LiveRoad — авторские путешествия по миру'
  };

  const headerHTML = `
<a class="logo" href="${urlBase}">
  <img src="${base}images/Logo_OBW_150.webp" alt="${i18n.logoAlt}" class="logo-img">
  <span class="logo-text">
    <span class="logo-line">
      <span class="logo-name">LiveRoad</span>
      <span class="logo-tagline-full"> - ${i18n.logoTagline}</span>
      <span class="logo-tagline-short"> - ${i18n.logoTaglineShort}</span>
    </span>
    <small>${i18n.logoSubtitle}</small>
  </span>
</a>

    <button class="burger" id="burger" aria-label="${i18n.menu}" aria-expanded="false" aria-controls="mainNav">
      <span></span><span></span><span></span>
    </button>
    <nav id="mainNav">
      
      <!-- Оборачиваем в mobile-only, чтобы показывать только на мобильном -->
      <div class="nav-head mobile-only">
        <a class="nav-title" href="${urlBase}"><span>LiveRoad</span></a>
    ${langSwitcherHTML}
      </div>
  
      <ul>
        <li><a href="${urlBase}countries/">${i18n.countries}</a></li>
        <li><a href="${urlBase}posts/">${i18n.posts}</a></li>
        <li><a href="${urlBase}future_tours/">${i18n.tours}</a></li>
        <li><a href="${urlBase}gallery/">${i18n.gallery}</a></li>
        <li><a href="${urlBase}about/">${i18n.about}</a></li>
      </ul>
      
      <!-- Оборачиваем в mobile-only, чтобы показывать только на мобильном -->
      <div class="nav-foot mobile-only">
	
        <a href="https://t.me/PeVicto" target="_blank" rel="noopener noreferrer">
          <svg class="nav-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M21.9 4.6l-3.3 15.6c-.2 1-.9 1.3-1.8.8l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.9 13.1l-4.9-1.5c-1-.3-1-1 .2-1.5l19.1-7.4c.9-.3 1.6.2 1.3 1.9z"/>
          </svg>
          <span>Telegram</span>
        </a>
        <a href="https://instagram.com/LvRoad" target="_blank" rel="noopener noreferrer">
          <svg class="nav-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.2 2.3.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.9-.4 2.3-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.3.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.2-2.3-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.3-.1-1.3-.1-1.7-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.9.4-2.3.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.3-.4 1.3-.1 1.7-.1 4.9-.1zM12 6.9a5.1 5.1 0 100 10.2 5.1 5.1 0 000-10.2zm0 8.4a3.3 3.3 0 110-6.6 3.3 3.3 0 010 6.6zm5.3-8.6a1.2 1.2 0 11-2.4 0 1.2 1.2 0 012.4 0z"/>
          </svg>
          <span>Instagram</span>
        </a>
        <a href="https://dzen.ru/liveroad" target="_blank" rel="noopener noreferrer">
          <svg class="nav-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 3.5v6.5h6.5A6.5 6.5 0 0112 18.5V12H5.5A6.5 6.5 0 0112 5.5z"/>
          </svg>
          <span>Дзен</span>
        </a>
      </div>
    </nav>
${langSwitcherHTML}
  `;

  header.innerHTML = headerHTML;

  const burger = header.querySelector('#burger');
  const nav = header.querySelector('#mainNav');

// Логика dropdown языков — для всех экземпляров (шапка + мобильное меню)
const langSwitchers = header.querySelectorAll('.lang-switcher');

langSwitchers.forEach(switcher => {
  const toggle = switcher.querySelector('.lang-toggle');
  if (!toggle) return;

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = switcher.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
  });
});

document.addEventListener('click', (e) => {
  header.querySelectorAll('.lang-switcher.open').forEach(switcher => {
    if (!switcher.contains(e.target)) {
      switcher.classList.remove('open');
      const toggle = switcher.querySelector('.lang-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    header.querySelectorAll('.lang-switcher.open').forEach(switcher => {
      switcher.classList.remove('open');
      const toggle = switcher.querySelector('.lang-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  }
});

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', isOpen);
  });

  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  // Авто-подсветка активного пункта меню
  const currentPath = window.location.pathname;
  nav.querySelectorAll('a').forEach(a => {
    let href = a.getAttribute('href');
    if (!href) return;

    const pathOnly = href.split('#')[0];
    if (!pathOnly || pathOnly === urlBase) return;

    let cleanHref = pathOnly.replace(/^\//, '');

    if (cleanHref && currentPath.endsWith(cleanHref)) {
      a.setAttribute('aria-current', 'page');
    }
  });
})();