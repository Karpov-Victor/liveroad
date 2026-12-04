(function () {
  const base = document.querySelector('meta[name="base"]')?.content || '';

const headerHTML = `
  <a class="logo" href="${base}">LiveRoad<span> авторские путешествия по миру</span></a>
  <button class="burger" id="burger" aria-label="Меню" aria-expanded="false" aria-controls="mainNav">
    <span></span><span></span><span></span>
  </button>
  <nav id="mainNav">
    <ul>
      <li><a href="${base}countries/">Страны</a></li>
      <li><a href="${base}#fresh">Свежее</a></li>
      <li><a href="${base}#tours">Туры</a></li>
      <li><a href="${base}gallery/">Галерея</a></li>
      <li><a href="${base}about/">Обо мне</a></li>
    </ul>
  </nav>
`;

  const header = document.getElementById('siteHeader');
  if (!header) return;

  header.innerHTML = headerHTML;

  const burger = header.querySelector('#burger');
  const nav = header.querySelector('#mainNav');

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

  // Авто-подсветка активного пункта по URL
const currentPath = window.location.pathname;
nav.querySelectorAll('a').forEach(a => {
  let href = a.getAttribute('href');
  if (!href) return;

  // Отбрасываем hash-часть (#fresh, #tours) — она к пути не относится
  const pathOnly = href.split('#')[0];

  // Если ссылка — просто корень (логотип или ${base}#fresh), подсвечивать нечего
  if (!pathOnly || pathOnly === base) return;

  // Убираем base-префикс и ведущие ./, ../, /
  const cleanHref = pathOnly
    .replace(base, '')
    .replace(/^\.\//, '')
    .replace(/^\.\.\//, '')
    .replace(/^\//, '');

  if (cleanHref && currentPath.endsWith(cleanHref)) {
    a.setAttribute('aria-current', 'page');
  }
});


})();